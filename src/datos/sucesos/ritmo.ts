import type { Momento } from './fichas';

/** Con qué frecuencia ocurren las cosas. Todo se puede ajustar aquí. */
export const RITMO = {
  /** Probabilidades de cada año al envejecer. */
  cotidiano: 0.75,
  importante: 0.6,
  /**
   * Cada vida tiene su propia baraja: esta parte de los acontecimientos no le tocará nunca, y los demás no empiezan a ser
   * posibles a la edad mínima de la ficha, sino en algún momento de esta parte de su margen.
   */
  noTocan: 0.4,
  retraso: 0.6,
  /** Con menos posibles que estos, a esa edad pasan menos cosas en vez de repetirse siempre las mismas. */
  suficientes: 7,
  /** Uno o dos en toda una vida. */
  extraordinario: 0.018,
  /** Probabilidad de un imprevisto mientras haces algo. */
  momentos: {
    viaje: 0.4, vacaciones: 0.35, restaurante: 0.2, deporte: 0.13, fiesta: 0.38, trabajo: 0.45, entrevista: 0.12, cultura: 0.14, arte: 0.13,
    estudio: 0.12, naturaleza: 0.13, casa: 0.08, solidario: 0.25, juego: 0.1, descanso: 0.12, mascota: 0.14, compras: 0.1, redes: 0.05,
  } satisfies Record<Momento, number>,
  /** Cada imprevisto del año hace menos probable el siguiente. */
  otroMas: 0.5,
  /** La gente sociable y quien va con alguien se cruza con más cosas. */
  sociable: 1.25,
  acompanado: 1.15,
  /** Cuánto inclina la suerte la balanza entre un resultado bueno y uno malo. */
  suerte: 0.45,
};
