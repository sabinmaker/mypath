import type { Nivel, Titulo } from '../titulos';

/**
 * El sistema educativo de cada país: etapas, edades, duración, nombres y examen para entrar en la universidad.
 * Los identificadores de las etapas (infantil, primaria, eso, bach) son comunes para que un título sirva en cualquier país.
 */
export interface Escuela {
  /** Con su artículo: «la ESO». */
  basica: [nombre: string, conArticulo: string];
  superior: string;
  medio: string;
  tecnico: string;
  grado: string;
  /** Plazas públicas. */
  plaza: string;
  /** Edad a la que se empieza el colegio. */
  inicio: number;
  /** Cursos de infantil, primaria, secundaria básica y secundaria superior. */
  cursos: [infantil: number, primaria: number, basica: number, superior: number];
  /** Años de una carrera corriente. Donde dura tres, el máster dura dos. */
  carrera: number;
  /** El examen para entrar en la universidad, con su artículo. */
  acceso: string;
  /** Cuánto sube o baja la nota que piden para entrar. */
  exigencia: number;
}
type Plan = Pick<Escuela, 'inicio' | 'cursos' | 'carrera' | 'acceso' | 'exigencia'>;
const e = (basica: [string, string], superior: string, medio: string, tecnico: string, grado: string, plan: Partial<Plan>, plaza = 'Concurso público'): Escuela => ({
  basica, superior, medio, tecnico, grado, plaza, inicio: 3, cursos: [3, 6, 3, 3], carrera: 4, acceso: 'el examen de acceso', exigencia: 0, ...plan,
});

export const ESCUELAS = {
  espana: e(['ESO', 'la ESO'], 'Bachillerato', 'FP de grado medio', 'FP de grado superior', 'Grado universitario', { cursos: [3, 6, 4, 2], acceso: 'la Selectividad' }, 'Oposición'),
  general: e(['Secundaria', 'la secundaria'], 'Secundaria superior', 'Formación profesional', 'Formación técnica superior', 'Grado universitario', {}),
  latina: e(['Secundaria', 'la secundaria'], 'Bachillerato', 'Técnico medio', 'Tecnicatura superior', 'Licenciatura', { cursos: [3, 6, 3, 2], carrera: 5, acceso: 'el examen de admisión', exigencia: -0.2 }),
  mexicana: e(['Secundaria', 'la secundaria'], 'Preparatoria', 'Técnico bachiller', 'Técnico superior universitario', 'Licenciatura', { acceso: 'el examen de admisión' }),
  chilena: e(['Enseñanza básica', 'la enseñanza básica'], 'Enseñanza media', 'Técnico de nivel medio', 'Técnico superior', 'Licenciatura', { inicio: 4, cursos: [2, 6, 2, 4], carrera: 5, acceso: 'la prueba de acceso' }),
  brasilena: e(['Enseñanza fundamental', 'la enseñanza fundamental'], 'Enseñanza media', 'Curso técnico', 'Tecnólogo', 'Grado universitario', { inicio: 4, cursos: [2, 5, 4, 3], acceso: 'el examen nacional ENEM' }),
  portuguesa: e(['Enseñanza básica', 'la enseñanza básica'], 'Enseñanza secundaria', 'Curso profesional', 'Curso técnico superior', 'Licenciatura', { cursos: [3, 4, 5, 3], carrera: 3, acceso: 'los exámenes nacionales' }),
  estadounidense: e(['Secundaria', 'la secundaria'], 'High school', 'Certificado profesional', 'Community college', 'Grado universitario', { inicio: 5, cursos: [1, 5, 3, 4], acceso: 'el SAT' }),
  britanica: e(['Secundaria', 'la secundaria'], 'A levels', 'Diploma profesional', 'Diploma superior', 'Grado universitario', { inicio: 4, cursos: [1, 6, 5, 2], carrera: 3, acceso: 'los exámenes finales de A levels', exigencia: 0.2 }),
  francesa: e(['Collège', 'el collège'], 'Lycée', 'Certificado profesional', 'Técnico superior', 'Licenciatura', { cursos: [3, 5, 4, 3], carrera: 3, acceso: 'el baccalauréat', exigencia: -0.4 }),
  alemana: e(['Secundaria', 'la secundaria'], 'Gymnasium', 'Formación dual', 'Escuela técnica superior', 'Grado universitario', { cursos: [3, 4, 6, 2], carrera: 3, acceso: 'el Abitur', exigencia: -0.2 }),
  italiana: e(['Scuola media', 'la scuola media'], 'Liceo', 'Formación profesional', 'Instituto técnico superior', 'Laurea', { cursos: [3, 5, 3, 5], carrera: 3, acceso: 'la Maturità', exigencia: -0.3 }),
  nordica: e(['Escuela básica', 'la escuela básica'], 'Gimnasio', 'Formación profesional', 'Escuela técnica superior', 'Grado universitario', { inicio: 6, cursos: [1, 6, 3, 3], carrera: 3, acceso: 'los exámenes finales del gimnasio' }),
  asiatica: e(['Secundaria', 'la secundaria'], 'Preparatoria', 'Escuela profesional', 'Colegio técnico superior', 'Grado universitario', { acceso: 'el examen nacional de acceso', exigencia: 0.7 }, 'Examen de funcionario'),
} satisfies Record<string, Escuela>;
export type IdEscuela = keyof typeof ESCUELAS;

/** Lo que un país hace distinto de los que comparten su modelo. */
const PROPIO: Record<string, Partial<Escuela>> = {
  cn: { acceso: 'el Gaokao', exigencia: 0.9 }, kr: { acceso: 'el Suneung', exigencia: 0.9 }, jp: { acceso: 'el examen común de acceso', exigencia: 0.6 },
  at: { acceso: 'la Matura', cursos: [3, 4, 4, 4] }, ch: { inicio: 4, cursos: [2, 6, 3, 3], acceso: 'la Matura' }, pl: { acceso: 'la Matura', cursos: [3, 4, 4, 4] },
  ar: { superior: 'Secundaria orientada', cursos: [2, 6, 3, 3], inicio: 4, acceso: 'el curso de ingreso' }, co: { cursos: [3, 5, 4, 2], acceso: 'las pruebas Saber' }, ec: { cursos: [3, 6, 3, 3] },
  ie: { superior: 'Senior cycle', cursos: [1, 7, 3, 3], carrera: 4, acceso: 'el Leaving Certificate' }, in: { cursos: [2, 5, 5, 2], acceso: 'el examen nacional de ingreso', exigencia: 0.6 },
  nl: { inicio: 4, cursos: [2, 6, 3, 3], carrera: 3 }, be: { cursos: [3, 6, 2, 4], carrera: 3 }, gr: { cursos: [2, 6, 3, 3], inicio: 4, acceso: 'los exámenes panhelénicos' },
  ru: { inicio: 4, cursos: [3, 4, 5, 2], acceso: 'el examen estatal unificado' }, tr: { cursos: [2, 4, 4, 4], inicio: 4, acceso: 'el examen central de acceso', exigencia: 0.5 },
  bo: { superior: 'Secundaria superior' }, cr: { superior: 'Educación diversificada' }, cu: { superior: 'Preuniversitario' }, gt: { superior: 'Ciclo diversificado' }, ni: { superior: 'Secundaria superior' },
  pa: { superior: 'Educación media' }, py: { superior: 'Educación media' }, pe: { superior: 'Secundaria superior' }, do: { superior: 'Secundaria superior' }, ve: { superior: 'Educación media' }, pr: { superior: 'Escuela superior', cursos: [3, 5, 4, 3], carrera: 4 },
  ph: { cursos: [1, 6, 4, 2], acceso: 'el examen de admisión' }, ca: { cursos: [1, 6, 2, 4] }, au: { cursos: [1, 6, 4, 2] }, nz: { cursos: [1, 6, 4, 2] },
};
/** Donde no se llama como en su modelo: el nombre del final del instituto y el examen con el que se termina. */
const SENIOR = 'Secundaria superior';
const EXAMEN: Record<string, string> = {
  sa: 'las pruebas Qudurat', kw: 'el examen final de secundaria', bh: 'el examen final de secundaria', qa: 'el examen final de secundaria', om: 'el examen del diploma general', ae: 'el examen final de secundaria',
  jo: 'el Tawjihi', ps: 'el Tawjihi', eg: 'el Thanaweya Amma', dz: 'el baccalauréat', tn: 'el baccalauréat', ma: 'el baccalauréat', mr: 'el baccalauréat', af: 'el Kankor', ir: 'el Konkur', il: 'los exámenes de Bagrut',
  pk: 'el examen HSSC', bd: 'el examen HSC', in: 'el examen nacional de ingreso', hk: 'el examen DSE', my: 'el examen STPM',
  ng: 'el WASSCE', gh: 'el WASSCE', gm: 'el WASSCE', sl: 'el WASSCE', lr: 'el WASSCE', ke: 'el KCSE', za: 'el Matric', bw: 'el BGCSE',
  na: 'los exámenes nacionales', zm: 'los exámenes nacionales', mw: 'los exámenes nacionales', ls: 'los exámenes nacionales', sz: 'los exámenes nacionales', ss: 'los exámenes nacionales',
  au: 'el examen final de secundaria', nz: 'los exámenes NCEA', ca: 'las notas del último curso',
};
const propias = new Map<string, Escuela>();
/** El sistema educativo de un país, con lo suyo propio. */
export function escuelaDelPais(paisId: string, modelo: IdEscuela): Escuela {
  let x = propias.get(paisId);
  if (!x) propias.set(paisId, (x = { ...ESCUELAS[modelo], ...(EXAMEN[paisId] && { acceso: EXAMEN[paisId], ...(modelo === 'britanica' && { superior: SENIOR }) }), ...PROPIO[paisId] }));
  return x;
}
/** Edad a la que empieza cada etapa y a la que se termina el instituto. */
export function edadesDe({ inicio, cursos: [infantil, primaria, basica, superior] }: Escuela) {
  const p = inicio + infantil, s = p + primaria, b = s + basica;
  return { infantil: inicio, primaria: p, eso: s, bach: b, fin: b + superior };
}
/** Lo que duran unos estudios en ese país. */
export const aniosDe = ({ carrera }: Escuela, t: Pick<Titulo, 'nivel' | 'anios'>): number => (t.nivel === 'grado' && t.anios === 4 ? carrera : t.nivel === 'master' && t.anios === 1 && carrera === 3 ? 2 : t.anios);

/** Cómo se consigue un empleo público en cada sitio. */
export const PLAZAS: Record<string, { varias: string; con: string }> = {
  Oposición: { varias: 'Oposiciones', con: 'la oposición' },
  'Concurso público': { varias: 'Concursos públicos', con: 'el concurso público' },
  'Examen de funcionario': { varias: 'Exámenes de funcionario', con: 'el examen de funcionario' },
};

export function nombreNivel(escuela: Escuela, nivel: Nivel): string {
  return { sin: `Sin terminar ${escuela.basica[1]}`, eso: escuela.basica[0], bach: escuela.superior, medio: escuela.medio, superior: escuela.tecnico, grado: escuela.grado, master: 'Máster', doctorado: 'Doctorado' }[nivel];
}
