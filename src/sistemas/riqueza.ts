import { ACTIVOS } from '../datos/inversiones';
import { VEHICULOS, vehiculoPorId } from '../datos/vehiculos';
import type { IdOrigen } from '../datos/cuna';
import { edadDe, persona } from '../motor/consultas';
import type { Contexto, Mundo, Persona, Sistema } from '../motor/tipos';
import { porRasgos, caracterDe } from './caracter';
import { conviviente } from './dinero';
import { factorMundial, paisDe, ventaMetro } from './lugar';
import { netoDe } from './ocupaciones';
import { apuntarHito } from './pasado';
import { elOtro, parejaActual } from './parentesco';
import { nombreActivo } from './mercado';
import { anioConstruccion, valorCasa, type Edificio } from './viviendas';

/** Lo que tiene cada una de las demás personas. La casa figura a nombre de uno solo aunque vivan dos. */
export interface Riqueza {
  ahorros: number;
  /** Lo que debe aparte de la hipoteca. */
  deudas?: number;
  casa: (Edificio & { debe: number }) | null;
  coche: { modelo: string; edad: number } | null;
  /** Acciones de una empresa de la bolsa. */
  acciones?: { id: string; valor: number };
}
declare module '../motor/tipos' {
  interface DatosSistemas { riqueza: Record<string, Riqueza> }
}

export const riquezaDe = (mundo: Mundo, id: string): Riqueza | undefined => mundo.datos.riqueza[id];
/** La casa en la que vive, sea suya o de su pareja. */
export function casaDe(mundo: Mundo, id: string): { casa: NonNullable<Riqueza['casa']>; titular: string } | null {
  const suya = mundo.datos.riqueza[id]?.casa;
  if (suya) return { casa: suya, titular: id };
  const p = parejaActual(mundo, id);
  if (!p || p.tipo === 'noviazgo') return null;
  const otro = elOtro(p, id), casa = mundo.datos.riqueza[otro]?.casa;
  return casa ? { casa, titular: otro } : null;
}
/** El dinero a mano: el tuyo, o los ahorros de los demás. Casas y coches van aparte. */
export const dineroDe = (mundo: Mundo, id: string) => Math.round(id === mundo.protagonistaId ? mundo.datos.dinero.efectivo : mundo.datos.riqueza[id]?.ahorros ?? 0);
/** De 0 a 100, según lo que valen las cosas donde vive. Cada cuarto de barra es diez veces más: 2.000, 20.000, 200.000 y 2 millones en España. */
export function nivelDinero(mundo: Mundo, id: string): number {
  const n = dineroDe(mundo, id) / nivel(mundo, id);
  return n <= 0 ? 0 : Math.round(Math.min(100, Math.max(1, 25 * Math.log10(Math.max(n, 1) / 200))));
}
/** Solo sabes la cantidad exacta de tu cónyuge, y si al casaros juntasteis el dinero. */
export const sabesSuDinero = (mundo: Mundo, id: string) => mundo.datos.herencias.matrimonio?.con === id && mundo.datos.herencias.matrimonio.regimen === 'compartidos';
export const valorCoche = (mundo: Mundo, id: string, c: NonNullable<Riqueza['coche']>) => Math.round(vehiculoPorId(c.modelo).precio * factorMundial(paisDe(mundo, id)) * 0.82 * 0.87 ** c.edad);
/** Altura de los sueldos donde vive cada cual. */
const nivel = (mundo: Mundo, id: string) => paisDe(mundo, id).sueldos;
const conCoche = (k: number) => Math.min(1.15, 0.2 + k * 0.8);

function edificio(ctx: Contexto, ciudadId: string, neto: number): Edificio {
  const { azar } = ctx;
  const tipo = azar.elegirPorPeso([{ t: 'piso' as const, peso: 6 }, { t: 'duplex' as const, peso: 0.5 }, { t: 'rural' as const, peso: 0.7 }, { t: 'mansion' as const, peso: neto > 200_000 ? 5 : 0 }, { t: 'adosado' as const, peso: neto > 24_000 ? 3 : 1 }, { t: 'chalet' as const, peso: neto > 42_000 ? 2 : 0.05 }]).t;
  const metros = { piso: () => azar.entero(58, 105), duplex: () => azar.entero(85, 130), adosado: () => azar.entero(100, 150), rural: () => azar.entero(90, 170), chalet: () => azar.entero(160, 260), mansion: () => azar.entero(380, 700) }[tipo]();
  const base = { tipo, metros, zona: ['chalet', 'rural', 'mansion'].includes(tipo) ? 'afueras' as const : azar.elegir(['centro', 'barrio', 'barrio', 'afueras'] as const), estado: azar.entero(40, 85), ciudadId, encanto: Math.round((0.9 + azar.decimal() * 0.2) * 100) / 100 };
  return { ...base, construida: anioConstruccion(base, ctx.mundo.anio), crece: ctx.mundo.anio };
}
function elegirCoche(ctx: Contexto, local: number, k: number): Riqueza['coche'] {
  const neto = local / k;
  const posibles = VEHICULOS.filter((v) => v.tipo === 'coche' && !v.clasico && v.precio < Math.max(16_000, neto * 1.4)).map((v) => ({ v, peso: 1 / (1 + Math.abs(v.precio - neto) / 9000) }));
  return { modelo: ctx.azar.elegirPorPeso(posibles).v.id, edad: ctx.azar.entero(0, 12) };
}

/** Lo que alguien habría reunido hasta su edad. */
function reunir(ctx: Contexto, p: Persona): Riqueza {
  const { mundo, azar } = ctx, edad = edadDe(mundo, p);
  if (edad < 18) return { ahorros: 0, casa: null, coche: null };
  const k = nivel(mundo, p.id), neto = netoDe(mundo, p.id), previsor = Math.max(0.1, 0.5 + caracterDe(mundo, p.id).atributos.disciplina / 100 + porRasgos(mundo, p.id, 'ahorro') * 3);
  const ahorros = Math.max(0, Math.round((Math.max(neto, 7000 * k) * 0.035 * previsor * Math.min(35, edad - 20) * (0.3 + azar.decimal() * 1.4)) / 100) * 100);
  const suya = edad >= 26 && azar.ocurre(Math.min(0.62, (edad - 24) * 0.022) * (neto > 15_000 * k ? 1.15 : 0.75));
  const e = suya ? edificio(ctx, p.ciudadId, neto / k) : null;
  const debe = e ? Math.round(valorCasa(mundo, e) * Math.max(0, 0.72 - (edad - 30) * 0.024)) : 0;
  return { ahorros, casa: e && { ...e, debe }, coche: azar.ocurre((edad > 82 ? 0.15 : 0.62) * conCoche(k)) ? elegirCoche(ctx, neto, k) : null };
}

/** Casa, coche, ahorros y deudas de los padres según la situación en la que naces. */
export function acomodar(ctx: Contexto, ids: string[], origen: IdOrigen) {
  const { mundo, azar } = ctx, de = mundo.datos.riqueza, [uno, otro] = ids.map((id) => (de[id] = reunir(ctx, persona(mundo, id))));
  if (!uno) return;
  // Quien cría a solas, o separado, tiene cada uno lo suyo.
  const x = parejaActual(mundo, ids[0]!);
  if (uno.casa && otro && x && ids.includes(elOtro(x, ids[0]!))) otro.casa = null;
  const k = nivel(mundo, ids[0]!), miles = (min: number, max: number) => Math.round(azar.entero(min, max) * k * 10) * 100, junto = ids.reduce((n, id) => n + netoDe(mundo, id), 0);
  if (origen === 'acomodada') {
    uno.ahorros = miles(25, 90);
    if (otro) { otro.ahorros = miles(15, 60); if (x) otro.casa = null; }
    uno.casa ??= { ...edificio(ctx, persona(mundo, ids[0]!).ciudadId, Math.max(43_000, junto / k)), debe: 0 };
    uno.casa.debe = Math.round(uno.casa.debe * 0.4);
    uno.coche ??= elegirCoche(ctx, junto / 2, k);
  } else if (origen === 'dificultades' || origen === 'desempleo') {
    uno.ahorros = miles(0, 2);
    if (otro) otro.ahorros = 0;
    if (origen === 'dificultades' || azar.ocurre(0.6)) { uno.casa = null; if (otro) otro.casa = null; }
    if (otro) otro.coche = null;
    if (azar.ocurre(0.5)) uno.coche = null;
  } else if (origen === 'endeudada') {
    uno.ahorros = 0;
    if (otro) otro.ahorros = 0;
    uno.deudas = miles(12, 45);
  }
}

/** Quien se muda vende su casa. El coche solo se queda atrás al cambiar de país. */
export function dejarCasa(mundo: Mundo, id: string, cruza: boolean) {
  const r = mundo.datos.riqueza[id];
  if (!r) return;
  if (r.casa) r.ahorros = Math.max(0, Math.round(r.ahorros + valorCasa(mundo, r.casa) * 0.94 - r.casa.debe));
  r.casa = null;
  if (cruza) r.coche = null;
}

const EMPRESAS = ACTIVOS.filter((a) => a.tipo === 'accion');
/** Quien ahorra a veces compra acciones, y les va como a las tuyas. */
function invertirSuyo({ mundo, azar }: Contexto, id: string, r: Riqueza, k: number, edad: number) {
  const x = r.acciones;
  if (!x) {
    if (r.ahorros < 15_000 * k || edad > 75 || !azar.ocurre(0.025)) return;
    const pone = Math.round(r.ahorros * (0.2 + azar.decimal() * 0.3));
    r.ahorros -= pone;
    r.acciones = { id: azar.elegir(EMPRESAS).id, valor: pone };
    return;
  }
  const antes = x.valor;
  x.valor = Math.round(x.valor * (1 + (mundo.datos.mercado.cambio[x.id] ?? 0)));
  if (x.valor < 50) {
    delete r.acciones;
    if (antes > 5000 * k && mundo.datos.vinculos.con[id]) apuntarHito(mundo, id, 'Perdió sus ahorros en bolsa');
  } else if (r.deudas || azar.ocurre(0.09)) {
    if (x.valor > 25_000 * k && x.valor > antes && mundo.datos.vinculos.con[id]) apuntarHito(mundo, id, `Ganó dinero con acciones de ${nombreActivo(mundo, x.id)}`);
    r.ahorros += x.valor;
    delete r.acciones;
  }
}

export const riqueza: Sistema = {
  id: 'riqueza',

  iniciar: ({ mundo }) => void (mundo.datos.riqueza = {}),

  nace(ctx, p) { if (!p.fallecimiento) ctx.mundo.datos.riqueza[p.id] = reunir(ctx, p); },

  /** Las parejas de la familia comparten casa: basta con una. */
  poblar({ mundo }) {
    const { riqueza: de, parejas } = mundo.datos;
    delete de[mundo.protagonistaId];
    for (const x of parejas) if (x.hasta === null && de[x.a]?.casa && de[x.b]?.casa) de[x.b]!.casa = null;
  },

  olvida: ({ mundo }, id) => void delete mundo.datos.riqueza[id],

  anual(ctx) {
    const { mundo, azar } = ctx, mia = conviviente(mundo);
    for (const [id, r] of Object.entries(mundo.datos.riqueza)) {
      const p = persona(mundo, id), edad = edadDe(mundo, p);
      if (p.fallecimiento || edad < 18) continue;
      const k = nivel(mundo, id), neto = netoDe(mundo, id), previsor = Math.max(0.1, 0.5 + caracterDe(mundo, id).atributos.disciplina / 100 + porRasgos(mundo, id, 'ahorro') * 3);
      const jubilado = edad >= 66;
      // Lo que pasa de un colchón se gasta: reformas, ayudas a los hijos y, al final, cuidados.
      const sobra = Math.max(0, r.ahorros - 30_000 * k) * (edad >= 80 ? 0.14 : jubilado ? 0.07 : 0.08);
      r.ahorros = Math.max(0, Math.round(r.ahorros - sobra + neto * (jubilado ? 0.01 : 0.06) * previsor * (0.4 + azar.decimal() * 1.2)));
      invertirSuyo(ctx, id, r, k, edad);
      if (r.deudas) {
        const paga = Math.min(r.deudas * 1.05, neto * 0.12 + r.ahorros * 0.5);
        r.ahorros = Math.max(0, Math.round(r.ahorros * 0.5));
        r.deudas = Math.round(r.deudas * 1.05 - paga);
        if (r.deudas < 100 * k) {
          delete r.deudas;
          if (mundo.datos.vinculos.con[id]) apuntarHito(mundo, id, 'Terminó de pagar sus deudas');
          if (persona(mundo, mundo.protagonistaId).progenitores.includes(id)) ctx.emitir('diario.anotar', { texto: 'Tus padres han terminado de pagar sus deudas. Lo han celebrado con una cena en casa.', tipo: 'familia' });
        }
      }
      // Una mala racha puede acabar en deudas, sobre todo sin trabajo o con un negocio que no arranca.
      else if (edad >= 22 && edad < 65 && r.ahorros < 3000 * k) {
        const e = mundo.datos.ocupaciones.de[id]?.empleo;
        if (azar.ocurre(e?.estado === 'paro' ? 0.07 : e?.propio ? 0.05 : 0.008)) {
          r.deudas = Math.round(azar.entero(20, 160) * k) * 100;
          if (mundo.datos.vinculos.con[id]) apuntarHito(mundo, id, 'Pasó apuros de dinero');
        }
      }
      if (r.casa) {
        r.casa.debe = Math.max(0, Math.round(r.casa.debe * 1.03 - Math.max(5000 * k, neto * 0.24)));
        r.casa.estado = azar.ocurre(0.05) ? 85 : Math.max(35, r.casa.estado - 1);
      } else if (id !== mia && edad >= 27 && edad < 58 && neto > 14_000 * k && !r.deudas && azar.ocurre(0.055) && !casaDe(mundo, id)) {
        const e = edificio(ctx, p.ciudadId, neto / k), valor = valorCasa(mundo, e);
        const entrada = Math.min(r.ahorros, Math.round(valor * 0.3));
        if (valor * 1.1 - entrada < neto * 9 + ventaMetro(p.ciudadId, mundo.anio) * 10) { r.ahorros -= entrada; r.casa = { ...e, debe: Math.round(valor * 1.1 - entrada) }; if (mundo.datos.vinculos.con[id]) apuntarHito(mundo, id, 'Compró una casa'); }
      }
      if (r.coche && ++r.coche.edad > 15 && azar.ocurre(0.3)) r.coche = null;
      if (!r.coche && neto > 9000 * k && edad < 78 && azar.ocurre(0.16 * conCoche(k))) r.coche = { ...elegirCoche(ctx, neto, k)!, edad: azar.entero(0, 6) };
    }
  },
};
