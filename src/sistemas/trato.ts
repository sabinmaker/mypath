import { limitar } from './salud';

/** Lo que hay entre una persona y tú, además de lo bien que os lleváis. Todo va de 0 a 100. */
export interface Trato {
  confianza: number;
  /** Lo que os contáis de verdad. */
  intimidad: number;
  respeto: number;
  /** Lo que queda sin perdonar. */
  roce: number;
  /** Con qué frecuencia os buscáis: planes de los últimos años. */
  contacto: number;
}
const redondear = (n: number) => Math.round(limitar(n) * 10) / 10;

export const tratoInicial = (cercania: number): Trato => ({ confianza: redondear(cercania * 0.85 + 6), intimidad: redondear(cercania * 0.7), respeto: 50, roce: 0, contacto: 0 });

export function tocar(t: Trato, cambios: Partial<Trato>) {
  for (const k of Object.keys(cambios) as (keyof Trato)[]) t[k] = redondear(t[k] + cambios[k]!);
}
/** Cada buen o mal rato deja también algo en lo demás. */
export function notar(t: Trato, puntos: number) {
  tocar(t, puntos > 0 ? { confianza: puntos * 0.3, intimidad: puntos * 0.25, roce: -puntos * 0.35 } : { confianza: puntos * 0.5, roce: -puntos * 0.8, ...(puntos <= -10 && { respeto: puntos * 0.2 }) });
}
/** El paso de un año: los enfados se olvidan, unos antes que otros, y lo demás se va acomodando. */
export function pasarAnioTrato(t: Trato, cercania: number, planes: number, olvida: number, fama: number) {
  t.roce = redondear(t.roce * olvida);
  t.confianza = redondear(t.confianza + (cercania - t.confianza) * 0.06);
  t.intimidad = redondear(t.intimidad + (cercania * 0.85 - t.intimidad) * 0.08);
  t.respeto = redondear(t.respeto + (50 + (fama - 50) * 0.3 - t.respeto) * 0.05);
  t.contacto = redondear(t.contacto * 0.5 + planes * 0.5);
}
/** Cuánto facilita o dificulta las cosas, en tanto por uno. */
export const viento = (t: Trato) => (t.confianza - 45) / 350 + (t.respeto - 50) / 450 - t.roce / 220;
