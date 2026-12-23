import { elige, type FichaSuceso } from './fichas';

/** Lo que te toca decidir por algo que ha salido en las noticias. Solo llegan cuando la noticia los provoca. */
export const ACTUALIDAD: FichaSuceso[] = [
  elige('noticia-barro', 14, 90, 'El agua ha entrado en media {ciudad}. En tu calle ya hay gente con palas y botas prestadas.', [
    ['Ayudar a limpiar', [3, 'Has sacado barro durante diez días. Conoces por su nombre a gente a la que llevabas años saludando.', { energia: -14, reputacion: 7, felicidad: 6 }], [1, 'Has ayudado hasta que la espalda ha dicho basta.', { energia: -18, reputacion: 5, salud: -3, felicidad: 3 }]],
    ['Dar dinero para quien lo ha perdido todo', [1, 'Con lo de todos se han comprado camas, neveras y una bicicleta roja.', { dinero: ['Donativo a los vecinos', -300], reputacion: 4, felicidad: 3 }]],
    ['Ocuparte de lo tuyo', [1, 'Has pasado la semana subiendo cosas a las estanterías altas.', { energia: -5, felicidad: -2 }]],
  ], { encadenado: true, repetirTras: 5 }),
  elige('noticia-desalojo', 8, 95, 'El incendio está cerca y piden que dejéis las casas. Tienes diez minutos para coger lo importante.', [
    ['Coger las fotos y los papeles', [1, 'Has vuelto a los tres días. Todo estaba en su sitio y olía a chimenea.', { felicidad: 1, energia: -4 }]],
    ['Avisar puerta por puerta a los vecinos', [1, 'Una señora mayor no había oído nada. Todavía te lleva bizcochos.', { reputacion: 8, felicidad: 5, energia: -7 }]],
    ['Salir con lo puesto', [2, 'Has dormido en un polideportivo, entre gente nueva y un loro.', { felicidad: -1, energia: -6 }], [1, 'Te has dejado el horno encendido. Ha sido el pastel más vigilado de la historia.', { felicidad: 1 }]],
  ], { encadenado: true, repetirTras: 5 }),
  elige('noticia-epidemia', 12, 95, 'El virus está en todas partes y se pide a la gente que salga lo menos posible.', [
    ['Quedarte en casa', [1, 'Has aprendido a hacer pan. Regular, pero cada semana.', { felicidad: -4, salud: 2, energia: 4 }]],
    ['Hacer la compra a los vecinos mayores', [3, 'Te dejan la lista en el felpudo y las gracias escritas detrás.', { reputacion: 9, felicidad: 4, energia: -8 }], [1, 'Has ayudado mucho y también te has contagiado.', { reputacion: 9, salud: -6, energia: -10 }]],
    ['Seguir con tu vida', [2, 'No te ha pasado nada, pero alguno te mira raro en la escalera.', { reputacion: -5, felicidad: 1 }], [1, 'Has pasado tres semanas en la cama, contando manchas del techo.', { salud: -8, reputacion: -4, felicidad: -4 }]],
  ], { encadenado: true, repetirTras: 20 }),
  elige('noticia-manifestacion', 16, 85, 'Mañana hay una gran manifestación por el precio de la vivienda. Medio barrio va a ir.', [
    ['Ir con una pancarta', [1, 'Había tanta gente que has andado cien metros en dos horas. La pancarta ha salido en una foto.', { felicidad: 3, energia: -5, atributos: { carisma: 0.5 } }]],
    ['Verla por la ventana', [1, 'Has saludado a cuatro conocidos desde el balcón.', { felicidad: 1 }]],
    ['No ir: no lo ves así', [1, 'Lo has explicado en la cena, con calma y con gráficos.', { atributos: { inteligencia: 0.3 } }]],
  ], { encadenado: true, repetirTras: 8 }),
  elige('noticia-ia', 20, 64, 'En tu trabajo han puesto un programa que hace en un minuto una parte de lo que haces tú.', [
    ['Aprender a usarlo bien', [2, 'Ahora eres quien arregla lo que el programa entiende al revés. Te consultan todos.', { rendimiento: 11, prestigio: 3, energia: -8, felicidad: 2 }], [1, 'Has aprendido mucho. El programa, menos.', { rendimiento: 4, energia: -8 }]],
    ['Seguir como siempre', [1, 'Tus informes tardan más, pero no hablan de cosas que no existen.', { felicidad: 1 }], [1, 'Te han preguntado con mucha amabilidad por qué tardas tanto.', { rendimiento: -8, felicidad: -3 }]],
    ['Buscar algo donde haga falta una persona', [1, 'Has movido algunos hilos y te ha llegado una propuesta.', { oferta: true, energia: -4 }]],
  ], { encadenado: true, si: 'trabaja', repetirTras: 20 }),
  elige('noticia-refugiados', 18, 90, 'Han llegado a {ciudad} familias que huyen de un conflicto. Hacen falta manos, ropa y alguien que explique cómo funciona todo.', [
    ['Ayudar unas horas a la semana', [1, 'Has enseñado a una niña a decir «pan», «escuela» y «otra vez». Lo que más dice es «otra vez».', { felicidad: 6, reputacion: 6, energia: -9 }]],
    ['Llevar ropa y mantas', [1, 'Has visto tu abrigo viejo cruzando la plaza. Le queda mejor que a ti.', { dinero: ['Ropa y mantas', -120], felicidad: 4, reputacion: 2 }]],
    ['Conocer a una de las familias', [1, 'Te han invitado a cenar. {persona} cocina para doce aunque seáis cuatro.', { conoce: 34, felicidad: 6, energia: -4 }]],
    ['Seguir con lo tuyo', [1, 'Otras personas se han ocupado.', {}]],
  ], { encadenado: true, repetirTras: 12 }),
  elige('noticia-lejos', 12, 95, 'En las noticias sale el sitio donde vive {persona}, y no contesta al teléfono.', [
    ['Seguir llamando hasta que conteste', [1, 'Ha contestado a la llamada treinta y dos. Está bien. Habéis hablado dos horas de cualquier cosa.', { cercania: 9, felicidad: 4, energia: -3 }]],
    ['Mandar dinero por si hace falta', [1, 'Le ha servido para arreglar el tejado. Te manda una foto del tejado cada mes.', { dinero: ['Ayuda para alguien que está lejos', -400], cercania: 12, felicidad: 4 }]],
    ['Esperar a que escriba', [1, 'Ha escrito al tercer día: «Estoy bien, ya te contaré».', { cercania: -2, felicidad: -2 }]],
  ], { encadenado: true, aDistancia: true, repetirTras: 4 }),
  elige('noticia-normas', 20, 64, 'Las nuevas normas cambian bastante la forma de trabajar en tu profesión.', [
    ['Ser de los primeros en ponerte al día', [1, 'Te has leído las doscientas páginas. Eres la única persona del edificio que ha llegado al anexo cuatro.', { rendimiento: 9, prestigio: 3, energia: -8 }]],
    ['Protestar con tus compañeros', [1, 'Han cambiado dos artículos y una coma. La coma era importante.', { felicidad: 3, prestigio: 2, energia: -5 }], [1, 'Os han recibido, os han escuchado y os han acompañado a la puerta.', { felicidad: -2, energia: -5 }]],
    ['Esperar a que te lo expliquen', [1, 'Te lo ha explicado alguien que tampoco lo tenía claro.', { rendimiento: -4 }]],
  ], { encadenado: true, si: 'trabaja', repetirTras: 6 }),
  elige('noticia-negocio', 20, 80, 'Un periódico prepara un reportaje sobre negocios de {ciudad} y quiere incluir el tuyo.', [
    ['Enseñarles todo', [2, 'La foto ha salido con los ojos cerrados, pero el texto es estupendo.', { reputacion: 5, popularidad: 1.5, felicidad: 4 }], [1, 'El titular habla de la gotera del almacén.', { reputacion: -3, popularidad: 1, felicidad: -3 }]],
    ['Pagar un anuncio al lado del reportaje', [1, 'Durante un mes ha sonado el teléfono sin parar.', { dinero: ['Anuncio en el periódico', -350], reputacion: 4, popularidad: 1.5, felicidad: 2 }]],
    ['Decir que prefieres no salir', [1, 'Han entrevistado a la tienda de enfrente. Han contado que la gotera es suya.', { felicidad: 1 }]],
  ], { encadenado: true, si: 'conNegocio', repetirTras: 9 }),
];
