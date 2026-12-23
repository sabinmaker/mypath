import { elige, pasa, type FichaSuceso } from './fichas';

/** Lo que llega años después de una decisión. `encadenado` solo aparece si otra ficha lo ha sembrado; `tras` mira lo que decidiste. */
export const CONSECUENCIAS: FichaSuceso[] = [
  elige('deporte-decision', 15, 28, 'El equipo te ofrece dedicarte en serio: entrenar cada día y vivir a doscientos kilómetros de casa.', [
    [{ texto: 'Ir a por todas', prueba: { de: 'deporte', dificultad: 55 } }, [1, 'Has jugado tres temporadas con gente que admirabas. Te han pagado por hacer lo que más te gustaba.', { dinero: ['Contrato deportivo', 26_000], felicidad: 16, reputacion: 14, habilidad: ['deporte', 12] }], [1, 'Una lesión lo ha terminado antes de empezar. Lo intentaste, y eso no te lo quita nadie.', { felicidad: -8, salud: -6, atributos: { disciplina: 3 }, deja: 'cicatriz' }]],
    ['Compaginarlo mientras puedas', [1, 'Has llegado a todo a medias, con mucho sueño y buenos amigos.', { felicidad: 4, energia: -15, habilidad: ['deporte', 6] }]],
    ['Dejarlo aquí', [1, 'Te has despedido del vestuario uno por uno.', { felicidad: -2, atributos: { inteligencia: 1 } }]],
  ], { encadenado: true, importante: true }),
  elige('trabajo-descubierto', 18, 67, 'Han revisado aquel proyecto y han encontrado el error que callaste. Preguntan quién lo sabía.', [
    ['Admitirlo', [2, 'Ha sido una reunión horrible. Al salir pesabas diez kilos menos.', { rendimiento: -10, felicidad: 2, reputacion: -3, quita: 'secreto' }], [1, 'Han valorado que dieras la cara, aunque tarde.', { rendimiento: -4, felicidad: 4, quita: 'secreto' }]],
    ['Decir que no sabías nada', [1, 'Te han creído. Tú sabes la verdad.', { felicidad: -4 }], [1, 'Había un correo tuyo. Lo han leído en voz alta.', { rendimiento: -25, reputacion: -14, felicidad: -10, quita: 'secreto', deja: 'verguenza' }]],
    ['Ofrecerte a arreglarlo sin decir más', [1, 'Has trabajado un mes en ello. Nadie ha insistido.', { rendimiento: -2, energia: -14 }]],
  ], { encadenado: true, si: 'trabaja', importante: true }),
  pasa('trabajo-venganza', 18, 70, '{persona} no olvidó de quién era aquella idea. Ha contado la historia completa a quien más podía molestarte.', { encadenado: true, reputacion: -10, rendimiento: -8, felicidad: -6, cercania: -10, importante: true }),
  pasa('solidario-graduacion', 25, 95, 'Aquel chico al que ayudaste ha terminado la carrera. En el discurso ha dicho tu nombre y has mirado al suelo.', { encadenado: true, felicidad: 16, reputacion: 6, importante: true }),
  elige('gordo-primos', 18, 97, 'Desde que te tocó el premio te han salido primos hasta en Australia. Uno necesita {dinero:15000} para «algo seguro».', [
    ['Dárselos', [1, 'No era seguro. Tampoco era tu primo.', { dinero: ['Dinero prestado', -15_000], felicidad: -8 }], [1, 'Ha abierto un taller y te lo está devolviendo. Era verdad.', { felicidad: 7, dinero: ['Dinero prestado', -3_000] }]],
    ['Decir a todos que no', [1, 'En Navidad ha habido menos felicitaciones. Las que quedan son las buenas.', { felicidad: -1, reputacion: -2 }]],
    ['Crear un fondo para la familia de verdad', [1, 'Hay dinero apartado para estudios y para apuros. Se ha acabado la discusión.', { dinero: ['Fondo familiar', -20_000], felicidad: 9, reputacion: 6 }]],
  ], { encadenado: true, si: 'conDinero' }),
  // Miran hacia atrás en tu registro de decisiones.
  pasa('eco-cartera', 20, 95, 'En las noticias una mujer cuenta que alguien le devolvió la cartera en una estación. No sabe tu nombre. Tú sí.', { tras: ['viaje-cartera', 'ab', 2], felicidad: 7, reputacion: 3, peso: 8 }),
  pasa('eco-llaves', 20, 80, 'Aquel a quien quitaste las llaves del coche te ha invitado a su boda. En el brindis ha contado por qué está vivo.', { tras: ['fiesta-coche', 'a', 2], felicidad: 11, reputacion: 4, peso: 8, importante: true }),
  pasa('eco-copiar', 20, 60, 'Un antiguo compañero al que dejabas copiar te ha recomendado en su empresa. Dice que te debe media secundaria.', { tras: ['copiar', 'a', 6], oferta: true, felicidad: 5, peso: 6 }),
  pasa('eco-mural', 25, 98, 'El mural que ayudaste a pintar en la plaza cumple años. Le han puesto una placa con todos los nombres.', { tras: ['dibujo-concurso', 'ac', 12], felicidad: 7, reputacion: 2, peso: 8 }),
  pasa('eco-meritos', 24, 66, 'Quien se llevó el mérito de tu trabajo ha pedido un puesto en tu equipo. Te han preguntado a ti.', { tras: ['merito-ajeno', 'c', 2], felicidad: 4, reputacion: 2, peso: 6 }),
  pasa('eco-perro', 12, 60, 'El perro que llevaste a la protectora vive ahora con una familia del barrio. Te ha reconocido desde el otro lado de la calle.', { tras: ['perro-abandonado', 'b', 1], felicidad: 7, peso: 8 }),
  // Lo que se dice de ti y cómo va el mundo.
  elige('fama-asociacion', 28, 78, 'La asociación del barrio busca quien la presida. Todos han pensado en ti.', [
    ['Aceptar', [3, 'Has conseguido un paso de cebra, dos bancos y una biblioteca.', { felicidad: 7, reputacion: 9, energia: -14, atributos: { carisma: 1.5 } }], [1, 'Has descubierto cuánto se puede discutir por una farola.', { felicidad: -4, reputacion: 3, energia: -16 }]],
    ['Proponer a otra persona', [1, 'Lo está haciendo muy bien. Te consulta cada dos días.', { felicidad: 2, reputacion: 2 }]],
    ['Ayudar sin cargo', [1, 'Llevas las cuentas y las aceitunas.', { felicidad: 4, reputacion: 4, energia: -6 }]],
  ], { si: 'buenaFama', repetirTras: 20 }),
  elige('fama-rumor', 18, 70, 'Se cuenta de ti algo que es verdad a medias. Lo has oído en la panadería, de espaldas.', [
    ['Aclararlo delante de todos', [1, 'Has contado tu versión sin adornos. Se ha hecho un silencio de los que arreglan cosas.', { reputacion: 12, felicidad: 4 }], [1, 'Cuanto más explicabas, peor sonaba.', { reputacion: -4, felicidad: -5 }]],
    ['Hablar con quien lo empezó', [1, 'Se ha disculpado, y luego lo ha contado también.', { reputacion: 7, felicidad: 2 }]],
    ['Dejar que se canse', [1, 'Han tardado un año en cambiar de tema.', { felicidad: -4 }]],
  ], { si: 'malaFama', repetirTras: 10, peso: 2 }),
  elige('crisis-recorte', 22, 64, 'Con la crisis, la empresa propone bajar el sueldo un tiempo para no despedir a nadie.', [
    ['Votar a favor', [2, 'Ha salido adelante y siguen todos en su mesa.', { dinero: ['Recorte por la crisis', -900], reputacion: 4, felicidad: 1 }], [1, 'Aun así han despedido a dos personas.', { dinero: ['Recorte por la crisis', -900], felicidad: -5 }]],
    ['Votar en contra', [1, 'Ha salido que no. El ambiente es raro y las cajas de cartón, visibles.', { rendimiento: -5, felicidad: -4 }]],
    [{ texto: 'Proponer otra solución', prueba: { de: 'inteligencia', dificultad: 58 } }, [1, 'Han renegociado el alquiler, como dijiste. Nadie ha perdido un euro.', { rendimiento: 12, reputacion: 10, felicidad: 8 }], [1, 'La han escuchado con educación.', { rendimiento: 2 }]],
  ], { si: ['crisis', 'trabaja'], peso: 4, repetirTras: 8 }),
  elige('crisis-ganga', 25, 75, 'En plena crisis, un conocido vende su furgoneta de comidas por la mitad de lo que vale. Necesita el dinero ya.', [
    ['Comprarla para revenderla', [2, 'La has vendido seis meses después por bastante más.', { dinero: ['Compraventa', 1_900], felicidad: 5 }], [1, 'El motor ha durado lo justo para llegar a tu calle.', { dinero: ['Compraventa', -2_200], felicidad: -6 }]],
    ['Pagarle lo que vale', [1, 'No se lo podía creer. La has vendido por lo mismo y habéis ganado un amigo.', { felicidad: 7, reputacion: 6 }]],
    ['No meterte', [1, 'Has preferido no aprovecharte ni arriesgarte.', {}]],
  ], { si: 'crisis', peso: 3, repetirTras: 12 }),
  elige('negocio-inversor', 24, 72, 'Alguien que ha visto tu negocio te propone invertir juntos en una idea nueva. La mitad del riesgo es tuyo: {dinero:3000}.', [
    ['Invertir', [2, 'La idea ha funcionado. No ha cambiado el mundo, pero sí tu cuenta.', { dinero: ['Inversión con un socio', 4_800], felicidad: 7 }], [3, 'La idea era mejor en la servilleta.', { dinero: ['Inversión con un socio', -3_000], felicidad: -6 }]],
    ['Pedir ver las cuentas antes', [1, 'Las cuentas eran un dibujo. Te has ahorrado el disgusto.', { felicidad: 3, atributos: { inteligencia: 0.6 } }], [1, 'Eran sólidas. Has entrado con la mitad y ha salido bien.', { dinero: ['Inversión con un socio', 2_100], felicidad: 6 }]],
    ['Decir que no', [1, 'Bastante tienes con lo tuyo.', {}]],
  ], { si: 'conNegocio', repetirTras: 9, peso: 2 }),
];
