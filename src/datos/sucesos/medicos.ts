import { elige, type FichaSuceso } from './fichas';

/** Acontecimientos de médicos. La prueba de la vista va aparte, en `sistemas/vista.ts`. */
export const MEDICOS: FichaSuceso[] = [
  elige('med-vacuna', 4, 9, 'Hoy toca vacuna. La enfermera esconde algo detrás de la espalda.', [
    ['Mirar para otro lado', [1, 'Cuando has preguntado cuándo empezaba, ya había terminado.', { felicidad: 2, salud: 1 }]],
    ['Preguntarle para qué sirve', [1, 'Te lo ha explicado con un dibujo de soldados. Has salido con una tirita de estrellas.', { felicidad: 4, salud: 1, atributos: { inteligencia: 1 } }]],
    ['Salir corriendo', [1, 'Te han alcanzado en la sala de espera. Vacuna puesta igual.', { felicidad: -3, salud: 1 }]],
  ]),
  elige('med-aparato', 10, 16, 'El dentista mira tus dientes, luego a tu familia, y dice la palabra: aparato.', [
    ['Ponértelo', [3, 'Dos años de comer con cuidado. Al quitártelo no parabas de sonreír.', { felicidad: 3, atributos: { carisma: 2 } }]],
    ['Pedir uno que no se vea', [1, 'Nadie se ha dado cuenta. Se lo has contado tú a todo el mundo.', { felicidad: 4, atributos: { carisma: 2 } }]],
    ['Negarte', [1, 'Tus dientes siguen a su aire. Tienen personalidad.', { felicidad: 1 }], [1, 'Con los años han empezado a dar guerra.', { salud: -2, felicidad: -1 }]],
  ]),
  elige('med-oido', 9, 80, 'Te hacen una prueba de oído: levanta la mano cuando oigas el pitido.', [
    ['Concentrarte', [3, 'Oyes hasta lo que no deberías. Prueba superada.', { felicidad: 2 }], [1, 'Había un tapón enorme. Ahora oyes a los vecinos de tres pisos más arriba.', { felicidad: 3, salud: 1 }]],
    ['Levantar la mano por si acaso', [1, '«Aún no hemos empezado», te han dicho.', { felicidad: 1 }]],
    ['Decir que llevas tiempo oyendo mal', [1, 'Lo han pillado a tiempo. Unas semanas de gotas y listo.', { salud: 2, felicidad: 2 }]],
  ]),
  elige('med-apendice', 10, 45, 'Un dolor en el costado derecho no te deja enderezarte.', [
    ['Ir a urgencias ya', [1, 'Era apendicitis. Te han operado esa noche y te han guardado una gelatina.', { salud: -3, felicidad: -1, energia: -8 }]],
    ['Esperar a mañana', [1, 'Has llegado por los pelos. Una semana de hospital.', { salud: -12, felicidad: -6, energia: -20, deja: 'cicatriz' }], [1, 'Eran gases. Qué alivio, en todos los sentidos.', { felicidad: 3 }]],
    ['Llamar a un familiar médico', [2, '«Vete a urgencias. Ya». Ha sido la llamada más corta y más útil de tu vida.', { salud: -4, felicidad: -1, energia: -8 }], [1, 'Te ha hecho cuatro preguntas y te ha mandado a dormir. Tenía razón.', { felicidad: 2 }]],
  ], { peso: 0.6 }),
  elige('med-alergia', 6, 60, 'Después de comer te pica todo y se te ha hinchado un labio.', [
    ['Ir al centro de salud', [1, 'Alergia, y ya sabes a qué. Ahora lees las etiquetas como novelas.', { salud: 1, felicidad: 1, atributos: { disciplina: 1 } }]],
    ['Tomarte algo que hay en casa', [2, 'Se te ha pasado en un par de horas.', { felicidad: -1 }], [1, 'No era para eso. Has acabado en urgencias.', { salud: -7, felicidad: -4 }]],
    ['Volver a probarlo, por si acaso', [1, 'Sí, era eso.', { salud: -5, felicidad: -3 }]],
  ]),
  elige('med-lunar', 20, 80, 'Un lunar de la espalda ha cambiado. Te lo ha dicho quien te puso la crema.', [
    ['Pedir cita', [3, 'No era nada, pero ahora lo tienes vigilado.', { felicidad: 3, salud: 1 }], [1, 'Te lo han quitado a tiempo. «Has hecho bien en venir».', { salud: 3, felicidad: 4 }]],
    ['Buscarlo en internet', [1, 'Según internet, te quedan tres días o es una picadura.', { felicidad: -5 }]],
    ['Dejarlo estar', [3, 'Sigue ahí, y tú también.', { felicidad: -1 }], [1, 'Meses después ha habido que quitarlo con prisa.', { salud: -9, felicidad: -7 }]],
  ]),
  elige('med-sangre', 16, 85, 'Análisis de sangre en ayunas. Ves la aguja y la sala empieza a girar.', [
    ['Avisar de que te mareas', [1, 'Te han tumbado y te han hablado del tiempo. Ni te has enterado.', { felicidad: 2 }]],
    ['Aguantar en silencio', [1, 'Has aguantado. Merecías un desfile.', { felicidad: 3, atributos: { disciplina: 1 } }], [1, 'Has despertado en el suelo, con seis caras mirándote.', { felicidad: -2, salud: -1 }]],
    ['Dejarlo para otro día', [1, 'Tu cita es ahora dentro de cuatro meses.', { felicidad: -1 }]],
  ]),
  elige('med-espalda', 30, 80, 'Te has agachado a por un calcetín y no has podido volver a subir.', [
    ['Ir a rehabilitación', [1, 'Diez sesiones y un ejercicio ridículo que funciona.', { salud: 3, felicidad: 2, dinero: ['Médico', -120] }]],
    ['Reposo y manta', [1, 'Una semana mirando el techo. Le has encontrado formas.', { energia: -8, felicidad: -1 }]],
    ['El remedio de una vecina', [1, 'No sabes qué llevaba, pero ha funcionado. Olía fatal.', { salud: 1, felicidad: 3 }], [1, 'Ahora te duele la espalda y además hueles a alcanfor.', { salud: -3, felicidad: -2 }]],
  ]),
  elige('med-resultados', 28, 85, 'Te llama el médico: quiere darte los resultados en persona.', [
    ['Ir esa misma tarde', [3, 'Todo bien. Llamaba porque se le habían acabado los sobres.', { felicidad: 5 }], [1, 'Hay que cuidar el colesterol. Mejor saberlo hoy que dentro de diez años.', { salud: 2, felicidad: -1 }]],
    ['Ir con alguien', [1, 'Todo en orden, y luego os habéis ido a comer.', { felicidad: 6 }]],
    ['No cogerle el teléfono', [1, 'Has dormido fatal dos semanas por algo que no era nada.', { felicidad: -6 }]],
  ]),
  elige('med-muela', 17, 30, 'La muela del juicio ha decidido salir. De lado.', [
    ['Sacártela', [2, 'Tres días de helado y de hablar raro.', { felicidad: 1, salud: 1, dinero: ['Dentista', -90] }], [1, 'Con la anestesia le has dicho al dentista que le querías.', { felicidad: 4, salud: 1, dinero: ['Dentista', -90] }]],
    ['Aguantar', [1, 'Se ha colocado sola. La única con juicio de verdad.', { felicidad: 2 }], [1, 'Una noche en urgencias con la cara como un melón.', { salud: -5, felicidad: -5 }]],
    ['Pedir una segunda opinión', [1, 'El segundo dentista ha dicho lo mismo, pero con mejor música de fondo.', { felicidad: 1, salud: 1, dinero: ['Dentista', -130] }]],
  ]),
  elige('med-ensayo', 20, 65, 'Un hospital busca gente sana para probar un tratamiento nuevo. Pagan {dinero:700}.', [
    ['Apuntarte', [3, 'Dos semanas de análisis y buena comida. Has ayudado y has cobrado.', { felicidad: 4, reputacion: 2, dinero: ['Ensayo médico', 700] }], [1, 'Te ha sentado mal y lo han parado. Te han pagado y te han cuidado.', { salud: -6, felicidad: -2, dinero: ['Ensayo médico', 700] }]],
    ['Leer antes toda la letra pequeña', [1, 'Has hecho tres preguntas que nadie había hecho. Has aceptado con cambios.', { felicidad: 4, atributos: { inteligencia: 1 }, dinero: ['Ensayo médico', 700] }]],
    ['No, gracias', [1, 'Lo leerás en las noticias.', { felicidad: 0.5 }]],
  ]),
  elige('med-memoria', 62, 95, 'En la revisión te piden que recuerdes cinco palabras y dibujes un reloj.', [
    ['Hacerlo con calma', [3, 'Cinco de cinco, y el reloj con segundero.', { felicidad: 5 }], [1, 'Se te ha escapado una. Te han dado ejercicios y te has enganchado.', { felicidad: 2, atributos: { inteligencia: 1 } }]],
    ['Bromear con cada palabra', [1, 'El médico ha perdido la cuenta. Tú no.', { felicidad: 5 }]],
    ['Decir que eso es de viejos', [1, 'Has recordado cuatro refunfuñando.', { felicidad: -1 }]],
  ]),
];
