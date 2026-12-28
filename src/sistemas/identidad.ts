/** Quién eres de puertas afuera: quién te gusta, cómo te llamas, tus tatuajes y las operaciones de estética. */
import { RASGOS_CARA } from '../datos/aspecto';
import {
  BORRAR, CIRUGIA, cirugiaPorId, NOMBRE, ORIENTACIONES, SITIOS, TAMANOS_TATUAJE, TATUAJE, TATUAJES, type Cirugia, type MotivoTatuaje, type Orientacion, type SitioTatuaje, type TamanoTatuaje,
} from '../datos/identidad';
import { edadDe, nombreCompleto, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { aparienciaDe, conCambio } from './apariencia';
import { imagenA, type Retoques } from './aspecto';
import { caracterDe } from './caracter';
import { hacer, motivoNoHacer, type Requisitos } from './energia';
import { aqui, leyesDe } from './lugar';
import { limitar } from './salud';
import { conSuerte } from './suerte';
import { tuPersona, vinculoCon } from './vinculos';

export interface Tatuaje { id: number; motivo: MotivoTatuaje; sitio: SitioTatuaje; tamano: TamanoTatuaje; anio: number; /** Te arrepientes de él. */ pesa?: true }
declare module '../motor/tipos' {
  interface DatosSistemas {
    identidad: {
      nombres: { hasta: number; nombre: string }[];
      tatuajes: Tatuaje[];
      operaciones: { id: string; anio: number; bien: boolean; /** Tu apariencia antes y después. */ cambia?: [number, number] }[];
      siguiente: number;
      /** El año en que se lo contaste a los tuyos, y quién todavía no lo lleva bien. */
      contado: number | null;
      distantes: string[];
    };
  }
  interface Eventos {
    'identidad.gusta': { orientacion: Orientacion };
    'identidad.contar': Record<string, never>;
    'identidad.nombre': { nombre: string; apellidos: string };
    'identidad.tatuar': { motivo: MotivoTatuaje; sitio: SitioTatuaje; tamano: TamanoTatuaje };
    'identidad.borrar': { id: number };
    'identidad.operar': { id: string };
  }
}
export const identidadInicial = (): Mundo['datos']['identidad'] => ({ nombres: [], tatuajes: [], operaciones: [], siguiente: 1, contado: null, distantes: [] });
const datos = (mundo: Mundo) => mundo.datos.identidad;

// ---------- Quién te gusta ----------

export const EDAD_GUSTAR = 13;
export const teGustan = (mundo: Mundo): Orientacion => caracterDe(mundo, mundo.protagonistaId).atraccion;
/** Hay algo que contar en casa: te gusta gente de tu mismo sexo. */
const hayQueContar = (mundo: Mundo) => teGustan(mundo) === 'ambos' || teGustan(mundo) === (protagonista(mundo).sexo === 'hombre' ? 'hombres' : 'mujeres');
const enCasa = (mundo: Mundo) => protagonista(mundo).progenitores.filter((id) => mundo.personas[id] && !persona(mundo, id).fallecimiento && vinculoCon(mundo, id));
export function motivoNoGustar(mundo: Mundo): string | null {
  const yo = protagonista(mundo);
  return yo.fallecimiento ? 'Esta vida ha terminado' : edadDe(mundo, yo) < EDAD_GUSTAR ? `A partir de los ${EDAD_GUSTAR} años` : null;
}
/** `null` si se puede contar; `false`, si no hay nada que contar o ya lo saben. */
export function motivoNoContar(mundo: Mundo): string | null | false {
  if (!hayQueContar(mundo) || datos(mundo).contado || !enCasa(mundo).length) return false;
  return motivoNoGustar(mundo) ?? motivoNoHacer(mundo, { clave: 'identidad:contar', porAnio: 1 });
}
function contar(ctx: Contexto) {
  const { mundo, azar } = ctx, motivo = motivoNoContar(mundo), d = datos(mundo), yo = mundo.protagonistaId;
  if (motivo !== null) throw new Error(motivo || 'No hay nada que contar');
  hacer(ctx, { clave: 'identidad:contar', porAnio: 1 });
  d.contado = mundo.anio;
  const casa = enCasa(mundo), bien: string[] = [], mal: string[] = [], pais = leyesDe(mundo).bodaIgualitaria ? 0.16 : -0.22;
  for (const id of casa) (azar.ocurre(limitar(0.7 + (vinculoCon(mundo, id)!.cercania - 50) / 180 + pais, 0.1, 0.97)) ? bien : mal).push(id);
  for (const id of bien) ctx.emitir('vinculo.cambia', { personaId: id, cercania: 9, suceso: true });
  for (const id of mal) ctx.emitir('vinculo.cambia', { personaId: id, cercania: -16, suceso: true });
  d.distantes = mal;
  ctx.emitir('estres.cambia', { puntos: mal.length ? 2 : -10 });
  ctx.emitir('persona.efecto', { personaId: yo, felicidad: bien.length * 6 - mal.length * 6 + 3 });
  const quien = (ids: string[]) => ids.map((id) => tuPersona(mundo, id)).join(' y ');
  ctx.emitir('diario.anotar', {
    importante: true, tipo: 'familia', personas: casa,
    texto: `Has contado en casa quién te gusta. ${!mal.length ? `${azar.elegir(['«Ya lo sabíamos. ¿Pones la mesa?».', 'Te han abrazado. Luego han preguntado si has cenado.', 'Llevabas meses ensayando el discurso y ha bastado con la primera frase.'])}`
      : !bien.length ? `A ${quien(mal)} le${mal.length > 1 ? 's' : ''} ha costado oírlo. No ha sido la noche que imaginabas, pero ya no llevas ese peso.` : `${quien(bien).replace(/^t/, 'T')} te ha dado un abrazo. A ${quien(mal)} le hará falta tiempo.`}`,
  });
}

// ---------- Tu nombre ----------

/** Letras, espacios, guiones y apóstrofos. */
export const limpiarNombre = (x: string) => x.replace(/[^\p{L}\p{M} '’-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 40);
const requisitoNombre = (mundo: Mundo): Requisitos => ({ clave: 'identidad:nombre', energia: 3, porAnio: 1, edad: [NOMBRE.edad, 120], coste: aqui(mundo, NOMBRE.coste) });
export const costeNombre = (mundo: Mundo) => aqui(mundo, NOMBRE.coste);
export function motivoNoNombre(mundo: Mundo): string | null {
  const ultimo = datos(mundo).nombres.at(-1), falta = ultimo ? ultimo.hasta + NOMBRE.cada - mundo.anio : 0;
  return motivoNoHacer(mundo, requisitoNombre(mundo)) ?? (falta > 0 ? `Podrás volver a cambiarlo en ${falta} ${falta === 1 ? 'año' : 'años'}` : null);
}

// ---------- Tatuajes ----------

const requisitoTatuaje = (mundo: Mundo, tamano: TamanoTatuaje): Requisitos => ({ clave: 'identidad:tatuaje', energia: TATUAJE.energia, porAnio: TATUAJE.porAnio, edad: [TATUAJE.edad, 90], coste: aqui(mundo, TAMANOS_TATUAJE[tamano].coste) });
export const costeTatuaje = (mundo: Mundo, tamano: TamanoTatuaje) => aqui(mundo, TAMANOS_TATUAJE[tamano].coste);
export const costeBorrar = (mundo: Mundo) => aqui(mundo, BORRAR.coste);
export function motivoNoTatuar(mundo: Mundo, sitio: SitioTatuaje, tamano: TamanoTatuaje): string | null {
  const { tatuajes } = datos(mundo);
  if (tatuajes.length >= TATUAJE.tope) return 'Ya no te queda sitio';
  if (tatuajes.filter((t) => t.sitio === sitio).length >= 2) return `Ya no cabe otro ${SITIOS[sitio]}`;
  return motivoNoHacer(mundo, requisitoTatuaje(mundo, tamano));
}
const requisitoBorrar = (mundo: Mundo): Requisitos => ({ clave: 'identidad:borrar', energia: BORRAR.energia, porAnio: 2, coste: costeBorrar(mundo) });
export const motivoNoBorrar = (mundo: Mundo) => motivoNoHacer(mundo, requisitoBorrar(mundo));
/** «Una luna» pasa a «una luna», detrás de otras palabras. */
export const nombreTatuaje = (t: Pick<Tatuaje, 'motivo' | 'sitio'>) => `${TATUAJES[t.motivo].replace(/^./, (x) => x.toLowerCase())} ${SITIOS[t.sitio]}`;

// ---------- Cirugía ----------

const requisitoCirugia = (mundo: Mundo, c: Cirugia): Requisitos => ({ clave: 'identidad:cirugia', energia: CIRUGIA.energia, porAnio: CIRUGIA.porAnio, edad: [CIRUGIA.edad, CIRUGIA.hasta], coste: aqui(mundo, c.coste) });
export const costeCirugia = (mundo: Mundo, c: Cirugia) => aqui(mundo, c.coste);
export function motivoNoOperar(mundo: Mundo, c: Cirugia): string | null {
  if (datos(mundo).operaciones.filter((o) => o.id === c.id).length >= 2) return 'Ningún cirujano serio te lo haría otra vez';
  return mundo.datos.enfermedades.baja >= 0.3 ? 'Con tu salud no te operan' : motivoNoHacer(mundo, requisitoCirugia(mundo, c));
}
export const riesgoCirugia = (mundo: Mundo, c: Cirugia) => limitar(c.riesgo + datos(mundo).operaciones.length * 0.03, 0, 0.6);
function operar(ctx: Contexto, id: string) {
  const { mundo, azar } = ctx, c = cirugiaPorId(id), motivo = motivoNoOperar(mundo, c), yo = protagonista(mundo), d = datos(mundo), r = requisitoCirugia(mundo, c);
  if (motivo) throw new Error(motivo);
  if (c.solo && c.solo !== yo.sexo) throw new Error('Esta operación no te hace falta');
  const bien = azar.ocurre(conSuerte(mundo, 1 - riesgoCirugia(mundo, c), 0.05));
  hacer(ctx, r);
  ctx.emitir('dinero.mueve', { concepto: 'Cirugía estética', importe: -r.coste! });
  const a = mundo.datos.aspecto[yo.id]!, edad = edadDe(mundo, yo), antes: Retoques = imagenA(a, edad).retoques ?? { rasgos: {}, peso: 0, pelo: false, gracia: 0 }, rasgos = { ...antes.rasgos };
  // Si sale mal, también se nota: de más.
  for (const [k, n] of Object.entries(c.rasgos ?? {})) { const i = RASGOS_CARA.findIndex((x) => x.id === k); rasgos[i] = limitar((rasgos[i] ?? 0) + n * (bien ? 1 : 1.7), -140, 140); }
  const retoques: Retoques = { rasgos, peso: antes.peso + (bien ? c.peso ?? 0 : (c.peso ?? 0) * 0.3), pelo: antes.pelo || (bien && !!c.pelo), gracia: limitar(antes.gracia + (bien ? c.gracia : -Math.round(c.gracia * CIRUGIA.mal)), -40, 40) }, eras = aparienciaDe(mundo, yo.id);
  mundo.datos.aspecto[yo.id] = conCambio(a, edad, { retoques });
  const eres = aparienciaDe(mundo, yo.id);
  d.operaciones.push({ id, anio: mundo.anio, bien, cambia: [eras, eres] });
  ctx.emitir('persona.efecto', { personaId: yo.id, salud: bien ? -1 : -4, felicidad: bien ? 6 : -9 });
  const muchas = d.operaciones.length > CIRUGIA.muchas;
  ctx.emitir('diario.anotar', {
    importante: !bien, tipo: 'salud',
    texto: `${bien ? `Te has operado: ${c.nombre.toLowerCase()}. ${azar.elegir(['Han pasado dos semanas y ya nadie pregunta por las gafas de sol.', 'Todo el mundo dice que tienes buena cara y nadie sabe por qué.', 'Te has mirado al espejo un rato largo. Te gusta.'])}` : `Te has operado (${c.nombre.toLowerCase()}) y no ha quedado como querías. En la clínica dicen que con el tiempo se asienta. Llevan diciéndolo un mes.`}${muchas ? ' En casa ya no saben qué foto tuya poner en el salón.' : ''}`,
  });
}

export const identidad: Sistema = {
  id: 'identidad',
  propio: true,
  iniciar: ({ mundo }) => void (mundo.datos.identidad = identidadInicial()),
  olvida: ({ mundo }, id) => { const d = mundo.datos.identidad; if (d) d.distantes = d.distantes.filter((x) => x !== id); },

  anual(ctx) {
    const { mundo, azar } = ctx, d = datos(mundo), yo = protagonista(mundo);
    if (yo.fallecimiento) return;
    // El tiempo arregla casi todas las conversaciones difíciles.
    for (const id of [...d.distantes]) {
      if (persona(mundo, id).fallecimiento || !vinculoCon(mundo, id)) { d.distantes = d.distantes.filter((x) => x !== id); continue; }
      if (!azar.ocurre(0.36)) continue;
      d.distantes = d.distantes.filter((x) => x !== id);
      ctx.emitir('vinculo.cambia', { personaId: id, cercania: 15, suceso: true });
      ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: 7 });
      ctx.emitir('diario.anotar', { texto: `Una tarde, sin venir a cuento, ${tuPersona(mundo, id)} te ha preguntado si sales con alguien. Ha sido su manera de pedir perdón.`, tipo: 'familia', personas: [id], importante: true });
    }
    const viejo = d.tatuajes.find((t) => !t.pesa && mundo.anio - t.anio >= 4);
    if (viejo && azar.ocurre(0.025)) {
      viejo.pesa = true;
      ctx.emitir('diario.anotar', { texto: `Has mirado el tatuaje que llevas ${SITIOS[viejo.sitio]} y has pensado: ¿por qué? Se puede borrar, y duele más que hacérselo.`, menor: true });
    }
  },

  escucha: {
    'identidad.gusta'({ mundo }, { orientacion }) {
      const motivo = motivoNoGustar(mundo);
      if (motivo) throw new Error(motivo);
      if (!(orientacion in ORIENTACIONES)) throw new Error('Elige una opción');
      caracterDe(mundo, mundo.protagonistaId).atraccion = orientacion;
    },
    'identidad.contar': contar,
    'identidad.nombre'(ctx, { nombre, apellidos }) {
      const { mundo } = ctx, motivo = motivoNoNombre(mundo), n = limpiarNombre(nombre), a = limpiarNombre(apellidos), yo = protagonista(mundo), antes = nombreCompleto(yo), r = requisitoNombre(mundo);
      if (motivo) throw new Error(motivo);
      if (!n || !a) throw new Error('Escribe nombre y apellidos');
      if (n === yo.nombre && a === yo.apellidos) throw new Error('Ese ya es tu nombre');
      hacer(ctx, r);
      ctx.emitir('dinero.mueve', { concepto: 'Cambio de nombre', importe: -r.coste! });
      yo.nombre = n; yo.apellidos = a;
      datos(mundo).nombres.push({ hasta: mundo.anio, nombre: antes });
      ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: 6 });
      ctx.emitir('diario.anotar', { texto: `Ya no te llamas ${antes}. Desde hoy eres ${nombreCompleto(yo)}. Solo falta que se acostumbren los demás, y el banco.`, importante: true });
    },
    'identidad.tatuar'(ctx, { motivo: m, sitio, tamano }) {
      const { mundo, azar } = ctx, motivo = motivoNoTatuar(mundo, sitio, tamano), d = datos(mundo), r = requisitoTatuaje(mundo, tamano), yo = mundo.protagonistaId;
      if (motivo) throw new Error(motivo);
      hacer(ctx, r);
      ctx.emitir('dinero.mueve', { concepto: 'Tatuaje', importe: -r.coste! });
      const t: Tatuaje = { id: d.siguiente++, motivo: m, sitio, tamano, anio: mundo.anio }, primero = !d.tatuajes.length;
      d.tatuajes.push(t);
      ctx.emitir('persona.efecto', { personaId: yo, felicidad: 3 });
      const casa = enCasa(mundo), quien = casa.length && azar.ocurre(0.5) ? azar.elegir(casa) : null;
      if (quien) ctx.emitir('vinculo.cambia', { personaId: quien, cercania: -1.5 });
      ctx.emitir('diario.anotar', {
        texto: `Te has hecho ${primero ? 'tu primer tatuaje' : 'otro tatuaje'}: ${nombreTatuaje(t)}. ${quien ? `${tuPersona(mundo, quien).replace(/^t/, 'T')} ha preguntado si se quita con agua.` : azar.elegir(['Has dicho que no dolía. Mentira.', 'No puedes dejar de mirarlo.', 'Ha quedado mejor que en el dibujo.'])}`,
        ...(primero ? {} : { menor: true }), ...(quien && { personas: [quien] }),
      });
    },
    'identidad.borrar'(ctx, { id }) {
      const { mundo } = ctx, d = datos(mundo), t = d.tatuajes.find((x) => x.id === id), motivo = motivoNoBorrar(mundo), r = requisitoBorrar(mundo);
      if (!t) throw new Error('Ese tatuaje ya no está');
      if (motivo) throw new Error(motivo);
      hacer(ctx, r);
      ctx.emitir('dinero.mueve', { concepto: 'Borrar un tatuaje', importe: -r.coste! });
      d.tatuajes = d.tatuajes.filter((x) => x.id !== id);
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: t.pesa ? 5 : 1 });
      ctx.emitir('diario.anotar', { texto: `Te has borrado un tatuaje: ${nombreTatuaje(t)}. Han hecho falta varias sesiones y mucha crema.`, menor: true });
    },
    'identidad.operar': (ctx, { id }) => operar(ctx, id),
  },
};
