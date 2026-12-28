/** Tu vida deportiva: lo que entrenas, el equipo o el circuito en el que compites, tus contratos y tus premios. El mundo en el que compites está en `deportes`. */
import { motivoAusente } from './ausencia';
import { teAfecta } from './normas';
import { popularidadDe } from './popularidad';
import { DE_ARTES, deportePorId, DEPORTES, FISICO, type DeporteId, type FichaDeporte } from '../datos/deportes/deportes';
import { SUELDOS_LIGA } from '../datos/deportes/competiciones';
import { REACCIONES } from '../datos/deportes/encuentros';
import { PLANES, type Plan } from '../datos/deportes/jugadas';
import { aplicarPlan, jugar, notaDe, prepararPartido, preguntas, puntoDebil, resultadoDe, SOLO, textoJugada, type JugadaHecha, type Partido } from './partido';
import { ciudadPorId, paisPorId } from '../datos/paises';
import { edadDe, nombreCompleto, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { lesionQueLimita } from './atencion';
import { claveDeporte, faltaPermiso } from './permisos';
import { atleticoEn, atleticoParaEdad, caracterDe, potencialEn, propio, velocidadEn, type Caracter, facilidadPara } from './caracter';
import { alineacion, asegurarLigas, cerrarAnio, clubPorId, entrarEn, fuerzaDe, hayClub, jugarEncuentro, ligaDeClub, minutosDe, pesosDe, puestoEn, rankingDe, salirDe, setsDe, tocarCircuito, tocarClub, tocarDivision, TU, tuPuesto, zonas, type Club, type Encuentro } from './deportes';
import { REPETIDO } from '../datos/energia';
import { hacer, motivoNoHacer, vecesHecho, type Requisitos } from './energia';
import { edadTrabajar, loQueLlega, paisDe, renta, sueldoEn } from './lugar';
import { nombreLocal } from './nombres';
import { enMoneda, segunGenero } from './textos';
import { nivelAficion, soloAficion } from './ocio';
import { parejaActual } from './parentesco';
import { planMudanza, type ModoPareja } from './residencia';
import { reputacionDe } from './reputacion';
import { becaDeportiva, casta, equipoEscolar, tuCentro } from './escolares';
import { ENTRADA, NIVEL_ESCOLAR, TORNEO, type EtapaDeporte } from '../datos/deportes/escolares';
import { limitar } from './salud';
import { conSuerte } from './suerte';
import type { Dopaje } from './dopaje';
import type { TuSeleccion } from './seleccion';
import { conPapel, presentar, vinculoCon } from './vinculos';

/** El equipo del centro en el que estudias. */
export interface Escolar { centro: string; etapa: EtapaDeporte }
export interface Equipo {
  /** Vacío en un equipo de niños. */
  clubId: string;
  tipo: 'base' | 'cantera' | 'amateur' | 'pro';
  desde: number;
  /** Último año de contrato. */
  hasta: number | null;
  sueldo: number;
  /** Lo que confía en ti quien te entrena, de 0 a 100. */
  confianza: number;
  debut?: true;
  escolar?: Escolar;
  /** Firmaste siendo menor: sigues en casa hasta los 18. */
  menor?: true;
  /** Estás cedido: este es el club al que vuelves. */
  vuelve?: { clubId: string; hasta: number; sueldo: number };
}
/** Cómo termina una temporada: cada final tiene su cuadro. */
export type ComoAcaba = 'campeon' | 'segundo' | 'ascenso' | 'descenso' | 'fin';
export interface OfertaClub { id: string; tipo: 'fichaje' | 'renovacion' | 'cesion' | 'ufc'; clubId: string; hasta: number; sueldo: number; negociada?: true }
export interface Temporada { anio: number; deporte: DeporteId; club: string; clubId?: string; liga: string; puesto: number; partidos: number; cifras: number[]; nivel: number; titulos: string[] }
type Combate = { rival: string; gana: boolean | null; via: 'puntos' | 'antes'; bolsa: number; titulo?: string };

declare module '../motor/tipos' {
  interface DatosSistemas {
    atleta: {
      deporte: DeporteId | null; desde: number; posicion: number; peso: string;
      /** Lo que sabes hacer en cada deporte que has probado. */
      tecnica: Partial<Record<DeporteId, Record<string, number>>>;
      fisico: Record<string, number>;
      fatiga: number; entrenos: number; seguidos: number;
      /** Nivel de competición, de 0 a 100, y lo que ahora mismo te resta una lesión. */
      nivel: number; merma: number; mejor: number;
      equipo: Equipo | null;
      /** Carrera en un deporte individual. */
      individual: { circuito: 'aficionado' | 'local' | 'mayor'; desde: number; escolar?: Escolar } | null;
      ofertas: OfertaClub[]; enMano: OfertaClub | null;
      temporada: { minutos: number } | null;
      historia: Temporada[]; palmares: { anio: number; texto: string; /** Ganado con tu país. */ seleccion?: true }[];
      record: { g: number; d: number; e: number; antes: number };
      /** Lo que va pasando este año. */
      titulos: string[]; rondas: [string, string][]; combates: Combate[]; cuadros: Record<string, string[]>;
      debut?: true; primeraMayor?: true;
      encuentro: { fase: 'antes' | 'durante'; partido: Partido } | null;
      /** Tus partidos importantes de este año, ya jugados. */
      partidos?: PartidoJugado[];
      /** Cómo acabó la última temporada, para contarlo. */
      fin?: { anio: number; titulo: string; texto: string; datos: [string, string][]; como?: ComoAcaba };
      /** La última vez que te presentaste a un deporte y lo que te dijeron. */
      acceso?: { anio: number; deporte: DeporteId; sale: 'no' | 'otra' | 'si'; pedida?: number };
      /** El año en que no te aceptaron en cada deporte. */
      negado?: Partial<Record<DeporteId, number>>;
      /** Las habilidades ya tienen cada una su nivel. */
      perfil?: true;
      /** Lo que has vivido con tu selección. */
      seleccion?: TuSeleccion;
      /** Solo si te has dopado alguna vez. */
      dopaje?: Dopaje;
      cerrada: number; retirado: { anio: number; deporte: DeporteId } | null;
    };
  }
  interface Eventos {
    'atleta.elegir': { deporte: DeporteId; posicion?: number; peso?: string };
    'atleta.entrenar': { tipo: 'fisico' | 'tecnico'; foco: string };
    'atleta.unirse': Record<string, never>;
    /** Presentarte al equipo del centro en el que estudias. */
    'atleta.escolar': { deporte: DeporteId; posicion?: number };
    'atleta.probar': { clubId: string };
    'atleta.oferta': { id: string; que: 'aceptar' | 'negociar' | 'rechazar' };
    'atleta.profesional': Record<string, never>;
    'atleta.trato': { id: TratoDeporte };
    /** Pedir que un club concreto te fiche. */
    'atleta.traspaso': { clubId: string };
    'atleta.dejar': { que: 'equipo' | 'retirada' | 'deporte'; aLaFuerza?: true };
    'atleta.despues': { que: 'entrenador' | 'comentarista' };
  }
}

const datos = (mundo: Mundo) => mundo.datos.atleta;
const sinDeporte = (): Mundo['datos']['atleta'] => ({ deporte: null, desde: 0, posicion: 0, peso: '', tecnica: {}, fisico: {}, fatiga: 0, entrenos: 0, seguidos: 0, nivel: 0, merma: 0, mejor: 0, equipo: null, individual: null, ofertas: [], enMano: null, temporada: null, historia: [], palmares: [], record: { g: 0, d: 0, e: 0, antes: 0 }, titulos: [], rondas: [], combates: [], cuadros: {}, encuentro: null, cerrada: 0, retirado: null });
export const vidaDeportivaVacia = sinDeporte;
const dec = (n: number) => Math.round(n * 10) / 10 + 0;
const media = (n: number[]) => (n.length ? n.reduce((a, b) => a + b, 0) / n.length : 0);
const anioDe = (mundo: Mundo) => edadDe(mundo, protagonista(mundo));
const logistica = (x: number) => 1 / (1 + Math.exp(-x));

// ───────── Nivel ─────────
/** Hasta dónde puedes llegar en cada habilidad, según tu talento para el deporte. Es el mismo potencial del resto del juego. */
export const techoTecnica = (mundo: Mundo, deporte: DeporteId, h: string) => { const c = caracterDe(mundo, mundo.protagonistaId); return Math.round(limitar(potencialEn(c, 'deporte', `${deporte}:${h}`) + (perfilDe(mundo, deporte)[h] ?? 0) + mano(c, deporte) * 6, 15, 100)); };
/** Lo que se le da un deporte en concreto, de −1 a 1. No se sabe hasta que se prueba. */
const mano = (c: Caracter, deporte: DeporteId) => propio(c.huella, `d:${deporte}`);
/** En qué destaca y en qué flojea dentro de un deporte. Lo de su puesto se le da mejor. En conjunto ni suma ni resta. */
function perfilDe(mundo: Mundo, deporte: DeporteId): Record<string, number> {
  const c = caracterDe(mundo, mundo.protagonistaId), at = datos(mundo), f = deportePorId(deporte), clave = at.deporte === deporte ? f.posiciones?.[at.posicion]?.clave ?? [] : [];
  const n = f.tecnica.map(([h]) => ({ h, peso: clave.includes(h) ? 2.4 : 1, v: propio(c.huella, `i:${deporte}:${h}`) * 8 + (clave.includes(h) ? 9 : 0) })), centro = n.reduce((s, x) => s + x.v * x.peso, 0) / n.reduce((s, x) => s + x.peso, 0);
  return Object.fromEntries(n.map((x) => [x.h, x.v - centro]));
}
const perfilFisico = (c: Caracter, x: string) => propio(c.huella, `fi:${x}`) * 8;
export const techoFisico = (mundo: Mundo, x: string) => { const c = caracterDe(mundo, mundo.protagonistaId); return Math.round(limitar((potencialEn(c, 'deporte', `fisico:${x}`) + c.potencial.fisico) / 2 + 4 + perfilFisico(c, x) * 0.7, 20, 100)); };
function combinar(mundo: Mundo, tecnica: (h: string) => number, fisico: (x: string) => number): number {
  const at = datos(mundo), f = deportePorId(at.deporte!), clave = f.posiciones?.[at.posicion]?.clave ?? [];
  let suma = 0, peso = 0;
  for (const [h] of f.tecnica) { const p = clave.includes(h) ? 2.4 : 1; suma += tecnica(h) * p; peso += p; }
  return limitar(((suma / peso) * (1 - f.fisico) + media(FISICO.map(([x]) => fisico(x))) * f.fisico) * 1.5 - 45, 4, 99);
}
const madurez = (edad: number) => limitar(0.4 + edad * 0.0262, 0.45, 1);
const nivelSinEdad = (mundo: Mundo) => { const at = datos(mundo), t = at.tecnica[at.deporte!] ?? {}; return combinar(mundo, (h) => t[h] ?? 0, (x) => at.fisico[x] ?? 0); };
/** El nivel que tienes en un deporte que ya has empezado, aunque ahora entrenes otro. Es el mismo en todas partes (D-226). */
export const nivelDeporte = (mundo: Mundo, id: DeporteId): number => (datos(mundo).deporte === id ? datos(mundo).nivel : dec(nivelEn(mundo, id) * madurez(anioDe(mundo))));
/** Lo que se nota la edad en el deporte. */
export const segunEdad = (mundo: Mundo, n: number) => dec(n * madurez(anioDe(mundo)));
/** El nivel al que podrías llegar si todo fuera bien. */
export const nivelPosible = (mundo: Mundo) => Math.round(combinar(mundo, (h) => techoTecnica(mundo, datos(mundo).deporte!, h), (x) => techoFisico(mundo, x)));
export const recalcular = (mundo: Mundo) => { const at = datos(mundo); at.nivel = dec(nivelSinEdad(mundo) * madurez(anioDe(mundo))); if (at.equipo?.tipo === 'pro' || at.individual?.circuito === 'mayor') at.mejor = Math.max(at.mejor, at.nivel); };
/** Lo que ven los demás equipos cuando te miran. */
export const enCompeticion = (mundo: Mundo) => Math.round(limitar(datos(mundo).nivel - datos(mundo).merma, 4, 99));
export const describirNivel = (n: number) => (n >= 88 ? 'De los mejores del mundo' : n >= 76 ? 'De primer nivel' : n >= 62 ? 'Profesional consolidado' : n >= 48 ? 'Profesional modesto' : n >= 34 ? 'Buen aficionado' : n >= 18 ? 'Aficionado' : 'Principiante');
export const describirPosible = (n: number) => (n >= 88 ? 'Podrías llegar a lo más alto' : n >= 74 ? 'Hay madera de primera división' : n >= 58 ? 'Podrías vivir de esto' : n >= 42 ? 'Se te puede dar bien' : 'Mejor como afición');

const aprendizaje = (mundo: Mundo, clave: string, parte: number) => {
  const at = datos(mundo), c = caracterDe(mundo, mundo.protagonistaId), edad = anioDe(mundo);
  const porEdad = edad <= 12 ? 0.9 : edad <= 23 ? 1.1 : edad <= 30 ? 0.9 : edad <= 36 ? 0.55 : 0.35, constancia = at.seguidos < 1 ? 0.75 : at.seguidos < 2 ? 0.9 : at.seguidos < 8 ? 1 : 1.1;
  // Quien es más atlético mejora antes, y a cada cual le entran unas cosas mejor que otras.
  const suyo = (0.72 + atleticoEn(c) / 170) * (1 + propio(c.huella, `r:${clave}`) * 0.15 + (at.deporte ? mano(c, at.deporte) * 0.12 : 0));
  return 0.1 * suyo * velocidadEn(c, 'deporte', clave) * (0.6 + c.atributos.disciplina / 125) * constancia * porEdad * (1 - at.fatiga / 220) * (1 - at.merma / 30) * parte;
};
const subir = (v: number, techo: number, parte: number) => dec(v + Math.max(0, techo - v) * Math.min(0.5, parte));
function practicarTecnica(mundo: Mundo, deporte: DeporteId, parte: number, foco?: string | Record<string, number>) {
  const t = datos(mundo).tecnica[deporte];
  if (!t) return;
  for (const [h] of deportePorId(deporte).tecnica) { const p = typeof foco === 'object' ? foco[h] ?? 0 : !foco ? 1 : h === foco ? 2.2 : 0.55; if (p) t[h] = subir(t[h] ?? 0, techoTecnica(mundo, deporte, h), aprendizaje(mundo, `${deporte}:${h}`, parte * p)); }
}
function practicarFisico(mundo: Mundo, parte: number, foco?: string) {
  const { fisico } = datos(mundo);
  for (const [x] of FISICO) fisico[x] = subir(fisico[x] ?? 0, techoFisico(mundo, x), aprendizaje(mundo, `fisico:${x}`, parte * (!foco ? 1 : x === foco ? 2 : 0.6)));
}
/** Antes de entrenar nada, cada cual parte de su condición física. */
function prepararCuerpo(mundo: Mundo) {
  const at = datos(mundo), c = caracterDe(mundo, mundo.protagonistaId);
  if (!FISICO.every(([x]) => x in at.fisico)) at.fisico = Object.fromEntries(FISICO.map(([x]) => [x, dec(limitar(8 + c.atributos.fisico * 0.45 + perfilFisico(c, x), 4, techoFisico(mundo, x) * 0.75))]));
}
/** Hasta dónde se llega jugando sin entrenar. */
export const TOPE_JUGANDO = 40;
/** Lo que más trabaja cada afición. */
const TRABAJA: Record<string, string> = { gimnasio: 'fuerza', correr: 'resistencia', natacion: 'resistencia', ciclismo: 'resistencia', baile: 'agilidad', yoga: 'agilidad', senderismo: 'condicion', boxeo: 'velocidad' };
/** Lo que se trae de haberlo practicado como afición. En las artes marciales mixtas suma cada arte por separado. */
function prepararTecnica(mundo: Mundo, id: DeporteId) {
  const at = datos(mundo), f = deportePorId(id);
  prepararCuerpo(mundo);
  const c = caracterDe(mundo, mundo.protagonistaId), perfil = perfilDe(mundo, id), base = limitar(12 + (atleticoEn(c) - 30) * 0.28 + (facilidadPara(c, 'deporte') - 50) * 0.08 + mano(c, id) * 4, 5, 30);
  at.tecnica[id] ??= Object.fromEntries(f.tecnica.map(([h]) => [h, dec(limitar(base + perfil[h]! * 0.8, 2, techoTecnica(mundo, id, h) * 0.6))]));
  at.perfil = true;
  const t = at.tecnica[id]!;
  for (const [h] of f.tecnica) {
    const deAntes = id === 'mma' ? Math.min(100, f.aficiones.reduce((n, a) => n + nivelAficion(mundo, a) * (DE_ARTES[a]?.[h] ?? 0), 0) * 0.6) : Math.max(...f.aficiones.map((a) => soloAficion(mundo, a)));
    t[h] = dec(Math.max(t[h] ?? 0, deAntes ? Math.min(techoTecnica(mundo, id, h), 6 + deAntes * 0.55 + perfil[h]! * 0.6) : 0));
  }
}

/** Se empieza el deporte con el nivel que ya se tenía como afición. */
function traerAficion(mundo: Mundo, id: DeporteId, traes: number) {
  const t = datos(mundo).tecnica[id]!;
  for (let i = 0; i < 80 && nivelSinEdad(mundo) < traes; i++) { let sube = false; for (const h of Object.keys(t)) { const n = Math.min(techoTecnica(mundo, id, h), t[h]! + 1); if (n > t[h]!) { t[h] = n; sube = true; } } if (!sube) break; }
}

// ───────── Qué se puede hacer ─────────
/** Desde qué edad se firma como profesional. Con 16 años ya se puede si se es muy bueno, salvo en combate, motor y ciclismo. */
export const edadPro = (mundo: Mundo, id: DeporteId) => Math.max(edadTrabajar(mundo), ['boxeo', 'mma', 'automovilismo', 'motociclismo', 'ciclismo'].includes(id) ? 18 : 16);
/** Todavía menor, pero con nivel para que un club te haga contrato. */
const precoz = (mundo: Mundo) => { const { deporte } = datos(mundo), edad = anioDe(mundo); return !!deporte && edad < 18 && edad >= edadPro(mundo, deporte) && enCompeticion(mundo) >= nivelContrato(mundo); };
/** No puedes competir por una sanción de dopaje. */
export function sancionado(mundo: Mundo): string | null {
  const s = datos(mundo).dopaje?.sancion, yo = protagonista(mundo);
  return s ? segunGenero(`Sancionad[o|a] por dopaje ${s.hasta === null ? 'para siempre' : `hasta ${s.hasta}`}`, yo.sexo) : null;
}
/** Con `cola`, no importa que haya otra decisión delante. */
export const sinCompetir = (mundo: Mundo, cola = false): string | null => (cola ? (protagonista(mundo).fallecimiento ? 'Esta vida ha terminado' : motivoAusente(mundo)) : general(mundo)) ?? sancionado(mundo);
const general = (mundo: Mundo) => (protagonista(mundo).fallecimiento ? 'Esta vida ha terminado' : teAfecta(mundo, 'salir') ? 'Aquí las mujeres no pueden competir' : motivoAusente(mundo) ?? (mundo.datos.sucesos.pendiente ? 'Antes tienes que tomar la decisión pendiente' : null));
export const esProfesional = (mundo: Mundo) => datos(mundo).equipo?.tipo === 'pro' || (!!datos(mundo).individual && datos(mundo).individual!.circuito !== 'aficionado');
export function motivoNoElegir(mundo: Mundo, id: DeporteId): string | null {
  const at = datos(mundo);
  return general(mundo) ?? (anioDe(mundo) < 5 ? 'A partir de los 5 años' : null) ?? (esProfesional(mundo) ? 'Antes tienes que dejar tu carrera actual' : at.equipo ? 'Antes tienes que dejar tu equipo' : at.deporte === id ? 'Ya es tu deporte' : at.negado?.[id] === mundo.anio ? 'Este año no te han aceptado' : faltaPermiso(mundo, claveDeporte(id)));
}
/** De 0 a 1, lo fácil que es que te acepten al empezar. Cuenta lo atlético que eres para tu edad, la mano que tengas para ese deporte y si ya lo practicabas. */
export function posibilidadEmpezar(mundo: Mundo, id: DeporteId): number {
  const c = caracterDe(mundo, mundo.protagonistaId), f = deportePorId(id), atletico = atleticoParaEdad(c, anioDe(mundo));
  if (datos(mundo).tecnica[id]) return 1;
  return limitar(logistica(((atletico - 23) * (0.6 + f.fisico) + (facilidadPara(c, 'deporte') - 50) * 0.16 + mano(c, id) * 7 + Math.max(...f.aficiones.map((a) => nivelAficion(mundo, a))) * 0.25) / 5), 0.02, 0.98);
}
/** El puesto en el que te ponen: el que has pedido, o el que ven mejor para ti. */
function puestoQueTeDan({ mundo, azar }: Contexto, id: DeporteId, pedido: number): number {
  const f = deportePorId(id), c = caracterDe(mundo, mundo.protagonistaId);
  if (!f.posiciones) return 0;
  const vale = f.posiciones.map((p) => media(p.clave.map((h) => propio(c.huella, `i:${id}:${h}`) * 8 + potencialEn(c, 'deporte', `${id}:${h}`)))), orden = vale.map((v, i) => ({ v, i })).sort((a, b) => b.v - a.v);
  return azar.ocurre(limitar(0.92 - (orden[0]!.v - vale[pedido]!) * 0.07, 0.2, 0.92)) ? pedido : orden.find((x) => x.i !== pedido)!.i;
}
/** Gratis, y cada habilidad una vez al año. */
const reqEntrenar = (tipo: 'fisico' | 'tecnico', foco: string): Requisitos => ({ clave: `atleta:${tipo}:${foco}`, energia: tipo === 'fisico' ? 6 : 5, fisica: true, porAnio: 1, edad: [5, 75] });
export const costeEntrenar = reqEntrenar;
export const motivoNoEntrenar = (mundo: Mundo, tipo: 'fisico' | 'tecnico', foco: string) => (datos(mundo).deporte ? null : 'Elige antes un deporte') ?? motivoNoHacer(mundo, reqEntrenar(tipo, foco));

export function motivoNoUnirse(mundo: Mundo): string | null {
  const at = datos(mundo), edad = anioDe(mundo);
  if (!at.deporte) return 'Elige antes un deporte';
  const f = deportePorId(at.deporte);
  return sinCompetir(mundo) ?? (at.equipo || at.individual ? 'Ya compites' : edad < f.compite ? `A partir de los ${f.compite} años` : edad > f.tope + 4 ? 'Tu cuerpo ya no está para competir' : lesionQueLimita(mundo) ? 'Te estás recuperando de una lesión' : null);
}
const ESCOLAR: Requisitos = { clave: 'atleta:escolar', energia: 8, fisica: true, porAnio: 2 };
export const costeEscolar = ESCOLAR;
export function motivoNoEscolar(mundo: Mundo, id: DeporteId): string | null {
  const at = datos(mundo), t = tuCentro(mundo), f = deportePorId(id), suyo = equipoEscolar(mundo);
  if (!t?.equipos.includes(id)) return 'Tu centro no tiene este equipo';
  if (suyo && at.deporte === id) return 'Ya estás en este equipo';
  return sinCompetir(mundo) ?? (esProfesional(mundo) ? 'Ya te dedicas a esto' : suyo ? `Antes tienes que dejar el equipo de ${deportePorId(at.deporte!).nombre.toLowerCase()}` : at.equipo && (at.equipo.tipo !== 'base' || at.deporte !== id) ? 'Antes tienes que dejar tu equipo' : anioDe(mundo) < f.compite ? `A partir de los ${f.compite} años` : anioDe(mundo) > f.tope ? 'Tu cuerpo ya no está para competir' : lesionQueLimita(mundo) ? 'Te estás recuperando de una lesión' : null) ?? motivoNoHacer(mundo, ESCOLAR);
}
/** Lo que se te ve en un deporte, lo hayas entrenado en serio o no. */
function nivelEn(mundo: Mundo, id: DeporteId): number {
  const at = datos(mundo), f = deportePorId(id), t = at.tecnica[id] ?? {};
  return at.deporte === id ? nivelSinEdad(mundo) : limitar((media(f.tecnica.map(([h]) => t[h] ?? 6)) * (1 - f.fisico) + media(FISICO.map(([x]) => at.fisico[x] ?? 20)) * f.fisico) * 1.5 - 45, 4, 99);
}
/** De 0 a 1, lo fácil que es que te cojan. De niños entra todo el mundo. */
export function posibilidadEscolar(mundo: Mundo, id: DeporteId): number {
  const t = tuCentro(mundo);
  if (!t) return 1;
  if (t.etapa === 'primaria') return posibilidadEmpezar(mundo, id);
  const c = caracterDe(mundo, mundo.protagonistaId), madera = (c.atributos.fisico - 50) / 160;
  return limitar(logistica((nivelEn(mundo, id) - ENTRADA[t.etapa] - t.exige) / 7) + madera + (t.exige ? 0.18 : 0.3), 0.08, 0.97);
}
/** Nivel que piden para un primer contrato en un deporte de equipo. Donde las ligas son más flojas, piden menos. */
const PRIMER_CONTRATO = 50;
export function nivelContrato(mundo: Mundo): number {
  const at = datos(mundo), clubes = Object.values(mundo.datos.deportes.ligas).filter((l) => l.deporte === at.deporte && l.paisId === protagonista(mundo).paisId && l.nivel < 3).flatMap((l) => l.equipos.map((x) => fuerzaDe(clubPorId(mundo, x))));
  return Math.round(Math.min(PRIMER_CONTRATO, clubes.length ? media(clubes) : PRIMER_CONTRATO));
}
const PRUEBA: Requisitos = { clave: 'atleta:prueba', energia: 14, fisica: true, porAnio: 3, edad: [9, 34] };
export interface Prueba { club: Club; tipo: 'cantera' | 'pro'; posibilidad: number }
/** Los clubes de tu país que harían una prueba a alguien como tú. */
export function pruebasPosibles(mundo: Mundo): Prueba[] {
  const at = datos(mundo), edad = anioDe(mundo);
  if (!at.deporte || deportePorId(at.deporte).formato !== 'equipo' || edad < 9 || edad > 34 || at.equipo?.tipo === 'pro') return [];
  const joven = edad < 18 && !precoz(mundo), tu = joven ? nivelPosible(mundo) * 0.6 + nivelSinEdad(mundo) * 0.4 : enCompeticion(mundo), pide = joven ? 16 : 6;
  const clubes = Object.values(mundo.datos.deportes.ligas).filter((l) => l.deporte === at.deporte && l.paisId === protagonista(mundo).paisId && l.nivel < 3).flatMap((l) => l.equipos.filter((x) => x !== at.equipo?.clubId).map((x) => clubPorId(mundo, x)));
  const { ciudadId } = protagonista(mundo);
  return clubes.map((club) => { const falta = fuerzaDe(club) - pide - tu; return { club, tipo: joven ? 'cantera' as const : 'pro' as const, posibilidad: limitar(logistica(-falta / (joven ? 4 : 3)) * 0.88, 0.01, 0.88), orden: Math.abs(falta + 1) - (club.ciudadId === ciudadId ? 8 : 0) }; })
    .sort((a, b) => a.orden - b.orden).slice(0, 5).map(({ orden: _, ...x }) => x);
}
export const motivoNoProbar = (mundo: Mundo): string | null => sancionado(mundo) ?? (mundo.datos.trabajo.jubilacion?.incapacidad ? 'Con tu incapacidad no puedes dedicarte a esto' : datos(mundo).equipo?.tipo === 'pro' ? 'Ya tienes contrato' : datos(mundo).equipo?.tipo === 'cantera' && datos(mundo).equipo!.desde === mundo.anio ? 'Acabas de entrar en tu cantera. Podrás probar en otras el año que viene' : datos(mundo).ofertas.some((o) => o.tipo === 'fichaje') ? 'Tienes una oferta pendiente' : anioDe(mundo) >= 18 && enCompeticion(mundo) < nivelContrato(mundo) ? `Te falta nivel: tienes ${enCompeticion(mundo)} y los clubes piden ${nivelContrato(mundo)}` : null) ?? motivoNoHacer(mundo, PRUEBA);
export const costePrueba = PRUEBA;

const NIVEL_PRO: Partial<Record<DeporteId, number>> = { boxeo: 40, mma: 42 };
export const nivelPara = (id: DeporteId) => NIVEL_PRO[id] ?? 55;
export function motivoNoProfesional(mundo: Mundo): string | null {
  const at = datos(mundo), edad = anioDe(mundo);
  if (!at.deporte) return 'Elige antes un deporte';
  const f = deportePorId(at.deporte), pide = nivelPara(at.deporte);
  return sinCompetir(mundo) ?? (mundo.datos.trabajo.jubilacion?.incapacidad ? 'Con tu incapacidad no puedes dedicarte a esto' : edad < edadPro(mundo, at.deporte) ? `A partir de los ${edadPro(mundo, at.deporte)} años` : edad > f.tope - (at.historia.length ? 2 : 6) ? 'Ya es tarde para empezar como profesional' : at.retirado?.deporte === at.deporte ? 'Ya te retiraste de este deporte' : !at.individual ? 'Antes tienes que competir como aficionado' : at.individual.circuito !== 'aficionado' ? 'Ya compites como profesional'
    : enCompeticion(mundo) < pide ? `Te falta nivel: tienes ${enCompeticion(mundo)} y piden ${pide}` : lesionQueLimita(mundo) ? 'Te estás recuperando de una lesión' : null);
}

export type TratoDeporte = 'mejora' | 'descanso' | 'minutos' | 'consejo' | 'cena' | 'charla' | 'agente' | 'patrocinio';
export const TRATOS: { id: TratoDeporte; nombre: string; detalle: string; energia: number; solo?: 'equipo' }[] = [
  { id: 'consejo', nombre: 'Pedir consejo a tu entrenador', detalle: 'Aprendes algo de técnica y os lleváis mejor', energia: 0 },
  { id: 'descanso', nombre: 'Descansar unos días', detalle: 'Te quitas parte del cansancio acumulado', energia: 0 },
  { id: 'mejora', nombre: 'Pedir una mejora de contrato', detalle: 'Si rindes y confían en ti, te subirán el sueldo', energia: 0, solo: 'equipo' },
  { id: 'minutos', nombre: 'Pedirle más minutos', detalle: 'Si rindes, confiará más en ti. Si no, menos', energia: 0, solo: 'equipo' },
  { id: 'cena', nombre: 'Organizar una cena con el equipo', detalle: 'Mejora el trato con quienes compites', energia: 0 },
  { id: 'charla', nombre: 'Ayudar a un compañero en mala racha', detalle: 'Una amistad que puede durar más que la carrera', energia: 0, solo: 'equipo' },
  { id: 'agente', nombre: 'Pedir a tu representante que busque ofertas', detalle: 'Puede llegar algo este mismo año', energia: 6, solo: 'equipo' },
  { id: 'patrocinio', nombre: 'Buscar un patrocinador', detalle: 'Depende de tu nivel y de tu fama', energia: 8 },
];
const reqTrato = (id: TratoDeporte): Requisitos => ({ clave: `atleta:${id}`, energia: TRATOS.find((t) => t.id === id)!.energia, porAnio: id === 'consejo' || id === 'descanso' ? 2 : 1 });
export const motivoNoTrato = (mundo: Mundo, id: TratoDeporte): string | null => (esProfesional(mundo) ? null : 'Solo si te dedicas a esto') ?? (TRATOS.find((t) => t.id === id)!.solo && !datos(mundo).equipo ? 'Solo en deportes de equipo' : null) ?? (id === 'minutos' && (datos(mundo).temporada?.minutos ?? 0) > 0.8 ? 'Ya eres titular' : id === 'descanso' && datos(mundo).fatiga < 10 ? 'Ahora mismo no lo necesitas' : id === 'mejora' && datos(mundo).equipo?.vuelve ? 'Durante una cesión cobras lo mismo' : id === 'mejora' && datos(mundo).equipo?.desde === mundo.anio ? 'Acabas de firmar tu contrato' : null) ?? motivoNoHacer(mundo, reqTrato(id));

export function motivoNoOferta(mundo: Mundo, o: OfertaClub, que: 'aceptar' | 'negociar' | 'rechazar'): string | null {
  return general(mundo) ?? (que === 'aceptar' ? sancionado(mundo) : null) ?? (que === 'aceptar' && mundo.datos.trabajo.jubilacion?.incapacidad ? 'Con tu incapacidad no puedes dedicarte a esto' : que === 'negociar' && o.negociada ? 'Ya has negociado esta oferta' : que === 'negociar' && o.tipo === 'cesion' ? 'En una cesión cobras lo mismo' : que === 'aceptar' && o.tipo !== 'renovacion' && mundo.datos.empresas.tuyas.length ? 'Antes tienes que vender o cerrar tu negocio' : null);
}
export function motivoNoDespues(mundo: Mundo, que: 'entrenador' | 'comentarista'): string | null {
  const at = datos(mundo), anios = at.historia.length;
  if (!at.retirado && !anios) return 'Es para quien ha competido como profesional';
  return general(mundo) ?? (esProfesional(mundo) ? 'Mientras compitas no puedes' : mundo.datos.trabajo.empleo?.oficio === (que === 'entrenador' ? 'entrenadorDeportivo' : 'comentarista') ? 'Ya trabajas en esto' : mundo.datos.trabajo.jubilacion ? 'Ya te has jubilado' : null)
    ?? (que === 'entrenador' ? (anios < 4 ? 'Piden cuatro temporadas como profesional' : null) : at.mejor < 60 && reputacionDe(mundo) < 65 ? 'Buscan a alguien más conocido' : null);
}

// ───────── Traspasos ─────────
const TRASPASO: Requisitos = { clave: 'atleta:traspaso', energia: 0, porAnio: 2 };
export interface Traspaso { /** Cuántos hay mejores que tú en tu puesto. */ delante: number; quieren: number; dejan: number | null; no: string | null }
/** Si un club te ficharía: cuentan tu nivel, el suyo y quién tiene en tu puesto. Con contrato, también tiene que querer el tuyo. */
export function traspasoA(mundo: Mundo, clubId: string): Traspaso {
  const at = datos(mundo), club = clubPorId(mundo, clubId), tu = enCompeticion(mundo), e = at.equipo, f = deportePorId(club.deporte), liga = ligaDeClub(mundo, clubId);
  const delante = club.plantilla.filter((j) => j.id !== TU && j.p === at.posicion && j.v > tu).length, sitio = Math.max(2, (f.posiciones?.[at.posicion]?.titulares ?? 1) + 1), nivel = fuerzaDe(club);
  const mio = e?.tipo === 'pro' && hayClub(mundo, e.clubId) ? clubPorId(mundo, e.clubId) : null, primero = !!mio && !mio.plantilla.some((j) => j.id !== TU && j.p === at.posicion && j.v > tu);
  const dejan = mio && e!.hasta! > mundo.anio ? limitar(0.88 - (primero ? 0.3 : 0) - (e!.hasta! - mundo.anio) * 0.06 + (e!.confianza < 40 ? 0.15 : 0), 0.15, 0.95) : null;
  const no = general(mundo) ?? sancionado(mundo) ?? (at.deporte !== club.deporte || !esProfesional(mundo) || !e ? 'Solo para profesionales de este deporte' : e.clubId === clubId ? 'Es tu equipo' : liga?.nivel === 3 ? 'Es un equipo de aficionados' : e.vuelve ? 'Mientras dure la cesión no puedes cambiar' : e.desde === mundo.anio ? 'Acabas de llegar a tu equipo' : anioDe(mundo) < 18 && club.paisId !== protagonista(mundo).paisId ? 'Hasta los 18 años no puedes fichar en otro país' : at.ofertas.some((o) => o.clubId === clubId) ? 'Ya te han hecho una oferta' : delante >= sitio ? `Tienen a ${delante} mejores que tú en tu puesto` : tu < nivel - 9 ? 'Buscan a alguien con más nivel' : null) ?? motivoNoHacer(mundo, TRASPASO);
  return { delante, quieren: limitar(logistica((tu - nivel + 3) / 3) * 0.92, 0.04, 0.92), dejan, no };
}
/** Lo que el club espera de esta temporada, según el equipo que tiene. */
export function objetivoClub(mundo: Mundo): { texto: string; hasta: number } | null {
  const e = datos(mundo).equipo, l = ligaDeClub(mundo, e?.clubId ?? null);
  if (!e || !l) return null;
  const n = l.equipos.length, sitio = l.equipos.map((x) => clubPorId(mundo, x)).sort((a, b) => fuerzaDe(b) - fuerzaDe(a)).findIndex((c) => c.id === e.clubId) + 1, { descenso, asciende } = zonas(l);
  if (sitio <= 2) return { texto: 'pelear por ser campeones', hasta: 2 };
  if (asciende && sitio <= asciende + 3) return { texto: 'subir de categoría', hasta: asciende };
  if (descenso && sitio > n - descenso - 3) return { texto: 'salvar la categoría', hasta: n - descenso };
  const hasta = Math.min(Math.ceil(n * 0.7), sitio + 2);
  return { texto: `acabar entre los ${hasta} primeros`, hasta };
}
/** Lo que más te conviene mejorar ahora mismo. */
export function flojeas(mundo: Mundo): string | null {
  const at = datos(mundo);
  if (!at.deporte) return null;
  const f = deportePorId(at.deporte), t = at.tecnica[f.id] ?? {}, clave: string[] = f.posiciones?.[at.posicion]?.clave ?? [];
  return [...f.tecnica].sort(([a], [b]) => (t[a] ?? 0) - (clave.includes(a) ? 12 : 0) - ((t[b] ?? 0) - (clave.includes(b) ? 12 : 0)))[0]?.[1] ?? null;
}

// ───────── Contratos ─────────
const FACTOR: Partial<Record<DeporteId, number>> = { baloncesto: 1.1, rugby: 0.4, voleibol: 0.32, beisbol: 0.8 };
/** Lo que vale tu trabajo: crece muy deprisa cerca de la élite. */
export function sueldoPro(mundo: Mundo, club: Club, nivel: number): number {
  const pais = paisPorId(club.paisId), minimo = sueldoEn(pais, 17_800), liga = SUELDOS_LIGA[ligaDeClub(mundo, club.id)?.id ?? ''];
  // Las ligas de verdad pagan lo suyo: el mismo jugador no cobra igual en Riad que en Buenos Aires.
  if (liga) return Math.round(Math.max(minimo, liga.tipico * Math.exp((nivel - liga.nivel) / liga.salto + (club.rep - liga.nivel) / liga.club)) / 100) * 100;
  const local = nivel < 60 ? pais.sueldos / Math.max(0.4, 1) : 1;
  const base = 20_000 * Math.exp((nivel - 46) / 8.2) * (FACTOR[club.deporte] ?? 1) * limitar(local, 0.3, 1.4);
  return Math.round(Math.max(minimo, loQueLlega(pais, base)) / 100) * 100;
}
const puestoOficio = (nivel: number) => (nivel >= 86 ? 3 : nivel >= 64 ? 2 : nivel >= 50 ? 1 : 0);
const oficioDe = (id: DeporteId) => (id === 'futbol' ? 'futbolista' : 'deportista');
/** El empleo que tienes es el de tu carrera, y no otro. */
const esTuEmpleo = (mundo: Mundo) => { const e = mundo.datos.trabajo.empleo, at = datos(mundo); return !!e && !!at.deporte && e.oficio === oficioDe(at.deporte) && (at.equipo?.tipo === 'pro' ? e.empresa === clubPorId(mundo, at.equipo.clubId).nombre : !!at.individual && at.individual.circuito !== 'aficionado'); };

/** Ofertas para la próxima temporada. */
function buscarOfertas(ctx: Contexto, cuantas: number) {
  const { mundo, azar } = ctx, at = datos(mundo), edad = anioDe(mundo), nivel = enCompeticion(mundo), f = deportePorId(at.deporte!), pais = protagonista(mundo).paisId;
  if (sancionado(mundo) || edad < edadPro(mundo, at.deporte!) || edad > f.tope - 1 || at.retirado?.deporte === at.deporte || (!esProfesional(mundo) && nivel < nivelContrato(mundo))) return;
  const posibles = Object.values(mundo.datos.deportes.ligas).filter((l) => l.deporte === at.deporte && l.nivel < 3).flatMap((l) => l.equipos).filter((x) => x !== at.equipo?.clubId && !at.ofertas.some((o) => o.clubId === x)).map((x) => { const club = clubPorId(mundo, x), real = fuerzaDe(club) - nivel, dif = club.paisId === 'sa' && club.rep >= 72 && real < 0 ? real * 0.4 : real; return { club, peso: (edad < 18 && club.paisId !== pais) || dif > 8 || dif < -20 ? 0 : Math.exp(-Math.abs(dif + 1) / 3.5) * (club.paisId === pais ? 2.2 : nivel > 58 ? 0.8 : 0.12) }; }).filter((x) => x.peso > 0.004);
  for (let i = 0; i < cuantas && posibles.length; i++) {
    const x = azar.elegirPorPeso(posibles);
    posibles.splice(posibles.indexOf(x), 1);
    at.ofertas.push({ id: `f${mundo.anio}-${x.club.id}`, tipo: 'fichaje', clubId: x.club.id, hasta: mundo.anio + (edad > 31 ? azar.entero(1, 2) : azar.entero(2, 4)), sueldo: Math.round(Math.max(sueldoEn(paisPorId(x.club.paisId), 17_800), sueldoPro(mundo, x.club, nivel) * (0.92 + azar.decimal() * 0.25)) / 100) * 100 });
  }
}

/** Deja el equipo o el circuito sin tocar el empleo. */
function soltar(mundo: Mundo) {
  const at = datos(mundo);
  if (at.equipo?.tipo === 'pro' || at.equipo?.tipo === 'amateur') salirDe(mundo, at.equipo.clubId);
  if (at.individual?.circuito === 'mayor' && at.deporte) {
    if (deportePorId(at.deporte).formato === 'combate') {
      const id = `${at.deporte}-${at.peso}`;
      if (mundo.datos.deportes.divisiones[id]) { const d = tocarDivision(mundo, id); d.lista = d.lista.filter((x) => x.id !== TU); for (const [o, x] of Object.entries(d.campeones)) if (x === TU) d.campeones[o] = rankingDe(d)[0]!.id; }
    } else if (mundo.datos.deportes.circuitos[at.deporte]) { const c = tocarCircuito(mundo, at.deporte); c.lista = c.lista.filter((x) => x.id !== TU); }
  }
  // Lo que quedaba por jugar ya no se juega contigo.
  mundo.datos.deportes.tuyos.pendientes = [];
  Object.assign(at, { equipo: null, individual: null, temporada: null, encuentro: null, enMano: null });
}
const empezado = (mundo: Mundo) => ({ n: nombreCompleto(protagonista(mundo)), p: datos(mundo).posicion, v: enCompeticion(mundo), a: protagonista(mundo).nacimiento.anio, id: TU });

/** Firmas: entras en la plantilla y, si el club está en otra ciudad, te mudas en el momento. */
function firmar(ctx: Contexto, o: OfertaClub, pareja: ModoPareja) {
  const { mundo } = ctx, at = datos(mundo), club = clubPorId(mundo, o.clubId), yo = protagonista(mundo), antes = at.equipo, deporte = at.deporte!;
  at.enMano = null;
  if (o.tipo === 'renovacion' && antes) {
    Object.assign(antes, { hasta: o.hasta, sueldo: o.sueldo });
    at.ofertas = [];
    ctx.emitir('trabajo.ficha', { sueldo: o.sueldo });
    ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: 5 });
    return ctx.emitir('diario.anotar', { texto: `Has renovado con ${club.nombre} hasta ${o.hasta}: ${enMoneda(mundo, o.sueldo)} al año. Foto, apretón de manos y otra foto porque habías cerrado los ojos.`, importante: true });
  }
  const vuelve = o.tipo === 'cesion' && antes ? { clubId: antes.clubId, hasta: antes.hasta!, sueldo: antes.sueldo } : undefined;
  if (antes?.tipo === 'pro' || antes?.tipo === 'amateur') salirDe(mundo, antes.clubId);
  at.equipo = { clubId: club.id, tipo: 'pro', desde: mundo.anio, hasta: o.hasta, sueldo: o.sueldo, confianza: 52, ...(anioDe(mundo) < 18 && { menor: true as const }), ...(vuelve && { vuelve }) };
  at.ofertas = [];
  at.temporada = null;
  entrarEn(mundo, club.id, empezado(mundo));
  recalcular(mundo);
  const oficio = oficioDe(deporte), puesto = puestoOficio(at.nivel), lejos = !at.equipo.menor && !!club.ciudadId && club.ciudadId !== yo.ciudadId, primera = !at.historia.length;
  ctx.emitir('diario.anotar', { texto: `${vuelve ? `${clubPorId(mundo, vuelve.clubId).nombre} te cede a` : primera ? 'Has firmado tu primer contrato profesional con' : 'Has fichado por'} ${club.nombre}${vuelve ? ' durante un año' : ` hasta ${o.hasta}`}: ${enMoneda(mundo, o.sueldo)} al año.${primera ? ' En casa han enmarcado una copia.' : ''}`, importante: true });
  ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: vuelve ? 1 : primera ? 14 : 7 });
  ctx.emitir('reputacion.cambia', { puntos: primera ? 4 : 1 });
  if (lejos) ctx.emitir('residencia.fichar', { ciudadId: club.ciudadId!, pareja, oferta: { oficio, puesto, empresa: club.nombre, sueldo: o.sueldo } });
  else ctx.emitir('trabajo.entra', { entrada: { oficio, puesto, empresa: club.nombre, jornada: 'completa', sueldo: o.sueldo }, fijo: true, rendimiento: 55 });
}
/** Antes de irte a otra ciudad hay que hablarlo en casa. */
function decidirMudanza(ctx: Contexto, o: OfertaClub) {
  const { mundo } = ctx, at = datos(mundo), club = clubPorId(mundo, o.clubId), yo = protagonista(mundo), p = parejaActual(mundo, yo.id);
  if (!club.ciudadId || club.ciudadId === yo.ciudadId || !p || anioDe(mundo) < 18) return firmar(ctx, o, 'juntos');
  const plan = planMudanza(mundo, club.ciudadId, 'trabajo', true), otro = persona(mundo, plan.pareja!.id), ciudad = ciudadPorId(club.ciudadId).nombre, viven = otro.ciudadId === club.ciudadId;
  if (viven) return firmar(ctx, o, 'distancia');
  at.enMano = o;
  const quedan = plan.seQuedan.map((id) => persona(mundo, id).nombre).join(' y ');
  ctx.emitir('decision.plantear', {
    origen: 'deporte', sucesoId: 'mudanza', personaId: otro.id, espera: true,
    texto: `Fichar por ${club.nombre} significa irte a vivir a ${ciudad}. ${plan.pareja!.acepta ? `${otro.nombre} dice que se va contigo si tú se lo pides.` : `${otro.nombre} no quiere dejar su vida aquí.`}${quedan ? ` ${quedan} se quedaría${plan.seQuedan.length > 1 ? 'n' : ''} aquí con su otra familia.` : ''}`,
    opciones: [...(plan.pareja!.acepta ? [{ id: 'juntos', texto: `Iros a vivir a ${ciudad}` }] : []), { id: 'distancia', texto: 'Irte y seguir a distancia' }, { id: 'dejarlo', texto: 'Irte y dejar la relación' }, { id: 'no', texto: 'Rechazar la oferta' }],
  });
}

/** Al colgar las botas, por la razón que sea. */
function retirarse(ctx: Contexto, texto: string) {
  const { mundo } = ctx, at = datos(mundo), suyo = esTuEmpleo(mundo), deporte = at.deporte!;
  soltar(mundo);
  at.retirado = { anio: mundo.anio, deporte };
  at.ofertas = [];
  if (suyo) ctx.emitir('trabajo.deja', {});
  ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: -6 });
  ctx.emitir('diario.anotar', { texto: `${texto} ${at.historia.length} ${at.historia.length === 1 ? 'temporada' : 'temporadas'}, ${at.palmares.length ? `${at.palmares.length} ${at.palmares.length === 1 ? 'premio' : 'premios'} en la estantería` : 'ningún trofeo'} y un cajón lleno de ropa con tu nombre.`, importante: true });
}

function entrarEnMayor(ctx: Contexto) {
  const { mundo, azar } = ctx, at = datos(mundo), f = deportePorId(at.deporte!), yo = protagonista(mundo);
  const mio = { id: TU, n: nombreCompleto(yo), pais: yo.origen ?? yo.paisId, a: yo.nacimiento.anio, v: enCompeticion(mundo), pts: 0, tit: 0 };
  at.individual = { circuito: 'mayor', desde: mundo.anio };
  if (f.formato === 'combate') {
    const d = tocarDivision(mundo, `${at.deporte}-${at.peso}`), ultimo = rankingDe(d).filter((x) => !Object.values(d.campeones).includes(x.id)).at(-1)!;
    d.lista = [...d.lista.filter((x) => x !== ultimo), { ...mio, pts: ultimo.pts, g: at.record.g, d: at.record.d, e: at.record.e }];
  } else { const c = tocarCircuito(mundo, at.deporte!), ultimo = rankingDe(c).at(-1)!; c.lista = [...c.lista.filter((x) => x !== ultimo), { ...mio, ...(at.deporte === 'tenis' && { s: [dec(azar.normal(2.4)), dec(azar.normal(3)), dec(azar.normal(3))] as [number, number, number] }) }]; }
}
const sueldoIndividual = (mundo: Mundo) => Math.round(Math.max(sueldoEn(paisDe(mundo), 17_800), loQueLlega(paisDe(mundo), 15_000 * Math.exp((datos(mundo).nivel - 50) / 13))) / 100) * 100;
const CIRCUITO = (f: FichaDeporte) => `Circuito profesional de ${f.nombre.toLowerCase()}`;
const emplear = (ctx: Contexto) => { const { mundo } = ctx, at = datos(mundo); ctx.emitir('trabajo.entra', { entrada: { oficio: 'deportista', puesto: puestoOficio(at.nivel), empresa: CIRCUITO(deportePorId(at.deporte!)), jornada: 'completa', sueldo: sueldoIndividual(mundo) }, fijo: true, rendimiento: 55 }); };

/** Tus compañeros y tu entrenador son las mismas personas que conoces del trabajo. */
function vincular(ctx: Contexto) {
  const { mundo } = ctx, { equipo } = datos(mundo);
  if (equipo?.tipo !== 'pro' || !esTuEmpleo(mundo)) return;
  const c = tocarClub(mundo, equipo.clubId), jefe = conPapel(mundo, 'jefe')[0], equipoReal = conPapel(mundo, 'trabajo');
  if (jefe) c.dt = { ...c.dt, n: nombreCompleto(persona(mundo, jefe)), id: jefe, ...(c.dt.id !== jefe && { desde: mundo.anio }) };
  for (const j of c.plantilla) if (j.id && j.id !== TU && !equipoReal.includes(j.id)) delete j.id;
  for (const id of equipoReal) if (!c.plantilla.some((j) => j.id === id)) {
    const p = persona(mundo, id), j = c.plantilla.filter((x) => !x.id).sort((a, b) => Math.abs(a.a - p.nacimiento.anio) - Math.abs(b.a - p.nacimiento.anio))[0];
    if (j) Object.assign(j, { n: nombreCompleto(p), a: p.nacimiento.anio, id });
  }
}

// ───────── Encuentros ─────────
/** Un partido importante de este año, con lo que hiciste en él. */
export interface PartidoJugado { anio: number; tipo: Encuentro['tipo']; nombre: string; rival: string; rivalId: string; motivo: string; gana: boolean | null; marca: string; nota: number; goles: number; pases: number; grande: boolean; jornada?: number; frase: string; jugadas: JugadaHecha[] }
const pendiente = (mundo: Mundo) => mundo.datos.deportes.tuyos.pendientes[0];
export const encuentroPendiente = pendiente;
const NOMBRE_RACHA: Record<string, string> = { V: 'ganado', E: 'empatado', D: 'perdido' };
const contarRacha = (r: string) => { const n = (l: string) => [...r].filter((x) => x === l).length; return r.length < 3 ? '' : ['V', 'E', 'D'].map((l) => (n(l) ? `${n(l)} ${NOMBRE_RACHA[l]}${n(l) > 1 ? 's' : ''}` : '')).filter(Boolean).join(', '); };
function previa(mundo: Mundo, e: Encuentro): string {
  const lesion = lesionQueLimita(mundo), trozos: string[] = [];
  if (e.tipo === 'prueba') trozos.push(`${e.motivo}. ${e.puesto ? `Llegas en el puesto ${e.puesto} de la clasificación y` : ''} ${e.puesto ? 'quien' : 'Quien'} manda es ${e.rivalNombre}.`);
  else trozos.push(`${e.motivo}: ${e.tipo === 'liga' || e.tipo === 'final' ? `${e.casa ? 'recibes a' : 'juegas contra'} ${e.rivalNombre}` : `te enfrentas a ${e.rivalNombre}`}${e.puestoRival ? `, ${e.tipo === 'liga' ? `que va en el puesto ${e.puestoRival}` : `número ${e.puestoRival}`}` : ''}.`);
  if (e.tipo === 'liga') trozos.push(`Vosotros ${e.jornada === 1 ? 'empezáis la temporada' : `vais en el puesto ${e.puesto}`}${contarRacha(e.racha ?? '') ? ` (últimos partidos: ${contarRacha(e.racha!)})` : ''}.`);
  trozos.push(lesion ? 'No llegas en plena forma: arrastras una lesión.' : datos(mundo).fatiga > 55 ? 'Llegas con las piernas cargadas.' : '');
  return trozos.filter(Boolean).join(' ');
}
/** Con qué nivel sales y con qué se encuentra el rival. */
function plantear(ctx: Contexto) {
  const { mundo } = ctx, at = datos(mundo), e = pendiente(mundo);
  if (!e || !at.deporte) return;
  const equipo = e.tipo === 'liga' || e.tipo === 'final', d = mundo.datos.deportes, mio = equipo && at.equipo?.clubId ? d.clubes[at.equipo.clubId] : undefined, circuito = e.tipo === 'prueba' ? d.circuitos[e.comp] : undefined;
  const partido = prepararPartido(ctx, { deporte: at.deporte, nombre: e.nombre, rival: e.rivalNombre, tuyo: mio ? fuerzaDe(mio) : at.nivel - at.merma, suyo: equipo && d.clubes[e.rival] ? fuerzaDe(d.clubes[e.rival]!) : e.rivalNivel, suplente: equipo && (at.temporada?.minutos ?? 1) < 0.35, ...(e.tipo === 'torneo' && { sets: setsDe(e) }), ...(circuito && { campo: circuito.lista.filter((x) => x.id !== TU).map((x) => x.v) }) });
  at.encuentro = { fase: 'antes', partido };
  ctx.emitir('decision.plantear', { origen: 'deporte', sucesoId: 'antes', espera: true, texto: `${previa(mundo, e)} ${e.tipo === 'prueba' ? 'Quien manda' : 'El rival'} ${puntoDebil(partido)}. ¿Cómo sales?`, opciones: [...PLANES.map(({ id, texto, detalle }) => ({ id, texto, detalle })), SOLO] });
}
const preguntar = (ctx: Contexto, partido: Partido) => ctx.emitir('decision.plantear', { origen: 'deporte', sucesoId: `durante:${partido.paso}`, espera: true, texto: textoJugada(partido), opciones: preguntas(ctx.mundo, partido) });
function resolver(ctx: Contexto) {
  const { mundo, azar } = ctx, at = datos(mundo), e = pendiente(mundo)!, { partido } = at.encuentro!, yo = mundo.protagonistaId, jefe = conPapel(mundo, 'jefe')[0];
  at.encuentro = null;
  const r = jugarEncuentro(mundo, e, 0, resultadoDe(ctx, partido)), nota = notaDe(partido, r.gana), equipo = e.tipo === 'liga' || e.tipo === 'final';
  let como: string;
  if (equipo) {
    if (at.equipo) at.equipo.debut = true;
    const marca = e.comp.startsWith('fase-') ? `${r.gf}-${r.gc} en la serie` : `${r.gf}-${r.gc}${e.casa ? '' : ', fuera de casa'}`;
    como = `${r.gana === null ? 'Habéis empatado' : r.gana ? (e.tipo === 'final' ? `Sois campeones: ${e.nombre}. Habéis ganado` : 'Habéis ganado') : e.tipo === 'final' ? 'Habéis perdido la final' : 'Habéis perdido'} contra ${e.rivalNombre} (${marca}).`;
  } else if (e.tipo === 'torneo') como = `${r.gana ? (e.ronda === 2 ? `Has ganado ${/^(Wimbledon|Roland)/.test(e.nombre) ? '' : 'el '}${e.nombre.replace(/^Torneo/, 'torneo')}. Has vencido` : 'Has ganado') : 'Has perdido'} ${r.gana && e.ronda === 2 ? 'a' : 'contra'} ${e.rivalNombre} (${r.gf}-${r.gc} en sets).`;
  else if (e.tipo === 'prueba') como = `Has terminado en el puesto ${r.puesto} en ${e.nombre}.`;
  else como = r.gana === null ? `Combate nulo con ${e.rivalNombre}.` : `${r.gana ? `Has ganado a ${e.rivalNombre}` : `Has perdido contra ${e.rivalNombre}`} ${r.via === 'puntos' ? 'por decisión de los jueces' : 'antes del límite'}.${e.titulo ? (r.gana ? ' El cinturón es tuyo.' : ' El cinturón se queda con el rival.') : ''}`;
  const grande = e.tipo === 'final' || !!e.titulo || e.ronda === 2, animo = r.gana === null ? 0 : (r.gana ? 5 : -4) * (grande ? 1.8 : 1), grupo = equipo ? REACCIONES : REACCIONES.solo;
  const reaccion = r.gana === null ? azar.elegir(REACCIONES.igual) : azar.elegir(r.gana ? grupo.bien : grupo.mal);
  ctx.emitir('diario.anotar', { texto: `${partido.hechas.at(-1)!.dicho} ${como} ${reaccion}`, importante: true, ...(jefe && { personas: [jefe] }) });
  ctx.emitir('persona.efecto', { personaId: yo, felicidad: animo });
  if (r.gana !== null) {
    ctx.emitir('reputacion.cambia', { puntos: r.gana ? (grande ? 4 : 1) : grande ? 0 : -0.5 });
    if (r.gana) ctx.emitir('carrera.prestigio', { puntos: grande ? 5 : 1.5 });
    if (jefe) ctx.emitir('vinculo.cambia', { personaId: jefe, cercania: r.gana ? 3 : -1 });
    if (equipo) for (const id of conPapel(mundo, 'trabajo').slice(0, 3)) ctx.emitir('vinculo.cambia', { personaId: id, cercania: r.gana ? 3 : 1 });
    if (at.equipo) at.equipo.confianza = limitar(at.equipo.confianza + (nota >= 7 ? 5 : nota >= 6 ? 2 : -3) + (partido.plan === 'plan' ? 1 : 0));
  }
  at.fatiga = limitar(at.fatiga + 5);
  at.partidos = [...(at.partidos ?? []).filter((x) => x.anio === mundo.anio), { anio: mundo.anio, tipo: e.tipo, nombre: e.nombre, rival: e.rivalNombre, rivalId: e.rival, motivo: e.motivo, gana: r.gana, marca: r.puesto ? `${r.puesto}.º` : e.tipo === 'combate' ? (r.gana === null ? 'Nulo' : r.via === 'puntos' ? 'Por puntos' : 'Antes del límite') : `${r.gf}-${r.gc}`, nota, goles: partido.goles, pases: partido.pases, grande, jornada: e.jornada, frase: como, jugadas: partido.hechas }];
  if (pendiente(mundo)) plantear(ctx); else ctx.emitir('deportes.cierra', {});
}

// ───────── Fin de temporada ─────────
/** Premios en metálico según los puntos del ranking. */
const PREMIO: Partial<Record<DeporteId, number>> = { tenis: 1, golf: 0.9, automovilismo: 0.8, motociclismo: 0.35, ciclismo: 0.2, atletismo: 0.07, invierno: 0.07, natacion: 0.05 };
export const premioDe = (id: DeporteId, pts: number) => Math.round((120 * pts ** 1.25 * (PREMIO[id] ?? 0.1)) / 100) * 100;

const contar = (mundo: Mundo, titulo: string, texto: string, de: [string, string][], como: ComoAcaba = 'fin') => void (datos(mundo).fin = { anio: mundo.anio, titulo, texto, datos: de, como });

function cerrarTemporada(ctx: Contexto) {
  const { mundo, azar } = ctx, at = datos(mundo), yo = protagonista(mundo), d = mundo.datos.deportes, edad = anioDe(mundo);
  if (!at.deporte || (!at.equipo && !at.individual) || at.cerrada === mundo.anio || yo.fallecimiento) return;
  at.cerrada = mundo.anio;
  if (equipoEscolar(mundo)) return;
  const f = deportePorId(at.deporte), e = at.equipo, anotar = (texto: string, importante = false) => ctx.emitir('diario.anotar', { texto, importante });
  let rendido = 0;
  if (e && (e.tipo === 'pro' || e.tipo === 'amateur')) {
    const club = clubPorId(mundo, e.clubId), l = ligaDeClub(mundo, e.clubId);
    if (l?.tabla.some((x) => x.id === e.clubId) && at.temporada) {
      const puesto = puestoEn(l, e.clubId), { minutos } = at.temporada, jugados = l.tabla[puesto - 1]!.j, partidos = Math.round(jugados * Math.min(1, minutos + 0.08)), cifras = l.lideres.map((x) => x.find((y) => y.tu)?.valor ?? 0);
      if (l.campeon === e.clubId && !d.copas[`fase-${l.id}`]) at.titulos.push(l.nombre);
      at.historia.push({ anio: mundo.anio, deporte: f.id, club: club.nombre, clubId: club.id, liga: l.nombre, puesto, partidos, cifras, nivel: Math.round(at.nivel), titulos: [...at.titulos] });
      rendido = (enCompeticion(mundo) - fuerzaDe(club)) / 3 + (minutos - 0.45) * 14;
      const suyas = f.cifras!.map((c, i) => (cifras[i] ? `${String(cifras[i]).replace('.', ',')} ${c.nombre.toLowerCase()}${f.media ? ' por partido' : ''}` : '')).filter(Boolean).join(' y ');
      const cerca = (nivel: number) => (l.deporte === 'futbol' ? Object.values(d.ligas).find((x) => x.deporte === l.deporte && x.paisId === l.paisId && x.nivel === nivel && x.tabla.length) : undefined), arriba = l.nivel === 2 ? cerca(1) : undefined, abajo = l.nivel === 1 ? cerca(2) : undefined, cambian = arriba ? Math.min(zonas(arriba).descenso, zonas(l).asciende) : abajo ? Math.min(zonas(l).descenso, zonas(abajo).asciende) : 0;
      const como: ComoAcaba = l.campeon === e.clubId ? 'campeon' : arriba && puesto <= cambian ? 'ascenso' : abajo && cambian && puesto > l.tabla.length - cambian ? 'descenso' : puesto === 2 ? 'segundo' : 'fin';
      contar(mundo, { campeon: `Campeones de ${l.nombre}`, ascenso: `Subís a ${arriba?.nombre}`, descenso: `Bajáis a ${abajo?.nombre}`, segundo: 'Os quedáis a un paso', fin: `${club.nombre}: ${puesto}.º` }[como], { campeon: arriba ? `Y el año que viene jugáis en ${arriba.nombre}.` : 'Nadie ha sumado más que vosotros en todo el año.', ascenso: 'Invasión de campo, abrazos con desconocidos y la ciudad entera en la calle.', descenso: 'El vestuario se ha quedado en silencio. Toca decidir si te quedas a remontar.', segundo: `Segundos en ${l.nombre}. Dolerá unos días y luego dará orgullo.`, fin: puesto <= 3 ? 'Habéis estado arriba hasta el final.' : 'Se acabó la temporada.' }[como], [['Competición', l.nombre], ['Puesto', `${puesto}.º de ${l.tabla.length}`], ['Partidos que has jugado', `${partidos} de ${jugados}`], ...f.cifras!.map((c, i): [string, string] => [f.media ? `${c.nombre} por partido` : c.nombre, String(cifras[i] ?? 0).replace('.', ',')]), ['Tu nivel', String(Math.round(at.nivel))]], como);
      if (e.tipo === 'pro') anotar(`Fin de temporada en ${club.nombre}: ${puesto}.º en ${l.nombre}. Has jugado ${partidos} de ${jugados} partidos${suyas ? `, con ${suyas}` : ''}.`, l.campeon === e.clubId || at.titulos.length > 0);
      else anotar(`Tu equipo, ${club.nombre}, ha terminado ${puesto}.º en la liga regional. ${puesto <= 3 ? 'Lo habéis celebrado como si fuera la Champions.' : 'Lo mejor ha sido el bar de después.'}`);
      e.debut = true;
      e.confianza = limitar(e.confianza + (50 + rendido * 2 - e.confianza) * 0.4);
      if (e.tipo === 'pro') ctx.emitir('trabajo.rinde', { puntos: limitar(50 + rendido * 2.4 + at.titulos.length * 6, 8, 98) - (mundo.datos.trabajo.empleo?.rendimiento ?? 50) });
      if (e.tipo === 'pro' && at.titulos.length) ctx.emitir('dinero.mueve', { concepto: 'Primas por títulos', importe: Math.round(e.sueldo * 0.05 * at.titulos.length) });
    }
  } else if (e) anotar(e.tipo === 'cantera' ? `Has pasado otro año en la cantera de ${clubPorId(mundo, e.clubId).nombre}: entrenamientos, autobuses y deberes a medias.` : azar.elegir([`Otra temporada en tu equipo de ${f.nombre.toLowerCase()}. Tus padres ya se saben los campos de toda la provincia.`, `Este año tu equipo de ${f.nombre.toLowerCase()} ha ganado más de lo que ha perdido, según a quién preguntes.`]));
  else if (at.individual!.circuito === 'aficionado') {
    const puesto = Math.max(1, Math.round(24 * (1 - logistica((at.nivel * (edad < 18 ? 1.5 : 1) - 30) / 8)) + azar.normal(2)));
    if (f.formato === 'combate') at.record.antes += puesto <= 6 ? 3 : 1;
    contar(mundo, puesto === 1 ? 'Campeonato ganado' : puesto === 2 ? 'A un paso del título' : `Has quedado ${puesto}.º`, 'Se acabó la temporada.', [['Competición', `Campeonato de aficionados de ${f.nombre.toLowerCase()}`], ['Puesto', `${puesto}.º`], ['Tu nivel', String(Math.round(at.nivel))]], puesto === 1 ? 'campeon' : puesto === 2 ? 'segundo' : 'fin');
    anotar(puesto === 1 ? `Has ganado el campeonato de aficionados de ${f.nombre.toLowerCase()} de tu zona. La medalla pesa más de lo que parece.` : `Has quedado ${puesto}.º en el campeonato de aficionados de ${f.nombre.toLowerCase()}.`, puesto === 1);
    if (puesto === 1) at.palmares.push({ anio: mundo.anio, texto: 'Campeonato de aficionados' });
  } else if (f.formato === 'combate') {
    for (const c of at.combates) { if (c.gana === null) at.record.e += 1; else if (c.gana) at.record.g += 1; else at.record.d += 1; }
    const bolsa = at.combates.reduce((n, c) => n + c.bolsa, 0), ganados = at.combates.filter((c) => c.gana).length, puesto = tuPuesto(d.divisiones[`${f.id}-${at.peso}`]);
    if (bolsa) ctx.emitir('dinero.mueve', { concepto: 'Bolsas de combate', importe: Math.round(bolsa * 0.9) });
    // La UFC premia cada noche las mejores actuaciones.
    if (f.id === 'mma' && at.individual!.circuito === 'mayor') { if (ganados && azar.ocurre(0.1)) { at.titulos.push('Actuación de la noche de la UFC'); ctx.emitir('dinero.mueve', { concepto: 'Premio de la UFC', importe: 100_000 }); } }
    contar(mundo, `${ganados} de ${at.combates.length} combates ganados`, 'Se acabó el año en el ring.', [...(puesto ? [['Ranking', `${puesto}.º`] as [string, string]] : []), ['Récord', `${at.record.g} victorias, ${at.record.d} derrotas y ${at.record.e} nulos`], ['Bolsas', enMoneda(mundo, Math.round(bolsa * 0.9))]]);
    anotar(`Has cerrado el año con ${ganados} de ${at.combates.length} combates ganados${puesto ? ` y en el puesto ${puesto} del ranking` : ''}. Tu récord es de ${at.record.g} victorias, ${at.record.d} derrotas y ${at.record.e} nulos.`);
    at.historia.push({ anio: mundo.anio, deporte: f.id, club: f.id === 'mma' && at.individual!.circuito === 'mayor' ? 'UFC' : 'Boxeo profesional', liga: `Peso ${at.peso.toLowerCase()}`, puesto, partidos: at.combates.length, cifras: [ganados], nivel: Math.round(at.nivel), titulos: [...at.titulos] });
    if (f.id === 'mma' && at.individual!.circuito !== 'mayor') at.historia.at(-1)!.club = 'Veladas nacionales';
    rendido = (ganados / Math.max(1, at.combates.length) - 0.5) * 16;
  } else {
    const c = d.circuitos[f.id]!, mio = c.lista.find((x) => x.id === TU)!, puesto = tuPuesto(c), premio = premioDe(f.id, mio.pts);
    if (premio) ctx.emitir('dinero.mueve', { concepto: 'Premios deportivos', importe: premio });
    contar(mundo, `Número ${puesto} del mundo`, 'Se acabó la temporada.', [['Competición', `Circuito profesional de ${f.nombre.toLowerCase()}`], ['Puntos', mio.pts.toLocaleString('es-ES')], ['Premios', enMoneda(mundo, premio)], ['Tu nivel', String(Math.round(at.nivel))]], puesto === 1 ? 'campeon' : puesto === 2 ? 'segundo' : 'fin');
    anotar(`Terminas el año en el puesto ${puesto} del mundo, con ${mio.pts.toLocaleString('es-ES')} puntos y ${enMoneda(mundo, premio)} en premios.`, puesto <= 10);
    at.historia.push({ anio: mundo.anio, deporte: f.id, club: 'Circuito profesional', liga: f.nombre, puesto, partidos: at.rondas.length, cifras: [mio.pts], nivel: Math.round(at.nivel), titulos: [...at.titulos] });
    rendido = (c.lista.length / 2 - puesto) / 8;
  }
  at.historia = at.historia.slice(-30);
  const pro = esProfesional(mundo);
  if (pro) for (const p of d.premios) if (p.tu && p.anio === mundo.anio) at.titulos.push(p.nombre);
  for (const texto of at.titulos) at.palmares.push({ anio: mundo.anio, texto });
  if (at.titulos.length) {
    ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: Math.min(16, 5 * at.titulos.length) });
    ctx.emitir('carrera.prestigio', { puntos: Math.min(20, 6 * at.titulos.length) });
    ctx.emitir('reputacion.cambia', { puntos: Math.min(9, 3 * at.titulos.length) });
    anotar(`Para la vitrina: ${at.titulos.join(', ')}.`, true);
  }
  if (!pro) { if (e?.tipo === 'amateur' && azar.ocurre(0.3)) { const x = presentar(ctx, 24, false, yo.sexo); anotar(`En el equipo has hecho buenas migas con ${x.nombre}.`); } }
  if (pro && f.formato !== 'equipo') ctx.emitir('trabajo.rinde', { puntos: limitar(52 + rendido * 2, 8, 98) - (mundo.datos.trabajo.empleo?.rendimiento ?? 50) });

  // El cuerpo pasa factura: más cuanto más cansado, más mayor y más castigado.
  const reciente = mundo.datos.atencion.lesiones.some((x) => mundo.anio - x.anio <= 2);
  if (!lesionQueLimita(mundo) && azar.ocurre(0.075 * f.riesgo * (pro ? 1 : 0.5) * (1 + at.fatiga / 90) * (edad >= 31 ? 1.35 : 1) * (reciente ? 1.5 : 1))) ctx.emitir('salud.accidente', { lugar: 'deporte' });
  if (pro) porDelante(ctx, rendido);
  else if (edad >= edadPro(mundo, f.id) && f.formato === 'equipo' && enCompeticion(mundo) >= 42 && azar.ocurre(0.35)) { at.ofertas = []; buscarOfertas(ctx, 1); if (at.ofertas.length) anotar(`Un ojeador te ha visto jugar. ${clubPorId(mundo, at.ofertas[0]!.clubId).nombre} te ofrece un contrato.`, true); }
}

/** Lo que viene después: renovaciones, ofertas, cambios de entrenador y la edad. */
function porDelante(ctx: Contexto, rendido: number) {
  const { mundo, azar } = ctx, at = datos(mundo), f = deportePorId(at.deporte!), e = at.equipo, edad = anioDe(mundo), nivel = enCompeticion(mundo);
  at.ofertas = [];
  if (e) {
    const club = clubPorId(mundo, e.clubId), fuerza = fuerzaDe(club), ultimo = e.hasta! <= mundo.anio && !e.vuelve;
    if (mundo.datos.deportes.tuyos.dt) { ctx.emitir('trabajo.relevo', {}); ctx.emitir('diario.anotar', { texto: `${club.nombre} ha cambiado de entrenador. Se va ${mundo.datos.deportes.tuyos.dt}, y contigo se empieza de cero.`, importante: false }); e.confianza = 48; }
    if (ultimo && nivel >= fuerza - 9 - (edad > 33 ? -5 : 0) && e.confianza > 22) at.ofertas.push({ id: `r${mundo.anio}`, tipo: 'renovacion', clubId: club.id, hasta: mundo.anio + (edad > 32 ? 1 : azar.entero(2, 4)), sueldo: Math.round(Math.max(e.sueldo * 0.75, sueldoPro(mundo, club, nivel)) / 100) * 100 });
    const p = ultimo ? 0.85 : limitar(0.12 + rendido * 0.03 + (nivel - fuerza) * 0.02, 0.02, 0.6);
    if (azar.ocurre(p * (edad > 33 ? 0.6 : 1))) buscarOfertas(ctx, ultimo ? azar.entero(1, 3) : azar.ocurre(0.3) ? 2 : 1);
    if (!ultimo && !e.vuelve && edad <= 24 && (at.temporada?.minutos ?? 1) < 0.35) {
      const liga = Object.values(mundo.datos.deportes.ligas).filter((l) => l.deporte === f.id && l.nivel < 3).flatMap((l) => l.equipos).filter((x) => x !== e.clubId && Math.abs(fuerzaDe(clubPorId(mundo, x)) - nivel + 2) < 5);
      if (liga.length) { const x = azar.elegir(liga); at.ofertas.push({ id: `c${mundo.anio}`, tipo: 'cesion', clubId: x, hasta: mundo.anio + 1, sueldo: e.sueldo }); }
    }
    const fuera = at.ofertas.filter((o) => o.tipo === 'fichaje');
    if (fuera.length) ctx.emitir('diario.anotar', { texto: `${fuera.map((o) => clubPorId(mundo, o.clubId).nombre).join(' y ')} ${fuera.length > 1 ? 'preguntan' : 'pregunta'} por ti. Tienes las ofertas en el apartado de deporte.`, importante: true });
    const renueva = at.ofertas.find((o) => o.tipo === 'renovacion');
    if (ultimo) ctx.emitir('decision.plantear', { origen: 'deporte', sucesoId: 'contrato', espera: true, texto: renueva ? `Tu contrato con ${club.nombre} termina este año. Te ofrecen seguir hasta ${renueva.hasta} por ${enMoneda(mundo, renueva.sueldo)} al año.` : `Tu contrato con ${club.nombre} termina este año y no van a renovarte.`, opciones: [...(renueva ? [{ id: 'renovar', texto: 'Renovar' }] : []), { id: 'esperar', texto: at.ofertas.length > (renueva ? 1 : 0) ? 'Mirar antes las otras ofertas' : renueva ? 'Pensártelo durante el año' : 'Buscar otro equipo' }, ...(edad >= f.tope - 10 ? [{ id: 'retirada', texto: 'Retirarte' }] : [])] });
  } else if (at.individual!.circuito === 'local') {
    // Al ranking grande se entra con resultados, no con ganas.
    const { g, d } = at.record;
    if (at.deporte === 'boxeo' && nivel >= 60 && g >= 6 && g >= d * 2) { entrarEnMayor(ctx); ctx.emitir('diario.anotar', { texto: `Tus resultados te han metido en el ranking mundial del peso ${at.peso.toLowerCase()}. En la última línea, pero con tu nombre bien escrito.`, importante: true }); }
    if (at.deporte === 'mma' && nivel >= 65 && g >= 6 && g >= d * 2.5) { at.ofertas.push({ id: `u${mundo.anio}`, tipo: 'ufc', clubId: '', hasta: mundo.anio + 3, sueldo: Math.round(sueldoIndividual(mundo) * 1.3 / 100) * 100 }); ctx.emitir('diario.anotar', { texto: 'La UFC te ofrece un contrato. Has leído el correo cuatro veces antes de contestar.', importante: true }); }
  }
  // Nadie compite para siempre.
  if (edad >= f.tope || (edad >= f.tope - 9 && azar.ocurre(0.1 + (edad - f.tope + 9) * 0.05)) || (!e && nivel < nivelPara(f.id) - 8 && edad > 24)) {
    if (edad >= f.tope) return retirarse(ctx, `A los ${edad} años has decidido parar antes de que decida el cuerpo.`);
    ctx.emitir('decision.plantear', { origen: 'deporte', sucesoId: 'retirada', espera: true, texto: edad > f.tope - 10 ? 'Te levantas cada mañana en dos fases. Tu entrenador te ha preguntado, con mucho cuidado, si has pensado en el futuro.' : 'Los resultados no llegan y los patrocinadores han dejado de contestar. Hay que decidir si merece la pena seguir.', opciones: [{ id: 'seguir', texto: 'Seguir un año más' }, { id: 'retirada', texto: 'Retirarte' }] });
  }
}

/** Quien ya vivía del deporte sin carrera detallada (una partida antigua o quien hereda) la empieza en un club de su nivel. */
function adoptarCarrera(ctx: Contexto) {
  const { mundo } = ctx, at = datos(mundo), e = mundo.datos.trabajo.empleo;
  if (!e || sancionado(mundo) || esProfesional(mundo) || (e.oficio !== 'futbolista' && e.oficio !== 'deportista') || at.retirado) return;
  const deporte: DeporteId = e.oficio === 'futbolista' ? 'futbol' : 'atletismo', nivel = [48, 58, 74, 87][e.puesto]!, f = deportePorId(deporte);
  if (at.equipo) soltar(mundo);
  Object.assign(at, { deporte, desde: e.desde, posicion: f.posiciones ? 2 : 0 });
  prepararTecnica(mundo, deporte);
  const pide = (nivel + 45) / 1.5;
  const perfil = perfilDe(mundo, deporte), c = caracterDe(mundo, mundo.protagonistaId);
  for (const [h] of f.tecnica) at.tecnica[deporte]![h] = Math.round(limitar(pide + perfil[h]!));
  for (const [x] of FISICO) at.fisico[x] = Math.round(limitar(pide + perfilFisico(c, x) * 0.7));
  recalcular(mundo);
  asegurarLigas(mundo, deporte, protagonista(mundo).paisId);
  if (f.formato === 'equipo') {
    const { ciudadId, paisId } = protagonista(mundo), todos = Object.values(mundo.datos.deportes.ligas).filter((l) => l.deporte === deporte && l.nivel < 3 && l.paisId === paisId).flatMap((l) => l.equipos).map((x) => clubPorId(mundo, x)).sort((a, b) => Math.abs(fuerzaDe(a) - nivel) - Math.abs(fuerzaDe(b) - nivel) + (a.ciudadId === ciudadId ? -9 : 0) - (b.ciudadId === ciudadId ? -9 : 0)), club = todos[0]!;
    at.equipo = { clubId: club.id, tipo: 'pro', desde: e.desde, hasta: mundo.anio + 1, sueldo: e.sueldo, confianza: 55, debut: true };
    entrarEn(mundo, club.id, empezado(mundo));
    ctx.emitir('trabajo.sede', { empresa: club.nombre });
  } else { entrarEnMayor(ctx); ctx.emitir('trabajo.sede', { empresa: CIRCUITO(f) }); at.debut = true; }
}

export const atleta: Sistema = {
  id: 'atleta',
  propio: true,

  iniciar: ({ mundo }) => void (mundo.datos.atleta = sinDeporte()),

  anual(ctx) {
    const { mundo, azar } = ctx, at = datos(mundo), yo = protagonista(mundo), edad = anioDe(mundo);
    if (yo.fallecimiento) return;
    if (at.equipo || at.individual) cerrarAnio(mundo);
    if (equipoEscolar(mundo)) { cursoEscolar(ctx); revisarEscolar(ctx); }
    if (esProfesional(mundo) && !esTuEmpleo(mundo)) soltar(mundo);
    adoptarCarrera(ctx);
    separarHabilidades(mundo);
    // Quien entrena a otros sube o baja por resultados, como en el campo.
    const empleo = mundo.datos.trabajo.empleo;
    if (empleo?.oficio === 'entrenadorDeportivo') {
      if (empleo.puesto < 2 && mundo.anio - empleo.puestoDesde >= 3 && empleo.rendimiento >= 66 && azar.ocurre(0.16 + at.mejor / 900)) ctx.emitir('trabajo.sube', {});
      else if (empleo.rendimiento < 38 && azar.ocurre(0.35)) ctx.emitir('trabajo.deja', { despido: `${empleo.empresa} ha decidido cambiar de entrenador después de una mala racha, y el entrenador eras tú.` });
    }
    // Sin deporte propio, la forma física se va perdiendo si no la mantiene una afición.
    if (!at.deporte) { for (const x of Object.keys(at.fisico)) at.fisico[x] = dec(Math.max(5, at.fisico[x]! - 0.9 - Math.max(0, edad - 45) * 0.05)); return; }
    const f = deportePorId(at.deporte), e = at.equipo, activo = at.entrenos > 0 || !!e || !!at.individual, t = (at.tecnica[at.deporte] ??= {});
    at.seguidos = activo ? at.seguidos + 1 : 0;
    const lesion = lesionQueLimita(mundo);
    at.merma = lesion ? dec(Math.min(14, lesion.falta / 7)) : 0;
    at.fatiga = Math.round(limitar(at.fatiga * 0.3 + (esProfesional(mundo) ? 16 : e || at.individual ? 8 : 0)));
    if (activo) {
      // Ir a los entrenamientos del equipo no basta: sin trabajo por tu cuenta se aprovecha la mitad.
      const tuyo = 0.5 + 0.0834 * Math.min(6, at.entrenos), escolar = equipoEscolar(mundo), parte = esProfesional(mundo) ? 1.6 : escolar ? RINDE_ESCOLAR[escolar.etapa](tuCentro(mundo)?.exige ?? 0) * tuyo : e?.tipo === 'cantera' ? 1.3 * tuyo : e ? 0.6 * tuyo : at.individual ? 0.6 : 0;
      if (parte) { practicarTecnica(mundo, at.deporte, parte); practicarFisico(mundo, parte * 0.9); }
    } else { for (const h of Object.keys(t)) t[h] = dec(Math.max(5, t[h]! - 0.7)); for (const x of Object.keys(at.fisico)) at.fisico[x] = dec(Math.max(5, at.fisico[x]! - 1.3)); }
    const baja = Math.max(0, edad - (f.tope - 11));
    if (baja) { for (const x of Object.keys(at.fisico)) at.fisico[x] = dec(Math.max(5, at.fisico[x]! - 0.5 - baja * 0.32)); for (const h of Object.keys(t)) t[h] = dec(Math.max(5, t[h]! - 0.12 * Math.min(6, baja))); }
    at.entrenos = 0;
    recalcular(mundo);
    Object.assign(at, { titulos: [], combates: [], rondas: [], cuadros: {}, temporada: null, encuentro: null });
    if (e || at.individual) asegurarLigas(mundo, at.deporte, yo.paisId);
    if (e && !(e.tipo === 'base') && !hayClub(mundo, e.clubId)) at.equipo = null;
    if (at.equipo) seguirEnEquipo(ctx, at.equipo);
    if (at.individual && f.formato !== 'equipo' && at.individual.circuito === 'aficionado' && edad > f.tope + 6) { at.individual = null; ctx.emitir('diario.anotar', { texto: `Has dejado de competir. Sigues con ${f.nombre.toLowerCase()} por gusto, que es como empezó todo.` }); }
    if (at.individual?.circuito === 'mayor') {
      const v = enCompeticion(mundo), pon = (lista: { id: string; v: number }[]) => { const x = lista.find((y) => y.id === TU); if (x) x.v = v; };
      if (f.formato === 'combate') pon(tocarDivision(mundo, `${f.id}-${at.peso}`).lista); else pon(tocarCircuito(mundo, f.id).lista);
    }
    const suyo = at.equipo as Equipo | null;
    if (suyo && (suyo.tipo === 'pro' || suyo.tipo === 'amateur')) {
      vincular(ctx);
      const c = tocarClub(mundo, suyo.clubId), j = c.plantilla.find((x) => x.id === TU);
      if (j) Object.assign(j, { v: enCompeticion(mundo), p: at.posicion }); else entrarEn(mundo, suyo.clubId, empezado(mundo));
      const jefe = suyo.tipo === 'pro' && conPapel(mundo, 'jefe')[0], trato = jefe ? (vinculoCon(mundo, jefe)!.cercania - 40) / 25 : 0;
      at.temporada = { minutos: Math.round(minutosDe(clubPorId(mundo, suyo.clubId), (suyo.confianza - 50) / 9 + trato) * (lesion ? limitar(1 - lesion.falta / 130, 0.2, 1) : 1) * 100) / 100 };
    }
    if (esProfesional(mundo)) ctx.emitir('trabajo.ficha', { puesto: puestoOficio(at.nivel), ...(at.individual && { sueldo: sueldoIndividual(mundo) }) });
  },

  continua({ mundo }) { mundo.datos.atleta = sinDeporte(); },

  escucha: {
    'atleta.elegir'(ctx, { deporte, posicion, peso }) {
      const motivo = motivoNoElegir(ctx.mundo, deporte);
      if (motivo) throw new Error(motivo);
      const { mundo, azar } = ctx, at = datos(mundo), f = deportePorId(deporte), nombre = f.nombre.toLowerCase();
      if (!azar.ocurre(posibilidadEmpezar(mundo, deporte))) {
        at.acceso = { anio: mundo.anio, deporte, sale: 'no' };
        at.negado = { ...at.negado, [deporte]: mundo.anio };
        ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: -4 });
        return ctx.emitir('diario.anotar', { texto: `${NO_ENTRAS(f)} ${azar.elegir(['Te han dicho que todavía no das el nivel.', 'Te han dado las gracias por venir. Nadie te ha pedido el teléfono.', 'A mitad de la prueba ya te faltaba el aire.'])}`, importante: true });
      }
      const pedida = f.posiciones ? limitar(Math.round(posicion ?? 0), 0, f.posiciones.length - 1) : undefined, dada = pedida === undefined || at.tecnica[deporte] ? pedida : puestoQueTeDan(ctx, deporte, pedida);
      cambiarDeporte(ctx, deporte, dada, peso);
      at.acceso = { anio: mundo.anio, deporte, sale: dada === pedida ? 'si' : 'otra', ...(pedida !== undefined && { pedida }) };
      if (dada !== pedida) ctx.emitir('diario.anotar', { texto: `Te han aceptado en ${nombre}, pero no donde querías: pediste ${puestoEnTexto(mundo, deporte, pedida!)} y te ven mejor de ${puestoEnTexto(mundo, deporte, dada!)}.`, importante: true });
      // Si ya tienes edad de competir, entras directamente.
      if (!motivoNoUnirse(mundo)) unirse(ctx);
    },

    'atleta.entrenar'(ctx, { tipo, foco }) {
      const { mundo, azar } = ctx, at = datos(mundo);
      if (!at.deporte) throw new Error('Elige antes un deporte');
      const f = deportePorId(at.deporte), lista = tipo === 'fisico' ? FISICO : f.tecnica, elegido = lista.find(([id]) => id === foco) ?? lista[0]!, r = reqEntrenar(tipo, elegido[0]), motivo = motivoNoEntrenar(mundo, tipo, elegido[0]);
      if (motivo) throw new Error(motivo);
      const rinde = hacer(ctx, r), antes = at.nivel;
      if (tipo === 'fisico') at.fisico[elegido[0]] = subir(at.fisico[elegido[0]] ?? 0, techoFisico(mundo, elegido[0]), aprendizaje(mundo, `fisico:${elegido[0]}`, 1.9 * rinde));
      else practicarTecnica(mundo, f.id, 1.7 * rinde, { [elegido[0]]: 1 });
      at.entrenos += 1;
      at.fatiga = limitar(at.fatiga + (tipo === 'fisico' ? 3 : 2));
      recalcular(mundo);
      ctx.emitir('persona.aprende', { personaId: mundo.protagonistaId, atributos: { fisico: (tipo === 'fisico' ? 0.35 : 0.12) * rinde, disciplina: 0.3 * rinde }, habilidad: ['deporte', 0.35 * rinde]});
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 0.3 * rinde, salud: tipo === 'fisico' ? 0.35 * rinde : 0.1 * rinde });
      if (azar.ocurre(0.008 * f.riesgo * (1 + at.fatiga / 60))) ctx.emitir('salud.accidente', { lugar: 'deporte' });
      ctx.emitir('diario.anotar', { texto: `Has entrenado ${elegido[1].toLowerCase()}. ${at.nivel - antes >= 0.6 ? 'Se nota desde el primer día.' : at.nivel > antes ? 'Mejoras poco a poco.' : at.fatiga > 60 ? 'El cuerpo te pide descanso.' : 'Cuesta avanzar más.'}`, menor: true });
      ctx.emitir('actividad.hecha', { clave: `atleta:${tipo}`, momentos: ['deporte'] });
    },

    /** La afición de siempre también enseña, sobre todo al combinar artes marciales. */
    'actividad.hecha'({ mundo }, { clave }) {
      const at = datos(mundo), id = clave.startsWith('aficion:') ? clave.slice(8) : null;
      if (id && TRABAJA[id]) { prepararCuerpo(mundo); practicarFisico(mundo, 0.6 * REPETIDO[Math.min(vecesHecho(mundo, clave), REPETIDO.length) - 1]!, TRABAJA[id]); }
      if (!id) return;
      // La afición sube el mismo nivel que el deporte, pero más despacio y sin llegar tan lejos como entrenando.
      const parte = 0.35 * REPETIDO[Math.min(vecesHecho(mundo, clave), REPETIDO.length) - 1]!;
      for (const x of Object.keys(at.tecnica) as DeporteId[]) if (deportePorId(x).aficiones.includes(id) && (x === 'mma' || nivelEn(mundo, x) < TOPE_JUGANDO)) practicarTecnica(mundo, x, parte, x === 'mma' ? DE_ARTES[id] : undefined);
      if (!at.deporte || !deportePorId(at.deporte).aficiones.includes(id)) return;
      at.entrenos += 1;
      recalcular(mundo);
    },

    'atleta.unirse': (ctx) => unirse(ctx),

    'atleta.escolar'(ctx, { deporte, posicion }) {
      const { mundo, azar } = ctx, at = datos(mundo), motivo = motivoNoEscolar(mundo, deporte), f = deportePorId(deporte), t = tuCentro(mundo)!, yo = protagonista(mundo), nombre = f.nombre.toLowerCase();
      if (motivo) throw new Error(motivo);
      const entra = azar.ocurre(posibilidadEscolar(mundo, deporte));
      hacer(ctx, ESCOLAR);
      if (!entra) {
        ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: -3 });
        return ctx.emitir('diario.anotar', { texto: `Te has presentado al equipo de ${nombre} de tu centro. ${azar.elegir(['Han colgado la lista en el pasillo y no estabas. Te han dicho que sigas practicando y vuelvas.', 'Había muchas más personas que plazas. Otra vez será.', 'Lo has dado todo, pero este año no ha podido ser.'])}` });
      }
      if (at.deporte !== deporte) {
        const pedida = f.posiciones ? limitar(posicion ?? azar.entero(0, f.posiciones.length - 1), 0, f.posiciones.length - 1) : undefined, dada = pedida === undefined || at.tecnica[deporte] ? pedida : puestoQueTeDan(ctx, deporte, pedida);
        cambiarDeporte(ctx, deporte, dada);
        if (posicion !== undefined && dada !== undefined && dada !== pedida) ctx.emitir('diario.anotar', { texto: `En el equipo de ${nombre} pediste ${puestoEnTexto(mundo, deporte, pedida!)} y te han puesto de ${puestoEnTexto(mundo, deporte, dada)}.` });
      }
      if (at.acceso?.anio === mundo.anio && at.acceso.deporte !== deporte) delete at.acceso;
      soltar(mundo);
      const escolar: Escolar = { centro: t.nombre, etapa: t.etapa };
      if (f.formato === 'equipo') at.equipo = { clubId: '', tipo: 'base', desde: mundo.anio, hasta: null, sueldo: 0, confianza: 50, escolar };
      else at.individual = { circuito: 'aficionado', desde: mundo.anio, escolar };
      ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: 5 });
      for (const id of conPapel(mundo, 'clase').filter((x) => f.formato !== 'equipo' || persona(mundo, x).sexo === yo.sexo).slice(0, 3)) ctx.emitir('vinculo.cambia', { personaId: id, cercania: 2 });
      ctx.emitir('diario.anotar', { texto: `Has entrado en el equipo de ${nombre} de tu centro, ${t.nombre}. La camiseta te está grande, pero lleva tu número.${becaDeportiva(mundo) ? ' Y te pagan la matrícula mientras juegues.' : ''}`, importante: true });
    },
    'estudios.centro': (ctx) => revisarEscolar(ctx),
    'estudios.matricular': (ctx) => revisarEscolar(ctx),
    'estudios.abandonar': (ctx) => revisarEscolar(ctx),
    'estudios.deja': (ctx) => revisarEscolar(ctx),
    'estudios.expulsa': (ctx) => revisarEscolar(ctx),

    'atleta.probar'(ctx, { clubId }) {
      const { mundo, azar } = ctx, at = datos(mundo), deCasa = at.equipo?.tipo === 'cantera' ? clubPorId(mundo, at.equipo.clubId).nombre : null, x = pruebasPosibles(mundo).find((y) => y.club.id === clubId), motivo = motivoNoProbar(mundo) ?? (x ? null : 'Ese club no te haría una prueba');
      if (motivo || !x) throw new Error(motivo ?? '');
      hacer(ctx, PRUEBA);
      if (!azar.ocurre(conSuerte(mundo, x.posibilidad))) {
        ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: -3 });
        return ctx.emitir('diario.anotar', { texto: `Has hecho una prueba con ${x.club.nombre}. ${azar.elegir(['Te han dado las gracias y una botella de agua.', 'Había cuarenta como tú y han cogido a dos.', 'Han dicho que vuelvas el año que viene, que es una forma amable de decirlo.'])}${deCasa ? ` Sigues en la cantera de ${deCasa}.` : ''}` });
      }
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 9 });
      if (x.tipo === 'cantera') {
        if (at.equipo) soltar(mundo);
        at.equipo = { clubId, tipo: 'cantera', desde: mundo.anio, hasta: null, sueldo: 0, confianza: 50 };
        return ctx.emitir('diario.anotar', { texto: `Has pasado la prueba: ${deCasa ? `dejas la cantera de ${deCasa} y te vas a la de ${x.club.nombre}` : `entras en la cantera de ${x.club.nombre}`}. Nadie te promete nada, y te lo han repetido tres veces.`, importante: true });
      }
      const nivel = enCompeticion(mundo), o: OfertaClub = { id: `p${mundo.anio}-${clubId}`, tipo: 'fichaje', clubId, hasta: mundo.anio + azar.entero(1, 2), sueldo: Math.round(Math.max(sueldoEn(paisPorId(x.club.paisId), 17_800), sueldoPro(mundo, x.club, Math.min(nivel, fuerzaDe(x.club) - 6)) * 0.9) / 100) * 100 };
      at.ofertas.push(o);
      ctx.emitir('diario.anotar', { texto: `Has convencido en la prueba con ${x.club.nombre}: te ofrecen un contrato hasta ${o.hasta}. Tienes que contestar.`, importante: true });
    },

    'atleta.oferta'(ctx, { id, que }) {
      const { mundo, azar } = ctx, at = datos(mundo), o = at.ofertas.find((x) => x.id === id), motivo = o ? motivoNoOferta(mundo, o, que) : 'Esa oferta ya no existe';
      if (motivo || !o) throw new Error(motivo ?? '');
      const quien = o.tipo === 'ufc' ? 'la UFC' : clubPorId(mundo, o.clubId).nombre;
      if (que === 'rechazar') { at.ofertas = at.ofertas.filter((x) => x !== o); return ctx.emitir('diario.anotar', { texto: `Has dicho que no a ${quien}.`, menor: true }); }
      if (que === 'negociar') {
        o.negociada = true;
        const c = caracterDe(mundo, mundo.protagonistaId);
        if (azar.ocurre(conSuerte(mundo, limitar(0.42 + (c.atributos.carisma - 50) / 160 + (at.equipo ? (enCompeticion(mundo) - 55) / 200 : 0), 0.1, 0.85)))) { o.sueldo = Math.round((o.sueldo * (1.06 + azar.decimal() * 0.14)) / 100) * 100; return ctx.emitir('diario.anotar', { texto: `Has negociado con ${quien} y suben la oferta a ${enMoneda(mundo, o.sueldo)}.` }); }
        if (azar.ocurre(0.18)) { at.ofertas = at.ofertas.filter((x) => x !== o); return ctx.emitir('diario.anotar', { texto: `Has pedido más y ${quien} ha retirado la oferta. Por lo visto tenían un plan B y no eras tú.`, importante: true }); }
        return ctx.emitir('diario.anotar', { texto: `Has pedido más y ${quien} no se ha movido. La oferta sigue en pie.` });
      }
      if (o.tipo === 'ufc') {
        at.ofertas = [];
        entrarEnMayor(ctx);
        ctx.emitir('trabajo.ficha', { sueldo: o.sueldo });
        ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 14 });
        ctx.emitir('reputacion.cambia', { puntos: 5 });
        return ctx.emitir('diario.anotar', { texto: `Has firmado con la UFC, en el peso ${at.peso.toLowerCase()}. Empiezas desde abajo del ranking y todos los de arriba tienen más seguidores que tú.`, importante: true });
      }
      if (o.tipo === 'renovacion') return firmar(ctx, o, 'juntos');
      decidirMudanza(ctx, o);
    },

    'atleta.profesional'(ctx) {
      const { mundo } = ctx, at = datos(mundo), motivo = motivoNoProfesional(mundo), f = deportePorId(at.deporte!);
      if (motivo) throw new Error(motivo);
      if (f.formato === 'combate') { at.individual = { circuito: 'local', desde: mundo.anio }; at.record = { ...at.record, g: 0, d: 0, e: 0 }; } else entrarEnMayor(ctx);
      emplear(ctx);
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 12 });
      ctx.emitir('diario.anotar', { texto: `Te has hecho profesional: ${f.nombre.toLowerCase()}${at.peso ? `, peso ${at.peso.toLowerCase()}` : ''}. Tienes entrenador, preparador físico, representante y bastante vértigo.`, importante: true });
    },

    'atleta.trato'(ctx, { id }) {
      const { mundo, azar } = ctx, at = datos(mundo), motivo = motivoNoTrato(mundo, id), jefe = conPapel(mundo, 'jefe')[0], equipo = conPapel(mundo, 'trabajo');
      if (motivo) throw new Error(motivo);
      const rinde = hacer(ctx, reqTrato(id)), nota = (texto: string, personas?: string[], importante = false) => ctx.emitir('diario.anotar', { texto, importante, ...(personas?.length && { personas, tipo: 'amistad' as const }) }), cerca = (x: string, n: number) => ctx.emitir('vinculo.cambia', { personaId: x, cercania: n });
      if (id === 'consejo') {
        practicarTecnica(mundo, at.deporte!, 0.5 * rinde);
        recalcular(mundo);
        if (jefe) cerca(jefe, 5 * rinde);
        return nota('Te has quedado después del entrenamiento a que te corrigieran un gesto que llevas haciendo mal desde la infancia.', jefe ? [jefe] : undefined);
      }
      if (id === 'descanso') { at.fatiga = limitar(at.fatiga - 16); ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 1 }); return nota('Has parado unos días. Dormir, comer bien y no mirar el reloj.'); }
      if (id === 'mejora') {
        const e = at.equipo!, club = clubPorId(mundo, e.clubId), vale = sueldoPro(mundo, club, enCompeticion(mundo)) / Math.max(1, e.sueldo), bien = azar.ocurre(conSuerte(mundo, limitar(0.34 + (vale - 1) * 0.6 + (e.confianza - 50) / 130, 0.05, 0.88)));
        if (bien) { e.sueldo = Math.round((e.sueldo * limitar(1.05 + (vale - 1) * 0.4 + azar.decimal() * 0.08, 1.05, 1.35)) / 100) * 100; ctx.emitir('trabajo.ficha', { sueldo: e.sueldo }); ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 4 }); return nota(`${club.nombre} te mejora el contrato: ${enMoneda(mundo, e.sueldo)} al año.`, undefined, true); }
        e.confianza = limitar(e.confianza - 4);
        return nota(`Has pedido una mejora y ${club.nombre} te ha dicho que lo hablaréis más adelante.`);
      }
      if (id === 'minutos') {
        const e = at.equipo!, bien = azar.ocurre(conSuerte(mundo, limitar(0.4 + (enCompeticion(mundo) - fuerzaDe(clubPorId(mundo, e.clubId))) / 25 + (jefe ? (vinculoCon(mundo, jefe)!.cercania - 40) / 160 : 0), 0.08, 0.85)));
        e.confianza = limitar(e.confianza + (bien ? 14 : -7));
        if (jefe) cerca(jefe, bien ? 2 : -5);
        return nota(bien ? 'Has pedido más minutos con calma y con datos. Te ha dicho que lo ha estado pensando también.' : 'Has pedido más minutos. Te ha enseñado en vídeo por qué no los tienes.', jefe ? [jefe] : undefined);
      }
      if (id === 'cena') { for (const x of equipo) cerca(x, 5); ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 4 }); return nota('Has organizado una cena con el equipo. Han pagado los nuevos, como manda la tradición que os habéis inventado esa noche.', equipo.slice(0, 2)); }
      if (id === 'charla' && equipo.length) { const x = azar.elegir(equipo); cerca(x, 12); return nota('{persona} llevaba semanas sin levantar cabeza. Has escuchado más de lo que has hablado y ha servido.', [x]); }
      if (id === 'agente') { const antes = at.ofertas.length; if (azar.ocurre(conSuerte(mundo, 0.45))) buscarOfertas(ctx, 1); return nota(at.ofertas.length > antes ? `Tu representante ha movido el teléfono: ${clubPorId(mundo, at.ofertas.at(-1)!.clubId).nombre} te quiere.` : 'Tu representante ha hecho catorce llamadas y ha vuelto con trece «ya te diremos algo».', undefined, at.ofertas.length > antes); }
      if (id === 'patrocinio') {
        const valor = Math.max(0, at.nivel - 40) + (reputacionDe(mundo) - 40) * 0.4 + popularidadDe(mundo) * 0.25, bien = azar.ocurre(conSuerte(mundo, limitar(0.2 + valor / 90, 0.05, 0.85))), importe = Math.round(renta(mundo, 1500 * Math.exp(Math.max(0, valor) / 12)) / 100) * 100;
        if (bien) ctx.emitir('dinero.mueve', { concepto: 'Patrocinios', importe });
        return nota(bien ? `Una marca de ${azar.elegir(['zapatillas', 'yogures', 'relojes', 'colchones', 'seguros'])} te paga ${enMoneda(mundo, importe)} por salir en un anuncio. Han sido treinta y una tomas.` : 'Has cenado con una marca que al final ha elegido a un influencer con perro.');
      }
    },

    'atleta.traspaso'(ctx, { clubId }) {
      const { mundo, azar } = ctx, at = datos(mundo), x = traspasoA(mundo, clubId), club = clubPorId(mundo, clubId), e = at.equipo!;
      if (x.no) throw new Error(x.no);
      hacer(ctx, TRASPASO);
      const mio = clubPorId(mundo, e.clubId).nombre;
      if (!azar.ocurre(conSuerte(mundo, x.quieren))) return ctx.emitir('diario.anotar', { texto: `${club.nombre} ha estudiado tu fichaje y ha dicho que no: buscan a alguien de más nivel.` });
      if (x.dejan !== null && !azar.ocurre(conSuerte(mundo, x.dejan))) { e.confianza = limitar(e.confianza - 9); return ctx.emitir('diario.anotar', { texto: `${club.nombre} te quería, pero ${mio} no te deja salir. A tu entrenador no le ha gustado enterarse.`, importante: true }); }
      const nivel = enCompeticion(mundo), edad = anioDe(mundo);
      at.ofertas.push({ id: `t${mundo.anio}-${clubId}`, tipo: 'fichaje', clubId, hasta: mundo.anio + (edad > 31 ? azar.entero(1, 2) : azar.entero(2, 4)), sueldo: Math.round(Math.max(sueldoEn(paisPorId(club.paisId), 17_800), sueldoPro(mundo, club, nivel) * (0.9 + azar.decimal() * 0.2)) / 100) * 100 });
      ctx.emitir('diario.anotar', { texto: `${club.nombre} te quiere fichar${x.dejan !== null ? ` y ${mio} acepta el traspaso` : ''}. Tienes la oferta sobre la mesa.`, importante: true });
    },

    'atleta.dejar'(ctx, { que, aLaFuerza }) {
      const { mundo } = ctx, at = datos(mundo), motivo = (aLaFuerza ? null : general(mundo)) ?? (que !== 'deporte' && !at.equipo && !at.individual ? 'Ahora mismo no compites' : null), suyo = esTuEmpleo(mundo);
      if (motivo) throw new Error(motivo);
      if (que === 'retirada' && esProfesional(mundo)) return retirarse(ctx, 'Has anunciado tu retirada. Habías preparado un discurso y se te ha quedado en dos frases.');
      const donde = equipoEscolar(mundo) ? 'el equipo de tu centro' : at.equipo?.clubId ? clubPorId(mundo, at.equipo.clubId).nombre : 'la competición';
      soltar(mundo);
      at.ofertas = [];
      if (suyo) ctx.emitir('trabajo.deja', {});
      if (que === 'deporte') at.deporte = null;
      ctx.emitir('diario.anotar', { texto: que === 'deporte' ? 'Has dejado de entrenar en serio. La bolsa de deporte se queda en el pasillo, por si acaso.' : `Has dejado ${donde}.`, importante: suyo });
    },

    'atleta.despues'(ctx, { que }) {
      const { mundo, azar } = ctx, at = datos(mundo), motivo = motivoNoDespues(mundo, que);
      if (motivo) throw new Error(motivo);
      const oficio = que === 'entrenador' ? 'entrenadorDeportivo' : 'comentarista', puesto = at.mejor >= 78 ? 1 : 0;
      ctx.emitir('trabajo.entra', { entrada: { oficio, puesto, empresa: que === 'entrenador' ? `Academia deportiva ${nombreLocal(azar, paisDe(mundo))}` : `Canal ${nombreLocal(azar, paisDe(mundo))} Deportes`, jornada: 'completa' }, fijo: true, rendimiento: 54 });
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 6 });
      ctx.emitir('diario.anotar', { texto: que === 'entrenador' ? 'Has vuelto al deporte desde el otro lado: ahora entrenas tú. Has dicho una frase de tu antiguo entrenador y te has asustado.' : 'Te han dado un micrófono para comentar partidos. Todo parece más fácil desde ahí arriba.', importante: true });
    },

    'deportes.encuentro': (ctx) => plantear(ctx),
    'deportes.cerrado': (ctx) => cerrarTemporada(ctx),

    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) {
      // Una decisión puede acabar en otro centro.
      revisarEscolar(ctx);
      if (origen !== 'deporte') return;
      const { mundo } = ctx, at = datos(mundo), e = pendiente(mundo);
      if (sucesoId === 'mudanza') {
        const o = at.enMano;
        at.enMano = null;
        if (!o) return;
        if (opcionId !== 'no') return firmar(ctx, o, opcionId as ModoPareja);
        at.ofertas = at.ofertas.filter((x) => x !== o && x.id !== o.id);
        return ctx.emitir('diario.anotar', { texto: `Has rechazado la oferta de ${clubPorId(mundo, o.clubId).nombre}. Hay cosas que no caben en una maleta.`, importante: true });
      }
      if (sucesoId === 'contrato') { const r = at.ofertas.find((o) => o.tipo === 'renovacion'); if (opcionId === 'renovar' && r) firmar(ctx, r, 'juntos'); else if (opcionId === 'retirada' && esProfesional(mundo)) retirarse(ctx, 'No has renovado: lo dejas aquí.'); return; }
      if (sucesoId === 'retirada') { if (opcionId === 'retirada' && esProfesional(mundo)) retirarse(ctx, 'Has decidido dejarlo mientras todavía puedes subir escaleras.'); return; }
      if (!e || !at.encuentro) return;
      // Una partida guardada antes de que los partidos se jugaran así: se prepara de nuevo.
      if (!at.encuentro.partido) return plantear(ctx);
      const { partido } = at.encuentro;
      if (sucesoId === 'antes') { if (opcionId !== 'solo') aplicarPlan(partido, opcionId as Plan); else partido.plan = 'plan'; at.encuentro.fase = 'durante'; } else if (opcionId !== 'solo') jugar(ctx, partido, opcionId);
      if (opcionId === 'solo') while (!partido.acaba) jugar(ctx, partido, 'solo');
      if (!partido.acaba) return preguntar(ctx, partido);
      resolver(ctx);
    },

    'trabajo.entra'(ctx) { if (esProfesional(ctx.mundo) && !esTuEmpleo(ctx.mundo)) soltar(ctx.mundo); else vincular(ctx); },
    'trabajo.relevo': (ctx) => vincular(ctx),

    'residencia.cambia'(ctx) {
      const { mundo } = ctx, at = datos(mundo), yo = protagonista(mundo);
      if (!at.deporte) return;
      if (at.equipo && !(at.equipo.tipo === 'pro' && clubPorId(mundo, at.equipo.clubId).ciudadId === yo.ciudadId)) {
        if (at.equipo.clubId) ctx.emitir('diario.anotar', { texto: `Al mudarte has dejado ${clubPorId(mundo, at.equipo.clubId).nombre}.` });
        soltar(mundo);
      }
      revisarEscolar(ctx);
      asegurarLigas(mundo, at.deporte, yo.paisId);
      if (at.individual && at.individual.circuito !== 'aficionado' && !mundo.datos.trabajo.jubilacion?.incapacidad) emplear(ctx);
      vincular(ctx);
    },
  },
};

const NO_ENTRAS = (f: FichaDeporte) => (f.formato === 'equipo' ? `Te has presentado a un equipo de ${f.nombre.toLowerCase()} y no te han cogido.` : `Has hecho la prueba para empezar con ${f.nombre.toLowerCase()} y no te han admitido.`);
export const puestoEnTexto = (mundo: Mundo, deporte: DeporteId, p: number) => segunGenero(deportePorId(deporte).posiciones![p]!.nombre, protagonista(mundo).sexo).toLowerCase();

/** Entras en un equipo o empiezas a competir por tu cuenta. */
function unirse(ctx: Contexto) {
  const { mundo, azar } = ctx, at = datos(mundo), motivo = motivoNoUnirse(mundo), edad = anioDe(mundo);
  if (motivo) throw new Error(motivo);
  const f = deportePorId(at.deporte!), yo = protagonista(mundo);
  if (f.formato !== 'equipo') { at.individual = { circuito: 'aficionado', desde: mundo.anio }; ctx.emitir('diario.anotar', { texto: `Te has apuntado a competir como aficionad[o|a] en ${f.nombre.toLowerCase()}. El dorsal te queda enorme.`.replace(/\[o\|a\]/, yo.sexo === 'hombre' ? 'o' : 'a') }); }
  else if (edad < 16) { at.equipo = { clubId: '', tipo: 'base', desde: mundo.anio, hasta: null, sueldo: 0, confianza: 50 }; ctx.emitir('diario.anotar', { texto: `Has entrado en el equipo infantil de ${f.nombre.toLowerCase()} del barrio. Hay más ganas que táctica.` }); }
  else {
    const l = mundo.datos.deportes.ligas[`${f.id}-${yo.paisId}-3`]!, club = l.equipos.map((x) => clubPorId(mundo, x)).find((c) => c.ciudadId === yo.ciudadId) ?? clubPorId(mundo, azar.elegir(l.equipos));
    at.equipo = { clubId: club.id, tipo: 'amateur', desde: mundo.anio, hasta: null, sueldo: 0, confianza: 50 };
    entrarEn(mundo, club.id, empezado(mundo));
    const x = presentar(ctx, 22, false, yo.sexo);
    ctx.emitir('diario.anotar', { texto: `Juegas en ${club.nombre}, en la liga regional. {persona} te ha enseñado dónde se deja la ropa y quién invita después.`, personas: [x.id], tipo: 'amistad' });
  }
  ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: 4 });
}

/** En las partidas de antes todas las habilidades iban a la par: cada una toma su nivel, sin que cambie el conjunto. */
export function separarHabilidades(mundo: Mundo) {
  const at = datos(mundo), c = caracterDe(mundo, mundo.protagonistaId);
  if (at.perfil) return;
  at.perfil = true;
  for (const [id, t] of Object.entries(at.tecnica) as [DeporteId, Record<string, number>][]) { const perfil = perfilDe(mundo, id); for (const h of Object.keys(t)) t[h] = dec(limitar(t[h]! + (perfil[h] ?? 0), 2)); }
  const todas = FISICO.map(([y]) => perfilFisico(c, y)), centro = media(todas);
  FISICO.forEach(([y], k) => { if (y in at.fisico) at.fisico[y] = dec(limitar(at.fisico[y]! + todas[k]! - centro, 2)); });
}

function cambiarDeporte(ctx: Contexto, deporte: DeporteId, posicion?: number, peso?: string) {
  const { mundo } = ctx, at = datos(mundo), f = deportePorId(deporte), antes = at.deporte, { sexo } = protagonista(mundo);
  soltar(mundo);
  const pesos = deporte === 'boxeo' || deporte === 'mma' ? pesosDe(deporte, sexo).map(([n]) => n) : [];
  Object.assign(at, { deporte, desde: mundo.anio, seguidos: 0, posicion: f.posiciones ? limitar(Math.round(posicion ?? 0), 0, f.posiciones.length - 1) : 0, peso: pesos.length ? (pesos.includes(peso ?? '') ? peso! : pesos[Math.floor(pesos.length / 2)]!) : '', ofertas: [], debut: undefined, primeraMayor: undefined });
  delete at.debut; delete at.primeraMayor;
  if (antes !== deporte) at.record = { g: 0, d: 0, e: 0, antes: 0 };
  const nueva = !at.tecnica[deporte], traes = deporte === 'mma' ? 0 : soloAficion(mundo, f.aficiones[0]!);
  prepararTecnica(mundo, deporte);
  if (nueva) traerAficion(mundo, deporte, Math.min(traes, TOPE_JUGANDO));
  recalcular(mundo);
  asegurarLigas(mundo, deporte, protagonista(mundo).paisId);
  ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 1.5 });
  ctx.emitir('diario.anotar', { texto: antes ? `Has cambiado de deporte: ahora te tomas en serio ${/^(Artes|Deportes)/.test(f.nombre) ? 'los entrenamientos de ' : 'lo de '}${f.nombre.toLowerCase()}.` : `Has empezado a entrenar en serio: ${f.nombre.toLowerCase()}. Te has comprado la equipación antes de saber si te gustaba.` });
}

// ───────── El equipo del centro ─────────
/** Lo que se aprende en el equipo del centro. Donde se lo toman en serio, casi tanto como en una cantera. */
const RINDE_ESCOLAR: Record<EtapaDeporte, (exige: number) => number> = { primaria: () => 0.6, secundaria: (n) => 0.65 + n * 0.05, universidad: (n) => 0.7 + n * 0.07, profesional: () => 0.6 };

/** Un curso compitiendo por tu centro. */
function cursoEscolar(ctx: Contexto) {
  const { mundo, azar } = ctx, at = datos(mundo), { centro, etapa } = equipoEscolar(mundo)!, f = deportePorId(at.deporte!), exige = tuCentro(mundo)?.exige ?? 0;
  const tuyo = logistica((nivelSinEdad(mundo) - NIVEL_ESCOLAR[etapa] - exige - 1) / 8), peso = f.formato === 'equipo' ? 0.4 : 0.85, fuerza = tuyo * peso + casta(mundo.semilla, centro) * (1 - peso);
  const puesto = Math.round(limitar(1 + 9 * (1 - fuerza) + azar.normal(1.8), 1, 10)), gana = puesto === 1, deporte = f.nombre.toLowerCase(), torneo = TORNEO[etapa];
  if (f.formato === 'combate') at.record.antes += gana ? 3 : 1;
  if (gana) {
    at.palmares.push({ anio: mundo.anio, texto: `${torneo[0]!.toUpperCase()}${torneo.slice(1)} de ${deporte}` });
    ctx.emitir('reputacion.cambia', { puntos: exige ? 1 : 0.4 });
    for (const id of conPapel(mundo, 'clase').filter((x) => f.formato !== 'equipo' || persona(mundo, x).sexo === protagonista(mundo).sexo).slice(0, 4)) ctx.emitir('vinculo.cambia', { personaId: id, cercania: 3 });
  }
  ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: gana ? 6 : puesto <= 3 ? 3 : 1 });
  const cola = gana ? 'El trofeo está en la vitrina de la entrada, al lado de la fotocopiadora.' : puesto <= 3 ? 'Os han aplaudido en el pasillo.' : puesto >= 8 ? 'El autobús de vuelta iba muy callado.' : 'Ni fu ni fa, pero lo habéis pasado bien.';
  contar(mundo, gana ? `Habéis ganado el ${torneo}` : `${puesto}.º en el ${torneo}`, `Se acabó la temporada con ${centro}.`, [['Deporte', f.nombre], ['Puesto', `${puesto}.º de 10`], ['Tu nivel', String(Math.round(at.nivel))]]);
  ctx.emitir('diario.anotar', { texto: `Con el equipo de ${deporte} de tu centro has ${gana ? 'ganado' : `quedado ${puesto}.º en`} el ${torneo}. ${f.formato === 'equipo' || gana ? cola : puesto <= 3 ? 'Te han aplaudido en el pasillo.' : 'El año que viene, más.'}`, importante: gana });
  // En la universidad hay quien viene a mirar.
  if (etapa === 'universidad' && exige && f.formato === 'equipo' && azar.ocurre(0.1 * exige)) {
    const habia = at.ofertas.length;
    buscarOfertas(ctx, 1);
    if (at.ofertas.length > habia) ctx.emitir('diario.anotar', { texto: `Un ojeador te ha visto jugar con la universidad y ${clubPorId(mundo, at.ofertas.at(-1)!.clubId).nombre} te hace una oferta.`, importante: true });
  }
}
/** Al cambiar de centro o dejar los estudios se deja también su equipo. */
function revisarEscolar(ctx: Contexto) {
  const { mundo } = ctx, suyo = equipoEscolar(mundo), t = tuCentro(mundo);
  if (!suyo) return;
  if (t?.nombre === suyo.centro) { suyo.etapa = t.etapa; return; }
  soltar(mundo);
  ctx.emitir('diario.anotar', { texto: `Ya no estudias en ${suyo.centro}, así que dejas también su equipo de ${deportePorId(datos(mundo).deporte!).nombre.toLowerCase()}. Te has quedado con la camiseta.` });
}

/** Contratos que terminan, cesiones que vuelven y canteras que se acaban. */
function seguirEnEquipo(ctx: Contexto, e: Equipo) {
  const { mundo } = ctx, at = datos(mundo), edad = anioDe(mundo), f = deportePorId(at.deporte!), anotar = (texto: string) => ctx.emitir('diario.anotar', { texto, importante: true });
  if (e.tipo === 'base' && !e.escolar && edad >= 16) {
    at.equipo = null;
    return anotar(`Has cumplido la edad y ya no puedes seguir en el equipo infantil de ${f.nombre.toLowerCase()}. Toca buscar uno de mayores.`);
  }
  if (e.tipo === 'amateur' && edad > f.tope + 4) { soltar(mundo); return anotar('Has dejado el equipo de aficionados. Ahora vas a verlos y opinas desde la barandilla.'); }
  // Con 16 o 17 años solo se firma si ya se está al nivel de los mayores.
  if (e.tipo === 'cantera' && precoz(mundo)) {
    const club = clubPorId(mundo, e.clubId), nivel = enCompeticion(mundo);
    if (nivel < fuerzaDe(club) - 9) return;
    at.ofertas = [{ id: `k${mundo.anio}`, tipo: 'fichaje', clubId: club.id, hasta: mundo.anio + 3, sueldo: sueldoPro(mundo, club, Math.min(nivel, 60)) }];
    ctx.emitir('decision.plantear', { origen: 'deporte', sucesoId: 'cantera', espera: true, texto: `Con ${edad} años, ${club.nombre} no quiere esperar a que cumplas los 18: contrato profesional hasta ${mundo.anio + 3} por ${enMoneda(mundo, at.ofertas[0]!.sueldo)} al año. Puedes contestar en el apartado de deporte cuando quieras.`, opciones: [{ id: 'pensar', texto: 'Leerlo con calma' }] });
    return anotar(`${club.nombre} te ofrece tu primer contrato profesional con ${edad} años.`);
  }
  if (e.tipo === 'cantera' && edad >= 18) {
    const club = clubPorId(mundo, e.clubId), nivel = enCompeticion(mundo);
    at.equipo = null;
    // A los 18 todavía se perdona algo: queda por crecer.
    if (nivel >= Math.max(fuerzaDe(club) - 12, nivelContrato(mundo) - 5)) {
      at.ofertas = [{ id: `k${mundo.anio}`, tipo: 'fichaje', clubId: club.id, hasta: mundo.anio + 3, sueldo: sueldoPro(mundo, club, Math.min(nivel, 60)) }];
      ctx.emitir('decision.plantear', { origen: 'deporte', sucesoId: 'cantera', espera: true, texto: `Se acaba la cantera y ${club.nombre} quiere que te quedes: contrato profesional hasta ${mundo.anio + 3} por ${enMoneda(mundo, at.ofertas[0]!.sueldo)} al año. Puedes contestar en el apartado de deporte cuando quieras.`, opciones: [{ id: 'pensar', texto: 'Leerlo con calma' }] });
      return anotar(`${club.nombre} te ofrece tu primer contrato profesional.`);
    }
    return anotar(`Has terminado en la cantera de ${club.nombre} y no siguen contigo. Te han dado la mano y una carpeta con tus informes.`);
  }
  // Quien fichó siendo menor se va a vivir a la ciudad de su club al cumplir los 18.
  if (e.tipo === 'pro' && e.menor && edad >= 18) {
    delete e.menor;
    const suyo = clubPorId(mundo, e.clubId);
    if (e.hasta! >= mundo.anio && suyo.ciudadId && suyo.ciudadId !== protagonista(mundo).ciudadId) return ctx.emitir('residencia.fichar', { ciudadId: suyo.ciudadId, pareja: 'siPuede', oferta: { oficio: oficioDe(f.id), puesto: puestoOficio(at.nivel), empresa: suyo.nombre, sueldo: e.sueldo } });
  }
  if (e.tipo !== 'pro' || e.hasta! >= mundo.anio) return;
  const club = clubPorId(mundo, e.clubId);
  if (e.vuelve && hayClub(mundo, e.vuelve.clubId) && e.vuelve.hasta >= mundo.anio) {
    const casa = e.vuelve, dueno = clubPorId(mundo, casa.clubId), yo = protagonista(mundo);
    salirDe(mundo, e.clubId);
    at.equipo = { clubId: casa.clubId, tipo: 'pro', desde: mundo.anio, hasta: casa.hasta, sueldo: casa.sueldo, confianza: 56, debut: true };
    entrarEn(mundo, casa.clubId, empezado(mundo));
    anotar(`Termina tu cesión en ${club.nombre} y vuelves a ${dueno.nombre}.`);
    const oferta = { oficio: oficioDe(f.id), puesto: puestoOficio(at.nivel), empresa: dueno.nombre, sueldo: casa.sueldo };
    if (dueno.ciudadId && dueno.ciudadId !== yo.ciudadId) ctx.emitir('residencia.fichar', { ciudadId: dueno.ciudadId, pareja: 'siPuede', oferta });
    else ctx.emitir('trabajo.entra', { entrada: { ...oferta, jornada: 'completa' }, fijo: true, rendimiento: 55 });
    return;
  }
  soltar(mundo);
  ctx.emitir('trabajo.deja', {});
  at.individual = null;
  anotar(`Tu contrato con ${club.nombre} ha terminado y te quedas sin equipo.`);
  if (edad <= f.tope - 3) buscarOfertas(ctx, ctx.azar.entero(0, 2));
}
/** Los titulares de un club, para enseñarlos. */
export { alineacion };
export const deportesOrdenados = [...DEPORTES].sort((a, b) => Number(b.completo) - Number(a.completo));
