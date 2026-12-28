import { op, type Lance } from './lances';

/** Las fiestas que das en tu casa. */
export type FiestaCasa = 'cena' | 'barbacoa' | 'juegos' | 'cumple' | 'fieston';
export const FIESTAS_CASA: Record<FiestaCasa, { nombre: string; detalle: string; /** Lo que cuesta cada invitado. */ coste: number; caben: number; animo: number; ruido: number; edad: number }> = {
  cena: { nombre: 'Cena en casa', detalle: 'Mesa larga, velas y sobremesa hasta tarde', coste: 18, caben: 8, animo: 6, ruido: 0.05, edad: 18 },
  juegos: { nombre: 'Noche de juegos', detalle: 'Cartas, mímica y trampas', coste: 9, caben: 10, animo: 6, ruido: 0.15, edad: 14 },
  barbacoa: { nombre: 'Barbacoa', detalle: 'Humo, música y alguien que se cree experto en brasas', coste: 15, caben: 14, animo: 7, ruido: 0.25, edad: 18 },
  cumple: { nombre: 'Tu fiesta de cumpleaños', detalle: 'Tarta, velas y una canción mal cantada', coste: 14, caben: 16, animo: 9, ruido: 0.25, edad: 14 },
  fieston: { nombre: 'Un fiestón', detalle: 'Los muebles al pasillo y la música alta', coste: 22, caben: 20, animo: 10, ruido: 0.6, edad: 16 },
};
export type Comida = 'justa' | 'buena' | 'lujo';
export const COMIDAS: Record<Comida, { nombre: string; factor: number; suma: number }> = {
  justa: { nombre: 'Cada uno trae algo', factor: 0.4, suma: -0.1 }, buena: { nombre: 'Comida rica', factor: 1, suma: 0.05 }, lujo: { nombre: 'Un cáterin', factor: 3, suma: 0.2 },
};
/** `puntos` dice si anima la fiesta o la hunde. */
export const LANCES_CASA: Lance[] = [
  { id: 'vecino', texto: 'Llaman al timbre. Es la vecindad en pleno, en bata, preguntando si esto va a durar mucho.', opciones: [
    op('Bajar la música', ['La fiesta ha seguido en susurros, que también tiene su gracia.', { puntos: -4 }]),
    op('Invitarles a pasar', ['La señora del segundo ha resultado ser quien mejor baila.', { puntos: 18, felicidad: 3 }], { prueba: ['carisma', 45], mal: ['Han dicho que no. Con palabras que no se dicen en bata.', { puntos: -6 }] }),
    op('Cerrar la puerta y subir el volumen', ['A la hora ha venido la policía. Fin de la fiesta y multa.', { puntos: -20, dinero: -180, reputacion: -3 }]),
  ] },
  { id: 'roto', texto: 'Un golpe seco en el salón. Cuando llegas, hay un silencio muy culpable y algo tuyo hecho pedazos en el suelo.', opciones: [
    op('Quitarle importancia', ['«Era feísimo», has dicho. Todo el mundo ha respirado.', { puntos: 10, dinero: -70 }]),
    op('Preguntar quién ha sido', ['Nadie. Ha sido nadie. La fiesta tarda un rato en volver a ser fiesta.', { puntos: -12 }]),
  ] },
  { id: 'colados', desde: 16, texto: 'Cuentas a la gente del salón y te salen seis de más. Nadie sabe quién los ha traído.', opciones: [
    op('Darles un vaso', ['Uno de ellos era músico y otro ha fregado los platos. Los mejores invitados.', { puntos: 14 }], { prueba: ['carisma', 40], mal: ['Se han ido a las seis de la mañana. Con tu altavoz.', { puntos: -8, dinero: -120 }] }),
    op('Pedirles que se vayan', ['Se han ido sin protestar y con medio bizcocho.', { puntos: 2 }]),
  ] },
  { id: 'discusion', texto: 'Dos de tus invitados han empezado hablando de fútbol y ahora hablan, muy alto, de algo que pasó hace once años.', opciones: [
    op('Ponerte en medio con una bandeja', ['Con la boca llena no se puede discutir. Se han acabado riendo.', { puntos: 12 }], { prueba: ['carisma', 45], mal: ['Has acabado con la bandeja en la camisa y dos personas menos.', { puntos: -14 }] }),
    op('Dejarles que lo hablen', ['Se han ido cada uno por su lado. La mitad de la fiesta, detrás.', { puntos: -14 }]),
    op('Poner su canción', ['Se han mirado. Se han abrazado. Alguien lo ha grabado.', { puntos: 16, felicidad: 2 }], { prueba: ['creatividad', 45], mal: ['No era su canción. Era la de la ruptura.', { puntos: -10 }] }),
  ] },
  { id: 'karaoke', texto: 'Alguien ha encontrado el micrófono. Todo el salón corea tu nombre.', opciones: [
    op('Cantar', ['No has dado una nota. Te han pedido otra.', { puntos: 15, felicidad: 4 }]),
    op('Cantar algo de verdad', ['Se ha hecho un silencio de los buenos. No sabían que cantabas así.', { puntos: 22, felicidad: 5 }], { prueba: ['creatividad', 60], mal: ['Se ha hecho un silencio, pero de los otros.', { puntos: -4, felicidad: -3 }] }),
    op('Pasarle el micro a otra persona', ['Ha cantado siete canciones seguidas. Ahora no hay forma de quitárselo.', { puntos: 1 }]),
  ] },
  { id: 'comida', texto: 'En la cocina huele a quemado. Tenías una cosa en el horno desde hace, calculas, una hora y media.', opciones: [
    op('Pedir algo para todos', ['Doce cajas de cartón después, nadie se acuerda del horno.', { puntos: 8 }], { coste: 130 }),
    op('Servirlo diciendo que es así', ['«Crujiente», ha dicho alguien. Se ha convertido en la broma del año.', { puntos: 10 }], { prueba: ['carisma', 45], mal: ['Nadie ha pasado del primer bocado. Tampoco han repetido postre, por si acaso.', { puntos: -10 }] }),
  ] },
  { id: 'confesion', desde: 16, texto: 'En el balcón, uno de tus invitados se sincera contigo: lleva meses fatal y no se lo ha dicho a nadie.', opciones: [
    op('Quedarte a escuchar', ['Te has perdido la tarta. Has ganado algo mejor.', { puntos: 6, felicidad: 4, reputacion: 2 }]),
    op('Decirle que lo habláis mañana', ['Ha dicho que claro, que no era nada. Mañana no ha contestado.', { puntos: 0, felicidad: -3 }]),
  ] },
];
