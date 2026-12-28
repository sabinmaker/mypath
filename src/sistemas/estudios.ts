import { motivoAntecedentes, motivoAusente } from './ausencia';
import { estudiosCerrados } from './limites';
import { hayNorma, SIN_ESTUDIOS } from './normas';
import { OFICIOS, oficioPorId } from '../datos/oficios';
import { APRETURA, AULA, LLEGA_ALGUIEN, SIGUEN_AL_REPETIR, type Aula } from '../datos/clases';
import { ESPECIALIDADES, especialidadDe } from '../datos/formacion';
import { aniosDe, edadesDe, nombreNivel, PLAZAS } from '../datos/lugares/escuelas';
import { NOMBRE_CAMPO, RANGO, TITULOS, tituloPorId, type Campo, type Nivel, type Titulo } from '../datos/titulos';
import { DE_ESTUDIAR } from '../datos/crecimiento';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { porLey } from './legislacion';
import { caracterDe, facilidadPara } from './caracter';
import { costeEnergia, hacer, motivoNoHacer, type Requisitos } from './energia';
import { colocar, cumpleRequisitos, nombrePuesto, rentaFamiliar } from './ocupaciones';
import { aqui, ciudadDe, escuelaDe, leyesDe, paisDe, renta, tieneUniversidad } from './lugar';
import { notaConSuerte } from './rendimiento';
import { libreEn } from './residencia';
import { nombreLocal } from './nombres';
import { becaDeportiva } from './escolares';
import { limitar } from './salud';
import { conSuerte } from './suerte';
import { decimal, enMoneda } from './textos';
import { comoLlamas } from './parentesco';
import { cambiarCompanero, conPapel, dejarDeCoincidir, llegar, renovarEntorno, vinculoCon, type Llegada, type Papel } from './vinculos';

export type Etapa = 'infantil' | 'primaria' | 'eso' | 'bach' | 'titulo' | 'oposicion';
export type Esfuerzo = 'poco' | 'normal' | 'mucho';
export type TipoCentro = 'publico' | 'concertado' | 'privado';

export interface Curso {
  etapa: Etapa;
  /** Titulación u oficio de la oposición. */
  id?: string;
  /** Curso actual, desde 1, y cuántos son. */
  anio: number;
  de: number;
  notas: number[];
  repetidos: number;
  centro: { nombre: string; tipo: TipoCentro };
  /** Por lo que gana la familia o por las notas. */
  beca: false | 'renta' | 'merito' | 'deporte';
  /** Estudio de personas adultas. */
  adulto?: true;
  /** Lo que falta para sentirse a gusto en un centro nuevo: baja cada año. */
  adapta?: number;
  /** Nota de un curso suspendido por poco, mientras decides cómo recuperarlo. */
  recupera?: number;
  /** La nota del último curso hecho, también si se suspendió. */
  ultima?: number;
  /** Rama elegida en los últimos años de carrera. */
  especialidad?: string;
  /** Matrículas de honor y premios. */
  honores?: number;
  /** Ya has decidido qué hacer con el trabajo de todo el día. */
  compagina?: true;
  /** Quién quedó en pagarlo. Si no se habló, la familia si puede. */
  paga?: 'familia' | 'tu';
}
export interface Logro { id: string; nota: number; anio: number; especialidad?: string; honores?: number }
/** Unos estudios a medias: lo aprobado se guarda para retomarlos. */
export interface Dejado { id: string; anio: number; notas?: number[]; de?: number; paisId?: string; especialidad?: string }

declare module '../motor/tipos' {
  interface DatosSistemas {
    /** Estudios del protagonista. */
    estudios: { curso: Curso | null; esfuerzo: Esfuerzo; logros: Logro[]; dejados: Dejado[]; acceso: number | null; /** Décimas ganadas este curso con lo que haces aparte. */ refuerzo: number; /** Has acabado la secundaria y falta el examen para la universidad. */ examen: { media: number } | null; /** Año en que dejaste para más tarde la matrícula. */ aplazada?: number; /** Año en que tus padres dijeron que no a pagarte la privada. */ negada?: number; /** Los centros por los que has pasado, del primero al último. */ centros: { nombre: string; etapa: Etapa; tipo: TipoCentro; desde: number }[] };
  }
  interface Eventos {
    'estudios.matricular': { id: string; privado?: boolean };
    'estudios.abandonar': Record<string, never>;
    'estudios.centro': { tipo: TipoCentro };
    /** No te dejan seguir en el centro: pasas a uno público de los que quedan cerca. */
    'estudios.expulsa': Record<string, never>;
    /** Presentarse otra vez para subir la nota de acceso. */
    'estudios.acceso': Record<string, never>;
    /** Algo que haces por tu cuenta y ayuda en el curso. */
    /** Otro sistema te saca de clase, tengas la edad que tengas. */
    'estudios.deja': { texto: string };
    /** Vuelves donde lo dejaste antes de los 18. */
    'estudios.reanuda': { tipo: TipoCentro; notas: number[]; repetidos: number };
    'estudios.refuerza': { puntos: number };
    /** Hacerse a un centro nuevo va mejor o peor. */
    'estudios.adapta': { puntos: number };
    'estudios.premia': { texto: string; honor?: true };
    'estudios.esfuerzo': { esfuerzo: Esfuerzo };
    /** Hay que pagar un curso; quién lo hace lo decide el dinero. */
    'estudios.cuesta': { importe: number; concepto: string; paga?: 'familia' | 'tu' };
    /** Elegir carrera y universidad, paso a paso. */
    'estudios.universidad': Record<string, never>;
    'oposicion.aprobada': { oficioId: string };
  }
}

/** Un estudio con el nombre que tiene donde vives. */
export const nombreEstudio = (mundo: Mundo, id: string): string => {
  const escuela = escuelaDe(mundo);
  return { infantil: 'Educación infantil', primaria: 'Primaria', eso: escuela.basica[0], bach: escuela.superior }[id] ?? (id.startsWith('oposicion:') ? `${escuela.plaza}: ${oficioPorId(id.slice(10)).puestos[0]!.nombre.replace(/\[([^|]*)\|[^\]]*\]/g, '$1')}` : tituloPorId(id).nombre);
};
export const idCurso = (c: Curso) => (c.etapa === 'titulo' ? c.id! : c.etapa === 'oposicion' ? `oposicion:${c.id}` : c.etapa);
const ficha = (c: Curso): Titulo | null => (c.etapa === 'titulo' ? tituloPorId(c.id!) : null);

/** Lo que tienes acreditado. */
export function tusTitulos(mundo: Mundo): { nivel: Nivel; titulos: string[] } {
  const titulos = mundo.datos.estudios.logros.map((l) => l.id);
  const niveles = titulos.map((id): Nivel => (id === 'eso' || id === 'bach' ? id : id === 'primaria' ? 'sin' : tituloPorId(id).nivel));
  return { nivel: niveles.reduce((a, b) => (RANGO[b] > RANGO[a] ? b : a), 'sin' as Nivel), titulos };
}
export const mediaCurso = (notas: number[]) => (notas.length ? notas.reduce((a, b) => a + b, 0) / notas.length : null);

/** «2.º de ESO», «Primer año de Derecho». */
export function describirCurso(mundo: Mundo, c: Curso): string {
  if (c.etapa === 'oposicion') return `${nombreEstudio(mundo, idCurso(c))}, año ${c.anio}`;
  const nombre = c.id === 'doctorado' ? 'doctorado' : c.etapa === 'infantil' ? 'infantil' : c.etapa === 'primaria' ? 'primaria' : nombreEstudio(mundo, idCurso(c));
  return c.de === 1 ? nombre : `${c.anio}.º de ${nombre}`;
}

/** Probabilidad de sacar la plaza este año. */
export function opcionesOposicion(mundo: Mundo): number {
  const { curso: c, esfuerzo } = mundo.datos.estudios;
  if (c?.etapa !== 'oposicion') return 0;
  const yo = caracterDe(mundo, mundo.protagonistaId), { atributos } = yo;
  const nivel = atributos.inteligencia * 0.45 + atributos.disciplina * 0.55 + { poco: -14, normal: 0, mucho: 10 }[esfuerzo] + Math.min(4, c.anio) * 7 + (facilidadPara(yo, 'intelecto') - 50) * 0.12 - Math.max(0, (mundo.datos.estres[mundo.protagonistaId] ?? 0) - 60) * 0.2
    - (mundo.datos.trabajo.empleo?.jornada === 'completa' ? (c?.etapa === 'oposicion' ? 12 : 18) : mundo.datos.trabajo.empleo?.jornada === 'parcial' ? 3 : 0);
  return limitar(0.3 + (nivel - oficioPorId(c.id!).oposicion! - 8) / 75, 0.01, 0.75);
}

/** Nota de corte de este año: varía un poco de un curso a otro. */
export function corteDe(t: Titulo, anio: number, exigencia = 0): number {
  let h = anio * 31;
  for (const l of t.id) h = (h * 33 + l.charCodeAt(0)) % 9973;
  return Math.max(5, Math.round((t.corte! + exigencia + ((h % 9) - 4) / 10) * 10) / 10);
}

export function notaAcceso(mundo: Mundo): number | null {
  const { acceso } = mundo.datos.estudios;
  if (acceso !== null) return acceso;
  // Acceso para mayores de 25 años.
  const yo = protagonista(mundo);
  return edadDe(mundo, yo) < 25 ? null : Math.round(limitar(5 + (caracterDe(mundo, yo.id).atributos.inteligencia - 45) / 12, 5, 9) * 10) / 10;
}

/** Un curso. Donde no hay universidad cerca, se suma la residencia. */
export function costeEstudio(mundo: Mundo, id: string, privado: boolean): number {
  if (id.startsWith('oposicion:')) return aqui(mundo, 1400);
  if (id === 'eso' || id === 'bach') return aqui(mundo, 80);
  const [cara, muyCara] = paisDe(mundo).universidad, de = (n: number) => (privado ? muyCara / 9000 : (cara / 1150) * (1 + porLey(mundo, paisDe(mundo).id, 'matricula'))) * n;
  const { nivel, campo } = tituloPorId(id);
  const [publica, privada] = { medio: [150, 3200], superior: [400, 4500], grado: [1150, campo === 'salud' ? 14_000 : 9000], master: [2300, 11_000], doctorado: [400, 400], sin: [0, 0], eso: [0, 0], bach: [0, 0] }[nivel];
  return Math.round((de(privado ? privada! : publica!) + (fueraDeCasa(mundo, id) ? aqui(mundo, 4200) : 0)) / 10) * 10;
}
export const fueraDeCasa = (mundo: Mundo, id: string) => !id.includes(':') && id !== 'eso' && id !== 'bach' && RANGO[tituloPorId(id).nivel] >= 4 && !tieneUniversidad(ciudadDe(mundo));

export interface OpcionEstudio { id: string; nombre: string; grupo: string; coste: number; costePrivado: number | null; motivo: string | null; motivoPublico: string | null; corte: number | null; anios: number; /** Cursos que no tendrías que repetir. */ convalida: number }

const GRUPOS = (mundo: Mundo): Record<string, string> => { const { medio, tecnico, id } = { ...escuelaDe(mundo), id: paisDe(mundo).id }; return { medio, superior: tecnico, grado: id === 'es' ? 'Grados universitarios' : 'Universidad', master: 'Másteres', doctorado: 'Doctorado' }; };
/** Cómo se llama aquí el examen para entrar en la Administración. */
export const plazaDe = (mundo: Mundo) => PLAZAS[escuelaDe(mundo).plaza]!;

/** Todo lo que podrías estudiar, con el motivo si ahora no puedes. */
export function opcionesEstudio(mundo: Mundo): OpcionEstudio[] {
  const yo = protagonista(mundo), edad = edadDe(mundo, yo);
  const { logros, curso } = mundo.datos.estudios;
  const { nivel, titulos } = tusTitulos(mundo);
  const lista: OpcionEstudio[] = [], escuela = escuelaDe(mundo), grupos = GRUPOS(mundo), elige = Math.min(16, edadesDe(escuela).bach);
  const general = yo.fallecimiento ? 'Esta vida ha terminado' : motivoAusente(mundo) ?? (mundo.datos.sucesos.pendiente ? 'Antes tienes que tomar la decisión pendiente'
    : estudiosCerrados(mundo) ? SIN_ESTUDIOS : curso ? 'Ya estás estudiando' : edad < elige && !titulos.includes('eso') ? `Podrás elegir estudios a los ${elige} años` : null);
  const poner = (id: string, nombre: string, grupo: string, anios: number, motivo: string | null, extra: Partial<OpcionEstudio> = {}) =>
    lista.push({ id, nombre, grupo, anios, coste: costeEstudio(mundo, id, false), costePrivado: null, motivoPublico: null, corte: null, motivo: general ?? motivo, convalida: cursosHechos(mundo, id, anios), ...extra });

  if (!titulos.includes('eso')) poner('eso', escuela.basica[0], 'Educación básica', 2, edad < 18 ? 'Las clases para personas adultas empiezan a los 18 años' : null);
  if (!titulos.includes('bach')) poner('bach', escuela.superior, escuela.superior, edad < 18 ? escuela.cursos[3] : 2, titulos.includes('eso') ? null : `Necesitas ${escuela.basica[1]}`);
  const acceso = notaAcceso(mundo);
  for (const t of TITULOS) {
    if (titulos.includes(t.id)) continue;
    const campos = logros.map((l) => l.id).filter((id) => RANGO[nivelDe(id)] >= 4).map((id) => tituloPorId(id).campo);
    const motivo =
      t.nivel === 'medio' ? (titulos.includes('eso') ? null : `Necesitas ${escuela.basica[1]}`)
      : t.nivel === 'superior' ? (titulos.includes('bach') || titulos.some((x) => nivelDe(x) === 'medio') || RANGO[nivel] >= 3 ? null : `Necesitas ${escuela.superior} o ${escuela.medio}`)
      : t.nivel === 'grado' ? (acceso === null ? `Necesitas ${escuela.superior}, ${escuela.tecnico} o tener 25 años` : null)
      : t.nivel === 'master' ? (campos.some((c) => t.desde!.includes(c)) ? null : 'Necesitas un grado relacionado')
      : RANGO[nivel] >= 5 ? null : 'Necesitas un máster';
    const corte = t.corte ? corteDe(t, mundo.anio, escuela.exigencia) : null;
    poner(t.id, t.nombre, grupos[t.nivel]!, aniosDe(escuela, t), motivo, {
      corte, costePrivado: t.nivel === 'doctorado' ? null : costeEstudio(mundo, t.id, true),
      motivoPublico: corte !== null && acceso !== null && acceso < corte ? `Tu nota de acceso es ${decimal(acceso)} y piden ${decimal(corte)}` : null,
    });
  }
  for (const o of OFICIOS) {
    if (!o.oposicion) continue;
    const motivo = edad < 18 ? 'Tienes que ser mayor de edad' : edad > 60 || mundo.datos.trabajo.jubilacion ? 'Ya no te da tiempo a ejercer' : !cumpleRequisitos(o, nivel, titulos) ? `Necesitas ${o.titulos ? o.titulos.map((x) => tituloPorId(x).nombre).join(' o ') : nombreNivel(escuela, o.nivel)}`
      : mundo.datos.trabajo.empleo?.oficio === o.id ? 'Ya tienes esa plaza' : !libreEn(mundo, paisDe(mundo).id) ? 'Necesitas la nacionalidad' : null;
    poner(`oposicion:${o.id}`, nombrePuesto(o.id, 0, yo), plazaDe(mundo).varias, 0, motivoAntecedentes(mundo) ?? motivo);
  }
  return lista;
}
const nivelDe = (id: string): Nivel => (id === 'primaria' ? 'sin' : id === 'eso' || id === 'bach' ? id : tituloPorId(id).nivel);

function centroNuevo({ azar, mundo }: Contexto, etapa: Etapa, tipo: TipoCentro, id?: string) {
  const nombre = nombreLocal(azar, paisDe(mundo));
  const clase = etapa === 'infantil' || etapa === 'primaria' ? 'Colegio' : etapa === 'titulo' && RANGO[tituloPorId(id!).nivel] >= 4 ? 'Universidad' : etapa === 'oposicion' ? 'Academia' : 'Instituto';
  return { nombre: `${clase} ${nombre.replace(/^De/, 'de')}`, tipo };
}

const aulaDe = (c: Curso): Aula => (c.adulto ? 'adultos' : c.etapa === 'titulo' ? tituloPorId(c.id!).nivel as Aula : c.etapa as Aula);
/** Cursos que te valen de lo que ya hiciste: los mismos estudios a medias, u otra carrera de la misma rama. */
export function cursosHechos(mundo: Mundo, id: string, de: number): number {
  if (id.includes(':')) return 0;
  const { dejados, logros } = mundo.datos.estudios, d = dejados.findLast((x) => x.id === id);
  if (d?.notas?.length) {
    // Con los años, o en otro país, se convalida algo menos.
    const pierde = Math.floor(Math.max(0, mundo.anio - d.anio - 3) / 6) + (d.paisId && d.paisId !== protagonista(mundo).paisId ? 1 : 0);
    return limitar(Math.floor((d.notas.length / (d.de ?? de)) * de + 0.01) - pierde, 0, de - 1);
  }
  const t = id === 'eso' || id === 'bach' ? null : tituloPorId(id);
  if (t?.nivel !== 'grado') return 0;
  const afines = [...logros.map((l) => l.id), ...dejados.filter((x) => x.notas?.length).map((x) => x.id)];
  return afines.some((x) => nivelDe(x) !== 'sin' && x !== 'eso' && x !== 'bach' && !x.includes(':') && tituloPorId(x).campo === t.campo && RANGO[tituloPorId(x).nivel] >= 3) ? 1 : 0;
}

/** Los trabajos a los que lleva un título. */
export const salidasDe = (id: string): string[] => OFICIOS.filter((o) => o.titulos?.includes(id)).map((o) => o.id);


/** Quién da clase en cada etapa. */
function docentes(c: Curso): string[] {
  const publico = c.centro.tipo === 'publico';
  if (c.etapa === 'infantil' || c.etapa === 'primaria') return [publico ? 'maestro' : 'maestroPrivado'];
  if (c.etapa === 'titulo' && RANGO[tituloPorId(c.id!).nivel] >= 4) return ['profesorUniversidad'];
  return [publico ? 'profesor' : 'profesorAcademia'];
}
/** Da clase alguien con su propia vida y su plaza en este centro. */
function darPlaza(ctx: Contexto, c: Curso) {
  const { mundo } = ctx, empresa = c.centro.nombre, falta = (id: string) => mundo.datos.ocupaciones.de[id]?.empleo?.empresa !== empresa;
  for (const id of conPapel(mundo, 'profesor')) if (falta(id)) colocar(ctx, id, { empresa, oficios: docentes(c) });
  for (const id of conPapel(mundo, 'director')) if (falta(id)) colocar(ctx, id, { empresa, oficios: docentes(c), manda: 'dirige' });
  for (const id of conPapel(mundo, 'personal')) if (falta(id)) colocar(ctx, id, { empresa, oficios: ['administrativo', 'limpiador', 'vigilante'] });
}
const otroProfesor = ({ azar }: Contexto) => ({ papel: 'profesor' as const, edad: azar.entero(28, 60) });

/** Quien lleva el centro y quien lo mantiene en pie. */
const delCentro = ({ azar }: Contexto) => [{ papel: 'director' as const, edad: azar.entero(44, 62) }, { papel: 'personal' as const, edad: azar.entero(30, 60) }];
const QUEDAN: Papel[] = ['director', 'personal'];

/** Toda la clase, el profesor y la gente del centro. `siguen`: qué parte de la anterior continúa contigo; `sigue`: quienes se quedan porque el centro es el mismo. */
function nuevaClase(ctx: Contexto, c: Curso, siguen: number, sigue: string[] = []) {
  // Al empezar primaria, donde se separan, los del otro sexo se van a otra clase.
  if (c.etapa === 'primaria' && hayNorma(ctx.mundo, paisDe(ctx.mundo).id, 'aulas')) siguen = 0;
  if (c.etapa === 'oposicion') return void renovarEntorno(ctx, 'estudios', []);
  const { mundo, azar } = ctx;
  // Si has repetido, la clase es más joven que tú.
  const suya = edadDe(mundo, protagonista(mundo)), edad = c.adulto ? suya : Math.min(suya, (edadesDe(escuelaDe(mundo))[c.etapa as 'eso'] ?? suya - c.anio + 1) + c.anio - 1);
  const separadas = ['primaria', 'eso', 'bach'].includes(c.etapa) && hayNorma(mundo, paisDe(mundo).id, 'aulas') ? { sexo: protagonista(mundo).sexo } : {};
  const deClase = (): Llegada => ({ papel: 'clase', ...separadas, edad: edad < 18 ? edad : Math.max(18, edad + azar.entero(-2, 2) - (edad > 26 ? azar.entero(0, edad - 24) : 0)) });
  const aula = AULA[aulaDe(c)], { sueldos } = paisDe(mundo);
  const alumnos = Math.round(azar.entero(aula.de, aula.a) * (sueldos < APRETURA.rentaBaja ? APRETURA.alumnos : 1) * (ciudadDe(mundo).poblacion < APRETURA.habitantesPueblo ? APRETURA.pueblo : 1));
  const falta = (papel: Papel) => !sigue.some((id) => vinculoCon(mundo, id)?.papel === papel && !persona(mundo, id).fallecimiento);
  renovarEntorno(ctx, 'estudios', (quedan) => [...Array.from({ length: Math.max(0, alumnos - 1 - quedan) }, deClase), ...[otroProfesor(ctx), ...(c.id === 'doctorado' ? [] : delCentro(ctx))].filter((x) => falta(x.papel))], siguen, sigue);
  darPlaza(ctx, c);
}

/** De un curso a otro la clase es casi la misma. */
function seguirClase(ctx: Contexto, c: Curso) {
  if (c.etapa === 'oposicion') return;
  const { mundo, azar } = ctx, clase = conPapel(mundo, 'clase');
  // Las partidas de antes de que hubiera clases completas la reciben al pasar de curso.
  if (clase.length < 3) return nuevaClase(ctx, c, 1);
  const faltan = [otroProfesor(ctx), ...(c.id === 'doctorado' ? [] : delCentro(ctx))].filter((x) => !conPapel(mundo, x.papel).length);
  if (faltan.length) { for (const x of faltan) llegar(ctx, x); darPlaza(ctx, c); }
  if (!azar.ocurre(LLEGA_ALGUIEN)) return;
  const nuevo = cambiarCompanero(ctx, clase);
  ctx.emitir('diario.anotar', { texto: 'Hay cara nueva en clase: {persona}.', tipo: 'amistad', personas: [nuevo.id], menor: true });
}

function empezar(ctx: Contexto, etapa: Etapa, de: number, tipo: TipoCentro, id?: string, adulto = false) {
  const d = ctx.mundo.datos.estudios, ultimo = d.centros.at(-1);
  // Del ciclo infantil a primaria no se cambia de colegio, y muchos siguen el bachillerato donde ya estaban.
  const mismo = !!ultimo && !adulto && ultimo.tipo === tipo && ((etapa === 'primaria' && ultimo.etapa === 'infantil') || (etapa === 'bach' && ultimo.etapa === 'eso' && ctx.azar.ocurre(0.75)));
  const c: Curso = d.curso = { etapa, ...(id && { id }), anio: 1, de, notas: [], repetidos: 0, centro: mismo ? { nombre: ultimo.nombre, tipo } : centroNuevo(ctx, etapa, tipo, id), beca: false, ...(adulto && { adulto: true as const }) };
  d.centros.push({ nombre: c.centro.nombre, etapa, tipo, desde: ctx.mundo.anio });
  nuevaClase(ctx, c, etapa === 'oposicion' ? 0 : mismo ? Math.max(0.8, AULA[aulaDe(c)].siguen) : AULA[aulaDe(c)].siguen, !mismo ? [] : conPapel(ctx.mundo, ...QUEDAN, ...(etapa === 'bach' && ctx.azar.ocurre(0.5) ? ['profesor' as const] : [])));
}

const PRIMERA: Record<string, string> = {
  infantil: 'Has empezado el colegio. {madre} ha llorado más que tú.', primaria: 'Has empezado primaria. La mochila abulta más que tú.', eso: 'Has empezado {basica}. De repente vuelves a ser de los pequeños.',
};

function terminar(ctx: Contexto, c: Curso) {
  const { mundo } = ctx;
  const datos = mundo.datos.estudios;
  const media = Math.round((mediaCurso(c.notas) ?? 6) * 10) / 10;
  const id = idCurso(c);
  datos.curso = null;
  if (c.etapa === 'infantil') return empezarEtapa(ctx, 'primaria', c.centro.tipo);
  datos.logros.push({ id, nota: media, anio: mundo.anio, ...(c.especialidad && { especialidad: c.especialidad }), ...(c.honores && { honores: c.honores }) });
  if (c.etapa === 'primaria') {
    if (!estudiosCerrados(mundo)) return empezarEtapa(ctx, 'eso', c.centro.tipo);
    renovarEntorno(ctx, 'estudios', []);
    return ctx.emitir('estudios.vetados', {});
  }
  const yo = mundo.protagonistaId;
  ctx.emitir('estudios.acaba', {});
  ctx.emitir('persona.efecto', { personaId: yo, felicidad: media >= 7 ? 10 : 7 });
  ctx.emitir('persona.aprende', { personaId: yo, atributos: { inteligencia: c.etapa === 'titulo' ? 1.5 : 1, disciplina: 0.5 }, });
  // Al acabar la secundaria aún no se sabe con quién seguirás.
  if (c.etapa !== 'eso' || c.adulto) renovarEntorno(ctx, 'estudios', []);
  if (c.etapa === 'bach') {
    datos.examen = { media };
    const clases = aqui(mundo, 380), puede = mundo.datos.dinero.efectivo >= clases || edadDe(mundo, protagonista(mundo)) < 18;
    ctx.emitir('diario.anotar', { texto: `Has terminado ${nombreEstudio(mundo, 'bach')} con un ${decimal(media)} de media. Solo queda ${escuelaDe(mundo).acceso}.`, importante: true });
    return ctx.emitir('decision.plantear', {
      origen: 'estudios', sucesoId: 'acceso', ya: true, texto: `Tienes delante ${escuelaDe(mundo).acceso}, que decide a qué puedes entrar en la universidad. ¿Cómo lo preparas?`,
      opciones: [
        { id: 'intensivo', texto: 'Encerrarte a estudiar hasta el último día' },
        puede ? { id: 'academia', texto: `Apuntarte a una academia (${enMoneda(mundo, clases)})` } : { id: 'companeros', texto: 'Prepararlo con gente de clase' },
        { id: 'tranquilo', texto: 'Repasar con calma y dormir bien' },
        { id: 'saltar', texto: 'No presentarte' },
      ],
    });
  } else if (nivelDe(id) === 'superior') datos.acceso = Math.max(datos.acceso ?? 0, Math.round(limitar(media + Math.max(0, media - 5) * 0.65, 5, 13) * 10) / 10);
  ctx.emitir('diario.anotar', {
    texto: id === 'doctorado' ? 'Has defendido tu tesis. Ya puedes firmar como [doctor|doctora].'
      : `Has terminado ${c.etapa === 'eso' ? escuelaDe(mundo).basica[1] : `${nombreEstudio(mundo, id)} (${nombreNivel(escuelaDe(mundo), nivelDe(id))})`} con un ${decimal(media)} de media.`,
    importante: true,
  });
  if (nivelDe(id) === 'grado' && media >= 9) ctx.emitir('estudios.premia', { texto: `Has recibido el premio al mejor expediente de ${nombreEstudio(mundo, id)}. Te han dado una placa y un micrófono, y has dado las gracias a los dos.` });
  proponer(ctx, id);
}

/** Hace el examen para entrar en la universidad. La mejor nota es la que vale. */
function examinar(ctx: Contexto, media: number, como: string) {
  const { mundo, azar } = ctx, d = mundo.datos.estudios, yo = mundo.protagonistaId, { atributos } = caracterDe(mundo, yo), nervios = Math.max(0, (mundo.datos.estres[yo] ?? 0) - 45) / 60;
  const examen = limitar(media - 0.6 + (atributos.inteligencia - 50) / 40 + ({ intensivo: 0.35, academia: 0.5, companeros: 0.15 }[como] ?? 0) - nervios * (como === 'tranquilo' ? 0.2 : 0.6) + azar.normal(0.7), 0, 10);
  const nota = Math.round(limitar(media * 0.6 + examen * 0.4 + Math.max(0, examen - 4.5) * 0.72, 5, 14) * 10) / 10, antes = d.acceso;
  d.acceso = Math.max(nota, antes ?? 0);
  return { nota, mejora: antes === null || nota > antes };
}
function hacerAcceso(ctx: Contexto, como: string) {
  const { mundo } = ctx, d = mundo.datos.estudios, media = d.examen!.media, yo = mundo.protagonistaId, { acceso } = escuelaDe(mundo);
  d.examen = null;
  if (como === 'saltar') ctx.emitir('diario.anotar', { texto: 'Has decidido no presentarte. Podrás hacerlo otro año.', importante: true });
  else {
    if (como === 'academia') ctx.emitir('estudios.cuesta', { importe: aqui(mundo, 380), concepto: 'Academia' });
    if (como !== 'tranquilo') ctx.emitir('estres.cambia', { puntos: como === 'intensivo' ? 8 : 4 });
    const { nota } = examinar(ctx, media, como);
    ctx.emitir('persona.efecto', { personaId: yo, felicidad: nota >= 10 ? 8 : nota >= 7 ? 3 : -2 });
    ctx.emitir('diario.anotar', { texto: `Has hecho ${acceso}. Tu nota de acceso a la universidad es ${decimal(nota)} sobre 14.`, importante: true });
    if (nota >= 12.5) ctx.emitir('estudios.premia', { texto: 'Tu nota de acceso es una de las mejores de este año. Has salido en el periódico local, con los ojos cerrados.' });
  }
  proponer(ctx, 'bach');
}
const REPETIR_ACCESO: Requisitos = { clave: 'acceso', energia: 14 };
/** Cuando ya se tiene la secundaria superior, el examen se puede hacer a cualquier edad. */
export function motivoNoAcceso(mundo: Mundo): string | null {
  const { logros, acceso, examen } = mundo.datos.estudios;
  return !logros.some((l) => l.id === 'bach') ? `Necesitas ${escuelaDe(mundo).superior}` : examen ? 'Antes tienes que tomar la decisión pendiente' : (acceso ?? 0) >= 14 ? 'Ya tienes la nota máxima' : motivoNoHacer(mundo, REPETIR_ACCESO);
}


/** Al acabar una etapa se pregunta por la siguiente, con unas pocas sugerencias. */
function proponer(ctx: Contexto, id: string) {
  const { mundo, azar } = ctx;
  if (edadDe(mundo, protagonista(mundo)) > 30) return;
  const G = GRUPOS(mundo), escuela = escuelaDe(mundo);
  const abiertas = opcionesEstudio(mundo).filter((o) => !o.motivo && !o.motivoPublico);
  const algunas = (grupo: string, cuantas: number) => {
    const grupoAbierto = abiertas.filter((o) => o.grupo === grupo);
    const elegidas: OpcionEstudio[] = [];
    while (elegidas.length < cuantas && grupoAbierto.length) elegidas.push(...grupoAbierto.splice(azar.entero(0, grupoAbierto.length - 1), 1));
    return elegidas.map((o) => ({ id: o.id, texto: `${grupo === G.grado ? 'Universidad' : grupo === G.master ? '' : paisDe(mundo).id === 'es' ? 'FP' : 'Formación técnica'}: ${o.nombre}`.replace(/^: /, '') }));
  };
  const nivel = nivelDe(id);
  const caminos = id === 'eso' ? [{ id: 'bach', texto: `Seguir con ${escuela.superior}` }, ...algunas(G.medio!, 2)]
    : id === 'bach' ? [aLaUniversidad(mundo), ...algunas(G.superior!, 2)]
    : nivel === 'medio' ? algunas(G.superior!, 2) : nivel === 'superior' ? [aLaUniversidad(mundo)] : nivel === 'grado' ? algunas(G.master!, 2) : [];
  if (caminos.length === 0) return;
  ctx.emitir('decision.plantear', {
    origen: 'estudios', sucesoId: `fin-${id}`, ya: true,
    texto: `Has terminado ${id === 'eso' ? escuela.basica[1] : nombreEstudio(mundo, id)}. ${id === 'bach' && mundo.datos.estudios.acceso !== null ? ` Tu nota para entrar en la universidad es ${decimal(mundo.datos.estudios.acceso)}.` : ''} ¿Y ahora qué?`,
    // Hasta la edad que marca la ley hay que seguir.
    opciones: [...caminos, ...(edadDe(mundo, protagonista(mundo)) < leyesDe(mundo).escolar ? [] : [{ id: 'mirar', texto: 'Decidir más tarde', detalle: 'Podrás hacerlo cuando quieras en «Trabajo y estudios»' }, { id: 'trabajar', texto: 'Dejar de estudiar y buscar trabajo' }])],
  });
}

const aLaUniversidad = (mundo: Mundo) => {
  const motivo = motivoNoUniversidad(mundo);
  return { id: 'uni', texto: 'Matricularte en la universidad', detalle: 'Eliges carrera y universidad', ...(motivo && { no: motivo }) };
};
const carreras = (mundo: Mundo) => opcionesEstudio(mundo).filter((o) => !o.motivo && !o.id.includes(':') && nivelDe(o.id) === 'grado');
export function motivoNoUniversidad(mundo: Mundo): string | null {
  const todas = opcionesEstudio(mundo).filter((o) => !o.id.includes(':') && nivelDe(o.id) === 'grado');
  return todas.some((o) => !o.motivo) ? null : notaAcceso(mundo) === null && mundo.datos.estudios.logros.some((l) => l.id === 'bach') ? `Antes tienes que presentarte a ${escuelaDe(mundo).acceso}` : todas[0]?.motivo ?? 'No te queda ninguna carrera por hacer';
}
/** Tus padres, si viven, y lo fácil que es que te paguen la universidad privada: su dinero primero y luego cómo os lleváis. */
const padresVivos = (mundo: Mundo) => protagonista(mundo).progenitores.filter((id) => !persona(mundo, id).fallecimiento);
export function probabilidadQuePaguen(mundo: Mundo, coste: number): number {
  const padres = padresVivos(mundo), renta3 = rentaFamiliar(mundo);
  if (!padres.length || renta3 < coste * 1.8) return 0;
  const cercania = padres.reduce((n, id) => n + (vinculoCon(mundo, id)?.cercania ?? 40), 0) / padres.length;
  return limitar((renta3 / Math.max(1, coste) - 1.8) / 4 + (cercania - 50) / 90, 0.05, 0.96);
}
const MAS_TARDE = { id: 'mirar', texto: 'Decidir más tarde' };
const paso = (ctx: Contexto, sucesoId: string, texto: string, opciones: { id: string; texto: string; detalle?: string; no?: string }[]) =>
  ctx.emitir('decision.plantear', { origen: 'estudios', sucesoId: `uni ${sucesoId}`, texto, opciones, ya: true });

function elegirRama(ctx: Contexto) {
  // Primero, donde llega la nota.
  const { mundo } = ctx, posibles = carreras(mundo).sort((a, b) => Number(!!a.motivoPublico) - Number(!!b.motivoPublico)), acceso = notaAcceso(mundo);
  if (!posibles.length) return;
  const ramas = [...new Set(posibles.map((o) => tituloPorId(o.id).campo))];
  paso(ctx, 'rama', `¿Qué te gustaría estudiar?${acceso !== null ? ` Tu nota de acceso es ${decimal(acceso)}.` : ''}`, [
    ...ramas.map((r) => { const suyas = posibles.filter((o) => tituloPorId(o.id).campo === r); return { id: r, texto: NOMBRE_CAMPO[r], detalle: suyas.length > 3 ? `${suyas.slice(0, 3).map((o) => o.nombre).join(', ')} y más` : suyas.map((o) => o.nombre).join(', ') }; }), MAS_TARDE,
  ]);
}
function elegirCarrera(ctx: Contexto, campo: Campo) {
  const { mundo } = ctx;
  paso(ctx, `carrera ${campo}`, `${NOMBRE_CAMPO[campo]}. ¿Qué carrera?`, [
    ...carreras(mundo).filter((o) => tituloPorId(o.id).campo === campo).sort((a, b) => Number(!!a.motivoPublico) - Number(!!b.motivoPublico)).map((o) => ({
      id: o.id, texto: o.nombre, detalle: `${o.anios} años. ${o.motivoPublico ? `En la pública piden ${decimal(o.corte!)}: solo entras en la privada` : o.corte !== null ? `Piden ${decimal(o.corte)} y llegas` : 'Entras seguro'}`,
    })), { id: 'ramas', texto: 'Ver otras ramas' }, MAS_TARDE,
  ]);
}
function elegirUniversidad(ctx: Contexto, id: string, texto?: string) {
  const { mundo } = ctx, o = carreras(mundo).find((x) => x.id === id);
  if (!o) return elegirRama(ctx);
  const { efectivo } = mundo.datos.dinero, edad = edadDe(mundo, protagonista(mundo)), padres = padresVivos(mundo), alAnio = (n: number) => (n ? `${enMoneda(mundo, n)} al año` : 'Gratis');
  const ayudan = edad <= 27 && rentaFamiliar(mundo) > renta(mundo, 21_000) + o.coste * 3.2;
  paso(ctx, `centro ${id}`, texto ?? `${o.nombre}. ¿En qué universidad?`, [
    { id: 'publica', texto: 'Universidad pública', detalle: `${alAnio(o.coste)}${o.coste && ayudan ? '. La paga tu familia' : ''}`, ...(o.motivoPublico && { no: o.motivoPublico }) },
    ...(o.costePrivado === null ? [] : [
      ...(padres.length && edad <= 30 ? [{ id: 'padres', texto: `Universidad privada: pedírselo a ${padres.length > 1 ? 'tus padres' : comoLlamas(mundo, padres[0]!)}`, detalle: alAnio(o.costePrivado), ...(mundo.datos.estudios.negada === mundo.anio && { no: 'Este año ya te han dicho que no' }) }] : []),
      { id: 'privada', texto: 'Universidad privada: pagarla tú', detalle: alAnio(o.costePrivado), ...(o.costePrivado > efectivo && { no: `Tienes ${enMoneda(mundo, Math.max(0, efectivo))}` }) },
    ]),
    MAS_TARDE, { id: 'ramas', texto: 'Elegir otra carrera' },
  ]);
}
function responderUniversidad(ctx: Contexto, sucesoId: string, opcionId: string) {
  const { mundo, azar } = ctx, [, cual, dato] = sucesoId.split(' ');
  if (opcionId === 'ramas') return elegirRama(ctx);
  if (cual === 'rama') return elegirCarrera(ctx, opcionId as Campo);
  if (cual === 'carrera') return elegirUniversidad(ctx, opcionId);
  if (opcionId === 'publica') return matricular(ctx, dato!);
  if (opcionId === 'privada') return matricular(ctx, dato!, true, 'tu');
  const coste = costeEstudio(mundo, dato!, true), padres = padresVivos(mundo), p = probabilidadQuePaguen(mundo, coste);
  if (azar.ocurre(p)) {
    for (const personaId of padres) ctx.emitir('vinculo.cambia', { personaId, cercania: 3 });
    ctx.emitir('diario.anotar', { texto: 'Se lo has pedido a los tuyos y han dicho que sí: te pagan la universidad privada. «Pero aprueba», han añadido.', tipo: 'familia', personas: padres.slice(0, 1) });
    return matricular(ctx, dato!, true, 'familia');
  }
  mundo.datos.estudios.negada = mundo.anio;
  elegirUniversidad(ctx, dato!, p ? 'Se lo han pensado una noche entera y te han dicho que no: es mucho dinero para una carrera que también hay en la pública. ¿Qué haces?' : 'Han hecho cuentas en la mesa de la cocina y no salen por ningún lado. No pueden pagarla. ¿Qué haces?');
}

function empezarEtapa(ctx: Contexto, etapa: 'infantil' | 'primaria' | 'eso', anterior?: TipoCentro) {
  const { mundo, azar } = ctx;
  const familia = rentaFamiliar(mundo);
  const tipo = anterior ?? (familia > renta(mundo, 75_000) && azar.ocurre(0.5) ? 'privado' : familia > renta(mundo, 38_000) && azar.ocurre(0.4) ? 'concertado' : 'publico');
  const [infantil, primaria, eso] = escuelaDe(mundo).cursos;
  empezar(ctx, etapa, { infantil, primaria, eso }[etapa], tipo);
  const conMadre = protagonista(mundo).progenitores.some((id) => mundo.personas[id]!.sexo === 'mujer' && !mundo.personas[id]!.fallecimiento);
  ctx.emitir('diario.anotar', { texto: etapa === 'infantil' && !conMadre ? 'Has empezado el colegio.' : PRIMERA[etapa]!, importante: true });
}

function dejar(ctx: Contexto, motivo: string) {
  const { mundo } = ctx;
  const datos = mundo.datos.estudios;
  const c = datos.curso!, id = idCurso(c);
  datos.dejados = [...datos.dejados.filter((x) => x.id !== id), { id, anio: mundo.anio, ...(c.notas.length && { notas: [...c.notas], de: c.de, paisId: protagonista(mundo).paisId }), ...(c.especialidad && { especialidad: c.especialidad }) }];
  datos.curso = null;
  renovarEntorno(ctx, 'estudios', []);
  ctx.emitir('estudios.acaba', {});
  ctx.emitir('diario.anotar', { texto: motivo, importante: true });
}

function pasarCurso(ctx: Contexto, c: Curso) {
  if (c.anio >= c.de) return terminar(ctx, c);
  c.anio += 1;
  seguirClase(ctx, c);
  const t = ficha(c), ramas = t?.nivel === 'grado' && ESPECIALIDADES[t.campo];
  if (!ramas || c.especialidad || c.anio !== Math.max(2, c.de - 1)) return;
  ctx.emitir('decision.plantear', {
    origen: 'estudios', sucesoId: 'rama', espera: true, texto: `En ${nombreEstudio(ctx.mundo, t.id)} toca elegir por dónde vas a tirar en los últimos años.`,
    opciones: ramas.map((r) => ({ id: r.id, texto: r.nombre })),
  });
}

/** Un curso suspendido por poco puede salvarse antes de que empiece el siguiente. */
function recuperar(ctx: Contexto, como: string) {
  const { mundo, azar } = ctx, c = mundo.datos.estudios.curso!, nota = c.recupera!, yo = mundo.protagonistaId, curso = describirCurso(mundo, c);
  delete c.recupera;
  if (como === 'repetir') return suspender(ctx, c, nota);
  if (como === 'clases') ctx.emitir('estudios.cuesta', { importe: aqui(mundo, 300), concepto: 'Clases de recuperación' });
  ctx.emitir('energia.cambia', { puntos: como === 'fondo' ? -14 : -8 });
  ctx.emitir('estres.cambia', { puntos: como === 'fondo' ? 7 : 4 });
  if (!azar.ocurre(conSuerte(mundo, limitar({ fondo: 0.45, clases: 0.6 }[como]! + (nota - 4.5) * 0.3 + (caracterDe(mundo, yo).atributos.disciplina - 50) / 250, 0.15, 0.9)))) {
    ctx.emitir('diario.anotar', { texto: `Has intentado recuperar ${curso} y te has quedado a las puertas.`, menor: true });
    return suspender(ctx, c, nota);
  }
  c.notas.push(5);
  c.ultima = 5;
  ctx.emitir('persona.efecto', { personaId: yo, felicidad: 5 });
  ctx.emitir('diario.anotar', { texto: `Has recuperado las asignaturas pendientes y pasas de curso. ${curso.charAt(0).toUpperCase() + curso.slice(1)}, superado por los pelos.`, importante: true });
  pasarCurso(ctx, c);
}

function evaluar(ctx: Contexto, c: Curso) {
  const { mundo, azar } = ctx;
  const edad = edadDe(mundo, protagonista(mundo));
  const yo = mundo.protagonistaId;
  const avanzar = () => pasarCurso(ctx, c);
  if (c.etapa === 'infantil') return avanzar();

  if (c.etapa === 'oposicion') {
    if (mundo.datos.trabajo.jubilacion) return dejar(ctx, `Has dejado de preparar ${plazaDe(mundo).con}: ya cobras una pensión y no te darían la plaza.`);
    ctx.emitir('estudios.cuesta', { importe: costeEstudio(mundo, idCurso(c), false), concepto: 'Academia' });
    const exito = azar.ocurre(opcionesOposicion(mundo));
    const puesto = nombrePuesto(c.id!, 0, protagonista(mundo)).toLowerCase();
    if (!exito) {
      c.anio += 1;
      ctx.emitir('persona.efecto', { personaId: yo, felicidad: -5 });
      return ctx.emitir('diario.anotar', { texto: `Te has presentado a ${plazaDe(mundo).con} de ${puesto} y no has sacado plaza. Se puede volver a intentar.`, menor: true });
    }
    mundo.datos.estudios.curso = null;
    ctx.emitir('persona.efecto', { personaId: yo, felicidad: 18 });
    ctx.emitir('diario.anotar', { texto: `Has aprobado ${plazaDe(mundo).con}: ya tienes plaza fija de ${puesto}.`, importante: true });
    return ctx.emitir('oposicion.aprobada', { oficioId: c.id! });
  }

  const nota = Math.round(limitar(notaConSuerte(mundo, azar.normal(0.75)), 0.5, 10) * 10) / 10;
  if (edad > 16 || c.etapa === 'titulo') {
    const publico = c.centro.tipo !== 'privado';
    const previa = c.notas.at(-1) ?? 0, aptas = c.etapa === 'titulo' && c.id !== 'doctorado' && nota >= 5;
    c.beca = aptas && publico && edad <= 30 && rentaFamiliar(mundo) < renta(mundo, 30_000) && paisDe(mundo).ayudas >= 0.3 && mundo.datos.trabajo.empleo?.jornada !== 'completa' ? 'renta'
      // A quien saca muy buenas notas le pagan la matrícula, gane lo que gane.
      : aptas && (previa >= 9 || (c.anio === 1 && (mundo.datos.estudios.acceso ?? 0) >= 12.5)) ? 'merito' : aptas && becaDeportiva(mundo) ? 'deporte' : false;
    const coste = c.etapa === 'titulo' ? costeEstudio(mundo, c.id!, !publico) : c.adulto ? aqui(mundo, 80) : 0;
    // La beca cubre la matrícula y da algo más donde el Estado ayuda.
    if (c.beca) ctx.emitir('dinero.mueve', { concepto: c.beca === 'merito' ? 'Beca por tus notas' : c.beca === 'deporte' ? 'Beca deportiva' : 'Beca de estudios', importe: Math.max(1, renta(mundo, c.beca !== 'renta' ? 600 : 2000 * Math.min(1.3, paisDe(mundo).ayudas))) });
    else if (coste) ctx.emitir('estudios.cuesta', { importe: coste, concepto: 'Matrícula', ...(c.paga && { paga: c.paga }) });
    if (c.id === 'doctorado' && mundo.datos.trabajo.empleo?.jornada !== 'completa') ctx.emitir('dinero.mueve', { concepto: 'Contrato predoctoral', importe: renta(mundo, 16_200) });
  }
  const curso = describirCurso(mundo, c);
  c.ultima = nota;
  if (nota >= (c.etapa === 'primaria' ? 3.5 : 5)) {
    c.notas.push(nota);
    ctx.emitir('persona.efecto', { personaId: yo, felicidad: nota >= 9 ? 4 : nota >= 7 ? 2 : 0 });
    if (c.anio < c.de) ctx.emitir('diario.anotar', { texto: `Has terminado ${curso} con un ${decimal(nota)} de media.`, menor: true });
    if (nota >= 9.4 && c.etapa !== 'primaria' && azar.ocurre(0.7)) { c.honores = (c.honores ?? 0) + 1; ctx.emitir('estudios.premia', { texto: `Te han dado matrícula de honor en ${curso}. En casa lo sabe hasta el portero.` }); }
    return avanzar();
  }
  if (nota >= 4 && c.etapa !== 'primaria' && c.id !== 'doctorado') {
    c.recupera = nota;
    const clases = aqui(mundo, 300);
    return ctx.emitir('decision.plantear', {
      origen: 'estudios', sucesoId: 'recuperar', espera: true, texto: `Has suspendido ${curso} con un ${decimal(nota)}, por muy poco. Aún puedes presentarte a la recuperación.`,
      opciones: [
        { id: 'fondo', texto: 'Pasar las vacaciones estudiando' },
        ...(edad < 18 || mundo.datos.dinero.efectivo >= clases ? [{ id: 'clases', texto: `Pagar clases de recuperación (${enMoneda(mundo, clases)})` }] : []),
        { id: 'repetir', texto: 'Repetir el curso con calma' },
      ],
    });
  }
  suspender(ctx, c, nota);
}

function suspender(ctx: Contexto, c: Curso, nota: number) {
  const { mundo } = ctx, edad = edadDe(mundo, protagonista(mundo)), yo = mundo.protagonistaId, curso = describirCurso(mundo, c);
  const tope = c.etapa === 'primaria' ? 1 : c.etapa === 'titulo' && c.de >= 4 ? 3 : 2;
  if (c.repetidos < tope || (c.etapa === 'eso' && c.anio === c.de && edad < 18)) {
    c.repetidos += 1;
    if (c.etapa !== 'titulo') nuevaClase(ctx, c, SIGUEN_AL_REPETIR, conPapel(mundo, ...QUEDAN));
    ctx.emitir('persona.efecto', { personaId: yo, felicidad: -8 });
    return ctx.emitir('diario.anotar', { texto: `Has suspendido ${curso} con un ${decimal(nota)}. Toca repetir.`, importante: c.etapa !== 'titulo' });
  }
  if (c.etapa === 'primaria' || (c.etapa === 'eso' && !c.adulto && c.anio < c.de && edad < 18)) {
    c.notas.push(nota);
    return pasarCurso(ctx, c);
  }
  ctx.emitir('persona.efecto', { personaId: yo, felicidad: -10 });
  dejar(ctx, c.etapa === 'eso' ? `Has cumplido la edad máxima en el instituto y te vas sin terminar ${escuelaDe(mundo).basica[1]}.` : `Has agotado las convocatorias y tienes que dejar ${nombreEstudio(mundo, idCurso(c))}.`);
}

function matricular(ctx: Contexto, id: string, privado = false, paga?: 'familia' | 'tu') {
  const { mundo } = ctx;
  const o = opcionesEstudio(mundo).find((x) => x.id === id);
  if (!o || o.motivo || (!privado && o.motivoPublico) || (privado && o.costePrivado === null)) throw new Error(o?.motivo ?? o?.motivoPublico ?? 'No puedes estudiar eso');
  const d = mundo.datos.estudios, antes = d.dejados.findLast((x) => x.id === id), adulto = edadDe(mundo, protagonista(mundo)) >= 18;
  if (id.startsWith('oposicion:')) empezar(ctx, 'oposicion', 1, 'publico', id.slice(10));
  else if (id === 'eso' || id === 'bach') empezar(ctx, id, o.anios, !adulto && d.centros.at(-1)?.etapa === 'eso' ? d.centros.at(-1)!.tipo : 'publico', undefined, adulto);
  else empezar(ctx, 'titulo', o.anios, privado ? 'privado' : 'publico', id);
  const c = d.curso!, { centro } = c;
  if (paga) c.paga = paga;
  delete d.aplazada;
  if (o.convalida) {
    c.anio = o.convalida + 1;
    c.notas = Array.from({ length: o.convalida }, (_, i) => antes?.notas?.[i] ?? 6.5);
    if (antes?.especialidad) c.especialidad = antes.especialidad;
  }
  d.dejados = d.dejados.filter((x) => x.id !== id);
  ctx.emitir('diario.anotar', {
    texto: id.startsWith('oposicion:') ? `Has empezado a preparar ${plazaDe(mundo).con} de ${o.nombre.toLowerCase()}.` : `Has ${antes && o.convalida ? 'retomado' : 'empezado'} ${o.nombre === 'Doctorado' ? 'el doctorado' : o.nombre} en ${elCentro(centro.nombre)}.${o.convalida ? ` Te han convalidado ${o.convalida === 1 ? 'un curso' : `${o.convalida} cursos`}.` : ''}`,
    importante: true,
  });
  ctx.emitir('estudios.empieza', {});
}

/** Estudios obligatorios: hasta qué edad lo dice cada país. */
export function motivoNoAbandonar(mundo: Mundo): string | null {
  const { escolar } = leyesDe(mundo);
  return edadDe(mundo, protagonista(mundo)) < escolar ? `Aquí es obligatorio estudiar hasta los ${escolar} años` : mundo.datos.sucesos.pendiente ? 'Antes tienes que tomar la decisión pendiente' : null;
}

const elCentro = (nombre: string) => `${/^(Instituto|Colegio)/.test(nombre) ? 'el' : 'la'} ${nombre}`;

/** El curso que corresponde a esa edad en este país. */
function cursoDeEdad(mundo: Mundo, edad: number): { etapa: 'infantil' | 'primaria' | 'eso' | 'bach'; anio: number; de: number } {
  const escuela = escuelaDe(mundo), en = edadesDe(escuela), [infantil, primaria, basica, superior] = escuela.cursos;
  return edad < en.primaria ? { etapa: 'infantil', anio: Math.max(1, edad - en.infantil + 1), de: infantil } : edad < en.eso ? { etapa: 'primaria', anio: edad - en.primaria + 1, de: primaria }
    : edad < en.bach ? { etapa: 'eso', anio: edad - en.eso + 1, de: basica } : { etapa: 'bach', anio: Math.min(superior, edad - en.bach + 1), de: superior };
}
/** Vuelve a las aulas en el curso de su edad, con lo que ya tuviera aprobado. */
function escolarizar(ctx: Contexto, tipo: TipoCentro, notas: number[] = [], repetidos = 0) {
  const { mundo } = ctx, d = mundo.datos.estudios, { etapa, anio, de } = cursoDeEdad(mundo, edadDe(mundo, protagonista(mundo)) - repetidos);
  const pasada = (id: string) => { if (!d.logros.some((l) => l.id === id)) d.logros.push({ id, nota: Math.round((mediaCurso(notas) ?? 6) * 10) / 10, anio: mundo.anio }); };
  if (etapa === 'eso' || etapa === 'bach') pasada('primaria');
  if (etapa === 'bach') pasada('eso');
  empezar(ctx, etapa, de, tipo);
  Object.assign(d.curso!, { anio, repetidos, notas: etapa === 'infantil' ? [] : Array.from({ length: anio - 1 }, (_, i) => notas[i] ?? 6) });
}

/** Lo que cuesta sentirse de allí: a quien es abierto, menos. */
const adaptarse = (mundo: Mundo, anios: number) => Math.max(1, anios - (caracterDe(mundo, mundo.protagonistaId).atributos.carisma >= 65 ? 1 : 0));

const CENTROS: TipoCentro[] = ['publico', 'concertado', 'privado'];
/** Un cambio de centro sin mudarse. Donde se paga, decide lo que gana la familia o tus notas. */
export function motivoNoCentro(mundo: Mundo, tipo: TipoCentro): string | null {
  const { curso: c } = mundo.datos.estudios, edad = edadDe(mundo, protagonista(mundo));
  if (!c) return 'No estás estudiando';
  if (c.adulto || c.etapa === 'oposicion' || c.etapa === 'infantil' || c.id === 'doctorado') return 'En estos estudios no se cambia de centro';
  if (c.etapa === 'titulo' && tipo === 'concertado') return 'No hay centros así para estos estudios';
  if (edad < 10) return 'De momento lo decide tu familia';
  if (c.recupera !== undefined) return 'Antes tienes que tomar la decisión pendiente';
  const falta = tipo === 'publico' || c.etapa === 'titulo' ? 0 : tipo === 'concertado' ? 24_000 : 46_000;
  if (falta && rentaFamiliar(mundo) < renta(mundo, falta) && (mediaCurso(c.notas) ?? 0) < 8.5) return 'En casa no se lo pueden permitir. Con una media de 8,5 entrarías con beca';
  return motivoNoHacer(mundo, CAMBIO);
}
const CAMBIO: Requisitos = { clave: 'centro', energia: 6 };
export const opcionesCentro = (mundo: Mundo) => CENTROS.map((tipo) => ({ tipo, motivo: motivoNoCentro(mundo, tipo), energia: costeEnergia(mundo, CAMBIO) })).filter((o) => o.motivo !== 'No hay centros así para estos estudios');

function trasladar(ctx: Contexto, tipo: TipoCentro, anios: number) {
  const { mundo } = ctx, c = mundo.datos.estudios.curso!;
  c.centro = centroNuevo(ctx, c.etapa, tipo, c.id);
  c.adapta = adaptarse(mundo, anios);
  mundo.datos.estudios.centros.push({ nombre: c.centro.nombre, etapa: c.etapa, tipo, desde: mundo.anio });
  nuevaClase(ctx, c, 0);
}

/** Pone a alguien en el curso que le toca, con su clase, cuando la partida sigue con esa persona. */
export function incorporar(ctx: Contexto, etapa: Etapa, anio: number, de: number, tipo: TipoCentro, id?: string) {
  if (etapa !== 'infantil' && etapa !== 'primaria' && estudiosCerrados(ctx.mundo)) return;
  empezar(ctx, etapa, de, tipo, id);
  Object.assign(ctx.mundo.datos.estudios.curso!, { anio, notas: Array.from({ length: etapa === 'infantil' ? 0 : anio - 1 }, () => 6.5) });
}

export const estudios: Sistema = {
  id: 'estudios',

  iniciar: ({ mundo }) => void (mundo.datos.estudios = { curso: null, esfuerzo: 'normal', logros: [], dejados: [], acceso: null, centros: [], refuerzo: 0, examen: null }),

  anual(ctx) {
    const { mundo } = ctx;
    const yo = protagonista(mundo);
    if (yo.fallecimiento) return;
    const datos = mundo.datos.estudios, edad = edadDe(mundo, yo), escuela = escuelaDe(mundo);
    // Lo que se quedó sin responder se resuelve solo.
    if (datos.examen) hacerAcceso(ctx, 'tranquilo');
    if (datos.curso && !['infantil', 'primaria'].includes(datos.curso.etapa) && estudiosCerrados(mundo)) dejar(ctx, `${SIN_ESTUDIOS}. Has tenido que dejar las clases.`);
    if (datos.curso?.recupera !== undefined) recuperar(ctx, 'fondo');
    if (datos.curso) {
      // Cada curso enseña un poco, y con los años se ve si se te da bien.
      if (datos.curso.etapa !== 'infantil') ctx.emitir('persona.aprende', { personaId: yo.id, atributos: DE_ESTUDIAR[datos.esfuerzo], habilidad: ['intelecto', { poco: 1, normal: 1.6, mucho: 2.4 }[datos.esfuerzo]]});
      evaluar(ctx, datos.curso);
      datos.refuerzo = 0;
      const c = datos.curso as Curso | null;
      if (c?.adapta) { c.adapta -= 1; if (c.adapta <= 0) delete c.adapta; }
      if (datos.esfuerzo !== 'normal') {
        ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: datos.esfuerzo === 'mucho' ? -2.5 : 1 });
      }
    } else if (datos.aplazada !== undefined && datos.aplazada < mundo.anio && edad <= 24 && mundo.datos.trabajo.empleo?.jornada !== 'completa' && !motivoNoUniversidad(mundo)) {
      delete datos.aplazada;
      ctx.emitir('decision.plantear', { origen: 'estudios', sucesoId: 'fin-pausa', texto: 'Se abre otra vez el plazo de matrícula. ¿Este año sí?', espera: true, cede: true, opciones: [aLaUniversidad(mundo), { id: 'mirar', texto: 'Decidir más tarde' }, { id: 'trabajar', texto: 'Dejar de estudiar y buscar trabajo' }] });
    } else if (edad === escuela.inicio) empezarEtapa(ctx, 'infantil');
    else if (edad > escuela.inicio && !mundo.datos.apuros.fuera && edad < Math.min(16, leyesDe(mundo).escolar) && !(edad >= edadesDe(escuela).eso && estudiosCerrados(mundo))) escolarizar(ctx, datos.centros.at(-1)?.tipo ?? 'publico');
    else if (conPapel(mundo, 'clase', 'profesor').length) renovarEntorno(ctx, 'estudios', []);
  },

  propio: true,

  escucha: {
    /** Los profesores también se jubilan o se van a otro centro. */
    'empleo.cambia'(ctx, { personaId, que }) {
      const { mundo } = ctx, { curso } = mundo.datos.estudios;
      if (!curso || vinculoCon(mundo, personaId)?.papel !== 'profesor' || que === 'contrato' || que === 'ascenso') return;
      const p = persona(mundo, personaId), quien = `tu ${p.sexo === 'hombre' ? 'profesor' : 'profesora'} ${p.nombre}`;
      dejarDeCoincidir(ctx, personaId);
      const nuevo = llegar(ctx, otroProfesor(ctx));
      darPlaza(ctx, curso);
      ctx.emitir('diario.anotar', { texto: `${quien} ${que === 'jubilacion' ? 'se ha jubilado' : 'se ha ido del centro'}. Ahora te da clase {persona}.`, tipo: 'amistad', personas: [nuevo.id], menor: true });
    },

    /** En el mismo país se traslada el expediente. En otro, los menores entran en el curso de su edad y los demás guardan lo aprobado. */
    'residencia.cambia'(ctx, { antes }) {
      const { mundo } = ctx, c = mundo.datos.estudios.curso, fuera = protagonista(mundo).paisId !== antes.paisId;
      if (!c) return;
      delete c.recupera;
      const escolar = !c.adulto && c.etapa !== 'titulo' && c.etapa !== 'oposicion';
      if (!fuera && c.etapa === 'oposicion') return;
      if (!fuera) { trasladar(ctx, c.centro.tipo, 2); return ctx.emitir('diario.anotar', { texto: `Has trasladado tu expediente a ${elCentro(c.centro.nombre)}. Pasillos nuevos, los mismos nervios.`, menor: true }); }
      if (!escolar || edadDe(mundo, protagonista(mundo)) >= edadesDe(escuelaDe(mundo)).fin) return dejar(ctx, c.notas.length ? 'Al mudarte has dejado los estudios a medias. Has guardado los papeles por si puedes convalidarlos.' : 'Al mudarte has dejado los estudios a medias.');
      if (edadDe(mundo, protagonista(mundo)) >= edadesDe(escuelaDe(mundo)).eso && estudiosCerrados(mundo)) return dejar(ctx, `${SIN_ESTUDIOS}. Has guardado los libros por si algún día puedes seguir.`);
      const { notas, repetidos, centro: { tipo } } = c;
      escolarizar(ctx, tipo, notas, repetidos);
      const n = mundo.datos.estudios.curso!;
      n.adapta = adaptarse(mundo, 3);
      ctx.emitir('diario.anotar', { texto: `Empiezas ${describirCurso(mundo, n)} en ${elCentro(n.centro.nombre)}. Aquí el colegio funciona de otra manera.`, importante: true });
    },

    'estudios.centro'(ctx, { tipo }) {
      const { mundo } = ctx, motivo = motivoNoCentro(mundo, tipo);
      if (motivo) throw new Error(motivo);
      hacer(ctx, CAMBIO);
      trasladar(ctx, tipo, 2);
      ctx.emitir('diario.anotar', { texto: `Te has cambiado a ${elCentro(mundo.datos.estudios.curso!.centro.nombre)}. Te toca aprenderte otra vez el nombre de todo el mundo.`, importante: true });
    },

    'estudios.expulsa'(ctx) {
      const { mundo } = ctx, c = mundo.datos.estudios.curso;
      if (!c) return;
      trasladar(ctx, 'publico', 2);
      ctx.emitir('diario.anotar', { texto: `Empiezas en ${elCentro(c.centro.nombre)}. Aquí nadie sabe nada de ti, y eso también es una oportunidad.` });
    },

    'estudios.acceso'(ctx) {
      const { mundo } = ctx, d = mundo.datos.estudios, motivo = motivoNoAcceso(mundo);
      if (motivo) throw new Error(motivo);
      hacer(ctx, REPETIR_ACCESO);
      const { nota, mejora } = examinar(ctx, d.logros.find((l) => l.id === 'bach')!.nota, 'intensivo');
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: mejora ? 5 : -3 });
      ctx.emitir('diario.anotar', { texto: `Te has presentado a ${escuelaDe(mundo).acceso} y has sacado un ${decimal(nota)} sobre 14. ${mejora ? 'Es tu mejor nota.' : 'Te quedas con la que ya tenías.'}`, importante: mejora });
      ctx.emitir('actividad.hecha', { clave: 'acceso', momentos: ['estudio'] });
    },

    'estudios.adapta'({ mundo }, { puntos }) {
      const c = mundo.datos.estudios.curso;
      if (!c) return;
      c.adapta = limitar((c.adapta ?? 0) + puntos, 0, 4);
      if (!c.adapta) delete c.adapta;
    },

    'estudios.refuerza': ({ mundo }, { puntos }) => void (mundo.datos.estudios.refuerzo = Math.round((mundo.datos.estudios.refuerzo + puntos) * 100) / 100),

    'estudios.premia'(ctx, { texto, honor }) {
      const { mundo } = ctx, c = mundo.datos.estudios.curso;
      if (c && honor) c.honores = (c.honores ?? 0) + 1;
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 6 });
      ctx.emitir('reputacion.cambia', { puntos: 2 });
      ctx.emitir('diario.anotar', { texto, importante: true });
    },

    'estudios.matricular': (ctx, { id, privado }) => matricular(ctx, id, privado),

    'estudios.universidad'(ctx) {
      const motivo = motivoNoUniversidad(ctx.mundo);
      if (motivo) throw new Error(motivo);
      elegirRama(ctx);
    },

    'estudios.deja'(ctx, { texto }) { if (ctx.mundo.datos.estudios.curso) dejar(ctx, texto); },
    'estudios.reanuda'(ctx, { tipo, notas, repetidos }) {
      const { mundo } = ctx;
      if (mundo.datos.estudios.curso) return;
      escolarizar(ctx, tipo, notas, repetidos);
      const n = mundo.datos.estudios.curso!;
      ctx.emitir('diario.anotar', { texto: `Has vuelto a clase: ${describirCurso(mundo, n)}. Eres de los mayores y ya no te da vergüenza preguntar.`, importante: true });
    },

    'estudios.esfuerzo': ({ mundo }, { esfuerzo }) => void (mundo.datos.estudios.esfuerzo = esfuerzo),

    'estudios.abandonar'(ctx) {
      const { curso } = ctx.mundo.datos.estudios;
      const motivo = curso ? motivoNoAbandonar(ctx.mundo) : 'No estás estudiando';
      if (motivo) throw new Error(motivo);
      dejar(ctx, `Has dejado ${curso!.etapa === 'eso' ? escuelaDe(ctx.mundo).basica[1] : curso!.etapa === 'oposicion' ? plazaDe(ctx.mundo).con : nombreEstudio(ctx.mundo, idCurso(curso!))} antes de terminar.`);
      ctx.emitir('persona.efecto', { personaId: ctx.mundo.protagonistaId, felicidad: 2 });
    },

    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) {
      if (origen !== 'estudios') return;
      const d = ctx.mundo.datos.estudios, c = d.curso;
      if (sucesoId === 'acceso') return void (d.examen && hacerAcceso(ctx, opcionId));
      if (sucesoId === 'recuperar') return void (c?.recupera !== undefined && recuperar(ctx, opcionId));
      if (sucesoId === 'rama') {
        const r = c?.etapa === 'titulo' && especialidadDe(tituloPorId(c.id!).campo, opcionId);
        if (!r) return;
        c.especialidad = r.id;
        ctx.emitir('persona.aprende', { personaId: ctx.mundo.protagonistaId, habilidad: [r.habilidad, 3] });
        return ctx.emitir('diario.anotar', { texto: `Has elegido tu especialidad: ${r.nombre.toLowerCase()}.` });
      }
      if (opcionId === 'uni') return elegirRama(ctx);
      if (opcionId === 'mirar' && d.acceso !== null) d.aplazada = ctx.mundo.anio;
      if (sucesoId.startsWith('uni ') && opcionId !== 'mirar') return responderUniversidad(ctx, sucesoId, opcionId);
      if (opcionId === 'trabajar') ctx.emitir('diario.anotar', { texto: 'Has decidido no seguir estudiando por ahora. Toca buscar trabajo.', importante: true });
      else if (opcionId === 'mirar') ctx.emitir('diario.anotar', { texto: 'Te has tomado un tiempo para pensar qué estudiar. En «Trabajo y estudios» tienes todas las opciones.', menor: true });
      else matricular(ctx, opcionId);
    },
  },
};
