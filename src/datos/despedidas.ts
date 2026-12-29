/** Cómo se despide a alguien, qué se puede decir y por qué se discute después. Los precios son de España. */
export type Ceremonia = 'intima' | 'sencilla' | 'grande' | 'cenizas';
export const CEREMONIAS: Record<Ceremonia, { nombre: string; detalle: string; coste: number; /** Lo que une a los que quedan. */ une: number; textos: string[] }> = {
  intima: { nombre: 'Algo íntimo, solo los de casa', detalle: 'Un entierro sin ceremonia', coste: 900, une: 1, textos: ['Erais pocos y nadie ha mirado el reloj. Habéis despedido a {persona} en voz baja, como quien no quiere despertar a nadie.', 'Solo los de casa. Al salir, alguien ha hecho sopa y os habéis quedado a cenar.'] },
  sencilla: { nombre: 'Un entierro como los de siempre', detalle: 'Con quien quiera venir', coste: 2600, une: 2, textos: ['Ha venido más gente de la que esperabas. Un vecino al que no conocías ha llorado más que nadie.', 'Os habéis abrazado con medio mundo a la salida. {persona} habría dicho que vaya lío por su culpa.'] },
  grande: { nombre: 'Una gran despedida', detalle: 'Música, flores y todo el mundo', coste: 6500, une: 3, textos: ['Ha sonado su canción y se han levantado todos. No se ha oído ni una tos.', 'Había tantas flores que habéis tenido que repartirlas. Todo el mundo tenía una historia con {persona}.'] },
  cenizas: { nombre: 'Incinerar y esparcir las cenizas', detalle: 'En un sitio que le gustaba', coste: 1900, une: 2, textos: ['Habéis ido {sitio} con el viento en contra. Habéis esperado a que cambiara y, entonces sí, le habéis dicho adiós.', 'Habéis ido {sitio} al amanecer. Nadie sabía qué decir y ha dado igual.'] },
};
/** Países donde la costumbre es siempre el entierro. */
export const SIN_CENIZAS = new Set('af ye ir sa kw qa ae om bh iq jo sy ly eg so mr dz ma tn pk bd sd dj km mv bn ps lb tr az uz tm tj ne ml sn gm gn'.split(' '));
export const SITIOS_CENIZAS: [al: string, en: string][] = [['al monte', 'en el monte'], ['a su playa', 'en su playa'], ['al río', 'junto al río'], ['al mirador', 'en el mirador'], ['al campo', 'en el campo']];

export type Palabras = 'corazon' | 'risa' | 'breve' | 'callar';
export const PALABRAS: Record<Palabras, { nombre: string; detalle?: string; atributo?: 'carisma' | 'creatividad'; dificultad: number; bien: string[]; mal: string[] }> = {
  corazon: { nombre: 'Hablar desde el corazón', atributo: 'carisma', dificultad: 46, bien: ['Has hablado sin papel. Cuando has dicho su nombre por última vez, nadie miraba al suelo.', 'Has contado lo que te enseñó {persona} sin saber que te estaba enseñando nada.'], mal: ['No has podido pasar de la segunda frase. Alguien se ha levantado, te ha cogido del brazo y habéis terminado de leer a medias.'] },
  risa: { nombre: 'Contar una anécdota divertida', atributo: 'creatividad', dificultad: 50, bien: ['Has contado lo del viaje con el coche averiado. Se han reído todos y, después, han llorado mejor.', 'Has imitado cómo contestaba {persona} al teléfono. Era exactamente así.'], mal: ['La anécdota sonaba mejor en tu cabeza. Ha habido un silencio largo y una tía que se abanicaba.'] },
  breve: { nombre: 'Leer unas líneas y ya', dificultad: 0, bien: ['Has leído cuatro líneas. Eran las justas.', 'Has leído el papel que llevabas doblado en el bolsillo. Lo has vuelto a doblar igual.'], mal: [] },
  callar: { nombre: 'No decir nada', dificultad: 0, bien: ['No has dicho nada. Te has quedado un rato más cuando ya se habían ido todos.'], mal: [] },
};

export type Visita = 'flores' | 'hablar' | 'recuerdo';
export const VISITAS: Record<Visita, { nombre: string; textos: string[] }> = {
  flores: { nombre: 'Llevar flores', textos: ['Le has llevado flores a {persona}. Has quitado las secas y has colocado las nuevas tres veces, hasta que han quedado bien.', 'Has ido a ver a {persona} con unas flores. Alguien había estado antes: ya había otras.'] },
  hablar: { nombre: 'Contarle cómo te va', textos: ['Le has contado a {persona} cómo va todo. En voz alta, y sin que te importara quién pasaba.', 'Has estado un rato largo con {persona}. Has salido con una decisión tomada.'] },
  recuerdo: { nombre: 'Quedarte un rato en silencio', textos: ['Te has sentado allí sin más. Un pájaro ha dado un concierto entero.', 'Has estado un rato en silencio, pensando en {persona}. Al volver a casa has buscado sus fotos.'] },
};

/** Lo que mueve una herencia mal llevada. */
export const DISPUTA = {
  /** Probabilidad de partida, lo que suma cada punto de roce y lo que resta la confianza. */
  base: 0.12, roce: 0.007, confianza: 0.0016,
  /** Lo que suma que el testamento te mejore a ti. */
  favorito: 0.35,
  /** Por debajo de esto (en euros de España) nadie discute. */
  minimo: 4000,
  ceder: 0.2, abogados: 1400, gana: 0.18, pierde: 0.12,
};
export const MOTIVOS_DISPUTA = ['Dice que fue quien estuvo pendiente los últimos años y que le toca más.', 'Dice que le prometieron una parte mayor, aunque nadie lo oyó.', 'Dice que a ti ya te ayudaron en su día y que hay que descontarlo.', 'Dice que faltan cosas en la casa y que sabe quién las tiene.'];
