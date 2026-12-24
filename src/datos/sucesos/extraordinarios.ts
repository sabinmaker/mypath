import { elige, pasa, type FichaSuceso } from './fichas';

/** Rarísimos: uno o dos en una vida, y muchas vidas sin ninguno. */
const raro = { categoria: 'extraordinario', importante: true } as const;

export const EXTRAORDINARIOS: FichaSuceso[] = [
  pasa('gordo', 18, 95, 'Tu número. Lo has mirado siete veces, con dos pares de gafas distintos. Te ha tocado el primer premio.', { ...raro, dinero: ['Lotería', 320_000], felicidad: 22, peso: 0.08, luego: ['gordo-primos', 1, 2] }),
  elige('desvan-cuadro', 25, 90, 'El cuadro feo del desván resulta ser de un pintor importante. Lo confirma una experta, que ha tenido que sentarse.', [
    ['Venderlo en subasta', [2, 'La sala se ha quedado en silencio y luego en aplausos.', { dinero: ['Subasta', 85_000], felicidad: 14 }], [1, 'Se ha vendido por menos de lo esperado. Sigue siendo muchísimo.', { dinero: ['Subasta', 38_000], felicidad: 9 }]],
    ['Donarlo a un museo', [1, 'Hay una placa con tu nombre. Has llevado a verla a todo el mundo.', { felicidad: 13, reputacion: 16, deja: 'heroe' }]],
    ['Colgarlo en el salón', [1, 'Sigue siendo feo. Ahora le das los buenos días.', { felicidad: 8 }]],
  ], { ...raro, peso: 0.6 }),
  elige('viral', 13, 70, 'Un vídeo tuyo de once segundos lo han visto ocho millones de personas. Te ha llamado una marca de colchones.', [
    ['Aprovechar el momento', [2, 'Has pasado unos meses rarísimos y muy bien pagados.', { dinero: ['Colaboraciones', 9_500], felicidad: 9, reputacion: 8 }], [1, 'El segundo vídeo no ha hecho gracia. Los comentarios, tampoco.', { dinero: ['Colaboraciones', 2_000], felicidad: -8, reputacion: -8, deja: 'verguenza' }]],
    ['Borrarlo', [1, 'Ya era tarde: hay camisetas.', { felicidad: -2, reputacion: 2 }]],
    ['Usarlo para una buena causa', [1, 'Has reunido dinero para un hospital y te has hecho la foto con un colchón.', { felicidad: 11, reputacion: 15 }]],
  ], { ...raro, desde: 2015 }),
  elige('hermano-perdido', 25, 80, 'Te ha escrito {persona}. Dice que una prueba genética os relaciona. Tiene tu misma forma de sonreír.', [
    ['Quedar para conoceros', [3, 'Habéis hablado seis horas. Os reís igual, a la vez y demasiado alto.', { cercania: 28, felicidad: 13 }], [1, 'Ha sido un encuentro raro y corto. Algo ha quedado abierto.', { cercania: 6, felicidad: 1 }]],
    ['Preguntar antes en casa', [1, 'Ha habido un silencio, un café y por fin una historia entera.', { cercania: 14, felicidad: 5 }]],
    ['No contestar', [1, 'El mensaje sigue ahí. Lo relees más de lo que admites.', { cercania: -15, felicidad: -4, deja: 'secreto' }]],
  ], { ...raro, conoce: 45 }),
  elige('testigo', 20, 80, 'Eres la única persona que ha visto lo que ocurrió en un atraco. El juicio es dentro de un mes y han llamado a tu casa sin hablar.', [
    ['Declarar', [2, 'Has contado lo que viste sin que te temblara la voz. Los han condenado.', { felicidad: 6, reputacion: 14, atributos: { disciplina: 2 } }], [1, 'Has declarado con miedo. Todavía miras dos veces la calle.', { felicidad: -4, reputacion: 12, deja: 'miedo' }]],
    ['Pedir protección y declarar', [1, 'Has declarado detrás de un biombo. Ha servido igual.', { felicidad: 2, reputacion: 8 }]],
    ['Decir que no viste nada', [1, 'Han quedado libres. Tú, no del todo.', { felicidad: -10, reputacion: -8, deja: 'secreto' }]],
  ], raro),
  elige('donante', 20, 65, 'Eres compatible con {persona}: necesita un riñón y tú puedes dárselo.', [
    ['Dárselo', [5, 'Os habéis despertado en habitaciones contiguas. Celebráis juntos cada aniversario.', { salud: -7, cercania: 45, felicidad: 16, reputacion: 14, deja: 'heroe' }], [1, 'La operación se complicó para ti, pero los dos seguís aquí.', { salud: -18, cercania: 45, felicidad: 6, reputacion: 14 }]],
    ['Ayudarle a buscar otro donante', [2, 'Ha aparecido uno a los siete meses. Habéis ido a todas las citas.', { cercania: 14, felicidad: 3 }], [1, 'La espera se ha hecho muy larga para todos.', { cercania: -4, felicidad: -7 }]],
    ['Decirle que no puedes', [1, 'Ha dicho que lo entendía. Lo ha dicho mirando por la ventana.', { cercania: -22, felicidad: -10 }]],
  ], { ...raro, con: 'familiar', peso: 0.7 }),
  pasa('rayo', 12, 85, 'Un rayo ha caído a tres metros de ti. Has oído campanas durante una semana y ahora lo cuentas en todas las cenas.', { ...raro, salud: -5, felicidad: 3 }),
  elige('invento', 20, 75, 'Una chapuza que hiciste para casa funciona tan bien que un fabricante quiere comprarte la idea.', [
    ['Vender la idea', [1, 'La has vendido. A veces la ves en las tiendas y sonríes.', { dinero: ['Venta de una patente', 24_000], felicidad: 9 }]],
    [{ texto: 'Fabricarlo tú', prueba: { de: 'manualidades', dificultad: 45 } }, [1, 'Has vendido miles desde el garaje.', { dinero: ['Tu invento', 52_000], felicidad: 14, reputacion: 8, energia: -20 }], [1, 'El garaje está lleno de cajas. Muy lleno.', { dinero: ['Tu invento', -6_000], felicidad: -7, energia: -20 }]],
    ['Regalar los planos', [1, 'Hay fotos de tu chapuza en catorce países.', { felicidad: 10, reputacion: 14 }]],
  ], raro),
  elige('refugio', 22, 75, 'Una riada ha dejado sin casa a una familia de la calle. Piden un sitio para unas semanas.', [
    ['Acogerlos en casa', [3, 'Han sido dos meses de colas en el baño y sobremesas larguísimas. Los echáis de menos.', { felicidad: 11, reputacion: 14, dinero: ['Ayuda a unos vecinos', -500], energia: -8 }], [1, 'La convivencia ha sido difícil, pero no te arrepientes.', { felicidad: 1, reputacion: 12, energia: -14 }]],
    ['Organizar una colecta', [1, 'En tres días había para un alquiler, muebles y una bicicleta.', { felicidad: 8, reputacion: 10, energia: -8 }]],
    ['Dar dinero', [1, 'Has puesto {dinero:300} en un sobre, sin nombre.', { dinero: ['Donativos', -300], felicidad: 4 }]],
  ], { ...raro, si: 'casaPropia' }),
  pasa('milagro', 30, 90, 'El coche se ha saltado el semáforo y te ha pasado a un palmo. Has vuelto a casa andando despacio, mirándolo todo.', { ...raro, felicidad: 9, atributos: { disciplina: 1 }, energia: 5 }),
];
