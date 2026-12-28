/** Lo que distingue a unas personas de otras: atributos, rasgos, talentos y habilidades. Aquí solo hay datos. */

/** Atributos con un nivel propio, de 0 a 100. La felicidad, la salud, el estrés y la apariencia los calculan sus sistemas. */
export const ATRIBUTOS = ['inteligencia', 'carisma', 'disciplina', 'creatividad', 'fisico', 'humor'] as const;
export type Atributo = (typeof ATRIBUTOS)[number];
export const NOMBRE_ATRIBUTO: Record<Atributo, string> = {
  inteligencia: 'Inteligencia', carisma: 'Carisma', disciplina: 'Disciplina', creatividad: 'Creatividad', fisico: 'Condición física', humor: 'Humor',
};
export const DETALLE_ATRIBUTO: Record<Atributo, string> = {
  inteligencia: 'Cuenta en las notas, en los exámenes y en los trabajos técnicos. Sube al estudiar a fondo, leer y aprender cosas nuevas, hasta cierto punto.',
  carisma: 'Ayuda a gustar, a convencer, a hacer y cuidar amigos y a que te sigan en las redes. Sube tratando con gente, con el teatro, el baile y las citas, y hablando en público.',
  disciplina: 'Es la constancia: practicas mejor, rindes más y dejas antes lo que te hace daño. Sube mucho si entrenas, estudias o trabajas en serio año tras año, y baja si lo dejas.',
  creatividad: 'Cuenta en el arte, en los inventos y en los trabajos creativos. Sube con la música, el dibujo, la escritura y las aficiones de crear.',
  fisico: 'Mejora tus deportes, te da energía y protege tu salud. Baja con los años y sube con el ejercicio.',
  humor: 'Tener gracia. Ayuda en las citas, con los amigos, en las redes y encima de un escenario. Sube con las bromas, los monólogos y el teatro.',
};

/** En qué se nota un rasgo. Cada sistema lee lo suyo con `porRasgos`. */
export type Influencia =
  | 'animo' /* puntos de felicidad habitual */ | 'estres' /* puntos de estrés habitual */
  | 'trabajo' /* puntos de rendimiento */ | 'estudio' /* puntos de nota */ | 'practica' /* tanto por uno al aprender */
  | 'pareja' /* estabilidad, en puntos */ | 'amistad' /* tanto por uno al estrechar lazos */ | 'conocer' /* probabilidad de congeniar */
  | 'entrevista' | 'ascenso' /* probabilidad */ | 'negocio' /* puntos de fama */ | 'ahorro' /* tanto por uno que se gasta de menos */ | 'riesgo' /* tanto por uno en el peligro de cada año */;

export type GrupoGusto = 'Cuerpo' | 'Arte' | 'Casa' | 'Mente' | 'Aire libre' | 'Gente';
export interface FichaRasgo {
  hombre: string;
  mujer: string;
  /** Lo que se le explica al jugador. */
  detalle: string;
  /** Con los que no puede convivir. */
  opuestos?: string[];
  efectos: Partial<Record<Influencia, number>>;
  /** Lo que más disfruta. */
  gusta?: GrupoGusto[];
}

const r = (hombre: string, mujer: string, detalle: string, opuestos: string[], efectos: FichaRasgo['efectos'], gusta?: GrupoGusto[]): FichaRasgo => ({ hombre, mujer, detalle, opuestos, efectos, ...(gusta && { gusta }) });

/** Son independientes de los atributos: se puede ser tímido y tener mucho carisma. */
export const RASGOS: Record<string, FichaRasgo> = {
  sociable: r('Sociable', 'Sociable', 'Hace amigos con facilidad y los cuida.', ['timido', 'introvertido'], { animo: 2, amistad: 0.15, conocer: 0.1 }, ['Gente']),
  timido: r('Tímido', 'Tímida', 'Le cuesta dar el primer paso con desconocidos.', ['sociable', 'extrovertido'], { conocer: -0.14, entrevista: -0.05, estudio: 0.1 }),
  extrovertido: r('Extrovertido', 'Extrovertida', 'Se recarga con gente y entra bien a todo el mundo.', ['introvertido', 'timido'], { conocer: 0.13, entrevista: 0.04, estudio: -0.1 }, ['Gente']),
  introvertido: r('Introvertido', 'Introvertida', 'Prefiere pocas personas y ratos a solas. Se concentra bien.', ['extrovertido', 'sociable'], { conocer: -0.09, practica: 0.08, estudio: 0.12 }, ['Mente', 'Casa']),
  alegre: r('Alegre', 'Alegre', 'Está de buen humor casi siempre.', ['melancolico'], { animo: 8, amistad: 0.05 }),
  melancolico: r('Melancólico', 'Melancólica', 'Le pesan más las cosas, y las siente más hondo.', ['alegre'], { animo: -8, practica: 0.04 }, ['Arte']),
  optimista: r('Optimista', 'Optimista', 'Se levanta antes de los golpes y vive con menos estrés.', ['pesimista'], { animo: 5, estres: -6 }),
  pesimista: r('Pesimista', 'Pesimista', 'Espera lo peor. A cambio, gasta con cuidado.', ['optimista'], { animo: -5, estres: 5, ahorro: 0.05 }),
  valiente: r('Valiente', 'Valiente', 'Se atreve con lo que otros dejan pasar, también con el peligro.', ['prudente'], { riesgo: 0.12, negocio: 3, entrevista: 0.02 }),
  prudente: r('Prudente', 'Prudente', 'Se lo piensa dos veces. Ahorra y corre menos peligros.', ['valiente', 'impulsivo'], { riesgo: -0.1, ahorro: 0.07 }),
  generoso: r('Generoso', 'Generosa', 'Da sin llevar la cuenta. Se le quiere y le cuesta ahorrar.', ['egoista'], { amistad: 0.15, pareja: 4, ahorro: -0.05, animo: 2 }),
  egoista: r('Egoísta', 'Egoísta', 'Mira primero por lo suyo. Ahorra más y se queda con menos amigos.', ['generoso'], { amistad: -0.18, pareja: -6, ahorro: 0.06 }),
  tranquilo: r('Tranquilo', 'Tranquila', 'Casi nada le altera.', ['impulsivo'], { estres: -9, animo: 3, pareja: 3 }, ['Aire libre', 'Casa']),
  impulsivo: r('Impulsivo', 'Impulsiva', 'Actúa antes de pensar, con el dinero y con las personas.', ['tranquilo', 'paciente', 'prudente'], { pareja: -7, ahorro: -0.08, riesgo: 0.1 }),
  paciente: r('Paciente', 'Paciente', 'Sabe esperar. Aprende mejor y aguanta más en pareja.', ['impulsivo'], { practica: 0.1, pareja: 5, estres: -3 }, ['Casa', 'Aire libre']),
  trabajador: r('Trabajador', 'Trabajadora', 'No le asusta el esfuerzo. Rinde más y descansa menos.', ['perezoso'], { trabajo: 6, estudio: 0.25, practica: 0.07, estres: 3 }),
  perezoso: r('Perezoso', 'Perezosa', 'Deja para mañana lo que puede. Vive con menos estrés.', ['trabajador', 'ambicioso', 'responsable'], { trabajo: -6, estudio: -0.3, practica: -0.12, estres: -5 }),
  responsable: r('Responsable', 'Responsable', 'Se puede contar con su palabra, en el trabajo y en casa.', ['desordenado', 'perezoso'], { trabajo: 4, estudio: 0.2, pareja: 2, riesgo: -0.05 }),
  desordenado: r('Desordenado', 'Desordenada', 'Pierde papeles, llega tarde y a veces se le ocurren cosas geniales.', ['responsable'], { trabajo: -4, estudio: -0.15, ahorro: -0.04 }, ['Arte']),
  ambicioso: r('Ambicioso', 'Ambiciosa', 'Quiere llegar lejos: asciende antes y se exige más.', ['perezoso'], { ascenso: 0.05, trabajo: 3, negocio: 4, estres: 6 }),
  competitivo: r('Competitivo', 'Competitiva', 'Da lo mejor cuando hay algo que ganar.', [], { practica: 0.07, ascenso: 0.03, amistad: -0.05, estres: 3 }, ['Cuerpo']),
  leal: r('Leal', 'Leal', 'Está cuando hace falta. Sus relaciones duran.', ['rencoroso'], { pareja: 7, amistad: 0.1 }),
  rencoroso: r('Rencoroso', 'Rencorosa', 'No olvida lo que le hacen.', ['leal'], { animo: -3, pareja: -4, amistad: -0.08 }),
  desconfiado: r('Desconfiado', 'Desconfiada', 'Tarda en abrirse. Es difícil engañarle.', [], { conocer: -0.07, pareja: -4, riesgo: -0.05, ahorro: 0.03 }),
  curioso: r('Curioso', 'Curiosa', 'Quiere saber cómo funciona todo.', [], { estudio: 0.25, practica: 0.07 }, ['Mente']),
  creativo: r('Creativo', 'Creativa', 'Ve las cosas de otra manera y necesita hacer algo con ello.', [], { negocio: 2, practica: 0.04 }, ['Arte']),
};
export const MAX_RASGOS = 4;
/** Dos rasgos que no pueden darse a la vez. */
export const chocan = (a: string, b: string) => !!RASGOS[a]?.opuestos?.includes(b) || !!RASGOS[b]?.opuestos?.includes(a);

/** Las doce capacidades: lo que se aprende practicando, desde cero. */
export const HABILIDADES = ['musica', 'deporte', 'dibujo', 'cocina', 'escritura', 'manualidades', 'teatro', 'intelecto', 'social', 'negocios', 'liderazgo', 'ingenio'] as const;
export type Habilidad = (typeof HABILIDADES)[number];
export const NOMBRE_HABILIDAD: Record<Habilidad, string> = {
  musica: 'Música', deporte: 'Atlético', dibujo: 'Arte', cocina: 'Cocina', escritura: 'Escritura', manualidades: 'Trabajo manual',
  teatro: 'Actuación', intelecto: 'Intelecto', social: 'Don de gentes', negocios: 'Negocios', liderazgo: 'Liderazgo', ingenio: 'Ingenio',
};
/** Cómo se dice dentro de una frase. */
export const habilidadEnFrase = (h: Habilidad) => (h === 'deporte' ? 'el deporte' : NOMBRE_HABILIDAD[h].toLowerCase());
/** El atributo que se pone en marcha con cada una. */
export const ATRIBUTO_DE: Record<Habilidad, Atributo> = {
  musica: 'creatividad', deporte: 'fisico', dibujo: 'creatividad', cocina: 'creatividad', escritura: 'creatividad', manualidades: 'disciplina',
  teatro: 'carisma', intelecto: 'inteligencia', social: 'carisma', negocios: 'carisma', liderazgo: 'carisma', ingenio: 'creatividad',
};
export const DETALLE_HABILIDAD: Record<Habilidad, string> = {
  musica: 'Para tocar, cantar, bailar y vivir de la música', deporte: 'Para que te acepten en un deporte y mejorar antes', dibujo: 'Para pintar, hacer fotos, diseñar y vender tus obras', cocina: 'Para cocinar en casa, en concursos y en restaurantes',
  escritura: 'Para escribir libros, guiones y trabajar en prensa', manualidades: 'Para los oficios, las reparaciones y el huerto', teatro: 'Para actuar, hacer magia y salir en el cine', intelecto: 'Para la ciencia, los exámenes y el ajedrez',
  social: 'Para atender a la gente, negociar y convencer', negocios: 'Para que tus empresas ganen más y vender mejor', liderazgo: 'Para ascender, dirigir equipos y la política', ingenio: 'Para inventar, programar y resolver averías',
};

/** Un talento es raro, y nadie tiene más de uno. `en`: las capacidades que hace crecer. */
export const TALENTOS = {
  actuacion: { nombre: 'Actuación', detalle: 'Teatro, cine y todo lo que pasa encima de un escenario', en: ['teatro'] },
  musica: { nombre: 'Música', detalle: 'Los instrumentos, el canto y el baile', en: ['musica'] },
  deporte: { nombre: 'Deporte', detalle: 'Cualquier deporte se te dará mejor que a casi nadie', en: ['deporte'] },
  crimen: { nombre: 'Crimen', detalle: 'Es menos probable que te pillen', en: [] },
  arte: { nombre: 'Arte', detalle: 'Dibujar, pintar, esculpir y hacer fotos', en: ['dibujo'] },
  escritura: { nombre: 'Escritura', detalle: 'Relatos, novelas, poesía y guiones', en: ['escritura'] },
  estudios: { nombre: 'Estudios', detalle: 'Aprendes antes y sacas mejores notas', en: ['intelecto'] },
  cocina: { nombre: 'Cocina', detalle: 'De los guisos de siempre a la alta cocina', en: ['cocina'] },
} as const satisfies Record<string, { nombre: string; detalle: string; en: readonly Habilidad[] }>;
export type Talento = keyof typeof TALENTOS;
export const TALENTOS_IDS = Object.keys(TALENTOS) as Talento[];
/** Una de cada diez personas nace con talento; una de cada cuatro, si lo tiene su padre o su madre. `seNota`: la edad a la que salta a la vista. */
export const NACER_CON = { talento: 0.1, deFamilia: 0.25, mismo: 0.7, seNota: 6 };
