import type { Atributo } from './caracter';
import { POR_NIVEL, type PreguntaTele } from './preguntas';
import { MAS_ESCENAS } from './pruebas-tele';

/** Programas inventados. */
export type TipoConcurso = 'preguntas' | 'cocina' | 'convivencia';
export interface FichaConcurso { nombre: string; que: string; detalle: string; energia: number; edad: [number, number]; casting: [Atributo, dificultad: number]; premio: number; /** Lo que cuesta presentarse, en euros de España. */ inscripcion: number; rondas: number; pasa: string; noPasa: string }
export const CONCURSOS: Record<TipoConcurso, FichaConcurso> = {
  preguntas: { nombre: 'La última respuesta', que: 'Concurso de preguntas', detalle: 'Diez preguntas, cada una más difícil, y tres ayudas. Puedes plantarte antes de contestar', energia: 14, edad: [18, 85], casting: ['inteligencia', 48], premio: 60_000, inscripcion: 30, rondas: 10,
    pasa: 'Has pasado el casting de «La última respuesta». Te han maquillado la frente dos veces.', noPasa: 'En el casting de «La última respuesta» te han dado las gracias muy deprisa.' },
  cocina: { nombre: 'Fuego lento', que: 'Concurso de cocina', detalle: 'Cuatro pruebas y una final. Cuenta lo bien que cocines', energia: 24, edad: [18, 75], casting: ['creatividad', 46], premio: 40_000, inscripcion: 80, rondas: 5,
    pasa: 'Has entrado en «Fuego lento». El delantal lleva tu nombre, casi bien escrito.', noPasa: 'En el casting de «Fuego lento» han probado tu plato, han asentido y no han llamado.' },
  convivencia: { nombre: 'La casa de al lado', que: 'Programa de convivencia', detalle: 'Cinco semanas a la vista de todos. Decide el público', energia: 32, edad: [18, 65], casting: ['carisma', 50], premio: 50_000, inscripcion: 150, rondas: 5,
    pasa: 'Vas a entrar en «La casa de al lado». Has metido en la maleta diez camisetas y ningún secreto.', noPasa: 'En el casting de «La casa de al lado» te han dicho que eres una persona «demasiado normal».' },
};
/** Lo que se lleva cada pregunta acertada, en euros de España. A partir de `seguro`, ese dinero ya no se pierde. */
export const ESCALERA = [300, 800, 1500, 3000, 5000, 8000, 14_000, 24_000, 40_000, 60_000];
export const SEGUROS = [3, 6];

const p = (texto: string, buena: string, ...otras: string[]) => ({ texto, opciones: [buena, ...otras] as PreguntaTele['opciones'] });
const G = 'Geografía', C = 'Ciencia', N = 'Naturaleza', M = 'Matemáticas', H = 'Cuerpo humano', L = 'Literatura', A = 'Arte', U = 'Música', T = 'Historia';
/** De qué van las primeras, en su orden. Las partidas empezadas las buscan por su sitio: las nuevas van siempre detrás. */
const TEMAS = [[M, C, G, N, M, H, G, T, N, U, 'Cocina', C, L, G], [C, G, A, H, N, G, G, C, 'Deporte', T, G, H, U, G], [C, H, G, N, T, H, L, G, M, A, 'Lengua', U, C, G]];
/** De fáciles a difíciles. */
const PRIMERAS = [
  [
    p('¿Cuántos lados tiene un hexágono?', 'Seis', 'Cinco', 'Siete', 'Ocho'),
    p('¿Qué planeta es famoso por sus anillos?', 'Saturno', 'Marte', 'Venus', 'Mercurio'),
    p('¿Cuál es el océano más grande?', 'El Pacífico', 'El Atlántico', 'El Índico', 'El Ártico'),
    p('¿Qué animal hace la miel?', 'La abeja', 'La avispa', 'La hormiga', 'La mariposa'),
    p('¿Cuántos minutos tiene una hora y media?', 'Noventa', 'Ochenta', 'Cien', 'Setenta y cinco'),
    p('¿Qué órgano bombea la sangre?', 'El corazón', 'El hígado', 'El pulmón', 'El riñón'),
    p('¿En qué continente está Egipto?', 'África', 'Asia', 'Europa', 'América'),
    p('¿Cuántos años tiene un siglo?', 'Cien', 'Diez', 'Cincuenta', 'Mil'),
    p('¿Cuál es el animal terrestre más alto?', 'La jirafa', 'El elefante', 'El camello', 'El avestruz'),
    p('¿Cuántas cuerdas tiene una guitarra clásica?', 'Seis', 'Cuatro', 'Cinco', 'Ocho'),
    p('¿De qué país es originario el sushi?', 'Japón', 'Corea del Sur', 'Tailandia', 'Vietnam'),
    p('¿Qué estrella nos da luz y calor?', 'El Sol', 'Sirio', 'La estrella polar', 'Vega'),
    p('¿Quién escribió «Don Quijote de la Mancha»?', 'Miguel de Cervantes', 'Lope de Vega', 'Francisco de Quevedo', 'Luis de Góngora'),
    p('¿Cuál es la capital de Francia?', 'París', 'Lyon', 'Marsella', 'Burdeos'),
  ],
  [
    p('¿Qué metal es líquido a temperatura ambiente?', 'El mercurio', 'El plomo', 'El estaño', 'El zinc'),
    p('¿Cuál es la capital de Australia?', 'Canberra', 'Sídney', 'Melbourne', 'Perth'),
    p('¿Quién pintó «La noche estrellada»?', 'Vincent van Gogh', 'Claude Monet', 'Paul Cézanne', 'Paul Gauguin'),
    p('¿Cuántos huesos tiene, más o menos, una persona adulta?', '206', '156', '306', '98'),
    p('¿Qué gas toman las plantas del aire para hacer la fotosíntesis?', 'Dióxido de carbono', 'Oxígeno', 'Nitrógeno', 'Helio'),
    p('¿En qué ciudad está el Coliseo?', 'Roma', 'Atenas', 'Nápoles', 'Estambul'),
    p('¿Cuál es el río más caudaloso del mundo?', 'El Amazonas', 'El Nilo', 'El Misisipi', 'El Danubio'),
    p('¿Qué instrumento mide los terremotos?', 'El sismógrafo', 'El barómetro', 'El anemómetro', 'El higrómetro'),
    p('¿Cuántas casillas tiene un tablero de ajedrez?', '64', '81', '49', '100'),
    p('¿En qué año llegó una persona a la Luna por primera vez?', '1969', '1959', '1975', '1981'),
    p('¿Cuál de estos países no está en el Cinturón de Fuego del Pacífico?', 'Portugal', 'Japón', 'Filipinas', 'Chile'),
    p('¿Qué vitamina ayuda a producir el sol en la piel?', 'La vitamina D', 'La vitamina C', 'La vitamina A', 'La vitamina K'),
    p('¿Quién compuso «Las cuatro estaciones»?', 'Antonio Vivaldi', 'Johann Sebastian Bach', 'Wolfgang Amadeus Mozart', 'Joseph Haydn'),
    p('¿Qué montes se usan como frontera entre Europa y Asia?', 'Los Urales', 'Los Alpes', 'Los Andes', 'Los Cárpatos'),
  ],
  [
    p('¿Cuál es el símbolo químico del wolframio?', 'W', 'Wo', 'Vm', 'Tu'),
    p('¿Qué parte de la célula lleva casi todo el ADN?', 'El núcleo', 'La membrana', 'El citoplasma', 'La pared'),
    p('¿Cuál es la capital de Mongolia?', 'Ulán Bator', 'Astaná', 'Taskent', 'Biskek'),
    p('¿Cuántos corazones tiene un pulpo?', 'Tres', 'Uno', 'Dos', 'Ocho'),
    p('¿Qué matemático griego gritó «¡eureka!», según la leyenda?', 'Arquímedes', 'Pitágoras', 'Euclides', 'Tales'),
    p('¿Cuál es el hueso más pequeño del cuerpo?', 'El estribo', 'El yunque', 'La rótula', 'El martillo'),
    p('¿Quién escribió «Frankenstein»?', 'Mary Shelley', 'Bram Stoker', 'Jane Austen', 'Edgar Allan Poe'),
    p('¿Qué lago es el más profundo del mundo?', 'El Baikal', 'El Victoria', 'El Titicaca', 'El Superior'),
    p('¿Cuál es el número primo que va después del 89?', '97', '91', '93', '95'),
    p('¿Qué pintor hizo los frescos del techo de la Capilla Sixtina?', 'Miguel Ángel', 'Rafael', 'Botticelli', 'Leonardo da Vinci'),
    p('¿Cómo se llama el miedo a los espacios abiertos o con mucha gente?', 'Agorafobia', 'Claustrofobia', 'Acrofobia', 'Nictofobia'),
    p('¿En qué país nació el compositor Frédéric Chopin?', 'Polonia', 'Francia', 'Hungría', 'Austria'),
    p('¿Qué luna de Júpiter es la más grande?', 'Ganimedes', 'Europa', 'Ío', 'Calisto'),
    p('¿Cuál es la moneda de Suiza?', 'El franco', 'El euro', 'La corona', 'El marco'),
  ],
];
export const PREGUNTAS: PreguntaTele[][] = PRIMERAS.map((l, n) => [...l.map((x, i) => ({ ...x, tema: TEMAS[n]![i]! })), ...POR_NIVEL[n]!]);

/** Lo que sale en cada semana o prueba. `apoyo` es lo que gustas al jurado o al público. */
export interface OpcionEscena { texto: string; prueba: [Atributo | 'cocina', dificultad: number]; bien: [texto: string, apoyo: number]; mal: [texto: string, apoyo: number] }
export interface Escena { id: string; texto: string; opciones: OpcionEscena[] }
const o = (texto: string, prueba: OpcionEscena['prueba'], bien: OpcionEscena['bien'], mal: OpcionEscena['mal']): OpcionEscena => ({ texto, prueba, bien, mal });
export const ESCENAS: Record<'cocina' | 'convivencia', Escena[]> = {
  cocina: [
    { id: 'huevos', texto: 'Primera prueba: un plato con huevos en veinte minutos.', opciones: [
      o('Una tortilla perfecta', ['cocina', 22], ['El jurado la ha cortado y nadie ha hablado durante un rato. Era buena señal.', 14], ['La tortilla se ha roto al girarla. Tú, casi también.', -13]),
      o('Un suflé', ['cocina', 48], ['El suflé ha subido, se ha quedado ahí y han aplaudido.', 25], ['El suflé ha bajado justo cuando se acercaba la cámara.', -18]),
      o('Unos huevos fritos con mucha historia', ['carisma', 48], ['Has contado lo de tu abuela y las patatas. El jurado ha pedido pan.', 16], ['La historia ha durado más que la cocción. Se han enfriado.', -12]) ] },
    { id: 'caja', texto: 'Caja misteriosa: dentro hay un pescado que no habías visto nunca.', opciones: [
      o('Hacerlo a la plancha, sin inventos', ['cocina', 25], ['Sencillo y en su punto. Alguien ha rebañado.', 13], ['Lo has dejado crudo por dentro y lo han enseñado muy de cerca.', -14]),
      o('Inventar una salsa', ['creatividad', 55], ['La salsa era de naranja y no debería haber funcionado. Ha funcionado.', 24], ['La salsa era de naranja. No ha funcionado.', -17]),
      o('Preguntar cómo se cocina', ['carisma', 40], ['Tu rival te lo ha explicado con todo detalle. Os habéis hecho gracia, y al público también.', 13], ['Tu rival te lo ha explicado mal. Muy sonriente.', -12]) ] },
    { id: 'equipo', texto: 'Prueba por equipos: hay que dar de comer a cien bomberos y nadie quiere mandar.', opciones: [
      o('Ponerte al mando', ['carisma', 55], ['Has organizado a seis personas con una cuchara de madera. Han comido los cien.', 24], ['Has mandado a dos personas a por la misma cebolla. Cuatro veces.', -17]),
      o('Encargarte del arroz', ['cocina', 38], ['El arroz ha salido suelto. Un bombero ha repetido tres veces.', 18], ['El arroz se podía cortar con cuchillo. Lo han hecho.', -16]),
      o('Fregar y ayudar a todos', ['disciplina', 40], ['Has fregado cuarenta ollas sin quejarte. El público te ha cogido cariño.', 13], ['Te has quedado fregando y casi nadie ha sabido que estabas.', -9]) ] },
    { id: 'postre', texto: 'Un postre delante de quien lo inventó.', opciones: [
      o('Seguir la receta al milímetro', ['disciplina', 52], ['Era idéntico. Quien lo inventó ha preguntado cuál era el suyo.', 20], ['Has confundido la sal con el azúcar. Era un bote sin etiqueta, pero era tu bote.', -20]),
      o('Darle la vuelta', ['creatividad', 60], ['Lo has deshecho en cinco partes y las cinco estaban buenas.', 27], ['Lo has deshecho en cinco partes. Nadie ha sabido volver a montarlo.', -19]),
      o('Hacerlo como en tu casa', ['cocina', 45], ['Han dicho que sabía a domingo por la tarde.', 21], ['Han dicho que sabía «a casa». No han dicho de quién.', -14]) ] },
    { id: 'final', texto: 'La final: tres platos, dos horas y tu familia mirando desde la grada.', opciones: [
      o('Tu menú de siempre, mejor que nunca', ['cocina', 50], ['Has cocinado como si no hubiera nadie mirando. El jurado ha cerrado los ojos al probarlo.', 24], ['Te has puesto a temblar en el segundo plato y se ha notado en el tercero.', -18]),
      o('Tres platos que no has hecho nunca', ['creatividad', 68], ['Nadie había probado eso antes. Tú tampoco.', 34], ['Había un motivo por el que nadie lo había probado antes.', -22]),
      o('Un solo ingrediente, tres maneras', ['disciplina', 58], ['Tres platos de zanahoria, y han pedido la receta de los tres.', 27], ['Al tercer plato de zanahoria, el jurado ha mirado el reloj.', -17]) ] },
  ],
  convivencia: [
    { id: 'entrada', texto: 'Primera noche en la casa. Hay ocho camas y sois nueve.', opciones: [
      o('Dormir en el sofá', ['disciplina', 35], ['Has cedido tu cama. Por la mañana todo el país sabía tu nombre.', 15], ['Has cedido tu cama y te has quejado de la espalda en cuatro idiomas.', -8]),
      o('Echarlo a suertes con mucho teatro', ['carisma', 48], ['Has montado un sorteo con calcetines. Ha sido lo más visto de la noche.', 19], ['Tu sorteo ha acabado en discusión, y la discusión ha acabado en antena.', -13]),
      o('Correr y elegir la mejor', ['fisico', 45], ['Has llegado a la mejor cama de un salto. A la gente le ha hecho gracia el salto.', 8], ['Has corrido, has resbalado y no te has quedado ni con la cama.', -9]) ] },
    { id: 'comida', texto: 'Alguien se está comiendo la comida de todos por la noche. Lo has visto.', opciones: [
      o('Hablarlo a solas', ['carisma', 45], ['Lo habéis hablado en la despensa. Ha pedido perdón y ha compartido las galletas.', 17], ['Le has hablado en voz baja, con el micrófono puesto.', -12]),
      o('Contarlo en la cena', ['carisma', 55], ['Lo has contado con tanta gracia que se ha reído hasta quien robaba.', 20], ['Se ha hecho un silencio larguísimo. Lo han puesto entero.', -17]),
      o('Callarte y pedir una galleta', ['inteligencia', 45], ['Ahora sois dos comiendo galletas a las tres de la mañana. El público os adora.', 14], ['Os han pillado a los dos. Tú tenías la boca llena.', -15]) ] },
    { id: 'pelea', texto: 'Dos personas de la casa llevan dos días sin hablarse y las dos quieren que elijas.', opciones: [
      o('Sentarlas a hablar', ['carisma', 55], ['Han hablado, han llorado y han hecho una tarta. Has quedado de maravilla.', 21], ['Ahora no se hablan entre ellas ni contigo.', -14]),
      o('Decir lo que piensas de cada una', ['carisma', 60], ['Has dicho la verdad y la han puesto con música. Has subido como la espuma.', 23], ['Has dicho la verdad. Toda. En directo.', -21]),
      o('Irte a regar las plantas', ['disciplina', 40], ['Has pasado la semana regando. Eres la persona más tranquila de la televisión.', 10], ['Has regado las plantas hasta ahogarlas. También ha salido.', -8]) ] },
    { id: 'llamada', texto: 'Te dejan un minuto de teléfono con tu casa, a cambio de que esta semana la casa entera coma solo arroz.', opciones: [
      o('Renunciar a la llamada', ['disciplina', 45], ['Has colgado antes de marcar. Todo el mundo te ha abrazado y ha comido macarrones.', 19], ['Has renunciado y lo has recordado en cada comida.', -9]),
      o('Llamar y pedir perdón', ['carisma', 50], ['Has llorado un minuto exacto. El arroz ha sabido a poco, pero nadie se ha quejado.', 16], ['Han contestado y estaban viendo otro programa.', -12]),
      o('Negociar que pongan la llamada y la comida', ['inteligencia', 60], ['Has convencido a la voz que da las órdenes. Nadie lo había conseguido.', 25], ['Has negociado tan bien que os habéis quedado sin llamada y con arroz.', -16]) ] },
    { id: 'final', texto: 'Última semana. Te piden un minuto para despedirte del público.', opciones: [
      o('Dar las gracias, sin más', ['carisma', 45], ['Has dado las gracias a cada persona por su nombre, también a quien limpia el estudio.', 18], ['Has dado las gracias y te has olvidado de tu mejor amistad de la casa.', -10]),
      o('Hacer reír', ['carisma', 62], ['Has imitado a toda la casa en un minuto. Han tenido que parar el programa.', 28], ['La imitación era buena. La persona imitada estaba delante, y no se ha reído.', -19]),
      o('Contar algo que nadie sabía', ['carisma', 50], ['Has contado algo tuyo, bajito, y el país ha bajado el volumen de todo lo demás.', 21], ['Lo que has contado ya lo había contado tu primo en una revista.', -12]) ] },
  ],
};
/** Todas las que pueden tocar. La última es siempre la final. */
export const TODAS_ESCENAS: Record<Exclude<TipoConcurso, 'preguntas'>, Escena[]> = { cocina: [...MAS_ESCENAS.cocina, ...ESCENAS.cocina], convivencia: [...MAS_ESCENAS.convivencia, ...ESCENAS.convivencia] };
/** Esta solo tiene sentido al entrar, y estas otras nunca el primer día. */
export const DE_ENTRADA = 'entrada', YA_DENTRO = ['visitas', 'espejo', 'nominacion', 'rumor'];
/** Lo que te dicen por teléfono, según lo segura que esté esa persona. {r} es la respuesta. */
export const POR_TELEFONO: [dudosa: string[], bastante: string[], segura: string[]] = [
  ['Uf. Por decir algo, {r}. Pero no te fíes de mí.', '¿{r}? No sé, me suena. Se corta, ¿eh?', 'Ni idea. Si fuera yo, diría {r}, y seguro que fallo.', 'Estaba con el horno. Pon {r}, pero no me eches la culpa.'],
  ['Creo que es {r}. Lo vi hace poco en algún sitio.', 'Yo diría {r}. Casi, casi pondría la mano en el fuego.', '{r}, me parece. Lo pusieron en un documental.', 'Me inclino por {r}. Un ochenta por ciento.'],
  ['{r}. Segurísimo. Cuelga y dilo.', 'Eso me lo sé: {r}.', '{r}, sin dudar. Y luego me invitas a cenar.', '¡{r}! Lo estaba gritando a la tele.'],
];
