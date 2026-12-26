import type { Atributo } from './caracter';
import type { Cria } from './familia';
import type { Trato } from '../sistemas/trato';
import { MAS_ACCIONES } from './masAcciones';

export type Grupo = 'pareja' | 'familia' | 'amistad';
export type ClaseAccion = 'charla' | 'juntos' | 'salir' | 'detalle' | 'hijos' | 'cumplido' | 'roce' | 'paso';

export interface FichaAccion {
  id: string;
  nombre: string;
  clase: ClaseAccion;
  /** Edad mínima del protagonista y de la otra persona. */
  edad: [yo: number, otro: number];
  edadMaxima?: number;
  /** Hasta qué edad de la otra persona. */
  suyaMaxima?: number;
  /** Con quién se puede hacer; sin este dato, con cualquiera. */
  con?: Grupo[];
  /** Solo con tus hijos. */
  hijos?: true;
  cercania?: [min: number, max: number];
  /** Exige que la otra persona sea al menos así de mayor que tú. */
  mayorQueTu?: number;
  /** Precio en España. Hasta los 18 años lo paga la familia. */
  coste?: number;
  /** Hay que estar en la misma ciudad. */
  presencial?: true;
  /** Probabilidad de salir bien antes de contar carisma, confianza y carácter. */
  base: number;
  atributo?: Atributo;
  /** Rasgos del protagonista que la facilitan. */
  ayuda?: string[];
  /** Rasgos de la otra persona con los que entra peor. */
  molesta?: string[];
  /** Lo que baja la relación aunque se lo tome con calma: siempre hace daño. */
  duele?: number;
  /** Lo que deja en un hijo que aún crece. */
  cria?: Cria;
  /** Lo que aprende la otra persona, si es tu hijo. */
  ensena?: Partial<Record<Atributo, number>>;
  bien: ResultadoAccion;
  /** Ni bien ni mal. */
  regular: string[];
  mal: ResultadoAccion;
}

export interface ResultadoAccion {
  cercania: number;
  felicidad?: number;
  trato?: Partial<Trato>;
  /** Atracción que despierta en alguien con quien no hay nada. */
  quimica?: number;
  energia?: number;
  aprende?: Partial<Record<Atributo, number>>;
  textos: string[];
}

/** En los textos: `[o|a]` concuerda contigo y `<o|a>` con la otra persona. `{noticia}` y `{estado}` salen de su vida. */
export const ACCIONES: FichaAccion[] = [
  // Conversar: una acción, un resultado
  {
    id: 'hablar', nombre: 'Hablar un rato', clase: 'charla', edad: [5, 4], base: 0.74, atributo: 'social', ayuda: ['sociable', 'extrovertido', 'curioso'],
    bien: { cercania: 7, felicidad: 2, textos: ['Has tenido una larga conversación con {persona}. Se os ha ido el tiempo volando.', 'Has hablado con {persona} de todo un poco. Os habéis reído mucho.', '{persona} te ha contado cómo le van las cosas y has escuchado con ganas.'] },
    regular: ['Has hablado con {persona} del tiempo, de series y poco más.', 'Habéis charlado un rato {persona} y tú. Nada que recordar, nada que lamentar.'],
    mal: { cercania: -3, felicidad: -1, textos: ['Has intentado hablar con {persona}, pero no estabais en la misma conversación.', 'Has hablado con {persona} y habéis acabado discutiendo por una tontería.'] },
  },
  {
    id: 'comoesta', nombre: 'Preguntar cómo está', clase: 'charla', edad: [6, 5], base: 0.82, atributo: 'social', ayuda: ['generoso', 'leal', 'paciente'], molesta: ['desconfiado'], cria: 'escucha',
    bien: { cercania: 6, felicidad: 1, trato: { confianza: 4, intimidad: 3 }, textos: ['Le has preguntado a {persona} cómo está, y has esperado a la respuesta de verdad. {estado}'] },
    regular: ['Le has preguntado a {persona} cómo está. «Tirando», ha dicho.'],
    mal: { cercania: -1, textos: ['Le has preguntado a {persona} cómo está y ha respondido que mejor no preguntes.'] },
  },
  {
    id: 'secreto', nombre: 'Contar algo personal', clase: 'charla', edad: [11, 10], cercania: [40, 100], base: 0.78, ayuda: ['leal'],
    bien: { cercania: 11, felicidad: 5, trato: { confianza: 7, intimidad: 11 }, textos: ['Le has contado a {persona} algo que no sabía nadie. Ha sabido escuchar.', 'Has abierto el corazón a {persona} y ha hecho lo mismo contigo.'] },
    regular: ['Le has contado a {persona} algo tuyo. No ha sabido qué decir, pero se ha quedado a tu lado.'],
    mal: { cercania: -14, felicidad: -7, trato: { confianza: -14 }, textos: ['Le has contado un secreto a {persona} y a los pocos días lo sabía todo el mundo.'] },
  },
  {
    id: 'consejo', nombre: 'Pedir consejo', clase: 'charla', edad: [8, 25], mayorQueTu: 15, base: 0.82, ayuda: ['prudente', 'curioso'],
    bien: { cercania: 7, felicidad: 2, trato: { respeto: 4 }, aprende: { inteligencia: 0.6, disciplina: 0.4 }, textos: ['Le has pedido consejo a {persona} y te ha contado cómo salió de algo parecido.', '{persona} ha pensado un buen rato antes de responderte. Te ha servido.'] },
    regular: ['Le has pedido consejo a {persona}. Te ha dicho que hagas lo que creas mejor.'],
    mal: { cercania: -1, textos: ['Le has pedido consejo a {persona}. Te ha soltado un sermón de dos horas.'] },
  },
  {
    id: 'aconsejar', nombre: 'Dar un consejo', clase: 'charla', edad: [12, 8], cercania: [30, 100], base: 0.6, atributo: 'inteligencia', ayuda: ['prudente', 'paciente'], molesta: ['rencoroso', 'desconfiado', 'impulsivo'], cria: 'limites', ensena: { disciplina: 0.5, inteligencia: 0.3 },
    bien: { cercania: 7, felicidad: 2, trato: { respeto: 7 }, textos: ['Le has dado un consejo a {persona}. Semanas después te ha dicho que tenías razón.', '{persona} ha apuntado lo que le has dicho. Literalmente, en un papel.'] },
    regular: ['Le has dado un consejo a {persona}. Ha asentido como quien oye llover.'],
    mal: { cercania: -6, felicidad: -1, trato: { roce: 6 }, textos: ['Le has dado un consejo a {persona} que no te había pedido. Se ha notado.'] },
  },
  {
    id: 'felicitar', nombre: 'Felicitar', clase: 'charla', edad: [5, 3], base: 0.86, ayuda: ['alegre', 'generoso'], cria: 'apoyo',
    bien: { cercania: 7, felicidad: 2, trato: { roce: -3 }, textos: ['Has felicitado a {persona}{noticia}. Le ha hecho más ilusión de la que ha querido enseñar.', 'Has sido de los primeros en felicitar a {persona}{noticia}.'] },
    regular: ['Has felicitado a {persona}{noticia}. Te ha dado las gracias.'],
    mal: { cercania: -3, textos: ['Has felicitado a {persona}{noticia}. Ha sonado a compromiso.'] },
  },
  {
    id: 'animar', nombre: 'Animar', clase: 'charla', edad: [6, 4], base: 0.7, atributo: 'carisma', ayuda: ['alegre', 'optimista', 'paciente'], cria: 'apoyo',
    bien: { cercania: 9, felicidad: 2, trato: { confianza: 5, intimidad: 4, roce: -4 }, textos: ['{persona} pasaba un mal momento y has conseguido que se riera.', 'Has estado con {persona} hasta que ha vuelto a tener ganas de levantar la persiana.'] },
    regular: ['Has intentado animar a {persona}. Al menos no ha estado a solas.'],
    mal: { cercania: -3, felicidad: -1, textos: ['Le has dicho a {persona} que todo pasa por algo. Ha preferido cambiar de sala.'] },
  },
  {
    id: 'perdon', nombre: 'Pedir disculpas', clase: 'charla', edad: [5, 4], base: 0.58, atributo: 'social', ayuda: ['leal', 'tranquilo', 'paciente'], molesta: ['rencoroso'],
    bien: { cercania: 20, felicidad: 6, trato: { confianza: 8, roce: -32 }, textos: ['Le has pedido perdón a {persona}. Os habéis dado un abrazo largo.', 'Has dado el primer paso con {persona} y ha merecido la pena.'] },
    regular: ['Le has pedido perdón a {persona}. Lo acepta, pero dice que olvidar es otra cosa.'],
    mal: { cercania: -1, felicidad: -4, textos: ['Le has pedido perdón a {persona}, pero todavía necesita tiempo.'] },
  },
  {
    id: 'agradecer', nombre: 'Dar las gracias', clase: 'charla', edad: [5, 4], cercania: [30, 100], base: 0.88, ayuda: ['generoso', 'leal'],
    bien: { cercania: 7, felicidad: 3, trato: { respeto: 4, confianza: 2 }, textos: ['Le has dado las gracias a {persona} por todo, así, sin que tocara. Se ha emocionado un poco.', 'Le has dicho a {persona} lo mucho que cuenta para ti.'] },
    regular: ['Le has dado las gracias a {persona}. «No es nada», ha contestado.'],
    mal: { cercania: -1, textos: ['Le has dado las gracias a {persona} y se ha quedado pensando qué querías pedirle.'] },
  },
  {
    id: 'cumplido', nombre: 'Decirle algo bonito', clase: 'cumplido', edad: [8, 6], base: 0.68, atributo: 'carisma', ayuda: ['alegre', 'extrovertido'], molesta: ['timido', 'desconfiado'],
    bien: { cercania: 10, felicidad: 1, quimica: 5, textos: ['Le has hecho un cumplido a {persona} y se ha puesto <colorado|colorada>.', 'Le has dicho a {persona} algo bonito y era verdad.'] },
    regular: ['Le has hecho un cumplido a {persona}. Ha dicho que gracias y ha mirado el móvil.'],
    mal: { cercania: -6, quimica: -4, textos: ['Le has hecho un cumplido a {persona} y ha sonado rarísimo.'] },
  },
  {
    id: 'cumplidoaspecto', nombre: 'Decirle que hoy va genial', clase: 'cumplido', edad: [6, 6], base: 0.66, atributo: 'carisma', ayuda: ['alegre', 'extrovertido'], molesta: ['timido', 'desconfiado'],
    bien: { cercania: 10, felicidad: 1, textos: ['Le has dicho a {persona} que hoy iba genial. Se ha mirado en el primer escaparate que ha encontrado.', 'Le has dicho a {persona} que ese corte de pelo le queda de maravilla. Llevaba toda la mañana esperando que alguien lo notara.'] },
    regular: ['Le has dicho a {persona} que iba genial. «¿Esto? Es viejísimo», ha contestado.'],
    mal: { cercania: -6, textos: ['Le has dicho a {persona} que hoy iba genial. «¿Hoy?», ha preguntado.'] },
  },
  {
    id: 'cumplidoforma', nombre: 'Decirle que te gusta cómo es', clase: 'cumplido', edad: [8, 6], base: 0.7, atributo: 'carisma', ayuda: ['melancolico', 'timido'], molesta: ['desconfiado'],
    bien: { cercania: 12, felicidad: 2, trato: { intimidad: 4 }, textos: ['Le has dicho a {persona} que te gusta su forma de ser. Se ha quedado sin palabras, y eso no pasa casi nunca.', 'Le has dicho a {persona} que ojalá hubiera más gente así. Te ha dado las gracias bajito.'] },
    regular: ['Le has dicho a {persona} que te gusta cómo es. Ha cambiado de tema, pero sonreía.'],
    mal: { cercania: -5, textos: ['Le has dicho a {persona} que te gusta cómo es. Te ha preguntado qué querías pedirle.'] },
  },
  {
    id: 'cumplidologro', nombre: 'Reconocerle algo que hace bien', clase: 'cumplido', edad: [6, 4], base: 0.74, atributo: 'carisma', ayuda: ['trabajador', 'leal'], molesta: ['desconfiado'],
    bien: { cercania: 11, felicidad: 1, trato: { respeto: 5 }, textos: ['Le has dicho a {persona} lo bien que se le da lo que hace. Se ha puesto a explicarte cómo, con todo detalle.', 'Le has reconocido a {persona} un esfuerzo que nadie había mencionado. Se le ha notado en la cara.'] },
    regular: ['Le has dicho a {persona} que lo hace muy bien. «Bah, eso lo hace cualquiera», ha dicho.'],
    mal: { cercania: -5, textos: ['Has felicitado a {persona} por algo que había hecho otra persona.'] },
  },
  {
    id: 'cumplidogracia', nombre: 'Decirle que te hace reír', clase: 'cumplido', edad: [5, 4], base: 0.72, atributo: 'carisma', ayuda: ['alegre'],
    bien: { cercania: 10, felicidad: 2, textos: ['Le has dicho a {persona} que nadie te hace reír igual. Lo ha celebrado contándote otro chiste.', 'Le has dicho a {persona} que con su compañía se te pasa el rato volando. Ha dicho que a los dos os pasa.'] },
    regular: ['Le has dicho a {persona} que te hace mucha gracia. Se ha quedado pensando si era un cumplido.'],
    mal: { cercania: -6, textos: ['Le has dicho a {persona} que te hace mucha gracia justo cuando hablaba en serio.'] },
  },
  {
    id: 'cumplidoamor', nombre: 'Decirle que te gusta como el primer día', clase: 'cumplido', edad: [14, 14], con: ['pareja'], base: 0.78, atributo: 'carisma', ayuda: ['alegre', 'leal'],
    bien: { cercania: 13, felicidad: 3, quimica: 4, trato: { intimidad: 4 }, textos: ['Le has dicho a {persona} que te gusta como el primer día. Ha dicho que tú estás mejor que el primer día.', 'Le has dicho a {persona} lo mucho que te gusta, sin venir a cuento. Es cuando mejor sienta.'] },
    regular: ['Le has dicho a {persona} que te gusta como el primer día. Te ha preguntado si te acordabas de qué día fue.'],
    mal: { cercania: -5, textos: ['Le has dicho a {persona} que te gusta como el primer día. Has equivocado el día.'] },
  },
  {
    id: 'broma', nombre: 'Gastar una broma', clase: 'charla', edad: [6, 5], base: 0.6, atributo: 'carisma', ayuda: ['alegre', 'extrovertido'], molesta: ['rencoroso', 'melancolico', 'desconfiado'],
    bien: { cercania: 6, felicidad: 4, textos: ['Le has gastado una broma a {persona} y aún os dura la risa.', '{persona} ha caído en tu broma de lleno. Ya prepara la venganza.'] },
    regular: ['Le has gastado una broma a {persona}. Ha tardado en pillarla.'],
    mal: { cercania: -6, felicidad: -1, trato: { roce: 7, respeto: -4 }, textos: ['Le has gastado una broma a {persona} en el peor día posible.'] },
  },
  {
    id: 'discutir', nombre: 'Decirle cuatro verdades', clase: 'roce', edad: [8, 8], base: 0.35, atributo: 'inteligencia', ayuda: ['valiente'], cria: 'disputas',
    bien: { cercania: 4, felicidad: 3, trato: { respeto: 5, roce: -12 }, textos: ['Has sido muy claro con {persona}. Ha dolido, pero ha servido para entenderos.'] },
    regular: ['Le has dicho a {persona} lo que pensabas. Cada cual se ha ido con su razón.'],
    mal: { cercania: -20, felicidad: -5, textos: ['Has tenido una bronca enorme con {persona}. Se han dicho cosas que no se olvidan.', '{persona} y tú habéis discutido a gritos. La puerta aún tiembla.'] },
  },

  // Hacer algo juntos
  {
    id: 'jugar', nombre: 'Jugar', clase: 'juntos', edad: [2, 2], edadMaxima: 13, base: 0.85, ayuda: ['alegre', 'sociable'], presencial: true,
    bien: { cercania: 9, felicidad: 4, textos: ['Has pasado la tarde jugando con {persona}. Nadie quería que acabara.', 'Has inventado un juego con {persona}. Las reglas solo las entendéis vosotros.'] },
    regular: ['Has jugado con {persona} hasta la hora de la cena.'],
    mal: { cercania: -3, felicidad: -2, textos: ['Has jugado con {persona} y habéis acabado enfadados por ver quién iba primero.'] },
  },
  {
    id: 'plan', nombre: 'Proponer un plan', clase: 'juntos', edad: [10, 6], base: 0.72, atributo: 'social', ayuda: ['sociable', 'alegre'], presencial: true, coste: 18,
    bien: { cercania: 9, felicidad: 4, trato: { intimidad: 3 }, textos: ['Le has propuesto un plan a {persona} y ha dicho que sí antes de saber cuál era.', 'Has pasado el día por ahí con {persona}. Hay fotos, y salís bien los dos.'] },
    regular: ['Has quedado con {persona}. Ha estado bien, sin más.'],
    mal: { cercania: -2, felicidad: -2, textos: ['Has quedado con {persona} y ha cancelado cuando ya estabas allí.'] },
  },
  {
    id: 'ayudar', nombre: 'Ofrecer ayuda', clase: 'juntos', edad: [8, 6], base: 0.84, atributo: 'disciplina', ayuda: ['generoso', 'trabajador', 'responsable'], presencial: true,
    bien: { cercania: 10, felicidad: 3, trato: { confianza: 5, respeto: 4 }, aprende: { disciplina: 0.6 }, textos: ['{persona} andaba con mil cosas y le has echado una mano.', 'Has ayudado a {persona} con algo que llevaba semanas aplazando.'] },
    regular: ['Le has ofrecido ayuda a {persona}. Ha dicho que ya se apaña, pero que gracias.'],
    mal: { cercania: -2, felicidad: -2, textos: ['Has intentado ayudar a {persona} y has acabado dando más trabajo que otra cosa.'] },
  },
  {
    id: 'pedirayuda', nombre: 'Pedir ayuda', clase: 'juntos', edad: [8, 12], cercania: [35, 100], base: 0.6, atributo: 'social', molesta: ['egoista', 'perezoso'],
    bien: { cercania: 3, felicidad: 4, trato: { confianza: 5 }, textos: ['Le has pedido ayuda a {persona} y ha aparecido con las mangas remangadas.', 'No podías con todo y {persona} se ha quedado con la mitad.'] },
    regular: ['Le has pedido ayuda a {persona}. Ha hecho lo que ha podido, que no era mucho.'],
    mal: { cercania: -4, felicidad: -3, trato: { roce: 4 }, textos: ['Le has pedido ayuda a {persona} y justo ese día tenía algo. Y el siguiente.'] },
  },
  {
    id: 'regalo', nombre: 'Hacer un regalo a mano', clase: 'detalle', edad: [6, 2], base: 0.8, atributo: 'creatividad', ayuda: ['generoso', 'creativo'],
    bien: { cercania: 9, felicidad: 3, textos: ['Le has hecho un regalo a {persona} con tus propias manos. Lo ha puesto a la vista de todos.', '{persona} ha abierto tu regalo y se ha quedado sin palabras.'] },
    regular: ['Le has hecho un regalo a {persona}. Ha dicho que es muy original.'],
    mal: { cercania: 1, textos: ['Le has hecho un regalo a {persona}. Ha preguntado, con mucho tacto, qué era.'] },
  },
  {
    id: 'regalar', nombre: 'Comprar un regalo', clase: 'detalle', edad: [16, 1], base: 0.8, ayuda: ['generoso'], coste: 55,
    bien: { cercania: 8, felicidad: 2, trato: { roce: -3 }, textos: ['Le has comprado a {persona} justo lo que quería y no se atrevía a pedir.', 'Has acertado con el regalo de {persona} a la primera.'] },
    regular: ['Le has regalado algo a {persona}. Era su segunda opción.'],
    mal: { cercania: 0, textos: ['Le has comprado un regalo a {persona}. Ya lo tenía, y en mejor color.'] },
  },

  // Pareja
  {
    id: 'cita', nombre: 'Preparar una cita', clase: 'juntos', edad: [14, 14], con: ['pareja'], base: 0.82, atributo: 'carisma', ayuda: ['alegre', 'generoso', 'optimista'], presencial: true,
    bien: { cercania: 13, felicidad: 7, trato: { intimidad: 5 }, textos: ['Has preparado una cita sencilla con {persona}: paseo, bocadillos y una puesta de sol.', 'Has sorprendido a {persona} volviendo al sitio donde os conocisteis.'] },
    regular: ['Has preparado una cita con {persona}. Llovía, así que habéis acabado en un portal, riéndoos.'],
    mal: { cercania: -3, felicidad: -2, textos: ['Tu cita con {persona} ha acabado bajo la lluvia, sin paraguas y con los dos de mal humor.'] },
  },
  {
    id: 'cena', nombre: 'Salir a cenar', clase: 'salir', edad: [16, 16], con: ['pareja'], base: 0.8, atributo: 'carisma', presencial: true, coste: 60,
    bien: { cercania: 10, felicidad: 5, trato: { intimidad: 4 }, textos: ['Has cenado con {persona} hasta que han empezado a subir las sillas a las mesas.'] },
    regular: ['Has salido a cenar con {persona}. La comida, regular; la compañía, bien.'],
    mal: { cercania: -4, felicidad: -2, textos: ['Has salido a cenar con {persona} y habéis hablado más con el camarero que entre vosotros.'] },
  },
  {
    id: 'cine', nombre: 'Ir al cine', clase: 'salir', edad: [14, 14], con: ['pareja'], base: 0.82, presencial: true, coste: 22,
    bien: { cercania: 7, felicidad: 4, textos: ['Has ido al cine con {persona}. No sabríais contar el final.'] },
    regular: ['Has ido al cine con {persona}. A ti te ha gustado y a <él|ella> no, o al revés.'],
    mal: { cercania: -2, textos: ['Has ido al cine con {persona} y se ha pasado la película con el móvil.'] },
  },
  {
    id: 'paseo', nombre: 'Pasear', clase: 'salir', edad: [14, 14], con: ['pareja'], base: 0.86, ayuda: ['tranquilo', 'paciente'], presencial: true,
    bien: { cercania: 6, felicidad: 3, trato: { roce: -4 }, textos: ['Has paseado con {persona} sin rumbo y habéis vuelto de la mano.'] },
    regular: ['Has dado un paseo con {persona}. Cada uno pensaba en lo suyo, y no pasaba nada.'],
    mal: { cercania: -2, textos: ['Habéis salido a pasear y habéis discutido por el camino más corto.'] },
  },
  {
    id: 'escapada', nombre: 'Hacer una escapada', clase: 'salir', edad: [18, 18], con: ['pareja'], base: 0.8, ayuda: ['valiente', 'curioso', 'optimista'], coste: 380,
    bien: { cercania: 15, felicidad: 8, trato: { intimidad: 7, roce: -8 }, textos: ['Te has ido con {persona} un fin de semana a un sitio sin cobertura. Se os ha hecho cortísimo.'] },
    regular: ['Te has ido de fin de semana con {persona}. La mitad del tiempo, buscando aparcamiento.'],
    mal: { cercania: -6, felicidad: -3, textos: ['La escapada con {persona} ha durado una noche menos de lo previsto.'] },
  },
  {
    id: 'aniversario', nombre: 'Celebrar el aniversario', clase: 'juntos', edad: [15, 15], con: ['pareja'], base: 0.86, ayuda: ['leal', 'generoso'], coste: 90,
    bien: { cercania: 11, felicidad: 6, trato: { confianza: 5, roce: -5 }, textos: ['Has celebrado con {persona} un año más juntos. Habéis contado otra vez cómo empezó todo, cada uno a su manera.'] },
    regular: ['Habéis celebrado el aniversario {persona} y tú, un poco de cualquier forma.'],
    mal: { cercania: -4, felicidad: -2, textos: ['Has organizado el aniversario con {persona}. Era la semana que viene.'] },
  },
  {
    id: 'aficion', nombre: 'Compartir una afición', clase: 'juntos', edad: [14, 14], con: ['pareja'], base: 0.7, ayuda: ['curioso', 'paciente'],
    bien: { cercania: 9, felicidad: 5, trato: { respeto: 4 }, textos: ['Has compartido tu afición con {persona}. Tenéis un sábado fijo al mes para esto.'] },
    regular: ['Has intentado aficionar a {persona} a lo tuyo. Lo ha intentado.'],
    mal: { cercania: -3, textos: ['Has arrastrado a {persona} a tu afición. No va a repetir.'] },
  },
  {
    id: 'problemas', nombre: 'Hablar de lo que os preocupa', clase: 'charla', edad: [16, 16], con: ['pareja'], base: 0.62, atributo: 'social', ayuda: ['paciente', 'tranquilo', 'leal'], molesta: ['rencoroso', 'impulsivo'],
    bien: { cercania: 8, felicidad: 3, trato: { confianza: 9, intimidad: 7, roce: -26 }, textos: ['Has hablado con {persona} de lo que llevabais meses esquivando. Era menos grande de lo que parecía.'] },
    regular: ['Has hablado con {persona} de lo que os preocupa. No lo habéis arreglado, pero ya está dicho.'],
    mal: { cercania: -9, felicidad: -4, trato: { roce: 8 }, textos: ['Has querido hablar con {persona} de vuestros problemas y habéis añadido dos.'] },
  },

  // Hijos: tienen su propia opinión
  {
    id: 'tiempo', nombre: 'Pasar el día juntos', clase: 'hijos', hijos: true, edad: [16, 0], base: 0.84, ayuda: ['alegre', 'paciente'], presencial: true, cria: 'escucha', ensena: { social: 0.4 },
    bien: { cercania: 10, felicidad: 6, textos: ['Has pasado un día entero con {persona}, sin prisa y sin móvil.', 'Has dejado que {persona} eligiera el plan. Habéis acabado empapados y contentos.'] },
    regular: ['Has pasado el día con {persona}. A ratos cada cual estaba a lo suyo.'],
    mal: { cercania: -3, felicidad: -2, textos: ['Has organizado un día con {persona}. Habría preferido cualquier otra cosa, y lo ha dicho.'] },
  },
  {
    id: 'estudios', nombre: 'Apoyar sus estudios', clase: 'hijos', hijos: true, edad: [16, 5], suyaMaxima: 25, base: 0.72, atributo: 'inteligencia', ayuda: ['paciente', 'responsable'], molesta: ['perezoso', 'desordenado'], cria: 'apoyo', ensena: { inteligencia: 1, disciplina: 0.7 },
    bien: { cercania: 6, felicidad: 3, trato: { respeto: 4 }, textos: ['Has repasado con {persona} todas las tardes. El aprobado ha sabido a dos.'] },
    regular: ['Has ayudado a {persona} con los estudios. Has tenido que mirarlo antes a escondidas.'],
    mal: { cercania: -5, felicidad: -2, trato: { roce: 6 }, textos: ['Has querido ayudar a {persona} con los estudios y habéis acabado los dos castigados.'] },
  },
  {
    id: 'talento', nombre: 'Apoyar lo que se le da bien', clase: 'hijos', hijos: true, edad: [16, 5], suyaMaxima: 30, base: 0.8, ayuda: ['generoso', 'optimista'], coste: 220, cria: 'apoyo', ensena: { creatividad: 0.8, disciplina: 0.4 },
    bien: { cercania: 9, felicidad: 4, trato: { confianza: 5 }, textos: ['Has apuntado a {persona} a lo que de verdad le gusta. Ha llegado a casa contándolo todo a la vez.'] },
    regular: ['Has apoyado a {persona} en lo suyo. Este año le interesa un poco menos.'],
    mal: { cercania: -4, trato: { roce: 5 }, textos: ['Has empujado tanto a {persona} con lo que se le da bien que ha querido dejarlo.'] },
  },
  {
    id: 'problema', nombre: 'Ayudarle con un problema', clase: 'hijos', hijos: true, edad: [16, 6], base: 0.7, atributo: 'social', ayuda: ['paciente', 'tranquilo'], cria: 'escucha',
    bien: { cercania: 9, felicidad: 3, trato: { confianza: 9 }, textos: ['{persona} te ha contado lo que le pasaba y lo habéis resuelto juntos.'] },
    regular: ['Has querido ayudar a {persona}. Dice que ya lo arreglará a su manera.'],
    mal: { cercania: -5, trato: { roce: 6 }, textos: ['Le has resuelto el problema a {persona} sin preguntarle. No era eso lo que quería.'] },
  },
  {
    id: 'acto', nombre: 'Ir a algo importante para él o ella', clase: 'hijos', hijos: true, edad: [16, 4], suyaMaxima: 40, base: 0.92, presencial: true, cria: 'apoyo',
    bien: { cercania: 9, felicidad: 6, trato: { confianza: 5, respeto: 3 }, textos: ['Has ido a ver a {persona} en su gran día. Te ha buscado entre la gente y te ha encontrado.'] },
    regular: ['Has ido al acto de {persona}. Has llegado con el tiempo justo.'],
    mal: { cercania: -4, felicidad: -3, textos: ['Has llegado al acto de {persona} cuando ya recogían las sillas.'] },
  },
  {
    id: 'viajehijo', nombre: 'Viajar juntos', clase: 'hijos', hijos: true, edad: [18, 3], base: 0.82, ayuda: ['curioso', 'alegre'], coste: 450, cria: 'escucha', ensena: { social: 0.5 },
    bien: { cercania: 13, felicidad: 8, trato: { intimidad: 6 }, textos: ['Has viajado con {persona}. Lo que más recordaréis es lo que salió mal.'] },
    regular: ['Has viajado con {persona}. Habéis visto tres museos; dos le sobraban.'],
    mal: { cercania: -4, felicidad: -2, textos: ['Has viajado con {persona} y ha estado los cinco días preguntando cuándo volvíais.'] },
  },
  {
    id: 'dinerohijo', nombre: 'Ayudarle con dinero', clase: 'hijos', hijos: true, edad: [18, 14], base: 0.88, coste: 600, cria: 'apoyo',
    bien: { cercania: 6, felicidad: 2, trato: { roce: -4 }, textos: ['Le has dado algo de dinero a {persona} para que respire.'] },
    regular: ['Le has dado dinero a {persona}. Dice que te lo devolverá, y los dos sabéis que no.'],
    mal: { cercania: -2, trato: { respeto: -4 }, textos: ['Le has dado dinero a {persona} y se ha sentido como si volviera a tener doce años.'] },
  },
  {
    id: 'libertad', nombre: 'Darle más libertad', clase: 'hijos', hijos: true, edad: [18, 9], suyaMaxima: 17, base: 0.72, molesta: ['impulsivo', 'desordenado'], cria: 'libertad', ensena: { disciplina: 0.4, social: 0.5 },
    bien: { cercania: 7, trato: { confianza: 8 }, textos: ['Le has dado más libertad a {persona} y ha cumplido con creces.'] },
    regular: ['Le has dado más libertad a {persona}. La hora de llegada es ahora una aproximación.'],
    mal: { cercania: 1, felicidad: -4, trato: { respeto: -5 }, textos: ['Le has dado más libertad a {persona} y ha acabado con una llamada a las tres de la mañana.'] },
  },
  {
    id: 'limites', nombre: 'Ponerle límites', clase: 'hijos', hijos: true, edad: [18, 4], suyaMaxima: 17, base: 0.52, atributo: 'disciplina', ayuda: ['paciente', 'responsable'], molesta: ['impulsivo', 'valiente', 'rencoroso'], cria: 'limites', ensena: { disciplina: 1 },
    bien: { cercania: 1, trato: { respeto: 9 }, textos: ['Le has puesto límites a {persona} explicándole por qué. Ha protestado lo justo.'] },
    regular: ['Le has puesto normas a {persona}. Las cumple cuando miras.'],
    mal: { cercania: -7, felicidad: -2, trato: { roce: 12 }, textos: ['Le has puesto límites a {persona} y lleva días contestando con monosílabos.'] },
  },
  ...MAS_ACCIONES,
];

/** Acciones que cambian la relación. Sus reglas están en `sistemas/vinculos.ts`, `romance.ts` y `descendencia.ts`. */
export const PASOS: Record<string, string> = {
  cuidar: 'Cuidarle en su enfermedad',
  amistad: 'Pedirle ser amigos',
  mejoramigo: 'Pedirle ser mejores amigos',
  salir: 'Pedirle salir',
  suegros: 'Conocer a su familia',
  convivir: 'Proponer vivir juntos',
  casarse: 'Pedirle matrimonio',
  intimidad: 'Pasar la noche juntos, con protección',
  intimidadSin: 'Pasar la noche juntos, sin protección',
  hijo: 'Buscar un hijo',
  aventura: 'Tener una aventura',
  dejaraventura: 'Terminar la aventura',
  confesar: 'Confesarle tu infidelidad',
  trio: 'Proponerle hacer un trío',
  abrir: 'Proponerle abrir la relación',
  cerrar: 'Volver a ser solo dos',
  volver: 'Intentar volver',
  custodia: 'Cambiar la custodia',
  independizar: 'Hablar de independizarse',
  daradopcion: 'Dar en adopción',
  contarsecreto: 'Contarle lo de tu despedida',
  volverjuntos: 'Volver a vivir juntos',
  separarse: 'Daros un tiempo separados',
  romper: 'Romper con tu pareja',
  finamistad: 'Dejar de ser amigos',
  bloquear: 'Bloquear',
  desbloquear: 'Desbloquear',
  alejarse: 'Cortar el contacto',
  pelearse: 'Una pelea',
};
/** Exigen verse en persona. */
export const PASOS_PRESENCIALES = new Set(['pelearse', 'salir', 'intimidad', 'intimidadSin', 'hijo', 'aventura', 'suegros', 'volverjuntos', 'convivir', 'trio']);
