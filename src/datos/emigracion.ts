/** Con qué frecuencia se mudan los demás y qué se cuenta de ello, junto para poder ajustarlo. */
export const EMIGRAR = {
  /** Que tu familia acepte marcharse cuando se lo pides. */
  marcharse: 0.4,
  /** Cada año, que tu familia se mude contigo mientras eres pequeño. */
  familiar: 0.012,
  /** Probabilidad anual de cada hogar, antes de contar la edad y la situación. */
  fuera: 0.007,
  dentro: 0.008,
  /** Hasta cada edad, cuánto apetece irse. */
  porEdad: [[17, 0.5], [22, 0.8], [34, 1.5], [49, 0.65], [64, 0.22], [75, 0.08]] as [hasta: number, ganas: number][],
  /** Por cada circunstancia. */
  paro: 2.2, hijos: 0.55, casa: 0.55, aventura: 1.35, prudente: 0.75,
  /** Volver a casa, cada año. */
  volver: 0.035, volverJubilado: 0.07,
  /** Lo que pesa que una persona cercana ya viva allí. */
  contigo: 5,
  /** Cercanía para que te lo cuente antes de irse. */
  consulta: 55, consultaFamilia: 38,
  ayuda: 1200,
};
export type MotivoIrse = 'trabajo' | 'estudios' | 'amor' | 'cambio' | 'jubilacion' | 'familia';

/** Completan «Tu hermana Lucía se va a vivir a Berlín, Alemania». */
export const PORQUES: Record<MotivoIrse, string[]> = {
  trabajo: ['Le han ofrecido un trabajo y no quiere dejarlo pasar.', 'Aquí no encontraba lo que buscaba y allí le esperan el lunes.'],
  estudios: ['Quiere terminar allí sus estudios.', 'Le han dado plaza en una universidad de allí.'],
  amor: ['Se van juntos, con más ilusión que plan.', 'Empiezan de cero los dos.'],
  cambio: ['Necesitaba un cambio, y lo ha buscado en un mapa.', 'Llevaba años diciéndolo. Esta vez iba en serio.'],
  jubilacion: ['Dice que ya ha trabajado bastante y que ahora toca vivir despacio.'],
  familia: ['Su familia se muda, y toca hacer amigos otra vez.'],
};
