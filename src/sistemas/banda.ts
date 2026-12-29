/** Una banda: entrar, subir, cumplir encargos o negarse, y salir. Lo que descubre la policía lo lleva `justicia`. */
import { BANDA, ENCARGOS, LANCES_BANDA, NOMBRES_BANDA, RANGOS, type Encargo } from '../datos/banda';
import type { Efectos } from '../datos/lances';
import { ciudadPorId, PAISES } from '../datos/paises';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { enFilas, enFuga, enPrision, estaPreso } from './ausencia';
import { tieneRasgo } from './caracter';
import { hacer, motivoNoHacer, type Requisitos } from './energia';
import { elegirLance, plantearLance, resolverLance } from './lances';
import { redondo, renta } from './lugar';
import { idiomasDe, planMudanza } from './residencia';
import { limitar } from './salud';
import { conSuerte } from './suerte';
import { enMoneda } from './textos';
import { conPapel, dejarDeCoincidir, esFamilia, esMiPareja, llegar, vinculoCon } from './vinculos';

export interface MiBanda {
  nombre: string;
  /** Quién manda, mientras no seas tú. */
  jefe: string | null;
  rango: number;
  puntos: number;
  /** De 0 a 100: lo que se fían de ti. */
  lealtad: number;
  /** De 0 a 100: la gente que te la tiene jurada. */
  amenaza: number;
  desde: number;
  ganado: number;
}
export type Salida = 'pagar' | 'huir' | 'colaborar';

declare module '../motor/tipos' {
  interface DatosSistemas {
    banda: {
      actual: MiBanda | null;
      /** Un encargo que espera respuesta. */
      encargo: string | null;
      vistas: Record<string, number>;
      /** De las que ya has salido. `peligro`: si todavía se acuerdan de ti. */
      antes: { nombre: string; desde: number; hasta: number; salida: Salida | 'expulsion'; peligro: number }[];
      intento: number | null;
    };
  }
  interface Eventos {
    'banda.buscar': Record<string, never>;
    'banda.salir': { como: Salida; ciudadId?: string };
    'banda.mandar': Record<string, never>;
  }
}

export const bandaInicial = (): Mundo['datos']['banda'] => ({ actual: null, encargo: null, vistas: {}, antes: [], intento: null });
const datos = (mundo: Mundo) => mundo.datos.banda;

/** Alguien de tu vida que ya anda en esto. */
export const contactoBanda = (mundo: Mundo): string | null => Object.entries(mundo.datos.justicia.otros).find(([id, x]) => x.resultado !== 'absuelto' && mundo.personas[id] && !persona(mundo, id).fallecimiento && (vinculoCon(mundo, id)?.cercania ?? 0) >= 30 && !vinculoCon(mundo, id)!.enemistad)?.[0] ?? null;
const andasCerca = (mundo: Mundo) => { const j = mundo.datos.justicia; return j.golpes >= 2 || j.casos.some((c) => c.culpable) || j.historial.some((s) => s.resultado !== 'absuelto') || !!contactoBanda(mundo); };
const BUSCAR: Requisitos = { clave: 'banda:buscar', energia: 10, porAnio: 1, edad: [18, 65] };
export function motivoNoBuscarBanda(mundo: Mundo): string | null {
  return datos(mundo).actual ? 'Ya estás en una' : enFuga(mundo) ? 'Te están buscando' : enFilas(mundo) ? 'Estás haciendo el servicio militar' : motivoNoHacer(mundo, BUSCAR) ?? (andasCerca(mundo) ? null : 'No conoces a nadie de ese mundo');
}
export const costeSalir = (mundo: Mundo) => { const a = datos(mundo).actual; return a ? redondo(renta(mundo, RANGOS[a.rango]!.salir)) : 0; };
const SALIR: Requisitos = { clave: 'banda:salir', energia: 10, porAnio: 1 };
/** A qué ciudades podrías escapar: primero donde hablas el idioma. */
export function destinosHuida(mundo: Mundo): string[] {
  const { paisId } = protagonista(mundo), hablas = idiomasDe(mundo);
  return PAISES.filter((p) => p.id !== paisId).map((p) => ({ id: p.ciudades[0]!.id, n: (hablas[p.idioma] ?? 0) / 25 + p.sueldos })).sort((a, b) => b.n - a.n).slice(0, 12).map((x) => x.id);
}
export const costeHuida = (mundo: Mundo, ciudadId: string) => planMudanza(mundo, ciudadId, 'asilo', true).coste;
export function motivoNoSalir(mundo: Mundo, como: Salida, ciudadId = destinosHuida(mundo)[0]): string | null {
  const a = datos(mundo).actual, { efectivo } = mundo.datos.dinero;
  if (!a) return 'No estás en ninguna banda';
  if (como === 'huir' && !ciudadId) return 'No hay adónde ir';
  return motivoNoHacer(mundo, SALIR) ?? (como === 'pagar' && efectivo < costeSalir(mundo) ? 'No puedes pagarlo' : como === 'huir' && efectivo < costeHuida(mundo, ciudadId!) ? 'No puedes pagar el viaje' : null);
}
const MANDAR: Requisitos = { clave: 'banda:mandar', energia: 18, porAnio: 1 };
export const motivoNoMandar = (mundo: Mundo): string | null => { const a = datos(mundo).actual; return !a || a.rango !== 3 ? 'Todavía no estás tan arriba' : motivoNoHacer(mundo, MANDAR); };
export const probabilidadMandar = (mundo: Mundo): number => { const a = datos(mundo).actual!; return limitar(0.2 + a.lealtad / 300 + (a.puntos - RANGOS[2]!.sube) / 130, 0.1, 0.7); };

function entrar(ctx: Contexto, conocido?: string | null) {
  const { mundo, azar } = ctx, d = datos(mundo), usados = d.antes.map((x) => x.nombre), libres = NOMBRES_BANDA.filter((n) => !usados.includes(n)), nombre = azar.elegir(libres.length ? libres : NOMBRES_BANDA);
  const jefe = llegar(ctx, { papel: 'banda', edad: azar.entero(44, 66) }, nombre);
  for (let i = 0; i < 2; i++) llegar(ctx, { papel: 'banda', edad: azar.entero(20, 48) }, nombre);
  d.actual = { nombre, jefe: jefe.id, rango: 0, puntos: 0, lealtad: conocido ? 48 : 40, amenaza: 5, desde: mundo.anio, ganado: 0 };
  ctx.emitir('diario.anotar', { texto: `Has entrado en una banda: ${nombre}. Manda {persona}, que te ha mirado las manos antes que la cara.`, importante: true, personas: [jefe.id] });
}
function salir(ctx: Contexto, salida: Salida | 'expulsion', peligro: number) {
  const { mundo } = ctx, d = datos(mundo), a = d.actual;
  if (!a) return;
  d.actual = null; d.encargo = null;
  d.antes.push({ nombre: a.nombre, desde: a.desde, hasta: mundo.anio, salida, peligro: Math.round(limitar(peligro)) });
  for (const id of conPapel(mundo, 'banda')) dejarDeCoincidir(ctx, id);
}
/** Todo lo que cambia dentro de la banda. */
function aplicar(ctx: Contexto, e: Efectos) {
  const a = datos(ctx.mundo).actual;
  if (!a) return;
  a.lealtad = Math.round(limitar(a.lealtad + (e.lealtad ?? 0)));
  a.amenaza = Math.round(limitar(a.amenaza + (e.amenaza ?? 0)));
  a.puntos = Math.max(0, a.puntos + (e.puntos ?? 0));
  if (a.lealtad < 8 && a.rango < 4) {
    ctx.emitir('persona.efecto', { personaId: ctx.mundo.protagonistaId, felicidad: -8, salud: -8 });
    ctx.emitir('diario.anotar', { texto: `Ya no se fían de ti. ${a.nombre} te ha echado, y no ha sido una conversación agradable.`, importante: true });
    salir(ctx, 'expulsion', 30 + a.rango * 12);
  }
}
function subir(ctx: Contexto) {
  const { mundo } = ctx, a = datos(mundo).actual!;
  if (a.rango >= 3 || a.puntos < RANGOS[a.rango]!.sube || a.lealtad < 40) return;
  a.rango += 1; a.amenaza = Math.min(100, a.amenaza + 6);
  ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 5 });
  ctx.emitir('diario.anotar', { texto: `Has subido en ${a.nombre}. Ahora estás: ${RANGOS[a.rango]!.nombre.toLowerCase()}. Más dinero, y más gente que sabe tu nombre.`, importante: true });
}
function mandar(ctx: Contexto, texto: string) {
  const { mundo } = ctx, a = datos(mundo).actual!;
  a.rango = 4; a.jefe = null; a.lealtad = Math.max(60, a.lealtad); a.amenaza = Math.min(100, a.amenaza + 15);
  ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 7 });
  ctx.emitir('diario.anotar', { texto, importante: true });
}
export const encargoPorId = (id: string): Encargo | undefined => ENCARGOS.find((e) => e.id === id);
function pedirEncargo(ctx: Contexto) {
  const { mundo, azar } = ctx, d = datos(mundo), a = d.actual!, posibles = ENCARGOS.filter((e) => a.rango >= e.rango[0] && a.rango <= e.rango[1] && (d.vistas[e.id] ?? -9) < mundo.anio - 2);
  if (!posibles.length) return;
  const e = azar.elegir(posibles), jefe = a.jefe ? persona(mundo, a.jefe).nombre : null;
  d.vistas[e.id] = mundo.anio; d.encargo = e.id;
  const paga = (n: number) => `Unos ${enMoneda(mundo, redondo(renta(mundo, n)))}`, medio = (e.gana[0] + e.gana[1]) / 2;
  ctx.emitir('decision.plantear', {
    origen: 'banda', sucesoId: 'encargo', espera: true, texto: `${jefe ? `${jefe} te ha mandado llamar.` : `${a.nombre} espera que decidas.`} ${e.texto}`,
    opciones: [
      { id: 'aceptar', texto: jefe ? 'Aceptar' : 'Seguir adelante', detalle: `${paga(medio)}. ${e.riesgo >= 0.14 ? 'Muy arriesgado' : e.riesgo >= 0.08 ? 'Arriesgado' : 'Poco riesgo'}` },
      { id: 'medias', texto: 'Hacerlo a medias', detalle: `${paga(medio * 0.4)}. Menos riesgo, y se darán cuenta` },
      { id: 'negarte', texto: jefe ? 'Negarte' : 'Dejarlo pasar', detalle: 'Se fiarán menos de ti' },
    ],
  });
}
function resolverEncargo(ctx: Contexto, que: string) {
  const { mundo, azar } = ctx, d = datos(mundo), a = d.actual, e = d.encargo && encargoPorId(d.encargo), yo = mundo.protagonistaId;
  d.encargo = null;
  if (!a || !e) return;
  if (que === 'negarte') {
    ctx.emitir('persona.efecto', { personaId: yo, felicidad: 2 });
    ctx.emitir('diario.anotar', { texto: a.jefe ? 'Te has negado a un encargo. Nadie ha gritado, y eso es lo que te preocupa.' : 'Has dejado pasar el asunto. Algunos esperaban otra cosa de quien manda.' });
    return aplicar(ctx, { lealtad: a.jefe ? -15 : -8 });
  }
  const medias = que === 'medias', conciencia = ['responsable', 'generoso', 'sensible'].some((r) => tieneRasgo(mundo, yo, r)), n = redondo(renta(mundo, azar.entero(...e.gana)) * (medias ? 0.4 : 1));
  const pillan = azar.ocurre(conSuerte(mundo, e.riesgo * (medias ? 0.55 : 1), -0.03));
  if (!pillan) { a.ganado += n; ctx.emitir('dinero.mueve', { concepto: 'Dinero de origen ilegal', importe: n }); }
  ctx.emitir('persona.efecto', { personaId: yo, felicidad: -e.pesa * (conciencia ? 1.5 : 0.8) * (medias ? 0.6 : 1) });
  ctx.emitir('diario.anotar', { texto: pillan ? 'El encargo se ha torcido. Cuando has llegado, la policía ya estaba allí.' : medias ? `Has hecho el encargo a medias. Has sacado ${enMoneda(mundo, n)} y unas cuantas miradas.` : `${e.hecho} Has sacado ${enMoneda(mundo, n)}.`, importante: pillan });
  aplicar(ctx, { puntos: pillan ? 0 : Math.round(e.puntos * (medias ? 0.35 : 1)), lealtad: pillan ? 2 : medias ? -5 : 6, amenaza: Math.round(e.amenaza * (medias ? 0.5 : 1)) });
  if (pillan) return ctx.emitir('justicia.implicar', { delito: e.delito, yaMismo: true });
  if (azar.ocurre(0.3)) ctx.emitir('justicia.implicar', { delito: e.delito });
  if (datos(mundo).actual) subir(ctx);
}
/** Quien se fue por las malas puede llevarse un susto años después. */
function rencores(ctx: Contexto) {
  const { mundo, azar } = ctx, yo = mundo.protagonistaId;
  for (const x of datos(mundo).antes) {
    if (!x.peligro) continue;
    if (mundo.anio - x.hasta >= BANDA.rencor) { x.peligro = 0; continue; }
    if (!enPrision(mundo) && azar.ocurre(conSuerte(mundo, x.peligro / 420, -0.03))) {
      ctx.emitir('persona.efecto', { personaId: yo, felicidad: -10, salud: -azar.entero(6, 16) });
      ctx.emitir('diario.anotar', { texto: `${x.nombre} no te ha olvidado. Te han esperado en la puerta de casa y has pasado una semana en el hospital.`, importante: true, tipo: 'salud' });
      x.peligro = Math.round(x.peligro * 0.4);
    } else x.peligro = Math.round(x.peligro * 0.88);
  }
}

export const banda: Sistema = {
  id: 'banda',
  propio: true,
  iniciar: ({ mundo }) => void (mundo.datos.banda = bandaInicial()),
  olvida({ mundo }, id) { const a = datos(mundo).actual; if (a?.jefe === id) a.jefe = null; },
  continua: ({ mundo }) => void (mundo.datos.banda = bandaInicial()),

  anual(ctx) {
    const { mundo, azar } = ctx, d = datos(mundo), yo = protagonista(mundo), edad = edadDe(mundo, yo);
    if (yo.fallecimiento) return;
    rencores(ctx);
    const a = d.actual;
    if (!a) {
      if (edad < 18 || edad > 55 || enPrision(mundo) || enFuga(mundo) || enFilas(mundo) || mundo.anio - (d.intento ?? -99) < 5 || !andasCerca(mundo) || !azar.ocurre(BANDA.propuesta)) return;
      d.intento = mundo.anio;
      const con = contactoBanda(mundo);
      return ctx.emitir('decision.plantear', {
        origen: 'banda', sucesoId: 'propuesta', espera: true, ...(con && { personaId: con }),
        texto: con ? `${persona(mundo, con).nombre} quiere presentarte a cierta gente. Dice que hay dinero fácil y que solo tienes que escuchar.` : 'Alguien se ha enterado de lo que has hecho y te invita a un café. Trabaja para una gente a la que le vendría bien alguien como tú.',
        opciones: [{ id: 'entrar', texto: 'Aceptar y entrar', detalle: 'Da dinero. Salir no es tan fácil como entrar' }, { id: 'no', texto: 'Decir que no' }, { id: 'pensar', texto: 'Terminar el café y no volver' }],
      });
    }
    // Si falta quien mandaba, el sitio queda libre.
    if (a.jefe && (!mundo.personas[a.jefe] || persona(mundo, a.jefe).fallecimiento || estaPreso(mundo, a.jefe))) {
      const antes = mundo.personas[a.jefe]?.nombre ?? 'Quien mandaba';
      a.jefe = null;
      if (a.rango >= 3) mandar(ctx, `${antes} ya no está al frente de ${a.nombre}. Todo el mundo se ha girado hacia ti.`);
    }
    if (!a.jefe && a.rango < 4) { a.jefe = llegar(ctx, { papel: 'banda', edad: azar.entero(38, 60) }, a.nombre).id; ctx.emitir('diario.anotar', { texto: `Ahora manda {persona} en ${a.nombre}. Ha cambiado las sillas de sitio para que se note.`, personas: [a.jefe] }); }
    if (conPapel(mundo, 'banda').length < 3) llegar(ctx, { papel: 'banda', edad: azar.entero(20, 48) }, a.nombre);
    // Desde prisión no hay encargos: solo esperan que no hables.
    if (enPrision(mundo)) { a.amenaza = Math.round(a.amenaza * 0.85); a.lealtad = Math.min(100, a.lealtad + 3); return; }
    if (enFuga(mundo) || enFilas(mundo)) return;
    if (edad >= 74) { ctx.emitir('diario.anotar', { texto: `A tu edad, ${a.nombre} ya no te pide nada. Te han regalado un reloj y no has querido mirar de dónde salía.`, importante: true }); return salir(ctx, 'pagar', 0); }
    const r = RANGOS[a.rango]!, n = redondo(renta(mundo, azar.entero(...r.gana)));
    a.ganado += n;
    ctx.emitir('dinero.mueve', { concepto: 'Dinero de origen ilegal', importe: n });
    a.amenaza = Math.round(limitar(a.amenaza * 0.9 + a.rango * 1.5));
    if (azar.ocurre(conSuerte(mundo, BANDA.redada * (a.rango + 1), -0.02))) { ctx.emitir('diario.anotar', { texto: `Ha habido una redada contra ${a.nombre} y han dado con tu nombre.`, importante: true }); ctx.emitir('justicia.implicar', { delito: 'banda', yaMismo: true }); return; }
    if (azar.ocurre(conSuerte(mundo, (a.amenaza / 100) * BANDA.ataque, -0.03))) {
      ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: -9, salud: -azar.entero(6, 18) });
      ctx.emitir('diario.anotar', { texto: azar.elegir(['Han ido a por ti a la salida de un restaurante. Has salido por la cocina, y de ahí al hospital.', 'Alguien de otra banda te ha encontrado antes que tú a él. Dos semanas en el hospital, con la puerta vigilada.']), importante: true, tipo: 'salud' });
      a.amenaza = Math.round(a.amenaza * 0.55);
    }
    if (azar.ocurre(BANDA.sospecha)) {
      const cerca = Object.keys(mundo.datos.vinculos.con).filter((id) => !persona(mundo, id).fallecimiento && edadDe(mundo, persona(mundo, id)) >= 14 && (esMiPareja(mundo, id) || (esFamilia(mundo, id) && vinculoCon(mundo, id)!.cercania >= 40)));
      if (cerca.length) { const id = azar.elegir(cerca); ctx.emitir('vinculo.cambia', { personaId: id, cercania: -9, suceso: true }); ctx.emitir('diario.anotar', { texto: '{persona} ha visto cuánto dinero llevas encima y no ha preguntado. Lleva días sin preguntarte nada.', personas: [id], tipo: 'familia' }); }
    }
    if (azar.ocurre(0.72)) return pedirEncargo(ctx);
    const l = elegirLance(ctx, LANCES_BANDA, d.vistas, (x) => a.rango >= (x.desde ?? 0)), otros = conPapel(mundo, 'banda');
    if (l) plantearLance(ctx, 'banda', l, l.id === 'cena' && otros[0] ? otros[0] : undefined);
  },

  escucha: {
    'banda.buscar'(ctx) {
      const { mundo, azar } = ctx, motivo = motivoNoBuscarBanda(mundo);
      if (motivo) throw new Error(motivo);
      hacer(ctx, BUSCAR);
      const con = contactoBanda(mundo);
      if (azar.ocurre(conSuerte(mundo, BANDA.buscar + (con ? 0.2 : 0)))) return entrar(ctx, con);
      ctx.emitir('diario.anotar', { texto: 'Has preguntado por ahí y se han hecho los sordos. Si les interesas, te buscarán.' });
    },
    'banda.mandar'(ctx) {
      const { mundo, azar } = ctx, motivo = motivoNoMandar(mundo), a = datos(mundo).actual;
      if (motivo || !a) throw new Error(motivo ?? '');
      const p = probabilidadMandar(mundo), { jefe } = a;
      hacer(ctx, MANDAR);
      if (jefe) { ctx.emitir('vinculo.cambia', { personaId: jefe, cercania: -60 }); }
      if (azar.ocurre(conSuerte(mundo, p))) {
        if (jefe && mundo.personas[jefe] && vinculoCon(mundo, jefe)) dejarDeCoincidir(ctx, jefe);
        return mandar(ctx, `Has pedido el sitio delante de todos y nadie ha dicho que no. ${a.nombre} es cosa tuya.`);
      }
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: -12, salud: -15 });
      ctx.emitir('diario.anotar', { texto: `Has intentado quedarte con ${a.nombre} y te han dejado sin apoyo a mitad de frase. Estás fuera, y con enemigos.`, importante: true });
      salir(ctx, 'expulsion', 85);
    },
    'banda.salir'(ctx, { como, ciudadId }) {
      const { mundo, azar } = ctx, motivo = motivoNoSalir(mundo, como, ciudadId), a = datos(mundo).actual;
      if (motivo || !a) throw new Error(motivo ?? '');
      if (como === 'huir') {
        const { nombre, rango } = a;
        if (!ciudadId || !destinosHuida(mundo).includes(ciudadId)) throw new Error('Elige adónde vas');
        hacer(ctx, SALIR);
        salir(ctx, 'huir', 16 + rango * 5);
        ctx.emitir('diario.anotar', { texto: `Has dejado ${nombre} sin despedirte. Una maleta, y el teléfono en una papelera del aeropuerto.`, importante: true });
        return ctx.emitir('residencia.huir', { ciudadId });
      }
      hacer(ctx, SALIR);
      if (como === 'pagar') {
        const coste = costeSalir(mundo), { nombre } = a;
        ctx.emitir('dinero.mueve', { concepto: 'Salir de la banda', importe: -coste });
        ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 10 });
        ctx.emitir('diario.anotar', { texto: `Has pagado ${enMoneda(mundo, coste)} para que ${nombre} se olvide de ti. Os habéis dado la mano, y has contado los dedos después.`, importante: true });
        return salir(ctx, 'pagar', 4);
      }
      const { jefe, nombre, rango } = a, j = mundo.datos.justicia;
      if (jefe && mundo.personas[jefe]) { ctx.emitir('vinculo.cambia', { personaId: jefe, cercania: -90 }); j.otros[jefe] = { delito: 'banda', gravedad: 2, anio: mundo.anio, resultado: 'prision', hasta: mundo.anio + azar.entero(6, 14) }; }
      // A cambio de lo que cuentas, no se te acusa de lo que hiciste con ellos.
      const suyos = new Set(ENCARGOS.map((e) => e.delito));
      j.casos = j.casos.filter((c) => !suyos.has(c.delito));
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: -3 });
      ctx.emitir('diario.anotar', { texto: `Has contado a la policía todo lo que sabías de ${nombre}. A ti no te acusan de nada. Ellos saben quién ha hablado.`, importante: true });
      salir(ctx, 'colaborar', 55 + rango * 10);
    },
    'residencia.cambia'(ctx, { antes }) {
      const { mundo } = ctx, d = datos(mundo), fuera = protagonista(mundo).paisId !== antes.paisId;
      // Lejos cuesta más encontrarte.
      for (const x of d.antes) if (x.peligro) x.peligro = Math.round(x.peligro * (fuera ? 0.35 : 0.65));
      if (fuera && d.actual) { const { nombre, rango } = d.actual; ctx.emitir('diario.anotar', { texto: `Al irte del país has dejado atrás ${nombre}. No les ha gustado enterarse por otros.` }); salir(ctx, 'huir', 16 + rango * 5); }
    },
    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) {
      if (origen !== 'banda') return;
      const { mundo } = ctx;
      if (sucesoId === 'propuesta') {
        if (opcionId === 'entrar') { if (!datos(mundo).actual) entrar(ctx, contactoBanda(mundo)); return; }
        ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 2 });
        return ctx.emitir('diario.anotar', { texto: opcionId === 'no' ? 'Has dicho que no, gracias. Has pagado tu café, por si acaso.' : 'Has terminado el café y has cambiado de cafetería para siempre.' });
      }
      if (sucesoId === 'encargo') return resolverEncargo(ctx, opcionId);
      const r = resolverLance(ctx, LANCES_BANDA, sucesoId, opcionId);
      if (r) aplicar(ctx, r.efectos);
    },
  },
};
/** Para la pantalla: en qué país está cada ciudad a la que podrías escapar. */
export const paisDeCiudad = (ciudadId: string) => PAISES.find((p) => p.id === ciudadPorId(ciudadId).paisId)!.nombre;
