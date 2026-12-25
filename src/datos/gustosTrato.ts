import type { ClaseAccion } from './acciones';

/** Lo que cada forma de ser agradece o lleva mal, de −1 a 1. Se suma a las manías propias de cada persona. */
export const GUSTOS_TRATO: Record<string, Partial<Record<ClaseAccion, number>>> = {
  sociable: { charla: 0.2, salir: 0.25, juntos: 0.15 },
  timido: { cumplido: -0.3, salir: -0.25, detalle: 0.25 },
  extrovertido: { salir: 0.3, charla: 0.15, cumplido: 0.15 },
  introvertido: { salir: -0.35, charla: -0.1, detalle: 0.2, juntos: 0.1 },
  alegre: { salir: 0.15, juntos: 0.15, roce: 0.2 },
  melancolico: { detalle: 0.3, charla: 0.1, salir: -0.2, roce: -0.3 },
  optimista: { juntos: 0.1, cumplido: 0.1 },
  pesimista: { cumplido: -0.25, salir: -0.1 },
  valiente: { salir: 0.2, roce: 0.15 },
  prudente: { salir: -0.1, charla: 0.1 },
  generoso: { detalle: 0.15, juntos: 0.1 },
  egoista: { detalle: 0.3, cumplido: 0.2, juntos: -0.25, charla: -0.15 },
  tranquilo: { charla: 0.15, juntos: 0.15, salir: -0.15 },
  impulsivo: { salir: 0.25, charla: -0.15, roce: -0.2 },
  paciente: { charla: 0.2, hijos: 0.15 },
  trabajador: { salir: -0.2, juntos: 0.1 },
  perezoso: { salir: -0.25, juntos: -0.05, detalle: 0.15 },
  responsable: { charla: 0.1, roce: -0.1 },
  desordenado: { salir: 0.1, hijos: -0.15 },
  ambicioso: { cumplido: 0.25, juntos: -0.15 },
  competitivo: { juntos: 0.2, cumplido: 0.1 },
  leal: { charla: 0.15, detalle: 0.15 },
  rencoroso: { roce: -0.4, charla: -0.1 },
  desconfiado: { cumplido: -0.4, charla: -0.2, detalle: -0.1 },
  curioso: { salir: 0.2, charla: 0.15 },
  creativo: { detalle: 0.25, juntos: 0.1 },
};
/** Lo que se nota cuando aciertas o te equivocas del todo con alguien. */
export const LE_ENCANTA = ['Con estas cosas aciertas siempre.', 'Es justo lo que le gusta.', 'Le ha gustado más de lo que ha dicho.'];
export const NO_LE_VA = ['Estas cosas no le van nada.', 'No es su estilo, y se le ha notado.', 'Con otra persona habría funcionado.'];
