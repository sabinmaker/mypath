/** Lo que haces con tu salud: cobertura, pruebas, consultas, operaciones y recuperaciones. Las enfermedades viven en `enfermedades`. */
import { COSTE_COMPLETA, LESIONES_EN, PELIGRO_SECTOR, pruebaPorId, RECUPERACION, type Cobertura, type Lugar, type Prueba } from '../datos/atencion';
import { conArticulo, enfermedadPorId } from '../datos/enfermedades';
import { GENES, NOMBRE_GEN } from '../datos/genes';
import { oficioPorId } from '../datos/oficios';
import { edadDe, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { antecedentes, detectar, EDAD_MEDICO, expediente, motivoNoRevision, riesgosPropios, superar } from './enfermedades';
import { hacer, motivoNoHacer, type Requisitos } from './energia';
import { aqui, eficaciaMedica, paisDe } from './lugar';
import { genDe, limitar } from './salud';

export interface Lesion { id: string; anio: number; /** Lo que falta para estar bien, de 0 a 100. */ falta: number }

declare module '../motor/tipos' {
  interface DatosSistemas {
    atencion: {
      cobertura: Cobertura;
      /** Año en que la cambiaste. */
      cambio: number | null;
      /** Te haces revisiones cada cierto tiempo sin tener que acordarte. */
      periodicas: boolean;
      /** Último año de cada prueba. */
      pruebas: Partial<Record<Prueba, number>>;
      lesiones: Lesion[];
      ingresos: { anio: number; id: string }[];
    };
  }
  interface Eventos {
    'salud.cobertura': { cobertura: Cobertura };
    'salud.periodicas': { activas: boolean };
    'salud.prueba': { id: Prueba };
    'salud.consulta': Record<string, never>;
    'salud.seguimiento': { enfermedad: string };
    'salud.operar': { enfermedad: string };
    'salud.rehabilitar': { lesion: string };
    'salud.lesion': { id: string };
    'salud.ingreso': { id: string };
    'salud.accidente': { lugar: Lugar };
  }
}

const datos = (mundo: Mundo) => mundo.datos.atencion;
const haySeguro = (mundo: Mundo) => paisDe(mundo).sanidad.seguro > 0;
/** La parte del precio que pagas por la vía normal, de 0 a 1. */
export function parteTuya(mundo: Mundo): number {
  const { copago } = paisDe(mundo).sanidad;
  return { normal: copago, completa: copago * 0.4, ninguna: haySeguro(mundo) ? 0.75 : copago }[datos(mundo).cobertura];
}
/** Y la que pagas en una clínica privada. */
export const partePrivada = (mundo: Mundo) => (datos(mundo).cobertura === 'completa' ? 0.25 : 1);
export const costeCompleta = (mundo: Mundo) => aqui(mundo, COSTE_COMPLETA * (1 + Math.max(0, edadDe(mundo, protagonista(mundo)) - 35) / 40));

export const coberturas = (mundo: Mundo): Cobertura[] => (haySeguro(mundo) ? ['normal', 'completa', 'ninguna'] : ['normal', 'completa']);
export function motivoNoCobertura(mundo: Mundo, c: Cobertura): string | null {
  const yo = protagonista(mundo), d = datos(mundo);
  if (yo.fallecimiento) return 'Esta vida ha terminado';
  if (edadDe(mundo, yo) < 18) return 'Hasta los 18 años te cubre tu familia';
  if (d.cobertura === c) return 'Ya la tienes';
  if (!coberturas(mundo).includes(c)) return 'Aquí no existe';
  if (d.cambio === mundo.anio) return 'Ya la has cambiado este año';
  if (c === 'completa' && expediente(mundo, yo.id).activas.some((x) => x.detectada && enfermedadPorId(x.id).tipo === 'grave')) return 'Ninguna aseguradora te acepta con una enfermedad grave';
  return c === 'completa' && mundo.datos.dinero.efectivo < costeCompleta(mundo) ? 'No puedes pagarla' : null;
}

const precio = (mundo: Mundo, n: number) => (edadDe(mundo, protagonista(mundo)) < 18 ? 0 : aqui(mundo, n * parteTuya(mundo)));

/** El estudio genético solo es gratis si hay motivo en tu familia. */
export const costePrueba = (mundo: Mundo, id: Prueba) => {
  const p = pruebaPorId(id);
  if (id === 'genetica' && !antecedentes(mundo, mundo.protagonistaId).size) return aqui(mundo, p.coste * partePrivada(mundo));
  return precio(mundo, p.coste);
};
const reqPrueba = (mundo: Mundo, id: Prueba): Requisitos => ({ clave: `prueba:${id}`, energia: 3, porAnio: 1, edad: [pruebaPorId(id).edad, 130], coste: costePrueba(mundo, id) });
export const motivoNoPrueba = (mundo: Mundo, id: Prueba) => (id === 'genetica' && datos(mundo).pruebas.genetica ? 'Ya conoces el resultado' : motivoNoHacer(mundo, reqPrueba(mundo, id)));

const reqConsulta = (mundo: Mundo): Requisitos => ({ clave: 'consulta', energia: 2, porAnio: 3, edad: [EDAD_MEDICO, 130], coste: precio(mundo, 60) });
export const costeConsulta = (mundo: Mundo) => reqConsulta(mundo).coste!;
export const motivoNoConsulta = (mundo: Mundo) => motivoNoHacer(mundo, reqConsulta(mundo)) ?? (expediente(mundo, mundo.protagonistaId).activas.some((d) => !d.detectada) ? null : 'No tienes ninguna molestia');

const mia = (mundo: Mundo, id: string) => expediente(mundo, mundo.protagonistaId).activas.find((d) => d.id === id && d.detectada);
const reqSeguimiento = (mundo: Mundo, id: string): Requisitos => ({ clave: `seguimiento:${id}`, energia: 3, porAnio: 1, edad: [EDAD_MEDICO, 130], coste: precio(mundo, 90) });
export const costeSeguimiento = (mundo: Mundo) => precio(mundo, 90);
export function motivoNoSeguimiento(mundo: Mundo, id: string): string | null {
  const d = mia(mundo, id);
  return !d ? 'No tienes ese diagnóstico' : !d.via ? 'Antes hay que empezar un tratamiento' : motivoNoHacer(mundo, reqSeguimiento(mundo, id));
}

export function costeOperacion(mundo: Mundo, id: string): number {
  const o = enfermedadPorId(id).opera;
  return !o ? 0 : mia(mundo, id)?.via === 'privada' ? aqui(mundo, o.coste * partePrivada(mundo)) : precio(mundo, o.coste);
}
const reqOperacion = (mundo: Mundo, id: string): Requisitos => ({ clave: `operacion:${id}`, energia: 15, porAnio: 1, edad: [EDAD_MEDICO, 130], coste: costeOperacion(mundo, id) });
export function motivoNoOperar(mundo: Mundo, id: string): string | null {
  const d = mia(mundo, id), o = enfermedadPorId(id).opera;
  if (!o) return 'No se opera';
  if (!d) return 'No tienes ese diagnóstico';
  if (!d.via) return 'Antes hay que empezar un tratamiento';
  if (d.operada && !o.cura) return 'Ya te han operado';
  if (d.via === 'publica' && d.tratada === mundo.anio) return 'Estás en lista de espera: te tocará el año que viene';
  return motivoNoHacer(mundo, reqOperacion(mundo, id));
}
export function probabilidadOperacion(mundo: Mundo, id: string): number {
  const o = enfermedadPorId(id).opera, edad = edadDe(mundo, protagonista(mundo));
  if (!o) return 0;
  return limitar(o.exito * (0.6 + 0.4 * eficaciaMedica(paisDe(mundo))) - Math.max(0, edad - 70) * 0.006 - (mia(mundo, id)?.avance ?? 0) * 0.001 + genDe(mundo.datos.salud[mundo.protagonistaId], 'resistencia') * 0.02, 0.1, 0.97);
}

/** Lo que te impide hacer esfuerzos ahora mismo. */
export const lesionQueLimita = (mundo: Mundo): Lesion | undefined => datos(mundo).lesiones.filter((l) => l.falta >= 20).sort((a, b) => b.falta - a.falta)[0];
const reqRehabilitar = (mundo: Mundo, id: string): Requisitos => ({ clave: `rehabilitacion:${id}`, energia: 9, porAnio: 3, edad: [4, 130], coste: precio(mundo, 260) });
export const costeRehabilitar = (mundo: Mundo) => precio(mundo, 260);
export const motivoNoRehabilitar = (mundo: Mundo, id: string) => (datos(mundo).lesiones.some((l) => l.id === id) ? motivoNoHacer(mundo, reqRehabilitar(mundo, id)) : 'No tienes esa lesión');

/** Con la edad y según lo heredado, el cuerpo tarda más o menos en rehacerse. */
const vigor = (mundo: Mundo) => limitar(1.1 - Math.max(0, edadDe(mundo, protagonista(mundo)) - 35) * 0.009 + genDe(mundo.datos.salud[mundo.protagonistaId], 'resistencia') * 0.09, 0.4, 1.4);

function sanar(ctx: Contexto, l: Lesion, puntos: number) {
  const d = datos(ctx.mundo);
  l.falta = Math.round(l.falta - puntos);
  if (l.falta > 5) return;
  d.lesiones = d.lesiones.filter((x) => x !== l);
  ctx.emitir('diario.anotar', { texto: `Has terminado de recuperarte de ${conArticulo(enfermedadPorId(l.id)).replace(/^el /, 'tu ').replace(/^la /, 'tu ')}. Vuelves a hacer vida normal.`, tipo: 'salud', menor: true });
  ctx.emitir('persona.efecto', { personaId: ctx.mundo.protagonistaId, felicidad: 3 });
}

const pagar = (ctx: Contexto, r: Requisitos, concepto: string) => {
  hacer(ctx, r);
  if (r.coste) ctx.emitir('dinero.mueve', { concepto, importe: -r.coste });
};

export const atencion: Sistema = {
  id: 'atencion',
  propio: true,

  iniciar: ({ mundo }) => void (mundo.datos.atencion = { cobertura: 'normal', cambio: null, periodicas: false, pruebas: {}, lesiones: [], ingresos: [] }),

  anual(ctx) {
    const { mundo, azar } = ctx, yo = protagonista(mundo), d = datos(mundo), edad = edadDe(mundo, yo);
    if (yo.fallecimiento) return;
    // La lesión de este mismo año aún está empezando.
    for (const l of [...d.lesiones]) if (l.anio < mundo.anio) sanar(ctx, l, 62 * vigor(mundo));
    if (d.cobertura === 'completa' && edad >= 18) {
      const cuesta = costeCompleta(mundo);
      if (mundo.datos.dinero.efectivo < cuesta) {
        d.cobertura = 'normal';
        ctx.emitir('diario.anotar', { texto: 'No has podido pagar tu seguro médico completo y te han dado de baja.', tipo: 'salud' });
      } else ctx.emitir('dinero.mueve', { concepto: 'Seguro médico completo', importe: -cuesta });
    }
    if (!haySeguro(mundo) && d.cobertura === 'ninguna') d.cobertura = 'normal';
    const { empleo } = mundo.datos.trabajo, { ultimaRevision } = mundo.datos.enfermedades;
    if (d.periodicas && mundo.anio - (ultimaRevision ?? 0) >= (edad >= 50 ? 1 : 2) && !motivoNoRevision(mundo, false)) ctx.emitir('salud.revision', { privada: false });
    if (empleo && empleo.jornada !== 'verano' && azar.ocurre((PELIGRO_SECTOR[oficioPorId(empleo.oficio).sector] ?? 0.004) * (empleo.jornada === 'completa' ? 1 : 0.5))) ctx.emitir('salud.accidente', { lugar: 'trabajo' });
  },

  escucha: {
    'salud.cobertura'(ctx, { cobertura }) {
      const { mundo } = ctx, motivo = motivoNoCobertura(mundo, cobertura);
      if (motivo) throw new Error(motivo);
      Object.assign(datos(mundo), { cobertura, cambio: mundo.anio });
      ctx.emitir('diario.anotar', { texto: { normal: 'Has vuelto a la cobertura médica normal.', completa: 'Has contratado un seguro médico completo. Has leído la letra pequeña, o casi toda.', ninguna: 'Has dejado de pagar el seguro médico. Más te vale no toser.' }[cobertura], tipo: 'salud', menor: true });
    },

    'salud.periodicas': ({ mundo }, { activas }) => void (datos(mundo).periodicas = activas),

    'salud.lesion'({ mundo }, { id }) {
      const d = datos(mundo), falta = RECUPERACION[id];
      if (!falta) return;
      const ya = d.lesiones.find((l) => l.id === id);
      if (ya) Object.assign(ya, { falta: Math.max(ya.falta, falta), anio: mundo.anio });
      else d.lesiones.push({ id, anio: mundo.anio, falta });
    },

    'salud.ingreso'(ctx, { id }) {
      const { mundo, azar } = ctx, d = datos(mundo), noches = azar.entero(2, 12);
      if (protagonista(mundo).fallecimiento) return;
      d.ingresos.push({ anio: mundo.anio, id });
      if (d.ingresos.length > 20) d.ingresos.shift();
      const cuesta = precio(mundo, noches * 380);
      if (cuesta) ctx.emitir('dinero.mueve', { concepto: 'Hospital', importe: -cuesta });
      ctx.emitir('energia.cambia', { puntos: -8 });
      ctx.emitir('diario.anotar', { texto: `Has pasado ${noches} noches en el hospital. La cama subía y bajaba; la comida, no tanto.`, tipo: 'salud', menor: true });
    },

    'salud.prueba'(ctx, { id }) {
      const { mundo, azar } = ctx, motivo = motivoNoPrueba(mundo, id);
      if (motivo) throw new Error(motivo);
      const p = pruebaPorId(id), yo = mundo.protagonistaId;
      pagar(ctx, reqPrueba(mundo, id), 'Pruebas médicas');
      datos(mundo).pruebas[id] = mundo.anio;
      const vistas = expediente(mundo, yo).activas.filter((d) => !d.detectada && p.ve.includes(d.id) && azar.ocurre(0.95));
      for (const d of vistas) detectar(ctx, yo, d);
      if (id === 'genetica') {
        const { genes } = mundo.datos.salud[yo]!, orden = GENES.map((g, i) => ({ g, n: genes[i]! })).sort((a, b) => a.n - b.n);
        const flojo = orden[0]!, fuerte = orden.at(-1)!;
        return ctx.emitir('diario.anotar', { texto: `Has abierto el sobre del estudio genético. Lo que más debes vigilar: ${NOMBRE_GEN[flojo.g][0].toLowerCase()}. Tu punto fuerte: ${NOMBRE_GEN[fuerte.g][0].toLowerCase()}. Nada está escrito, pero ahora sabes dónde mirar.`, importante: true, tipo: 'salud' });
      }
      if (vistas.length) return;
      const aviso = riesgosPropios(mundo, p.ve)[0];
      ctx.emitir('persona.efecto', { personaId: yo, felicidad: aviso ? 0 : 1.5 });
      ctx.emitir('diario.anotar', { texto: aviso ? `${p.nombre}: por ahora todo en orden, pero te han pedido que vigiles ${conArticulo(enfermedadPorId(aviso)).replace(/^el /, 'el riesgo de ').replace(/^las? /, 'el riesgo de ')}.` : `${p.nombre}: todo en orden.`, tipo: 'salud', menor: true });
    },

    'salud.consulta'(ctx) {
      const { mundo, azar } = ctx, motivo = motivoNoConsulta(mundo), yo = mundo.protagonistaId;
      if (motivo) throw new Error(motivo);
      pagar(ctx, reqConsulta(mundo), 'Médicos');
      const d = expediente(mundo, yo).activas.find((x) => !x.detectada)!;
      if (azar.ocurre(0.55 + d.avance / 200)) return detectar(ctx, yo, d);
      ctx.emitir('diario.anotar', { texto: 'Has contado en la consulta lo que te pasa. Te han dicho que descanses y que vuelvas si sigue.', tipo: 'salud', menor: true });
    },

    'salud.seguimiento'(ctx, { enfermedad }) {
      const { mundo } = ctx, motivo = motivoNoSeguimiento(mundo, enfermedad);
      if (motivo) throw new Error(motivo);
      pagar(ctx, reqSeguimiento(mundo, enfermedad), 'Médicos');
      const d = mia(mundo, enfermedad)!, e = enfermedadPorId(enfermedad);
      d.avance = Math.round(limitar(d.avance - 3 - 7 * e.trata, 5));
      ctx.emitir('diario.anotar', { texto: `Te han ajustado el tratamiento de ${conArticulo(e)}. Vas mejor de lo que decía la última cita.`, tipo: 'salud', menor: true });
    },

    'salud.operar'(ctx, { enfermedad }) {
      const { mundo, azar } = ctx, motivo = motivoNoOperar(mundo, enfermedad), yo = protagonista(mundo);
      if (motivo) throw new Error(motivo);
      const d = mia(mundo, enfermedad)!, o = enfermedadPorId(enfermedad).opera!, bien = azar.ocurre(probabilidadOperacion(mundo, enfermedad));
      pagar(ctx, reqOperacion(mundo, enfermedad), 'Operaciones');
      d.operada = mundo.anio;
      mundo.datos.enfermedades.baja = Math.min(1, mundo.datos.enfermedades.baja + 0.12);
      datos(mundo).ingresos.push({ anio: mundo.anio, id: enfermedad });
      if (!bien) {
        ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: -5, salud: -4 });
        return ctx.emitir('diario.anotar', { texto: 'La operación no ha dado el resultado que esperabais. Tocará recuperarse y volver a hablarlo.', importante: true, tipo: 'salud' }),
          ctx.emitir('demanda.motivo', { tipo: 'medico', contra: 'El hospital' });
      }
      ctx.emitir('diario.anotar', { texto: 'La operación ha salido bien. Lo primero que has pedido al despertar ha sido un café.', importante: true, tipo: 'salud' });
      if (o.cura) return superar(ctx, yo, d);
      d.avance = Math.round(limitar(d.avance - 35, 5));
      ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: 7, salud: 3 });
    },

    'salud.rehabilitar'(ctx, { lesion }) {
      const { mundo } = ctx, motivo = motivoNoRehabilitar(mundo, lesion);
      if (motivo) throw new Error(motivo);
      const r = reqRehabilitar(mundo, lesion), rinde = hacer(ctx, r), l = datos(mundo).lesiones.find((x) => x.id === lesion)!;
      if (r.coste) ctx.emitir('dinero.mueve', { concepto: 'Rehabilitación', importe: -r.coste });
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, salud: 1.5 });
      ctx.emitir('diario.anotar', { texto: ctx.azar.elegir(['Has ido a rehabilitación. Duele menos que la semana pasada y más que la siguiente.', 'Tu fisioterapeuta ha dicho «una más» nueve veces seguidas.']), tipo: 'salud', menor: true });
      sanar(ctx, l, 34 * (0.5 + rinde / 2) * vigor(mundo));
    },
  },
};

/** Lo que te pasa en un sitio concreto. */
export const lesionEn = (ctx: Contexto, lugar: Lugar) => ctx.azar.elegirPorPeso(LESIONES_EN[lugar]);
