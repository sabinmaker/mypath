import { elige, pasa, type FichaSuceso } from './fichas';

/** Lo que pasa alrededor de una carrera deportiva. */
export const DEPORTE: FichaSuceso[] = [
  elige('dep-titular', 18, 38, '{persona} juega en tu mismo puesto y este año solo hay sitio para uno.', [
    ['Quedarte a entrenar cada tarde', [2, 'El entrenador lo ha visto. {persona} también.', { rendimiento: 7, energia: -8, cercania: -3 }], [1, 'Te has entrenado tanto que el domingo no podías con las piernas.', { energia: -10, felicidad: -2 }]],
    ['Competir y llevaros bien', [1, 'Os picáis en cada entrenamiento y luego compartís coche.', { cercania: 9, rendimiento: 3 }]],
    ['Dejar caer que no está bien físicamente', [1, 'Se ha enterado. El vestuario entero, también.', { cercania: -20, reputacion: -4 }], [1, 'Ha funcionado dos semanas.', { cercania: -14, rendimiento: 4 }]],
  ], { con: 'companeroTrabajo', si: 'enEquipo', peso: 3, repetirTras: 5 }),
  elige('dep-concentracion', 18, 38, 'Primera noche de concentración. Te toca habitación con {persona}, que ronca como un tractor.', [
    ['Aguantar y hacer bromas', [1, 'Habéis acabado hablando hasta las tres. Ha merecido el sueño.', { cercania: 10, felicidad: 3, energia: -3 }]],
    ['Pedir otra habitación', [1, 'Has dormido de maravilla. {persona} se lo ha tomado regular.', { cercania: -4, energia: 3 }]],
    ['Poner una almohada en medio y rezar', [1, 'No ha servido de nada.', { energia: -4, felicidad: -1 }]],
  ], { con: 'companeroTrabajo', si: 'enEquipo', peso: 2.5, repetirTras: 6 }),
  elige('dep-critica', 18, 40, '{persona} te ha corregido delante de todo el equipo, y no con suavidad.', [
    ['Escuchar y apuntarlo', [2, 'Tenía razón. Al mes siguiente te lo ha reconocido.', { cercania: 6, rendimiento: 5, felicidad: -1 }]],
    [{ texto: 'Hablarlo después, a solas', prueba: { de: 'carisma', dificultad: 45 } }, [1, 'Te ha dicho que grita a quien le importa. Lo has creído a medias.', { cercania: 8 }], [1, 'Ha pensado que buscabas excusas.', { cercania: -4 }]],
    ['Contestarle allí mismo', [1, 'El silencio ha durado hasta la ducha.', { cercania: -13, rendimiento: -4 }]],
  ], { con: 'jefe', si: 'deportePro', peso: 2.5, repetirTras: 5 }),
  elige('dep-prensa', 18, 42, 'Un periodista te pregunta por los rumores de vestuario roto.', [
    ['Decir que sois una familia', [1, 'Ha salido exactamente el titular aburrido que querías.', { rendimiento: 2 }]],
    [{ texto: 'Contestar con humor', prueba: { de: 'carisma', dificultad: 48 } }, [1, 'Tu respuesta ha dado la vuelta al mundo. Bien.', { reputacion: 4, prestigio: 2, felicidad: 3 }], [1, 'El chiste, por escrito, parecía otra cosa.', { reputacion: -4, felicidad: -3 }]],
    ['Decir la verdad', [1, 'Has dicho lo que todos pensaban. Nadie te lo ha agradecido.', { reputacion: 2, rendimiento: -4 }]],
  ], { si: 'enEquipo', peso: 2, repetirTras: 6 }),
  elige('dep-racha', 18, 41, 'Llevas semanas en las que no te sale nada, y ya lo comentan.', [
    ['Volver a lo básico', [2, 'Mil repeticiones después, ha vuelto a salir. Sin explicación, como se fue.', { rendimiento: 6, felicidad: 4, energia: -5 }]],
    ['Hablar con alguien', [1, 'Te ha ayudado decirlo en voz alta.', { felicidad: 6, rendimiento: 2 }]],
    ['Hacer como si nada', [1, 'Se ha pasado sola, tarde.', { felicidad: -4, rendimiento: -3 }]],
  ], { si: 'deportePro', peso: 2.5, repetirTras: 5 }),
  elige('dep-marca', 20, 40, 'Una marca de bebidas quiere tu cara en todas las paradas de autobús. El anuncio incluye un baile.', [
    ['Aceptar, con baile', [1, 'Los niños de tu calle te imitan. Has cobrado bien.', { dinero: ['Publicidad', 9000], reputacion: 2, felicidad: 2 }], [1, 'El baile es ahora un vídeo de broma con música triste.', { dinero: ['Publicidad', 9000], reputacion: -2 }]],
    ['Aceptar, sin baile', [1, 'Han aceptado, por menos dinero.', { dinero: ['Publicidad', 4500], reputacion: 1 }]],
    ['Decir que no', [1, 'Lo ha hecho tu rival. Baila fatal.', { felicidad: 2 }]],
  ], { si: ['deportePro', 'buenaFama'], peso: 2, repetirTras: 8 }),
  elige('dep-escuela', 20, 60, 'El club donde empezaste de pequeño no puede pagar los uniformes de este año.', [
    ['Pagarlos tú', [1, 'Han puesto tu nombre en la espalda de todos. Con una falta de ortografía.', { dinero: ['Donativo', -1800], felicidad: 7, reputacion: 4 }]],
    ['Ir a entrenar con ellos una tarde', [1, 'Has perdido contra un equipo de niños de nueve años. Limpiamente.', { felicidad: 6, reputacion: 2, energia: -4 }]],
    ['Mandar ánimos', [1, 'Han contestado con un corazón y ninguna palabra más.', { felicidad: -1 }]],
  ], { si: ['deportePro', 'conDinero'], peso: 2, repetirTras: 12 }),
  elige('dep-noche', 18, 34, '{persona} propone salir la noche antes de competir. «Solo una hora.»', [
    ['Ir', [1, 'Ha sido una hora y otras cinco. Al día siguiente pesaban hasta los cordones.', { cercania: 9, rendimiento: -7, energia: -8 }], [1, 'Ha sido una hora de verdad. Nadie lo ha creído.', { cercania: 8, felicidad: 4 }]],
    ['Quedarte y proponer una película', [1, 'Habéis visto la mitad. Dormíais los dos.', { cercania: 4, energia: 3 }]],
    ['Decir que no', [1, 'Te has ido a dormir a las diez, como un campeón o como tu abuelo.', { rendimiento: 2, energia: 4 }]],
  ], { con: 'companeroTrabajo', si: 'enEquipo', peso: 2.5, repetirTras: 6 }),
  pasa('dep-amigo', 18, 40, 'Después de una derrota fea, {persona} te ha acompañado andando a casa sin hablar del partido ni una vez.', { con: 'companeroTrabajo', si: 'enEquipo', cercania: 14, felicidad: 5, peso: 2.5, repetirTras: 6 }),
  pasa('dep-celebracion', 18, 42, 'Habéis ganado un partido imposible y {persona} ha acabado en la fuente de la plaza con la ropa puesta. Has saltado detrás.', { con: 'companeroTrabajo', si: 'enEquipo', cercania: 9, felicidad: 8, salud: -0.5, peso: 2, repetirTras: 8 }),
  pasa('dep-ninos', 18, 45, 'Una niña te ha pedido un autógrafo y luego te ha preguntado quién eras.', { si: 'deportePro', felicidad: 4, peso: 2, repetirTras: 9 }),
  pasa('dep-viaje', 18, 42, 'El vuelo del equipo se ha retrasado nueve horas. Habéis organizado un torneo de cartas y has perdido hasta el postre.', { si: 'enEquipo', felicidad: 2, energia: -3, peso: 2, repetirTras: 8 }),
  pasa('dep-entrenador', 18, 42, '{persona} te ha llamado un domingo solo para preguntarte cómo estabas. Has tardado en contestar algo que no fuera «bien».', { con: 'jefe', si: 'deportePro', cercania: 9, felicidad: 5, peso: 2, repetirTras: 7 }),
];
