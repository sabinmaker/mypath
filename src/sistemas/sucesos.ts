import { TITULO_SUCESO } from '../datos/sucesos/titulos';
import { antecedentesDe, enFilas, enPrision } from './ausencia';
import { noPega } from './normas';
import { seMueveRapido } from './bienes';
import { ATRIBUTOS, type Atributo, type Habilidad } from '../datos/caracter';
import { AFICIONES } from '../datos/aficiones';
import { categoriaDe, HUELLAS, RITMO, SUCESOS, type Compania, type Efecto, type FichaSuceso, type Momento, type Situacion } from '../datos/sucesos';
import { edadDe, madreDe, padreDe, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { lesionQueLimita } from './atencion';
import { caracterDe, tieneRasgo, facilidadPara } from './caracter';
import { atrae, emparejar, puedenCasarse, terminarPareja } from './familias';
import { esProfesional } from './atleta';
import { conviviente } from './dinero';
import { oficioPorId } from '../datos/oficios';
import { prestigioDe } from './carrera';
import { aTuCargo } from './condiciones';
import { servicioDe } from './ejercito';
import { motivoNoAfiliarse } from './politica';
import { nivelAficion } from './ocio';
import { afinidad, gemeloDe, hijosDe, parejaActual, parentesco } from './parentesco';
import { reputacionDe } from './reputacion';
import { CONOCIDO, FAMOSO, popularidadDe } from './popularidad';
import { audienciaDe, creadoresConocidos, cuentasActivas } from './redes';
import { bloqueado } from './romance';
import { tocar } from './trato';
import { conSuerte, suerteDe } from './suerte';
import { existe } from '../datos/epocas';
import { lejosDeTi } from './residencia';
import { aqui } from './lugar';
import { limitar } from './salud';
import { rellenar } from './textos';
import { AMIGO, amistades, conPapel, conPareja, edadesParaSalir, esMiPareja, presentar, vinculoCon } from './vinculos';
import { viveDelArte } from './vocacion';

export interface DecisionPendiente {
  sucesoId: string;
  texto: string;
  /** `detalle` explica qué supone y `no`, por qué ahora no se puede elegir. */
  opciones: { id: string; texto: string; rasgo?: string; detalle?: string; no?: string }[];
  personaId?: string;
  /** Lo que estabas haciendo cuando ha surgido. */
  momento?: Momento;
  /** Sistema que plantea la decisión, si no es un suceso. */
  origen?: string;
  /** Es algo rutinario: si llega otra cosa el mismo año, se pregunta después. */
  cede?: true;
  /** De aquí se puede elegir a más de una persona: se contesta `ver:` y sus nombres internos, separados por comas. */
  varias?: { id: string; texto: string; detalle?: string }[];
}
/** Lo mismo, pero si ya hay algo pendiente se pregunta después en vez de perderse. */
/** Con `espera` se pone a la cola; con `ya` pasa delante, porque sigue a lo que se acaba de responder. */
type Planteada = DecisionPendiente & { origen: string; espera?: true; ya?: true };

declare module '../motor/tipos' {
  interface DatosSistemas {
    sucesos: {
      pendiente: DecisionPendiente | null;
      /** Lo siguiente que hay que decidir. */
      cola: DecisionPendiente[];
      /** Último año en que ocurrió cada suceso. */
      vistos: Record<string, number>;
      /** Consecuencias duraderas de lo vivido. */
      huellas: string[];
      /** Año en que empezó cada huella. */
      desde: Record<string, number>;
      decisiones: number;
      /** Todo lo que has decidido, para que pueda contar más adelante. */
      registro: { suceso: string; opcion: string; anio: number }[];
      /** Consecuencias que todavía no han llegado. */
      futuro: { suceso: string; anio: number; personaId?: string }[];
      /** Imprevistos de este año mientras hacías algo. */
      enActividades: number;
    };
  }
  interface Eventos {
    'decision.tomada': { opcionId: string };
    /** Algo que ha pasado provoca ese suceso este mismo año, si puede ocurrir. */
    'suceso.encargar': { suceso: string; personaId?: string };
    /** Lo mismo, pero ya: lo que hubiera pendiente espera su turno. */
    'suceso.ahora': { suceso: string; personaId?: string; momento?: Momento };
    /** Otro sistema necesita que el jugador elija; la respuesta llega con `decision.respondida`. */
    'decision.plantear': Planteada;
    'decision.respondida': { origen: string; sucesoId: string; opcionId: string };
    /** Lo decidido ya ha tenido efecto: se puede preguntar lo siguiente. */
    'decision.sigue': Record<string, never>;
  }
}

const porId = new Map(SUCESOS.map((s) => [s.id, s]));

/** Personas vivas con las que puede ocurrir un suceso. */
function companias(mundo: Mundo, tipo: Compania): string[] {
  const yo = protagonista(mundo);
  const edad = edadDe(mundo, yo);
  const ids = Object.keys(mundo.datos.vinculos.con).filter((id) => !persona(mundo, id).fallecimiento && !lejosDeTi(mundo, id) && !bloqueado(mundo, id));
  const amigos = amistades(mundo).filter((id) => ids.includes(id));
  const pariente = (...nombres: string[]) => ids.filter((id) => nombres.includes(parentesco(mundo, yo.id, id) ?? ''));
  const cercania = (id: string) => vinculoCon(mundo, id)!.cercania;
  const suEdad = (id: string) => edadDe(mundo, persona(mundo, id));
  switch (tipo) {
    case 'amigo': return amigos.filter((id) => cercania(id) >= AMIGO);
    case 'mejorAmigo': return amigos.filter((id) => cercania(id) >= 72);
    case 'conocido': return amigos;
    case 'hermanoLejos': return pariente('hermano', 'hermana', 'medio hermano', 'media hermana').filter((id) => suEdad(id) >= 18 && (vinculoCon(mundo, id)!.cercania < 40 || vinculoCon(mundo, id)!.trato.roce > 25));
    case 'gemelo': return ids.filter((id) => gemeloDe(mundo, yo.id)?.id === id);
    case 'gemeloIgual': return yo.gemelo?.iguales ? companias(mundo, 'gemelo') : [];
    case 'hijoGemelo': return pariente('hijo', 'hija').filter((id) => suEdad(id) >= 3 && suEdad(id) < 16 && gemeloDe(mundo, id)?.fallecimiento === null);
    case 'hermanastro': return ids.filter((id) => /^hermanastr/.test(afinidad(mundo, yo.id, id) ?? ''));
    case 'progenitor': return pariente('padre', 'madre');
    case 'hijoAdolescente': return pariente('hijo', 'hija').filter((id) => suEdad(id) >= 12 && suEdad(id) < 18);
    case 'politica': return ids.filter((id) => suEdad(id) >= 16 && /^(suegr|cuñad|padrastr|madrastr|hermanastr)/.test(afinidad(mundo, yo.id, id) ?? ''));
    case 'enemigo': return amigos.filter((id) => vinculoCon(mundo, id)!.enemistad);
    case 'interes':
      return parejaActual(mundo, yo.id) ? [] : amigos.filter((id) => {
        const v = vinculoCon(mundo, id)!;
        return v.quimica >= 60 && v.cercania >= 40 && !conPareja(mundo, id) && edadesParaSalir(edad, suEdad(id)) && atrae(mundo, id, yo);
      });
    case 'pareja': return ids.filter((id) => esMiPareja(mundo, id));
    case 'ex': return ids.filter((id) => !esMiPareja(mundo, id) && afinidad(mundo, yo.id, id)?.startsWith('ex'));
    case 'hermano': return pariente('hermano', 'hermana', 'medio hermano', 'media hermana').filter((id) => suEdad(id) >= 4);
    case 'hijo': return pariente('hijo', 'hija');
    case 'hijoPequeno': return pariente('hijo', 'hija').filter((id) => suEdad(id) >= 3 && suEdad(id) < 15);
    case 'hijoAdulto': return pariente('hijo', 'hija').filter((id) => suEdad(id) >= 22);
    case 'nieto': return pariente('nieto', 'nieta').filter((id) => suEdad(id) >= 4 && suEdad(id) < 16);
    case 'creador': return creadoresConocidos(mundo).filter((id) => ids.includes(id));
    case 'companeroClase': return conPapel(mundo, 'clase');
    case 'profesor': return conPapel(mundo, 'profesor');
    case 'companeroTrabajo': return conPapel(mundo, 'trabajo');
    case 'jefe': return conPapel(mundo, 'jefe');
    case 'directivo': return conPapel(mundo, 'directivo');
    case 'cliente': return conPapel(mundo, 'cliente');
    case 'aCargo': return aTuCargo(mundo);
    case 'abuelo': return pariente('abuelo', 'abuela');
    case 'familiar': return ids.filter((id) => parentesco(mundo, yo.id, id) && suEdad(id) >= 16);
  }
}

function enSituacion(mundo: Mundo, s: Situacion): boolean {
  const yo = protagonista(mundo);
  const { estudios: { curso }, trabajo: { empleo, jubilacion }, dinero: { efectivo, vivienda } } = mundo.datos;
  const { habitos: { adicciones, grado }, mascotas: { tuyas }, enfermedades: { baja } } = mundo.datos;
  switch (s) {
    case 'preso': return enPrision(mundo);
    case 'mili': return !!enFilas(mundo) && !enFilas(mundo)!.civil;
    case 'conAntecedentes': return antecedentesDe(mundo).length > 0;
    case 'crisis': return mundo.datos.mercado.crisis;
    case 'conNegocio': return mundo.datos.empresas.tuyas.length > 0;
    case 'buenaFama': return reputacionDe(mundo) >= 62;
    case 'malaFama': return reputacionDe(mundo) <= 42;
    case 'deportista': return AFICIONES.some((a) => a.grupo === 'Cuerpo' && nivelAficion(mundo, a.id) >= 30);
    case 'artista': return AFICIONES.some((a) => a.grupo === 'Arte' && nivelAficion(mundo, a.id) >= 30);
    case 'sinPareja': return !parejaActual(mundo, mundo.protagonistaId);
    case 'conPareja': return !!parejaActual(mundo, mundo.protagonistaId);
    case 'conHijos': return hijosDe(mundo, mundo.protagonistaId).some((h) => !h.fallecimiento);
    case 'conviven': return !!conviviente(mundo);
    case 'padresSeparados': return mundo.datos.parejas.some((x) => x.fin === 'ruptura' && yo.progenitores.includes(x.a) && yo.progenitores.includes(x.b));
    case 'conHermanos': return companias(mundo, 'hermano').length > 0;
    case 'creador': return cuentasActivas(mundo).some((c) => c.total.publicaciones >= 3 && mundo.anio - c.ultima <= 1);
    case 'creadorConocido': return enSituacion(mundo, 'creador') && audienciaDe(mundo).total >= 20_000;
    case 'creadorGrande': return enSituacion(mundo, 'creador') && audienciaDe(mundo).total >= 200_000;
    case 'conocido': return popularidadDe(mundo) >= CONOCIDO;
    case 'famoso': return popularidadDe(mundo) >= FAMOSO;
    case 'fuma': return !!adicciones.tabaco;
    case 'noFuma': return !adicciones.tabaco;
    case 'bebe': return (adicciones.alcohol ?? 0) >= 30;
    case 'noBebe': return !adicciones.alcohol;
    case 'noApuesta': return !adicciones.apuestas;
    case 'noPantallas': return !adicciones.pantallas;
    case 'activo': return grado.ejercicio >= 1;
    case 'parado': return grado.ejercicio < 2;
    case 'comeMal': return grado.comida === 0 || !!mundo.datos.energia.veces['plan:comidarapida'];
    case 'conPerro': return tuyas.some((m) => m.especie === 'perro');
    case 'sinPerro': return !tuyas.some((m) => m.especie === 'perro');
    case 'conMascota': return tuyas.length > 0;
    case 'lesionado': return !!lesionQueLimita(mundo);
    case 'enfermo': return baja >= 0.3;
    case 'colegio': return !!curso && !curso.adulto && ['primaria', 'eso', 'bach'].includes(curso.etapa);
    case 'superior': return curso?.etapa === 'titulo';
    case 'trabaja': return !!empleo && empleo.jornada !== 'verano' && !esProfesional(mundo);
    case 'mandas': return aTuCargo(mundo).length > 0;
    case 'prestigioso': return prestigioDe(mundo) >= 45;
    case 'autonomo': return !!mundo.datos.autonomo.actual || viveDelArte(mundo);
    case 'militar': return !!servicioDe(mundo);
    case 'deportePro': return esProfesional(mundo);
    case 'enEquipo': return mundo.datos.atleta.equipo?.tipo === 'pro';
    case 'politico': return !!mundo.datos.politica.partidoId;
    case 'sinPartido': return !mundo.datos.politica.partidoId && !mundo.datos.ejercito.actual;
    case 'empresaPrivada': return !!empleo && empleo.jornada === 'completa' && !oficioPorId(empleo.oficio).oposicion && !oficioPorId(empleo.oficio).aparte;
    case 'paro': return !empleo && !mundo.datos.autonomo.actual && !viveDelArte(mundo) && !curso && !jubilacion;
    case 'jubilado': return !!jubilacion;
    case 'alquila': return vivienda === 'alquiler' || vivienda === 'compartido';
    case 'conCoche': return seMueveRapido(mundo);
    case 'casaPropia': return vivienda === 'propia' || vivienda === 'pareja';
    case 'conDinero': return efectivo >= aqui(mundo, 1500);
    case 'apuros': return vivienda !== 'familia' && efectivo < aqui(mundo, 400);
  }
}

const textos = new Map<string, string>();
/** Todo lo que cuenta un suceso, para saber si encaja con las normas de un país. */
function textoDe(s: FichaSuceso): string {
  let t = textos.get(s.id);
  if (t === undefined) textos.set(s.id, (t = [s.texto, ...(s.opciones ?? []).flatMap((o) => [o.texto, ...o.resultados.map((r) => r.texto)])].join(' ')));
  return t;
}
export function puedeOcurrir(mundo: Mundo, s: FichaSuceso): boolean {
  const yo = protagonista(mundo);
  const { vistos, huellas, registro } = mundo.datos.sucesos;
  const edad = edadDe(mundo, yo);
  const visto = vistos[s.id];
  if (!s.encadenado && noPega(mundo, textoDe(s))) return false;
  // En prisión solo pasa lo que puede pasar allí.
  if (enPrision(mundo) !== !!(s.si && [s.si].flat().includes('preso'))) return false;
  const familiar = s.familiar && (s.familiar === 'madre' ? madreDe : padreDe)(mundo, yo);
  return (
    edad >= s.edad[0] && edad <= s.edad[1] &&
    existe(s, mundo.anio, yo.paisId) &&
    (visto === undefined || (s.repetirTras !== undefined && mundo.anio - visto >= s.repetirTras)) &&
    (!s.necesita || huellas.includes(s.necesita)) &&
    (!s.impide || !huellas.includes(s.impide)) &&
    (!s.tras || registro.some((r) => r.suceso === s.tras![0] && s.tras![1].includes(r.opcion) && mundo.anio - r.anio >= s.tras![2])) &&
    (!s.familiar || (!!familiar && !familiar.fallecimiento)) &&
    // Una petición de boda no tiene sentido si ya hay matrimonio.
    (s.id !== 'pareja-boda' || (parejaActual(mundo, yo.id)?.tipo === 'convivencia' && !mundo.datos.romance.prometidos && puedenCasarse(mundo, parejaActual(mundo, yo.id)!))) &&
    (!s.deporte || s.deporte === mundo.datos.atleta.deporte || (s.deporte === 'solo' && mundo.datos.atleta.equipo?.tipo !== 'pro')) &&
    (!s.si || [s.si].flat().every((x) => enSituacion(mundo, x))) &&
    (!s.con || companias(mundo, s.con).length > 0)
  );
}

function nivel(mundo: Mundo, de: Atributo | Habilidad): number {
  const c = caracterDe(mundo, mundo.protagonistaId);
  return (ATRIBUTOS as readonly string[]).includes(de) ? c.atributos[de as Atributo] : (c.habilidades[de as Habilidad] ?? 0) * 0.85 + facilidadPara(c, de as Habilidad) * 0.15;
}

export const probabilidadPrueba = (valor: number, dificultad: number) => limitar(0.5 + (valor - dificultad) / 70, 0.07, 0.95);

/** Si algo es bueno o malo para ti, a grandes rasgos. */
const balance = (e: Efecto) =>
  (e.felicidad ?? 0) + (e.salud ?? 0) + (e.cercania ?? 0) / 2 + (e.dinero?.[1] ?? 0) / 150 + (e.rendimiento ?? 0) / 2 + (e.reputacion ?? 0) / 2 + (e.popularidad ?? 0) / 2 + (e.seguidores ?? 0) * 20 - (e.adiccion ? 10 : 0) + (e.oferta ? 5 : 0) - (e.rastro ?? 0) / 3 - (e.descubren ? 20 : 0);

/** Sortea entre varios resultados; la suerte inclina un poco la balanza. */
function segunSuerte<T extends { peso: number }>(ctx: Contexto, lista: T[], bueno: (x: T) => number): T {
  const media = lista.reduce((n, x) => n + bueno(x), 0) / lista.length;
  const s = suerteDe(ctx.mundo) * RITMO.suerte;
  const pesos = lista.map((x) => ({ x, peso: x.peso * Math.exp(s * Math.sign(bueno(x) - media)) }));
  return ctx.azar.elegirPorPeso(pesos).x;
}

/** `sucesoId`: de qué acontecimiento viene, para que una detención explique su porqué. */
function aplicar(ctx: Contexto, efecto: Efecto, personaId?: string, sucesoId?: string) {
  const { mundo } = ctx;
  const datos = mundo.datos.sucesos;
  const yo = mundo.protagonistaId;
  if (efecto.quita) quitar(mundo, efecto.quita);
  if (efecto.deja) {
    if (!datos.huellas.includes(efecto.deja)) datos.huellas.push(efecto.deja);
    datos.desde[efecto.deja] = mundo.anio;
  }
  if (efecto.energia) ctx.emitir('energia.cambia', { puntos: efecto.energia });
  if (efecto.reputacion) ctx.emitir('reputacion.cambia', { puntos: efecto.reputacion });
  if (efecto.popularidad) ctx.emitir('popularidad.cambia', { personaId: yo, puntos: efecto.popularidad });
  if (efecto.seguidores || efecto.campana) ctx.emitir('redes.sacudida', { seguidores: efecto.seguidores, campana: efecto.campana });
  if (efecto.oferta) ctx.emitir('trabajo.oportunidad', typeof efecto.oferta === 'string' ? { oficio: efecto.oferta } : {});
  if (efecto.prestigio) ctx.emitir('carrera.prestigio', { puntos: efecto.prestigio });
  if (efecto.apoyo) ctx.emitir('politica.apoyo', { puntos: efecto.apoyo });
  const motivo = sucesoId ? TITULO_SUCESO[sucesoId] : undefined;
  if (efecto.delito) ctx.emitir('justicia.implicar', { delito: efecto.delito, motivo });
  if (efecto.rastro || efecto.descubren) ctx.emitir('justicia.rastro', { puntos: efecto.rastro, descubren: efecto.descubren });
  if (efecto.detenido) ctx.emitir('justicia.implicar', { delito: efecto.detenido, yaMismo: true, motivo });
  if (efecto.acusado) ctx.emitir('justicia.implicar', { delito: efecto.acusado, culpable: false, pruebas: ctx.azar.entero(12, 48), yaMismo: true, motivo });
  if (efecto.externa) ctx.emitir('carrera.oferta', {});
  if (efecto.partido) invitar(ctx);
  if (efecto.luego) {
    const [suceso, min, max] = efecto.luego;
    datos.futuro.push({ suceso, anio: mundo.anio + ctx.azar.entero(min, max), ...(personaId && { personaId }) });
  }
  if (efecto.salud || efecto.felicidad) {
    ctx.emitir('persona.efecto', { personaId: yo, salud: efecto.salud, felicidad: efecto.felicidad });
  }
  if (efecto.atributos || efecto.habilidad) {
    ctx.emitir('persona.aprende', { personaId: yo, atributos: efecto.atributos, habilidad: efecto.habilidad});
  }
  if (efecto.caracter) ctx.emitir('caracter.vive', { rasgo: efecto.caracter[0], puntos: efecto.caracter[1] });
  if (efecto.dinero) ctx.emitir('dinero.mueve', { concepto: efecto.dinero[0], importe: Math.sign(efecto.dinero[1]) * aqui(mundo, Math.abs(efecto.dinero[1])) });
  if (efecto.rendimiento) ctx.emitir('trabajo.rinde', { puntos: efecto.rendimiento });
  if (efecto.adiccion) ctx.emitir('adiccion.crece', { adiccion: efecto.adiccion[0], puntos: efecto.adiccion[1] });
  if (efecto.supera) ctx.emitir('adiccion.supera', { adiccion: efecto.supera });
  if (efecto.habito) ctx.emitir('habito.cambiar', { habito: efecto.habito[0], grado: efecto.habito[1] });
  if (efecto.mascota) ctx.emitir('mascota.llega', { especie: efecto.mascota, origen: 'encontrada', adulta: edadDe(mundo, protagonista(mundo)) > 20 });
  if (efecto.recuerdo) ctx.emitir('objeto.recibir', { ficha: efecto.recuerdo, ...(efecto.suyo && personaId && { de: personaId }) });
  if (!personaId) return;
  const pareja = parejaActual(mundo, yo);
  if (efecto.romance === 'empezar' && !pareja) emparejar(ctx, yo, personaId);
  if (efecto.romance === 'casarse' && pareja) ctx.emitir('pareja.promete', { con: personaId });
  if (efecto.romance === 'romper' && pareja) terminarPareja(ctx, pareja, 'ruptura');
  if (efecto.cercania) ctx.emitir('vinculo.cambia', { personaId, cercania: efecto.cercania, suceso: true });
  if (efecto.romance === 'noche') ctx.emitir('lio.noche', { con: personaId });
  const suyo = vinculoCon(mundo, personaId);
  if (efecto.colabora) ctx.emitir('redes.junta', { personaId });
  if (efecto.trato && suyo) tocar(suyo.trato, efecto.trato);
}

/** Alguien te mete en un partido, si no estabas en ninguno. */
function invitar(ctx: Contexto) {
  const { mundo } = ctx, { lista } = mundo.datos.partidos;
  if (motivoNoAfiliarse(mundo) || mundo.datos.politica.partidoId || !lista.length) return;
  ctx.emitir('politica.afiliarse', { partidoId: ctx.azar.elegirPorPeso(lista.map((p) => ({ id: p.id, peso: p.popularidad }))).id, invitado: true });
}

function quitar(mundo: Mundo, huella: string) {
  const d = mundo.datos.sucesos;
  d.huellas = d.huellas.filter((h) => h !== huella);
  delete d.desde[huella];
}

const tipoDe = (s: FichaSuceso) =>
  !s.con ? (s.conoce ? 'amistad' : 'vida')
    : ['pareja', 'ex', 'interes'].includes(s.con) ? 'amor'
    : ['amigo', 'mejorAmigo', 'conocido', 'enemigo'].includes(s.con) ? 'amistad' : 'familia';

/** De 0 a 1 y siempre igual para esa vida y ese texto. */
function propioDe(mundo: Mundo, texto: string): number {
  let h = 2166136261 ^ mundo.semilla;
  for (const c of `${mundo.protagonistaId}|${texto}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
/** Si a esta vida le toca ese acontecimiento, y si ya ha llegado su edad: así no se repiten los mismos en cada partida. */
export function leToca(mundo: Mundo, s: FichaSuceso): boolean {
  if (propioDe(mundo, s.id) < RITMO.noTocan) return false;
  const margen = Math.min(s.edad[1] - s.edad[0], 12);
  return edadDe(mundo, protagonista(mundo)) >= s.edad[0] + Math.floor(propioDe(mundo, `${s.id}|edad`) * (margen + 1) * RITMO.retraso);
}

/** Elige un suceso posible y lo hace ocurrir. Con `suficientes`, si hay menos donde elegir es más fácil que no pase nada. */
function sortear(ctx: Contexto, vale: (s: FichaSuceso) => boolean, suficientes = 0): boolean {
  const { mundo } = ctx;
  const posibles = SUCESOS
    .filter((s) => !s.encadenado && vale(s) && puedeOcurrir(mundo, s))
    .map((s) => ({ s, peso: s.peso * (s.atrae?.some((r) => tieneRasgo(mundo, mundo.protagonistaId, r)) ? 3 : 1) }));
  if (!posibles.length || (posibles.length < suficientes && !ctx.azar.ocurre(posibles.length / suficientes))) return false;
  // Una decisión no es buena ni mala hasta que se toma: la suerte solo pesa en lo que ocurre sin más.
  suceder(ctx, segunSuerte(ctx, posibles, ({ s }) => (s.opciones ? 0 : balance(s))).s);
  return true;
}

/** Hace ocurrir un suceso: lo cuenta y lo aplica, o deja la decisión en manos del jugador. */
function suceder(ctx: Contexto, s: FichaSuceso, conocida?: string) {
  const { mundo, azar } = ctx, datos = mundo.datos.sucesos;
  datos.vistos[s.id] = mundo.anio;
  const personaId = conocida ?? (s.conoce ? presentar(ctx, s.conoce, s.flechazo).id : s.con && azar.elegir(companias(mundo, s.con)));
  if (!s.opciones) {
    ctx.emitir('diario.anotar', { texto: s.texto, importante: esImportante(s), tipo: tipoDe(s), personas: personaId ? [personaId] : undefined });
    return aplicar(ctx, s, personaId);
  }
  datos.pendiente = {
    sucesoId: s.id,
    texto: rellenar(s.texto, mundo, personaId),
    opciones: s.opciones
      .filter((o) => !o.solo || tieneRasgo(mundo, mundo.protagonistaId, o.solo))
      .map((o) => ({ id: o.id, texto: rellenar(o.texto, mundo, personaId), ...(o.solo && { rasgo: o.solo }) })),
    ...(personaId && { personaId }),
  };
}
/** Pasa a lo siguiente que haya que decidir, si todavía tiene sentido. */
function siguiente(mundo: Mundo) {
  const d = mundo.datos.sucesos;
  // Acabada la vida, ya no hay nada que decidir.
  if (protagonista(mundo).fallecimiento) { d.pendiente = null; d.cola = []; }
  if (d.pendiente) return;
  d.cola = d.cola.filter((x) => !x.personaId || ((x.origen === 'despedidas' || x.origen === 'herencias') && !!mundo.personas[x.personaId]) || (!!mundo.personas[x.personaId] && !persona(mundo, x.personaId).fallecimiento));
  d.pendiente = d.cola.shift() ?? null;
}
function apuntar(mundo: Mundo, suceso: string, opcion: string) {
  const d = mundo.datos.sucesos;
  d.decisiones += 1;
  d.registro.push({ suceso, opcion, anio: mundo.anio });
}
const esImportante = (s: FichaSuceso) => s.importante ?? categoriaDe(s) === 'extraordinario';

export const sucesos: Sistema = {
  id: 'sucesos',
  propio: true,

  iniciar({ mundo }) {
    mundo.datos.sucesos = { pendiente: null, cola: [], vistos: {}, huellas: [], desde: {}, decisiones: 0, registro: [], futuro: [], enActividades: 0 };
  },

  olvida({ mundo: { datos: { sucesos: d } } }, id) { d.futuro = d.futuro.filter((f) => f.personaId !== id); },

  anual(ctx) {
    const { mundo, azar } = ctx;
    if (protagonista(mundo).fallecimiento) return;
    const datos = mundo.datos.sucesos;

    // Un partido por decidir no impide que la vida siga: primero lo que ocurra y luego el partido.
    const partido = datos.pendiente?.origen === 'deporte' ? datos.pendiente : null;
    if (partido) datos.pendiente = null;
    datos.enActividades = 0;
    for (const huella of [...datos.huellas]) {
      const { cadaAnio, dura } = HUELLAS[huella]!;
      if (dura && mundo.anio - (datos.desde[huella] ?? mundo.anio) > dura) quitar(mundo, huella);
      else if (cadaAnio) aplicar(ctx, cadaAnio);
    }

    // Lo que dejaste sembrado hace años llega antes que lo nuevo.
    for (const f of datos.futuro.filter((x) => x.anio <= mundo.anio)) {
      const ficha = porId.get(f.suceso)!;
      if (ficha.opciones && datos.pendiente) {
        // Lo que ya lleva un año esperando pasa delante de lo que planteen otros sistemas; si no, podría no llegar nunca.
        if (!datos.pendiente.origen || f.anio === mundo.anio) continue;
        datos.cola.unshift(datos.pendiente);
        datos.pendiente = null;
      }
      datos.futuro = datos.futuro.filter((x) => x !== f);
      const viva = !f.personaId || (!!mundo.personas[f.personaId] && !persona(mundo, f.personaId).fallecimiento && !!vinculoCon(mundo, f.personaId) && (!!ficha.aDistancia || !lejosDeTi(mundo, f.personaId)));
      if (viva && puedeOcurrir(mundo, { ...ficha, repetirTras: ficha.repetirTras ?? 1, ...(f.personaId && { con: undefined }) })) suceder(ctx, ficha, f.personaId);
    }
    siguiente(mundo);

    if (azar.ocurre(RITMO.cotidiano)) sortear(ctx, (s) => categoriaDe(s) === 'cotidiano' && !s.momentos && leToca(mundo, s), RITMO.suficientes);
    if (azar.ocurre(RITMO.extraordinario)) sortear(ctx, (s) => categoriaDe(s) === 'extraordinario' && !s.momentos && !(s.opciones && datos.pendiente));
    if (!datos.pendiente && azar.ocurre(RITMO.importante)) sortear(ctx, (s) => categoriaDe(s) === 'importante' && !s.momentos && leToca(mundo, s), RITMO.suficientes);
    if (partido) { if (datos.pendiente) datos.cola.unshift(partido); else datos.pendiente = partido; }
  },

  escucha: {
    'decision.plantear'({ mundo: { datos: { sucesos: d } } }, { espera, ya, ...decision }) {
      // Lo rutinario (una revisión, una invitación) deja paso a lo que no puede esperar.
      const pasa = ya || (d.pendiente?.cede && !decision.cede && !espera);
      if (pasa && d.pendiente) d.cola.unshift(d.pendiente);
      if (!d.pendiente || pasa) d.pendiente = decision;
      else if (espera) d.cola.push(decision);
    },

    /** Mientras haces algo puede surgir un imprevisto; cuanto más ha pasado ya este año, menos probable. */
    'actividad.hecha'(ctx, { clave, momentos, personaId }) {
      const { mundo, azar } = ctx, datos = mundo.datos.sucesos;
      if (datos.pendiente || protagonista(mundo).fallecimiento) return;
      const yo = mundo.protagonistaId;
      for (const momento of momentos) {
        const probabilidad = RITMO.momentos[momento] * RITMO.otroMas ** datos.enActividades
          * (tieneRasgo(mundo, yo, 'sociable') ? RITMO.sociable : 1) * (personaId ? RITMO.acompanado : 1);
        if (!azar.ocurre(conSuerte(mundo, probabilidad, 0.03))) continue;
        const surgido = sortear(ctx, (s) => !!s.momentos?.includes(momento) && (!s.claves || s.claves.includes(clave)));
        if (!surgido) continue;
        datos.enActividades += 1;
        if (datos.pendiente) (datos.pendiente as DecisionPendiente).momento = momento;
        return;
      }
    },

    'suceso.encargar'({ mundo }, { suceso, personaId }) { const d = mundo.datos.sucesos; if (!d.futuro.some((f) => f.suceso === suceso)) d.futuro.push({ suceso, anio: mundo.anio, ...(personaId && { personaId }) }); },

    'suceso.ahora'(ctx, { suceso, personaId, momento }) {
      const d = ctx.mundo.datos.sucesos;
      if (d.pendiente) { d.cola.unshift(d.pendiente); d.pendiente = null; }
      suceder(ctx, porId.get(suceso)!, personaId);
      if (d.pendiente && momento) (d.pendiente as DecisionPendiente).momento = momento;
    },

    'decision.sigue': ({ mundo }) => siguiente(mundo),

    'decision.tomada'(ctx, { opcionId }) {
      const { mundo, azar } = ctx;
      const datos = mundo.datos.sucesos;
      const { pendiente } = datos, elegida = pendiente?.opciones.find((o) => o.id === opcionId);
      if (protagonista(mundo).fallecimiento) return siguiente(mundo);
      if (elegida?.no) throw new Error(elegida.no);
      const juntas = opcionId.startsWith('ver:') && pendiente?.varias, varias = !!juntas && opcionId.slice(4).split(',').every((id) => juntas.some((x) => x.id === id));
      if (pendiente?.origen && (varias || pendiente.opciones.some((o) => o.id === opcionId))) {
        datos.pendiente = null;
        apuntar(mundo, pendiente.sucesoId.split(':')[0]!, opcionId.split(':')[0] === 'ver' ? 'ver' : opcionId);
        ctx.emitir('decision.respondida', { origen: pendiente.origen, sucesoId: pendiente.sucesoId, opcionId });
        return ctx.emitir('decision.sigue', {});
      }
      const ficha = pendiente && porId.get(pendiente.sucesoId);
      const opcion = pendiente?.opciones.some((o) => o.id === opcionId) && ficha?.opciones?.find((o) => o.id === opcionId);
      if (!pendiente || !ficha || !opcion) throw new Error('No hay ninguna decisión con esa opción');
      const { prueba, resultados } = opcion;
      const resultado = prueba
        ? resultados[azar.ocurre(conSuerte(mundo, probabilidadPrueba(nivel(mundo, prueba.de), prueba.dificultad))) ? 0 : 1]!
        : segunSuerte(ctx, resultados, balance);
      // A alguien nuevo se le conoce solo si la decisión lleva hasta esa persona.
      const personaId = pendiente.personaId ?? (resultado.conoce ? presentar(ctx, resultado.conoce).id : undefined);
      datos.pendiente = null;
      if (datos.cola.length) ctx.emitir('decision.sigue', {});
      apuntar(mundo, ficha.id, opcion.id);
      if (opcion.solo) ctx.emitir('caracter.vive', { rasgo: opcion.solo, puntos: 0.6 });
      ctx.emitir('diario.anotar', {
        texto: resultado.texto, importante: esImportante(ficha), decision: pendiente.texto, tipo: tipoDe(ficha),
        personas: personaId ? [personaId] : undefined,
      });
      aplicar(ctx, resultado, personaId, ficha.id);
    },
  },

  bloquea: (mundo) =>
    mundo.datos.sucesos.pendiente ? 'Antes de envejecer tienes que tomar una decisión' : null,
};
