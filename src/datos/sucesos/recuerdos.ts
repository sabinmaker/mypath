import { elige, type FichaSuceso } from './fichas';

/** Acontecimientos para decidir. Algunos dejan un recuerdo que no se vende en ninguna tienda. */
export const RECUERDOS_VIDA: FichaSuceso[] = [
  // De niño
  elige('r-dentista', 4, 8, 'Primera visita al dentista. La silla sube sola y hay una luz enorme apuntándote.', [
    ['Abrir la boca', [2, 'Ni una caries. Te han regalado un cepillo con forma de dinosaurio.', { felicidad: 4, salud: 1 }], [1, 'Una caries pequeña. Ha durado menos que el cuento que te contaban.', { felicidad: -2, salud: 1 }]],
    ['Morderle el dedo', [1, 'El dentista ha contado hasta diez en voz alta. En casa os habéis reído, pero después.', { felicidad: 2, caracter: ['impulsivo', 1] }], [1, 'Os han invitado a volver otro día. Un día lejano.', { felicidad: -3 }]],
    ['Hacer una rabieta', [1, 'Te han oído desde la calle. Han tenido que daros otra cita.', { felicidad: -4 }]],
    ['Preguntar para qué sirve cada aparato', [1, 'Has salido sabiendo más que tu familia. El que chupa el agua es tu favorito.', { felicidad: 5, salud: 1, atributos: { inteligencia: 1 } }]],
  ]),
  elige('r-diente', 5, 7, 'Se te mueve un diente. Lleva así toda la semana.', [
    ['Tirar de él', [2, 'Ha salido a la primera. Ahora silbas sin querer.', { felicidad: 5, caracter: ['valiente', 1] }], [1, 'Te has quedado a medias, y a medias duele más.', { felicidad: -3 }]],
    ['Atarlo al pomo de una puerta', [1, 'Alguien ha abierto antes de contar tres. Ha funcionado.', { felicidad: 4 }]],
    ['Esperar a que se caiga', [1, 'Se ha caído dentro de un bocadillo. Lo has encontrado, por suerte.', { felicidad: 3 }], [1, 'Se ha caído mientras dormías. No ha aparecido nunca.', { felicidad: 1 }]],
  ]),
  elige('r-disfraces', 5, 12, 'Hay concurso de disfraces en el barrio y se cierra la inscripción en una hora.', [
    [{ texto: 'Inventar uno con lo que haya en casa', prueba: { de: 'creatividad', dificultad: 40 } }, [1, 'Has ido de cocina, con cajones que se abrían. Primer premio y una copa de verdad.', { felicidad: 10, atributos: { creatividad: 1 }, recuerdo: 'r-trofeo' }], [1, 'Nadie ha sabido de qué ibas. Tú tampoco lo tenías claro.', { felicidad: -1 }]],
    ['Ir de fantasma, con una sábana', [1, 'Había once fantasmas. Os habéis hecho una foto juntos.', { felicidad: 5 }]],
    ['Quedarte mirando', [1, 'Has decidido a quién le habrías dado tú la copa. No ha ganado.', { felicidad: 1 }]],
  ]),
  elige('r-fosil', 7, 14, 'En una excursión le das una patada a una piedra y tiene un dibujo en espiral.', [
    ['Llevártela a casa', [1, 'Es un fósil de caracola. Vive en tu estantería y tiene más años que todo lo demás junto.', { felicidad: 7, atributos: { inteligencia: 1 }, recuerdo: 'r-fosil' }]],
    ['Enseñársela a tu profesor', [1, 'Es un fósil. Está en la vitrina del colegio, con tu nombre debajo.', { felicidad: 6, reputacion: 1, atributos: { inteligencia: 1 } }]],
    ['Seguir dándole patadas', [1, 'Ha aguantado hasta el autobús y se ha colado por una alcantarilla.', { felicidad: 2 }]],
  ]),
  elige('r-mensaje', 6, 60, 'Paseando por la orilla encuentras una botella con un papel dentro.', [
    ['Abrirla y leerlo', [2, 'Lo escribió alguien hace veinte años, solo para saber hasta dónde llegaba. Llegó hasta ti.', { felicidad: 8, recuerdo: 'r-mensaje' }], [1, 'Era una lista de la compra. Muy bien conservada, y te la has quedado.', { felicidad: 5, recuerdo: 'r-mensaje' }]],
    ['Devolverla al mar', [1, 'La has lanzado con todas tus fuerzas. Ha vuelto dos veces, y a la tercera se ha ido.', { felicidad: 4 }]],
    ['Tirarla a la basura', [1, 'La playa está más limpia, y tú te vas a quedar con la duda para siempre.', { felicidad: -1, reputacion: 1 }]],
  ], { momentos: ['viaje'], peso: 2 }),
  elige('r-ciencias', 9, 14, 'Feria de ciencias en el colegio. Tu volcán está en la mesa tres y el jurado va por la dos.', [
    [{ texto: 'Explicarlo todo sin mirar el papel', prueba: { de: 'inteligencia', dificultad: 52 } }, [1, 'Te han hecho tres preguntas difíciles y las has contestado. Medalla y foto en el pasillo.', { felicidad: 9, atributos: { inteligencia: 1 }, recuerdo: 'r-medalla' }], [1, 'Te has quedado sin palabras justo en la palabra «magma».', { felicidad: -2 }]],
    ['Echarle el doble de bicarbonato', [1, 'Ha llegado al techo. No has ganado, pero nadie se acuerda de quién ganó.', { felicidad: 7, popularidad: 1 }], [1, 'Ha alcanzado al jurado. Han seguido con la mesa cuatro, goteando.', { felicidad: 3, reputacion: -1 }]],
    ['Ayudar a quien tienes al lado', [1, 'Su puente se caía y entre los dos lo habéis sujetado. Lo ha contado en su discurso.', { felicidad: 5, atributos: { carisma: 1 } }]],
  ], { si: 'colegio' }),
  // De adolescente
  elige('r-gol', 9, 17, 'Partido de fin de curso, empate a dos, y el balón te cae a los pies delante de la portería.', [
    [{ texto: 'Chutar con todo', prueba: { de: 'fisico', dificultad: 48 } }, [1, 'Por la escuadra. Te han regalado el balón con la firma de todo el equipo.', { felicidad: 10, popularidad: 2, recuerdo: 'r-balon' }], [1, 'Ha salido del recinto. Todavía lo están buscando.', { felicidad: -4 }]],
    ['Pasarla a quien está solo', [2, 'Gol, y lo primero que ha hecho ha sido señalarte.', { felicidad: 7, atributos: { carisma: 1 } }], [1, 'No se lo esperaba. El balón le ha pasado por debajo.', { felicidad: -1 }]],
    ['Quedarte mirando el balón', [1, 'Ha pasado un segundo larguísimo y te lo han quitado. Te lo recordarán hasta junio.', { felicidad: -4, popularidad: -1 }]],
  ], { si: 'colegio' }),
  elige('r-foto-clase', 12, 17, 'Hoy es la foto de clase y te ha salido un grano en mitad de la frente.', [
    ['Ponerte delante y sonreír', [1, 'Ha salido una foto buenísima. El grano también.', { felicidad: 4, atributos: { carisma: 1 } }]],
    ['Colocarte detrás de alguien alto', [1, 'En la foto solo se te ve una oreja. Es una oreja bonita.', { felicidad: 1 }]],
    ['Taparlo con maquillaje', [1, 'No se nota nada. Hay quien te ha preguntado qué usas.', { felicidad: 4 }], [1, 'Era de otro tono. Ahora la foto tiene un punto exacto donde mirar.', { felicidad: -4 }]],
    ['Decir que te encuentras mal', [1, 'Te has librado. En la foto hay un hueco con tu nombre.', { felicidad: -1 }]],
  ], { si: 'colegio' }),
  // De cualquier edad
  elige('r-bolsillo', 12, 40, '{persona} abre un cajón y saca un reloj de bolsillo envuelto en un pañuelo. Quiere que lo tengas tú.', [
    ['Aceptarlo y darle cuerda cada noche', [1, 'Atrasa cuatro minutos al día. No piensas arreglarlo.', { felicidad: 9, cercania: 10, recuerdo: 'r-bolsillo', suyo: true }]],
    ['Pedirle que te cuente su historia', [1, 'La historia ha durado dos meriendas. El reloj ha venido al final, y ahora vale más.', { felicidad: 11, cercania: 14, recuerdo: 'r-bolsillo', suyo: true }]],
    ['Decirle que lo guarde un poco más', [1, 'Lo ha vuelto a envolver despacio. Te ha dado un beso y no ha dicho nada.', { felicidad: 2, cercania: 4 }]],
  ], { con: 'abuelo', importante: true, peso: 2 }),
  elige('r-musica', 16, 80, 'Una vecina vacía el trastero y te ofrece una caja de música que ya no suena.', [
    ['Quedártela e intentar arreglarla', [2, 'Una tarde, tres tornillos y un vals al que le falta una nota.', { felicidad: 7, recuerdo: 'r-musica' }], [1, 'No ha vuelto a sonar, pero queda preciosa en la estantería.', { felicidad: 4, recuerdo: 'r-musica' }]],
    ['Ayudarle a buscar a su dueño', [1, 'Era de su hermana. La han abierto juntas en tu portal.', { felicidad: 7, reputacion: 2 }]],
    ['Decirle que no tienes sitio', [1, 'Se la ha llevado otra persona. Por las noches se oye un vals dos pisos más arriba.', { felicidad: -2 }]],
  ]),
];
