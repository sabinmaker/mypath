/** Propuestas para empezar una vida: el lugar al azar y una persona completa que luego se puede retocar. */
import { ATRIBUTOS, chocan, HABILIDADES, MAX_RASGOS, RASGOS } from '../datos/caracter';
import type { IdOrigen } from '../datos/cuna';
import { pesosOrigen } from '../datos/cuna';
import { FAMILIAS, type TipoFamilia } from '../datos/familia';
import { nombresDe } from '../datos/lugares/culturas';
import { PAISES, paisPorId } from '../datos/paises';
import type { Azar } from '../motor/azar';
import type { OpcionesVida, Sexo } from '../motor/tipos';
import { sortearRasgos } from './caracter';
import { sortearApellidos, sortearNombre } from './nombres';

/** Un país y una ciudad cualesquiera. Los países con más gente salen más, sin que los pequeños dejen de salir. */
export function lugarAlAzar(azar: Azar): { paisId: string; ciudadId: string } {
  const paisId = azar.elegirPorPeso(PAISES.map((p) => ({ id: p.id, peso: 20 + Math.sqrt(p.ciudades.reduce((n, c) => n + c.poblacion, 0)) }))).id;
  return { paisId, ciudadId: ciudadAlAzar(azar, paisId) };
}
export const ciudadAlAzar = (azar: Azar, paisId: string) => azar.elegirPorPeso(paisPorId(paisId).ciudades.map((c) => ({ id: c.id, peso: c.poblacion }))).id;

export function nombreAlAzar(azar: Azar, cultura: string, sexo: Sexo, anio: number): Required<Pick<OpcionesVida, 'nombre' | 'apellido1' | 'apellido2'>> {
  const [apellido1, apellido2 = ''] = [sortearApellidos(azar, cultura, sexo), sortearApellidos(azar, cultura, sexo)].map((x) => x.split(' ')[0]!.replace(/\u00a0/g, ' '));
  return { nombre: sortearNombre(azar, nombresDe(cultura, sexo, anio)), apellido1: apellido1!, apellido2 };
}

export const MAX_TALENTOS = 3;
/** Con lo que se nace en algo que se elige como talento. */
export const TALENTO_ELEGIDO = 88;
/** Familia, forma de ser y talentos para rellenar el formulario. */
export function perfilAlAzar(azar: Azar, paisId: string) {
  const pesos = pesosOrigen(paisPorId(paisId)), familias = Object.keys(FAMILIAS) as TipoFamilia[];
  return {
    familia: azar.elegirPorPeso(familias.map((id) => ({ id, peso: FAMILIAS[id].peso }))).id,
    origen: azar.elegirPorPeso((Object.keys(pesos) as IdOrigen[]).map((id) => ({ id, peso: pesos[id] }))).id,
    hermanos: azar.elegirPorPeso([[45, 0], [36, 1], [14, 2], [5, 3]].map(([peso, n]) => ({ peso: peso!, n: n! }))).n,
    rasgos: sortearRasgos(azar, []).slice(0, MAX_RASGOS),
    atributos: Object.fromEntries(ATRIBUTOS.map((a) => [a, Math.round(Math.min(95, Math.max(10, 52 + azar.normal(16))) / 5) * 5])) as NonNullable<OpcionesVida['atributos']>,
    talentos: (azar.ocurre(0.6) ? { [azar.elegir([...HABILIDADES])]: TALENTO_ELEGIDO } : {}) as NonNullable<OpcionesVida['talentos']>,
  };
}
/** Por qué no se puede sumar un rasgo a los que ya hay. */
export function motivoNoRasgo(rasgos: string[], id: string): string | null {
  const choque = rasgos.find((x) => chocan(x, id));
  return choque ? `No encaja con ${RASGOS[choque]!.hombre.toLowerCase()}` : rasgos.length >= MAX_RASGOS ? `Ya tienes ${MAX_RASGOS} rasgos` : null;
}
