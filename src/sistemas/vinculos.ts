import { azarDe } from './aparte';
import { golpe, GOLPES, ZONAS, type GolpeId, type Zona } from '../datos/pelea';
import { enPersona, estaPreso, motivoDondeEstas } from './ausencia';
import { hayNorma } from './normas';
import { ACCIONES, PASOS, PASOS_PRESENCIALES, type ClaseAccion, type FichaAccion, type Grupo, type ResultadoAccion } from '../datos/acciones';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Sexo, Contexto, Mundo, Persona, Sistema } from '../motor/tipos';
import { INTENTOS } from '../datos/fertilidad';
import { ACCIONES_CON_LOS_TUYOS, ACCIONES_POR_PERSONA, COSTE, REPETIDO } from '../datos/energia';
import { hacer, motivoNoHacer, vecesHecho, type Requisitos } from './energia';
import { porReputacion, reputacionDe } from './reputacion';
import { secretoCon } from './celebraciones';
import { pasosHijo } from './descendencia';
import { pasosCasa } from './hijos';
import { porFama } from './popularidad';
import { aqui } from './lugar';
import { encaje } from './preferencias';
import { pasosAcuerdos } from './acuerdos';
import { bloqueado, pasosPareja, pasosRomance } from './romance';
import { notar, pasarAnioTrato, tocar, tratoInicial, viento, type Trato } from './trato';
import { conSuerte } from './suerte';
import { completarVida, seguirVida, type VidaResumida } from './allegados';
import { aparienciaDe } from './apariencia';
import { caracterDe, compatibilidad, porRasgos, tieneRasgo, facilidadPara } from './caracter';
import {
  atrae, avanzarPareja, crearDesconocido, elOtro, emparejar, terminarPareja,
} from './familias';
import { graveDe } from './enfermedades';
import { apuntarHito, archivar, deDonde, hitosDe, reencontrar, yaExisten } from './pasado';
import { fuePadrastro, afinidad, esEx, gemeloDe, grado, hijosDe, palabraGemelo, parejaActual, parentesco } from './parentesco';
import { dominioAqui, lejosDeTi } from './residencia';
import { sortearSexo } from './personas';
import { oficioPorId } from '../datos/oficios';
import { limitar } from './salud';
import { porAnillo, tusAnillos } from './bienes';
import { objetoPorId } from '../datos/objetos';
import { LE_ENCANTA, NO_LE_VA } from '../datos/gustosTrato';
import { abre, gustoPor, sentida, sintonia } from './sintonia';

export type Papel = 'clase' | 'profesor' | 'director' | 'personal' | 'trabajo' | 'jefe' | 'directivo' | 'cliente' | 'sitio' | 'celda' | 'banda' | 'vecino';
export type Ambito = 'estudios' | 'trabajo' | 'sitios' | 'prision' | 'banda' | 'barrio';
const AMBITO: Record<Papel, Ambito> = { clase: 'estudios', profesor: 'estudios', director: 'estudios', personal: 'estudios', trabajo: 'trabajo', jefe: 'trabajo', directivo: 'trabajo', cliente: 'trabajo', sitio: 'sitios', celda: 'prision', banda: 'banda', vecino: 'barrio' };
/** Tratas con ellos a diario, pero no son amistades. */
const AUTORIDAD = new Set<Papel | undefined>(['profesor', 'director', 'personal', 'jefe', 'directivo']);
/** Da clase, dirige o manda: no es una relación entre iguales. */
export const esAutoridad = (v?: Vinculo | null) => AUTORIDAD.has(v?.papel);

export interface Vinculo {
  /** De 0 a 100. */
  cercania: number;
  desde: number;
  /** La cercanía más alta que ha tenido: decide si alguien merece ser recordado. */
  maxima: number;
  /** Afinidad romántica, oculta. */
  quimica: number;
  /** Confianza, intimidad, respeto, lo que queda sin perdonar y cuánto os buscáis. */
  trato: Trato;
  /** Último año en que hiciste algo con esta persona. */
  accion?: number;
  /** Último año en que fuiste a verle a otra ciudad. */
  visita?: number;
  enemistad?: true;
  distante?: true;
  /** El año en que dejasteis de ser amigos. */
  fin?: number;
  /** Desde qué año sois amigos. Falta en las partidas antiguas: ver `amigosDesde`. */
  amigos?: number;
  /** Desde qué año sois mejores amigos. */
  mejor?: number;
  /** De qué la conoces mientras coincidís a diario. */
  papel?: Papel;
  /** Vida resumida de quien no es familia. */
  vida?: VidaResumida;
  /** Dónde os conocisteis y qué erais entonces. */
  conoces?: { donde: string; papel?: Papel };
  /** No la conocías tú, sino esta persona de tu familia o de tu entorno. */
  ajena?: string;
}

declare module '../motor/tipos' {
  interface DatosSistemas {
    vinculos: { con: Record<string, Vinculo>; compania: number; /** De cuando solo se podía salir una vez al año; se guarda por las partidas antiguas. */ ultimoIntento: number | null };
  }
  interface Eventos {
    /** `objeto`: el anillo que se ofrece al pedir matrimonio. */
    'accion.elegida': { accionId: string; personaId: string; objeto?: number };
    /** Un paso de la relación que lleva otro sistema: pareja, familia o hijos. */
    'paso.dado': { paso: string; personaId: string };
    /** Cómo ha salido un rato con alguien. */
    'trato.vivido': { personaId: string; accionId: string; salio: 'bien' | 'regular' | 'mal' };
    'gente.buscar': Record<string, never>;
    /** Localizar a alguien a quien ya no ves. */
    'gente.reencontrar': { personaId: string };
    /** Un plan con toda la clase, con el equipo o con todas tus amistades. */
    'gente.quedar': { grupo: Cuadrilla };
    /** `suceso`: algo que os pasa sin que lo busques; por sí solo no hace amigos. */
    'vinculo.cambia': { personaId: string; cercania: number; suceso?: true };
  }
}

/** A partir de aquí alguien es amigo tuyo. Solo se llega tratándose o pidiéndolo, nunca por el paso del tiempo. No hay tope de amistades. */
export const AMIGO = 55;
const CASI_AMIGO = AMIGO - 1;
/** Cercanía mínima para pedirle a alguien que seáis amigos. */
export const PEDIR_AMISTAD = 25;
/** Mejores amigos: desde qué afinidad se pide, por debajo de cuál se pierde, cuántos caben y lo probable que es que te lo pidan. */
export const MEJORES = { pedir: 75, pierde: 60, maximo: 2, edad: 6, surge: 0.1 };
export const EDAD_BUSCAR = 5;
/** Por debajo de esto, una amistad descuidada o rota se acaba. */
export const FIN_AMISTAD = 32;
/** Años sin hacer nada juntos a partir de los que se nota, y lo que pesa cada uno de más. */
const DESCUIDO = { desde: 3, amistad: 5, pareja: 3, tope: 28 };
const redondear = (n: number) => Math.round(n * 10) / 10;

export const vinculoCon = (mundo: Mundo, id: string): Vinculo | undefined => mundo.datos.vinculos.con[id];

export function esFamilia(mundo: Mundo, id: string): boolean {
  return parentesco(mundo, mundo.protagonistaId, id) !== null;
}
export function esMiPareja(mundo: Mundo, id: string): boolean {
  const p = parejaActual(mundo, mundo.protagonistaId);
  return p !== null && elOtro(p, mundo.protagonistaId) === id;
}

/** Qué es esta persona para ti, en minúscula. */
/** «tu hermana Lucía», «tu madre». */
export const tuPersona = (mundo: Mundo, id: string): string => { const que = etiqueta(mundo, id); return /^(padre|madre)$/.test(que) ? `tu ${que}` : `tu ${que} ${persona(mundo, id).nombre}`; };
/** «Lucía, tu madre»: con el nombre y lo que es para ti. */
export const nombreYQuien = (mundo: Mundo, id: string): string => `${persona(mundo, id).nombre}, tu ${etiqueta(mundo, id)}`;
/** «Lucía, tu hermana,», «tu madre». */
export const tuPersonaAntes = (mundo: Mundo, id: string): string => { const que = etiqueta(mundo, id); return /^(padre|madre)$/.test(que) ? `tu ${que}` : `${persona(mundo, id).nombre}, tu ${que},`; };
export function etiqueta(mundo: Mundo, id: string): string {
  const yo = mundo.protagonistaId;
  const conocida = parentesco(mundo, yo, id) ?? afinidad(mundo, yo, id);
  if (conocida && gemeloDe(mundo, yo)?.id === id) return `${conocida} ${palabraGemelo(persona(mundo, id))}`;
  if (conocida) return conocida;
  const v = vinculoCon(mundo, id);
  const a = persona(mundo, id).sexo === 'hombre' ? 'o' : 'a';
  if (!v) return `desconocid${a}`;
  if (v.papel === 'jefe') return `jef${a === 'o' ? 'e' : 'a'}`;
  if (v.papel === 'banda' && mundo.datos.banda?.actual?.jefe === id) return `jef${a === 'o' ? 'e' : 'a'} de la banda`;
  if (v.papel === 'directivo') return `director${a === 'o' ? '' : 'a'} de la empresa`;
  if (v.papel === 'cliente' && v.cercania < 55) return `client${a === 'o' ? 'e' : 'a'} habitual`;
  if (v.papel === 'profesor') return `profesor${a === 'o' ? '' : 'a'}`;
  if (v.papel === 'director') return `director${a === 'o' ? '' : 'a'}`;
  if (v.papel === 'personal') return `conocid${a} del centro`;
  if (v.enemistad) return `enemig${a}`;
  if (v.distante) return `antigu${a} ${v.maxima >= 55 ? `amig${a}` : `conocid${a}`}`;
  if (v.papel === 'vecino' && v.cercania < 55) return `vecin${a}`;
  return v.mejor !== undefined && v.cercania >= MEJORES.pierde ? `mejor amig${a}` : v.cercania >= 80 ? `gran amig${a}` : v.cercania >= 55 ? `amig${a}` : v.papel && v.papel !== 'sitio' ? `compañer${a} de ${v.papel === 'cliente' || v.papel === 'vecino' ? 'trabajo' : v.papel}` : `conocid${a}`;
}

export function grupoDe(mundo: Mundo, id: string): Grupo {
  if (esMiPareja(mundo, id)) return 'pareja';
  return esFamilia(mundo, id) || POLITICA.has(afinidad(mundo, mundo.protagonistaId, id) ?? '') ? 'familia' : 'amistad';
}
const POLITICA = new Set(['padrastro', 'madrastra', 'cuñado', 'cuñada', 'suegro', 'suegra', 'hijastro', 'hijastra', 'hermanastro', 'hermanastra', 'yerno', 'nuera', 'tío político', 'tía política', 'hijo biológico', 'hija biológica', 'padre biológico', 'madre biológica', 'hermano de sangre', 'hermana de sangre']);

const BASES: Record<string, number> = {
  '1,0': 62, '0,1': 66, '1,1': 50, '2,0': 52, '0,2': 58, '2,1': 34, '1,2': 38, '2,2': 32,
};

/** Cuánto puede apartarse de lo corriente cada parentesco: hay abuelos que son un segundo padre y otros a los que apenas se ve. */
const MARGEN: Record<string, number> = { '1,0': 20, '0,1': 14, '1,1': 34, '2,0': 38, '0,2': 22, '2,1': 28, '1,2': 24, '2,2': 28 };

/** Cercanía a la que tiende un vínculo si nadie lo cuida. */
function base(mundo: Mundo, id: string): number {
  const yo = protagonista(mundo);
  const g = grado(mundo, yo.id, id)?.join() ?? '';
  // Lo que está lejos se enfría: menos la familia más cercana, que llama los domingos.
  const lejos = lejosDeTi(mundo, id) ? (persona(mundo, id).paisId === yo.paisId ? 8 : 14) : 0;
  const compatible = esMiPareja(mundo, id) ? encaje(mundo, yo.id, id) : compatibilidad(mundo, yo.id, id), cae = sintonia(mundo, id), encajais = compatible * 0.4 - lejos;
  // Durante la infancia, la familia está muy presente.
  const separado = g === '1,0' && persona(mundo, id).sexo === 'hombre' && mundo.datos.parejas.some((x) => x.fin === 'ruptura' && yo.progenitores.includes(x.a) && yo.progenitores.includes(x.b));
  const custodia = g === '0,1' ? { otro: 16, compartida: 4, tu: 0 }[mundo.datos.descendencia?.custodia[id] ?? 'tu'] : 0;
  const crianza = (g === '1,0' && edadDe(mundo, yo) < 12) || (g === '0,1' && edadDe(mundo, persona(mundo, id)) < 12) ? (separado ? 10 : 22) - custodia : -custodia / 2;
  if (g in BASES) {
    const gemelo = gemeloDe(mundo, yo.id)?.id === id;
    return limitar(BASES[g]! + cae * MARGEN[g]! * (gemelo ? 0.5 : 1) + (gemelo ? 20 : 0) + crianza + encajais, 5, 95);
  }
  if (g) return limitar(25 + cae * 14 - lejos, 5, 95);
  if (esMiPareja(mundo, id)) return limitar(40 + compatible * 0.4 - lejos + porRasgos(mundo, yo.id, 'pareja') * 0.8 - (mundo.datos.romance?.separados ? 12 : 0), 10, 70);
  if (grupoDe(mundo, id) === 'familia') return limitar(28 + cae * 24 - lejos, 5, 95);
  const v = vinculoCon(mundo, id);
  // De tanto verse se coge confianza, pero no llega a amistad.
  if (v?.papel) return AUTORIDAD.has(v.papel) ? limitar(34 + cae * 24 + encajais, 8, 58) : v.papel === 'sitio' ? limitar(23 + cae * 12 + encajais, 10, 40) : limitar(28 + cae * 22 + encajais * 1.6 + (v.quimica - 50) / 4, 5, 50);
  // Una amistad de verdad aguanta aunque os veáis poco.
  return v && v.maxima >= AMIGO ? limitar(v.maxima - 34 + encajais, 14, 58) : 8;
}

export function unir(ctx: Contexto, id: string, cercania?: number): Vinculo {
  const { con } = ctx.mundo.datos.vinculos;
  const inicial = redondear(limitar((cercania ?? base(ctx.mundo, id)) + ctx.azar.normal(5), 5, 95));
  return (con[id] ??= {
    cercania: inicial, maxima: inicial, desde: ctx.mundo.anio, quimica: ctx.azar.entero(0, 100), trato: tratoInicial(inicial),
  });
}

/** Alguien a quien tratas y que aún no es amigo tuyo. */
export function sinAmistad(mundo: Mundo, id: string): boolean {
  const v = vinculoCon(mundo, id);
  return !!v && v.cercania < AMIGO && !AUTORIDAD.has(v.papel) && !persona(mundo, id).fallecimiento && grupoDe(mundo, id) === 'amistad';
}

/** Desde qué año sois amigos, o `null` si no lo sois. En las partidas antiguas se busca en el diario y, si no está, vale el año en que os conocisteis. */
export function amigosDesde(mundo: Mundo, id: string): number | null {
  const v = vinculoCon(mundo, id);
  if (!v || v.cercania < AMIGO || v.distante || v.enemistad || AUTORIDAD.has(v.papel) || persona(mundo, id).fallecimiento || esMiPareja(mundo, id) || grupoDe(mundo, id) !== 'amistad') return null;
  return v.amigos ?? mundo.datos.diario.findLast((e) => e.personas?.includes(id) && /ya sois amig|seáis amig.*ha dicho que sí/.test(e.texto))?.anio ?? v.desde;
}

/** Lo que cunde cada rato que pasas con alguien: depende de tu carácter y de tu mano con la gente. */
const alEstrechar = (mundo: Mundo) => { const c = caracterDe(mundo, mundo.protagonistaId), { atributos } = c; return limitar(1 + porRasgos(mundo, mundo.protagonistaId, 'amistad') + (atributos.carisma - 45) / 250 + (facilidadPara(c, 'social') - 50) / 400, 0.5, 1.6); };
/** Como `cambiar`, y cuenta en el diario si con eso os hacéis amigos. */
export function tratar(ctx: Contexto, id: string, puntos: number) {
  const { mundo } = ctx, antes = sinAmistad(mundo, id), eran = (vinculoCon(mundo, id)?.maxima ?? 0) >= AMIGO;
  cambiar(mundo, id, puntos > 0 ? puntos * alEstrechar(mundo) : puntos);
  if (antes && !sinAmistad(mundo, id)) ctx.emitir('diario.anotar', { texto: `{persona} y tú ${eran ? 'volvéis a ser' : 'ya sois'} ${juntos(mundo, id)}.`, tipo: 'amistad', personas: [id], menor: eran });
}
const juntos = (mundo: Mundo, id: string) => (persona(mundo, id).sexo === 'mujer' && protagonista(mundo).sexo === 'mujer' ? 'amigas' : 'amigos');

/** Lo menos que cunde un buen rato, por muy unidos que ya estéis, y lo que sube como poco. */
const FRENO = 0.65, BUEN_RATO = 2.5;
/** Un buen rato se nota siempre: a partir de cierta confianza, nunca sube de uno en uno. */
const alMenos = (v: Vinculo, era: number, puntos = BUEN_RATO) => { if (era < AMIGO) return; v.cercania = redondear(limitar(Math.max(v.cercania, era + puntos))); v.maxima = Math.max(v.maxima, v.cercania); };

function cambiar(mundo: Mundo, id: string, puntos: number, tope = 100) {
  const v = vinculoCon(mundo, id);
  if (!v) return;
  const nueva = v.cercania < AMIGO && (v.maxima < AMIGO || v.fin !== undefined);
  notar(v.trato, puntos);
  // Cuanto más unidos, más cuesta seguir subiendo, pero sin atascarse al final.
  v.cercania = redondear(limitar(v.cercania + (puntos > 0 ? puntos * Math.max(FRENO, 1.25 - v.cercania / 110) : puntos), 0, Math.max(tope, v.cercania)));
  v.maxima = Math.max(v.maxima, v.cercania);
  const familia = grupoDe(mundo, id) !== 'amistad';
  if (puntos < 0 && v.cercania < 15 && !familia) v.enemistad = true;
  if (v.cercania >= AMIGO) { if (nueva && !familia) v.amigos = mundo.anio; delete v.fin; }
  if (v.cercania >= 25 && (puntos > 0 || !v.fin)) { delete v.enemistad; delete v.distante; }
}

export type Llegada = { papel: Papel; edad: number; sexo?: Sexo };
/** Lo que hay que haber intimado para seguir en contacto al dejar de coincidir. */
const SEGUIR_EN_CONTACTO = 42;

/** Ya no os veis a diario. Con quien tenías confianza sigues en contacto; los demás siguen con su vida, y puede que volváis a cruzaros. */
export function dejarDeCoincidir(ctx: Contexto, id: string) {
  const { mundo } = ctx, v = vinculoCon(mundo, id);
  if (!v) return;
  const autoridad = AUTORIDAD.has(v.papel);
  delete v.papel;
  const olvidable = autoridad ? v.maxima < 60 : v.cercania < SEGUIR_EN_CONTACTO && v.maxima < AMIGO && !v.enemistad;
  if (olvidable && mundo.datos.sucesos.pendiente?.personaId !== id && grupoDe(mundo, id) === 'amistad' && afinidad(mundo, mundo.protagonistaId, id) === null) archivar(ctx, id);
}

/** Con qué frecuencia quien llega es alguien que ya existía. */
const YA_CONOCIDO: Record<Papel, number> = { clase: 0.07, profesor: 0.08, director: 0, personal: 0.05, trabajo: 0.16, jefe: 0.1, directivo: 0.08, cliente: 0.2, sitio: 0.22, celda: 0, banda: 0, vecino: 0.05 };
const dondeCoincidis = (mundo: Mundo, papel: Papel) => (AMBITO[papel] === 'estudios' ? mundo.datos.estudios.curso?.centro.nombre : AMBITO[papel] === 'trabajo' ? mundo.datos.trabajo.empleo?.empresa : undefined);

/** Alguien que encaje en ese papel y ya haya pasado por tu vida, o por la de los tuyos. */
function conocidoPara(ctx: Contexto, { papel, edad, sexo }: Llegada): string | null {
  const { mundo, azar } = ctx;
  if (!azar.ocurre(YA_CONOCIDO[papel])) return null;
  const ahora = new Set(conPapel(mundo, papel).map((id) => persona(mundo, id).nombre)), margen = papel === 'clase' ? (edad < 18 ? 0 : 2) : 6;
  const sector = mundo.datos.trabajo.empleo && oficioPorId(mundo.datos.trabajo.empleo.oficio).sector;
  const posibles = yaExisten(mundo, {
    edad: [edad - margen, edad + margen],
    peso: (_, p, t, v) => ahora.has(p.nombre) || v.enemistad || (sexo && p.sexo !== sexo) ? 0
      : papel === 'profesor' ? (t?.empleo?.estado === 'trabaja' && ENSENAN.has(t.empleo.oficio ?? '') ? 1 : 0)
        : papel === 'clase' ? 1 + v.maxima / 40
          : (t?.empleo?.estado === 'jubilado' || t?.empleo?.propio ? 0 : t?.empleo?.oficio && oficioPorId(t.empleo.oficio).sector === sector ? 4 : 0.6) * ((papel === 'jefe' || papel === 'directivo') && (t?.empleo?.puesto ?? 0) < 1 ? 0 : 1),
  });
  return posibles.length ? azar.elegirPorPeso(posibles).id : null;
}
const ENSENAN = new Set(['maestro', 'maestroPrivado', 'profesor', 'profesorAcademia', 'profesorUniversidad', 'educadorInfantil']);

/** Quién vuelve a aparecer: se cuenta al terminar de llegar todos. */
function contarReencuentros(ctx: Contexto, ids: string[], papel: Papel) {
  if (!ids.length) return;
  const { mundo } = ctx, donde = AMBITO[papel] === 'estudios' ? 'En clase' : papel === 'vecino' ? 'En tu edificio' : 'En el trabajo';
  const nombres = ids.slice(0, 3).map((id) => `${persona(mundo, id).nombre}${deDonde(vinculoCon(mundo, id)!)}`);
  ctx.emitir('diario.anotar', { texto: ids.length === 1 ? `${donde} hay una cara conocida: ${nombres[0]}.` : `${donde} hay caras conocidas: ${nombres.join('; ')}${ids.length > 3 ? '; y alguna más' : ''}.`, tipo: 'amistad', personas: ids });
}

export function llegar(ctx: Contexto, { papel, edad, sexo: pide }: Llegada, donde = dondeCoincidis(ctx.mundo, papel), vuelven?: string[]): Persona {
  const { mundo, azar } = ctx, yo = protagonista(mundo);
  // Donde casi ninguna mujer puede trabajar, un hombre casi solo tiene compañeros.
  const sexo = pide ?? (AMBITO[papel] === 'trabajo' && yo.sexo === 'hombre' && hayNorma(mundo, yo.paisId, 'empleo') && !azar.ocurre(0.07) ? 'hombre' : undefined);
  const conocido = conocidoPara(ctx, { papel, edad, ...(sexo && { sexo }) });
  if (conocido) {
    const v = reencontrar(ctx, conocido, papel, papel === 'sitio' ? 18 : 28);
    if (!v.conoces && donde) v.conoces = { donde, papel };
    else vuelven?.push(conocido);
    return persona(mundo, conocido);
  }
  const nuevo = crearDesconocido(ctx, yo, edad, sexo ?? sortearSexo(ctx));
  // Con unos hay buena sintonía desde el primer día, y a otros se les atraviesa uno sin saber por qué.
  const [media, margen] = papel === 'clase' || papel === 'trabajo' ? [25, 24] : papel === 'sitio' ? [18, 12] : [34, 24], v = unir(ctx, nuevo.id, media! + sintonia(mundo, nuevo.id) * margen!);
  v.cercania = v.maxima = Math.min(v.cercania, CASI_AMIGO);
  v.papel = papel;
  if (donde) v.conoces = { donde, papel };
  if (edad >= 25) v.vida = { pareja: azar.ocurre(0.55), hijos: edad > 30 ? azar.entero(0, 2) : 0 };
  if (v.vida) completarVida(nuevo, v.vida, mundo.anio, caracterDe(mundo, nuevo.id).atraccion);
  return nuevo;
}

/** Cambia la gente con la que compartes clase o trabajo. `siguen` es la parte que continúa contigo; `llegan` recibe cuántos son. */
export function renovarEntorno(ctx: Contexto, ambito: Ambito, llegan: Llegada[] | ((quedan: number) => Llegada[]), siguen = 0, conservar: string[] = []): void {
  const { mundo, azar } = ctx, vuelven: string[] = [];
  let quedan = 0;
  for (const [id, v] of Object.entries(mundo.datos.vinculos.con)) {
    if (!v.papel || AMBITO[v.papel] !== ambito) continue;
    const muerto = !!persona(mundo, id).fallecimiento;
    if (!muerto && conservar.includes(id)) continue;
    if (!muerto && siguen && !AUTORIDAD.has(v.papel) && azar.ocurre(siguen)) quedan += 1;
    else dejarDeCoincidir(ctx, id);
  }
  const nuevos = typeof llegan === 'function' ? llegan(quedan) : llegan;
  for (const x of nuevos) llegar(ctx, x, undefined, vuelven);
  if (nuevos[0]) contarReencuentros(ctx, vuelven, nuevos[0].papel);
}

/** Alguien de la clase se va del centro y llega otra persona de la misma edad. */
export function cambiarCompanero(ctx: Contexto, clase: string[]): Persona {
  const { mundo, azar } = ctx, sale = azar.elegir(clase), edad = edadDe(mundo, persona(mundo, sale));
  dejarDeCoincidir(ctx, sale);
  if (mundo.datos.pasado.gente[sale] || vinculoCon(mundo, sale)) apuntarHito(mundo, sale, 'Cambió de centro');
  const { curso } = mundo.datos.estudios, yo = protagonista(mundo), separadas = !!curso && ['primaria', 'eso', 'bach'].includes(curso.etapa) && hayNorma(mundo, yo.paisId, 'aulas');
  return llegar(ctx, { papel: 'clase', edad, ...(separadas && { sexo: yo.sexo }) });
}

/** Presenta al protagonista a alguien nuevo de su edad. */
export function presentar(ctx: Contexto, cercania: number, /** Alguien libre que te gusta y a quien le gustas. */ flechazo = false, sexo?: Sexo): Persona {
  const { mundo, azar } = ctx;
  const yo = protagonista(mundo);
  const edad = edadDe(mundo, yo);
  const margen = edad < 18 ? 1 : edad < 30 ? 3 : 8;
  let suya = edad + azar.entero(-margen, margen);
  suya = edad >= 18 ? Math.max(18, suya) : Math.min(17, Math.max(3, suya));
  // A menudo no es alguien nuevo del todo: ya os habíais cruzado antes.
  const conocidos = !flechazo && azar.ocurre(0.2) ? yaExisten(mundo, { edad: [suya - Math.min(2, margen), suya + Math.min(2, margen)], soloPasado: true, peso: (_, p, _t, v) => (v.enemistad || (sexo && p.sexo !== sexo) ? 0 : 1 + v.maxima / 30) }) : [];
  if (conocidos.length) {
    const { id } = azar.elegirPorPeso(conocidos), v = reencontrar(ctx, id, undefined, Math.min(CASI_AMIGO, Math.max(20, cercania)));
    v.cercania = Math.min(v.cercania, CASI_AMIGO);
    return persona(mundo, id);
  }
  const gusto = flechazo && caracterDe(mundo, yo.id).atraccion, nuevo = crearDesconocido(ctx, yo, Math.min(95, suya), gusto === 'hombres' ? 'hombre' : gusto === 'mujeres' ? 'mujer' : sexo ?? sortearSexo(ctx));
  if (flechazo && !atrae(mundo, nuevo.id, yo)) caracterDe(mundo, nuevo.id).atraccion = yo.sexo === 'hombre' ? 'hombres' : 'mujeres';
  // Sin hablar bien el idioma cuesta más hacer amigos.
  const v = unir(ctx, nuevo.id, cercania + sintonia(mundo, nuevo.id) * 9 - (100 - dominioAqui(mundo)) * 0.12);
  v.cercania = v.maxima = Math.min(v.cercania, CASI_AMIGO);
  if (suya >= 25) {
    const pareja = !flechazo && azar.ocurre(suya < 35 ? 0.35 : 0.6);
    v.vida = { pareja, hijos: pareja && suya > 28 ? azar.entero(0, 2) : 0 };
    completarVida(nuevo, v.vida, mundo.anio, caracterDe(mundo, nuevo.id).atraccion);
  }
  return nuevo;
}

/** Tiene pareja, sea alguien con nombre o solo algo que sabes de su vida. */
export const conPareja = (mundo: Mundo, id: string): boolean => !!vinculoCon(mundo, id)?.vida?.pareja || !!parejaActual(mundo, id);
const vivos = (mundo: Mundo) => Object.keys(mundo.datos.vinculos.con).filter((id) => !persona(mundo, id).fallecimiento);
export const amistades = (mundo: Mundo) => vivos(mundo).filter((id) => grupoDe(mundo, id) === 'amistad' && !vinculoCon(mundo, id)!.distante && !AUTORIDAD.has(vinculoCon(mundo, id)!.papel));
/** Gente con la que coincides a diario por ese papel. */
export const conPapel = (mundo: Mundo, ...papeles: Papel[]) => vivos(mundo).filter((id) => papeles.includes(vinculoCon(mundo, id)!.papel!));

export function motivoNoBuscar(mundo: Mundo): string | null {
  if (edadDe(mundo, protagonista(mundo)) < EDAD_BUSCAR) return `Podrás conocer gente por tu cuenta a partir de los ${EDAD_BUSCAR} años`;
  return motivoNoHacer(mundo, SALIR);
}
/** Las veces que quieras: solo te frena la energía. */
const SALIR: Requisitos = { clave: 'conocer', energia: COSTE.conocerGente, porAnio: Infinity };

export const LOCALIZAR = (id: string): Requisitos => ({ clave: `reencontrar:${id}`, edad: [10, 120], porAnio: 1 });
export const motivoNoReencontrar = (mundo: Mundo, id: string): string | null => {
  const r = mundo.datos.pasado.gente[id];
  return !r?.v || r.p.fallecimiento ? 'Ya no es posible' : motivoNoHacer(mundo, LOCALIZAR(id));
};

export type Cuadrilla = 'clase' | 'trabajo' | 'amigos' | 'familia';
/** Quiénes vendrían a un plan en grupo: solo quien vive en tu misma ciudad. */
export function cuadrilla(mundo: Mundo, grupo: Cuadrilla): string[] {
  const quienes = grupo === 'familia' ? vivos(mundo).filter((id) => esFamilia(mundo, id) || esMiPareja(mundo, id)) : grupo === 'amigos' ? amistades(mundo).filter((id) => vinculoCon(mundo, id)!.cercania >= AMIGO) : conPapel(mundo, grupo);
  return quienes.filter((id) => { const v = vinculoCon(mundo, id)!; return !v.enemistad && !v.distante && !bloqueado(mundo, id) && !estaPreso(mundo, id) && !lejosDeTi(mundo, id) && (grupo === 'familia' || !esMiPareja(mundo, id)); });
}
const QUEDAR = (grupo: Cuadrilla): Requisitos => ({ clave: `quedar:${grupo}`, edad: [4, 120] });
export const motivoNoQuedar = (mundo: Mundo, grupo: Cuadrilla): string | null => (cuadrilla(mundo, grupo).length < 2 ? 'Hace falta más gente en tu ciudad' : motivoNoHacer(mundo, QUEDAR(grupo)));
const PLANES: Record<Cuadrilla, [texto: string, hasta: number][]> = {
  clase: [['Has invitado a toda la clase a tu cumpleaños. Ha sobrado tarta, pero por poco.', 13], ['Has organizado un partido contra la otra clase. Habéis perdido y os da igual.', 13], ['Habéis hecho una excursión toda la clase y has acabado hablando con gente con la que nunca hablabas.', 17], ['Has juntado a toda la clase para celebrar el final de los exámenes.', 120]],
  trabajo: [['Has convencido a todo el equipo para ir a cenar. Nadie ha hablado de trabajo hasta el postre.', 120], ['Has organizado una comida con la gente del trabajo y os habéis reído como hacía tiempo.', 120]],
  amigos: [['Has reunido a todas tus amistades en casa y nadie quería irse a la suya.', 17], ['Habéis pasado un día entero todos juntos. Tienes fotos para rato.', 120], ['Has conseguido juntar a todo el grupo, que ya es mérito, y ha merecido la pena.', 120]],
  familia: [['Habéis pasado el domingo toda la familia junta. Te han dicho cuatro veces lo que has crecido.', 17], ['Has juntado a toda la familia alrededor de una mesa. Faltaban sillas y ha sobrado de todo.', 120], ['Habéis pasado el día en familia. Se han contado las historias de siempre y os habéis reído como si fueran nuevas.', 120]],
};

/** Dos personas pueden empezar una relación si ambas son adultas, o ambas adolescentes de edad parecida. */
export function edadesParaSalir(a: number, b: number): boolean {
  return a >= 18 && b >= 18 ? true : a >= 14 && b >= 14 && a < 18 && b < 18 && Math.abs(a - b) <= 2;
}

/** `falta`: ahora mismo no te queda energía para ella. */
export interface AccionPosible { id: string; nombre: string; clase: ClaseAccion; coste: number; falta: boolean }
/** Cuántas cosas distintas se comparten en un año. */
export const topeCon = (mundo: Mundo, id: string) => (esMiPareja(mundo, id) || persona(mundo, id).progenitores.includes(mundo.protagonistaId) ? ACCIONES_CON_LOS_TUYOS : ACCIONES_POR_PERSONA);

/** Los que acaban con lo que hay entre vosotros: siempre a mano, aunque ya no quepan más planes. */
const sigueMejor = (mundo: Mundo, id: string) => { const v = vinculoCon(mundo, id); return !!v && v.mejor !== undefined && v.cercania >= MEJORES.pierde && !v.distante && !v.enemistad && !persona(mundo, id).fallecimiento && grupoDe(mundo, id) === 'amistad'; };
export const mejoresAmigos = (mundo: Mundo): string[] => vivos(mundo).filter((id) => sigueMejor(mundo, id));
/** Si ya os une tanto como para serlo, quepan o no más. */
export function casiMejor(mundo: Mundo, id: string): boolean {
  const v = vinculoCon(mundo, id);
  return !!v && !sigueMejor(mundo, id) && v.cercania >= MEJORES.pedir && !v.distante && !v.enemistad && !AUTORIDAD.has(v.papel) && grupoDe(mundo, id) === 'amistad' && afinidad(mundo, mundo.protagonistaId, id) === null && !bloqueado(mundo, id)
    && Math.min(edadDe(mundo, protagonista(mundo)), edadDe(mundo, persona(mundo, id))) >= MEJORES.edad;
}
export const puedeSerMejor = (mundo: Mundo, id: string) => casiMejor(mundo, id) && mejoresAmigos(mundo).length < MEJORES.maximo;
const losMejores = (mundo: Mundo, id: string) => `mejores ${juntos(mundo, id)}`;

/** Sellarlo une; un no, aunque sea con cariño, separa. */
function serMejores(ctx: Contexto, id: string, acepta: boolean, loPides: boolean) {
  const { mundo, azar } = ctx, v = vinculoCon(mundo, id)!, yo = mundo.protagonistaId;
  if (acepta) {
    v.mejor = mundo.anio;
    v.cercania = redondear(limitar(v.cercania + 7 + azar.decimal() * 5));
    v.maxima = Math.max(v.maxima, v.cercania);
    tocar(v.trato, { confianza: 10 });
  } else {
    v.cercania = redondear(limitar(v.cercania - 7 - azar.decimal() * 5));
    tocar(v.trato, { confianza: -5 });
  }
  ctx.emitir('persona.efecto', { personaId: yo, felicidad: acepta ? 7 : loPides ? -5 : -1 });
  ctx.emitir('persona.efecto', { personaId: id, felicidad: acepta ? 6 : loPides ? -1 : -5 });
  const texto = loPides
    ? acepta ? azar.elegir([`Le has pedido a {persona} que seáis ${losMejores(mundo, id)}. Ha dicho que creía que ya lo erais.`, `Le has pedido a {persona} que seáis ${losMejores(mundo, id)}. Te ha abrazado antes de que acabaras la frase.`])
      : azar.elegir([`Le has pedido a {persona} que seáis ${losMejores(mundo, id)}. Te aprecia mucho, pero ese sitio ya lo ocupa otra persona. Desde entonces os habláis con más cuidado.`, `Le has pedido a {persona} que seáis ${losMejores(mundo, id)} y se ha hecho un silencio largo. No ha dicho que sí.`])
    : acepta ? `{persona} te ha pedido que seáis ${losMejores(mundo, id)} y has dicho que sí. Tenéis hasta un saludo propio.` : `{persona} te ha pedido que seáis ${losMejores(mundo, id)} y le has dicho que prefieres dejarlo como está. Ha sonreído, pero le ha dolido.`;
  ctx.emitir('diario.anotar', { texto, importante: acepta, tipo: 'amistad', personas: [id] });
}

/** Lo que se enfría deja de serlo. Y a veces, con quien ya os une mucho, te lo pide la otra persona. */
function mejoresAlAnio(ctx: Contexto) {
  const { mundo } = ctx;
  for (const [id, v] of Object.entries(mundo.datos.vinculos.con)) if (v.mejor !== undefined && !sigueMejor(mundo, id)) {
    delete v.mejor;
    if (mundo.personas[id] && !persona(mundo, id).fallecimiento && !esMiPareja(mundo, id)) ctx.emitir('diario.anotar', { texto: `{persona} y tú ya no sois ${losMejores(mundo, id)}. No ha pasado nada concreto, y quizá sea eso.`, tipo: 'amistad', personas: [id] });
  }
  // Con su propio azar, para no cambiar el resto de tu vida.
  const azar = azarDe(mundo, 'mejores'), posibles = amistades(mundo).filter((id) => puedeSerMejor(mundo, id) && mundo.anio - vinculoCon(mundo, id)!.desde >= 1);
  if (!posibles.length || !azar.ocurre(MEJORES.surge)) return;
  const id = azar.elegir(posibles), { nombre } = persona(mundo, id);
  ctx.emitir('decision.plantear', {
    origen: 'vinculos', sucesoId: `mejor:${id}`, personaId: id, espera: true,
    texto: azar.elegir([`${nombre} se ha puesto en plan serio, cosa rara. Dice que nadie le conoce como tú, y te pregunta si sois ${losMejores(mundo, id)}.`, `Volviendo a casa, ${nombre} te ha dicho que quiere que seáis ${losMejores(mundo, id)}. Lo ha soltado muy deprisa y ahora mira al suelo.`]),
    opciones: [{ id: 'si', texto: 'Decirle que sí' }, { id: 'no', texto: 'Decirle que prefieres dejarlo así', detalle: 'Le dolerá' }],
  });
}

/** Lo que se puede intentar varias veces en el mismo año. */
const REPITE: Record<string, number> = { intimidad: INTENTOS, intimidadSin: INTENTOS, hijo: INTENTOS };
export const PASOS_FINALES = new Set(['romper', 'finamistad']);
/** Todo lo que puedes hacer con alguien este año. */
export function accionesCon(mundo: Mundo, id: string): AccionPosible[] {
  const yo = protagonista(mundo), otro = persona(mundo, id), v = vinculoCon(mundo, id);
  if (!v || yo.fallecimiento || otro.fallecimiento || mundo.datos.sucesos.pendiente) return [];
  // Pedir amistad, o acabar con lo que hay, no es un plan más: se puede aunque este año ya no quepa nada.
  const lleno = agotadas(mundo, id);
  const edad = edadDe(mundo, yo), suya = edadDe(mundo, otro);
  if (bloqueado(mundo, id)) return [{ id: 'desbloquear', nombre: PASOS.desbloquear!, clase: 'paso', coste: 0, falta: false }];
  const grupo = grupoDe(mundo, id), hijo = otro.progenitores.includes(yo.id), animo = mundo.datos.animo[id]?.valor ?? 60, pareja = parejaActual(mundo, yo.id);
  /** Solo cuando viene a cuento. */
  const cuadra: Record<string, () => boolean> = {
    perdon: () => v.trato.roce >= 8 || v.cercania < 40 || !!v.enemistad, animar: () => animo < 58 || !!graveDe(mundo, id),
    aniversario: () => !!pareja && pareja.desde < mundo.anio, problema: () => animo < 62 || v.trato.roce > 15, tiempo: () => suya < 18 || v.cercania >= 40,
  };
  const sirve = (f: FichaAccion) =>
    edad >= f.edad[0] && suya >= f.edad[1] && edad <= (f.edadMaxima ?? Infinity) &&
    suya <= (f.suyaMaxima ?? Infinity) &&
    (f.edadMaxima === undefined || suya <= 14 || grupo === 'familia') && (!f.hijos || hijo) && (cuadra[f.id]?.() ?? true) &&
    (!f.con || f.con.includes(grupo)) && !(f.presencial && lejosDeTi(mundo, id)) &&
    (!f.cercania || (v.cercania >= f.cercania[0] && v.cercania <= f.cercania[1])) &&
    (!f.mayorQueTu || suya - edad >= f.mayorQueTu);
  const lejos = lejosDeTi(mundo, id), pasos: string[] = [];
  if (!lejos && edad >= 10 && graveDe(mundo, id) && v.cercania >= 25) pasos.push('cuidar');
  if (grupo === 'pareja') {
    pasos.push(...pasosPareja(mundo, id), ...pasosAcuerdos(mundo, id));
  } else if (grupo === 'amistad') {
    const ex = esEx(mundo, id), pariente = !ex && afinidad(mundo, yo.id, id) !== null;
    if (!ex && !pariente && !fuePadrastro(mundo, id, yo.id) && edadesParaSalir(edad, suya) && !pareja && !conPareja(mundo, id) && v.cercania >= 30) pasos.push('salir');
    if (!pariente) pasos.push(...pasosRomance(mundo, id));
    if (Math.min(edad, suya) >= 4 && sinAmistad(mundo, id) && !v.enemistad && v.cercania >= PEDIR_AMISTAD) pasos.push('amistad');
    if (puedeSerMejor(mundo, id)) pasos.push('mejoramigo');
    if (Math.min(edad, suya) >= 4 && !pariente && v.cercania >= AMIGO && !AUTORIDAD.has(v.papel)) pasos.push('finamistad');
    if (edad >= 8 && !v.distante && !v.papel) pasos.push('alejarse');
  }
  if (hijo) pasos.push(...pasosHijo(mundo, id), ...pasosCasa(mundo, id));
  if (puedenPegarse(mundo, id)) pasos.push('pelearse');
  if (secretoCon(mundo, id)) pasos.push('contarsecreto');
  // Con quien vive lejos, solo si este año has ido a verle o si ya os veis a escondidas.
  const hechas = hechasCon(mundo, id), escapada = lejos && (v.visita === mundo.anio || mundo.datos.romance.tuya?.con === id);
  return [...ACCIONES.filter(sirve).map((f) => ({ id: f.id, nombre: f.nombre, clase: f.clase, coste: f.coste && edad >= 18 ? aqui(mundo, f.coste) : 0 })), ...pasos.filter((p) => !(lejos && PASOS_PRESENCIALES.has(p) && !(escapada && p.startsWith('intimidad')))).map((p) => ({ id: p, nombre: p === 'romper' && pareja?.tipo === 'matrimonio' ? 'Pedir el divorcio' : p === 'finamistad' ? `Dejar de ser ${juntos(mundo, id)}` : p === 'mejoramigo' ? `Pedirle ser ${losMejores(mundo, id)}` : p === 'pelearse' ? `Pegarte con ${esHermano(mundo, id) ? (otro.sexo === 'mujer' ? 'tu hermana' : 'tu hermano') : otro.nombre}` : PASOS[p]!, clase: p === 'pelearse' ? 'roce' as const : 'paso' as const, coste: 0 }))]
    .filter((a) => (!hechas.includes(a.id) || vecesHecho(mundo, `con:${id}:${a.id}`) < (lejos ? 1 : REPITE[a.id] ?? 1)) && (!lleno || hechas.includes(a.id) || a.id === 'amistad' || a.id === 'mejoramigo' || PASOS_FINALES.has(a.id)) && !(estaPreso(mundo, id) && enPersona(a.id)) && !motivoDondeEstas(mundo, `con:${id}:${a.id}`))
    .map((a) => ({ ...a, falta: a.coste > 0 && mundo.datos.dinero.efectivo < a.coste }));
}
/** Lo que ya has hecho este año con esa persona. */
export const hechasCon = (mundo: Mundo, id: string): string[] => {
  const inicio = `con:${id}:`;
  return Object.keys(mundo.datos.energia.veces).filter((c) => c.startsWith(inicio)).map((c) => c.slice(inicio.length));
};

/** Este año ya habéis compartido todo lo que cabe. */
export const agotadas = (mundo: Mundo, id: string): boolean => hechasCon(mundo, id).filter((x) => x !== 'amistad' && x !== 'mejoramigo' && !PASOS_FINALES.has(x)).length >= topeCon(mundo, id);

export function probabilidad(mundo: Mundo, id: string, base: number, f: Pick<FichaAccion, 'atributo' | 'ayuda' | 'molesta'>): number {
  const yo = mundo.protagonistaId;
  const v = vinculoCon(mundo, id)!;
  const atributo = f.atributo ? (caracterDe(mundo, yo).atributos[f.atributo] - 50) / 220 : 0;
  const rasgos = (f.ayuda ?? []).filter((r) => tieneRasgo(mundo, yo, r)).length * 0.09;
  const molesta = (f.molesta ?? []).filter((r) => tieneRasgo(mundo, id, r)).length * 0.1, suya = edadDe(mundo, persona(mundo, id));
  // También cuenta cómo está cada uno, y que a los trece años casi nada de lo que digas suena bien.
  const animos = ((mundo.datos.animo[id]?.valor ?? 60) - 60) / 500 + ((mundo.datos.animo[yo]?.valor ?? 60) - 60) / 700, rebelde = suya >= 12 && suya < 18 && persona(mundo, id).progenitores.includes(yo) ? 0.1 : 0;
  return limitar(base + atributo + rasgos - molesta - rebelde + animos + viento(v.trato) + (v.cercania - 50) / 300 + compatibilidad(mundo, yo, id) / 180, 0.04, 0.97);
}

/** Algo reciente de su vida por lo que felicitarle. */
function noticiaDe(mundo: Mundo, id: string): string {
  const h = hitosDe(mundo, id).findLast((x) => mundo.anio - x.anio <= 1 && /^(Ascendió|Se casó|Terminó|Tuvo|Compró|Abrió|Se jubiló)/.test(x.texto))?.texto ?? '';
  return h.startsWith('Ascendió') ? ' por su ascenso' : h.startsWith('Se casó') ? ' por su boda' : h.startsWith('Terminó sus') ? ' por acabar los estudios' : h.startsWith('Tuvo') ? ' por el nacimiento'
    : h.startsWith('Compró') ? ' por la casa nueva' : h.startsWith('Abrió') ? ' por el negocio' : h.startsWith('Se jubiló') ? ' por la jubilación' : ' por su cumpleaños';
}
/** Lo que te contestaría si le preguntas de verdad. */
function comoVa(mundo: Mundo, id: string): string {
  const animo = mundo.datos.animo[id]?.valor ?? 60;
  return graveDe(mundo, id) ? 'Tiene miedo por su salud.' : mundo.datos.ocupaciones.de[id]?.empleo?.estado === 'paro' ? 'Le preocupa no encontrar trabajo.' : mundo.datos.riqueza[id]?.deudas ? 'Le quita el sueño el dinero.'
    : animo < 40 ? 'Está pasando una mala racha y no se lo había dicho a nadie.' : animo < 60 ? 'Va a días.' : animo < 80 ? 'Está bien, tranquil<o|a>.' : 'Está en uno de sus mejores momentos.';
}

/** Con un hermano o alguien de tu clase, y nunca un adulto con un menor, ni con mucha diferencia de edad de niños. En un mismo curso puede haber quien ya tenga 18. */
export function puedenPegarse(mundo: Mundo, id: string): boolean {
  const a = edadDe(mundo, protagonista(mundo)), b = edadDe(mundo, persona(mundo, id)), menor = Math.min(a, b);
  const clase = vinculoCon(mundo, id)?.papel === 'clase' && !esMiPareja(mundo, id);
  return (clase || esHermano(mundo, id)) && menor >= 4 && a < 75 && b < 75 && ((clase && Math.abs(a - b) <= 1) || menor >= 18 || (Math.max(a, b) < 18 && Math.abs(a - b) <= 4));
}

const esHermano = (mundo: Mundo, id: string) => grado(mundo, mundo.protagonistaId, id)?.join() === '1,1';

/** Una pelea con un hermano o en clase: quién sale peor parado, y lo que queda después. */
function pelearse(ctx: Contexto, otro: Persona, conQue: string, donde: Zona) {
  const g = golpe(conQue), z = ZONAS[donde], fuerte = g.dano + z.dano;
  const { mundo, azar } = ctx, yo = protagonista(mundo), v = vinculoCon(mundo, otro.id)!, edad = edadDe(mundo, yo), adultos = edad >= 18, clase = !esHermano(mundo, otro.id), quien = clase ? '' : otro.sexo === 'mujer' ? 'tu hermana ' : 'tu hermano ';
  const fuerza = (id: string) => caracterDe(mundo, id).atributos.fisico ?? 50, p = limitar(0.5 + (fuerza(yo.id) - fuerza(otro.id)) / 160 + (adultos ? 0 : (edad - edadDe(mundo, otro)) / 12) + g.ventaja, 0.12, 0.88), sale = azar.decimal();
  const como = sale < p * 0.8 ? 'ganas' : sale > 1 - (1 - p) * 0.8 ? 'pierdes' : 'tablas', dano = adultos ? 5 : 2;
  cambiar(mundo, otro.id, (adultos ? -24 : -12) - fuerte);
  tocar(v.trato, adultos ? { roce: 40, respeto: -18, confianza: -15 } : { roce: 18, respeto: -6 });
  ctx.emitir('persona.efecto', { personaId: yo.id, salud: como === 'ganas' ? -1 : -dano, felicidad: adultos ? -8 : -4 });
  ctx.emitir('persona.efecto', { personaId: otro.id, salud: -(como === 'pierdes' ? 1 : dano) - (adultos ? fuerte / 2 : fuerte / 4), felicidad: -6 });
  const texto = `Te has pegado con ${quien}{persona}${clase ? ' a la salida de clase' : ''}. ${g.cuenta} ${z.en}. ${{ ganas: 'Has salido mejor parad[o|a], y aun así no te sientes ganador[|a].', pierdes: 'Has salido perdiendo, y con un buen golpe.', tablas: 'Nadie ha ganado: los dos habéis acabado con moratones.' }[como]}`;
  ctx.emitir('diario.anotar', { texto, tipo: clase ? 'amistad' : 'familia', personas: [otro.id], importante: true });
  // En casa, cuando hay padres, se entera todo el mundo.
  const padres = clase ? [] : yo.progenitores.filter((x) => otro.progenitores.includes(x) && !persona(mundo, x).fallecimiento && vinculoCon(mundo, x));
  for (const x of padres) cambiar(mundo, x, adultos ? -6 : -3);
  if (padres.length) ctx.emitir('diario.anotar', { texto: adultos ? 'En la familia no se habla de otra cosa, y a nadie le ha hecho gracia.' : 'Os han castigado a los dos sin salir. Da igual quién empezara.', tipo: 'familia', personas: padres, menor: true });
  ctx.emitir('decision.plantear', {
    origen: 'vinculos', sucesoId: `${clase ? 'peleaclase' : 'pelea'}:${otro.id}`, personaId: otro.id, espera: true, texto: `Ha pasado un rato desde la pelea con ${otro.nombre}. ${clase ? 'Os habéis vuelto a cruzar en el pasillo, y la gente está mirando.' : 'Estáis cada uno en una punta de la casa.'}`,
    opciones: [{ id: 'perdon', texto: 'Ir a pedirle perdón' }, { id: 'hielo', texto: 'Llevarle hielo sin decir nada' }, { id: 'callar', texto: 'Hacer como si nada' }, { id: 'culpar', texto: 'Decirle que se lo ha buscado', detalle: 'Empeorará las cosas' }],
  });
  if (clase) ctx.emitir('colegio.pelea', { personaId: otro.id, ...(fuerte >= 4 && { fuerte: true as const }) });
}
/** Antes de pegar se elige con qué, y después, dónde. Hasta el último momento se puede parar. */
export function plantearGolpe(ctx: Contexto, id: string, antes = '') {
  const { mundo } = ctx, otro = persona(mundo, id), edad = edadDe(mundo, protagonista(mundo));
  ctx.emitir('decision.plantear', {
    origen: 'vinculos', sucesoId: `golpe${esHermano(mundo, id) ? '' : 'clase'}:${id}`, personaId: id, espera: true, ya: true, texto: `${antes || `${otro.nombre} y tú estáis cara a cara.`} ¿Qué haces?`,
    opciones: [...(Object.keys(GOLPES) as GolpeId[]).filter((g) => edad >= (golpe(g).edad ?? 0)).map((g) => ({ id: g, texto: GOLPES[g].nombre })), { id: 'parar', texto: 'Pensarlo mejor y parar', detalle: 'Nadie saldrá con un golpe' }],
  });
}
function elegirGolpe(ctx: Contexto, id: string, que: string) {
  const { mundo } = ctx, v = vinculoCon(mundo, id);
  if (!v || persona(mundo, id).fallecimiento) return;
  if (que === 'parar') {
    cambiar(mundo, id, -3); tocar(v.trato, { roce: 5 });
    ctx.emitir('persona.aprende', { personaId: mundo.protagonistaId, atributos: { disciplina: 0.5 } });
    return ctx.emitir('diario.anotar', { texto: 'Estabas a punto de pegarte con {persona} y has bajado los brazos. Ha costado más que seguir.', tipo: esHermano(mundo, id) ? 'familia' : 'amistad', personas: [id] });
  }
  ctx.emitir('decision.plantear', {
    origen: 'vinculos', sucesoId: `zona${esHermano(mundo, id) ? '' : 'clase'}:${id}:${que}`, personaId: id, espera: true, ya: true, texto: `${golpe(que).nombre} a ${persona(mundo, id).nombre}. ¿Dónde le das?`,
    opciones: golpe(que).zonas.map((z) => ({ id: z, texto: ZONAS[z].nombre, ...(ZONAS[z].detalle && { detalle: ZONAS[z].detalle }) })),
  });
}

function trasLaPelea(ctx: Contexto, id: string, que: string) {
  const { mundo, azar } = ctx, v = vinculoCon(mundo, id);
  if (!v || persona(mundo, id).fallecimiento) return;
  const nota = (texto: string, felicidad: number) => { ctx.emitir('diario.anotar', { texto, tipo: esHermano(mundo, id) ? 'familia' : 'amistad', personas: [id] }); ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad }); };
  if (que === 'perdon' && azar.ocurre(conSuerte(mundo, limitar(0.6 + sintonia(mundo, id) * 0.15 - (tieneRasgo(mundo, id, 'rencoroso') ? 0.3 : 0), 0.15, 0.9)))) { cambiar(mundo, id, 11); tocar(v.trato, { roce: -20 }); return nota('Le has pedido perdón a {persona}. Ha tardado en contestar, pero ha reconocido que también se había pasado.', 4); }
  if (que === 'perdon') { cambiar(mundo, id, 2); return nota('Le has pedido perdón a {persona}. Ha dicho que ahora no.', -2); }
  if (que === 'hielo') { cambiar(mundo, id, 7); tocar(v.trato, { roce: -10 }); return nota('Le has llevado hielo a {persona} y te has sentado a su lado. No habéis dicho nada, y ha servido.', 2); }
  if (que === 'culpar') { cambiar(mundo, id, -10); tocar(v.trato, { roce: 18, respeto: -8 }); return nota('Le has dicho a {persona} que se lo ha buscado. Se ha ido sin mirar atrás.', -3); }
  nota('{persona} y tú habéis hecho como si nada. El tema sigue ahí, encima de la mesa.', -1);
}

function darPaso(ctx: Contexto, paso: string, otro: Persona, objeto?: number) {
  const { mundo, azar } = ctx;
  const yo = protagonista(mundo);
  const v = vinculoCon(mundo, otro.id)!;
  const pareja = parejaActual(mundo, yo.id);
  const contar = (texto: string, felicidad: number, importante = true) => {
    ctx.emitir('diario.anotar', { texto, importante, tipo: paso === 'alejarse' || paso === 'amistad' || paso === 'finamistad' ? 'amistad' : 'amor', personas: [otro.id] });
    ctx.emitir('persona.efecto', { personaId: yo.id, felicidad });
  };
  switch (paso) {
    case 'cuidar':
      cambiar(mundo, otro.id, 15);
      ctx.emitir('salud.cuidar', { personaId: otro.id });
      ctx.emitir('persona.efecto', { personaId: otro.id, felicidad: 6 });
      ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: 1 });
      return ctx.emitir('diario.anotar', { texto: azar.elegir(['Has acompañado a {persona} a cada cita con el médico.', 'Has pasado muchas tardes con {persona}. A ratos, hasta os habéis reído.', 'Le has llevado comida casera a {persona} y te has quedado hasta que se ha dormido.']), tipo: 'salud', personas: [otro.id], menor: true });
    case 'amistad': {
      const { atributos } = caracterDe(mundo, yo.id);
      const posible = 0.2 + (v.cercania - PEDIR_AMISTAD) / 45 + (atributos.carisma - 50) / 200 + compatibilidad(mundo, yo.id, otro.id) / 100 + porRasgos(mundo, yo.id, 'conocer') / 2;
      if (!azar.ocurre(conSuerte(mundo, limitar(posible, 0.08, 0.95)))) {
        cambiar(mundo, otro.id, -2);
        return contar(azar.elegir(['Le has pedido a {persona} que seáis amigos. Ha dicho que apenas os conocéis.', 'Le has pedido a {persona} que seáis amigos y ha cambiado de tema. Quizá más adelante.']), -3, false);
      }
      if (v.maxima < AMIGO || v.fin !== undefined) v.amigos = mundo.anio;
      delete v.distante;
      delete v.fin;
      // Dar el paso acerca: a unos más que a otros, pero a todos.
      v.cercania = redondear(limitar(Math.max(AMIGO, v.cercania + 4) + (4 + azar.decimal() * 6) * abre(mundo, otro.id)));
      v.maxima = Math.max(v.maxima, v.cercania);
      notar(v.trato, 10);
      return contar(`Le has pedido a {persona} que seáis ${juntos(mundo, otro.id)} y te ha dicho que sí. Os habéis acercado bastante.`, 5);
    }
    case 'mejoramigo': {
      const posible = 0.45 + (v.cercania - MEJORES.pedir) / 60 + compatibilidad(mundo, yo.id, otro.id) / 100 + (v.trato.confianza - 60) / 200;
      return serMejores(ctx, otro.id, azar.ocurre(conSuerte(mundo, limitar(posible, 0.15, 0.92))), true);
    }
    case 'volver':
    case 'salir': {
      const quiere = atrae(mundo, otro.id, yo);
      const exito = quiere && azar.ocurre(conSuerte(mundo, probabilidad(mundo, otro.id, 0.12 + v.quimica / 160 + (aparienciaDe(mundo, yo.id) - 50) / 260, { atributo: 'carisma', ayuda: ['valiente', 'alegre'], ...(paso === 'volver' && { molesta: ['rencoroso', 'desconfiado'] }) })));
      if (paso === 'volver') {
        if (!exito) { cambiar(mundo, otro.id, -3); return contar(quiere ? 'Le has propuesto a {persona} volver a intentarlo. Dice que prefiere guardar el buen recuerdo.' : 'Le has propuesto a {persona} volver. Ya no siente lo mismo.', -8); }
        emparejar(ctx, yo.id, otro.id);
        delete v.vida; delete v.distante;
        v.cercania = Math.max(v.cercania, 52);
        cambiar(mundo, otro.id, 14);
        tocar(v.trato, { roce: -20, confianza: 6 });
        return contar('{persona} y tú volvéis a estar juntos. Esta vez, dicen los dos, será distinto.', 15);
      }
      if (!exito) {
        cambiar(mundo, otro.id, -4);
        return contar(quiere ? 'Le has pedido salir a {persona}. Te ha dicho que no, con cariño.' : 'Le has pedido salir a {persona}. Te aprecia, pero no de esa manera.', -7);
      }
      emparejar(ctx, yo.id, otro.id);
      delete v.vida;
      cambiar(mundo, otro.id, 20);
      return contar('Le has pedido salir a {persona} y te ha dicho que sí antes de que acabaras la frase.', 14);
    }
    case 'convivir':
    case 'casarse': {
      const boda = paso === 'casarse';
      const base = boda ? (pareja!.tipo === 'noviazgo' ? 0.2 : 0.55) : 0.55;
      const anillo = boda && objeto != null ? tusAnillos(mundo).find((o) => o.id === objeto) : undefined, con = anillo ? ` con un anillo: ${objetoPorId(anillo.ficha).nombre.toLowerCase()}` : '';
      if (boda && objeto != null && !anillo) throw new Error('Ese anillo no es tuyo');
      if (!azar.ocurre(probabilidad(mundo, otro.id, base + (v.cercania - 60) / 120 + (anillo ? porAnillo(mundo, anillo) : 0), {}))) {
        if (v.cercania >= 50 && azar.ocurre(0.6)) return contar(boda ? `Le has pedido matrimonio a {persona}${con}. Te ha dicho que es pronto, y que se lo vuelvas a pedir.${anillo ? ' El anillo vuelve a su caja.' : ''}` : 'Le has propuesto a {persona} vivir juntos. Le apetece, pero todavía no.', -3);
        cambiar(mundo, otro.id, -8);
        return contar(boda ? `Le has pedido matrimonio a {persona}${con}. Te ha dicho que no.${anillo ? ' Te ha devuelto la caja sin abrirla del todo.' : ''}` : 'Le has propuesto a {persona} vivir juntos. Ha dicho que cada uno en su casa se está muy bien.', -8);
      }
      cambiar(mundo, otro.id, 12);
      if (boda) {
        if (anillo) {
          contar(`Le has pedido matrimonio a {persona}${con}${anillo.de ? `, el que era de ${anillo.de}` : ''}. Le queda perfecto. O eso dice, y no piensa quitárselo.`, 3);
          cambiar(mundo, otro.id, 4);
          ctx.emitir('objeto.entregar', { id: anillo.id, personaId: otro.id });
        }
        return ctx.emitir('pareja.promete', { con: otro.id });
      }
      avanzarPareja(ctx, pareja!, 'convivencia');
      return ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: 10 });
    }
    case 'romper':
      terminarPareja(ctx, pareja!, 'ruptura');
      cambiar(mundo, otro.id, -30);
      return ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: -Math.round(v.cercania / 6) - 3 });
    case 'finamistad': {
      delete v.mejor;
      const amigos = juntos(mundo, otro.id), unidos = v.cercania >= 75;
      const malas = v.trato.roce > 40 || azar.ocurre(['rencoroso', 'impulsivo'].some((r) => tieneRasgo(mundo, otro.id, r)) ? 0.55 : 0.12);
      v.fin = mundo.anio;
      v.cercania = Math.min(v.cercania, malas ? 8 : 20);
      if (malas) { v.enemistad = true; tocar(v.trato, { roce: 30, confianza: -15 }); } else tocar(v.trato, { confianza: -10 });
      // A quien ves a diario lo vas a seguir viendo.
      if (!v.papel) v.distante = true;
      ctx.emitir('persona.efecto', { personaId: otro.id, felicidad: unidos ? -8 : -4 });
      return contar(malas ? `Le has dicho a {persona} que vuestra amistad llega hasta aquí. Se ha enfadado mucho: ya no sois ${amigos}, y estáis a malas.`
        : unidos ? `Le has dicho a {persona} que prefieres dejar de ser ${amigos}. No se lo esperaba, y le ha dolido.`
          : azar.elegir([`Le has dicho a {persona} que prefieres que dejéis de ser ${amigos}. Lo ha entendido, o eso ha dicho.`, `{persona} y tú habéis dejado de ser ${amigos}. Ha sido una conversación corta y tranquila.`]), unidos ? -6 : -3);
    }
    case 'alejarse':
      delete v.mejor;
      v.distante = true;
      v.cercania = Math.min(v.cercania, 12);
      return contar('Has cortado el contacto con {persona}.', -2, false);
    case 'pelearse':
      return plantearGolpe(ctx, otro.id);
    default:
      ctx.emitir('paso.dado', { paso, personaId: otro.id });
  }
}


const fueAmigo = (v: Vinculo) => v.maxima >= AMIGO;
/** La amistad que ya no se sostiene, si la hay. */
export const amistadRota = (mundo: Mundo): string | undefined => amistades(mundo)
  .filter((id) => { const v = vinculoCon(mundo, id)!; return fueAmigo(v) && v.cercania < FIN_AMISTAD && v.fin === undefined && !bloqueado(mundo, id) && afinidad(mundo, mundo.protagonistaId, id) === null; })
  .sort((a, b) => vinculoCon(mundo, a)!.cercania - vinculoCon(mundo, b)!.cercania)[0];

/** Una amistad que se ha dejado morir se termina hablando. Una al año como mucho, para que no se acumulen. */
function seAcaba(ctx: Contexto) {
  const { mundo, azar } = ctx, id = amistadRota(mundo);
  if (!id || edadDe(mundo, protagonista(mundo)) < 6) return;
  const v = vinculoCon(mundo, id)!, { nombre } = persona(mundo, id), sin = mundo.anio - (v.accion ?? v.desde), amigos = juntos(mundo, id);
  const texto = v.enemistad || v.trato.roce > 40
    ? azar.elegir([`${nombre} te ha dicho que hasta aquí. Demasiadas cosas feas entre vosotros como para seguir llamándoos ${amigos}.`, `Después de lo que ha pasado entre vosotros, ${nombre} no quiere seguir siendo tu amig${persona(mundo, id).sexo === 'mujer' ? 'a' : 'o'}.`])
    : azar.elegir([
      `${nombre} te ha escrito un mensaje largo. Dice que hace mucho que solo os felicitáis los cumpleaños, y que eso ya no es ser ${amigos}.`,
      `Te has cruzado con ${nombre} y os habéis quedado sin tema en un minuto. «Ya no somos ${amigos}, ¿verdad?», te ha dicho.`,
      ...(sin >= 2 ? [`Hace ${sin} años que no hacéis nada juntos. ${nombre} se ha cansado de ser siempre quien llama.`] : []),
    ]);
  ctx.emitir('decision.plantear', {
    origen: 'vinculos', sucesoId: `fin:${id}`, personaId: id, espera: true, texto,
    opciones: [{ id: 'aceptar', texto: 'Aceptar que se ha acabado' }, { id: 'arreglar', texto: 'Pedirle perdón e intentar arreglarlo' }, { id: 'reprochar', texto: 'Decirle que la culpa es suya' }],
  });
}

function despedirAmistad(ctx: Contexto, id: string, que: string) {
  const { mundo, azar } = ctx, v = vinculoCon(mundo, id);
  if (!v) return;
  const nota = (texto: string, felicidad: number) => {
    ctx.emitir('diario.anotar', { texto, importante: true, tipo: 'amistad', personas: [id] });
    ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad });
  };
  if (que === 'arreglar' && azar.ocurre(conSuerte(mundo, limitar(0.12 + sintonia(mundo, id) * 0.12 + (v.trato.confianza - 40) / 250 - v.trato.roce / 200 - (v.enemistad ? 0.1 : 0), 0.04, 0.4)))) {
    delete v.enemistad;
    v.accion = mundo.anio;
    tocar(v.trato, { roce: -20, confianza: 4 });
    cambiar(mundo, id, 16);
    return nota('Le has pedido perdón a {persona} y te ha dado otra oportunidad. Habéis quedado el jueves, y esta vez no vale cancelar.', 4);
  }
  v.fin = mundo.anio;
  v.cercania = Math.min(v.cercania, que === 'reprochar' ? 8 : 20);
  if (que === 'reprochar') { v.enemistad = true; tocar(v.trato, { roce: 35, respeto: -10 }); }
  // A quien ves a diario lo vas a seguir viendo.
  if (!v.papel) v.distante = true;
  const amigos = juntos(mundo, id);
  nota(que === 'reprochar' ? `Le has dicho a {persona} que la culpa es suya. Ya no sois ${amigos}, y encima estáis a malas.`
    : que === 'arreglar' ? `Le has pedido perdón a {persona}, pero llegas tarde. Ya no sois ${amigos}.`
      : `{persona} y tú habéis dejado de ser ${amigos}. Os habéis deseado suerte.`, que === 'aceptar' ? -4 : -6);
}

export const vinculos: Sistema = {
  id: 'vinculos',

  iniciar: ({ mundo }) => void (mundo.datos.vinculos = { con: {}, compania: 0, ultimoIntento: null }),

  poblar(ctx) {
    const { mundo } = ctx;
    for (const p of Object.values(mundo.personas)) {
      if (p.id === mundo.protagonistaId || p.fallecimiento) continue;
      if (grupoDe(mundo, p.id) === 'familia') unir(ctx, p.id);
    }
  },

  olvida: ({ mundo }, id) => void delete mundo.datos.vinculos.con[id],

  anual(ctx) {
    const { mundo, azar } = ctx;
    const yo = protagonista(mundo);
    if (yo.fallecimiento) return;
    const datos = mundo.datos.vinculos;

    for (const id of vivos(mundo)) {
      const v = datos.con[id]!;
      const olvida = tieneRasgo(mundo, id, 'rencoroso') ? 0.9 : tieneRasgo(mundo, id, 'tranquilo') || tieneRasgo(mundo, id, 'leal') ? 0.58 : 0.72;
      pasarAnioTrato(v.trato, v.cercania, Math.min(100, hechasCon(mundo, id).length * 34), olvida, reputacionDe(mundo));
      const grupo = grupoDe(mundo, id);
      // Con la pareja y los amigos, los años sin hacer nada juntos pesan cada vez más.
      const olvido = grupo === 'familia' || (grupo === 'amistad' && v.papel) ? 0 : Math.min(DESCUIDO.tope, Math.max(0, mundo.anio - (v.accion ?? v.desde) - DESCUIDO.desde) * DESCUIDO[grupo === 'pareja' ? 'pareja' : 'amistad']);
      const meta = Math.max(5, base(mundo, id) - olvido - v.trato.roce * 0.25 + v.trato.contacto * 0.06);
      // Lo que no se cuida se enfría; tras un año de atención, apenas se nota.
      const cuidado = v.accion === mundo.anio - 1;
      // Con quien ves a diario, la amistad se mantiene casi sola.
      const ritmo = v.cercania > meta ? (cuidado ? 0.02 : v.papel ? 0.05 : 0.1) : v.papel ? 0.2 : 0.12;
      // El tiempo solo no hace amigos.
      const tope = grupo === 'amistad' && v.cercania < AMIGO ? CASI_AMIGO : 100;
      v.cercania = redondear(limitar(v.cercania + (meta - v.cercania) * ritmo + azar.normal(1.5), 0, tope));
      v.maxima = Math.max(v.maxima, v.cercania);

      if (grupo === 'amistad') {
        const suya = edadDe(mundo, persona(mundo, id));
        // La de quien tiene pareja o hijos con nombre la llevan otros sistemas.
        if (suya >= 20 && !parejaActual(mundo, id) && (v.vida || (v.cercania < AMIGO && !hijosDe(mundo, id).some((h) => !h.progenitores.includes(yo.id))))) {
          v.vida ??= { pareja: false, hijos: 0 };
          const empieza = !v.vida.pareja && azar.ocurre(suya < 40 ? 0.09 : 0.03), termina = !empieza && v.vida.pareja && azar.ocurre(0.03);
          if (empieza || termina) v.vida.pareja = empieza;
          const nace = v.vida.pareja && suya < 42 && v.vida.hijos < 3 && azar.ocurre(0.08);
          seguirVida(persona(mundo, id), v.vida, mundo.anio, caracterDe(mundo, id).atraccion, { termina, nace, boda: empieza && azar.ocurre(0.55) }, (texto) => apuntarHito(mundo, id, texto));
        }
        const ex = afinidad(mundo, yo.id, id) !== null;
        if (bloqueado(mundo, id)) v.distante = true;
        // Quien fue amigo tuyo no desaparece sin más: antes hay una conversación.
        if (v.cercania < 18 && !v.enemistad && !v.distante && !v.papel && (ex || v.fin !== undefined || !fueAmigo(v))) {
          if (v.maxima >= 55 || ex || !archivar(ctx, id)) v.distante = true;
        }
      }
    }

    seAcaba(ctx);
    mejoresAlAnio(ctx);

    const edad = edadDe(mundo, yo);
    const ocasion = edad < 4 ? 0 : edad < 13 ? 0.45 : edad < 26 ? 0.5 : edad < 60 ? 0.22 : 0.14;
    const facilidad = Math.max(0.3, 0.6 + caracterDe(mundo, yo.id).atributos.carisma / 125 + porRasgos(mundo, yo.id, 'conocer') * 1.5);
    if (azar.ocurre(conSuerte(mundo, ocasion * facilidad, ocasion ? undefined : 0))) {
      const nuevo = presentar(ctx, azar.entero(28, 48));
      ctx.emitir('diario.anotar', { texto: 'Has conocido a {persona}. Habéis congeniado.', tipo: 'amistad', personas: [nuevo.id], menor: true });
    }

    const cercanos = vivos(mundo).filter((id) => datos.con[id]!.cercania >= 55).length;
    datos.compania = cercanos === 0 ? -12 : Math.min(6, cercanos - 2);
  },

  escucha: {
    'vinculo.cambia'(ctx, { personaId, cercania: puntos, suceso }) {
      if (!vinculoCon(ctx.mundo, personaId)) return;
      // Lo mismo no deja la misma huella en todo el mundo, ni todos los días.
      const cercania = redondear(puntos * (0.7 + ctx.azar.decimal() * 0.6) * (puntos > 0 ? abre : sentida)(ctx.mundo, personaId));
      // Con quien nunca has hecho nada, un suceso acerca, pero no basta para ser amigos.
      if (suceso && sinAmistad(ctx.mundo, personaId) && vinculoCon(ctx.mundo, personaId)!.accion === undefined) return cambiar(ctx.mundo, personaId, cercania, CASI_AMIGO);
      tratar(ctx, personaId, cercania);
    },

    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) {
      if (origen === 'vinculos' && sucesoId.startsWith('golpe')) elegirGolpe(ctx, sucesoId.split(':')[1]!, opcionId);
      if (origen === 'vinculos' && sucesoId.startsWith('zona')) { const [, id, que] = sucesoId.split(':') as [string, string, string]; if (vinculoCon(ctx.mundo, id) && !persona(ctx.mundo, id).fallecimiento) pelearse(ctx, persona(ctx.mundo, id), que, opcionId as Zona); }
      if (origen === 'vinculos' && sucesoId.startsWith('pelea')) trasLaPelea(ctx, sucesoId.split(':')[1]!, opcionId);
      if (origen === 'vinculos' && sucesoId.startsWith('mejor:')) { const id = sucesoId.slice(6); if (vinculoCon(ctx.mundo, id) && !persona(ctx.mundo, id).fallecimiento) serMejores(ctx, id, opcionId === 'si' && mejoresAmigos(ctx.mundo).length < MEJORES.maximo, false); }
      if (origen === 'vinculos' && sucesoId.startsWith('fin:')) despedirAmistad(ctx, sucesoId.slice(4), opcionId);
    },

    'familia.nace'(ctx, { personaId }) {
      if (grupoDe(ctx.mundo, personaId) === 'familia') unir(ctx, personaId);
    },

    'pareja.empieza'(ctx, { a, b }) {
      for (const id of [a, b]) {
        if (id !== ctx.mundo.protagonistaId && grupoDe(ctx.mundo, id) === 'familia' && !vinculoCon(ctx.mundo, id)) unir(ctx, id, 28);
      }
    },

    'pareja.termina'(ctx, { a, b, motivo }) {
      const { mundo } = ctx;
      if (motivo !== 'ruptura') return;
      const yo = mundo.protagonistaId;
      if (a === yo || b === yo) {
        const v = vinculoCon(mundo, a === yo ? b : a);
        if (v) v.cercania = Math.min(v.cercania, 35);
        // Con su familia se pierde el trato poco a poco.
        for (const id of Object.keys(mundo.datos.vinculos.con)) if (/^ex(suegr|cuñ|hijastr)/.test(afinidad(mundo, yo, id) ?? '')) { const w = vinculoCon(mundo, id)!; w.cercania = Math.min(w.cercania, 24); }
        return;
      }
      // Quien entró en la familia por esa pareja sale de la historia, salvo que tenga hijos en ella.
      const nombre = { [a]: persona(mundo, a).nombre, [b]: persona(mundo, b).nombre };
      for (const id of [a, b]) {
        // Puede haberse ido ya junto con la otra persona.
        if (!mundo.personas[id]) continue;
        const v = vinculoCon(mundo, id);
        // A quien ya tratabas por tu cuenta lo sigues tratando.
        if (esFamilia(mundo, id) || (v && (v.papel || v.conoces || v.maxima >= AMIGO))) continue;
        if (Object.values(mundo.personas).some((p) => p.progenitores.includes(id))) { if (v) { v.distante = true; v.cercania = Math.min(v.cercania, 17); } continue; }
        const conocia = nombre[id === a ? b : a]!;
        if (!v) mundo.datos.vinculos.con[id] = { cercania: 10, maxima: 10, desde: mundo.anio, quimica: ctx.azar.entero(0, 100), trato: tratoInicial(10), ajena: conocia }; else v.ajena = conocia;
        archivar(ctx, id);
      }
    },

    'gente.buscar'(ctx) {
      const { mundo, azar } = ctx;
      const motivo = motivoNoBuscar(mundo);
      if (motivo) throw new Error(motivo);
      hacer(ctx, SALIR);
      const c = caracterDe(mundo, mundo.protagonistaId);
      const exito = limitar(0.45 + c.atributos.carisma / 230 + c.atributos.carisma / 500 + porRasgos(mundo, mundo.protagonistaId, 'conocer') + (aparienciaDe(mundo, mundo.protagonistaId) - 50) / 500, 0.15, 0.95);
      ctx.emitir('persona.aprende', { personaId: mundo.protagonistaId, atributos: { carisma: 0.6 }, habilidad: ['social', 0.8]});
      if (!azar.ocurre(conSuerte(mundo, exito + porReputacion(mundo) + porFama(mundo) * 0.7 - (100 - dominioAqui(mundo)) * 0.003))) {
        ctx.emitir('diario.anotar', { texto: 'Has salido a conocer gente, pero no has encajado con nadie.', tipo: 'amistad', menor: true });
        return ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: -2 });
      }
      const nuevo = presentar(ctx, azar.entero(38, 56));
      ctx.emitir('diario.anotar', { texto: 'Has salido a conocer gente y has dado con {persona}. Habéis quedado en volver a veros.', tipo: 'amistad', personas: [nuevo.id], menor: true });
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 4 });
    },

    'gente.reencontrar'(ctx, { personaId }) {
      const { mundo, azar } = ctx, motivo = motivoNoReencontrar(mundo, personaId), yo = mundo.protagonistaId;
      if (motivo) throw new Error(motivo);
      const { v, p, desde } = mundo.datos.pasado.gente[personaId]!, anios = mundo.anio - desde;
      hacer(ctx, LOCALIZAR(personaId));
      if (!azar.ocurre(conSuerte(mundo, limitar(0.42 + v!.maxima / 130 - anios / 130 + porReputacion(mundo) - (v!.enemistad ? 0.4 : 0), 0.08, 0.92)))) {
        ctx.emitir('persona.efecto', { personaId: yo, felicidad: -1.5 });
        return ctx.emitir('diario.anotar', { texto: `Has escrito a ${p.nombre}${deDonde(v!)}. ${azar.elegir(['Te ha contestado con un emoticono y nada más.', 'No ha habido respuesta.', 'Te ha dicho que a ver si un día, y ahí se ha quedado.'])}`, tipo: 'amistad', menor: true });
      }
      const ahora = reencontrar(ctx, personaId, undefined, limitar(Math.round(v!.maxima * 0.75), 28, 50));
      delete ahora.enemistad;
      ctx.emitir('persona.efecto', { personaId: yo, felicidad: 5 });
      ctx.emitir('diario.anotar', { texto: `Has vuelto a hablar con {persona}${deDonde(ahora)}${anios > 1 ? `, después de ${anios} años` : ''}. ${azar.elegir(['Teníais mucho que contaros.', 'Se acordaba de todo, incluso de lo que preferías olvidar.', 'La conversación ha seguido casi donde la dejasteis.'])}`, tipo: 'amistad', personas: [personaId] });
    },

    'gente.quedar'(ctx, { grupo }) {
      const { mundo, azar } = ctx, motivo = motivoNoQuedar(mundo, grupo), yo = protagonista(mundo), edad = edadDe(mundo, yo);
      if (motivo) throw new Error(motivo);
      const parte = hacer(ctx, QUEDAR(grupo)), { carisma } = caracterDe(mundo, yo.id).atributos, cunde = alEstrechar(mundo);
      ctx.emitir('persona.aprende', { personaId: yo.id, atributos: { carisma: 0.6 * parte }, habilidad: ['liderazgo', 1 * parte] });
      const nuevos: string[] = [], incomodos: string[] = [];
      for (const id of cuadrilla(mundo, grupo)) {
        const antes = sinAmistad(mundo, id), v = vinculoCon(mundo, id)!, era = v.cercania;
        v.accion = mundo.anio;
        // Con la familia y con los amigos, un día juntos une a todos, salvo a quien siga muy enfadado contigo.
        const enPaz = (grupo === 'familia' || grupo === 'amigos') && v.trato.roce < 45 && !v.enemistad, puntos = Math.max(enPaz ? 4.5 : -4, (4 + carisma / 25 + compatibilidad(mundo, yo.id, id) / 8) * abre(mundo, id) + gustoPor(mundo, id, 'juntos', `grupo:${grupo}`) * 7 + azar.normal(2.5));
        cambiar(mundo, id, puntos > 0 ? puntos * parte * cunde * (lejosDeTi(mundo, id) ? 0.6 : 1) : puntos);
        if (enPaz) alMenos(v, era, BUEN_RATO * parte);
        if (puntos <= -1.5) incomodos.push(id);
        if (antes && !sinAmistad(mundo, id)) nuevos.push(id);
      }
      ctx.emitir('diario.anotar', { texto: azar.elegir(PLANES[grupo].filter(([, hasta]) => edad <= hasta))[0], tipo: grupo === 'familia' ? 'familia' : 'amistad', menor: true });
      if (incomodos.length) ctx.emitir('diario.anotar', { texto: `No todo el mundo lo ha pasado bien: ${incomodos.slice(0, 3).map((id) => persona(mundo, id).nombre).join(', ').replace(/, ([^,]*)$/, ' y $1')} se ${incomodos.length === 1 ? 'ha ido' : 'han ido'} antes y con mala cara.`, tipo: grupo === 'familia' ? 'familia' : 'amistad', personas: incomodos, menor: true });
      if (nuevos.length) ctx.emitir('diario.anotar', { texto: `Del plan has salido con ${nuevos.length === 1 ? 'una amistad nueva' : 'amistades nuevas'}: ${nuevos.map((id) => persona(mundo, id).nombre).join(', ').replace(/, ([^,]*)$/, ' y $1')}.`, tipo: 'amistad', personas: nuevos });
      ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: 5 * parte });
    },

    'accion.elegida'(ctx, { accionId, personaId, objeto }) {
      const { mundo, azar } = ctx;
      const accion = accionesCon(mundo, personaId).find((a) => a.id === accionId);
      if (!accion) throw new Error('Ahora no puedes hacer eso');
      // La primera es la que más une; las siguientes del mismo año, menos.
      const parte = REPETIDO[Math.min(hechasCon(mundo, personaId).length, REPETIDO.length - 1)]!;
      hacer(ctx, { clave: `con:${personaId}:${accionId}`, coste: accion.coste, porAnio: REPITE[accionId] ?? 1 });
      if (accion.coste) ctx.emitir('dinero.mueve', { concepto: 'Planes con los tuyos', importe: -accion.coste });
      const v = vinculoCon(mundo, personaId)!;
      v.accion = mundo.anio;
      const ficha = ACCIONES.find((a) => a.id === accionId);
      if (!ficha) return darPaso(ctx, accionId, persona(mundo, personaId), objeto);
      // A cada cual le sienta a su manera: lo que a uno le acerca, a otro le incomoda.
      const gusta = gustoPor(mundo, personaId, ficha.clase, ficha.id), p = limitar(probabilidad(mundo, personaId, ficha.base, ficha) + (gusta < 0 ? gusta * 0.38 : gusta * 0.16), 0.03, 0.98), sale = azar.decimal(), salio = sale < p ? 'bien' : sale < p + (1 - p) * 0.5 ? 'regular' : 'mal';
      const r: ResultadoAccion = salio === 'regular' ? { cercania: ficha.bien.cercania > 0 ? redondear(ficha.bien.cercania * (0.14 + gusta * 0.32)) : ficha.duele ?? 0, ...(ficha.duele && ficha.bien.trato && { trato: ficha.bien.trato }), textos: ficha.regular } : ficha[salio];
      const suerte = 0.75 + azar.decimal() * 0.55, puntos = redondear(r.cercania > 0 ? r.cercania * (1 + gusta * 0.6) * abre(mundo, personaId) * suerte : r.cercania * (1 - gusta * 0.4) * sentida(mundo, personaId) * suerte);
      const senal = salio === 'bien' && gusta > 0.45 && r.cercania > 0 ? LE_ENCANTA : salio === 'mal' && gusta < -0.35 && !ficha.duele ? NO_LE_VA : null;
      ctx.emitir('diario.anotar', {
        texto: azar.elegir(r.textos).replace('{noticia}', noticiaDe(mundo, personaId)).replace('{estado}', comoVa(mundo, personaId)) + (senal ? ` ${senal[Math.floor(suerte * 100) % senal.length]}` : ''), menor: true, personas: [personaId],
        tipo: ({ pareja: 'amor', familia: 'familia', amistad: 'amistad' } as const)[grupoDe(mundo, personaId)],
      });
      const era = v.cercania;
      tratar(ctx, personaId, puntos > 0 ? puntos * parte : puntos);
      if (salio === 'bien' && puntos > 0) alMenos(v, era);
      if (r.trato) tocar(v.trato, r.trato);
      if (r.quimica && !esMiPareja(mundo, personaId)) v.quimica = limitar(v.quimica + r.quimica);
      if (salio === 'bien' && ficha.ensena && persona(mundo, personaId).progenitores.includes(mundo.protagonistaId)) ctx.emitir('persona.aprende', { personaId, atributos: ficha.ensena });
      ctx.emitir('trato.vivido', { personaId, accionId, salio });
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: r.felicidad && (r.felicidad > 0 ? Math.round(r.felicidad * parte * 10) / 10 : r.felicidad) });
      ctx.emitir('persona.efecto', { personaId, felicidad: Math.round(puntos / 3) });
      ctx.emitir('persona.aprende', { personaId: mundo.protagonistaId, atributos: { carisma: 0.25 * parte, ...r.aprende }, habilidad: ['social', 0.5 * parte]});
      if (accionId === 'cita') ctx.emitir('actividad.hecha', { clave: 'cita', momentos: ['restaurante'], personaId });
    },
  },
};
