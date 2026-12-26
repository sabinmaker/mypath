import type { GrupoAficion } from './aficiones';

/** Hacia dónde empuja tu forma de ser cada cosa que haces: [rasgo, cuánto]. */
export type Empujon = [rasgo: string, puntos: number];

/** Con 5 puntos acumulados, un rasgo nuevo se queda. Cada año se olvida una parte y entre dos cambios pasan años. */
export const MADURAR = { umbral: 5, espera: 7, olvida: 0.86, desde: 8, otros: 0.012 };

export const POR_ACCION: Record<string, Empujon[]> = {
  jugar: [['alegre', 0.3]], hablar: [['sociable', 0.25]], ayudar: [['generoso', 0.6]], regalo: [['generoso', 0.5]], consejo: [['prudente', 0.4]],
  secreto: [['leal', 0.4]], perdon: [['paciente', 0.5]], discutir: [['impulsivo', 0.8]], cuidar: [['generoso', 0.6], ['leal', 0.6]],
  amistad: [['extrovertido', 0.4]], salir: [['valiente', 0.5]], alejarse: [['desconfiado', 0.8]], finamistad: [['desconfiado', 0.4]], mejoramigo: [['leal', 0.5]],
};
export const POR_PLAN: Record<string, Empujon[]> = {
  voluntariado: [['generoso', 0.9]], casino: [['impulsivo', 0.8]], fiesta: [['extrovertido', 0.5]], bar: [['sociable', 0.3]], encasa: [['sociable', 0.6]], cumple: [['alegre', 0.3]], reunion: [['generoso', 0.3]], festival: [['extrovertido', 0.6]], teatro: [['curioso', 0.3]], opera: [['curioso', 0.3]], museo: [['curioso', 0.3]],
  parque: [['tranquilo', 0.3]], spa: [['tranquilo', 0.3]], juegos: [['sociable', 0.2]], atracciones: [['valiente', 0.2]],
};
export const POR_AFICION: Record<GrupoAficion, Empujon[]> = {
  Cuerpo: [['competitivo', 0.9]], Arte: [['creativo', 0.9]], Mente: [['curioso', 0.9]], Casa: [['paciente', 0.9]], 'Aire libre': [['tranquilo', 0.9]],
};
