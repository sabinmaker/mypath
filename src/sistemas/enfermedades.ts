import { conArticulo, ENFERMEDADES, enfermedadPorId, tasaDe, type Factor, type FichaEnfermedad } from '../datos/enfermedades';
import { sangreDe } from './parentesco';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Persona, Sistema } from '../motor/tipos';
import { efectoMundo } from './noticias';
import { PRUEBAS } from '../datos/atencion';
import { GEN_DE } from '../datos/genes';
import { lesionEn, partePrivada, parteTuya } from './atencion';
import { felicidadDe } from './animo';
import { causaDepresion, riesgoDepresion } from './duelo';
import { exposicion } from './habitos';
import { aqui, eficaciaMedica, paisDe } from './lugar';
import { genDe, limitar } from './salud';
import { enMoneda } from './textos';
import { vinculoCon, tuPersona } from './vinculos';

export type Via = 'publica' | 'privada';
export interface Dolencia {
  id: string;
  desde: number;
  detectada: boolean;
  /** Desarrollo de 0 a 100. */
  avance: number;
  via: Via | null;
  /** Año en que empezó el tratamiento actual. */
  tratada?: number;
  /** Año de la última operación. */
  operada?: number;
}
export interface Expediente {
  activas: Dolencia[];
  /** Graves y crónicas superadas. */
  pasadas: { id: string; hasta: number }[];
  secuelas: string[];
}

declare module '../motor/tipos' {
  interface DatosSistemas {
    enfermedades: {
      /** Solo quien ha tenido algo que recordar. */
      de: Record<string, Expediente>;
      /** Parte del último año en que el protagonista no pudo trabajar, y años seguidos muy enfermo. */
      baja: number;
      incapaz: number;
      ultimaRevision: number | null;
      /** A quién ha cuidado este año. */
      cuidados: Record<string, number>;
    };
  }
  interface Eventos {
    'salud.revision': { privada: boolean };
    'salud.tratar': { enfermedad: string; via: Via | null };
    'salud.cuidar': { personaId: string };
    /** Algo que has hecho te ha dejado una enfermedad. */
    'salud.aparece': { enfermedad: string };
    /** Algo que se queda para siempre. */
    'salud.secuela': { nombre: string; puntos: number };
  }
}

export const costeRevisionMedica = (mundo: Mundo, privada = true) => aqui(mundo, 180 * (privada ? partePrivada(mundo) : parteTuya(mundo)));
/** Lo que cuesta un año de tratamiento. La vía normal es gratis donde la sanidad es pública; en el resto se paga una parte. */
export const costeTratamiento = (mundo: Mundo, enfermedad: string, via: Via) => {
  const { privada } = enfermedadPorId(enfermedad), copago = parteTuya(mundo);
  return via === 'privada' ? aqui(mundo, privada * partePrivada(mundo)) : copago ? aqui(mundo, privada * copago) : 0;
};
/** Cómo se llama la vía normal en cada país. */
export const NOMBRE_VIA = { publica: ['Sanidad pública', 'la sanidad pública'], mixta: ['Hospital general', 'el hospital general'], privada: ['Con tu seguro médico', 'un hospital, con tu seguro'] } as const;
export const viaNormal = (mundo: Mundo) => NOMBRE_VIA[paisDe(mundo).sanidad.tipo];
export const EDAD_MEDICO = 16;
const NADA: Expediente = { activas: [], pasadas: [], secuelas: [] };
export const expediente = (mundo: Mundo, id: string): Expediente => mundo.datos.enfermedades.de[id] ?? NADA;
const abrir = (mundo: Mundo, id: string) => (mundo.datos.enfermedades.de[id] ??= { activas: [], pasadas: [], secuelas: [] });

const peso = (d: Dolencia) => (0.5 + d.avance / 100) * (d.via ? 1 - 0.55 * enfermedadPorId(d.id).trata : 1);
/** Puntos de salud y de ánimo que quitan sus enfermedades. */
export const saludPorEnfermedad = (mundo: Mundo, id: string) => -Math.min(45, expediente(mundo, id).activas.reduce((n, d) => n + enfermedadPorId(d.id).salud * peso(d), 0));
export const animoPorEnfermedad = (mundo: Mundo, id: string) => -Math.min(32, expediente(mundo, id).activas.reduce((n, d) => n + enfermedadPorId(d.id).animo * peso(d), 0));

/** Graves que los demás ya conocen. */
export const graveDe = (mundo: Mundo, id: string): Dolencia | undefined =>
  expediente(mundo, id).activas.find((d) => d.detectada && enfermedadPorId(d.id).tipo === 'grave');

/** Enfermedades que se repiten en tu familia más cercana. */
export function antecedentes(mundo: Mundo, id: string, enfermos = Object.keys(mundo.datos.enfermedades.de)): Set<string> {
  const p = persona(mundo, id);
  const cercanos = enfermos.filter((x) => x !== id && (sangreDe(p).includes(x) || sangreDe(persona(mundo, x)).some((y) => sangreDe(p).includes(y))));
  return new Set(cercanos.flatMap((x) => { const e = expediente(mundo, x); return [...e.activas.filter((d) => d.detectada), ...e.pasadas].map((d) => d.id); }).filter((x) => enfermedadPorId(x).herencia > 1));
}

/** Lo que se pega cuando hay un virus dando vueltas. */
const CONTAGIOSAS = new Set(['gripe', 'neumonia']);
function riesgo(mundo: Mundo, p: Persona, e: FichaEnfermedad, edad: number, exp: Record<Factor, number>, familia: Set<string>, activas: Dolencia[]): number {
  if (e.sexo && e.sexo !== p.sexo) return 0;
  let n = tasaDe(e, edad);
  if (!n) return 0;
  // La tuya depende solo de lo feliz que seas.
  if (e.id === 'depresion' && p.id === mundo.protagonistaId) return riesgoDepresion(felicidadDe(mundo, p.id));
  if (e.id === 'agotamiento' && !(p.id === mundo.protagonistaId ? mundo.datos.trabajo.empleo : mundo.datos.ocupaciones.de[p.id]?.empleo?.estado === 'trabaja')) return 0;
  // La exposición media de los demás está calibrada para dar los casos de la ficha.
  for (const [f, veces] of Object.entries(e.factores) as [Factor, number][]) n *= (1 + (veces - 1) * exp[f]) / (f === 'animo' ? 1 : 1 + (veces - 1) * 0.22);
  if (CONTAGIOSAS.has(e.id)) n *= Math.max(0.5, 1 + efectoMundo(mundo, 'contagio'));
  if (familia.has(e.id)) n *= e.herencia;
  for (const d of activas) if (enfermedadPorId(d.id).agrava.includes(e.id)) n *= d.via ? 1.2 : 1.9;
  const estado = mundo.datos.salud[p.id], gen = GEN_DE.get(e.id);
  // Lo heredado inclina la balanza en los dos sentidos; en conjunto, los casos son los de la ficha.
  if (gen) n *= Math.exp(-genDe(estado, gen) * 0.35 - 0.06);
  return n * Math.exp(-(estado?.constitucion ?? 0) / 14);
}
/** Lo que más vigilaría un médico entre unas enfermedades que aún no tienes, si tu riesgo es claramente mayor de lo normal. */
export function riesgosPropios(mundo: Mundo, ids: string[]): string[] {
  const yo = protagonista(mundo), { activas } = expediente(mundo, yo.id), familia = antecedentes(mundo, yo.id);
  const exp = Object.fromEntries(FACTORES.map((f) => [f, exposicion(mundo, yo.id, f)])) as Record<Factor, number>;
  return ids.filter((id) => !activas.some((d) => d.id === id)).map((id) => {
    const e = enfermedadPorId(id), normal = tasaDe(e, edadDe(mundo, yo));
    return { id, veces: normal ? riesgo(mundo, yo, e, edadDe(mundo, yo), exp, familia, activas) / normal : 0 };
  }).filter((x) => x.veces >= 1.6).sort((a, b) => b.veces - a.veces).map((x) => x.id);
}

const FACTORES: Factor[] = ['tabaco', 'alcohol', 'sedentario', 'comida', 'sueno', 'estres', 'animo', 'higiene'];
const DURADERAS = ENFERMEDADES.filter((e) => !['leve', 'lesion'].includes(e.tipo));
const PASAJERAS = ENFERMEDADES.filter((e) => ['leve', 'lesion'].includes(e.tipo));

const importa = (mundo: Mundo, id: string) => (vinculoCon(mundo, id)?.cercania ?? 0) >= 45 && !persona(mundo, id).fallecimiento;
const quien = (mundo: Mundo, id: string) => tuPersona(mundo, id);

function dejarSecuela(mundo: Mundo, id: string, e: FichaEnfermedad) {
  if (!e.secuela) return;
  const exp = abrir(mundo, id), estado = mundo.datos.salud[id]!;
  estado.constitucion = Math.round((estado.constitucion - e.secuela[1]) * 10) / 10;
  if (!exp.secuelas.includes(e.secuela[0])) exp.secuelas.push(e.secuela[0]);
}

/** ¿Te has hecho hace poco una prueba que lo habría visto venir? */
const reciente = (mundo: Mundo, id: string) => PRUEBAS.some((p) => p.ve.includes(id) && mundo.anio - (mundo.datos.atencion.pruebas[p.id] ?? -99) <= 2);

/** Alguien enferma. Devuelve false si no sobrevive. */
function enfermar(ctx: Contexto, p: Persona, e: FichaEnfermedad): boolean {
  const { mundo, azar } = ctx;
  const mio = p.id === mundo.protagonistaId, edad = edadDe(mundo, p);
  if (e.agudo && azar.ocurre(Math.min(0.9, (e.agudo * (edad > 75 ? 1.6 : 1)) / eficaciaMedica(paisDe(mundo, p.id))))) {
    abrir(mundo, p.id).activas.push({ id: e.id, desde: mundo.anio, detectada: true, avance: 100, via: 'publica', tratada: mundo.anio });
    ctx.emitir('persona.fallece', { personaId: p.id, causa: e.causa! });
    return false;
  }
  if (e.tipo === 'leve' || e.tipo === 'lesion') {
    ctx.emitir('persona.efecto', { personaId: p.id, salud: -e.salud, felicidad: -e.animo });
    if (e.secuela && azar.ocurre(0.45)) dejarSecuela(mundo, p.id, e);
    if (mio) {
      if (e.tipo === 'lesion') ctx.emitir('salud.lesion', { id: e.id });
      if (e.agudo || (e.ingreso && azar.ocurre(e.ingreso))) ctx.emitir('salud.ingreso', { id: e.id });
      mundo.datos.enfermedades.baja = Math.min(1, mundo.datos.enfermedades.baja + e.baja);
      ctx.emitir('diario.anotar', { texto: e.texto, importante: e.salud > 10, menor: e.salud <= 6, tipo: 'salud' });
    } else if (e.salud > 10 && importa(mundo, p.id)) {
      ctx.emitir('diario.anotar', { texto: `${quien(mundo, p.id)} se recupera de ${e.id === 'cadera' ? 'una fractura de cadera' : e.causa}.`, tipo: 'salud', personas: [p.id] });
    }
    return true;
  }
  const revisado = mio && mundo.datos.enfermedades.ultimaRevision !== null && mundo.anio - mundo.datos.enfermedades.ultimaRevision <= 2;
  const detectada = !!e.agudo || (mio ? edad < 12 || e.id === 'depresion' || azar.ocurre(reciente(mundo, e.id) ? 0.92 : revisado ? 0.7 : 0.2) : azar.ocurre(0.65));
  const d: Dolencia = { id: e.id, desde: mundo.anio, detectada: false, avance: e.agudo ? 45 : detectada ? azar.entero(8, 24) : azar.entero(18, 38), via: null };
  abrir(mundo, p.id).activas.push(d);
  if (mio && e.agudo) ctx.emitir('salud.ingreso', { id: e.id });
  if (detectada) detectar(ctx, p.id, d, true);
  else if (mio) {
    ctx.emitir('persona.efecto', { personaId: p.id, felicidad: -2 });
    ctx.emitir('diario.anotar', { texto: e.texto, tipo: 'salud' });
  }
  return true;
}

/** Se le pone nombre. Los demás se tratan siempre; el protagonista decide. */
export function detectar(ctx: Contexto, id: string, d: Dolencia, nueva = false) {
  const { mundo } = ctx;
  const e = enfermedadPorId(d.id), mio = id === mundo.protagonistaId;
  d.detectada = true;
  if (!mio) {
    d.via = 'publica';
    d.tratada = mundo.anio;
    if (e.tipo === 'grave' && importa(mundo, id)) {
      const v = vinculoCon(mundo, id)!;
      ctx.emitir('diario.anotar', { texto: e.agudo ? `${quien(mundo, id)} ha sobrevivido a ${e.causa}. Ahora empieza la recuperación.` : `a ${quien(mundo, id)} le han diagnosticado ${e.nombre}.`, importante: v.cercania >= 60, tipo: 'salud', personas: [id] });
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: -Math.round((v.cercania / 100) ** 1.5 * 12) });
    }
    return;
  }
  const seria = e.tipo === 'grave', causa = nueva && e.id === 'depresion' ? ` ${causaDepresion(mundo)}` : '';
  ctx.emitir('persona.efecto', { personaId: id, felicidad: seria ? -9 : -2 });
  ctx.emitir('diario.anotar', { texto: e.agudo ? `${e.texto} Has sobrevivido.` : nueva ? `${e.texto}${causa} Los médicos le han puesto nombre: ${e.nombre}.` : `Por fin se sabe qué te pasaba: tienes ${e.nombre}.`, importante: seria || e.id === 'depresion' || e.id === 'diabetes1', tipo: 'salud' });
  // Lo crónico y lo que le pasa a un menor se trata sin preguntar.
  if (edadDe(mundo, protagonista(mundo)) < EDAD_MEDICO || e.tipo === 'cronica' || e.agudo) {
    d.via = 'publica';
    d.tratada = mundo.anio;
    return;
  }
  const { efectivo } = mundo.datos.dinero, normal = costeTratamiento(mundo, e.id, 'publica'), clinica = costeTratamiento(mundo, e.id, 'privada');
  ctx.emitir('decision.plantear', {
    origen: 'salud', sucesoId: e.id, texto: `Te han diagnosticado ${e.nombre}.${causa} ¿Cómo quieres tratarte?`,
    opciones: [
      { id: 'publica', texto: `${viaNormal(mundo)[0]}: ${normal ? `${enMoneda(mundo, normal)} al año` : 'gratis'}, con ${seria ? 'algo de' : 'lista de'} espera` },
      ...(efectivo >= clinica ? [{ id: 'privada', texto: `Clínica privada: empezar ya, por ${enMoneda(mundo, clinica)} al año` }] : []),
      { id: 'nada', texto: 'No tratarte por ahora' },
    ],
  });
}

export function superar(ctx: Contexto, p: Persona, d: Dolencia) {
  const { mundo } = ctx;
  const e = enfermedadPorId(d.id), exp = abrir(mundo, p.id);
  exp.activas = exp.activas.filter((x) => x !== d);
  // Lo que nunca llegó a tener nombre no se recuerda.
  if (d.detectada && e.tipo !== 'mental') exp.pasadas.push({ id: d.id, hasta: mundo.anio });
  dejarSecuela(mundo, p.id, e);
  if (p.id === mundo.protagonistaId) {
    if (!d.detectada) return ctx.emitir('diario.anotar', { texto: 'Las molestias se te han pasado solas.', menor: true, tipo: 'salud' });
    ctx.emitir('persona.efecto', { personaId: p.id, felicidad: e.tipo === 'grave' ? 16 : 6 });
    ctx.emitir('diario.anotar', {
      texto: e.tipo === 'mental' ? `${e.id === 'insomnio' ? 'Has dormido una noche entera, y luego otra' : 'Un día te das cuenta de que vuelves a tener ganas de cosas'}. Has dejado atrás ${conArticulo(e)}.` : e.agudo ? `Has terminado la recuperación tras ${e.causa}.` : `Los médicos te han dado el alta: has superado ${conArticulo(e)}.`,
      importante: e.tipo !== 'cronica', tipo: 'salud',
    });
  } else if (d.detectada && e.tipo === 'grave' && importa(mundo, p.id)) {
    ctx.emitir('diario.anotar', { texto: `${quien(mundo, p.id)} ${e.agudo ? `se ha recuperado de ${e.causa}` : `ha superado ${conArticulo(e)}`}. Lo habéis celebrado por todo lo alto.`, importante: vinculoCon(mundo, p.id)!.cercania >= 70, tipo: 'salud', personas: [p.id] });
    ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 6 });
  }
}

/** Un año de enfermedad. Devuelve false si acaba con la persona. */
function evolucionar(ctx: Contexto, p: Persona, d: Dolencia): boolean {
  const { mundo, azar } = ctx;
  const e = enfermedadPorId(d.id), mio = p.id === mundo.protagonistaId;
  if (!d.detectada && azar.ocurre(mio ? (e.tipo === 'grave' ? 0.4 : 0.2) : 0.7)) {
    detectar(ctx, p.id, d);
    // Primero hay que decidir cómo tratarla.
    if (mio) return true;
  }
  if (mio && d.via === 'privada') {
    const cuesta = costeTratamiento(mundo, e.id, 'privada');
    if (mundo.datos.dinero.efectivo < cuesta) {
      d.via = 'publica';
      ctx.emitir('diario.anotar', { texto: `Ya no puedes pagar la clínica privada. Sigues el tratamiento en ${viaNormal(mundo)[1]}.`, tipo: 'salud' });
    } else ctx.emitir('dinero.mueve', { concepto: 'Tratamientos médicos', importe: -cuesta });
  }
  // A un menor se lo paga su familia.
  if (mio && d.via === 'publica' && edadDe(mundo, p) >= 18) { const cuesta = costeTratamiento(mundo, e.id, 'publica'); if (cuesta) ctx.emitir('dinero.mueve', { concepto: 'Tratamientos médicos', importe: -cuesta }); }
  const cuidada = mundo.datos.enfermedades.cuidados[p.id] === mundo.anio - 1;
  // En la pública, el primer año se nota la espera.
  const eficacia = (d.via === 'privada' ? (1 + eficaciaMedica(paisDe(mundo, p.id))) / 2 : d.via === 'publica' ? (d.tratada === mundo.anio - 1 && !e.agudo ? 0.7 : 0.95) * eficaciaMedica(paisDe(mundo, p.id)) : 0) * e.trata + (cuidada && d.via ? 0.08 : 0);
  if (azar.ocurre(e.mortal * (d.avance / 38) ** 1.2 * (d.via ? 1 : 1.3))) {
    d.detectada = true;
    ctx.emitir('persona.fallece', { personaId: p.id, causa: e.causa! });
    return false;
  }
  if (azar.ocurre(d.via ? e.cura * eficacia * (1.15 - d.avance / 130) + e.sola * 0.5 : e.sola)) {
    superar(ctx, p, d);
    return true;
  }
  if (mio && d.avance >= 58 && e.tipo === 'grave' && azar.ocurre(0.35)) ctx.emitir('salud.ingreso', { id: e.id });
  d.avance = Math.round(limitar(d.avance + e.ritmo * (1 - 1.35 * eficacia) + azar.normal(3), 5));
  return true;
}

export function motivoNoRevision(mundo: Mundo, privada: boolean): string | null {
  const yo = protagonista(mundo);
  if (yo.fallecimiento) return 'Esta vida ha terminado';
  if (edadDe(mundo, yo) < EDAD_MEDICO) return `Hasta los ${EDAD_MEDICO} años, tu familia te lleva al médico`;
  if (mundo.datos.sucesos.pendiente) return 'Antes tienes que tomar la decisión pendiente';
  if (mundo.datos.enfermedades.ultimaRevision === mundo.anio) return 'Este año ya te has hecho una revisión';
  const coste = edadDe(mundo, yo) < 18 && !privada ? 0 : costeRevisionMedica(mundo, privada);
  return coste && mundo.datos.dinero.efectivo < coste ? `Necesitas ${enMoneda(mundo, coste)}` : null;
}

export function motivoNoTratar(mundo: Mundo, enfermedad: string, via: Via | null): string | null {
  const yo = protagonista(mundo);
  const d = expediente(mundo, yo.id).activas.find((x) => x.id === enfermedad);
  if (yo.fallecimiento) return 'Esta vida ha terminado';
  if (!d?.detectada) return 'No tienes ese diagnóstico';
  if (edadDe(mundo, yo) < EDAD_MEDICO) return 'Lo decide tu familia';
  if (mundo.datos.sucesos.pendiente) return 'Antes tienes que tomar la decisión pendiente';
  if (d.via === via) return 'Ya estás así';
  const privada = costeTratamiento(mundo, enfermedad, 'privada');
  return via === 'privada' && mundo.datos.dinero.efectivo < privada ? `Necesitas ${enMoneda(mundo, privada)} al año` : null;
}

function tratar(ctx: Contexto, enfermedad: string, via: Via | null) {
  const { mundo } = ctx;
  const motivo = motivoNoTratar(mundo, enfermedad, via);
  if (motivo) throw new Error(motivo);
  const d = expediente(mundo, mundo.protagonistaId).activas.find((x) => x.id === enfermedad)!;
  if (!d.via && via) d.tratada = mundo.anio;
  d.via = via;
  const e = enfermedadPorId(enfermedad);
  ctx.emitir('diario.anotar', { texto: via ? `Has empezado el tratamiento en ${via === 'publica' ? viaNormal(mundo)[1] : 'una clínica privada'}: ${e.tratamiento.toLowerCase()}.` : `Has decidido no tratarte (${e.nombre}).`, tipo: 'salud', menor: !!via && e.tipo !== 'grave' });
}

export const enfermedades: Sistema = {
  id: 'enfermedades',

  iniciar: ({ mundo }) => void (mundo.datos.enfermedades = { de: {}, baja: 0, incapaz: 0, ultimaRevision: null, cuidados: {} }),

  olvida({ mundo }, id) {
    delete mundo.datos.enfermedades.de[id];
    delete mundo.datos.enfermedades.cuidados[id];
  },

  anual(ctx) {
    const { mundo, azar } = ctx;
    const datos = mundo.datos.enfermedades;
    datos.baja = 0;
    const enfermos = Object.keys(datos.de);
    for (const p of Object.values(mundo.personas)) {
      if (p.fallecimiento || !mundo.datos.salud[p.id]?.valor) continue;
      const edad = edadDe(mundo, p), mio = p.id === mundo.protagonistaId;
      let vive = true;
      for (const d of [...expediente(mundo, p.id).activas]) if (vive) vive = evolucionar(ctx, p, d);
      if (!vive) continue;
      const { activas, pasadas } = expediente(mundo, p.id);
      const exp = Object.fromEntries(FACTORES.map((f) => [f, exposicion(mundo, p.id, f)])) as Record<Factor, number>;
      const familia = antecedentes(mundo, p.id, enfermos);
      const sortear = (fichas: FichaEnfermedad[]) => {
        const posibles = fichas.map((e) => ({ e, peso: activas.some((d) => d.id === e.id) ? 0 : riesgo(mundo, p, e, edad, exp, familia, activas) * (pasadas.some((x) => x.id === e.id) ? 2 : 1) }));
        return azar.ocurre(posibles.reduce((n, x) => n + x.peso, 0)) ? azar.elegirPorPeso(posibles).e : null;
      };
      const nueva = activas.length < 6 ? sortear(DURADERAS) : null;
      if (nueva && !enfermar(ctx, p, nueva)) continue;
      const pasajera = sortear(mio ? PASAJERAS : PASAJERAS.filter((e) => e.agudo));
      if (pasajera && !enfermar(ctx, p, pasajera)) continue;
      if (mio) {
        for (const d of expediente(mundo, p.id).activas) datos.baja = Math.max(datos.baja, enfermedadPorId(d.id).baja * Math.min(1, 0.35 + d.avance / 80));
        datos.incapaz = datos.baja >= 0.6 ? datos.incapaz + 1 : 0;
      }
    }
    for (const [id, anio] of Object.entries(datos.cuidados)) if (anio < mundo.anio - 1) delete datos.cuidados[id];
  },

  escucha: {
    'salud.cuidar': ({ mundo }, { personaId }) => void (mundo.datos.enfermedades.cuidados[personaId] = mundo.anio),
    'salud.aparece'(ctx, { enfermedad }) { const yo = protagonista(ctx.mundo); if (!yo.fallecimiento && !expediente(ctx.mundo, yo.id).activas.some((d) => d.id === enfermedad)) enfermar(ctx, yo, enfermedadPorId(enfermedad)); },
    'salud.secuela'({ mundo }, { nombre, puntos }) { const { secuelas } = abrir(mundo, mundo.protagonistaId), e = mundo.datos.salud[mundo.protagonistaId]!; e.constitucion = Math.round((e.constitucion - puntos) * 10) / 10; if (!secuelas.includes(nombre)) secuelas.push(nombre); },
    'salud.accidente'(ctx, { lugar }) {
      const { id, texto } = lesionEn(ctx, lugar), yo = protagonista(ctx.mundo);
      if (!yo.fallecimiento) enfermar(ctx, yo, { ...enfermedadPorId(id), texto });
    },
    'salud.tratar': (ctx, { enfermedad, via }) => tratar(ctx, enfermedad, via),

    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) {
      if (origen !== 'salud' || !expediente(ctx.mundo, ctx.mundo.protagonistaId).activas.some((d) => d.id === sucesoId)) return;
      if (opcionId === 'nada') return ctx.emitir('diario.anotar', { texto: `Has preferido no tratarte de momento (${enfermedadPorId(sucesoId).nombre}).`, importante: true, tipo: 'salud' });
      // Si entretanto te has quedado sin dinero, queda la pública.
      tratar(ctx, sucesoId, opcionId === 'privada' && motivoNoTratar(ctx.mundo, sucesoId, 'privada') ? 'publica' : opcionId as Via);
    },

    'salud.revision'(ctx, { privada }) {
      const { mundo, azar } = ctx;
      const motivo = motivoNoRevision(mundo, privada);
      if (motivo) throw new Error(motivo);
      const yo = mundo.protagonistaId;
      mundo.datos.enfermedades.ultimaRevision = mundo.anio;
      const coste = edadDe(mundo, protagonista(mundo)) < 18 && !privada ? 0 : costeRevisionMedica(mundo, privada);
      if (coste) ctx.emitir('dinero.mueve', { concepto: 'Médicos', importe: -coste });
      const ocultas = expediente(mundo, yo).activas.filter((d) => !d.detectada);
      const vistas = ocultas.filter(() => azar.ocurre(privada ? 0.97 : 0.8));
      if (!vistas.length) {
        ctx.emitir('persona.efecto', { personaId: yo, felicidad: ocultas.length ? 0 : 2 });
        return ctx.emitir('diario.anotar', { texto: ocultas.length ? 'El médico no ha encontrado nada, pero tú sigues sin encontrarte bien.' : 'Te has hecho una revisión: todo en orden.', menor: true, tipo: 'salud' });
      }
      for (const d of vistas) detectar(ctx, yo, d);
    },
  },
};

/** Qué le ocurre a otra persona, si se sabe. */
export function enfermedadDe(mundo: Mundo, id: string): string | null {
  const d = graveDe(mundo, id);
  if (!d || persona(mundo, id).fallecimiento) return null;
  const e = enfermedadPorId(d.id);
  return e.agudo ? `Se recupera de ${e.causa}` : `En tratamiento: ${e.nombre}`;
}
