import { elige, pasa, type FichaSuceso } from './fichas';

/** Desde los veinticinco hasta el final. */
export const ADULTEZ: FichaSuceso[] = [
  pasa('a-planta', 24, 85, 'Has conseguido que una planta te dure más de un año. Le hablas, pero no lo dices.', { felicidad: 4 }),
  pasa('a-espalda', 30, 70, 'Te has agachado a por un calcetín y has oído un ruido. Era tu espalda.', { salud: -2, felicidad: -2, repetirTras: 15 }),
  pasa('a-silencio', 28, 75, 'Has tenido un domingo sin un solo plan. Ha sido el mejor del año.', { felicidad: 6, energia: 5, repetirTras: 12 }),
  pasa('a-receta', 25, 85, 'Te ha salido por fin el plato que hacía {madre}. Se lo has llevado y ha dicho «le falta algo».', { familiar: 'madre', felicidad: 5 }),
  pasa('a-padre-consejo', 26, 60, '{padre} te ha pedido consejo por primera vez. Has tardado en darte cuenta de lo que significaba.', { familiar: 'padre', felicidad: 5 }),
  pasa('a-hijo-frase', 25, 60, '{persona} ha repetido en público una frase tuya que no era para repetir.', { con: 'hijoPequeno', felicidad: 2, cercania: 4, repetirTras: 6 }),
  pasa('a-hijo-llama', 45, 90, '{persona} te ha llamado sin que fuera el cumpleaños de nadie. Habéis hablado una hora.', { con: 'hijoAdulto', felicidad: 8, cercania: 8, repetirTras: 7 }),
  pasa('a-nieto-movil', 55, 95, '{persona} te ha enseñado a hacer una videollamada. Ahora sabes mucho de tu propia frente.', { con: 'nieto', felicidad: 7, cercania: 7, repetirTras: 10 }),
  pasa('a-banco', 65, 98, 'Tienes un banco preferido en el parque. Hoy había alguien. Os habéis sentado juntos.', { felicidad: 5, repetirTras: 9 }),
  pasa('a-objetos', 60, 95, 'Has ordenado un armario y has tardado tres días. Cada cosa llevaba una historia dentro.', { felicidad: 4 }),
  elige('a-vecina-herencia', 35, 80, 'Una persona mayor a la que ayudabas con la compra te ha dejado un sobre al morir.', [
    ['Abrirlo', [2, 'Dentro había {dinero:3000} y una receta de croquetas. Has llorado con la receta.', { dinero: ['Un regalo inesperado', 3000], felicidad: 5 }], [1, 'Era una carta de cuatro líneas. Te la sabes de memoria.', { felicidad: 6 }]],
    ['Dárselo a su familia', [1, 'Han insistido en que era para ti. Os escribís por Navidad.', { felicidad: 6, reputacion: 3 }]],
    ['Guardarlo cerrado', [1, 'Está en el cajón de las cosas que un día abrirás.', { felicidad: 1 }]],
  ]),
  elige('a-cartera-llena', 22, 85, 'El cajero automático te ha dado {dinero:400} que no habías pedido.', [
    ['Avisar al banco', [1, 'Han tardado una semana en entender que querías devolverlos.', { felicidad: 3, reputacion: 2 }]],
    ['Quedártelos', [2, 'Nadie ha llamado. Las primeras semanas mirabas el buzón con cuidado.', { dinero: ['Dinero del cajero', 400], felicidad: 2 }], [1, 'Los han descontado un mes después, con una carta seca.', { felicidad: -4 }]],
    ['Dárselos a quien pide en la puerta', [1, 'Te ha abrazado. Ha sido el mejor error informático de la ciudad.', { felicidad: 7, reputacion: 2 }]],
  ]),
  elige('a-mudanza-amigo', 24, 60, '{persona} se muda y busca brazos para el sábado. Vive en un quinto sin ascensor.', [
    ['Ir', [1, 'Has bajado un sofá por una escalera imposible. Os habéis comido una pizza en el suelo.', { cercania: 11, energia: -9, felicidad: 4 }]],
    ['Inventarte un dolor de espalda', [1, 'El lunes te ha dolido de verdad.', { cercania: -4, salud: -1 }]],
    ['Pagarle unos mozos', [1, 'Ha sido el regalo del siglo. Habéis mirado cómo trabajaban otros.', { dinero: ['Regalos', -180], cercania: 12, felicidad: 3 }]],
  ], { con: 'amigo', repetirTras: 10 }),
  elige('a-soborno', 28, 65, 'Alguien te ofrece {dinero:6000} por firmar un papel sin leerlo.', [
    ['Firmar', [2, 'Has cobrado. Desde entonces lees todas las noticias hasta el final.', { dinero: ['Dinero de origen ilegal', 6000], felicidad: -2, delito: 'blanqueo' }], [1, 'El papel era justo lo que buscaba la policía. Y tu firma, muy clara.', { felicidad: -12, detenido: 'blanqueo' }]],
    ['Leerlo', [1, 'En la página nueve estaba todo. Lo has dejado encima de la mesa y te has ido.', { felicidad: 3 }]],
    ['Denunciarlo', [1, 'Has declarado dos veces. Alguien ha dejado de saludarte y alguien ha empezado.', { felicidad: 2, reputacion: 5 }]],
  ], { si: 'trabaja', peso: 0.8 }),
  elige('a-atropello', 22, 80, 'Conduciendo de noche has rozado a alguien en bicicleta. Está en el suelo, moviéndose.', [
    ['Parar y ayudar', [3, 'Un brazo roto y mucho susto. Has ido a verle al hospital con bombones.', { felicidad: -4, reputacion: 2 }], [1, 'Has llamado a tiempo. Los médicos dicen que eso lo cambió todo.', { felicidad: 3, reputacion: 4 }]],
    ['Seguir conduciendo', [1, 'No has vuelto a pasar por esa calle.', { felicidad: -14, delito: 'agresion', deja: 'secreto' }], [2, 'Una cámara tenía tu matrícula. Han venido por la mañana.', { felicidad: -14, reputacion: -8, detenido: 'agresion' }]],
    ['Llamar a emergencias y esperar lejos', [1, 'Le han atendido. A ti te han encontrado sentad[o|a] en el bordillo.', { felicidad: -6, dinero: ['Multas', -600] }]],
  ], { si: 'conCoche', importante: true, peso: 0.7 }),
  elige('a-terapia-grupo', 28, 75, 'Te han hablado de un grupo que se junta los jueves para contar cómo está. Sin más.', [
    ['Ir', [2, 'El tercer jueves has hablado tú. Has dormido como hacía años.', { felicidad: 9, conoce: 40 }], [1, 'Has ido una vez. Las galletas eran buenas.', { felicidad: 2 }]],
    ['Decir que otro día', [1, 'Ese otro día no ha llegado.', { felicidad: -1 }]],
    ['Hablarlo con alguien de confianza', [1, 'Ha durado toda una tarde y dos cafés.', { felicidad: 6 }]],
  ]),
  elige('a-hijo-secreto', 32, 60, '{persona} te ha confesado que lleva semanas faltando a clase.', [
    ['Escuchar primero', [2, 'Había un motivo, y no era pequeño. Lo habéis arreglado entre los dos.', { cercania: 14, felicidad: 3 }]],
    ['Castigar', [1, 'Ha vuelto a clase. A la mesa ha vuelto más tarde.', { cercania: -9, felicidad: -2 }]],
    ['Contarle que tú también lo hiciste', [1, 'Se le ha caído la mandíbula y después el secreto entero.', { cercania: 11, felicidad: 5 }]],
  ], { con: 'hijoAdolescente' }),
  elige('a-reunion-clase', 35, 75, 'Reencuentro de tu antigua clase. Han pasado décadas.', [
    ['Ir', [2, 'Habéis tardado diez minutos en volver a tener doce años.', { felicidad: 8, reputacion: 1 }], [1, 'Has reconocido a tres. Uno de ellos era camarero del local.', { felicidad: 2 }]],
    ['Ir y exagerar un poco tu vida', [1, 'Has dirigido dos empresas y vivido en Oslo. Alguien ha preguntado por Oslo.', { felicidad: 3, reputacion: -1 }]],
    ['No ir', [1, 'Has mirado las fotos ampliando las caras.', { felicidad: -1 }]],
  ]),
  elige('a-timo-tejado', 55, 92, 'Unos señores muy amables dicen que tu tejado está fatal y que hoy te hacen precio.', [
    ['Pagarles', [1, 'Han cobrado, han subido y no han bajado por el mismo lado.', { dinero: ['Reparaciones', -1400], felicidad: -8 }]],
    ['Pedir otra opinión', [1, 'El tejado estaba perfecto. Los señores, no tanto.', { felicidad: 4 }]],
    ['Decirles que vives en un tercero', [1, 'Han mirado hacia arriba, despacio, y se han marchado.', { felicidad: 6 }]],
  ]),
  elige('a-nieto-escapa', 58, 92, '{persona} se ha presentado en tu casa con una mochila. Dice que se queda a vivir contigo.', [
    ['Hacerle la cena y llamar a sus padres', [1, 'Ha cenado dos veces. A las diez ya quería volver.', { cercania: 12, felicidad: 7 }]],
    ['Guardarle el secreto una noche', [1, 'Os habéis reído hasta tarde. La bronca os la habéis repartido.', { cercania: 18, felicidad: 6 }]],
    ['Llevar<le|la> de vuelta', [1, 'No ha dicho nada en todo el camino. Ha apoyado la cabeza en tu hombro.', { cercania: 4, felicidad: 2 }]],
  ], { con: 'nieto' }),
  elige('a-memorias', 68, 95, 'Te han pedido que cuentes tu vida para el archivo del barrio.', [
    ['Contarlo todo', [1, 'Han hecho falta cuatro tardes. La sala estaba llena en la última.', { felicidad: 10, reputacion: 4 }]],
    ['Contar lo bonito', [1, 'Ha quedado precioso. Tú sabes lo que falta.', { felicidad: 5, reputacion: 2 }]],
    ['Decir que no tiene interés', [1, 'Han apagado la grabadora y entonces has empezado a hablar.', { felicidad: 6 }]],
  ]),
  elige('a-baile-residencia', 66, 96, 'Hay baile en el centro de mayores y una silla libre a tu lado.', [
    ['Sacar a bailar a alguien', [2, 'Has conocido a {persona}. Baila peor que tú y se ríe mejor.', { conoce: 50, felicidad: 9 }], [1, 'Te han pisado los dos pies. Has vuelto la semana siguiente.', { felicidad: 5, salud: -1 }]],
    ['Mirar', [1, 'Has llevado el ritmo con el bastón de otro.', { felicidad: 3 }]],
    ['Pedir otra música', [1, 'Han puesto una de tu época. Se ha levantado hasta quien no se levanta.', { felicidad: 7 }]],
  ], { conoce: 34 }),
];
