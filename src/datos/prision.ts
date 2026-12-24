import { op, type Lance } from './lances';

export type AccionPrision = 'ayudar' | 'respeto' | 'enfrentarse' | 'paces' | 'trapicheo' | 'recurso' | 'plan' | 'fuga';
export interface FichaPrision { nombre: string; detalle: string; energia: number; porAnio: number; /** Solo en prisión de adultos. */ adultos?: true; coste?: number }
/** Lo que se puede hacer dentro cada año. Nada explica cómo: solo qué pasa después. */
export const ACCIONES_PRISION: Record<AccionPrision, FichaPrision> = {
  ayudar: { nombre: 'Echar una mano a quien acaba de llegar', detalle: 'Mejora tu conducta y te lo agradecen', energia: 0, porAnio: 1 },
  respeto: { nombre: 'Hacerte respetar en el patio', detalle: 'Se meterán menos contigo, si no acabas en un lío', energia: 10, porAnio: 1 },
  enfrentarse: { nombre: 'Plantar cara a quien va a por ti', detalle: 'Puede acabarse el problema o alargarse tu condena', energia: 14, porAnio: 1 },
  paces: { nombre: 'Hacer las paces', detalle: 'Hablar antes de que vaya a más', energia: 0, porAnio: 1 },
  trapicheo: { nombre: 'Meterte en trapicheos', detalle: 'Da dinero. Si te pillan, pierdes conducta y sumas condena', energia: 8, porAnio: 1, adultos: true },
  recurso: { nombre: 'Recurrir la condena', detalle: 'Un abogado pide que la revisen. Una sola vez por condena', energia: 4, porAnio: 1, adultos: true, coste: 3500 },
  plan: { nombre: 'Pensar en una fuga', detalle: 'Cuanto más tiempo le dediques, más opciones tendrás', energia: 14, porAnio: 1, adultos: true },
  fuga: { nombre: 'Intentar fugarte', detalle: 'Si sale mal, más años. Si sale bien, te buscarán', energia: 25, porAnio: 1, adultos: true },
};
export const PRISION = {
  escena: 0.6, plan: [22, 38] as [number, number],
  /** Que te encuentren cada año que pasas en fuga, y los años que dura la búsqueda. */
  captura: 0.24, busca: 12, escondite: 2500,
};

export const LANCES_PRISION: Lance[] = [
  { id: 'sitio', texto: 'En el comedor, alguien dice que esa silla es suya. Todo el mundo se ha callado para mirar.', opciones: [
    op('Levantarte y buscar otra', ['Has comido de pie, junto a la ventana. Nadie se acuerda ya de la silla, excepto tú.', { respeto: -6, conducta: 2, felicidad: -2 }]),
    op('Decirle que hay sitio para los dos', ['Se ha sentado enfrente. Ha resultado que también odia las lentejas.', { respeto: 7, felicidad: 3 }], { prueba: ['carisma', 50], mal: ['No le ha hecho gracia. Los funcionarios han llegado antes de que fuera a más.', { respeto: 2, conducta: -6, salud: -2 }] }),
    op('No moverte', ['Te ha mirado un rato larguísimo y se ha ido. La silla es tuya.', { respeto: 12, conducta: -3 }], { prueba: ['fisico', 58], mal: ['Has acabado en la enfermería, y la silla, en otra mesa.', { respeto: 3, conducta: -12, salud: -8 }] }),
  ] },
  { id: 'carta', texto: '{persona}, de tu celda, no sabe leer bien y ha recibido una carta de su hija. Te la enseña.', con: 'compa', opciones: [
    op('Leérsela', ['Se la has leído cuatro veces. A la quinta, la recitaba de memoria.', { persona: 14, felicidad: 4, conducta: 3 }]),
    op('Enseñarle a leerla', ['Habéis tardado tres meses. La respuesta la ha escrito de su puño y letra.', { persona: 20, felicidad: 7, conducta: 8 }], { prueba: ['disciplina', 48], mal: ['Lo habéis dejado en la segunda semana, pero la carta se la has leído.', { persona: 8, conducta: 3 }] }),
    op('Decirle que no es asunto tuyo', ['Ha doblado la carta con mucho cuidado y no ha vuelto a pedirte nada.', { persona: -14, felicidad: -3 }]),
  ] },
  { id: 'esconder', texto: '{persona} te pide que le guardes algo unos días sin hacer preguntas.', con: 'compa', opciones: [
    op('Guardárselo', ['Han sido unos días muy largos. Se lo ha llevado y te debe una.', { persona: 12, respeto: 8 }], { prueba: ['inteligencia', 52], mal: ['Hubo registro. Era tu colchón, así que era tuyo.', { persona: 6, conducta: -20, pena: 1 }] }),
    op('Decir que no', ['Lo ha entendido a su manera: en silencio, y durante una semana.', { persona: -8 }]),
    op('Avisar a los funcionarios', ['Te lo han agradecido en voz baja. En la galería se ha sabido en voz alta.', { persona: -35, enemista: 1, conducta: 14, respeto: -18 }]),
  ] },
  { id: 'motin', texto: 'El módulo entero se niega a volver a las celdas: llevan un mes sin agua caliente. Te miran para ver qué haces.', opciones: [
    op('Quedarte con los demás', ['Al tercer día ha vuelto el agua caliente. Y las sanciones.', { respeto: 14, conducta: -10, felicidad: 3 }]),
    op('Hacer de portavoz', ['Has hablado por todos sin levantar la voz. Lo han arreglado y nadie ha salido perdiendo.', { respeto: 18, conducta: 10, felicidad: 8 }], { prueba: ['carisma', 60], mal: ['Has hablado por todos y ahora también eres quien responde por todos.', { respeto: 8, conducta: -14 }] }),
    op('Volver a la celda', ['Has cerrado la puerta por dentro, si eso es posible. Se han acordado de ti una temporada.', { respeto: -10, conducta: 7 }]),
  ] },
  { id: 'novela', texto: 'La directora quiere montar una obra de teatro y busca gente que se atreva.', opciones: [
    op('Pedir el papel protagonista', ['Te has sabido el texto entero. Han aplaudido hasta los de la última fila, que estaban de servicio.', { conducta: 12, felicidad: 10, respeto: 5 }], { prueba: ['creatividad', 48], mal: ['Te has quedado en blanco en la segunda escena. Te han aplaudido igual.', { conducta: 8, felicidad: 3 }] }),
    op('Hacer los decorados', ['Has pintado un mar. Alguien ha pasado media hora mirándolo.', { conducta: 9, felicidad: 6 }]),
    op('Pasar del tema', ['La obra ha sido el sábado. Desde la celda se oían las risas.', { felicidad: -2 }]),
  ] },
  { id: 'provoca', texto: '{persona} lleva semanas buscándote las cosquillas. Hoy te ha tirado la bandeja.', con: 'enemigo', opciones: [
    op('Recogerla y seguir', ['La has recogido despacio. Algunos lo han visto como debilidad y otros, como lo contrario.', { conducta: 6, respeto: -3, felicidad: -3 }]),
    op('Contestarle con una broma', ['Se ha reído hasta su mesa. No ha sabido qué hacer.', { respeto: 12, persona: 6, felicidad: 4 }], { prueba: ['carisma', 54], mal: ['La broma no la ha pillado nadie, salvo quien no debía.', { salud: -5, conducta: -5, respeto: 2 }] }),
    op('Pedir un cambio de módulo', ['Te han trasladado. Desde tu ventana nueva se ve un árbol.', { conducta: 3, respeto: -6, felicidad: 3 }]),
  ] },
  { id: 'fiesta', texto: 'Es tu cumpleaños. Nadie de fuera ha podido venir.', opciones: [
    op('No decírselo a nadie', ['Ha sido un martes cualquiera. Has pedido un deseo mirando la bombilla.', { felicidad: -4 }]),
    op('Contárselo a tu mesa', ['Han juntado seis postres y los han apilado. Era una tarta, si no preguntabas mucho.', { felicidad: 8, respeto: 3 }]),
    op('Llamar a casa', ['Han puesto el altavoz y han cantado todos a destiempo. Se ha cortado justo al final.', { felicidad: 6 }]),
  ] },
];
