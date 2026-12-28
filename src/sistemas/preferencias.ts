import { AFICIONES, aficionPorId } from '../datos/aficiones';
import { edadDe, persona } from '../motor/consultas';
import type { Mundo } from '../motor/tipos';
import { HABILIDADES, RASGOS } from '../datos/caracter';
import { OBJETIVOS, VALORES, type Valor } from '../datos/familia';
import { caracterDe, compatibilidad, tieneRasgo, facilidadPara } from './caracter';
import { hijosDe } from './parentesco';
import { limitar } from './salud';

/** Gustos, valores y planes de cada persona. Salen de cómo es: no hace falta guardarlos y nunca se contradicen. */
const resto = (huella: number, n: number, de: number) => (((huella ^ (n * 0x9e3779b1)) >>> 7) * (n + 3)) % de;

export function interesesDe(mundo: Mundo, id: string): string[] {
  if (id === mundo.protagonistaId) {
    const { anios } = mundo.datos.ocio, propias = Object.keys(anios).filter((x) => AFICIONES.some((a) => a.id === x)).sort((a, b) => anios[b]! - anios[a]!);
    if (propias.length >= 2) return propias.slice(0, 4);
  }
  const c = caracterDe(mundo, id), gusta = new Set<string>(c.rasgos.flatMap((r) => RASGOS[r]!.gusta ?? []));
  return AFICIONES.map((a, i) => ({ id: a.id, peso: facilidadPara(c, a.don) + (gusta.has(a.grupo) ? 22 : 0) + resto(c.huella, i, 45) })).sort((a, b) => b.peso - a.peso).slice(0, 3).map((x) => x.id);
}
export const enComun = (mundo: Mundo, a: string, b: string) => { const suyos = interesesDe(mundo, b); return interesesDe(mundo, a).filter((x) => suyos.includes(x)); };
export const nombreInteres = (id: string) => aficionPorId(id).nombre.toLowerCase();

/** Lo que pone por delante de todo. */
export function valorDe(mundo: Mundo, id: string): Valor {
  const { huella } = caracterDe(mundo, id);
  return (Object.keys(VALORES) as Valor[]).map((v, i) => ({ v, peso: resto(huella, i + 40, 30) + VALORES[v].rasgos.filter((r) => tieneRasgo(mundo, id, r)).length * 18 })).sort((a, b) => b.peso - a.peso)[0]!.v;
}
/** Cuántos hijos le gustaría tener, de 0 a 4. */
export function hijosQueQuiere(mundo: Mundo, id: string): number {
  const v = valorDe(mundo, id), n = resto(caracterDe(mundo, id).huella, 71, 100);
  return Math.max(0, (n < 14 ? 0 : n < 34 ? 1 : n < 78 ? 2 : 3) + (v === 'familia' ? 1 : 0) - (v === 'libertad' && n % 2 ? 1 : 0));
}
export const quiereMasHijos = (mundo: Mundo, id: string) => hijosDe(mundo, id).filter((h) => !h.fallecimiento).length < hijosQueQuiere(mundo, id);

/** A qué aspira, según lo que se le da bien. */
export function objetivoDe(mundo: Mundo, id: string): string | null {
  const edad = edadDe(mundo, persona(mundo, id)), c = caracterDe(mundo, id);
  if (edad < 6 || edad > 65) return null;
  const don = HABILIDADES.toSorted((a, b) => facilidadPara(c, b) - facilidadPara(c, a))[0]!;
  return edad < 26 ? OBJETIVOS[don] : VALORES[valorDe(mundo, id)].quiere;
}
/** Lo bien que encajáis de verdad: forma de ser, gustos y lo que cada uno le pide a la vida. */
export function encaje(mundo: Mundo, a: string, b: string): number {
  const va = valorDe(mundo, a), vb = valorDe(mundo, b);
  return limitar(compatibilidad(mundo, a, b) + enComun(mundo, a, b).length * 5 + (va === vb ? 6 : VALORES[va].choca === vb || VALORES[vb].choca === va ? -7 : 0), -40, 40);
}
