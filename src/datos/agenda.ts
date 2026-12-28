/** La agenda de la familia real: los actos que salen cada año, lo que hace quien reina y lo que cuesta la Casa. */
import type { NombreLugar } from '../dibujos/lugares.mjs';
import { op, type Lance } from './lances';
import { ACTOS_DE_SIEMPRE, type FichaActo } from './realeza';

/** Cuántos momentos hay al año y cuántas propuestas llegan para llenarlos. */
export const AGENDA = { momentos: 3, propuestas: 6, encargos: 2 };

const acto = (nombre: string, detalle: string, lugar: NombreLugar, dibujo: string, energia: number, edad: number, prueba: FichaActo['prueba'], bien: FichaActo['bien'], mal: FichaActo['mal'], coste?: number): FichaActo => ({ nombre, detalle, lugar, dibujo, energia, edad, prueba, bien, mal, ...(coste && { coste }) });
export const ACTOS: Record<string, FichaActo> = {
  ...ACTOS_DE_SIEMPRE,
  desfile: acto('Ir al desfile nacional', 'De pie, dos horas, y te enfocan todo el rato', 'manifestacion', 'medalla', 10, 12, ['disciplina', 34], [5, 1, ['Has aguantado el desfile entero sin moverte. A un caballo le ha costado más que a ti.']], [-4, -2, ['En mitad del desfile has bostezado. Dura dos segundos y lo han puesto a cámara lenta.']]),
  colegio: acto('Inaugurar un colegio', 'Preguntan sin filtro', 'aula', 'pizarra', 8, 12, ['carisma', 28], [5, 4, ['Has cortado la cinta y te has quedado a la clase de plástica. Vuelves con un collar de macarrones.']], [-2, 1, ['Un niño te ha preguntado para qué sirves. Has tardado demasiado en contestar.']]),
  mercado: acto('Pasear por un mercado', 'Mucha gente y muchas manos', 'tienda', 'manzana', 9, 14, ['carisma', 38], [7, 4, ['En el mercado te han dado a probar once quesos. Has dicho que sí a los once.']], [-4, -1, ['Has preguntado cuánto cuesta un tomate con demasiada sorpresa.']]),
  deporte: acto('Ir a una final', 'El palco es incómodo y hay que ser neutral', 'estadio', 'trofeo', 7, 12, ['disciplina', 36], [4, 5, ['Has entregado la copa y has abrazado también a quien la había perdido.']], [-5, 3, ['Se te ha escapado un salto con el gol. Medio país lo ha celebrado contigo; la otra mitad, no.']]),
  bomberos: acto('Dar las gracias a los bomberos', 'Han tenido un verano muy largo', 'cuartel', 'casco', 9, 12, ['carisma', 32], [7, 4, ['Has comido con los bomberos en su cocina y has fregado tu plato. Lo ha contado quien secaba.']], [-2, 0, ['Has bajado por la barra del cuartel. Mal. Todo el mundo ha sido muy amable.']]),
  museo: acto('Abrir una exposición', 'Hay que decir algo de los cuadros', 'plato', 'museo', 8, 14, ['inteligencia', 42], [5, 3, ['Has hablado cinco minutos de un cuadro sin mirar el papel. La pintora te ha pedido que se lo repitas.']], [-3, -1, ['Has elogiado un extintor. Estaba en la pared y tenía muy buena luz.']]),
  libros: acto('Entregar un premio de letras', 'Mejor si te has leído el libro', 'escenario', 'libro', 9, 16, ['inteligencia', 48], [6, 3, ['Has citado una frase de la página doscientas. Nadie esperaba que llegaras tan lejos.']], [-4, -2, ['Has contado el final del libro premiado delante de quien lo iba a vender.']]),
  barco: acto('Bautizar un barco', 'La botella tiene que romperse', 'crucero', 'barco', 8, 14, ['fisico', 34], [4, 4, ['La botella se ha roto a la primera y el barco ha salido como si llevara prisa.']], [-2, 2, ['La botella ha rebotado cuatro veces. A la quinta la ha roto un marinero con la mano.']]),
  arboles: acto('Plantar un bosque', 'Con botas y pala de verdad', 'huerto', 'regadera', 11, 12, ['fisico', 30], [6, 5, ['Has plantado cuarenta árboles y mañana no podrás levantar los brazos.']], [-1, 1, ['Has plantado uno del revés. Dicen que a lo mejor agarra.']]),
  universidad: acto('Abrir el curso en la universidad', 'Preguntan después, y se nota', 'graduacion', 'birrete', 9, 18, ['inteligencia', 52], [6, 3, ['Te has quedado una hora contestando preguntas en el patio de la facultad.']], [-5, -3, ['Te han abucheado al entrar y has dado las gracias. Pensabas que era otra cosa.']]),
  embajadores: acto('Recibir a los embajadores', 'Cuarenta nombres y cuarenta saludos', 'palacio', 'globo', 10, 18, ['inteligencia', 46], [4, 1, ['Has acertado los cuarenta nombres. A uno le has preguntado por su perro.']], [-3, -2, ['Has saludado dos veces a la misma persona. La segunda, con más alegría.']]),
  soldados: acto('Despedir a una misión', 'Hay familias mirando', 'cuartel', 'cascomilitar', 9, 18, ['carisma', 40], [6, -1, ['Has hablado con las familias una por una. Has llegado tarde a todo lo demás y nadie ha protestado.']], [-4, -3, ['Has dicho «que lo paséis bien». Querías decir otra cosa.']]),
  empresa: acto('Visitar una fábrica', 'Con bata, gafas y muchos datos', 'oficina', 'fabrica', 8, 16, ['inteligencia', 40], [4, 1, ['Has preguntado cómo funciona una máquina y te lo han explicado con ganas. Ya sabes cómo se cierra una lata.']], [-3, 0, ['Has apretado un botón que no debías. La línea ha parado cuarenta minutos.']]),
  cocina: acto('Servir en un comedor social', 'Sin cámaras, si puede ser', 'comedor', 'pan', 11, 14, ['carisma', 34], [8, 5, ['Has servido doscientos platos. Una señora te ha dicho que la sopa necesitaba sal, y tenía razón.']], [-4, -2, ['Alguien avisó a la prensa. Parecía preparado, y no lo era.']]),
  radio: acto('Ir a un programa de radio', 'Una hora en directo y sin guion', 'movil', 'antena', 9, 18, ['carisma', 52], [9, 5, ['Has elegido cuatro canciones y has contado por qué. La tercera ha hecho llorar a quien presentaba.']], [-7, -3, ['Creías que el micrófono estaba apagado.']]),
  regata: acto('Salir en la regata', 'Compites de verdad', 'playa', 'ancla', 12, 16, ['fisico', 50], [6, 6, ['Has quedado en cuarto lugar y ha sido por mérito propio: el viento no sabe de títulos.']], [-1, 1, ['Has volcado delante de la tribuna. Te han aplaudido más que a quien ganó.']]),
  carta: acto('Contestar las cartas', 'Llegan más de mil al mes', 'despacho', 'sobre', 8, 12, ['disciplina', 40], [6, 3, ['Has contestado noventa cartas a mano. Una era de una clase entera y te han vuelto a escribir.']], [-1, -2, ['Has contestado doce y has confundido dos sobres. Alguien ha recibido el pésame por su boda.']]),
  moda: acto('Ir a la semana de la moda', 'Se hablará de lo que lleves', 'escenario', 'elegante', 8, 18, ['carisma', 46], [6, 4, ['Has ido con una chaqueta de hace nueve años. Se ha agotado una igual en una tarde.']], [-5, -2, ['Han calculado lo que cuesta tu abrigo en meses de alquiler.']]),
  pueblo: acto('Visitar un pueblo pequeño', 'Diecinueve vecinos y una banda', 'calle', 'casa', 10, 12, ['carisma', 26], [7, 5, ['En el pueblo han sacado las sillas a la calle. Te has ido de noche, con un queso y tres apodos.']], [-2, 0, ['Has dicho el nombre del pueblo de al lado. No se llevan bien.']]),
};
export const actoPorId = (id: string) => ACTOS[id];

export type Oficio = 'navidad' | 'gobierno' | 'honores' | 'visita';
/** Lo que solo hace quien lleva la corona, una vez al año. */
export const REINAR: Record<Oficio, { nombre: string; detalle: string; dibujo: string; energia: number }> = {
  navidad: { nombre: 'Discurso de Navidad', detalle: 'Lo ve medio país mientras cena', dibujo: 'tele', energia: 10 },
  gobierno: { nombre: 'Reunirte con el gobierno', detalle: 'Escuchas, preguntas y no mandas', dibujo: 'carpeta', energia: 8 },
  honores: { nombre: 'Dar títulos y medallas', detalle: 'A quién se los das también habla de ti', dibujo: 'medalla', energia: 8 },
  visita: { nombre: 'Recibir a otra corona', detalle: 'Tres días de visita y una cena con once copas', dibujo: 'corona', energia: 14 },
};
export const LANCES_REINAR: Record<Oficio, Lance[]> = {
  navidad: [
    { id: 'n-tono', texto: 'El discurso de este año dura siete minutos. Te preguntan por dónde quieres empezar.', opciones: [
      op('Por la gente que cena sola', ['Has empezado hablando de quien cena solo. Al día siguiente ha llamado medio país a su tía.', { popular: 9, felicidad: 4 }]),
      op('Por un chiste', ['El chiste ha funcionado. Lo ha repetido hasta quien no te quiere.', { popular: 11, felicidad: 5 }], { prueba: ['carisma', 56], mal: ['Tras el chiste ha habido un silencio que se ha oído en siete minutos de discurso.', { popular: -7, felicidad: -4 }] }),
      op('Por lo que ha salido mal', ['Has reconocido dos errores de la Casa. Nadie recordaba un discurso así.', { popular: 12, felicidad: 1 }], { prueba: ['inteligencia', 52], mal: ['Has reconocido uno que nadie conocía.', { popular: -9, felicidad: -4 }] }),
    ] },
    { id: 'n-sitio', texto: 'Quieren grabar el discurso en otro sitio este año. Hay tres propuestas sobre la mesa.', opciones: [
      op('En la cocina de palacio', ['Se veía un cazo detrás. Han preguntado más por el cazo que por el discurso.', { popular: 7, felicidad: 4 }]),
      op('En un hospital, de guardia', ['Lo has leído entre dos turnos. Una enfermera ha pasado por detrás y ha saludado.', { popular: 11, felicidad: 2 }], { prueba: ['carisma', 44], mal: ['Habéis molestado más de lo que habéis ayudado, y lo ha dicho la supervisora.', { popular: -6, felicidad: -2 }] }),
      op('En el salón de siempre', ['El mismo sillón, el mismo árbol. A mucha gente le gusta que haya algo que no cambia.', { popular: 3 }]),
    ] },
    { id: 'n-fallo', texto: 'Se ha ido la luz en palacio a diez minutos de grabar el discurso.', opciones: [
      op('Grabarlo con velas', ['Con las velas ha quedado precioso. Lo han copiado tres anuncios.', { popular: 10, felicidad: 5 }]),
      op('Esperar a que vuelva', ['Ha vuelto a las dos horas. Has leído con cara de haber esperado dos horas.', { popular: 1, felicidad: -1 }]),
      op('Hacerlo de memoria, en la calle', ['Lo has dicho en la puerta, con abrigo y con vecinos mirando.', { popular: 13, felicidad: 5 }], { prueba: ['inteligencia', 58], mal: ['Se te ha olvidado la mitad. La otra mitad, no era la buena.', { popular: -6, felicidad: -4 }] }),
    ] },
  ],
  gobierno: [
    { id: 'g-ley', texto: 'Quien gobierna te cuenta una ley muy discutida. No puedes cambiarla, pero te pregunta qué te parece.', opciones: [
      op('Preguntar a quién perjudica', ['Has hecho una sola pregunta. Se han marchado con ella y han retocado dos artículos.', { popular: 6, felicidad: 3 }], { prueba: ['inteligencia', 54], mal: ['La pregunta se ha filtrado mal contada. Parecía una opinión.', { popular: -7, felicidad: -3 }] }),
      op('Escuchar y no opinar', ['Has escuchado cuarenta minutos sin mover una ceja. Es justo tu papel.', { popular: 2 }]),
      op('Decir claramente que no te gusta', ['Lo has dicho claro. Ahora se habla de ti y no de la ley.', { popular: -6, felicidad: 4 }]),
    ] },
    { id: 'g-crisis', texto: 'El gobierno se ha quedado sin apoyos y nadie quiere sentarse con nadie. Te piden que los recibas.', opciones: [
      op('Recibirlos uno a uno', ['Han sido nueve cafés en un día. Al noveno ya había acuerdo, y tú ya no podías dormir.', { popular: 9, felicidad: -1 }], { prueba: ['carisma', 54], mal: ['Han salido más enfadados de lo que entraron, y todos por la misma puerta.', { popular: -5, felicidad: -3 }] }),
      op('Sentarlos a todos en la misma mesa', ['Una mesa redonda, sin móviles y sin postre hasta que hablaran. Ha funcionado.', { popular: 13, felicidad: 5 }], { prueba: ['carisma', 62], mal: ['Uno se ha levantado a los seis minutos. Los demás, a los siete.', { popular: -8, felicidad: -4 }] }),
      op('Esperar a que se arreglen solos', ['Ha tardado cuatro meses. Te han dibujado durmiendo en una viñeta.', { popular: -5 }]),
    ] },
    { id: 'g-gasto', texto: 'El gobierno quiere bajar lo que cuesta la Casa. Traen una hoja con números en rojo.', opciones: [
      op('Aceptarlo entero', ['Has firmado sin discutir. Se han quedado sin discurso.', { popular: 10, felicidad: -2 }], { coste: 18_000 }),
      op('Negociar la mitad', ['Habéis partido la diferencia y las sillas viejas se arreglarán en vez de cambiarse.', { popular: 4 }]),
      op('Defender cada gasto', ['Has explicado para qué sirve cada cosa, hasta el señor de los relojes.', { popular: 5, felicidad: 2 }], { prueba: ['inteligencia', 58], mal: ['No has sabido explicar los pavos reales.', { popular: -10, felicidad: -3 }] }),
    ] },
  ],
  honores: [
    { id: 'h-medalla', texto: 'Queda una medalla de este año y tres nombres en la lista.', opciones: [
      op('Dársela a una limpiadora jubilada', ['Cuarenta años limpiando el mismo hospital. Se ha puesto en pie toda la sala.', { popular: 10, felicidad: 6 }]),
      op('Dársela a una estrella de la canción', ['Ha cantado al recogerla. El vídeo lo ha visto todo el mundo.', { popular: 6, felicidad: 3 }], { prueba: ['carisma', 46], mal: ['No ha venido. Ha mandado a su representante, con gafas de sol.', { popular: -6, felicidad: -2 }] }),
      op('Dársela a quien pagó el tejado', ['Era muy generoso. También era muy evidente.', { popular: -9, dinero: 9000 }]),
    ] },
    { id: 'h-titulo', texto: 'Un pueblo entero ha pedido un título para la médica que se quedó cuando se fueron todos.', opciones: [
      op('Dárselo allí, en la plaza', ['Lo has entregado en la plaza, con banda. Ha tenido que salir a atender a medio discurso.', { popular: 11, felicidad: 6 }]),
      op('Dárselo en palacio', ['Ha venido con las dos únicas personas que podían cubrirla. Se han ido corriendo.', { popular: 4, felicidad: 2 }]),
      op('Preguntarle qué quiere de verdad', ['Quería una ambulancia. Ya la tienen, y no lleva tu nombre.', { popular: 13, felicidad: 7 }], { coste: 24_000 }),
    ] },
    { id: 'h-retirar', texto: 'Alguien a quien diste un título hace años acaba de ser condenado por estafa.', opciones: [
      op('Quitárselo hoy mismo', ['Se lo has quitado en una nota de tres líneas. No hacía falta una cuarta.', { popular: 8, felicidad: 1 }]),
      op('Esperar al recurso', ['Era lo prudente. Ha parecido otra cosa.', { popular: -7, felicidad: -2 }]),
      op('Pedir perdón por habérselo dado', ['Has dicho que te equivocaste. Se dice poco y se agradece mucho.', { popular: 11, felicidad: 2 }], { prueba: ['carisma', 48], mal: ['Has pedido perdón de una forma que parecía culpa de otra persona.', { popular: -6, felicidad: -3 }] }),
    ] },
  ],
  visita: [
    { id: 'v-cena', texto: 'Viene otra casa real a cenar. A media tarde avisan de que no comen nada de lo que hay en el menú.', opciones: [
      op('Cambiar el menú entero', ['La cocina lo ha hecho en tres horas. Hay quien ha pedido la receta y quien ha pedido vacaciones.', { popular: 5, felicidad: 2 }], { coste: 6000 }),
      op('Hacer tortillas para todos', ['Tortillas en vajilla de oro. Ha sido la mejor cena en años.', { popular: 10, felicidad: 6 }], { prueba: ['carisma', 50], mal: ['Se lo han tomado como una indirecta.', { popular: -6, felicidad: -3 }] }),
      op('Servir lo previsto', ['Han cenado pan. Mucho pan.', { popular: -6, felicidad: -2 }]),
    ] },
    { id: 'v-regalo', texto: 'La visita trae un regalo de Estado: un camello joven, con papeles y con carácter.', opciones: [
      op('Donarlo a un santuario', ['Vive en un prado con burros. Mandan fotos por Navidad.', { popular: 8, felicidad: 4 }]),
      op('Quedártelo en los jardines', ['Se ha comido las rosas de tres generaciones. A la gente le ha encantado.', { popular: 6, felicidad: 6 }], { coste: 7000 }),
      op('Devolverlo con una excusa', ['La excusa era buena, pero la han traducido mal.', { popular: -8, felicidad: -3 }]),
    ] },
    { id: 'v-protocolo', texto: 'Vuestras dos escoltas no se ponen de acuerdo en quién entra primero por la puerta.', opciones: [
      op('Entrar a la vez', ['La puerta era estrecha. Habéis entrado riendo y esa ha sido la foto.', { popular: 9, felicidad: 5 }]),
      op('Ceder el paso', ['Has cedido el paso. Aquí ha gustado regular; fuera, muchísimo.', { popular: 3, felicidad: 2 }]),
      op('Exigir lo que dice el protocolo', ['El protocolo te daba la razón. Tardaron cuarenta minutos en comprobarlo, de pie.', { popular: -4, felicidad: -1 }]),
    ] },
  ],
};

/** Más cosas que pasan en palacio. Las que llevan `con: 'suya'` son con alguien de la familia. */
export const MAS_LANCES: Lance[] = [
  { id: 'perro', con: 'menor', texto: 'El perro de palacio se ha colado en la foto oficial y se ha sentado delante de todos.', opciones: [
    op('Abrazarlo y seguir', ['Es la foto oficial más pedida de la historia. El perro no ha hecho declaraciones.', { popular: 9, felicidad: 5 }]), op('Pedir que repitan la foto', ['La segunda está muy bien. Nadie la ha usado.', { popular: -1 }]), op('Ponerte detrás del perro', ['No se te ve, pero se sabe que estás.', { popular: 5, felicidad: 4 }]) ] },
  { id: 'jarron', con: 'menor', texto: 'Has roto un jarrón de trescientos años jugando en el pasillo. No te ha visto nadie.', opciones: [
    op('Contarlo', ['Se han enfadado un día y te han respetado bastantes más.', { popular: 3, felicidad: 2 }]), op('Esconder los trozos', ['Los han encontrado en Navidad, dentro de otro jarrón.', { felicidad: -4, popular: -2 }]), op('Pegarlo con cuidado', ['Ha aguantado. Sigues sin poder mirarlo.', { felicidad: 3 }], { prueba: ['creatividad', 48], mal: ['Ahora tiene el asa por dentro.', { felicidad: -2 }] }) ] },
  { id: 'uniforme', con: 'menor', texto: 'Tu clase quiere ir de excursión en autobús. La escolta prefiere que vayas en coche aparte.', opciones: [
    op('Pedir ir en el autobús', ['Has ido en la última fila. La escolta iba en la penúltima, con mochila.', { felicidad: 7, popular: 4 }], { prueba: ['carisma', 34], mal: ['Han dicho que no, y encima el autobús ha llegado antes.', { felicidad: -4 }] }), op('Ir en el coche', ['Has llegado antes que nadie y has esperado al sol.', { felicidad: -3 }]), op('Quedarte en casa', ['Te han traído una piedra de recuerdo. Es una buena piedra.', { felicidad: -2 }]) ] },
  { id: 'mote', con: 'menor', texto: 'En la tele te han puesto un mote por la cara que pusiste en una misa.', opciones: [
    op('Repetir la cara en la siguiente', ['La has repetido a propósito. Ahora el mote es un cariño.', { popular: 8, felicidad: 5 }]), op('No mirar la tele', ['A los diez días el mote era de otra persona.', { felicidad: 1 }]), op('Pedir que lo quiten', ['Lo han quitado. Lo han sustituido.', { popular: -4, felicidad: -4 }]) ] },
  { id: 'mayordomo', con: 'adulto', texto: 'Quien lleva la casa desde antes de que nacieras se jubila. No quiere fiesta.', opciones: [
    op('Hacerle tú la cena', ['Has cocinado tú. Ha pedido permiso para no terminárselo.', { felicidad: 6, popular: 2 }]), op('Hacer fiesta igual', ['Ha llorado en la fiesta que no quería. Hay que saber perder.', { felicidad: 5 }], { coste: 3000 }), op('Respetarlo', ['Le has dado la mano muy largo rato.', { felicidad: 2 }]) ] },
  { id: 'cuentafalsa', con: 'adulto', texto: 'Hay una cuenta falsa con tu nombre que tiene mucha más gracia que tú.', opciones: [
    op('Seguirla desde la tuya', ['La has seguido. Os contestáis los viernes y el país no trabaja.', { popular: 10, felicidad: 5 }]), op('Pedir que la cierren', ['La han cerrado y han abierto catorce.', { popular: -6, felicidad: -2 }]), op('Contratar a quien la lleva', ['Ahora escribe tus discursos. Se nota y se agradece.', { popular: 8, felicidad: 2 }], { coste: 8000 }) ] },
  { id: 'multa', con: 'adulto', texto: 'Te han puesto una multa por aparcar mal. El agente se ha dado cuenta de quién eras a medio escribir.', opciones: [
    op('Pedirle que la termine', ['La has pagado ese mismo día y la has enmarcado.', { popular: 9 }], { coste: 200 }), op('Explicar que tenías prisa', ['También tenía prisa la ambulancia que no pasaba.', { popular: -11, felicidad: -3 }]), op('Dejar que lo decida él', ['La ha roto. Alguien lo estaba grabando.', { popular: -9, felicidad: -2 }]) ] },
  { id: 'serie', con: 'adulto', texto: 'Una plataforma prepara una serie sobre tu familia. Quien hace de ti es bastante peor persona.', opciones: [
    op('Verla y no decir nada', ['La has visto entera en un fin de semana. El capítulo cinco es buenísimo.', { felicidad: 2, popular: 2 }]), op('Invitar al reparto a palacio', ['Han venido todos. Quien hace de ti te ha pedido perdón y consejos.', { popular: 9, felicidad: 5 }], { prueba: ['carisma', 48], mal: ['Se han llevado ideas para la segunda temporada.', { popular: -7, felicidad: -4 }] }), op('Intentar que no se estrene', ['Se ha estrenado una semana antes.', { popular: -9, felicidad: -4 }]) ] },
  { id: 'audio', con: 'adulto', texto: 'Se ha filtrado un audio tuyo quejándote de un acto. Reconocerían esa voz en cualquier sitio.', opciones: [
    op('Pedir perdón en persona', ['Has vuelto al sitio y has pedido perdón. Te han dado otra ración.', { popular: 7, felicidad: 1 }]), op('Decir que está sacado de contexto', ['Han publicado el contexto. Era peor.', { popular: -13, felicidad: -6 }]), op('Reírte de ti', ['Has dicho que la queja era justa y el tono, lamentable.', { popular: 9, felicidad: 3 }], { prueba: ['carisma', 54], mal: ['La risa ha parecido de ellos, no de ti.', { popular: -8, felicidad: -4 }] }) ] },
  { id: 'joya', con: 'adulto', texto: 'Un museo de fuera asegura que una joya de la familia se la llevaron de allí hace dos siglos.', opciones: [
    op('Devolverla', ['La has llevado tú, en una caja sobre las rodillas. Han puesto tu nombre en una sala.', { popular: 11, felicidad: 4 }]), op('Pedir que lo investiguen', ['Ha tardado un año y era verdad. Al menos lo habías pedido tú.', { popular: 5 }]), op('Negarlo', ['Había una carta. Siempre hay una carta.', { popular: -14, felicidad: -5 }]) ] },
  { id: 'vecinas', con: 'adulto', texto: 'Unas vecinas acampan delante de palacio: van a derribar su edificio.', opciones: [
    op('Bajar a hablar con ellas', ['Has bajado con termos. No has prometido nada y te lo han agradecido.', { popular: 9, felicidad: 3 }], { prueba: ['carisma', 46], mal: ['Has dicho «algo se hará». Mañana estará escrito en una pancarta.', { popular: -6, felicidad: -3 }] }), op('Mandar una carta a quien decide', ['La carta ha llegado y alguien la ha leído. A veces basta.', { popular: 4 }]), op('Entrar por la otra puerta', ['También había cámaras en la otra puerta.', { popular: -10, felicidad: -4 }]) ] },
  { id: 'trabajo', con: 'adulto', texto: 'Te ofrecen ser la imagen de una marca de relojes. Pagan mucho y no lo prohíbe nadie.', opciones: [
    op('Decir que no', ['Has dicho que no. Tu reloj sigue atrasando cuatro minutos.', { popular: 4 }]), op('Aceptar y donarlo todo', ['Lo has donado con recibo y todo. Los relojes también han quedado contentos.', { popular: 8, felicidad: 3 }]), op('Aceptar y quedártelo', ['El anuncio es elegante. Los comentarios, no.', { popular: -15, dinero: 40_000, felicidad: -2 }]) ] },
  { id: 'moneda', con: 'rey', texto: 'Van a hacer la moneda nueva con tu cara. Hay tres perfiles para elegir.', opciones: [
    op('El que más se parece', ['Has salido como eres. Tu nariz va a pagar muchos cafés.', { popular: 5, felicidad: 2 }]), op('El que más favorece', ['Han tardado una tarde en comparar la moneda con una foto.', { popular: -5, felicidad: 1 }]), op('Pedir que salga otra cosa', ['Ahora sale un faro. Preguntan por el faro y lo cuentas con mucho gusto.', { popular: 9, felicidad: 4 }]) ] },
  { id: 'indulto', con: 'rey', texto: 'Una madre te pide en la calle que hables por su hijo, que está en prisión. No depende de ti.', opciones: [
    op('Decirle la verdad', ['Le has explicado que no puedes. Te ha dado las gracias por no mentir.', { popular: 5, felicidad: -2 }]), op('Prometer que lo mirarás', ['Lo has mirado y no podías hacer nada. Se lo has dicho tú, por teléfono.', { popular: 2, felicidad: -4 }]), op('Pasarle el caso a quien sabe', ['Una abogada lo ha leído entero. Había un error en la página nueve.', { popular: 9, felicidad: 5 }], { prueba: ['inteligencia', 50], mal: ['El caso se ha perdido entre dos despachos.', { popular: -5, felicidad: -4 }] }) ] },
  { id: 'protagonismo', con: 'suya', texto: '{persona} cree que le has quitado el sitio en la foto del balcón. Lleva dos semanas sin hablarte.', opciones: [
    op('Cederle el siguiente acto', ['Lo ha hecho muy bien. Lo sabe, y te lo ha dicho.', { persona: 12, popular: -1 }]), op('Hablarlo a solas', ['Habéis hablado dos horas y solo cinco minutos eran del balcón.', { persona: 9, felicidad: 3 }], { prueba: ['carisma', 46], mal: ['Habéis acabado hablando de una bicicleta de hace veinte años.', { persona: -10, felicidad: -3 }] }), op('Dejar que se le pase', ['No se le ha pasado. Se le ha asentado.', { persona: -12 }]) ] },
  { id: 'deudas', con: 'suya', texto: '{persona} debe dinero y te lo ha contado antes de que lo cuente la prensa.', opciones: [
    op('Pagarlo tú', ['Lo has pagado y no se ha publicado nada. Te debe una, y lo sabe.', { persona: 14 }], { coste: 22_000 }), op('Ayudarle a contarlo', ['Lo habéis contado juntos. Ha durado tres días en vez de tres meses.', { persona: 10, popular: 3 }], { prueba: ['inteligencia', 48], mal: ['La rueda de prensa ha traído dos deudas más.', { persona: -4, popular: -9 }] }), op('No meterte', ['Ha salido el domingo, a doble página, con una foto vieja.', { persona: -14, popular: -8 }]) ] },
  { id: 'novios', con: 'suya', texto: 'Han fotografiado a {persona} con alguien a quien la Casa no conocía.', opciones: [
    op('Invitarles a comer', ['Ha venido con un bizcocho y se ha manchado en el primer plato. Os cae bien.', { persona: 13, popular: 4, felicidad: 3 }]), op('Pedir respeto a la prensa', ['Os han dejado en paz casi un mes.', { persona: 9, popular: 2 }]), op('Pedirle que lo deje', ['No lo ha dejado. A ti, un poco.', { persona: -18, felicidad: -3 }]) ] },
  { id: 'marcharse', con: 'suya', texto: '{persona} te cuenta que está pensando en dejar la familia real e irse lejos.', opciones: [
    op('Decirle que haga lo que necesite', ['Lo está pensando. Que no le hayas frenado le ha ayudado a quedarse un poco más.', { persona: 14, felicidad: 2 }]), op('Recordarle lo que perdería', ['Ha asentido a todo y no ha escuchado nada.', { persona: -8 }]), op('Contárselo al resto', ['Ahora lo sabe hasta el jardinero.', { persona: -20, popular: -2 }]) ] },
];

/** Lo que se decide de la Casa. Se cobra en cariño, no en dinero. */
export type Nivel = 'poco' | 'normal' | 'mucho';
export const CASA = {
  vida: { nombre: 'Cómo se vive', opciones: { poco: ['Con sencillez', 'Gusta fuera. Dentro, algo menos'], normal: ['Lo de siempre', 'Nadie lo comenta'], mucho: ['Con todo lujo', 'Tú disfrutas y la gente lo critica'] }, popular: { poco: 2, normal: 0, mucho: -4 }, felicidad: { poco: -1, normal: 0, mucho: 3 } },
  personal: { nombre: 'Personal de palacio', opciones: { poco: ['Doce personas', 'El palacio se va estropeando'], normal: ['Cuarenta personas', 'Se nota poco a poco'], mucho: ['Más de cien', 'Todo impecable, y sale caro'] }, popular: { poco: 1, normal: 0, mucho: -2 }, estado: { poco: -9, normal: -4, mucho: 1 } },
} as const;
export const OBRAS = { coste: 20_000, sube: 35, domingos: { popular: 6, estado: -8 } };

/** Lo que hacéis tu hijo o tu hija y tú para que un día sepa llevarlo. */
export const PREPARAR = ['{persona} te ha acompañado a un acto y ha contado las lámparas. Eran cuarenta y tres.', 'Has enseñado a {persona} a dar la mano a trescientas personas sin que duela.', '{persona} ha leído contigo un discurso tuyo y ha tachado la mitad. Con razón.', 'Has sentado a {persona} en una reunión aburrida. Al salir te ha hecho la única pregunta que importaba.', 'Le has contado a {persona} la vez que lo hiciste todo mal. Es lo que mejor ha escuchado.'];
