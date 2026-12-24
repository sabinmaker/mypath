/** Lo que pasa cuando alguien lee un testamento y no le salen las cuentas. */
export const TESTAMENTO = {
  /** Personas como mucho, además de las obras benéficas. */
  personas: 8,
  /** Por debajo de esto (en euros de España) nadie discute. */
  minimo: 4000,
  /** Se nota la diferencia a partir de este tanto por uno de lo que esperaba recibir. */
  duele: 0.12,
  /** Probabilidad de que acabe en pelea: de partida, por lo que se pierde, por ser rencoroso y si ya se sabía. */
  pelea: 0.25, porParte: 0.8, rencor: 0.25, sabido: -0.3,
  /** Quien ha tenido hijos o hermanos y muere mayor también puede dejar su propio testamento. */
  ajeno: { edad: 55, prob: 0.34, mejora: 1 / 3 },
};
export const LECTURA = {
  pelea: [
    '{quien} no perdona que a {otro} le haya tocado más. Han dejado de hablarse.',
    '{quien} y {otro} han salido del notario por puertas distintas. No se han vuelto a llamar.',
    '{quien} dice que {otro} sabía lo del testamento desde hacía años. En Navidad habrá dos cenas.',
  ],
  peleaOng: ['{quien} ha pedido una copia del testamento para enseñársela a un abogado. No entiende que se lo lleve gente a la que no conocía nadie.', '{quien} ha dicho «qué generosidad» de una manera que no lo parecía.'],
  queja: ['{quien} ha leído dos veces su parte, ha doblado el papel y no ha dicho nada.', '{quien} esperaba otra cosa. Dice que no es por el dinero.'],
  paz: ['Han leído el testamento juntos y nadie ha levantado la voz. Después se han ido todos a comer.', 'Cuando el notario ha terminado de leer, se han abrazado. Todo estaba dicho y bien dicho.'],
  cosa: ['{quien} se queda con {cosa}, tal como estaba escrito.'],
};
export const CONTAR = {
  duele: ['Le has contado a {persona} lo que has puesto en el testamento. Ha preguntado «¿y eso por qué?» y no te ha gustado tu propia respuesta.', '{persona} ha escuchado lo del testamento mirando el mantel. Al menos se ha enterado por ti.'],
  gusta: ['Le has contado a {persona} lo que le dejas. Te ha dicho que no hables de eso y te ha abrazado un rato largo.'],
  bien: ['Has reunido a los tuyos para contarles lo del testamento. Nadie ha protestado y alguien ha pedido que cambiaras de tema.'],
};
/** Cuando el testamento es de otra persona y te toca a ti estar en el reparto. */
export const MOTIVOS_FAVORITO = ['Dice que el testamento lo firmó cuando ya no estaba para firmar nada.', 'Dice que te pasaste años haciendo méritos y que se notaba.', 'Dice que alguien le tuvo que calentar la cabeza, y te mira a ti.'];
