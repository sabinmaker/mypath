/** Qué centros tienen equipos deportivos y de qué deportes. Depende mucho del país: en unos es lo normal y en otros, casi solo cosa de los privados. */
import type { DeporteId } from './deportes';

export type EtapaDeporte = 'primaria' | 'secundaria' | 'universidad' | 'profesional';
export type TipoDeporte = 'publico' | 'concertado' | 'privado';
interface Costumbre {
  /** De cada cien centros, cuántos tienen equipos. */
  hay: Record<EtapaDeporte, [publico: number, concertado: number, privado: number]>;
  /** Cuántos deportes, como poco y como mucho, en un centro que los tiene. */
  cuantos: [number, number];
  /** Lo que exigen para entrar, sobre lo corriente. */
  nivel: number;
}
export const COSTUMBRES = {
  /** Estados Unidos y Canadá: el deporte escolar llena gradas. */
  central: { hay: { primaria: [35, 45, 75], secundaria: [93, 95, 98], universidad: [94, 95, 92], profesional: [30, 30, 25] }, cuantos: [5, 9], nivel: 6 },
  /** Reino Unido, Irlanda, Australia, Nueva Zelanda, Sudáfrica, Japón, Corea... */
  comun: { hay: { primaria: [40, 50, 80], secundaria: [72, 78, 95], universidad: [85, 85, 85], profesional: [20, 20, 20] }, cuantos: [4, 7], nivel: 3 },
  /** Buena parte de América y de Asia. */
  medio: { hay: { primaria: [15, 25, 60], secundaria: [32, 42, 75], universidad: [50, 50, 65], profesional: [8, 8, 12] }, cuantos: [3, 6], nivel: 0 },
  /** España y casi toda Europa: se compite en clubes, no en el colegio. */
  raro: { hay: { primaria: [4, 18, 55], secundaria: [6, 22, 65], universidad: [30, 30, 60], profesional: [2, 3, 6] }, cuantos: [2, 5], nivel: 0 },
  /** Donde faltan medios, solo quien puede pagarlo. */
  escaso: { hay: { primaria: [4, 8, 35], secundaria: [9, 14, 45], universidad: [20, 20, 40], profesional: [2, 2, 4] }, cuantos: [2, 4], nivel: 0 },
} satisfies Record<string, Costumbre>;
const PAISES: Partial<Record<keyof typeof COSTUMBRES, string>> = { central: 'us ca pr', comun: 'gb ie au nz za jp kr tw ph' };

export function costumbreDe(pais: { id: string; continente: string; sueldos: number }): Costumbre {
  const suya = (Object.keys(PAISES) as (keyof typeof COSTUMBRES)[]).find((k) => PAISES[k]!.split(' ').includes(pais.id));
  return COSTUMBRES[suya ?? (pais.continente === 'Europa' ? 'raro' : pais.sueldos < 0.2 ? 'escaso' : 'medio')];
}

/** Lo habitual que es cada deporte en un centro de estudios. */
const HABITUAL: Record<DeporteId, number> = { futbol: 12, baloncesto: 8, atletismo: 6, voleibol: 6, natacion: 4, tenis: 4, rugby: 1.6, ciclismo: 0.7, golf: 0.7, boxeo: 0.6, beisbol: 0.4, invierno: 0.3, mma: 0.25, automovilismo: 0.12, motociclismo: 0.08 };
/** Los que piden instalaciones caras se ven más en los privados. */
const CAROS: Partial<Record<DeporteId, number>> = { tenis: 2.4, golf: 3.5, natacion: 1.8, invierno: 2, automovilismo: 2, motociclismo: 1.5 };
const DE_AQUI: [paises: string, Partial<Record<DeporteId, number>>][] = [
  ['us pr', { baloncesto: 13, beisbol: 11, atletismo: 9, natacion: 6, golf: 3, voleibol: 7, futbol: 7, invierno: 0.8 }], ['ca', { baloncesto: 11, voleibol: 9, rugby: 5, invierno: 5, beisbol: 3, futbol: 7 }],
  ['gb ie', { rugby: 9, atletismo: 7, natacion: 5 }], ['au nz za', { rugby: 11, natacion: 8, atletismo: 7 }], ['fr ge ro', { rugby: 6 }], ['fj ws to pg', { rugby: 14 }],
  ['jp', { beisbol: 14, futbol: 9, atletismo: 8, voleibol: 9, tenis: 7 }], ['kr tw', { beisbol: 9 }], ['cu do ve ni pa', { beisbol: 13, boxeo: 1.5, futbol: 5 }], ['mx', { beisbol: 4, boxeo: 1.2 }],
  ['no se fi is ch at', { invierno: 6 }], ['ru si it', { invierno: 2.5 }], ['ph lt', { baloncesto: 14 }], ['ke et ug', { atletismo: 14 }], ['ar', { rugby: 6 }], ['br', { voleibol: 9 }], ['nl be', { ciclismo: 3 }],
];
export function habitualEn(paisId: string, tipo: TipoDeporte): Record<DeporteId, number> {
  const r = { ...HABITUAL };
  for (const [p, cambios] of DE_AQUI) if (p.split(' ').includes(paisId)) Object.assign(r, cambios);
  if (tipo === 'privado') for (const [d, n] of Object.entries(CAROS)) r[d as DeporteId] *= n;
  return r;
}

/** Lo que piden para entrar en cada etapa. */
export const ENTRADA: Record<EtapaDeporte, number> = { primaria: 0, secundaria: 4, universidad: 16, profesional: 4 };
/** Nivel que suelen tener los equipos de cada etapa. */
export const NIVEL_ESCOLAR: Record<EtapaDeporte, number> = { primaria: 0, secundaria: 13, universidad: 24, profesional: 14 };
export const TORNEO: Record<EtapaDeporte, string> = { primaria: 'torneo de colegios', secundaria: 'campeonato escolar', universidad: 'campeonato universitario', profesional: 'campeonato entre institutos' };
/** Con este nivel, una universidad con equipos importantes te paga la matrícula. */
export const NIVEL_BECA = 30;
