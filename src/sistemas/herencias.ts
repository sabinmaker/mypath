import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Persona, Sistema } from '../motor/tipos';
import { heredarObjeto } from './bienes';
import { conviviente, deber, padresCerca, padresVivos, patrimonioNeto } from './dinero';
import { cuentasEmpresa, mandas, negocioEn, nombrarDirector, ofertaEmpresa, parteEmpresa, plantillaIdeal, type Empresa } from './empresas';
import { nombreActivo } from './mercado';
import { hijosDe, parejaActual, type Pareja } from './parentesco';
import { valorCoche } from './riqueza';
import { aqui, redondo, renta } from './lugar';
import { enMoneda, mayuscula } from './textos';
import { ingresoPrevisto } from './trabajo';
import { regimenDe } from './romance';
import { tieneRasgo } from './caracter';
import { tocar } from './trato';
import { REGIMENES, type Regimen } from '../datos/familia';
import { TESTAMENTO } from '../datos/testamentos';
import { contarTestamento, favorito, leerTestamento, motivoNoRepartir, quitarDelTestamento, type Lectura, type Testamento } from './testamentos';
import { vinculoCon, tuPersonaAntes } from './vinculos';
import { creceDesde, entregarCasa, habitar, hogar, recibirCasa, tuParte, valorCasa, type Edificio, type Vivienda } from './viviendas';

export interface Heredero { id: string; parte: number }
export interface Dejado { id: string | null; nombre: string; importe: number }
type CasaAjena = Edificio & { debe: number };

declare module '../motor/tipos' {
  interface DatosSistemas {
    herencias: {
      /** Cómo os casasteis y lo que tenía cada uno ese día. */
      matrimonio: { con: string; regimen: Regimen; tuyo: number; suyo: number } | null;
      /** Cómo quieres repartir la parte de la que puedes disponer. Sin testamento, decide la ley. */
      testamento: Testamento | null;
      /** Una herencia que espera respuesta. */
      espera: { de: string; casa: CasaAjena | null; compensar: Heredero[]; deuda: number } | null;
      /** El negocio de alguien que ha muerto, a la espera de que decidas. */
      negocio: { de: string; e: Empresa; valor: number } | null;
      recibido: { de: string; anio: number; importe: number }[];
      /** Cómo se repartió lo tuyo. */
      dejado: Dejado[] | null;
      /** Lo que pasó al abrir el testamento, y quién acabó peleado con quién. */
      lectura: Lectura[];
      pleitos: { a: string; b: string }[];
    };
  }
  interface Eventos {
    /** `null` lo anula. */
    'testamento.hacer': { testamento: Pick<Testamento, 'partes' | 'cosas'> | null };
    'testamento.contar': Record<string, never>;
  }
}

export const costeTestamento = (mundo: Mundo) => aqui(mundo, 60);
const vivos = (l: Persona[]) => l.filter((p) => !p.fallecimiento);
const hermanosDe = (mundo: Mundo, id: string) => { const { progenitores } = persona(mundo, id); return Object.values(mundo.personas).filter((p) => p.id !== id && p.progenitores.some((x) => progenitores.includes(x))); };

/** Quién hereda según la ley, simplificada, y si la casa se la queda quien enviuda. */
export function herederosDe(mundo: Mundo, id: string, viudo: string | null): { quienes: Heredero[]; casaPara: string | null } {
  const iguales = (l: Persona[], total = 1) => l.map((p) => ({ id: p.id, parte: total / l.length }));
  const suyos = hijosDe(mundo, id);
  let hijos = vivos(suyos);
  if (!hijos.length) hijos = vivos(suyos.flatMap((h) => hijosDe(mundo, h.id)));
  if (hijos.length) {
    if (!viudo) return { quienes: iguales(hijos), casaPara: null };
    const comunes = suyos.every((h) => h.progenitores.includes(viudo));
    return { quienes: [{ id: viudo, parte: comunes ? 0.5 : 1 / 3 }, ...iguales(hijos, comunes ? 0.5 : 2 / 3)], casaPara: comunes ? viudo : null };
  }
  if (viudo) return { quienes: [{ id: viudo, parte: 1 }], casaPara: viudo };
  const hermanos = hermanosDe(mundo, id);
  for (const grupo of [persona(mundo, id).progenitores.map((x) => persona(mundo, x)), hermanos, hermanos.flatMap((h) => hijosDe(mundo, h.id))]) if (vivos(grupo).length) return { quienes: iguales(vivos(grupo)), casaPara: null };
  return { quienes: [], casaPara: null };
}

/** Cómo se repartiría lo tuyo hoy. */
export function legado(mundo: Mundo, pareja: Pareja | null | undefined = parejaActual(mundo, mundo.protagonistaId), testamento: Pick<Testamento, 'partes'> | null = mundo.datos.herencias.testamento): Dejado[] {
  const yo = mundo.protagonistaId, total = Math.max(0, patrimonioNeto(mundo));
  const viudo = pareja && pareja.tipo !== 'noviazgo' ? (pareja.a === yo ? pareja.b : pareja.a) : null;
  const { quienes } = herederosDe(mundo, yo, viudo);
  // Con hijos, la ley les guarda dos tercios.
  const libre = testamento ? (hijosDe(mundo, yo).some((h) => !h.fallecimiento) ? 1 / 3 : 1) : 0;
  const partes = new Map<string, number>(quienes.map((q) => [q.id, q.parte * (1 - libre)]));
  for (const x of testamento?.partes ?? []) partes.set(x.para, (partes.get(x.para) ?? 0) + (libre * x.parte) / 100);
  if (!partes.size) partes.set('estado', 1);
  const lista = [...partes].filter(([, p]) => p > 0).map(([id, p]) => ({ id: mundo.personas[id] ? id : null, nombre: id === 'ong' ? 'Obras benéficas' : id === 'estado' ? 'El Estado' : persona(mundo, id).nombre, importe: Math.floor(total * p) }));
  // Los céntimos que se pierden al dividir van al primero, para que cuadre.
  if (lista[0]) lista[0].importe += Math.round(total) - lista.reduce((n, x) => n + x.importe, 0);
  return lista;
}

export const motivoNoTestar = (mundo: Mundo): string | null =>
  protagonista(mundo).fallecimiento ? 'Esta vida ha terminado' : edadDe(mundo, protagonista(mundo)) < 18 ? 'Podrás hacerlo a los 18 años'
    : mundo.datos.sucesos.pendiente ? 'Antes tienes que tomar la decisión pendiente' : mundo.datos.dinero.efectivo < costeTestamento(mundo) ? `El notario cobra ${enMoneda(mundo, costeTestamento(mundo))}` : null;

export const motivoNoContarlo = (mundo: Mundo): string | null => {
  const { testamento: t } = mundo.datos.herencias;
  return protagonista(mundo).fallecimiento ? 'Esta vida ha terminado' : !t ? 'No tienes testamento' : t.contado ? 'Ya lo saben' : mundo.datos.sucesos.pendiente ? 'Antes tienes que tomar la decisión pendiente' : null;
};

/** Busca otro techo cuando te quedas sin el tuyo. */
function recolocar(mundo: Mundo) {
  const gana = ingresoPrevisto(mundo)?.neto ?? 0, d = mundo.datos.dinero;
  d.vivienda = padresCerca(mundo) && edadDe(mundo, protagonista(mundo)) < 40 && gana < renta(mundo, 17_000) ? 'familia' : gana > renta(mundo, 15_500) || d.efectivo > renta(mundo, 40_000) ? 'alquiler' : 'compartido';
}

function ingresar(ctx: Contexto, de: Persona, importe: number, casa: string | null) {
  const { mundo } = ctx, yo = mundo.protagonistaId, neto = Math.round(importe);
  if (neto) ctx.emitir('dinero.mueve', { concepto: neto > 0 ? 'Herencias' : 'Deudas heredadas', importe: neto });
  mundo.datos.herencias.recibido.push({ de: de.id, anio: mundo.anio, importe: neto });
  const v = vinculoCon(mundo, de.id);
  let recuerdo = '';
  if (v && v.cercania >= 50 && de.nacimiento.anio < persona(mundo, yo).nacimiento.anio - 14 && ctx.azar.ocurre(0.4)) recuerdo = heredarObjeto(ctx, de.nombre).nombre.toLowerCase();
  const partes = [neto >= renta(mundo, 300) && enMoneda(mundo, neto), casa, recuerdo && `un recuerdo (${recuerdo})`].filter(Boolean);
  if (partes.length) ctx.emitir('diario.anotar', { texto: `Has heredado de {persona}: ${partes.join(', ').replace(/, ([^,]*)$/, ' y $1')}.`, importante: neto > renta(mundo, 5000) || !!casa || !!recuerdo, tipo: 'familia', personas: [de.id] });
}
const quedarse = (mundo: Mundo, casa: CasaAjena) => {
  const interes = mundo.datos.mercado.interes, v = recibirCasa(mundo, casa, casa.debe > renta(mundo, 3000) ? { pendiente: casa.debe, interes, cuota: Math.round(casa.debe * (interes + 0.075)) } : null, { heredada: true });
  const d = mundo.datos.dinero;
  if (v.ciudadId === protagonista(mundo).ciudadId && edadDe(mundo, protagonista(mundo)) >= 18 && (d.vivienda === 'pareja' || (d.vivienda === 'familia' && !padresVivos(mundo).length))) habitar(mundo, v);
};
const VENTA_RAPIDA = 0.93;

function repartir(ctx: Contexto, difunto: Persona) {
  const { mundo, azar } = ctx, yo = mundo.protagonistaId, de = mundo.datos.riqueza, r = de[difunto.id];
  if (!r) return;
  delete de[difunto.id];
  const ultima = mundo.datos.parejas.findLast((x) => x.fin === 'muerte' && x.hasta === mundo.anio && x.tipo !== 'noviazgo' && (x.a === difunto.id || x.b === difunto.id));
  const otro = ultima && (ultima.a === difunto.id ? ultima.b : ultima.a), viudo = otro && !persona(mundo, otro).fallecimiento ? otro : null;
  const { quienes, casaPara } = herederosDe(mundo, difunto.id, viudo);
  if (!quienes.length) return;
  // Si dejó testamento, quien más cerca tenía se lleva además un tercio.
  const mejor = favorito(ctx, difunto, quienes.map((q) => q.id));
  if (mejor) for (const q of quienes) q.parte = q.parte * (1 - TESTAMENTO.ajeno.mejora) + (q.id === mejor ? TESTAMENTO.ajeno.mejora : 0);
  const mia = quienes.find((q) => q.id === yo);
  let dinero = r.ahorros + (r.coche ? valorCoche(mundo, difunto.id, r.coche) : 0), { casa } = r;
  // Sus acciones cambian de manos tal cual: no se venden.
  if (r.acciones && mia && protagonista(mundo).nacimiento.anio <= mundo.anio - 18) {
    const { cartera } = mundo.datos.inversiones, vale = Math.round(r.acciones.valor * mia.parte), p = vale >= 1 ? (cartera[r.acciones.id] ??= { valor: 0, coste: 0 }) : null;
    if (p) { p.valor += vale; p.coste += vale; ctx.emitir('diario.anotar', { texto: `Has heredado de {persona} acciones de ${nombreActivo(mundo, r.acciones.id)} por valor de ${enMoneda(mundo, vale)}.`, tipo: 'familia', personas: [difunto.id] }); }
    for (const q of quienes) if (q.id !== yo && de[q.id]) de[q.id]!.ahorros += Math.round(r.acciones.valor * q.parte);
  } else if (r.acciones) dinero += r.acciones.valor;
  heredarNegocio(ctx, difunto, quienes);
  // Lo que debía se paga antes de repartir.
  if (casa && r.deudas) dinero = Math.max(0, dinero - r.deudas);
  // Las hipotecas suelen llevar un seguro de vida que paga lo que falta.
  if (casa && edadDe(mundo, difunto) < 75) casa = { ...casa, debe: 0 };
  const valor = casa ? Math.round(valorCasa(mundo, casa) * VENTA_RAPIDA - casa.debe) : 0;
  const dar = (id: string, importe: number) => { const x = de[id]; if (x) x.ahorros = Math.max(0, Math.round(x.ahorros + importe)); };
  let mensajeCasa: string | null = null;

  if (casa && casaPara) {
    if (casaPara === yo) { quedarse(mundo, casa); mensajeCasa = 'la casa donde vivía'; }
    else if (de[casaPara]!.casa) dar(casaPara, valor);
    else de[casaPara]!.casa = casa;
    casa = null;
  }
  // A veces aparecen deudas que nadie conocía.
  const deuda = !casa && r.deudas && mia ? r.deudas : !casa && dinero < renta(mundo, 6000) && mia && viudo !== yo && azar.ocurre(0.3) ? redondo(renta(mundo, azar.entero(4, 28) * 1000)) : 0;
  if (deuda > dinero && mia) {
    const tuya = Math.round((deuda - dinero) * mia.parte);
    if (mundo.datos.herencias.espera || edadDe(mundo, protagonista(mundo)) < 18) return ctx.emitir('diario.anotar', { texto: '{persona} solo dejaba deudas, y habéis renunciado a la herencia.', tipo: 'familia', personas: [difunto.id] });
    mundo.datos.herencias.espera = { de: difunto.id, casa: null, compensar: [], deuda: tuya };
    return ctx.emitir('decision.plantear', { espera: true, origen: 'herencias', sucesoId: 'deuda', texto: `${mayuscula(tuPersonaAntes(mundo, difunto.id))} debía dinero a gente que conoces. Tu parte serían ${enMoneda(mundo, tuya)}.`, opciones: [{ id: 'renunciar', texto: 'Renunciar a la herencia' }, { id: 'aceptar', texto: 'Pagar lo que debía' }] });
  }
  dinero -= deuda;

  if (casa && mia && quienes.length === 1) { quedarse(mundo, casa); mensajeCasa = 'una casa'; casa = null; }
  // Con más herederos, puedes quedarte la casa si les pagas su parte.
  const resto = casa && mia ? Math.round(valor * (1 - mia.parte)) : 0;
  const puedes = casa && mia && valor > 0 && !mundo.datos.herencias.espera && edadDe(mundo, protagonista(mundo)) >= 18 && mundo.datos.dinero.efectivo + dinero * mia.parte > resto;
  for (const q of quienes) {
    const deCasa = casa && !puedes ? valor * q.parte : 0;
    if (q.id === yo) ingresar(ctx, difunto, dinero * q.parte + deCasa, mensajeCasa);
    else dar(q.id, dinero * q.parte + deCasa);
  }
  if (mia && quienes.length > 1) ctx.emitir('herencia.repartida', { de: difunto.id, entre: quienes.map((q) => q.id), importe: Math.round((dinero + (casa ? valor : 0)) * mia.parte), favorito: mejor });
  if (puedes) {
    mundo.datos.herencias.espera = { de: difunto.id, casa: casa!, compensar: quienes.filter((q) => q.id !== yo).map((q) => ({ id: q.id, parte: Math.round(valor * q.parte) })), deuda: Math.round(valor * mia!.parte) };
    ctx.emitir('decision.plantear', { espera: true, origen: 'herencias', sucesoId: 'casa', texto: `${mayuscula(tuPersonaAntes(mundo, difunto.id))} ha dejado su casa a varias personas. ¿Qué hacéis con ella?`, opciones: [{ id: 'vender', texto: `Venderla y repartir: te tocan ${enMoneda(mundo, valor * mia!.parte)}` }, { id: 'quedar', texto: `Quedártela pagando ${enMoneda(mundo, resto)} a los demás` }] });
  }
}

/** El negocio de alguien que conocías pasa a sus herederos: puedes seguir con él o vender tu parte. */
function heredarNegocio(ctx: Contexto, difunto: Persona, quienes: Heredero[]) {
  const { mundo, azar } = ctx, yo = protagonista(mundo), h = mundo.datos.herencias, propio = mundo.datos.ocupaciones.de[difunto.id]?.empleo?.propio, mia = quienes.find((q) => q.id === yo.id);
  if (!propio || !mia || h.negocio || edadDe(mundo, yo) < 18) return;
  const e = negocioHeredado(mundo, propio, difunto.ciudadId, quienes.filter((q) => q.id !== yo.id).map((q) => ({ id: q.id, nombre: persona(mundo, q.id).nombre, parte: Math.round(q.parte * 10_000) / 10_000 })), 0.9 + azar.decimal() * 0.35);
  if (!mandas(e) || e.ciudadId !== yo.ciudadId) nombrarDirector(ctx, e);
  const valor = Math.round(Math.max(0, ofertaEmpresa(mundo, e)) * parteEmpresa(e));
  h.negocio = { de: difunto.id, e, valor };
  ctx.emitir('decision.plantear', { espera: true, origen: 'herencias', sucesoId: 'negocio', texto: `${mayuscula(tuPersonaAntes(mundo, difunto.id))} tenía un negocio: ${propio.nombre}. ${mia.parte < 0.995 ? `Te toca el ${Math.round(mia.parte * 100)} %.` : 'Ahora es tuyo.'}`, opciones: [{ id: 'seguir', texto: 'Quedarte con él' }, { id: 'vender', texto: `Vender tu parte por ${enMoneda(mundo, valor)}` }] });
}
/** Un negocio que ya funcionaba y del que solo se sabía el nombre. */
export function negocioHeredado(mundo: Mundo, propio: { tipo: string; nombre: string; desde: number }, ciudadId: string, socios: Empresa['socios'], tiron = 1.05): Empresa {
  const f = negocioEn(mundo, propio.tipo, ciudadId), e: Empresa = {
    id: mundo.datos.empresas.siguiente++, tipo: propio.tipo, nombre: propio.nombre, desde: propio.desde, capital: f.inversion, ciudadId, socios, director: null, delega: false, empleados: 0, locales: 1, otras: [], fama: 52, rivales: 40, tiron: Math.round(tiron * 1000) / 1000,
    contrato: null, caja: Math.round(f.inversion * 0.2), deuda: null, precios: 'normales', publicidad: false, reparto: 'todo', puesto: 0, cobrado: 0, grupo: null, historial: [],
  };
  e.empleados = plantillaIdeal(mundo, e);
  const c = cuentasEmpresa(mundo, e);
  if (propio.desde < mundo.anio - 1) e.historial = [2, 1].map((a) => ({ anio: mundo.anio - a, ventas: c.ventas, beneficio: c.beneficio }));
  return e;
}

/** Reparte lo que teníais en común cuando os separáis. */
function separar(ctx: Contexto, ex: string) {
  const { mundo } = ctx, h = mundo.datos.herencias, d = mundo.datos.dinero, suyo = mundo.datos.riqueza[ex];
  const comunes = mundo.datos.viviendas.tuyas.filter((v) => v.con === ex);
  const m = h.matrimonio?.con === ex ? h.matrimonio : null;
  h.matrimonio = null;
  const inventario = [comunes.length && (comunes.length === 1 ? 'una casa' : `${comunes.length} casas`), mundo.datos.bienes.vehiculos.length && (mundo.datos.bienes.vehiculos.length === 1 ? 'un vehículo' : `${mundo.datos.bienes.vehiculos.length} vehículos`), mundo.datos.empresas.tuyas.length && 'tu negocio', d.prestamos.length && 'las deudas'].filter((x) => !!x);
  if (m && inventario.length) ctx.emitir('diario.anotar', { texto: `El divorcio, en papeles: ${inventario.join(', ')} y el dinero. ${m.regimen === 'separacion' ? 'Teníais separación de bienes, así que cada cual se queda con lo suyo.' : m.regimen === 'mixto' ? 'Con vuestro régimen se compensa solo una parte.' : 'Lo ganado desde la boda es de los dos.'}`, tipo: 'dinero', personas: [ex] });
  if (m && REGIMENES[m.regimen].parte && suyo) {
    // Lo que cada uno haya ganado desde la boda se reparte según el régimen: casas, vehículos, negocios y deudas entran en la cuenta.
    const enComun = comunes.reduce((n, v) => n + valorCasa(mundo, v) * tuParte(v) - (v.hipoteca?.pendiente ?? 0) * tuParte(v), 0);
    const tuyo = Math.max(0, patrimonioNeto(mundo) - enComun - m.tuyo), deOtro = Math.max(0, suyo.ahorros + (suyo.casa ? valorCasa(mundo, suyo.casa) - suyo.casa.debe : 0) - m.suyo);
    const pasa = Math.round(((tuyo - deOtro) / 2) * REGIMENES[m.regimen].parte);
    if (pasa > renta(mundo, 500)) {
      const ahora = Math.min(pasa, Math.max(0, d.efectivo)), luego = pasa - ahora;
      if (ahora) ctx.emitir('dinero.mueve', { concepto: 'Reparto de la separación', importe: -ahora });
      if (luego > 0) deber(mundo, { pendiente: luego, interes: 0, cuota: Math.ceil(luego / 10), a: persona(mundo, ex).nombre });
      suyo.ahorros += pasa;
      ctx.emitir('diario.anotar', { texto: `Al divorciaros, los abogados han hecho números: le tocan ${enMoneda(mundo, pasa)} de lo que ganaste estando casad[o|a].${luego > 0 ? ' Una parte se la pagarás en diez años.' : ''}`, importante: true, tipo: 'dinero', personas: [ex] });
    } else if (pasa < -renta(mundo, 500)) {
      const cobra = Math.min(-pasa, suyo.ahorros);
      if (cobra > renta(mundo, 300)) {
        suyo.ahorros -= cobra;
        ctx.emitir('dinero.mueve', { concepto: 'Reparto de la separación', importe: cobra });
        ctx.emitir('diario.anotar', { texto: `Al divorciaros, te han tocado ${enMoneda(mundo, cobra)} de lo que ganó {persona} durante el matrimonio.`, importante: true, tipo: 'dinero', personas: [ex] });
      }
    }
  }
  comunes.forEach((v, i) => {
    const mitad = Math.max(0, Math.round((valorCasa(mundo, v) - (v.hipoteca?.pendiente ?? 0)) / 2));
    const tu = d.efectivo >= mitad, el = (suyo?.ahorros ?? 0) >= mitad;
    if (i === 0 && (tu || el)) {
      return ctx.emitir('decision.plantear', { espera: true, origen: 'herencias', sucesoId: `separacion:${v.id}:${ex}`, texto: `La casa es de los dos. ${persona(mundo, ex).nombre} y tú tenéis que decidir qué hacer con ella.`, opciones: [{ id: 'vender', texto: 'Venderla y repartir' }, ...(tu ? [{ id: 'quedar', texto: `Quedártela y pagarle ${enMoneda(mundo, mitad)}` }] : []), ...(el ? [{ id: 'ceder', texto: `Dejársela por ${enMoneda(mundo, mitad)}` }] : [])] });
    }
    venderComun(ctx, v);
  });
  if (d.vivienda === 'pareja' || d.vivienda === 'familia') recolocar(mundo);
}
function venderComun(ctx: Contexto, v: Vivienda) {
  const { mundo } = ctx, era = v.uso === 'hogar', { tuyo } = entregarCasa(mundo, v);
  ctx.emitir('dinero.mueve', { concepto: 'Venta de una casa', importe: tuyo });
  ctx.emitir('diario.anotar', { texto: `Habéis vendido la casa y os habéis repartido el dinero. Te quedan ${enMoneda(mundo, tuyo)} y varias cajas con cosas de los dos.`, importante: true, tipo: 'dinero' });
  if (era) recolocar(mundo);
}

export const herencias: Sistema = {
  id: 'herencias',
  propio: true,

  iniciar: ({ mundo }) => void (mundo.datos.herencias = { matrimonio: null, testamento: null, espera: null, negocio: null, recibido: [], dejado: null, lectura: [], pleitos: [] }),

  olvida({ mundo }, id) {
    const h = mundo.datos.herencias;
    if (h.testamento) h.testamento = quitarDelTestamento(h.testamento, id);
    h.pleitos = h.pleitos.filter((x) => x.a !== id && x.b !== id);
    h.recibido = h.recibido.filter((x) => x.de !== id);
  },

  escucha: {
    'persona.fallece'(ctx, { personaId }) {
      const { mundo } = ctx, h = mundo.datos.herencias, yo = mundo.protagonistaId;
      if (personaId === yo) {
        if (h.dejado) return;
        const pareja = mundo.datos.parejas.findLast((x) => (x.a === yo || x.b === yo) && x.fin === 'muerte' && x.hasta === mundo.anio && !persona(mundo, x.a === yo ? x.b : x.a).fallecimiento) ?? null;
        h.dejado = legado(mundo, pareja).filter((x) => x.importe > 0);
        if (h.testamento) Object.assign(h, leerTestamento(ctx, h.testamento, h.dejado, pareja));
        for (const x of h.dejado) { const r = x.id && mundo.datos.riqueza[x.id]; if (r) r.ahorros += x.importe; }
        return;
      }
      if (h.testamento) h.testamento = quitarDelTestamento(h.testamento, personaId);
      if (protagonista(mundo).fallecimiento) return void delete mundo.datos.riqueza[personaId];
      if (h.matrimonio?.con === personaId) h.matrimonio = null;
      for (const v of mundo.datos.viviendas.tuyas) if (v.con === personaId) {
        // Su mitad es para ti, y el seguro de vida paga su parte de la hipoteca.
        v.con = null;
        if (v.hipoteca) { v.hipoteca.pendiente = Math.round(v.hipoteca.pendiente / 2); v.hipoteca.cuota = Math.round(v.hipoteca.cuota / 2); }
      }
      repartir(ctx, persona(mundo, personaId));
      if (mundo.datos.dinero.vivienda === 'pareja' && !conviviente(mundo)) recolocar(mundo);
    },

    'pareja.termina'(ctx, { a, b, motivo }) {
      const yo = ctx.mundo.protagonistaId;
      if (motivo === 'ruptura' && (a === yo || b === yo)) separar(ctx, a === yo ? b : a);
    },

    'pareja.separa'({ mundo }) { if (mundo.datos.dinero.vivienda === 'pareja') recolocar(mundo); },

    'pareja.avanza'(ctx, { a, b, tipo }) {
      const { mundo } = ctx, yo = mundo.protagonistaId;
      if (tipo !== 'matrimonio' || (a !== yo && b !== yo)) return;
      const con = a === yo ? b : a, r = mundo.datos.riqueza[con];
      const suyo = (r?.ahorros ?? 0) + (r?.casa ? valorCasa(mundo, r.casa) - r.casa.debe : 0), tuyo = Math.max(0, patrimonioNeto(mundo));
      mundo.datos.herencias.matrimonio = { con, regimen: regimenDe(mundo, con), tuyo, suyo };
    },

    'testamento.hacer'(ctx, { testamento: t }) {
      const { mundo } = ctx, motivo = motivoNoTestar(mundo) ?? (t && motivoNoRepartir(mundo, t));
      if (motivo) throw new Error(motivo);
      mundo.datos.herencias.testamento = t && { partes: t.partes.map((p) => ({ ...p })), cosas: { ...t.cosas }, anio: mundo.anio, contado: false };
      ctx.emitir('dinero.mueve', { concepto: 'Notario', importe: -costeTestamento(mundo) });
      ctx.emitir('diario.anotar', { texto: t ? 'Has hecho testamento. El notario lo ha leído en voz alta y ha sonado más serio de lo que esperabas.' : 'Has anulado tu testamento: se repartirá como diga la ley.', menor: true, tipo: 'dinero' });
    },
    'testamento.contar'(ctx) {
      const { mundo } = ctx, motivo = motivoNoContarlo(mundo);
      if (motivo) throw new Error(motivo);
      contarTestamento(ctx);
    },

    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) {
      if (origen !== 'herencias') return;
      const { mundo } = ctx, h = mundo.datos.herencias, [que, id, ex] = sucesoId.split(':');
      if (que === 'separacion') {
        const v = mundo.datos.viviendas.tuyas.find((x) => x.id === Number(id)), suyo = mundo.datos.riqueza[ex!];
        if (!v) return;
        const mitad = Math.max(0, Math.round((valorCasa(mundo, v) - (v.hipoteca?.pendiente ?? 0)) / 2));
        if (opcionId === 'quedar') {
          v.con = null;
          if (suyo) suyo.ahorros += mitad;
          ctx.emitir('dinero.mueve', { concepto: 'Reparto de la separación', importe: -mitad });
          return ctx.emitir('diario.anotar', { texto: 'Te has quedado con la casa. Hay huecos más claros en las paredes, donde estaban sus cuadros.', importante: true, tipo: 'dinero' });
        }
        if (opcionId === 'vender') return venderComun(ctx, v);
        const era = v.uso === 'hogar';
        mundo.datos.viviendas.tuyas = mundo.datos.viviendas.tuyas.filter((x) => x !== v);
        if (suyo) { suyo.ahorros -= mitad; suyo.casa ??= { tipo: v.tipo, metros: v.metros, zona: v.zona, estado: v.estado, ciudadId: v.ciudadId, encanto: v.encanto, construida: v.construida, crece: creceDesde(v), debe: v.hipoteca?.pendiente ?? 0 }; }
        ctx.emitir('dinero.mueve', { concepto: 'Reparto de la separación', importe: mitad });
        if (era) recolocar(mundo);
        return ctx.emitir('diario.anotar', { texto: `Le has dejado la casa a cambio de ${enMoneda(mundo, mitad)}. Has devuelto las llaves por el buzón.`, importante: true, tipo: 'dinero' });
      }
      if (que === 'negocio') {
        const x = h.negocio;
        h.negocio = null;
        if (!x) return;
        const de = mundo.personas[x.de] && [x.de];
        // Quien ya no está deja su parte a los suyos.
        for (const s of x.e.socios) if (s.id && (!mundo.personas[s.id] || persona(mundo, s.id).fallecimiento)) { s.id = null; s.nombre = `la familia de ${s.nombre}`; }
        if (opcionId === 'seguir') { mundo.datos.empresas.tuyas.push(x.e); ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 4 }); }
        else ctx.emitir('dinero.mueve', { concepto: 'Herencias', importe: x.valor });
        return ctx.emitir('diario.anotar', { texto: opcionId === 'seguir' ? `Te has quedado con ${x.e.nombre}${de ? ', el negocio de {persona}' : ''}. Los clientes de siempre te miran con curiosidad.` : `Has vendido tu parte de ${x.e.nombre} por ${enMoneda(mundo, x.valor)}.`, importante: true, tipo: 'familia', ...(de && { personas: de }) });
      }
      const { espera } = h;
      if (!espera) return;
      h.espera = null;
      const difunto = mundo.personas[espera.de], personas = difunto && [difunto.id];
      if (que === 'deuda') {
        if (opcionId === 'aceptar') {
          ctx.emitir('dinero.mueve', { concepto: 'Deudas heredadas', importe: -espera.deuda });
          ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 3 });
        }
        return ctx.emitir('diario.anotar', { texto: opcionId === 'aceptar' ? 'Has pagado lo que debía {persona}. Nadie podrá decir nada de su nombre.' : 'Has renunciado a la herencia de {persona}. Solo quedaban deudas.', importante: true, tipo: 'familia', personas });
      }
      const pareja = conviviente(mundo);
      if (opcionId === 'quedar' && espera.casa) {
        ctx.emitir('dinero.mueve', { concepto: 'Compra a otros herederos', importe: -espera.compensar.reduce((n, x) => n + x.parte, 0) });
        quedarse(mundo, espera.casa);
      } else ctx.emitir('dinero.mueve', { concepto: 'Herencias', importe: espera.deuda });
      // Una casa que se queda uno solo no siempre sienta bien a los demás.
      if (opcionId === 'quedar') for (const x of espera.compensar) {
        const v = vinculoCon(mundo, x.id);
        if (!v || persona(mundo, x.id).fallecimiento || !ctx.azar.ocurre(Math.min(0.75, 0.25 + v.trato.roce / 120 + (tieneRasgo(mundo, x.id, 'rencoroso') ? 0.25 : 0)))) continue;
        tocar(v.trato, { roce: 32, confianza: -10 });
        ctx.emitir('vinculo.cambia', { personaId: x.id, cercania: -12, suceso: true });
        ctx.emitir('diario.anotar', { texto: '{persona} cree que te has quedado con la casa por menos de lo que vale, y se lo ha dicho a toda la familia.', tipo: 'familia', importante: true, personas: [x.id] });
        break;
      }
      for (const x of espera.compensar) { const r = mundo.datos.riqueza[x.id]; if (r) r.ahorros += x.parte; }
      ctx.emitir('diario.anotar', { texto: opcionId === 'quedar' ? `Te has quedado con la casa de {persona}.${pareja || hogar(mundo) ? '' : ' Huele igual que siempre.'}` : `Habéis vendido la casa de {persona} y te han tocado ${enMoneda(mundo, espera.deuda)}.`, importante: true, tipo: 'familia', personas });
    },
  },
};
