import { elige, pasa, type FichaSuceso } from './fichas';

/** Lo que solo pasa cuando se ha nacido a la vez que alguien, o cuando se crían dos de golpe. */
export const GEMELOS: FichaSuceso[] = [
  pasa('gemelo-idioma', 3, 6, '{persona} y tú os habéis inventado un idioma. En casa nadie sabe de qué os reís.', { con: 'gemelo', cercania: 6, felicidad: 5 }),
  pasa('gemelo-tarta', 5, 13, 'Otro cumpleaños con una tarta para dos. {persona} ha soplado antes de tiempo y habéis tenido que repetir.', { con: 'gemelo', cercania: 3, felicidad: 2, repetirTras: 6 }),
  pasa('gemelo-confunden', 6, 60, 'Te han saludado por la calle con mucho cariño y te han preguntado por cosas de {persona}. Has contestado a todo.', { con: 'gemeloIgual', cercania: 3, felicidad: 3, repetirTras: 12 }),
  pasa('gemelo-llamada', 20, 80, 'Has llamado a {persona} porque tenías un mal presentimiento. Estaba bien. Había marcado tu número a la vez.', { con: 'gemelo', cercania: 7, felicidad: 4 }),
  elige('gemelo-cambio', 8, 17, '{persona} no se sabe la lección y te propone cambiaros: tú vas a su clase y nadie se entera.', [
    ['Hacerlo', [2, 'Has respondido a todo con su nombre. La profesora le ha felicitado delante de ti.', { cercania: 9, felicidad: 7 }], [1, 'Os ha delatado un lunar. Habéis pasado la tarde castigados, cada uno en un extremo del aula.', { cercania: 5, felicidad: -4 }]],
    ['Hacerlo a cambio de su postre', [1, 'Trato cerrado. Has cobrado una semana entera de natillas.', { cercania: 4, felicidad: 5 }]],
    ['Decirle que estudie', [1, 'Se ha enfadado, pero le has ayudado con el resumen y ha aprobado.', { cercania: 2, atributos: { inteligencia: 0.6 } }]],
  ], { si: 'colegio', con: 'gemeloIgual' }),
  elige('gemelo-comparan', 11, 18, 'En casa y en clase no paran de compararte con {persona}: quién saca más nota, quién es más simpátic[o|a], quién corre más.', [
    ['Hablarlo entre vosotros', [1, 'Resulta que lo llevaba igual de mal. Habéis hecho un pacto: cada uno, a lo suyo.', { cercania: 10, felicidad: 4 }]],
    ['Buscar algo que sea solo tuyo', [1, 'Te has apuntado a algo por tu cuenta y, por una vez, nadie te ha preguntado dónde estaba la otra mitad.', { felicidad: 6, atributos: { creatividad: 1 } }]],
    ['Competir y ganarle', [1, 'Has ganado. No ha sabido tan bien como esperabas.', { cercania: -8, atributos: { disciplina: 1 } }]],
  ], { con: 'gemelo' }),
  elige('gemelo-separarse', 18, 26, 'Por primera vez en la vida, {persona} y tú vais a vivir cada uno por su lado.', [
    ['Hablar todos los días', [1, 'El primer mes han sido tres llamadas al día. Luego una. Esa no la habéis perdido nunca.', { cercania: 8, felicidad: 2 }]],
    ['Buscar casa en la misma calle', [1, 'Vivís a cuatro portales. Os separasteis, sí, pero lo justo para no compartir baño.', { cercania: 5, felicidad: 4 }]],
    ['Aprovechar para ser solo tú', [1, 'Nadie te confunde ni pregunta por nadie más. Es raro, y te gusta.', { cercania: -4, felicidad: 5, atributos: { carisma: 1 } }]],
  ], { con: 'gemelo' }),
  elige('hijos-gemelos', 20, 65, '{persona} se niega a seguir yendo a juego con nadie, por mucho que nacieran el mismo día. Lo ha dicho subid<o|a> a una silla.', [
    ['Que cada uno elija su ropa', [1, 'Hoy han salido de casa con cuatro estampados entre los dos. Iban felices.', { cercania: 8, felicidad: 4 }]],
    ['Vestirte tú también igual', [1, 'Habéis ido los tres a juego. Se le ha pasado el enfado de la risa, y de la vergüenza.', { cercania: 5, felicidad: 5 }]],
    ['Pedirle un día más, que hay foto', [1, 'En la foto se distinguen perfectamente: uno sonríe y otro no.', { cercania: -2, felicidad: 2 }]],
  ], { con: 'hijoGemelo' }),
];
