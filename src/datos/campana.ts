import type { Atributo, Habilidad } from './caracter';
import type { Ideologia } from './politica';

/** En lo que se reparte el dinero cuando gobiernas. Todo se cuenta en general y sin países reales. */
export const AREAS = {
  escuelas: { nombre: 'Escuelas', mal: 'Hay goteras en las aulas', bien: 'Las escuelas funcionan mejor que nunca' },
  salud: { nombre: 'Salud', mal: 'Las listas de espera dan la vuelta al calendario', bien: 'Te atienden el mismo día' },
  vivienda: { nombre: 'Vivienda', mal: 'Nadie joven encuentra casa', bien: 'Hay llaves nuevas en muchos bolsillos' },
  empleo: { nombre: 'Empleo', mal: 'Cierran persianas y no abren otras', bien: 'Se busca gente en cada escaparate' },
  calles: { nombre: 'Calles y transporte', mal: 'Los baches ya tienen nombre', bien: 'Los autobuses llegan a su hora' },
  verde: { nombre: 'Parques y medio ambiente', mal: 'Los árboles piden agua', bien: 'Han vuelto los pájaros al parque' },
} as const;
export type Area = keyof typeof AREAS;

export interface Promesa { id: string; texto: string; area: Area; /** Cómo tiene que estar el área al acabar para darla por cumplida. */ meta: number; /** Lo que gusta en campaña. */ gusta: number; de: Ideologia[] }
const p = (id: string, texto: string, area: Area, meta: number, gusta: number, ...de: Ideologia[]): Promesa => ({ id, texto, area, meta, gusta, de });
export const PROMESAS: Promesa[] = [
  p('aulas', 'Arreglar todas las aulas', 'escuelas', 56, 4, 'socialdemocracia', 'centrismo'), p('guarderias', 'Guardería gratis para todos', 'escuelas', 68, 7, 'socialdemocracia', 'socialismo'), p('elegir', 'Más libertad para elegir colegio', 'escuelas', 54, 3, 'liberalismo', 'conservadurismo'),
  p('esperas', 'Acabar con las listas de espera', 'salud', 68, 7, 'socialdemocracia', 'socialismo'), p('centros', 'Un centro de salud en cada barrio', 'salud', 58, 5, 'centrismo', 'regionalismo'),
  p('pisos', 'Construir miles de casas', 'vivienda', 68, 7, 'socialismo', 'socialdemocracia'), p('rehabilitar', 'Arreglar edificios viejos', 'vivienda', 55, 4, 'conservadurismo', 'ecologismo'), p('primera', 'Ayudar a comprar la primera casa', 'vivienda', 60, 5, 'liberalismo', 'conservadurismo'),
  p('ventanilla', 'Abrir un negocio en un solo día', 'empleo', 55, 4, 'liberalismo', 'centrismo'), p('joven', 'Un primer empleo para cada joven', 'empleo', 68, 7, 'socialdemocracia', 'socialismo'), p('pueblos', 'Que vuelva la gente a los pueblos', 'empleo', 58, 4, 'tradicionalismo', 'regionalismo'),
  p('baches', 'Ni un bache más', 'calles', 54, 4, 'conservadurismo', 'centrismo'), p('autobus', 'Autobuses gratis', 'calles', 67, 6, 'socialismo', 'ecologismo'), p('tren', 'Un tren que llegue a su hora', 'calles', 60, 5, 'regionalismo', 'tradicionalismo'),
  p('arboles', 'Plantar cien mil árboles', 'verde', 58, 4, 'ecologismo', 'regionalismo'), p('rio', 'Que se pueda uno bañar en el río', 'verde', 68, 6, 'ecologismo', 'socialismo'), p('monte', 'Cuidar el monte todo el año', 'verde', 55, 3, 'tradicionalismo', 'conservadurismo'),
];
export const promesaPorId = (id: string) => PROMESAS.find((x) => x.id === id)!;
export const TOPE_PROMESAS = 3;

export interface Acto { id: string; nombre: string; detalle: string; /** Parte de la caja de una campaña corriente. */ coste: number; prueba: { de: Atributo | Habilidad; dificultad: number }; bien: number; mal: number; textos: [bien: string, mal: string] }
const a = (id: string, nombre: string, detalle: string, coste: number, de: Atributo | Habilidad, dificultad: number, bien: number, mal: number, si: string, no: string): Acto => ({ id, nombre, detalle, coste, prueba: { de, dificultad }, bien, mal, textos: [si, no] });
/** Una campaña dura cinco semanas, y en cada una cabe un acto. */
export const ACTOS: Acto[] = [
  a('mitin', 'Un gran mitin', 'Mucha gente, muchas banderas y un micrófono', 0.3, 'carisma', 56, 9, -4, 'Han faltado sillas. Han faltado hasta banderas.', 'Han sobrado sillas, y las cámaras han enfocado las sillas.'),
  a('mercado', 'Pasear por el mercado', 'Saludar puesto por puesto', 0.04, 'carisma', 46, 5, 0, 'Has salido con tres kilos de fruta y bastantes votos.', 'Has confundido un melón con una sandía delante de todos.'),
  a('puerta', 'Ir puerta a puerta', 'Es lento. Funciona', 0.06, 'carisma', 26, 6, 1, 'Has subido a un quinto sin ascensor y te han dado de merendar.', 'Hoy no había nadie en casa. O eso decían desde dentro.'),
  a('video', 'Hacer un vídeo', 'Un minuto para que lo comparta todo el mundo', 0.18, 'creatividad', 54, 8, -3, 'Se ha compartido tanto que lo han visto hasta los otros partidos. Dos veces.', 'Se ha compartido mucho. Por la parte en la que tropiezas.'),
  a('fabrica', 'Visitar una fábrica', 'Casco, chaleco y preguntas', 0.06, 'inteligencia', 50, 5, -1, 'Has preguntado algo que nadie preguntaba y te lo han explicado media hora.', 'Has pulsado un botón. No había que pulsar ningún botón.'),
  a('hospital', 'Escuchar en un hospital', 'Sin cámaras. O casi', 0.04, 'carisma', 30, 6, 0, 'Has escuchado más de lo que has hablado, y se ha sabido.', 'El ascensor se ha parado contigo dentro, tu equipo y una camilla.'),
  a('carteles', 'Llenar la ciudad de carteles', 'Tu cara en cada farola', 0.26, 'negocios', 26, 6, 1, 'Ya te reconocen en la panadería.', 'A tu cara le han pintado bigote. En las cuatro mil.'),
  a('jovenes', 'Encuentro con jóvenes', 'Preguntas sin filtro', 0.08, 'carisma', 54, 7, -3, 'Te han hecho reír, y no era una risa de cartel.', 'Has usado una palabra de moda. Ya no lo está.'),
  a('mayores', 'Merienda con los mayores', 'Café, baile y memoria larga', 0.07, 'carisma', 24, 6, 0, 'Has bailado un pasodoble y no lo has hecho mal del todo.', 'Te han recordado una promesa de alguien de tu partido. De hace treinta años.'),
  a('pueblo', 'Recorrer los pueblos', 'Ocho plazas en un día', 0.14, 'disciplina', 52, 7, 1, 'En un pueblo de cuarenta vecinos han salido los cuarenta.', 'Os habéis perdido. El alcalde ha salido a buscaros en tractor.'),
];
export const actoPorId = (id: string) => ACTOS.find((x) => x.id === id)!;
export const SEMANAS = 5;
/** Lo que hay en una campaña corriente, en euros de España, según el cargo. */
export const CAJA_CAMPANA = [2600, 14_000, 11_000, 0, 90_000, 60_000];

export interface PreguntaDebate { texto: string; opciones: [respuesta: string, puntos: number, eco: string][] }
const q = (texto: string, ...opciones: [string, number, string][]): PreguntaDebate => ({ texto, opciones });
/** Suele ganar quien contesta a lo que le preguntan. */
export const DEBATE: PreguntaDebate[] = [
  q('¿De dónde va a sacar el dinero para lo que promete?', ['Decir de qué partida saldría', 4, 'Has dado una cifra y la has explicado con una barra de pan.'], ['Decir que ya se verá', -4, '«Ya se verá» es el titular de mañana.'], ['Echar la culpa a quien gobernó antes', 0, 'La mitad del público asiente. La otra ya lo ha oído.']),
  q('Hace dos años usted decía lo contrario. ¿Qué ha cambiado?', ['Reconocerlo y contar por qué', 4, 'Un silencio, y luego hasta el moderador ha asentido.'], ['Negar que lo dijiste', -5, 'Han puesto el vídeo.'], ['Cambiar de tema', -1, 'Has hablado del tiempo. Literalmente.']),
  q('¿Cuánto cuesta un café en su barrio?', ['Decirlo sin dudar', 3, 'Lo has clavado, y has dicho dónde lo ponen mejor.'], ['Decir que no tomas café', 0, 'Te han preguntado por el té.'], ['Mirar a tu equipo', -4, 'Tu equipo miraba al suelo.']),
  q('Una persona del público dice que lleva un año esperando una ayuda.', ['Pedirle que te lo cuente y tomar nota', 4, 'Has bajado del atril. Nadie más lo ha hecho.'], ['Recitar los datos generales', -2, 'Los datos eran correctos. La persona seguía de pie.'], ['Prometer arreglarlo mañana', 0, 'Ha sonado bien. Mañana llega pronto.']),
  q('¿Pactaría con quien tiene ahora a su lado?', ['Decir en qué sí y en qué no', 3, 'Has puesto dos condiciones, y la otra persona ha sonreído.'], ['Jurar que jamás', 0, 'Ha habido aplausos. Y alguien lo ha grabado.'], ['No contestar', -2, 'Te lo han preguntado cuatro veces.']),
  q('Su rival le acusa de no haber hecho nada en toda su carrera.', ['Contar una cosa que hiciste, con detalle', 4, 'Has hablado de una farola. Todo el mundo se acordaba de la farola.'], ['Devolverle el insulto', -3, 'Habéis hablado a la vez durante un minuto.'], ['Reírte', -1, 'La risa ha durado un poco de más.']),
  q('¿Qué haría el primer día?', ['Una cosa concreta y pequeña', 3, 'Nadie esperaba que hablaras de las colas de una ventanilla. Han aplaudido en la cola de una ventanilla.'], ['Cambiarlo todo', -1, '¿Todo? Te han pedido que concretaras el todo.'], ['Reunirte con todo el mundo', 0, 'Has dicho «mesa de trabajo» tres veces.']),
  q('¿Se ha equivocado alguna vez en política?', ['Sí, y contar una', 4, 'La has contado bien. Hasta se te ha escapado una sonrisa.'], ['No', -4, 'Un segundo de silencio y una carcajada al fondo.'], ['Decir que preguntas a tu equipo', -2, 'El equipo ha dejado de mirar el móvil.']),
  q('¿Qué piensa hacer con los pisos vacíos?', ['Proponer algo con números y plazos', 3, 'Has dicho cuántos, dónde y cuándo.'], ['Decir que es muy complicado', -2, 'Lo es. Para eso te presentas, han dicho.'], ['Hablar de tu propia casa', -1, 'Todo el mundo sabe ya cómo es tu terraza.']),
  q('Le quedan treinta segundos. Convenza a quien no piensa votar.', ['Mirar a la cámara y hablar despacio', 4, 'Has terminado con cuatro segundos de sobra. No los has llenado.'], ['Leer lo que llevabas escrito', -1, 'Se notaba el papel.'], ['Pedir el voto muchas veces', 0, 'Lo has pedido siete veces. Las han contado.']),
  q('Su partido está dividido. ¿Manda usted o mandan otros?', ['Decir que discutís, y luego decidís', 3, 'Ha sonado a familia normal.'], ['Decir que no hay ninguna división', -3, 'Dos de los tuyos han torcido el gesto en directo.'], ['Preguntar por el partido del otro', 0, 'Ha empezado una competición de divisiones.']),
  q('¿Qué ha leído últimamente?', ['Algo que te ha gustado de verdad', 2, 'Has contado el final sin querer.'], ['El programa de tu partido', -1, 'Ni en tu partido se lo han creído.'], ['Un título larguísimo', -2, 'Te han preguntado de qué iba.']),
  q('Muchos vecinos dicen que todos los políticos son iguales.', ['Darles parte de razón y decir en qué cambiarías', 4, 'Has quitado un argumento a todo el mundo, tú incluido.'], ['Ofenderte', -3, 'Te has ofendido mucho. Muchísimo.'], ['Decir que tú no eres político', -1, 'Llevabas el cartel con tu cara detrás.']),
  q('Hay obras paradas desde hace años. ¿Las terminaría?', ['Decir cuáles sí y cuáles no', 3, 'Has dicho que no a una, y eso ha convencido más que el resto.'], ['Prometer terminarlas todas', 0, 'Hay más de las que creías.'], ['Preguntar quién las empezó', -1, 'Las empezó tu partido.']),
  q('¿Y si le toca una crisis el primer mes?', ['Contar a quién llamarías y en qué orden', 3, 'Has nombrado a tres personas que saben más que tú. Ha gustado.'], ['Decir que no pasará', -4, 'Has tocado madera. La mesa era de plástico.'], ['Pedir unidad', 1, 'Todos habéis pedido unidad. A la vez.']),
  q('Han encontrado una errata en su programa: promete «plazas de toses».', ['Reírte de ello y corregirlo', 3, 'Has tosido. Ha sido el momento de la noche.'], ['Culpar a la imprenta', -1, 'La imprenta ha escrito un comunicado.'], ['Decir que es mentira', -3, 'Te han dado el programa. Página nueve.']),
  q('¿Bajaría el sueldo de los cargos públicos?', ['Decir cuánto cobras y qué harías', 3, 'Has dicho tu sueldo sin que te lo pidieran.'], ['Contestar que no es el momento', -2, 'Nunca es el momento, ha dicho una voz.'], ['Renunciar al tuyo allí mismo', 1, 'Muy aplaudido. Alguien de tu casa te ha llamado después.']),
  q('Su rival ofrece un puesto en su gobierno a cambio de que se retire. ¿Acepta?', ['Agradecerlo y decir que no', 3, 'Con educación, y con la sala en silencio.'], ['Contar lo que hablasteis en privado', -3, 'Ahora ya nadie te cuenta nada en privado.'], ['Ofrecerle tú uno', 2, 'Se ha reído hasta tu rival.']),
];
export const PREGUNTAS_POR_DEBATE = 3;

/** Con quién gobiernas. */
export const EQUIPO = {
  mano: { nombre: 'Mano derecha', detalle: 'Que lo decidido se haga de verdad' },
  cuentas: { nombre: 'Cuentas', detalle: 'El mismo dinero llega más lejos' },
  prensa: { nombre: 'Prensa', detalle: 'Las decisiones difíciles se explican mejor' },
  vecinos: { nombre: 'Trato con los vecinos', detalle: 'Alguien que coge el teléfono' },
} as const;
export type PuestoEquipo = keyof typeof EQUIPO;

/** Las tres maneras de ganarse a tu propio partido. */
export const JUGADAS_PRIMARIA = {
  militantes: { nombre: 'Hablar con cada afiliado', detalle: 'Despacio y seguro', de: 'carisma' as Atributo | Habilidad, dificultad: 24, bien: 9, mal: 3, textos: ['Te sabes ya el nombre de media agrupación y de sus nietos.', 'Has llamado a cuarenta personas. Diez estaban cenando.'] },
  discurso: { nombre: 'Un discurso en la asamblea', detalle: 'Puede darle la vuelta o hundirte', de: 'carisma' as Atributo | Habilidad, dificultad: 56, bien: 17, mal: -6, textos: ['Se han puesto de pie hasta quienes iban con otra persona.', 'Has dado las gracias a la agrupación equivocada.'] },
  acuerdo: { nombre: 'Llegar a un acuerdo con un rival', detalle: 'Te da sus votos, y luego pedirá algo', de: 'negocios' as Atributo | Habilidad, dificultad: 30, bien: 13, mal: 0, textos: ['Habéis salido del bar dándoos la mano. Pagó la otra parte, y eso ya es una señal.', 'Quería tu puesto. El que todavía no tienes.'] },
  trapos: { nombre: 'Sacar lo peor de los demás', detalle: 'Baja al favorito, y no queda bonito', de: 'inteligencia' as Atributo | Habilidad, dificultad: 52, bien: 14, mal: -9, textos: ['Era verdad y se ha comprobado. Aun así, en el pasillo te miran distinto.', 'Resulta que la foto era de otra persona.'] },
};
export type JugadaPrimaria = keyof typeof JUGADAS_PRIMARIA;
export const COLORES_PARTIDO: [string, string][] = [['#c2574a', 'Teja'], ['#d9a441', 'Mostaza'], ['#4f8f57', 'Verde'], ['#3f9a94', 'Turquesa'], ['#3f6fa3', 'Azul'], ['#7a6fb8', 'Violeta'], ['#b3568c', 'Frambuesa'], ['#5d6570', 'Pizarra']];
