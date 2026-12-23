import { op, type Lance } from './lances';

export type TipoVecino = 'ruidoso' | 'amable' | 'cotilla' | 'quisquilloso' | 'manitas' | 'reservado' | 'animales' | 'fiestas';
export const TIPOS_VECINO: Record<TipoVecino, { es: string; molesta: number; favor: number }> = {
  ruidoso: { es: 'Pone la música muy alta', molesta: 0.5, favor: 0.45 },
  amable: { es: 'Saluda siempre y reparte bizcochos', molesta: 0.02, favor: 0.95 },
  cotilla: { es: 'Sabe a qué hora vuelves cada noche', molesta: 0.2, favor: 0.7 },
  quisquilloso: { es: 'Deja notas en el portal', molesta: 0.35, favor: 0.35 },
  manitas: { es: 'Arregla cosas, a veces de madrugada', molesta: 0.22, favor: 0.9 },
  reservado: { es: 'Apenas se deja ver', molesta: 0.02, favor: 0.55 },
  animales: { es: 'Vive con más animales que habitaciones', molesta: 0.3, favor: 0.75 },
  fiestas: { es: 'Celebra hasta los martes', molesta: 0.42, favor: 0.6 },
};
export type AccionVecino = 'presentarte' | 'favor' | 'pedir' | 'invitar' | 'quejarte';
export const ACCIONES_VECINO: Record<AccionVecino, { nombre: string; energia: number; coste?: number }> = {
  presentarte: { nombre: 'Presentarte', energia: 2 },
  favor: { nombre: 'Hacerle un favor', energia: 5 },
  pedir: { nombre: 'Pedirle un favor', energia: 2 },
  invitar: { nombre: 'Invitarle a casa', energia: 6, coste: 35 },
  quejarte: { nombre: 'Quejarte', energia: 3 },
};

export const LANCES_VECINOS: Lance[] = [
  { id: 'gotera', texto: 'Hay una mancha de agua en tu techo que crece por horas. Viene de casa de {persona}.', con: 'v', opciones: [
    op('Subir a hablarlo', ['Era un grifo abierto. Ha bajado con una fregona y un pastel.', { persona: 9, felicidad: 2 }], { prueba: ['carisma', 46], mal: ['Dice que eso ya estaba así. Has perdido el sofá y la tarde.', { persona: -8, felicidad: -6, demanda: 1 }] }),
    op('Arreglarlo por tu cuenta', ['Has pintado el techo. Queda una sombra con forma de isla.', { felicidad: -2 }], { coste: 600 }),
    op('Guardar fotos y papeles', ['Lo tienes todo apuntado, con fecha. Ahora puedes decidir si le pides que lo pague.', { persona: -4, felicidad: -4, demanda: 1.4 }]),
  ] },
  { id: 'llaves', texto: '{persona} se va dos semanas y te pide que le riegues las plantas.', con: 'v', opciones: [
    op('Decir que sí', ['Han sobrevivido todas, menos una que ya venía triste. Te ha traído un imán.', { persona: 12, felicidad: 2 }]),
    op('Decir que sí y olvidarte', ['Has comprado otras parecidas la noche antes. Ha dicho que las ve más altas.', { persona: 4, felicidad: 1 }], { coste: 40 }),
    op('Decir que no puedes', ['Ha puesto un sistema con botellas. Funciona, y te lo enseña cada vez que os cruzáis.', { persona: -5 }]),
  ] },
  { id: 'reunion', texto: 'Reunión de vecinos. Hay que decidir si se arregla el ascensor y lleváis dos horas hablando del color del buzón.', opciones: [
    op('Tomar la palabra', ['Has propuesto votar. Nadie se lo esperaba. El ascensor se arregla en marzo.', { felicidad: 5, reputacion: 1 }], { prueba: ['carisma', 50], mal: ['Has hablado siete minutos. Te han elegido presidencia de la comunidad.', { felicidad: -5 }] }),
    op('Votar lo que digan y marcharte', ['Has votado a favor. Al llegar a casa no recordabas de qué.', {}]),
    op('No abrir la puerta', ['Has oído la reunión entera por el hueco de la escalera, con palomitas.', { felicidad: 3 }]),
  ] },
  { id: 'paquete', texto: 'Han dejado en tu casa un paquete que es de {persona}. Lleva abierto una esquina.', con: 'v', opciones: [
    op('Llevárselo', ['Lo has llevado en mano. Te ha contado qué era, con todo detalle.', { persona: 7 }]),
    op('Mirar qué hay dentro', ['Era una colección de tapones. Ahora le miras con otros ojos.', { felicidad: 3 }], { prueba: ['inteligencia', 45], mal: ['Te ha pillado con la cinta en la mano.', { persona: -16, felicidad: -3 }] }),
    op('Dejarlo en el portal', ['Ha desaparecido. Ha puesto una nota que empieza por «A quien corresponda».', { persona: -6 }]),
  ] },
  { id: 'fiesta', texto: '{persona} ha organizado una fiesta. Son las tres de la mañana y el suelo vibra.', con: 'v', opciones: [
    op('Bajar en pijama y unirte', ['Has bailado con las zapatillas de estar por casa. Has conocido a medio edificio.', { persona: 14, felicidad: 8, salud: -1 }]),
    op('Pedir que bajen el volumen', ['Han bajado la música y han subido las risas. Algo es algo.', { persona: -3, felicidad: 1 }], { prueba: ['carisma', 48], mal: ['Te han dedicado la siguiente canción.', { persona: -8, felicidad: -4 }] }),
    op('Llamar a la policía', ['Se ha acabado la fiesta. También se ha acabado el saludo en el ascensor.', { persona: -30, enemista: 1, felicidad: 1 }]),
  ] },
  { id: 'oye', texto: 'Se oye llorar a {persona} a través de la pared.', con: 'v', opciones: [
    op('Llamar a su puerta', ['Le has hecho una infusión y no has preguntado nada. Era justo lo que hacía falta.', { persona: 20, felicidad: 5 }]),
    op('Dejarle una nota', ['«Estoy al lado, por si acaso». La nota sigue pegada en su nevera.', { persona: 11, felicidad: 3 }]),
    op('Subir la tele', ['Has visto un documental sobre faros sin enterarte de nada.', { felicidad: -4 }]),
  ] },
];
