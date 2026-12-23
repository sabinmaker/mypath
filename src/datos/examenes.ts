/** Las preguntas de los exámenes y las entrevistas. En `opciones`, la primera es la buena: se barajan al enseñarlas. */
export interface Pregunta { texto: string; opciones: [buena: string, ...otras: string[]] }
export const TEORICO: Pregunta[] = [
  { texto: 'El semáforo se pone en ámbar y puedes frenar sin peligro. ¿Qué haces?', opciones: ['Detenerte', 'Acelerar para pasar', 'Tocar el claxon y seguir'] },
  { texto: '¿Qué significa una señal de stop?', opciones: ['Detenerte siempre, aunque no venga nadie', 'Reducir y mirar', 'Detenerte solo si viene alguien'] },
  { texto: 'Llueve por primera vez en semanas. ¿Cómo está la carretera?', opciones: ['Más resbaladiza que nunca los primeros minutos', 'Igual que en seco', 'Más limpia y con mejor agarre'] },
  { texto: '¿Qué distancia dejas con el coche de delante?', opciones: ['La que te permita frenar sin chocar', 'La justa para que no se cuele nadie', 'Siempre un coche de largo'] },
  { texto: 'Tienes sueño al volante. ¿Qué es lo correcto?', opciones: ['Parar en un lugar seguro y descansar', 'Abrir la ventanilla y subir la música', 'Correr un poco más para llegar antes'] },
  { texto: 'Un peatón ha empezado a cruzar por el paso de cebra.', opciones: ['Te detienes y le dejas pasar', 'Pasas si vas más deprisa que él', 'Le avisas con las luces para que espere'] },
  { texto: '¿Quién tiene que llevar puesto el cinturón?', opciones: ['Todas las personas que van en el coche', 'Solo quienes van delante', 'Solo quien conduce'] },
  { texto: 'Te llaman por teléfono mientras conduces.', opciones: ['Lo dejas sonar o paras en un lugar seguro', 'Contestas si vas despacio', 'Contestas con una mano y rápido'] },
  { texto: 'Una ambulancia se acerca por detrás con la sirena puesta.', opciones: ['Le facilitas el paso con cuidado', 'Aceleras para no estorbar', 'Sigues igual: ya te adelantará'] },
  { texto: 'El coche patina. ¿Qué haces con el volante?', opciones: ['Moverlo con suavidad hacia donde quieres ir', 'Girarlo de golpe', 'Soltarlo'] },
  { texto: '¿Cuándo hay que poner los intermitentes?', opciones: ['Antes de girar o cambiar de carril', 'Mientras giras', 'Solo si viene alguien detrás'] },
  { texto: 'Conduces de noche y viene un coche de frente. ¿Qué luces llevas?', opciones: ['Las de cruce', 'Las largas', 'Solo las de posición'] },
  { texto: 'Has bebido un par de copas en una cena.', opciones: ['No conduces', 'Conduces si te encuentras bien', 'Te tomas un café y conduces'] },
  { texto: 'Una señal redonda con el borde rojo y un número dentro indica…', opciones: ['La velocidad máxima', 'La velocidad recomendada', 'Los kilómetros que faltan'] },
  { texto: 'Una señal triangular con el borde rojo avisa de…', opciones: ['Un peligro', 'Una obligación', 'Un aparcamiento'] },
  { texto: 'Una pelota aparece rodando en la calzada.', opciones: ['Frenas: puede salir un niño detrás', 'La esquivas y sigues', 'Pitas'] },
  { texto: '¿Qué hay que mirar antes de abrir la puerta del coche en la calle?', opciones: ['Que no venga nadie, bicicletas incluidas', 'Que esté puesto el freno de mano', 'Nada, si has aparcado bien'] },
  { texto: 'Hay niebla muy densa.', opciones: ['Vas más despacio y con las luces antiniebla', 'Te pegas al coche de delante', 'Pones las largas para ver mejor'] },
  { texto: '¿Qué pasa con la distancia de frenado si vas al doble de velocidad?', opciones: ['Aumenta mucho más del doble', 'Aumenta justo el doble', 'No cambia si los frenos son buenos'] },
  { texto: 'Eres el primero en llegar a un accidente. ¿Qué haces antes que nada?', opciones: ['Asegurar el lugar para que no haya otro', 'Mover a los heridos', 'Hacer fotos'] },
  { texto: 'Adelantas a una bicicleta.', opciones: ['Te separas bien y esperas si no hay sitio', 'Le pitas para que se aparte', 'Pasas cerca pero despacio'] },
  { texto: 'El testigo rojo del aceite se enciende.', opciones: ['Paras el motor cuanto antes', 'Lo miras al llegar a casa', 'Conduces más despacio unos días'] },
  { texto: 'Entras en una curva. ¿Cuándo reduces?', opciones: ['Antes de entrar', 'En mitad de la curva', 'Al salir'] },
  { texto: 'Dos coches llegan a la vez a un sitio estrecho y tu señal dice que cedas.', opciones: ['Esperas a que pase', 'Pasas si eres más grande', 'Avanzáis los dos a la vez'] },
];
export const PREGUNTAS_EXAMEN = 5;
export const PARA_APROBAR = 4;

/** Lo que preguntan en una entrevista. `vale`: lo que suma o resta cada respuesta. */
export interface PreguntaEntrevista { texto: string; opciones: { texto: string; vale: -1 | 0 | 1 }[] }
export const PREGUNTAS_TRABAJO: PreguntaEntrevista[] = [
  { texto: '¿Por qué quieres trabajar aquí?', opciones: [{ texto: 'Contar qué te gusta de lo que hacen', vale: 1 }, { texto: 'Porque me pilla cerca de casa', vale: -1 }, { texto: 'Porque busco estabilidad', vale: 0 }] },
  { texto: 'Dime un defecto tuyo.', opciones: [{ texto: 'Soy demasiado perfeccionista', vale: 0 }, { texto: 'Uno de verdad, y lo que haces para corregirlo', vale: 1 }, { texto: 'No se me ocurre ninguno', vale: -1 }] },
  { texto: '¿Qué tal te llevabas con tu último jefe?', opciones: [{ texto: 'Fatal, y con razón', vale: -1 }, { texto: 'Con respeto, y aprendí cosas', vale: 1 }, { texto: 'Normal', vale: 0 }] },
  { texto: '¿Cuánto quieres cobrar?', opciones: [{ texto: 'Lo que sea', vale: -1 }, { texto: 'Dar una cifra razonable y explicarla', vale: 1 }, { texto: 'Preguntar qué tienen pensado', vale: 0 }] },
  { texto: 'Cuéntame una vez que algo te salió mal.', opciones: [{ texto: 'Fue culpa de otro', vale: -1 }, { texto: 'Contar uno pequeño y cambiar de tema', vale: 0 }, { texto: 'Contarlo entero y lo que aprendiste', vale: 1 }] },
  { texto: 'Dos compañeros no se hablan y el proyecto se retrasa.', opciones: [{ texto: 'Hablar con cada uno y luego con los dos', vale: 1 }, { texto: 'Avisar al jefe', vale: 0 }, { texto: 'No es asunto mío', vale: -1 }] },
  { texto: '¿Tienes alguna pregunta para nosotros?', opciones: [{ texto: 'Cuándo son las vacaciones', vale: -1 }, { texto: 'Cómo es un día normal en el puesto', vale: 1 }, { texto: 'No, está todo claro', vale: 0 }] },
  { texto: 'Te mandan algo que no sabes hacer.', opciones: [{ texto: 'Decirlo pronto y preguntar', vale: 1 }, { texto: 'Hacerlo como puedas y no decir nada', vale: -1 }, { texto: 'Buscarlo por tu cuenta', vale: 0 }] },
  { texto: 'Son las seis, y falta una hora para acabar algo urgente.', opciones: [{ texto: 'Irte: tu horario es tu horario', vale: -1 }, { texto: 'Quedarte y avisar de que no sea costumbre', vale: 1 }, { texto: 'Quedarte y no decir nada', vale: 0 }] },
  { texto: '¿Dónde te ves dentro de cinco años?', opciones: [{ texto: 'En tu silla', vale: -1 }, { texto: 'Haciendo bien esto y con más responsabilidad', vale: 1 }, { texto: 'Es difícil saberlo', vale: 0 }] },
];
export const PREGUNTAS_POR_ENTREVISTA = 3;
/** Lo que cambia cada punto la probabilidad de que te elijan. */
export const VALE_RESPUESTA = 0.06;

/** Mismo examen para la misma clave: cerrarlo y volver a abrirlo no cambia las preguntas. */
export function sortear<T>(lista: readonly T[], n: number, clave: string): T[] {
  let h = 2166136261;
  for (const c of clave) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  const quedan = [...lista], salen: T[] = [];
  while (salen.length < n && quedan.length) { h = (Math.imul(h ^ (h >>> 15), 2246822519) + 0x9e3779b9) >>> 0; salen.push(quedan.splice(((h ^ (h >>> 13)) >>> 0) % quedan.length, 1)[0]!); }
  return salen;
}
