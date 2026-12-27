/** Tu casa por dentro: qué habitaciones hay, cómo están, quién vive en ellas y lo que haces en cada una. */
import { medioDe } from '../datos/vehiculos';
import {
  ACCIONES_CASA, accionCasa, CALIDADES, DECORABLES, ESTILOS, LANCES_HOGAR, LIBRES, NOMBRE_CUARTO, ORDEN_LIBRES, TALLA_CUARTO, type AccionCasa, type Calidad, type Cuarto, type Estilo, type Libre,
} from '../datos/interior';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { invitables, probabilidadVenir } from './anfitrion';
import { enFilas, enPrision } from './ausencia';
import { esReal } from './corona';
import { enCasa, motivoFamilia } from './cuna';
import { custodiaDe } from './descendencia';
import { conviviente } from './dinero';
import { hacer, motivoNoHacer, vecesHecho, type Requisitos } from './energia';
import { adultosEnCasa } from './hijos';
import { elegirLance, plantearLance, resolverLance } from './lances';
import { aqui, redondo } from './lugar';
import { hermanosDe, hijosDe, parejaActual } from './parentesco';
import { limitar } from './salud';
import { conSuerte } from './suerte';
import { amistades, conPareja, esFamilia, esMiPareja, vinculoCon } from './vinculos';
import { hogar, mejorasDe, pisoAlquilado, type Edificio } from './viviendas';

/** Lo que has puesto en una casa. Lo que falta está como venía. */
export interface Interior { estilos: Partial<Record<Cuarto, Estilo>>; muebles: { calidad: Calidad; desde: number }; libres: Libre[] }
export interface DatosInterior {
  casas: Record<string, Interior>;
  /** Quien duerme en el cuarto de invitados, y en qué casa. */
  huesped: { id: string; desde: number; casa: string } | null;
  vistas: Record<string, number>;
}
declare module '../motor/tipos' {
  interface DatosSistemas { interior?: DatosInterior }
  interface Eventos {
    'hogar.hacer': { accion: string; personaId?: string };
    'hogar.decorar': { cuarto: Cuarto; estilo: Estilo };
    'hogar.amueblar': { calidad: Calidad };
    /** Poner algo en una habitación que sobra. `quita`: lo que había en ella. */
    'hogar.cuarto': { que: Libre; quita?: Libre };
    'hogar.acoger': { personaId: string };
    'hogar.despedir': Record<string, never>;
  }
}

export const interiorInicial = (): DatosInterior => ({ casas: {}, huesped: null, vistas: {} });
const datos = (mundo: Mundo): DatosInterior => (mundo.datos.interior ??= interiorInicial());
const redondeo = (mundo: Mundo, n: number) => redondo(aqui(mundo, n));

/** La casa concreta en la que vives, si la has elegido tú. */
export const casaActual = (mundo: Mundo): (Edificio & { id: number }) | null => {
  const { vivienda } = mundo.datos.dinero;
  return vivienda === 'propia' ? hogar(mundo) : vivienda === 'alquiler' ? pisoAlquilado(mundo) : null;
};
const clave = (mundo: Mundo) => { const { vivienda } = mundo.datos.dinero, c = casaActual(mundo); return `${vivienda}:${c ? c.id : protagonista(mundo).ciudadId}`; };
/** En una casa que no es tuya solo mandas en tu cuarto. */
const soloTuCuarto = (mundo: Mundo) => ['familia', 'compartido'].includes(mundo.datos.dinero.vivienda);

/** Con quién compartes techo ahora mismo. */
export function convivientes(mundo: Mundo): { mayores: string[]; pequenos: string[] } {
  const yo = protagonista(mundo), cerca = (p: { fallecimiento: unknown; ciudadId: string }) => !p.fallecimiento && p.ciudadId === yo.ciudadId;
  const mayores: string[] = [], pequenos: string[] = [], pareja = conviviente(mundo), familia = mundo.datos.dinero.vivienda === 'familia';
  if (pareja) mayores.push(pareja);
  if (familia) {
    const padres = yo.progenitores.map((id) => mundo.personas[id]!).filter(cerca), p = padres.length < 2 ? null : parejaActual(mundo, padres[0]!.id);
    const juntos = padres.length < 2 || (!!p && [p.a, p.b].includes(padres[1]!.id));
    mayores.push(...(juntos ? padres : padres.slice(0, 1)).map((x) => x.id));
    if (padres.length) pequenos.push(...hermanosDe(mundo, yo.id).filter((h) => cerca(h) && edadDe(mundo, h) < 20).map((h) => h.id));
  }
  pequenos.push(...hijosDe(mundo, yo.id).filter((h) => cerca(h) && edadDe(mundo, h) < 18 && custodiaDe(mundo, h.id) !== 'otro').map((h) => h.id));
  if (!familia) mayores.push(...adultosEnCasa(mundo).map((h) => h.id));
  const h = huespedDe(mundo);
  if (h && !mayores.includes(h)) mayores.push(h);
  return { mayores, pequenos };
}
/** Quien vive ahora en tu cuarto de invitados. */
export function huespedDe(mundo: Mundo): string | null {
  const h = mundo.datos.interior?.huesped, p = h && mundo.personas[h.id];
  return p && !p.fallecimiento && h.casa === clave(mundo) && p.ciudadId === protagonista(mundo).ciudadId && !esMiPareja(mundo, h.id) && interiorDe(mundo).libres.includes('invitados') ? h.id : null;
}

/** Cómo está una casa antes de que la toques. */
function comoVenia(mundo: Mundo): Interior {
  const c = casaActual(mundo), { vivienda } = mundo.datos.dinero, holgura = mundo.datos.cuna.holgura, propia = vivienda === 'propia';
  const [estilo, calidad]: [Estilo, Calidad] = vivienda === 'familia' && esReal(mundo) ? ['lujo', 'excelentes']
    : vivienda === 'familia' ? ({ holgada: ['moderno', 'excelentes'], normal: ['acogedor', 'buenos'], justa: ['acogedor', 'sencillos'], apurada: ['sencillo', 'sencillos'] } as const)[holgura].slice() as [Estilo, Calidad]
    : vivienda === 'pareja' ? ['acogedor', 'buenos'] : c?.tipo === 'mansion' ? ['lujo', 'excelentes'] : c && ['chalet', 'adosado', 'rural', 'duplex', 'atico'].includes(c.tipo) ? ['acogedor', 'buenos'] : propia ? ['acogedor', 'sencillos'] : ['sencillo', 'sencillos'];
  const desde = propia ? hogar(mundo)?.desde ?? mundo.anio : mundo.anio - 5;
  return { estilos: { salon: estilo, cocina: estilo, dormitorio: estilo, ninos: estilo }, muebles: { calidad, desde }, libres: [] };
}
export function interiorDe(mundo: Mundo): Interior {
  const puesto = mundo.datos.interior?.casas[clave(mundo)], base = comoVenia(mundo);
  return puesto ? { ...puesto, estilos: { ...base.estilos, ...puesto.estilos }, muebles: soloTuCuarto(mundo) ? base.muebles : puesto.muebles } : base;
}
/** La ficha de tu casa, lista para cambiarla. */
const abrir = (mundo: Mundo): Interior => (datos(mundo).casas[clave(mundo)] ??= { ...comoVenia(mundo), estilos: {} });

const metrosDe = (mundo: Mundo) => casaActual(mundo)?.metros ?? (esReal(mundo) && mundo.datos.dinero.vivienda === 'familia' ? 600 : mundo.datos.dinero.vivienda === 'familia' ? { holgada: 170, normal: 105, justa: 80, apurada: 62 }[mundo.datos.cuna.holgura] : mundo.datos.dinero.vivienda === 'compartido' ? 85 : 75);
/** Habitaciones además del salón, la cocina y tu dormitorio. */
const deMas = (mundo: Mundo) => (casaActual(mundo)?.tipo === 'estudio' ? 0 : limitar(Math.round((metrosDe(mundo) - 45) / 22), 0, 5));
const hayNinos = (mundo: Mundo) => convivientesSinHuesped(mundo).length > 0 || edadDe(mundo, protagonista(mundo)) < 14;
const convivientesSinHuesped = (mundo: Mundo) => { const yo = protagonista(mundo); return [...hijosDe(mundo, yo.id).filter((h) => !h.fallecimiento && h.ciudadId === yo.ciudadId && edadDe(mundo, h) < 18 && custodiaDe(mundo, h.id) !== 'otro'), ...(mundo.datos.dinero.vivienda === 'familia' ? hermanosDe(mundo, yo.id).filter((h) => !h.fallecimiento && h.ciudadId === yo.ciudadId && edadDe(mundo, h) < 20) : [])]; };
/** Cuántas habitaciones te quedan para poner lo que quieras. */
export const huecosLibres = (mundo: Mundo) => (soloTuCuarto(mundo) ? 0 : Math.max(0, deMas(mundo) - (hayNinos(mundo) ? 1 : 0)));
/** Las que has montado y siguen cabiendo. */
export const libresDe = (mundo: Mundo): Libre[] => interiorDe(mundo).libres.slice(0, huecosLibres(mundo));

/** Las habitaciones de tu casa, en el orden en que se ven. */
export function cuartosDe(mundo: Mundo): Cuarto[] {
  const c = casaActual(mundo), palacio = mundo.datos.dinero.vivienda === 'familia' && esReal(mundo), mejoras = c ? mejorasDe(c) : [], { coleccion, bienes, cuna, dinero } = mundo.datos;
  const l: Cuarto[] = ['salon', 'cocina'];
  if (c?.tipo !== 'estudio') l.push('dormitorio');
  if (hayNinos(mundo)) l.push('ninos');
  l.push(...libresDe(mundo));
  if (palacio || (c ? ['chalet', 'rural', 'mansion'].includes(c.tipo) || mejoras.includes('jardin') || mejoras.includes('piscina') : dinero.vivienda === 'familia' && cuna.holgura === 'holgada')) l.push('jardin');
  if (c?.tipo === 'atico' || mejoras.includes('terraza')) l.push('terraza');
  if (mejoras.includes('garaje') || bienes.vehiculos.some((v) => medioDe(v.modelo) === 'tierra')) l.push('garaje');
  if (coleccion.piezas.length + bienes.objetos.length) l.push('cosas');
  return l;
}
export const estiloDe = (mundo: Mundo, c: Cuarto): Estilo => interiorDe(mundo).estilos[c] ?? 'acogedor';

/** Lo que conservan los muebles con los años, de 1 hacia abajo. */
const conserva = (calidad: Calidad, anios: number) => Math.max(0.3, 1 - (0.5 * Math.max(0, anios)) / CALIDADES[calidad].aguante);
export interface Medidas { comodidad: number; decoracion: number; espacio: number; /** Para cuántos hay sitio de sobra. */ caben: number; sois: number }
export function medidasCasa(mundo: Mundo, con?: { calidad: Calidad }): Medidas {
  const i = interiorDe(mundo), c = casaActual(mundo), m = con ? { calidad: con.calidad, desde: mundo.anio } : i.muebles, { mayores, pequenos } = convivientes(mundo), sois = 1 + mayores.length + pequenos.length;
  const buenas = c ? mejorasDe(c).filter((x) => ['cocina', 'banos', 'ventanas', 'clima', 'suelos', 'vestidor'].includes(x)).length : 0;
  const comodidad = CALIDADES[m.calidad].comodidad * conserva(m.calidad, mundo.anio - m.desde) * 0.72 + (c?.estado ?? 70) * 0.28 + buenas * 2;
  const visibles = cuartosDe(mundo).filter((x) => DECORABLES.includes(x)), peso = visibles.reduce((n, x) => n + TALLA_CUARTO[x]!, 0);
  const decoracion = visibles.reduce((n, x) => n + ESTILOS[estiloDe(mundo, x)].gusto * TALLA_CUARTO[x]!, 0) / Math.max(1, peso) + libresDe(mundo).length * 3;
  const caben = Math.max(1, Math.round((metrosDe(mundo) + 12) / 26)), espacio = 18 + (metrosDe(mundo) / sois) * 1.25;
  return { comodidad: Math.round(limitar(comodidad)), decoracion: Math.round(limitar(decoracion)), espacio: Math.round(limitar(espacio)), caben, sois };
}
/** Lo que pone o quita vivir en tu casa: felicidad y estrés del año. */
export const seNotaCasa = (mundo: Mundo): { animo: number; estres: number } => {
  if (enPrision(mundo) || enFilas(mundo)) return { animo: 0, estres: 0 };
  const m = medidasCasa(mundo), bebe = libresDe(mundo).includes('bebe') && convivientesSinHuesped(mundo).some((h) => edadDe(mundo, h) < 4);
  return { animo: limitar((m.comodidad - 60) / 28 + (m.decoracion - 60) / 34 + (m.espacio - 60) / 45, -2.5, 3), estres: limitar(-(m.comodidad - 58) / 9 - Math.min(0, m.espacio - 45) / 8 - (bebe ? 3 : 0), -7, 7) };
};

// Lo que se puede hacer

const REQ = (mundo: Mundo, a: AccionCasa): Requisitos => ({
  clave: `hogar:${a.id}`, porAnio: 1, ...(a.energia && { energia: a.energia, fisica: true }), ...(a.edad && { edad: [a.edad, 130] as [number, number] }), ...(a.coste && !enCasa(mundo) && { coste: redondeo(mundo, a.coste) }),
});
/** Con quién se hace de los que ya están en casa. */
function conQuienes(mundo: Mundo, a: AccionCasa): string[] {
  const { mayores, pequenos } = convivientes(mundo), edad = (id: string) => edadDe(mundo, persona(mundo, id));
  if (a.id === 'huesped') return [huespedDe(mundo)].filter((x) => x !== null);
  if (a.con === 'casa') return [...mayores, ...pequenos].filter((id) => edad(id) >= 2);
  if (a.con === 'pareja') return [conviviente(mundo)].filter((x) => x !== null);
  if (a.con === 'pequenos') return pequenos.filter((id) => (a.id === 'nana' ? edad(id) < 6 : edad(id) >= 1 && edad(id) < 13));
  return a.con === 'escolares' ? pequenos.filter((id) => edad(id) >= 6 && edad(id) < 18) : [];
}
/** A quién puedes traer a casa: quien ya vive en ella no cuenta. */
export function paraInvitar(mundo: Mundo): string[] {
  const { mayores, pequenos } = convivientes(mundo), dentro = new Set([...mayores, ...pequenos]);
  return invitables(mundo).filter((id) => !dentro.has(id) && !vinculoCon(mundo, id)!.enemistad);
}
/** En qué habitación se hace: de niño duermes en tu cuarto. */
export const dondeSeHace = (mundo: Mundo, a: AccionCasa): Cuarto => (a.id === 'dormir' && edadDe(mundo, protagonista(mundo)) < 14 ? 'ninos' : a.en);
export function accionesDe(mundo: Mundo, c: Cuarto): { a: AccionCasa; coste: number; motivo: string | null }[] {
  const edad = edadDe(mundo, protagonista(mundo));
  return ACCIONES_CASA.filter((a) => dondeSeHace(mundo, a) === c && (a.edad ?? 0) <= edad && (a.id !== 'ordenar' || edad < 14))
    .filter((a) => (a.con === 'mascota' ? mundo.datos.mascotas.tuyas.length : a.con === 'solo' || a.con === 'invita' || conQuienes(mundo, a).length))
    .map((a) => ({ a, coste: REQ(mundo, a).coste ?? 0, motivo: motivoNoHacer(mundo, REQ(mundo, a)) ?? (a.con === 'invita' && !paraInvitar(mundo).length ? 'Aún no tienes a quién invitar' : null) }));
}

// Decorar, amueblar y repartir

const deAlquiler = (mundo: Mundo) => mundo.datos.dinero.vivienda === 'alquiler';
export const puedesTocar = (mundo: Mundo, c: Cuarto) => DECORABLES.includes(c) && (!soloTuCuarto(mundo) || c === (edadDe(mundo, protagonista(mundo)) < 14 ? 'ninos' : 'dormitorio'));
export const costeEstilo = (mundo: Mundo, c: Cuarto, e: Estilo) => redondeo(mundo, ESTILOS[e].coste * (TALLA_CUARTO[c] ?? 1) * limitar(metrosDe(mundo) / 95, 0.7, 2.4));
export const costeMuebles = (mundo: Mundo, q: Calidad) => redondeo(mundo, CALIDADES[q].coste * limitar(metrosDe(mundo) / 95, 0.6, 4));
export const costeCuarto = (mundo: Mundo, l: Libre) => redondeo(mundo, LIBRES[l].coste);
/** Lo que pides en casa de tus padres lo pagan ellos, si pueden. */
const pagando = (mundo: Mundo, r: Requisitos, coste: number): string | null => (enCasa(mundo) ? motivoNoHacer(mundo, r) ?? motivoFamilia(mundo, coste) : motivoNoHacer(mundo, { ...r, coste }));
const RD = (c: Cuarto): Requisitos => ({ clave: `decorar:${c}`, porAnio: 1, edad: [8, 130] }), RM: Requisitos = { clave: 'muebles', porAnio: 1, edad: [18, 130] }, RC: Requisitos = { clave: 'cuarto', porAnio: 3, edad: [18, 130] }, RA: Requisitos = { clave: 'acoger', porAnio: 2, edad: [18, 130] };
export const motivoNoDecorar = (mundo: Mundo, c: Cuarto, e: Estilo): string | null => (estiloDe(mundo, c) === e ? 'Ya está así' : vecesHecho(mundo, RD(c).clave) && deAlquiler(mundo) ? 'Este año ya lo has pedido' : pagando(mundo, RD(c), costeEstilo(mundo, c, e)));
export const motivoNoMuebles = (mundo: Mundo, q: Calidad): string | null => (soloTuCuarto(mundo) ? 'Los muebles no son tuyos' : motivoNoHacer(mundo, { ...RM, coste: costeMuebles(mundo, q) }));
export function motivoNoCuarto(mundo: Mundo, que: Libre, quita?: Libre): string | null {
  const l = libresDe(mundo);
  if (soloTuCuarto(mundo)) return 'Esta casa no es tuya';
  if (l.includes(que)) return 'Ya lo tienes';
  if (!huecosLibres(mundo)) return 'No te sobra ninguna habitación';
  if (!quita && l.length >= huecosLibres(mundo)) return 'No te queda ninguna habitación libre';
  if (vecesHecho(mundo, RC.clave) >= RC.porAnio!) return 'Bastantes obras por este año';
  return motivoNoHacer(mundo, { ...RC, coste: costeCuarto(mundo, que) });
}
/** A quién podrías pedirle que venga a vivir contigo. */
export function paraAcoger(mundo: Mundo): string[] {
  const { mayores, pequenos } = convivientes(mundo), dentro = new Set([...mayores, ...pequenos]), yo = protagonista(mundo);
  return [...new Set([...amistades(mundo), ...Object.keys(mundo.datos.vinculos.con).filter((id) => esFamilia(mundo, id))])]
    .filter((id) => { const p = mundo.personas[id], v = vinculoCon(mundo, id); return p && v && !p.fallecimiento && p.ciudadId === yo.ciudadId && edadDe(mundo, p) >= 18 && !dentro.has(id) && !esMiPareja(mundo, id) && !v.enemistad && !['cliente', 'jefe', 'profesor', 'director'].includes(v.papel ?? '') && v.cercania >= 45; })
    .sort((a, b) => vinculoCon(mundo, b)!.cercania - vinculoCon(mundo, a)!.cercania).slice(0, 24);
}
export const motivoNoAcoger = (mundo: Mundo): string | null => (!libresDe(mundo).includes('invitados') ? 'Necesitas un cuarto de invitados' : huespedDe(mundo) ? 'El cuarto de invitados está ocupado' : motivoNoHacer(mundo, RA));

const nota = (ctx: Contexto, texto: string, personas: string[] = [], importante = false) => ctx.emitir('diario.anotar', { texto, ...(personas.length && { personas }), importante });
const pagar = (ctx: Contexto, coste: number) => void (coste && !enCasa(ctx.mundo) && ctx.emitir('dinero.mueve', { concepto: 'Decoración y muebles', importe: -coste }));
/** Las obras en una casa de alquiler las aprueba su dueño. */
function deja(ctx: Contexto, obra: string): boolean {
  if (!deAlquiler(ctx.mundo) || ctx.azar.ocurre(conSuerte(ctx.mundo, 0.72))) return true;
  nota(ctx, ctx.azar.elegir([`Has pedido permiso para ${obra} y quien te alquila la casa ha dicho que no. Ni un clavo.`, `Querías ${obra}, pero la casa es de alquiler y te han dicho que mejor otro año.`]));
  return false;
}

export const interior: Sistema = {
  id: 'interior',
  propio: true,
  iniciar: ({ mundo }) => void (mundo.datos.interior = interiorInicial()),
  olvida({ mundo }, id) { const d = mundo.datos.interior; if (d?.huesped?.id === id) d.huesped = null; },
  continua: ({ mundo }) => { const d = datos(mundo); d.huesped = null; d.vistas = {}; for (const k of Object.keys(d.casas)) if (!k.startsWith('propia:')) delete d.casas[k]; },

  anual(ctx) {
    const { mundo, azar } = ctx, yo = protagonista(mundo), d = datos(mundo), edad = edadDe(mundo, yo);
    if (yo.fallecimiento) return;
    // Las casas vendidas y los pisos que dejaste no se guardan.
    const mias = new Set(mundo.datos.viviendas.tuyas.map((v) => `propia:${v.id}`)), ahora = clave(mundo);
    for (const k of Object.keys(d.casas)) if (k !== ahora && !mias.has(k)) delete d.casas[k];
    if (enPrision(mundo) || enFilas(mundo)) return;
    if (d.huesped) {
      const { id } = d.huesped;
      if (!huespedDe(mundo)) d.huesped = null;
      else {
        const v = vinculoCon(mundo, id)!, anios = mundo.anio - d.huesped.desde;
        ctx.emitir('vinculo.cambia', { personaId: id, cercania: azar.entero(-2, 6), suceso: true });
        if (v.cercania < 30 || conPareja(mundo, id) || azar.ocurre(0.08 + anios * 0.07)) {
          d.huesped = null;
          nota(ctx, v.cercania < 30 ? '{persona} se ha ido de tu casa. La convivencia no daba para más.' : azar.elegir(['{persona} ha encontrado casa y se ha mudado. El cuarto de invitados vuelve a oler a cerrado.', '{persona} deja tu casa después de un tiempo. Se ha llevado tres maletas y tu sacacorchos.']), [id]);
        }
      }
    }
    const puesta = d.casas[ahora], caben = huecosLibres(mundo);
    if (puesta && puesta.libres.length > caben) {
      const sobra = puesta.libres.splice(caben);
      nota(ctx, `En casa ya no sobra sitio: ${sobra.map((x) => `adiós al ${x === 'musica' || x === 'biblioteca' ? 'rincón de ' : ''}${NOMBRE_CUARTO[x].toLowerCase()}`).join(' y ')}.`);
    }
    const { animo } = seNotaCasa(mundo);
    if (animo) ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: Math.round(animo * 10) / 10 });
    if (edad < 18 || soloTuCuarto(mundo) || !azar.ocurre(0.14)) return;
    const huesped = huespedDe(mundo), { vivienda } = mundo.datos.dinero, hay = cuartosDe(mundo);
    const l = elegirLance(ctx, LANCES_HOGAR, d.vistas, (x) => { const y = x as (typeof LANCES_HOGAR)[number]; return (!y.con || !!huesped) && (!y.en || hay.includes(y.en)) && (!y.solo || y.solo === vivienda); });
    if (l) plantearLance(ctx, 'interior', l, l.con ? huesped! : undefined);
  },

  escucha: {
    'hogar.hacer'(ctx, { accion, personaId }) {
      const { mundo, azar } = ctx, a = accionCasa(accion), yo = mundo.protagonistaId, puede = cuartosDe(mundo).includes(dondeSeHace(mundo, a)) ? accionesDe(mundo, dondeSeHace(mundo, a)).find((x) => x.a.id === accion) : undefined;
      if (!puede || puede.motivo) throw new Error(puede?.motivo ?? 'Eso no se puede hacer en tu casa');
      if (a.con === 'invita' && (!personaId || !paraInvitar(mundo).includes(personaId))) throw new Error('Elige a quién invitas');
      hacer(ctx, REQ(mundo, a));
      if (puede.coste) ctx.emitir('dinero.mueve', { concepto: 'Invitar a casa', importe: -puede.coste });
      const gente = a.con === 'invita' ? [personaId!] : conQuienes(mundo, a);
      if (a.con === 'invita' && !azar.ocurre(conSuerte(mundo, probabilidadVenir(mundo, personaId!) + 0.15))) {
        ctx.emitir('persona.efecto', { personaId: yo, felicidad: -1 });
        return nota(ctx, azar.elegir(['Has invitado a {persona}, pero al final no ha podido venir. Lo que habías preparado te ha durado tres días.', '{persona} ha cancelado a última hora. Has cenado para dos.']), gente);
      }
      const lujo = 1 + (medidasCasa(mundo).comodidad - 60) / 160;
      if (a.animo || a.salud) ctx.emitir('persona.efecto', { personaId: yo, felicidad: Math.round((a.animo ?? 0) * lujo * 10) / 10, salud: a.salud ?? 0 });
      if (a.estres) ctx.emitir('estres.cambia', { puntos: Math.round(a.estres * lujo) });
      if (a.atributos || a.habilidad) ctx.emitir('persona.aprende', { personaId: yo, ...(a.atributos && { atributos: a.atributos }), ...(a.habilidad && { habilidad: a.habilidad }) });
      for (const id of gente) {
        if (a.cercania && vinculoCon(mundo, id)) ctx.emitir('vinculo.cambia', { personaId: id, cercania: a.cercania, suceso: true });
        ctx.emitir('persona.efecto', { personaId: id, felicidad: 2 });
        if (a.ensena) ctx.emitir('persona.aprende', { personaId: id, atributos: a.ensena });
      }
      if (a.rinde) { if (mundo.datos.trabajo.empleo) ctx.emitir('trabajo.rinde', { puntos: a.rinde }); if (mundo.datos.estudios.curso) ctx.emitir('estudios.refuerza', { puntos: 0.2 }); }
      const m = a.con === 'mascota' ? azar.elegir(mundo.datos.mascotas.tuyas) : null;
      if (m) { m.bienestar = limitar(m.bienestar + 8); m.carino = limitar(m.carino + 4); }
      nota(ctx, azar.elegir(a.textos).replace('{mascota}', m?.nombre ?? ''), gente);
      ctx.emitir('actividad.hecha', { clave: `hogar:${a.id}`, momentos: ['casa'], ...(gente.length === 1 && { personaId: gente[0]! }) });
    },

    'hogar.decorar'(ctx, { cuarto, estilo }) {
      const { mundo, azar } = ctx, motivo = !puedesTocar(mundo, cuarto) || !cuartosDe(mundo).includes(cuarto) ? 'Esa habitación no es tuya' : motivoNoDecorar(mundo, cuarto, estilo), coste = costeEstilo(mundo, cuarto, estilo);
      if (motivo) throw new Error(motivo);
      const sube = ESTILOS[estilo].gusto - ESTILOS[estiloDe(mundo, cuarto)].gusto, donde = cuarto === 'ninos' && edadDe(mundo, protagonista(mundo)) < 14 ? 'tu cuarto' : { salon: 'el salón', cocina: 'la cocina', dormitorio: 'el dormitorio', ninos: 'el cuarto de los niños' }[cuarto as 'salon'];
      hacer(ctx, RD(cuarto));
      if (!deja(ctx, `cambiar ${donde}`)) return;
      pagar(ctx, coste);
      abrir(mundo).estilos[cuarto] = estilo;
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: limitar(2 + sube / 12, 1, 6) });
      nota(ctx, azar.elegir([`Has cambiado ${donde} de arriba abajo. ${{ sencillo: 'Poca cosa, pero todo en su sitio.', acogedor: 'Ahora da pena salir de casa.', moderno: 'Parece de revista, si no abres los cajones.', lujo: 'Las visitas bajan la voz al entrar.' }[estilo]}`, `Nuevo aspecto para ${donde}: ${ESTILOS[estilo].nombre.toLowerCase()}. Elegir el color ha llevado más tiempo que pintarlo.`]));
    },

    'hogar.amueblar'(ctx, { calidad }) {
      const { mundo, azar } = ctx, motivo = motivoNoMuebles(mundo, calidad), coste = costeMuebles(mundo, calidad);
      if (motivo) throw new Error(motivo);
      hacer(ctx, RM);
      pagar(ctx, coste);
      abrir(mundo).muebles = { calidad, desde: mundo.anio };
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 3 });
      nota(ctx, azar.elegir(['Has cambiado los muebles de casa. El sofá viejo se ha ido por la ventana porque por la puerta no cabía.', 'Muebles nuevos en toda la casa. Ha sobrado un tornillo y prefieres no pensarlo.']));
    },

    'hogar.cuarto'(ctx, { que, quita }) {
      const { mundo, azar } = ctx, motivo = !ORDEN_LIBRES.includes(que) ? 'Eso no existe' : quita && !libresDe(mundo).includes(quita) ? 'Esa habitación ya no está' : motivoNoCuarto(mundo, que, quita);
      if (motivo) throw new Error(motivo);
      if (quita === 'invitados' && huespedDe(mundo)) throw new Error('Alguien duerme en ese cuarto');
      hacer(ctx, RC);
      if (!deja(ctx, 'cambiar una habitación')) return;
      pagar(ctx, costeCuarto(mundo, que));
      const i = abrir(mundo), pos = quita ? i.libres.indexOf(quita) : -1;
      if (pos >= 0) i.libres[pos] = que; else i.libres.push(que);
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 4 });
      nota(ctx, azar.elegir([`La habitación que sobraba ya tiene oficio: ${NOMBRE_CUARTO[que].toLowerCase()}.`, `Has montado en casa ${['musica', 'biblioteca'].includes(que) ? 'una' : 'un'} ${NOMBRE_CUARTO[que].toLowerCase()}. Llevas toda la tarde abriendo la puerta para mirar.`]));
    },

    'hogar.acoger'(ctx, { personaId }) {
      const { mundo, azar } = ctx, motivo = motivoNoAcoger(mundo) ?? (paraAcoger(mundo).includes(personaId) ? null : 'No puede venir a vivir contigo');
      if (motivo) throw new Error(motivo);
      hacer(ctx, RA);
      const v = vinculoCon(mundo, personaId)!;
      if (!azar.ocurre(conSuerte(mundo, limitar(v.cercania / 120 - (conPareja(mundo, personaId) ? 0.45 : 0) - (edadDe(mundo, persona(mundo, personaId)) > 45 ? 0.1 : 0), 0.03, 0.9)))) {
        return nota(ctx, '{persona} te ha agradecido la oferta, pero prefiere seguir en su casa. Te ha pedido quedarse, eso sí, con la llave.', [personaId]);
      }
      datos(mundo).huesped = { id: personaId, desde: mundo.anio, casa: clave(mundo) };
      ctx.emitir('vinculo.cambia', { personaId, cercania: 9, suceso: true });
      ctx.emitir('persona.efecto', { personaId, felicidad: 5 });
      nota(ctx, '{persona} se viene a vivir contigo. Ha traído dos maletas, una planta y una freidora.', [personaId], true);
    },

    'hogar.despedir'(ctx) {
      const { mundo } = ctx, id = huespedDe(mundo);
      if (!id) throw new Error('No hay nadie en el cuarto de invitados');
      if (mundo.datos.sucesos.pendiente) throw new Error('Antes tienes que tomar la decisión pendiente');
      datos(mundo).huesped = null;
      ctx.emitir('vinculo.cambia', { personaId: id, cercania: -14, suceso: true });
      nota(ctx, 'Le has pedido a {persona} que busque otra casa. Ha dejado la cama hecha y la nevera vacía.', [id]);
    },

    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) { if (origen === 'interior') resolverLance(ctx, LANCES_HOGAR, sucesoId, opcionId); },
  },
};
