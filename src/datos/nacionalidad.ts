import { PAISES } from './paises';

/** Cómo se consigue la nacionalidad de un país, además de naciendo en él. */
export const NACIONALIDAD = {
  /** Años de casados: viviendo allí y viviendo fuera. */
  casados: { alli: 1, fuera: 3 },
  /** La prueba de conocer el país: preguntas y aciertos que hacen falta. */
  preguntas: 3,
  aprueba: 2,
} as const;

/** Países que la dan a quien hace allí una gran inversión, con su importe en precios de España. */
const POR_INVERTIR: Record<string, number> = { tr: 360_000, mt: 700_000, vu: 125_000, ag: 220_000, dm: 190_000, gd: 225_000, kn: 235_000, lc: 230_000, eg: 240_000, jo: 700_000, st: 90_000, nr: 125_000, sv: 900_000 };
export const inversionPara = (paisId: string): number | null => POR_INVERTIR[paisId] ?? null;

/** Países que no dejan tener otra a la vez. */
const SOLO_UNA = new Set(['cn', 'jp', 'in', 'id', 'my', 'sg', 'th', 'np', 'mm', 'kz', 'uz', 'sa', 'kw', 'qa', 'ae', 'om', 'bh', 'ir', 'at', 'nl', 'et', 'tz', 'cu', 'bw', 'sz', 'ls', 'la', 'kp', 'mc', 'sm', 'va', 'bn', 'bt']);
/** España la deja compartir con los países de su entorno histórico. */
const CON_ESPANA = new Set(['pt', 'ad', 'ph', 'gq', 'fr', 'br']);
export function obligaARenunciar(paisId: string, otras: string[]): boolean {
  if (paisId !== 'es') return SOLO_UNA.has(paisId);
  return otras.some((id) => !CON_ESPANA.has(id) && PAISES.find((p) => p.id === id)?.idioma !== 'español');
}
/** Países donde también vale un abuelo de allí. */
const DE_ABUELO = new Set(['es', 'it', 'ie', 'pt', 'gr', 'pl', 'hu', 'ro', 'bg', 'hr', 'lt', 'lv', 'sk', 'cz', 'lu', 'rs', 'me', 'mk', 'am', 'ge', 'il', 'lb', 'mx', 'cl', 'co', 'pe', 'uy', 'bo', 'ec', 'cr', 'gb', 'gh', 'cv', 'ph']);
export const valeUnAbuelo = (paisId: string) => DE_ABUELO.has(paisId);
