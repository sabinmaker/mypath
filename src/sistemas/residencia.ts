import { antecedentesDe, motivoAusente } from './ausencia';
import { ASILO } from '../datos/lugares/normas';
import { motivoViaje, teAfecta } from './normas';
import { OFICIOS, SECTORES, type Oficio } from '../datos/oficios';
import { DIFICULTADES, dificultadDe, parecidos, sinHablar, sirveIngles } from '../datos/idiomas';
import { RANGO } from '../datos/titulos';
import { ciudadPorId, paisEnAnio, paisPorId, type Pais } from '../datos/paises';
import { MUDANZA, PERMISOS, type Via } from '../datos/residencia';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { marchaDe } from './noticias';
import { conviviente } from './dinero';
import { hacer, motivoNoHacer, vecesHecho, type Requisitos } from './energia';
import { tusTitulos } from './estudios';
import { avanzarPareja, elOtro, terminarPareja } from './familias';
import { valorInversiones } from './inversiones';
import { alquilerMetro, aqui, costeVida, mundial, oportunidades, paisDe, redondo } from './lugar';
import { nombreLocal } from './nombres';
import { nombrePuesto, encaje, sueldoDe } from './ocupaciones';
import { hijosDe, parejaActual } from './parentesco';
import { reubicar } from './ocupaciones';
import { limitar } from './salud';
import { conSuerte } from './suerte';
import { enMoneda } from './textos';
import { conocidosEn } from './emigracion';
import { vinculoCon } from './vinculos';
import { nivelQueFalta } from './condiciones';

/** Qué pasa con tu pareja cuando te vas. `siPuede`: viene si quiere y, si no, seguís a distancia. */
export type ModoPareja = 'juntos' | 'distancia' | 'dejarlo' | 'siPuede';
/** Un puesto que te espera en otra ciudad. */
export interface OfertaFuera { ciudadId: string; oficio: string; puesto: number; empresa: string; sueldo: number; hasta: number }

declare module '../motor/tipos' {
  interface DatosSistemas {
    /** Dónde vives, con qué permiso y qué idiomas hablas. */
    residencia: {
      nacionalidades: string[];
      /** `null` cuando no hace falta ninguno. */
      permiso: { via: Via; desde: number } | null;
      /** Año en que llegaste a este país. */
      desde: number;
      idiomas: Record<string, number>;
      /** Las ciudades en las que has vivido, la primera es donde naciste. */
      historial: { ciudadId: string; desde: number }[];
      /** Ciudades escritas a mano, para volver a elegirlas. */
      propias: string[];
      oferta: OfertaFuera | null;
      /** Ya no se usa: quedarse sin trabajo no obliga a irse (D-213). Sigue por las partidas guardadas. */
      irregular: number;
      /** Idioma que has elegido estudiar en la afición de idiomas. Sin elegir, el inglés. */
      estudia?: string;
    };
  }
  interface Eventos {
    'residencia.buscar': { ciudadId: string };
    'residencia.ofrecen': Omit<OfertaFuera, 'hasta'>;
    'residencia.mudar': { ciudadId: string; via: Via; conPareja: boolean };
    /** Un club te lleva a su ciudad: el traslado corre de su cuenta y no hay que hacer nada más. */
    'residencia.fichar': { ciudadId: string; pareja: ModoPareja; oferta: Omit<OfertaFuera, 'hasta' | 'ciudadId'> };
    /** Escapar a otro país sin esperar papeles. */
    'residencia.huir': { ciudadId: string };
    'residencia.nacionalidad': Record<string, never>;
    'residencia.idioma': { idioma: string };
    /** Ya vives en otra ciudad. Cada sistema deja atrás lo que no puede viajar. */
    'residencia.cambia': { antes: { paisId: string; ciudadId: string }; acompanan: string[]; oferta: OfertaFuera | null };
  }
}

const datos = (mundo: Mundo) => mundo.datos.residencia;
const paisEn = (mundo: Mundo, ciudadId: string): Pais => paisEnAnio(ciudadPorId(ciudadId).paisId, mundo.anio);
/** País del que alguien tiene la nacionalidad. */
export const origenDe = (mundo: Mundo, id: string) => { const p = persona(mundo, id); return p.origen ?? p.paisId; };

export type Distancia = 'mismo' | 'cerca' | 'lejos';
export function distancia(desde: string, hasta: string): Distancia {
  if (desde === hasta) return 'mismo';
  const a = paisPorId(desde), b = paisPorId(hasta);
  return a.continente === b.continente || a.zonas.some((z) => b.zonas.includes(z)) ? 'cerca' : 'lejos';
}
/** Con tu nacionalidad, o la de un país con acuerdo, no necesitas permiso. */
export const libreEn = (mundo: Mundo, paisId: string) => {
  const { zonas } = paisPorId(paisId);
  return datos(mundo).nacionalidades.some((n) => n === paisId || paisPorId(n).zonas.some((z) => zonas.includes(z)));
};

/** De 0 a 100. */
export const dominio = (mundo: Mundo, idioma: string) => Math.round(datos(mundo).idiomas[idioma] ?? 0);
export const idiomasDe = (mundo: Mundo) => datos(mundo).idiomas;
export const dominioAqui = (mundo: Mundo) => dominio(mundo, paisDe(mundo).idioma);
/** Lo que te falta para hablar como los de aquí, de 0 a 1. */
export const faltaIdioma = (mundo: Mundo) => 1 - dominioAqui(mundo) / 100;
/** Cómo te entiendes en un trabajo, de 0 a 100: con el idioma del país, con el inglés donde sirve, o sin hablar apenas. */
export function entiendesEn(mundo: Mundo, paisId: string, oficio: Pick<Oficio, 'id' | 'sector'>): number {
  return Math.max(dominio(mundo, paisPorId(paisId).idioma), dominio(mundo, 'inglés') * sirveIngles(paisId, oficio), sinHablar(oficio));
}
/** Lo que te resta el idioma en ese trabajo, de 0 a 1. */
export const faltaIdiomaEn = (mundo: Mundo, oficio: Pick<Oficio, 'id' | 'sector'>) => 1 - entiendesEn(mundo, protagonista(mundo).paisId, oficio) / 100;
/** Las profesiones con título piden entenderse bien. */
export function idiomaQuePiden(mundo: Mundo, paisId: string, oficio: Pick<Oficio, 'id' | 'sector'> & { titulos?: string[] | undefined }): string | null {
  if (!oficio.titulos || entiendesEn(mundo, paisId, oficio) >= PERMISOS.idiomaRegulado) return null;
  const { idioma } = paisPorId(paisId), vale = sirveIngles(paisId, oficio) * 100;
  return `Para este puesto piden hablar bien ${idioma}${idioma === 'inglés' || vale < PERMISOS.idiomaRegulado ? '' : vale < 85 ? ' o muy bien inglés' : ' o inglés'}`;
}
/** Lo que se avanza practicando por tu cuenta; un curso da más, en CURSO_IDIOMA. */
const SOLO_IDIOMA = 3;
/** Cuánto le cuesta a tu personaje un idioma, según el idioma y los que ya habla bien. */
export const dificultadIdioma = (mundo: Mundo, idioma: string) => dificultadDe(idioma, Object.entries(idiomasDe(mundo)).filter(([x, n]) => n >= 80 && x !== idioma).map(([x]) => x));
/** `suave`: viviendo allí se oye a todas horas, y la dificultad pesa la mitad. De pequeño, nada. */
function aprender(mundo: Mundo, idioma: string, puntos: number, suave = false) {
  const { idiomas } = datos(mundo), ya = idiomas[idioma] ?? 0;
  const ayuda = Object.keys(idiomas).some((x) => idiomas[x]! >= 80 && parecidos(x, idioma)) ? 1.45 : 1;
  const { ritmo } = DIFICULTADES[dificultadIdioma(mundo, idioma)]!, frena = !suave ? ritmo : edadDe(mundo, protagonista(mundo)) < 12 ? 1 : (1 + ritmo) / 2;
  // Los primeros pasos se dan deprisa; hablar como los de allí cuesta años.
  idiomas[idioma] = Math.round(limitar(ya + puntos * ayuda * frena * (1.3 - ya / 110)) * 10) / 10;
}

/** Con quién vives de verdad: quien no está en tu ciudad está lejos. */
export const lejosDeTi = (mundo: Mundo, id: string) => persona(mundo, id).ciudadId !== protagonista(mundo).ciudadId;

const general = (mundo: Mundo): string | null =>
  protagonista(mundo).fallecimiento ? 'Esta vida ha terminado' : edadDe(mundo, protagonista(mundo)) < 18 ? 'Podrás mudarte por tu cuenta a los 18 años'
    : motivoAusente(mundo) ?? (mundo.datos.sucesos.pendiente ? 'Antes tienes que tomar la decisión pendiente' : null);

const experiencia = (mundo: Mundo) => Object.values(mundo.datos.trabajo.experiencia).reduce((a, b) => a + b, 0);
const ofertaEn = (mundo: Mundo, ciudadId: string) => { const { oferta } = datos(mundo); return oferta && oferta.ciudadId === ciudadId && oferta.hasta >= mundo.anio ? oferta : null; };

/** El asilo se pide en otro país, y solo si las normas del tuyo no te dejan estudiar o trabajar. */
export const puedePedirAsilo = (mundo: Mundo) => { const { paisId } = protagonista(mundo); return datos(mundo).nacionalidades.includes(paisId) && (teAfecta(mundo, 'estudios') || teAfecta(mundo, 'empleo') || teAfecta(mundo, 'cerrado')); };
export const probabilidadAsilo = (mundo: Mundo, ciudadId: string) => (ASILO.base - paisEn(mundo, ciudadId).leyes.visado * ASILO.visado) * (teAfecta(mundo, 'cerrado') ? ASILO.cerrado : 1);

export interface OpcionVia { via: Via; motivo: string | null }
/** Las formas de instalarse en una ciudad, con lo que falta para cada una. */
export function viasPara(mundo: Mundo, ciudadId: string): OpcionVia[] {
  const pais = paisEn(mundo, ciudadId), yo = protagonista(mundo), { efectivo } = mundo.datos.dinero;
  if (pais.id === yo.paisId || libreEn(mundo, pais.id)) return [{ via: 'libre', motivo: null }];
  const antes = antecedentesDe(mundo, 2).length ? 'No dan permiso a quien tiene antecedentes graves' : null;
  const { visado } = pais.leyes, edad = edadDe(mundo, yo), anio = costeVida(ciudadId, mundo.anio) * 12;
  const pareja = parejaActual(mundo, yo.id), otro = pareja && pareja.tipo !== 'noviazgo' ? elOtro(pareja, yo.id) : null;
  const curso = redondo(anio * PERMISOS.ahorrosMinimos + pais.universidad[0]);
  const reserva = redondo(anio * PERMISOS.ahorros[visado]!);
  const faltaDinero = (n: number) => (efectivo + (n === reserva ? valorInversiones(mundo) : 0) < n ? `Piden demostrar ${conDestino(pais, n)}` : null);
  return [
    { via: 'trabajo', motivo: antes ?? (ofertaEn(mundo, ciudadId) ? null : 'Necesitas una oferta de trabajo allí') },
    { via: 'estudios', motivo: antes ?? (edad > PERMISOS.edadEstudios ? `Hasta los ${PERMISOS.edadEstudios} años` : RANGO[tusTitulos(mundo).nivel] < RANGO.bach ? 'Necesitas haber terminado la secundaria' : faltaDinero(curso)) },
    { via: 'familia', motivo: !otro ? 'Necesitas vivir con una pareja de ese país' : origenDe(mundo, otro) !== pais.id ? `${persona(mundo, otro).nombre} no es de ese país` : null },
    { via: 'ahorros', motivo: antes ?? faltaDinero(reserva) },
    // Sin trabajo y sin hablar el idioma también se puede ir uno.
    { via: 'buscar', motivo: antes ?? motivoViaje(mundo) },
    ...(puedePedirAsilo(mundo) ? [{ via: 'asilo' as const, motivo: vecesHecho(mundo, 'asilo') ? 'Este año ya lo has pedido' : null }] : []),
  ];
}
/** Las cantidades que piden allí se dan en su moneda. Las tuyas valen lo mismo (D-25). */
export const conDestino = (pais: Pais, n: number) => `${Math.round(n).toLocaleString('es-ES', { useGrouping: 'always' } as Intl.NumberFormatOptions)} ${pais.simbolo}`;

export interface PlanMudanza {
  tipo: Distancia;
  coste: number;
  vivienda: 'propia' | 'familia' | 'alquiler' | 'compartido';
  /** Tu pareja, si la tienes, y si aceptaría irse. */
  pareja: { id: string; acepta: boolean } | null;
  acompanan: string[];
  /** Hijos menores que se quedarían aquí con la otra persona. */
  seQuedan: string[];
  motivo: string | null;
}

/** Todo lo que implicaría mudarse así, antes de decidirlo. */
export function planMudanza(mundo: Mundo, ciudadId: string, via: Via, conPareja: boolean): PlanMudanza {
  const yo = protagonista(mundo), destino = ciudadPorId(ciudadId), tipo = distancia(yo.paisId, destino.paisId), { efectivo } = mundo.datos.dinero;
  const p = parejaActual(mundo, yo.id), otro = p && elOtro(p, yo.id);
  const pide = otro ? MUDANZA.pareja[tipo] + (origenDe(mundo, otro) === destino.paisId && destino.paisId !== persona(mundo, otro).paisId ? MUDANZA.vuelve : 0) + (p.tipo === 'matrimonio' ? -6 : p.tipo === 'noviazgo' ? 8 : 0) : 0;
  const pareja = otro ? { id: otro, acepta: (vinculoCon(mundo, otro)?.cercania ?? 0) >= pide } : null;
  const viene = !!pareja && conPareja && pareja.acepta;
  const menores = hijosDe(mundo, yo.id).filter((h) => !h.fallecimiento && edadDe(mundo, h) < 18 && h.ciudadId === yo.ciudadId);
  const seQuedan: string[] = [], acompanan: string[] = viene ? [pareja.id] : [];
  for (const h of menores) {
    const el = h.progenitores.find((x) => x !== yo.id), cuida = el && !persona(mundo, el).fallecimiento && persona(mundo, el).ciudadId === h.ciudadId && !(viene && el === pareja.id) && mundo.datos.descendencia.custodia[h.id] !== 'tu';
    (cuida ? seQuedan : acompanan).push(h.id);
  }
  const suya = mundo.datos.viviendas.tuyas.some((v) => v.ciudadId === ciudadId && v.uso === 'vacia');
  const padres = yo.progenitores.some((id) => { const x = persona(mundo, id); return !x.fallecimiento && x.ciudadId === ciudadId; });
  const mes = alquilerMetro(ciudadId, mundo.anio) * 55, solo = !acompanan.length;
  const vivienda = suya ? 'propia' : padres && solo && edadDe(mundo, yo) < 40 ? 'familia' : !solo || efectivo > mes * 9 || ofertaEn(mundo, ciudadId) ? 'alquiler' : 'compartido';
  const entrada = vivienda === 'alquiler' ? mes * (solo ? 2 : 3) : vivienda === 'compartido' ? mes * 0.8 : 0;
  const coste = redondo(mundial(mundo, MUDANZA.coste[tipo]) * (1 + acompanan.length * MUDANZA.porPersona) + entrada);
  const motivo = general(mundo)
    ?? (ciudadId === yo.ciudadId ? 'Ya vives aquí' : null)
    ?? (mundo.datos.enfermedades.baja >= 0.7 ? 'Tu salud no te lo permite' : null)
    ?? (conPareja && pareja && !pareja.acepta ? `${persona(mundo, pareja.id).nombre} no quiere irse` : null)
    ?? (destino.paisId !== yo.paisId && via !== 'asilo' ? motivoViaje(mundo) : null)
    ?? viasPara(mundo, ciudadId).find((v) => v.via === via)?.motivo
    ?? (viasPara(mundo, ciudadId).some((v) => v.via === via) ? null : 'No puedes instalarte así')
    ?? motivoNoHacer(mundo, reqMudar(coste));
  return { tipo, coste, vivienda, pareja, acompanan, seQuedan, motivo };
}
const reqMudar = (coste: number): Requisitos => ({ clave: 'mudanza', coste });

const BUSCAR: Requisitos = { clave: 'fuera', energia: MUDANZA.energiaBuscar, porAnio: MUDANZA.buscarPorAnio };
export function motivoNoBuscarFuera(mundo: Mundo, ciudadId: string): string | null {
  const pais = paisEn(mundo, ciudadId), libre = pais.id === protagonista(mundo).paisId || libreEn(mundo, pais.id);
  return general(mundo) ?? (mundo.datos.trabajo.jubilacion ? 'Ya te has jubilado' : null) ?? (ciudadId === protagonista(mundo).ciudadId ? 'Ya vives aquí' : null)
    ?? (ofertaEn(mundo, ciudadId) ? 'Ya tienes una oferta allí' : null)
    // Los países más exigentes solo dan permiso a quien trae estudios u oficio.
    ?? (!libre && pais.leyes.visado === 3 && RANGO[tusTitulos(mundo).nivel] < 2 && experiencia(mundo) < 3 ? 'Piden un título o tres años de experiencia' : null)
    ?? motivoNoHacer(mundo, BUSCAR);
}
/** Los trabajos a los que puedes optar en otra ciudad, con más peso cuanto mejor te entiendas en ellos. */
function oficiosFuera(mundo: Mundo, paisId: string) {
  const { nivel, titulos } = tusTitulos(mundo), { experiencia: lleva } = mundo.datos.trabajo, edad = edadDe(mundo, protagonista(mundo));
  return OFICIOS.filter((o) => !o.oposicion && !o.aparte && o.id !== 'exotico' && nivelQueFalta(mundo, o) <= 0 && (!o.hasta || edad < o.hasta - 4) && !idiomaQuePiden(mundo, paisId, o))
    .map((o) => ({ o, peso: encaje(o, nivel, titulos) * (1 + Math.min(8, (lleva[o.id] ?? 0) * 2)) * (0.25 + entiendesEn(mundo, paisId, o) / 100) })).filter((x) => x.peso > 0);
}
export function probabilidadFuera(mundo: Mundo, ciudadId: string): number {
  const ciudad = ciudadPorId(ciudadId), pais = paisEn(mundo, ciudadId), libre = pais.id === protagonista(mundo).paisId || libreEn(mundo, pais.id);
  const posibles = oficiosFuera(mundo, pais.id), entiendes = posibles.reduce((n, x) => n + x.peso * entiendesEn(mundo, pais.id, x.o), 0) / (posibles.reduce((n, x) => n + x.peso, 0) || 1);
  return limitar(0.5 + (RANGO[tusTitulos(mundo).nivel] - 2) * 0.05 + Math.min(0.18, experiencia(mundo) * 0.02) + (oportunidades(ciudad) - 1) * 0.5
    - (pais.paro - 6) / 100 + (marchaDe(mundo, pais.id) - 1) * 0.2 - (1 - entiendes / 100) * 0.28 - (libre ? 0 : pais.leyes.visado * 0.06) + (conocidosEn(mundo, ciudadId).length ? 0.08 : 0) - Math.max(0, edadDe(mundo, protagonista(mundo)) - 50) * 0.02, 0.04, 0.9);
}

/** Años que llevas en el país y los que piden para la nacionalidad. */
export const aniosAqui = (mundo: Mundo) => mundo.anio - datos(mundo).desde;
export const aniosNacionalidad = (mundo: Mundo) => {
  const pais = paisDe(mundo);
  return pais.id === 'es' && datos(mundo).nacionalidades.some((n) => paisPorId(n).idioma === 'español') ? PERMISOS.hispanosEnEspana : pais.leyes.nacionalidad;
};
export const costeNacionalidad = (mundo: Mundo) => aqui(mundo, PERMISOS.tasaNacionalidad);
export function motivoNoNacionalidad(mundo: Mundo): string | null {
  const { nacionalidades, permiso } = datos(mundo), pais = paisDe(mundo), faltan = aniosNacionalidad(mundo) - aniosAqui(mundo);
  if (nacionalidades.includes(pais.id)) return 'Ya la tienes';
  return general(mundo) ?? (permiso?.via === 'estudios' ? 'El permiso de estudios no cuenta' : faltan > 0 ? `Tienes que vivir aquí ${faltan} ${faltan === 1 ? 'año más' : 'años más'}` : dominioAqui(mundo) < PERMISOS.idiomaNacionalidad ? `Hay un examen de ${pais.idioma}: te falta nivel`
    : mundo.datos.dinero.efectivo < costeNacionalidad(mundo) ? `Los papeles cuestan ${enMoneda(mundo, costeNacionalidad(mundo))}` : null);
}

/** Lleva a unas personas a otra ciudad. Al salir de su país se apunta de dónde son. */
export function trasladar(mundo: Mundo, ids: string[], ciudadId: string) {
  const { paisId } = ciudadPorId(ciudadId);
  for (const id of ids) {
    const p = persona(mundo, id), origen = origenDe(mundo, id);
    p.natal ??= p.ciudadId;
    if (p.natal === ciudadId) delete p.natal;
    p.paisId = paisId;
    p.ciudadId = ciudadId;
    if (origen === paisId) delete p.origen; else p.origen = origen;
  }
}

function instalarse(ctx: Contexto, ciudadId: string, via: Via, plan: Pick<PlanMudanza, 'acompanan' | 'pareja' | 'vivienda' | 'tipo'>, forzada = false, distancia = false) {
  const { mundo } = ctx, yo = protagonista(mundo), d = datos(mundo), antes = { paisId: yo.paisId, ciudadId: yo.ciudadId }, { paisId, nombre } = ciudadPorId(ciudadId);
  const oferta = ofertaEn(mundo, ciudadId), viene = !!plan.pareja && plan.acompanan.includes(plan.pareja.id), p = parejaActual(mundo, yo.id);
  // Seguir a distancia, o volver a donde ya vivía tu pareja.
  const sigue = distancia || (!!plan.pareja && persona(mundo, plan.pareja.id).ciudadId === ciudadId);
  if (p && plan.pareja && !viene && !sigue) terminarPareja(ctx, p, 'ruptura');
  else if (viene && p?.tipo === 'noviazgo') avanzarPareja(ctx, p, 'convivencia');
  trasladar(mundo, [yo.id, ...plan.acompanan], ciudadId);
  // A distancia ya no se convive, aunque la relación siga.
  if (p && p.hasta === null && p.tipo === 'convivencia' && plan.pareja && persona(mundo, plan.pareja.id).ciudadId !== ciudadId) p.tipo = 'noviazgo';
  d.historial.push({ ciudadId, desde: mundo.anio });
  if (ciudadPorId(ciudadId).propia && !d.propias.includes(ciudadId)) d.propias.push(ciudadId);
  d.oferta = null;
  if (paisId !== antes.paisId) {
    d.desde = mundo.anio;
    d.irregular = 0;
    d.permiso = libreEn(mundo, paisId) ? null : { via, desde: mundo.anio };
    d.idiomas[paisPorId(paisId).idioma] ??= 0;
  }
  ctx.emitir('residencia.cambia', { antes, acompanan: plan.acompanan, oferta });
  const suyo = mundo.datos.viviendas.tuyas.find((v) => v.ciudadId === ciudadId && v.uso === 'vacia');
  if (plan.vivienda === 'propia' && suyo) { suyo.uso = 'hogar'; mundo.datos.dinero.vivienda = 'propia'; } else mundo.datos.dinero.vivienda = plan.vivienda === 'propia' ? 'compartido' : plan.vivienda;
  const nombres = plan.acompanan.map((id) => persona(mundo, id).nombre), con = nombres.length ? ` con ${nombres.join(', ').replace(/, ([^,]*)$/, ' y $1')}` : '';
  ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: forzada ? -14 : 6 });
  if (forzada) return;
  ctx.emitir('diario.anotar', {
    texto: plan.tipo === 'mismo' ? `Te has mudado a ${nombre}${con}. Has metido la vida en cajas y has perdido la de los cables.`
      : `Te has ido a vivir a ${nombre}, ${paisPorId(paisId).nombre}${con}. ${ctx.azar.elegir(['En el aeropuerto nadie ha dicho nada durante un buen rato.', 'La maleta pesaba más de lo permitido, y no solo por la ropa.', 'El primer día te has perdido dos veces y has sonreído las dos.'])}`,
    importante: true, ...(plan.acompanan.length && { personas: plan.acompanan }),
  });
}

/** De niño te mudas con los tuyos: ya están todos en la ciudad nueva y aquí se apunta lo que cambia para ti. */
export function llegarConFamilia(ctx: Contexto, ciudadId: string) {
  const { mundo } = ctx, yo = protagonista(mundo), d = datos(mundo), antes = { paisId: yo.paisId, ciudadId: yo.ciudadId }, { paisId } = ciudadPorId(ciudadId);
  trasladar(mundo, [yo.id], ciudadId);
  d.historial.push({ ciudadId, desde: mundo.anio });
  if (paisId !== antes.paisId) {
    d.desde = mundo.anio;
    d.permiso = libreEn(mundo, paisId) ? null : { via: 'familia', desde: mundo.anio };
    d.idiomas[paisPorId(paisId).idioma] ??= 0;
  }
  ctx.emitir('residencia.cambia', { antes, acompanan: [], oferta: null });
}

/** Tu pareja, si vive en otra ciudad. */
export const parejaLejos = (mundo: Mundo): string | null => { const p = parejaActual(mundo, mundo.protagonistaId), otro = p && elOtro(p, mundo.protagonistaId); return otro && lejosDeTi(mundo, otro) ? otro : null; };
/** Una relación a distancia se resiente, y tarde o temprano hay que decidir. */
function vivirLejos(ctx: Contexto) {
  const { mundo, azar } = ctx, id = parejaLejos(mundo);
  if (!id || mundo.datos.romance.separados) return;
  const otro = persona(mundo, id), yo = protagonista(mundo), ciudad = ciudadPorId(yo.ciudadId).nombre;
  ctx.emitir('vinculo.cambia', { personaId: id, cercania: -5 });
  ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: -2 });
  if (!azar.ocurre(0.6)) return ctx.emitir('diario.anotar', { texto: `Otro año a distancia con {persona}: videollamadas, trenes y una discusión por el huso horario.`, personas: [id], tipo: 'amor' });
  const plan = planMudanzaDe(mundo, id);
  ctx.emitir('decision.plantear', { origen: 'residencia', sucesoId: 'distancia', personaId: id, espera: true, texto: `{persona} y tú lleváis tiempo viviendo en ciudades distintas, y empieza a pesar. ${plan ? `Dice que está dispuest[o|a] a venirse a ${ciudad}.` : `No se ve viviendo en ${ciudad}.`}`.replace('{persona}', otro.nombre).replace(/\[o\|a\]/, otro.sexo === 'hombre' ? 'o' : 'a'), opciones: [...(plan ? [{ id: 'traer', texto: 'Vivir juntos aquí' }] : []), { id: 'seguir', texto: 'Seguir a distancia' }, { id: 'romper', texto: 'Dejarlo' }] });
}
/** ¿Se vendría a vivir contigo? */
function planMudanzaDe(mundo: Mundo, id: string): boolean {
  const p = parejaActual(mundo, mundo.protagonistaId)!;
  return (vinculoCon(mundo, id)?.cercania ?? 0) >= MUDANZA.pareja[distancia(persona(mundo, id).paisId, protagonista(mundo).paisId)] - 8 + (p.tipo === 'matrimonio' ? -6 : 0);
}
function resolverDistancia(ctx: Contexto, opcionId: string) {
  const { mundo } = ctx, id = parejaLejos(mundo), yo = protagonista(mundo), p = parejaActual(mundo, yo.id);
  if (!id || !p) return;
  if (opcionId === 'romper') return terminarPareja(ctx, p, 'ruptura');
  if (opcionId === 'seguir') { ctx.emitir('vinculo.cambia', { personaId: id, cercania: -3 }); return ctx.emitir('diario.anotar', { texto: 'Habéis decidido seguir a distancia. {persona} ha puesto un calendario compartido con los fines de semana en verde.', personas: [id], tipo: 'amor' }); }
  // Los menores que viven con esa persona se vienen también, aunque la custodia conste como suya.
  const menores = hijosDe(mundo, id).filter((h) => !h.fallecimiento && edadDe(mundo, h) < 18 && h.ciudadId === persona(mundo, id).ciudadId && !mundo.datos.hijos?.dados[h.id]).map((h) => h.id);
  trasladar(mundo, [id, ...menores], yo.ciudadId);
  if (p.tipo === 'noviazgo') avanzarPareja(ctx, p, 'convivencia');
  reubicar(ctx, id, false);
  ctx.emitir('vinculo.cambia', { personaId: id, cercania: 9 });
  ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: 9 });
  ctx.emitir('diario.anotar', { texto: `{persona} se ha venido a vivir contigo${menores.length ? ` con ${menores.map((x) => persona(mundo, x).nombre).join(' y ')}` : ''}. Os ha costado una semana volver a poneros de acuerdo con la temperatura de la casa.`, personas: [id], tipo: 'amor', importante: true });
}

/** ¿Sigue valiendo el permiso con la vida que llevas? */
function cumple(mundo: Mundo, via: Via): boolean {
  const { empleo, paro, jubilacion } = mundo.datos.trabajo, yo = mundo.protagonistaId;
  switch (via) {
    case 'libre': case 'permanente': case 'asilo': case 'buscar': return true;
    case 'trabajo': return !!empleo || !!paro || !!jubilacion || mundo.datos.empresas.tuyas.length > 0 || !!mundo.datos.autonomo.actual;
    case 'estudios': return !!mundo.datos.estudios.curso || !!empleo;
    case 'familia': { const p = conviviente(mundo); return (!!p && !persona(mundo, p).origen) || protagonista(mundo).progenitores.some((id) => { const x = persona(mundo, id); return !x.fallecimiento && x.paisId === protagonista(mundo).paisId; }); }
    case 'ahorros': return !!empleo || !!mundo.datos.autonomo.actual || !!jubilacion || !!parejaActual(mundo, yo) || mundo.datos.dinero.efectivo + valorInversiones(mundo) > costeVida(protagonista(mundo).ciudadId, mundo.anio) * 6;
  }
}

export const residencia: Sistema = {
  id: 'residencia',
  propio: true,

  iniciar: ({ mundo }) => void (mundo.datos.residencia = { nacionalidades: [], permiso: null, desde: mundo.anio, idiomas: {}, historial: [], propias: [], oferta: null, irregular: 0 }),

  poblar({ mundo }) {
    const { paisId, ciudadId } = protagonista(mundo), d = datos(mundo);
    d.nacionalidades = [paisId];
    d.idiomas = { [paisPorId(paisId).idioma]: 100 };
    d.historial = [{ ciudadId, desde: mundo.anio }];
    if (ciudadPorId(ciudadId).propia) d.propias = [ciudadId];
  },

  anual(ctx) {
    const { mundo } = ctx, d = datos(mundo), yo = protagonista(mundo), pais = paisDe(mundo);
    if (yo.fallecimiento) return;
    if (d.oferta && d.oferta.hasta < mundo.anio) d.oferta = null;
    vivirLejos(ctx);
    const { curso } = mundo.datos.estudios;
    // En casi todas partes se da inglés en el colegio.
    if (curso && ['primaria', 'eso', 'bach'].includes(curso.etapa) && pais.idioma !== 'inglés' && (d.idiomas['inglés'] ?? 0) < 48) aprender(mundo, 'inglés', 2.2 + Math.min(1.3, pais.sueldos));
    const antes = dominioAqui(mundo);
    if (antes < 100 && !d.nacionalidades.includes(pais.id)) {
      aprender(mundo, pais.idioma, 11 * (mundo.datos.trabajo.empleo || curso ? 1.25 : 0.9), true);
      if (antes < 50 && dominioAqui(mundo) >= 50) ctx.emitir('diario.anotar', { texto: `Has soñado por primera vez en ${pais.idioma}. Tú hablabas; los demás corregían.`, tipo: 'vida' });
    }
    if (!d.nacionalidades.includes(pais.id) && aniosAqui(mundo) <= 4) ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: -0.8 - faltaIdioma(mundo) * 1.6 });

    const { permiso } = d;
    if (!permiso || permiso.via === 'permanente') return;
    if (permiso.via !== 'estudios' && aniosAqui(mundo) >= PERMISOS.permanente && cumple(mundo, permiso.via)) {
      d.permiso = { via: 'permanente', desde: mundo.anio };
      d.irregular = 0;
      ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: 8 });
      return ctx.emitir('diario.anotar', { texto: `Te han dado la residencia permanente en ${pais.nombre}. Has enmarcado la carta y luego te ha dado vergüenza.`, importante: true });
    }
    // Quien encuentra un trabajo en regla cambia de permiso.
    if (permiso.via !== 'trabajo' && permiso.via !== 'familia' && mundo.datos.trabajo.empleo?.jornada === 'completa') {
      if (permiso.via === 'estudios') d.desde = mundo.anio;
      d.permiso = { via: 'trabajo', desde: mundo.anio };
    } else if (permiso.via === 'familia' && !cumple(mundo, 'familia') && cumple(mundo, 'trabajo')) d.permiso = { via: 'trabajo', desde: mundo.anio };
    d.irregular = 0;
    // Quedarse sin trabajo, sin estudios o sin pareja no obliga a irse: se sigue por cuenta propia, gastando lo que haya.
    if (!cumple(mundo, d.permiso!.via)) {
      if (d.permiso!.via === 'estudios') d.desde = mundo.anio;
      d.permiso = { via: 'buscar', desde: mundo.anio };
    }
  },

  escucha: {
    'residencia.buscar'(ctx, { ciudadId }) {
      const { mundo, azar } = ctx, motivo = motivoNoBuscarFuera(mundo, ciudadId), ciudad = ciudadPorId(ciudadId), pais = paisEn(mundo, ciudadId);
      if (motivo) throw new Error(motivo);
      if (ciudad.propia && !datos(mundo).propias.includes(ciudadId)) datos(mundo).propias.push(ciudadId);
      hacer(ctx, BUSCAR);
      const t = mundo.datos.trabajo, posibles = oficiosFuera(mundo, pais.id);
      if (!posibles.length || !azar.ocurre(conSuerte(mundo, probabilidadFuera(mundo, ciudadId)))) {
        ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: -2 });
        return ctx.emitir('diario.anotar', { texto: `Has buscado trabajo en ${ciudad.nombre} desde aquí. Tres entrevistas por videollamada, dos con mala conexión y ninguna oferta.`, menor: true });
      }
      const { o } = azar.elegirPorPeso(posibles), alcanzado = Math.max(0, ...t.historial.filter((h) => h.oficio === o.id).map((h) => h.puesto), t.empleo?.oficio === o.id ? t.empleo.puesto : 0);
      const puesto = Math.min(alcanzado, o.puestos.length - 1), empresa = `${azar.elegir<string>(o.empresas ?? SECTORES[o.sector].empresas)} ${nombreLocal(azar, pais)}`;
      const sueldo = sueldoDe(azar, o, puesto, pais, ciudad);
      datos(mundo).oferta = { ciudadId, oficio: o.id, puesto, empresa, sueldo, hasta: mundo.anio + 1 };
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 4 });
      ctx.emitir('diario.anotar', { texto: `${empresa} te ofrece trabajo en ${ciudad.nombre} como ${nombrePuesto(o.id, puesto, protagonista(mundo)).toLowerCase()}, por ${conDestino(pais, sueldo)} al año. Te esperan hasta el año que viene.`, importante: true });
    },

    /** Una empresa, o el ejército, te guarda un puesto en otra ciudad. */
    'residencia.ofrecen'({ mundo }, oferta) { datos(mundo).oferta = { ...oferta, hasta: mundo.anio + 1 }; },

    'residencia.huir'(ctx, { ciudadId }) {
      const { mundo } = ctx, plan = planMudanza(mundo, ciudadId, 'asilo', true);
      if (ciudadPorId(ciudadId).paisId === protagonista(mundo).paisId) throw new Error('Tiene que ser otro país');
      ctx.emitir('dinero.mueve', { concepto: 'Mudanza', importe: -plan.coste });
      instalarse(ctx, ciudadId, 'asilo', plan, true, plan.pareja ? !plan.acompanan.includes(plan.pareja.id) : false);
    },
    'residencia.mudar'(ctx, { ciudadId, via, conPareja }) {
      const { mundo } = ctx, plan = planMudanza(mundo, ciudadId, via, conPareja);
      if (plan.motivo) throw new Error(plan.motivo);
      if (via === 'asilo') {
        hacer(ctx, { clave: 'asilo', energia: 0 });
        if (!ctx.azar.ocurre(probabilidadAsilo(mundo, ciudadId))) {
          ctx.emitir('dinero.mueve', { concepto: 'Solicitud de asilo', importe: -redondo(plan.coste * ASILO.adelanto) });
          ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: -9 });
          if (teAfecta(mundo, 'cerrado') && ctx.azar.ocurre(ASILO.descubren)) {
            ctx.emitir('diario.anotar', { texto: 'Has intentado salir del país sin permiso y te han parado cerca de la frontera.', importante: true });
            return ctx.emitir('justicia.implicar', { delito: 'salida', pruebas: 90, yaMismo: true });
          }
          return ctx.emitir('diario.anotar', { texto: teAfecta(mundo, 'cerrado') ? 'Has intentado llegar a la frontera y has tenido que volverte a mitad de camino. Has gastado parte de los ahorros y nadie se ha enterado.' : `${paisEn(mundo, ciudadId).nombre} no te ha concedido el asilo. Has gastado parte de los ahorros en el intento, y el año que viene puedes volver a pedirlo.`, importante: true });
        }
      }
      hacer(ctx, reqMudar(plan.coste));
      ctx.emitir('dinero.mueve', { concepto: 'Mudanza', importe: -plan.coste });
      for (const v of mundo.datos.viviendas.tuyas) if (v.uso === 'hogar') v.uso = 'vacia';
      instalarse(ctx, ciudadId, via, plan);
    },

    'residencia.fichar'(ctx, { ciudadId, pareja, oferta }) {
      const { mundo } = ctx, previo = planMudanza(mundo, ciudadId, 'trabajo', true), junta = pareja === 'juntos' || pareja === 'siPuede', plan = junta ? previo : planMudanza(mundo, ciudadId, 'trabajo', false);
      for (const v of mundo.datos.viviendas.tuyas) if (v.uso === 'hogar') v.uso = 'vacia';
      datos(mundo).oferta = { ...oferta, ciudadId, hasta: mundo.anio + 1 };
      instalarse(ctx, ciudadId, 'trabajo', { ...plan, vivienda: plan.vivienda === 'compartido' ? 'alquiler' : plan.vivienda }, false, pareja === 'distancia' || (pareja === 'siPuede' && !previo.pareja?.acepta));
    },

    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) { if (origen === 'residencia' && sucesoId === 'distancia') resolverDistancia(ctx, opcionId); },

    'residencia.nacionalidad'(ctx) {
      const { mundo } = ctx, motivo = motivoNoNacionalidad(mundo), pais = paisDe(mundo);
      if (motivo) throw new Error(motivo);
      datos(mundo).nacionalidades.push(pais.id);
      datos(mundo).permiso = null;
      datos(mundo).irregular = 0;
      ctx.emitir('dinero.mueve', { concepto: 'Papeles de nacionalidad', importe: -costeNacionalidad(mundo) });
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 10 });
      ctx.emitir('diario.anotar', { texto: `Ya tienes la nacionalidad de ${pais.nombre}. Has jurado, has firmado y habéis salido todos en la foto con los ojos cerrados.`, importante: true });
    },

    /** Se practica el idioma que has elegido. Si no has elegido o ya lo hablas, el de donde vives, el de donde vas o el inglés. */
    'actividad.hecha'({ mundo }, { clave }) {
      if (clave !== 'aficion:idiomas') return;
      const suyo = paisDe(mundo).idioma, { oferta } = datos(mundo), futuro = oferta && paisPorId(ciudadPorId(oferta.ciudadId).paisId).idioma;
      const elegido = datos(mundo).estudia, cual = elegido && dominio(mundo, elegido) < 95 ? elegido : dominio(mundo, suyo) < 95 ? suyo : futuro && dominio(mundo, futuro) < 95 ? futuro : 'inglés';
      aprender(mundo, cual, SOLO_IDIOMA);
    },

    'idioma.aprende': ({ mundo }, { idioma, puntos }) => aprender(mundo, idioma, puntos),

    'residencia.idioma': ({ mundo }, { idioma }) => void (datos(mundo).estudia = idioma),
  },
};
