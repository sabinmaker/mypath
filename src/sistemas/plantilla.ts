/** Lo propio de cada empresa: su carta o catálogo, su gente con nombre y sus jugadas. */
import { type Cocina } from '../datos/cocina';
import { nombresDe } from '../datos/lugares/culturas';
import { negocioPorId } from '../datos/negocios';
import { articulosDe, COCINAS, MOTIVOS, MOTIVOS_EQUIPO, PROPIO, puestosDe, type ConPersonal, type Encargo, type Jugada, type Motivo, type MotivoEquipo } from '../datos/propio';
import { ciudadPorId } from '../datos/paises';
import { protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sexo, Sistema } from '../motor/tipos';
import { azarDe } from './aparte';
import { cambioEnEmpresa, costeDespido, costeEmpleado, mandar, rentaEn, tuEmpresa, type Empresa } from './empresas';
import { redondo } from './lugar';
import { sortearApellidos, sortearCultura, sortearNombre } from './nombres';
import { limitar } from './salud';
import { conSuerte } from './suerte';
import { enMoneda, segunGenero } from './textos';
import { contestar, dejaDeTrabajar, tratarTrabajador, tratoDe } from './trato-equipo';

export interface Trabajador { nombre: string; sexo: Sexo; nacido: number; puesto: string; desde: number; /** De 0 a 100. */ rinde: number; animo: number; /** 1 es lo corriente en su puesto. */ sueldo: number; jefe?: true; /** Lo que ya has hecho con esta persona este año. */ hecho?: { anio: number; que: ConPersonal[] }; /** Ya sabes lo que le mueve. */ sabes?: true; /** Lo bien que os lleváis, mientras solo os une el trabajo. */ trato?: number; /** Quién es en tu vida, desde que sois amigos. */ id?: string }
export interface LoPropio { cocina?: Cocina; oferta?: string[]; /** Lo que se vendió de cada cosa el último año, en dinero. */ vendido?: Record<string, number>; equipo?: Trabajador[]; jugadas?: Record<string, number> }

declare module '../motor/tipos' {
  interface Eventos {
    'empresa.oferta': { id: number; oferta?: string[]; cocina?: Cocina };
    'empresa.jugada': { id: number; jugada: string };
    'empresa.encargo': { id: number; cual: number };
    'empresa.personal': { id: number; quien: number; que: ConPersonal; como?: Motivo };
    'empresa.motivar': { id: number; como: MotivoEquipo };
    'empresa.fichar': { id: number; candidato: number };
  }
}
/** Con nombre y apellido se conoce a los más cercanos; el resto de la plantilla es un número. */
export const CON_NOMBRE = 8;
const hash = (t: string) => { let n = 2166136261; for (const c of t) n = Math.imul(n ^ c.charCodeAt(0), 16777619); n ^= n >>> 15; return ((Math.imul(n, 2246822507) ^ (n >>> 13)) >>> 0) / 4294967296; };
const media = (n: number[]) => n.reduce((a, b) => a + b, 0) / Math.max(1, n.length);

// ---------- Lo que se vende ----------

export const ofertaBase = (e: Empresa): string[] => { const { base } = PROPIO[e.tipo]!, todos = articulosDe(e.tipo, e.cocina); return Array.from({ length: base }, (_, i) => todos[Math.floor((i * todos.length) / base)]!.id); };
export const ofertaDe = (e: Empresa) => e.oferta ?? ofertaBase(e);
/** Lo que has decidido cobrar por cada cosa: 1 es lo corriente. */
export const tarifaDe = (e: Empresa, id: string): number => e.tarifas?.[id] ?? 1;
export const topeOferta = (e: Empresa) => (e.tipo === 'restaurante' ? 12 : Math.min(8, articulosDe(e.tipo, e.cocina).length));
/** Lo que gusta aquí cada cosa: cambia de un barrio a otro y, cada cuatro años, con las modas. No se sabe hasta venderla. */
const gusto = (mundo: Mundo, e: Empresa, id: string, gusta: number) => gusta * (0.62 + hash(`${mundo.semilla}:${e.id}:${id}:${Math.floor((mundo.anio - e.desde) / 4)}`) * 0.76);
function valores(mundo: Mundo, e: Empresa, ids: string[]) {
  const todos = articulosDe(e.tipo, e.cocina), sel = todos.filter((a) => ids.includes(a.id)), g = sel.map((a) => gusto(mundo, e, a.id, a.gusta)), orden = [...g].sort((a, b) => b - a);
  const base = sel.map((a, i) => g[i]! ** 1.5 * a.precio ** 0.75), antes = base.reduce((a, b) => a + b, 0) || 1;
  // Hay cosas que aguantan una subida y otras que se dejan de pedir. Con buena calidad, la gente protesta menos.
  const aguante = (id: string) => limitar(limitar(1 / negocioPorId(e.tipo).margen - 0.95, 0.15, 1.1) * (0.6 + hash(`${mundo.semilla}:${e.id}:precio:${id}`) * 0.8) - ((e.calidad ?? 1) - 1) * 0.08, 0.05, 1.6);
  const pesos = sel.map((a, i) => base[i]! * tarifaDe(e, a.id) ** -aguante(a.id)), total = pesos.reduce((a, b) => a + b, 0) || 1;
  const encarece = sel.reduce((n, a, i) => n + (pesos[i]! / total) * tarifaDe(e, a.id), 0), rebaja = sel.reduce((n, a, i) => n + pesos[i]! / total / tarifaDe(e, a.id), 0);
  const comodo = PROPIO[e.tipo]!.base + 1, sobra = Math.max(0, sel.length - comodo);
  return { atrae: orden.reduce((n, x, i) => n + x * 0.8 ** i, 0) * (1 - sobra * 0.035), margen: sel.reduce((n, a, i) => n + (base[i]! / antes) * (1 - a.coste / a.precio), 0) - sobra * 0.008, tarifa: total / antes, encarece, rebaja, reparto: Object.fromEntries(sel.map((a, i) => [a.id, pesos[i]! / total])) };
}
/** Cuánto cambia el negocio con lo que has elegido vender, respecto a lo que pondría cualquiera. */
export interface EfectoOferta { clientes: number; margen: number; /** Lo que cambian las ventas con tus precios. */ tarifa: number; /** Lo que cambia lo que deja cada venta. */ tarifaMargen: number; /** Cuánto más caro, de media. */ encarece: number }
export function efectoOferta(mundo: Mundo, e: Empresa): EfectoOferta {
  if ((!e.oferta && !e.tarifas) || !PROPIO[e.tipo]) return { clientes: 1, margen: 0, tarifa: 1, tarifaMargen: 0, encarece: 1 };
  const tuya = valores(mundo, e, ofertaDe(e)), base = valores(mundo, e, ofertaBase(e));
  return { clientes: limitar((tuya.atrae / base.atrae) ** 0.7, 0.55, 1.35), margen: limitar((tuya.margen - base.margen) * 0.6, -0.12, 0.12), tarifa: tuya.tarifa, tarifaMargen: (1 - negocioPorId(e.tipo).margen) * (1 - tuya.rebaja), encarece: tuya.encarece };
}
export interface LineaVenta { id: string; ventas: number; unidades: number; /** Lo que deja, ya descontado lo que cuesta hacerlo. */ deja: number; /** Respecto a lo que se esperaría de cada cosa. */ tira: number }
/** Lo que se vendió de cada cosa el año pasado. Lo nuevo aún no tiene datos. */
export function ventasDe(e: Empresa, mundo: Mundo): LineaVenta[] {
  const v = e.vendido, todos = articulosDe(e.tipo, e.cocina);
  if (!v) return [];
  const suma = Object.values(v).reduce((a, b) => a + b, 0), corriente = suma / Math.max(1, Object.keys(v).length);
  return todos.filter((a) => v[a.id] !== undefined).map((a) => ({ id: a.id, ventas: v[a.id]!, unidades: Math.round(v[a.id]! / Math.max(0.01, (rentaEn(mundo, e.ciudadId, a.precio * 1000) / 1000) * tarifaDe(e, a.id))), deja: Math.round(v[a.id]! * (1 - a.coste / (a.precio * tarifaDe(e, a.id)))), tira: v[a.id]! / corriente }));
}
export const precioDe = (mundo: Mundo, e: Empresa, n: number) => rentaEn(mundo, e.ciudadId, n * 100) / 100;

// ---------- Tu gente ----------

function crearTrabajador(mundo: Mundo, e: Empresa, clave: string, anio: number, mejor = 0): Trabajador {
  const azar = azarDe({ ...mundo, anio }, clave), { paisId } = ciudadPorId(e.ciudadId), cultura = sortearCultura(azar, paisId, e.ciudadId), sexo: Sexo = azar.ocurre(0.5) ? 'hombre' : 'mujer', edad = azar.entero(20, 57), [h, m] = azar.elegir(puestosDe(e.tipo));
  return { nombre: `${sortearNombre(azar, nombresDe(cultura, sexo, anio - edad))} ${sortearApellidos(azar, cultura, sexo).split(' ')[0]}`, sexo, nacido: anio - edad, puesto: sexo === 'hombre' ? h : m, desde: anio, rinde: Math.round(limitar(54 + mejor + azar.normal(14), 18, 94)), animo: Math.round(limitar(62 + azar.normal(12), 25, 92)), sueldo: 1 };
}
/** La plantilla que conoces por su nombre. Si faltan nombres, los pone; si sobran, los quita. */
export function equipoDe(mundo: Mundo, e: Empresa): Trabajador[] {
  const n = Math.min(CON_NOMBRE, e.empleados), ya = (e.equipo ?? []).slice(0, n), anio = e.equipo ? mundo.anio : e.desde;
  return [...ya, ...Array.from({ length: n - ya.length }, (_, i) => crearTrabajador(mundo, e, `equipo:${e.id}:${ya.length + i}`, anio))];
}
export const candidatosDe = (mundo: Mundo, e: Empresa): Trabajador[] => [0, 1, 2].map((i) => ({ ...crearTrabajador(mundo, e, `fichar:${e.id}:${i}:${e.empleados}`, mundo.anio, [4, -2, 10][i]!), sueldo: [1, 0.92, 1.12][i]! }));
/** Lo que aporta o resta la gente a la que conoces. */
export function efectoEquipo(e: Empresa): { rinde: number; sueldos: number; fama: number } {
  const quienes = (e.equipo ?? []).slice(0, e.empleados);
  if (!quienes.length) return { rinde: 1, sueldos: 0, fama: 0 };
  const peso = quienes.length / e.empleados, jefe = quienes.find((t) => t.jefe), nivel = media(quienes.map((t) => t.rinde)) + (jefe ? (jefe.rinde - 45) * 0.12 : 0);
  return { rinde: 1 + ((nivel - 55) / 55) * 0.42 * peso, sueldos: quienes.reduce((n, t) => n + t.sueldo - 1, 0), fama: (nivel - 55) * 0.16 * peso };
}
export const palabraRinde = (n: number) => (n >= 78 ? 'Excelente' : n >= 60 ? 'Bien' : n >= 40 ? 'Justo' : 'Flojo');
export const costeCurso = (mundo: Mundo, e: Empresa) => redondo(rentaEn(mundo, e.ciudadId, 900));
export const costeDespedir = (mundo: Mundo, e: Empresa, t: Trabajador) => Math.round(costeDespido(mundo, e) * (1 + Math.min(20, mundo.anio - t.desde) * 0.25));
/** Lo que mueve a cada persona. Se descubre preguntándole o acertando. */
export const leMueve = (t: Trabajador): Motivo => (Object.keys(MOTIVOS) as Motivo[])[Math.floor(hash(`mueve:${t.nombre}:${t.nacido}`) * 3)]!;
export const costeMotivo = (mundo: Mundo, e: Empresa, como: Motivo) => (MOTIVOS[como].coste ? redondo(rentaEn(mundo, e.ciudadId, MOTIVOS[como].coste)) : 0);
export const costeMotivarEquipo = (mundo: Mundo, e: Empresa, como: MotivoEquipo) => (MOTIVOS_EQUIPO[como].coste ? redondo(rentaEn(mundo, e.ciudadId, MOTIVOS_EQUIPO[como].coste * e.empleados)) : 0);
const noLlega = (mundo: Mundo, e: Empresa, coste: number) => (e.caja < coste ? `La empresa necesita ${enMoneda(mundo, coste)} en caja` : null);
export const motivoNoMotivo = (mundo: Mundo, e: Empresa, como: Motivo) => { const n = costeMotivo(mundo, e, como); return n ? noLlega(mundo, e, n) : null; };
/** Sin decir cómo, solo si se puede motivar al equipo este año. */
export const motivoNoEquipo = (mundo: Mundo, e: Empresa, como?: MotivoEquipo): string | null => { const n = como ? costeMotivarEquipo(mundo, e, como) : 0; return mandar(mundo, e) ?? (!e.empleados ? 'No tienes a nadie contratado' : e.jugadas?.equipo === mundo.anio ? 'Ya lo has hecho este año' : n ? noLlega(mundo, e, n) : null); };
const yaHecho = (mundo: Mundo, t: Trabajador, que: ConPersonal) => t.hecho?.anio === mundo.anio && t.hecho.que.includes(que);
export function motivoNoPersonal(mundo: Mundo, e: Empresa, t: Trabajador, que: ConPersonal): string | null {
  return mandar(mundo, e) ?? (que !== 'despedir' && yaHecho(mundo, t, que) ? 'Ya lo has hecho este año' : que === 'subir' && t.sueldo >= 1.8 ? 'Ya cobra mucho más que nadie en su puesto' : que === 'bajar' && t.sueldo <= 0.85 ? 'No se le puede pagar menos' : que === 'ascender' && t.jefe ? 'Ya lleva al equipo'
    : que === 'formar' && e.caja < costeCurso(mundo, e) ? `La empresa necesita ${enMoneda(mundo, costeCurso(mundo, e))} en caja` : null);
}

// ---------- Sus jugadas ----------

export const costeJugada = (mundo: Mundo, e: Empresa, j: Jugada) => redondo(rentaEn(mundo, e.ciudadId, negocioPorId(e.tipo).mercado * j.coste * e.locales));
const DESCANSO = 3;
export const motivoNoJugada = (mundo: Mundo, e: Empresa, j: Jugada): string | null => {
  const ultima = e.jugadas?.[j.id];
  return mandar(mundo, e) ?? (ultima !== undefined && mundo.anio - ultima < DESCANSO ? `Podrás repetirlo en ${ultima + DESCANSO}` : e.caja < costeJugada(mundo, e, j) ? `La empresa necesita ${enMoneda(mundo, costeJugada(mundo, e, j))} en caja` : null);
};
const nivelDe = (e: Empresa) => (e.equipo?.length ? media(e.equipo.map((t) => t.rinde)) : 55);
export const probabilidadJugada = (mundo: Mundo, e: Empresa, j: Jugada) => conSuerte(mundo, limitar(j.exito + (nivelDe(e) - 55) * 0.004, 0.1, 0.95));
export const encargosDe = (mundo: Mundo, e: Empresa): Encargo[] => { const l = PROPIO[e.tipo]?.encargos?.lista ?? []; return l.length <= 2 ? l : (() => { const fuera = azarDe(mundo, `encargos:${e.id}`).entero(0, l.length - 1); return l.filter((_, i) => i !== fuera); })(); };
export const probabilidadEncargo = (mundo: Mundo, e: Empresa, x: Encargo) => conSuerte(mundo, limitar(0.66 + ((equipoDe(mundo, e).length ? media(equipoDe(mundo, e).map((t) => t.rinde)) : 50) * 0.6 + e.fama * 0.4 - x.pide) * 0.011, 0.08, 0.95));
export const dineroEncargo = (mundo: Mundo, e: Empresa, parte: number) => redondo(rentaEn(mundo, e.ciudadId, negocioPorId(e.tipo).mercado * parte * e.locales ** 0.7));
export const motivoNoEncargo = (mundo: Mundo, e: Empresa) => mandar(mundo, e) ?? (e.jugadas?.encargo === mundo.anio ? 'Este año ya has aceptado uno' : null);

const CAUSAS = ['No llega a fin de mes, y se nota.', 'En casa las cosas no van bien.', 'Se aburre: podría hacer más de lo que le pides.', 'No se lleva con otra persona del equipo.', 'Duerme poco. Tiene un bebé.'];

/** Un año más para la gente de la empresa. */
function pasaElAnio(ctx: Contexto, e: Empresa) {
  const { mundo } = ctx, azar = azarDe(mundo, `plantilla:${e.id}`), equipo = equipoDe(mundo, e), tuya = mandarSinDecision(mundo, e);
  e.equipo = equipo.map((t, i) => {
    t = { ...t };
    if (t.hecho && t.hecho.anio < mundo.anio) delete t.hecho;
    t.animo = Math.round(limitar(t.animo + (58 + (t.sueldo - 1) * 45 - t.animo) * 0.3 + azar.normal(7)));
    t.rinde = Math.round(limitar(t.rinde + (t.animo - 55) * 0.09 + azar.normal(3.5) + (mundo.anio - t.desde < 4 ? 1.5 : 0), 8, 99));
    const jubila = mundo.anio - t.nacido >= 66;
    const suya = t.id ? mundo.personas[t.id] : undefined;
    if (suya?.fallecimiento) return crearTrabajador(mundo, e, `relevo:${e.id}:${i}`, mundo.anio);
    if (suya && suya.ciudadId !== e.ciudadId) { dejaDeTrabajar(ctx, t, false); ctx.emitir('diario.anotar', { texto: `${t.nombre} deja ${e.nombre} porque se va a vivir a otro sitio.`, tipo: 'dinero', menor: true }); return crearTrabajador(mundo, e, `relevo:${e.id}:${i}`, mundo.anio); }
    if (!jubila && !(t.animo < 34 && azar.ocurre(0.4))) return t;
    if (tuya && !(e.director && e.delega)) ctx.emitir('diario.anotar', { texto: jubila ? `${t.nombre} se jubila después de ${mundo.anio - t.desde || 1} ${mundo.anio - t.desde > 1 ? 'años' : 'año'} en ${e.nombre}. Habéis comido tarta en vasos de papel.` : `${t.nombre} ha dejado ${e.nombre}. No estaba a gusto, y se veía venir.`, menor: !t.jefe && !jubila, tipo: 'dinero' });
    if (!jubila) dejaDeTrabajar(ctx, t, false);
    return crearTrabajador(mundo, e, `relevo:${e.id}:${i}`, mundo.anio);
  });
}
const mandarSinDecision = (mundo: Mundo, e: Empresa) => mundo.datos.empresas.tuyas.includes(e);

export const plantilla: Sistema = {
  id: 'plantilla',
  propio: true,
  iniciar() {},
  olvida({ mundo }, id) { for (const e of mundo.datos.empresas.tuyas) if (e.equipo?.some((t) => t.id === id)) e.equipo = e.equipo.map((t) => { if (t.id !== id) return t; const { id: _, ...resto } = t; return { ...resto, trato: 40 }; }); },

  anual(ctx) {
    const { mundo } = ctx;
    if (protagonista(mundo).fallecimiento) return;
    for (const e of mundo.datos.empresas.tuyas) {
      if (!PROPIO[e.tipo]) continue;
      const ventas = e.historial.at(-1)?.anio === mundo.anio ? e.historial.at(-1)!.ventas : 0;
      if (ventas) e.vendido = Object.fromEntries(Object.entries(valores(mundo, e, ofertaDe(e)).reparto).map(([id, x]) => [id, Math.round(ventas * x)]));
      pasaElAnio(ctx, e);
    }
  },

  escucha: {
    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) { if (origen === 'plantilla') contestar(ctx, sucesoId.split(':')[1] ?? '', opcionId); },

    'empresa.oferta'(ctx, { id, oferta, cocina }) {
      const { mundo } = ctx, e = tuEmpresa(mundo, id), motivo = mandar(mundo, e);
      if (motivo) throw new Error(motivo);
      if (cocina !== undefined) {
        if (e.tipo !== 'restaurante' || !COCINAS[cocina]) throw new Error('Eso no se puede cambiar');
        if ((e.cocina ?? 'mediterranea') !== cocina) {
          const nueva = e.historial.length === 0, cuesta = nueva ? 0 : costeCocina(mundo, e);
          if (e.caja < cuesta) throw new Error(`La empresa necesita ${enMoneda(mundo, cuesta)} en caja`);
          e.caja -= cuesta;
          e.cocina = cocina;
          delete e.oferta; delete e.vendido;
          if (!nueva) { e.fama = Math.round(e.fama * 0.85); ctx.emitir('diario.anotar', { texto: `${e.nombre} cambia de cocina: ahora es ${COCINAS[cocina].nombre.toLowerCase()}. Los clientes de siempre miran la carta con cara rara.`, tipo: 'dinero' }); }
        }
      }
      if (oferta) {
        const valen = [...new Set(oferta)].filter((x) => articulosDe(e.tipo, e.cocina).some((a) => a.id === x));
        if (!valen.length) throw new Error('Tienes que ofrecer al menos una cosa');
        if (valen.length > topeOferta(e)) throw new Error(`Como mucho caben ${topeOferta(e)}`);
        e.oferta = valen;
      }
    },

    'empresa.jugada'(ctx, { id, jugada }) {
      const { mundo, azar } = ctx, e = tuEmpresa(mundo, id), j = PROPIO[e.tipo]?.jugadas.find((x) => x.id === jugada);
      if (!j) throw new Error('Eso no se puede hacer aquí');
      const motivo = motivoNoJugada(mundo, e, j);
      if (motivo) throw new Error(motivo);
      const bien = azar.ocurre(probabilidadJugada(mundo, e, j)), base = negocioPorId(e.tipo).mercado * e.locales;
      e.jugadas = { ...e.jugadas, [j.id]: mundo.anio };
      e.caja -= costeJugada(mundo, e, j);
      cambioEnEmpresa(e, bien ? { fama: j.fama, clientes: j.clientes, caja: rentaEn(mundo, e.ciudadId, base * j.caja) } : { fama: j.fama > 0 ? -2 : j.fama, clientes: 0.99, caja: 0 });
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: bien ? 3 : -2 });
      ctx.emitir('persona.aprende', { personaId: mundo.protagonistaId, habilidad: ['negocios', 1], pista: 0.2 });
      ctx.emitir('diario.anotar', { texto: bien ? j.bien : j.mal, decision: `${j.nombre}, en ${e.nombre}`, tipo: 'dinero' });
    },

    'empresa.encargo'(ctx, { id, cual }) {
      const { mundo, azar } = ctx, e = tuEmpresa(mundo, id), x = encargosDe(mundo, e)[cual], motivo = motivoNoEncargo(mundo, e);
      if (motivo || !x) throw new Error(motivo ?? 'Ese encargo ya no está');
      const bien = azar.ocurre(probabilidadEncargo(mundo, e, x)), importe = dineroEncargo(mundo, e, bien ? x.gana : -x.pierde);
      e.jugadas = { ...e.jugadas, encargo: mundo.anio };
      cambioEnEmpresa(e, { caja: importe, fama: bien ? 3 + x.pide / 14 : -6, clientes: bien ? 1.02 : 0.98 });
      if (e.empleados) e.equipo = equipoDe(mundo, e).map((t) => ({ ...t, animo: Math.round(limitar(t.animo + (bien ? 5 : -5))), rinde: Math.min(99, t.rinde + (bien ? 1 : 0)) }));
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: bien ? 4 : -4 });
      ctx.emitir('diario.anotar', { texto: `${bien ? x.bien : x.mal} ${bien ? `Deja ${enMoneda(mundo, importe)} en la caja.` : `Se ha perdido ${enMoneda(mundo, -importe)}.`}`, decision: `${x.nombre}, un encargo para ${e.nombre}`, tipo: 'dinero', importante: x.pide >= 70 && bien });
    },

    'empresa.motivar'(ctx, { id, como }) {
      const { mundo, azar } = ctx, e = tuEmpresa(mundo, id), motivo = motivoNoEquipo(mundo, e, como);
      if (motivo) throw new Error(motivo);
      e.caja -= costeMotivarEquipo(mundo, e, como);
      e.jugadas = { ...e.jugadas, equipo: mundo.anio };
      const bien = como !== 'charla' || azar.ocurre(conSuerte(mundo, limitar(0.5 + (mundo.datos.caracter[mundo.protagonistaId]!.atributos.carisma - 40) / 90, 0.15, 0.95)));
      const [rinde, animo] = !bien ? [0, -3] : como === 'objetivo' ? [4, 12] : como === 'comida' ? [2, 10] : [2, 7];
      e.equipo = equipoDe(mundo, e).map((t) => ({ ...t, rinde: Math.round(limitar(t.rinde + (rinde ? azar.entero(rinde - 1, rinde + 1) : 0), 5, 99)), animo: Math.round(limitar(t.animo + animo + azar.entero(-2, 2))) }));
      ctx.emitir('diario.anotar', { texto: !bien ? 'Has reunido al equipo para animarlo. Alguien ha mirado el reloj, y luego todos.' : como === 'charla' ? 'Has reunido al equipo y les has dicho lo que hacen bien, uno por uno. Han salido más rectos de lo que entraron.' : como === 'comida' ? 'Has llevado al equipo a comer. Dos personas que no se hablaban han acabado compartiendo el postre.' : 'Has puesto un objetivo con prima para todos. En la pared hay un termómetro pintado a mano, y sube.', decision: `Motivar al equipo de ${e.nombre}`, menor: true, tipo: 'dinero' });
    },

    'empresa.personal'(ctx, { id, quien, que, como }) {
      const { mundo, azar } = ctx, e = tuEmpresa(mundo, id), equipo = equipoDe(mundo, e).map((t) => ({ ...t })), t = equipo[quien];
      if (!t) throw new Error('Esa persona ya no trabaja aquí');
      const motivo = motivoNoPersonal(mundo, e, t, que) ?? (que === 'motivar' ? (como && MOTIVOS[como] ? motivoNoMotivo(mundo, e, como) : 'Elige cómo motivarle') : null);
      if (motivo) throw new Error(motivo);
      const di = (texto: string) => ctx.emitir('diario.anotar', { texto: segunGenero(texto, t.sexo).replaceAll('{t}', t.nombre), menor: que !== 'despedir' && que !== 'ascender', tipo: 'dinero' });
      const pon = (rinde: number, animo: number) => { t.rinde = Math.round(limitar(t.rinde + rinde, 5, 99)); t.animo = Math.round(limitar(t.animo + animo)); };
      t.hecho = { anio: mundo.anio, que: [...(t.hecho?.anio === mundo.anio ? t.hecho.que : []), que] };
      e.equipo = equipo;
      if (que === 'subir') {
        t.sueldo = Math.round((t.sueldo + 0.08) * 100) / 100;
        const suerte = azar.decimal();
        // Casi siempre se nota. Alguna vez, no.
        if (suerte < 0.8) { pon(azar.entero(6, 13), azar.entero(12, 20)); di(`Has subido el sueldo a {t}. Llega antes, se va después y hasta tararea. Su rendimiento sube a ${t.rinde}.`); }
        else if (suerte < 0.94) { pon(azar.entero(0, 2), 10); di('Has subido el sueldo a {t}. Te lo ha agradecido mucho. Trabaja exactamente igual.'); }
        else { pon(-3, 6); di('Has subido el sueldo a {t}, y se ha acomodado. Ahora hace las pausas más largas.'); }
        for (const o of equipo) if (o !== t && azar.ocurre(0.12)) o.animo = Math.max(0, o.animo - 4);
      } else if (que === 'bajar') {
        t.sueldo = Math.round((t.sueldo - 0.08) * 100) / 100; pon(-azar.entero(5, 12), -azar.entero(18, 28)); di('Has bajado el sueldo a {t}. Ha dicho «vale» de una forma que no era «vale».');
      } else if (que === 'insultar') {
        pon(-azar.entero(3, 7), -azar.entero(14, 24)); di('Has insultado a {t} delante del equipo. Nadie ha levantado la vista de la mesa.');
        if (t.id) ctx.emitir('vinculo.cambia', { personaId: t.id, cercania: -14 }); else t.trato = Math.round(limitar(tratoDe(mundo, t) - 14));
        for (const o of equipo) if (o !== t) o.animo = Math.max(0, o.animo - 3);
      } else if (que === 'conversar' || que === 'cumplido') tratarTrabajador(ctx, e, t, que, di);
      else if (que === 'felicitar') { const cansa = t.animo > 85; pon(azar.entero(1, 4), cansa ? 2 : azar.entero(7, 13)); di('Le has dicho a {t} delante de todos que su trabajo se nota. Se ha puesto [rojo|roja] como un tomate.'); }
      else if (que === 'motivar') {
        const m = MOTIVOS[como!], acierta = leMueve(t) === como;
        e.caja -= costeMotivo(mundo, e, como!);
        pon(acierta ? azar.entero(5, 9) : azar.entero(0, 2), acierta ? azar.entero(14, 20) : 4);
        if (acierta) t.sabes = true;
        di(`${acierta ? m.bien : m.mal}${acierta ? ` Su rendimiento sube a ${t.rinde}.` : ''}`);
      } else if (que === 'formar') { e.caja -= costeCurso(mundo, e); pon(azar.entero(5, 11), 6); di(`{t} ha vuelto del curso con apuntes y ganas de cambiarlo todo. Su rendimiento sube a ${t.rinde}.`); }
      else if (que === 'hablar') {
        const mal = t.animo < 50 || t.rinde < 45;
        pon(mal ? azar.entero(2, 7) : 1, mal ? azar.entero(8, 16) : 4);
        t.sabes = true;
        di(mal ? `Has preguntado a {t} qué le pasa. ${t.sueldo < 1 ? CAUSAS[0] : azar.elegir(CAUSAS)} Que lo sepas ya le ayuda. ${MOTIVOS[leMueve(t)].pista}` : `{t} dice que todo va bien. Y parece verdad. ${MOTIVOS[leMueve(t)].pista}`);
      } else if (que === 'exigir') { const bien = azar.ocurre(t.animo > 55 ? 0.68 : 0.32); pon(bien ? azar.entero(5, 10) : -azar.entero(3, 9), bien ? -6 : -20); di(bien ? 'Has tenido una charla seria con {t}. Ha espabilado.' : 'Has tenido una charla seria con {t}. Desde entonces hace lo justo, y mirando el reloj.'); }
      else if (que === 'ascender') { for (const o of equipo) delete o.jefe; t.jefe = true; t.sueldo = Math.max(t.sueldo, Math.round((t.sueldo + 0.15) * 100) / 100); pon(4, 18); di(`{t} es [el nuevo encargado|la nueva encargada] de ${e.nombre}. ${t.rinde >= 60 ? 'Nadie se ha sorprendido.' : 'Ha habido miradas en el equipo.'}`); if (t.rinde < 55) for (const o of equipo) if (o !== t) o.animo = Math.max(0, o.animo - 6); }
      else {
        e.caja -= costeDespedir(mundo, e, t);
        const bueno = t.rinde >= 60;
        e.equipo = equipo.filter((x) => x !== t);
        e.empleados -= 1;
        for (const o of e.equipo) o.animo = Math.round(limitar(o.animo - (bueno ? 9 : 2)));
        di(`Has despedido a {t}. ${bueno ? 'Nadie en el equipo entiende por qué.' : 'Se lo esperaba. El resto del equipo respira, pero mira de reojo.'}`);
        dejaDeTrabajar(ctx, t, true);
        ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: -2 });
      }
    },

    'empresa.fichar'(ctx, { id, candidato }) {
      const { mundo } = ctx, e = tuEmpresa(mundo, id), motivo = mandar(mundo, e), c = candidatosDe(mundo, e)[candidato];
      if (motivo || !c) throw new Error(motivo ?? 'Esa persona ya ha encontrado trabajo');
      const equipo = equipoDe(mundo, e);
      e.empleados += 1;
      // Quien eliges tú se queda siempre entre la gente que conoces.
      e.equipo = equipo.length >= CON_NOMBRE ? [c, ...equipo.slice(0, CON_NOMBRE - 1)] : [...equipo, c];
      ctx.emitir('diario.anotar', { texto: `${c.nombre} empieza a trabajar en ${e.nombre}.`, menor: true, tipo: 'dinero' });
    },
  },
};
export const costeCocina = (mundo: Mundo, e: Empresa) => redondo(rentaEn(mundo, e.ciudadId, 9000 * e.locales));
/** Lo que cobra al año, contado como lo ve la empresa. */
export const cobra = (mundo: Mundo, e: Empresa, t: Trabajador) => redondo(costeEmpleado(mundo, e) * t.sueldo);
