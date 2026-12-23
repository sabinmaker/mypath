import { elige, pasa, type FichaSuceso } from './fichas';

/** De cinco a trece años. */
export const INFANCIA: FichaSuceso[] = [
  pasa('i-cabana', 5, 11, 'Has construido una cabaña con sábanas y has recibido visitas. Con cita previa.', { felicidad: 6, atributos: { creatividad: 1 } }),
  pasa('i-cometa', 5, 11, 'Tu cometa se ha enganchado en un árbol. Sigue ahí, y la saludas al pasar.', { felicidad: 2 }),
  pasa('i-tesoro', 6, 11, 'Has enterrado una lata con cosas importantes. Has olvidado dónde a los cuatro días.', { felicidad: 4 }),
  pasa('i-obra', 6, 12, 'En la función del curso hacías de árbol. Has improvisado una frase y la gente ha aplaudido.', { felicidad: 6, atributos: { carisma: 1 }, si: 'colegio' }),
  pasa('i-piojos', 5, 10, 'Han llegado los piojos a clase. Nadie ha confesado de quién eran.', { felicidad: -2, si: 'colegio' }),
  pasa('i-mapa', 7, 13, 'Te has aprendido de memoria todas las capitales que caben en un viaje en coche.', { felicidad: 3, atributos: { inteligencia: 1.5 } }),
  pasa('i-brazo', 6, 12, 'Te has roto un brazo cayéndote de un sitio al que nadie te había dicho que subieras. Toda la clase ha firmado la escayola.', { salud: -5, felicidad: 2 }),
  pasa('i-chicle', 6, 11, 'Se te ha pegado un chicle en el pelo. Han probado con hielo, con aceite y, al final, con tijeras.', { felicidad: -3 }),
  pasa('i-record', 7, 13, 'Has dado mil toques seguidos a un balón. No había nadie para contarlo.', { felicidad: 5, habilidad: ['deporte', 2] }),
  pasa('i-abuelo-secreto', 6, 13, '{persona} te ha contado un secreto de cuando era joven. Te ha hecho prometer que no lo dirás, y lo estás cumpliendo.', { con: 'abuelo', cercania: 12, felicidad: 5 }),
  pasa('i-hermano-noche', 5, 13, '{persona} y tú habéis hablado a oscuras hasta que os ha podido el sueño, a media frase.', { con: 'hermano', cercania: 11, felicidad: 5 }),
  pasa('i-experimento', 7, 13, 'Has mezclado todo lo que había bajo el fregadero de jugar a las cocinitas. Ha salido espuma y un castigo.', { felicidad: 4, atributos: { inteligencia: 1 } }),
  pasa('i-carta', 7, 12, 'Has escrito una carta a tu yo del futuro. Está en un cajón que cierra mal.', { felicidad: 3 }),
  elige('i-paga', 7, 13, 'Has ahorrado durante meses y tienes {dinero:20} en una hucha con forma de foca.', [
    ['Romper la hucha y gastarlo', [1, 'Lo has gastado en una tarde gloriosa. La foca ha sido el daño colateral.', { felicidad: 7 }]],
    ['Seguir ahorrando', [1, 'La foca pesa ya como un perro pequeño.', { felicidad: 2, atributos: { disciplina: 1.5 } }]],
    ['Comprar un regalo para casa', [1, 'Has comprado un imán de nevera. Está en el sitio de honor.', { felicidad: 5, caracter: ['generoso', 0.7] }]],
  ]),
  elige('i-nuevo', 6, 13, 'Ha llegado {persona} a clase a mitad de curso y se ha sentado al fondo.', [
    ['Sentarte a su lado', [1, 'Habéis compartido el estuche y después el recreo.', { cercania: 18, felicidad: 6 }]],
    ['Enseñarle el patio', [1, 'Le has explicado dónde no hay que ponerse cuando juegan los mayores.', { cercania: 12, felicidad: 4 }]],
    ['Esperar a que hable', [1, 'Ha tardado un mes en decir algo. Era un chiste buenísimo.', { felicidad: 1 }]],
  ], { si: 'colegio', conoce: 30 }),
  elige('i-examen-9', 8, 13, 'La profesora se ha equivocado al sumar y te ha puesto dos puntos de más.', [
    ['Decírselo', [2, 'Te los ha dejado por honradez. Ha usado esa palabra y la has buscado.', { felicidad: 6, reputacion: 2 }], [1, 'Te los ha quitado. Gracias, ha dicho.', { felicidad: -2, reputacion: 2 }]],
    ['Callarte', [1, 'Has enseñado el examen en casa tapando la suma.', { felicidad: 1 }]],
    ['Contárselo solo a tus amigos', [1, 'A la hora de comer lo sabía el conserje.', { felicidad: -3, reputacion: -1 }]],
  ], { si: 'colegio' }),
  elige('i-casa-encantada', 7, 13, 'Dicen que en la casa vacía del final de la calle se oyen pasos.', [
    ['Entrar', [2, 'Los pasos eran de una paloma con mucho carácter. Eres leyenda en tu calle.', { felicidad: 8, reputacion: 2 }], [1, 'El suelo ha crujido y tú también: te has torcido un tobillo huyendo.', { salud: -4, felicidad: 2 }]],
    ['Quedarte vigilando la puerta', [1, 'Has vigilado muy bien. Desde bastante lejos.', { felicidad: 3 }]],
    ['Contar que ya has entrado', [1, 'Te han pedido detalles. Has inventado tantos que ahora te da miedo a ti.', { felicidad: 3, atributos: { creatividad: 1 } }]],
  ]),
  elige('i-pajaro', 6, 12, 'Hay un pajarillo en el suelo. No puede volar.', [
    ['Cuidarlo en casa', [2, 'Ha comido de tu mano dos semanas. Un martes ha salido volando por la ventana.', { felicidad: 8, caracter: ['generoso', 0.7] }], [1, 'No ha aguantado la noche. Le has hecho un entierro con discurso.', { felicidad: -6 }]],
    ['Dejarlo cerca del nido', [1, 'Su madre ha bajado a buscarlo. Lo has visto todo desde detrás de un seto.', { felicidad: 6 }]],
    ['Avisar a alguien que sepa', [1, 'Se lo han llevado en una caja con agujeros. Te han dejado ponerle nombre.', { felicidad: 5 }]],
  ]),
  elige('i-apodo', 7, 13, 'En clase te han puesto un mote y empieza a extenderse.', [
    ['Hacerlo tuyo', [1, 'Lo has escrito en la mochila. Ha dejado de ser un mote y es tu nombre artístico.', { felicidad: 5, atributos: { carisma: 1 } }]],
    ['Poner uno a cada uno', [1, 'Los tuyos eran mejores. Algunos siguen usándolos.', { felicidad: 4, reputacion: -1 }]],
    ['Decir que te molesta', [2, 'Han parado casi todos. Era más fácil de lo que creías.', { felicidad: 4 }], [1, 'Decirlo no ha ayudado mucho.', { felicidad: -5 }]],
  ], { si: 'colegio' }),
  elige('i-campamento', 8, 13, 'En el campamento toca hacer guardia de noche alrededor de la hoguera.', [
    ['Contar una historia de miedo', [1, 'Nadie ha dormido. Tú tampoco: te la has creído.', { felicidad: 7, atributos: { creatividad: 1 } }]],
    ['Mirar las estrellas en silencio', [1, 'Has contado cuatro fugaces. Has pedido lo mismo las cuatro veces.', { felicidad: 6 }]],
    ['Dormirte antes que nadie', [1, 'Te han pintado bigote. Te sentaba bien.', { felicidad: 3 }]],
  ]),
  elige('i-limonada', 7, 12, 'Hace muchísimo calor y se te ha ocurrido vender limonada en la puerta de casa.', [
    ['Venderla barata', [1, 'Has vendido veinte vasos y has ganado casi nada. Pero qué día.', { dinero: ['Venta de limonada', 9], felicidad: 6, habilidad: ['negocios', 2] }]],
    ['Venderla cara', [1, 'Solo ha comprado tu familia. Varias veces.', { dinero: ['Venta de limonada', 14], felicidad: 3, habilidad: ['negocios', 2] }]],
    ['Bebértela', [1, 'Has sido tu mejor cliente. Sin beneficios.', { felicidad: 4 }]],
  ]),
  elige('i-instrumento', 6, 12, 'Hay sitio en la banda del barrio. Te dejan elegir instrumento.', [
    ['La trompeta', [1, 'Practicas a las ocho de la mañana. Os habláis menos con el edificio.', { felicidad: 5, habilidad: ['musica', 5] }]],
    ['El tambor', [1, 'Llevas el ritmo hasta masticando.', { felicidad: 6, habilidad: ['musica', 4] }]],
    ['El triángulo', [1, 'Una nota en todo el concierto. La has clavado.', { felicidad: 4, habilidad: ['musica', 2] }]],
  ]),
  elige('i-diario-hermano', 8, 14, '{persona} se ha dejado el diario abierto encima de la mesa.', [
    ['Cerrarlo sin leer', [1, 'Lo has cerrado. Te ha costado más que cualquier examen.', { cercania: 6, caracter: ['leal', 0.6] }]],
    ['Leer una página', [1, 'Hablaba bien de ti. Ahora no puedes darle las gracias.', { cercania: 3, felicidad: 4 }], [1, 'Hablaba de ti. Preferías no saberlo.', { felicidad: -4 }]],
    ['Añadir una frase', [1, 'Ha contestado debajo. Lleváis meses escribiéndoos así.', { cercania: 13, felicidad: 5 }]],
  ], { con: 'hermano' }),
  elige('i-ganso', 6, 12, 'Un ganso enorme te corta el paso y no piensa moverse.', [
    ['Plantarle cara', [1, 'Has ganado. Se lo cuentas a cualquiera que quiera oírlo.', { felicidad: 7 }], [1, 'Te ha perseguido trescientos metros. Los ha contado tu familia, riéndose.', { felicidad: -1, salud: -1 }]],
    ['Ofrecerle tu bocadillo', [1, 'Ha aceptado el soborno. Te has quedado sin merienda.', { felicidad: 3 }]],
    ['Dar un rodeo de media hora', [1, 'El ganso te estaba esperando al otro lado.', { felicidad: 2 }]],
  ]),
  elige('i-carrera-sacos', 6, 12, 'En las fiestas hay carrera de sacos y vas en segunda posición.', [
    ['Saltar más fuerte', [1, 'Has ganado por un saco. El trofeo es una jamonera, sin jamón.', { felicidad: 9, habilidad: ['deporte', 2] }], [1, 'Has caído de boca a un metro de la meta. Te han aplaudido más que a nadie.', { salud: -2, felicidad: 2 }]],
    ['Asegurar el segundo puesto', [1, 'Segundo premio: una lata de aceitunas.', { felicidad: 5 }]],
    ['Pararte a levantar a quien se ha caído', [1, 'Habéis llegado juntos, al final y sin poder parar de reír.', { felicidad: 6, reputacion: 2 }]],
  ]),
];
