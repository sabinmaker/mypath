import { apellidoSegunSexo, culturaPorId, DOS_APELLIDOS } from '../datos/lugares/culturas';
import type { Raices } from '../datos/lugares/raices';
import { culturasDe, mezclaDe } from '../datos/lugares/poblacion';
import { NOMBRES_EMPRESA } from '../datos/oficios';
import type { Pais } from '../datos/paises';
import type { Azar } from '../motor/azar';
import type { Persona, Sexo } from '../motor/tipos';

/** De dónde vienen el nombre y los apellidos. Quien no lo lleva anotado es de cultura española. */
export const culturaDe = (p: Pick<Persona, 'cultura'>) => p.cultura ?? 'espanola';
export const sortearCultura = (azar: Azar, paisId: string, ciudadId?: string): string => azar.elegirPorPeso(Object.entries(culturasDe(paisId, ciudadId)).map(([id, peso]) => ({ id, peso: peso! }))).id;
/** La que mejor cuadra en un lugar con unas raíces elegidas a mano; si ninguna cuadra, la más común. */
export function culturaPara(raices: Raices, paisId: string, ciudadId?: string): string {
  let mejor = culturaPrincipal(paisId, ciudadId), puntos = 0;
  for (const [cultura, peso] of Object.entries(culturasDe(paisId, ciudadId))) {
    const mezclas = mezclaDe(cultura, paisId, ciudadId), total = mezclas.reduce((n, m) => n + m.peso, 0);
    // Cuánto se parecen, por lo frecuente que es esa familia allí.
    const x = mezclas.reduce((n, m) => n + (m.peso / total) * (Object.entries(raices).reduce((s, [id, a]) => s + Math.min(a, m.raices[id as keyof Raices] ?? 0), 0) / 100) ** 2, 0) * peso!;
    if (x > puntos) [mejor, puntos] = [cultura, x];
  }
  return mejor;
}
/** La más común en un lugar. */
export const culturaPrincipal = (paisId: string, ciudadId?: string): string => Object.entries(culturasDe(paisId, ciudadId)).sort((a, b) => b[1]! - a[1]!)[0]![0];

/** Las empresas y los centros se llaman como la gente del lugar: «Supermercados Aurora», «Supermercados Dubois». */
export function nombreLocal(azar: Azar, pais: Pais): string {
  if (pais.idioma === 'español') return azar.elegir(NOMBRES_EMPRESA);
  const [principal] = Object.entries(pais.culturas).sort((a, b) => b[1]! - a[1]!)[0]!;
  return azar.elegir(culturaPorId(principal).apellidos);
}

/** Las listas empiezan por lo más corriente, que sale más a menudo sin tapar al resto. */
const CORRIENTES = 24;
const MAS_CORRIENTE = 2;
export const sortearNombre = (azar: Azar, entre: string[], todos: string[] = entre): string => {
  if (todos === entre) {
    // El mismo reparto, sin montar una lista por cada nombre: se sortean miles al año.
    const n = Math.min(CORRIENTES, entre.length), x = azar.decimal() * (entre.length + n * (MAS_CORRIENTE - 1));
    return entre[Math.min(entre.length - 1, Math.floor(x < n * MAS_CORRIENTE ? x / MAS_CORRIENTE : x - n * (MAS_CORRIENTE - 1)))]!;
  }
  const corrientes = new Set(todos.slice(0, CORRIENTES));
  return azar.elegirPorPeso(entre.map((nombre) => ({ nombre, peso: corrientes.has(nombre) ? MAS_CORRIENTE : 1 }))).nombre;
};

export function sortearApellidos(azar: Azar, cultura: string, sexo: Sexo): string {
  const uno = () => sortearNombre(azar, culturaPorId(cultura).apellidos);
  return DOS_APELLIDOS.has(cultura) ? `${uno()} ${uno()}` : apellidoSegunSexo(uno(), cultura, sexo);
}

/** La forma con la que se hereda: la del padre, sin terminación femenina. */
const base = (apellido: string, cultura: string) => culturaPorId(cultura).apellidos.find((x) => x === apellido || apellidoSegunSexo(x, cultura, 'mujer') === apellido) ?? apellido;

/** Los de quien solo tiene un progenitor conocido: los mismos que él o ella. */
export const apellidosDeUno = (p: Persona, sexo: Sexo): string => (DOS_APELLIDOS.has(culturaDe(p)) ? p.apellidos : apellidoSegunSexo(base(p.apellidos, culturaDe(p)), culturaDe(p), sexo));
/** Los que pudieron llevar los padres de alguien ya adulto: el primero de él y el de ella. */
export function apellidosDePadres(azar: Azar, p: Persona): { padre: string; madre: string } {
  const cultura = culturaDe(p), [uno, dos] = p.apellidos.split(' ');
  if (DOS_APELLIDOS.has(cultura)) return { padre: `${uno} ${sortearApellidos(azar, cultura, 'hombre').split(' ')[0]}`, madre: `${dos ?? uno} ${sortearApellidos(azar, cultura, 'mujer').split(' ')[0]}` };
  return { padre: base(p.apellidos, cultura), madre: sortearApellidos(azar, cultura, 'mujer') };
}

/** El mismo apellido, aunque uno esté en masculino y otro en femenino: «Karimov» y «Karimova». */
const mismo = (x: string, y: string, culturas: string[]) => x === y || culturas.some((c) => apellidoSegunSexo(x, c, 'mujer') === apellidoSegunSexo(y, c, 'mujer'));
/**
 * Los que llevan los dos progenitores, si al casarse se quedaron con los mismos: así un hijo de «Karimov Smith» y «Karimova Smith»
 * es Karimov Smith y no Karimov Karimov. `null` si cada uno lleva los suyos.
 */
export function apellidosComunes(a: Persona, b: Persona, sexo: Sexo): string[] | null {
  const culturas = [culturaDe(a), culturaDe(b)], x = a.apellidos.split(' '), y = b.apellidos.split(' ');
  // Donde se llevan dos, compartir solo el primero es casualidad: García López y García Ruiz tienen hijos García García.
  const iguales = x.length === y.length || !culturas.some((c) => DOS_APELLIDOS.has(c));
  if (!iguales || !x.slice(0, y.length).every((uno, i) => mismo(uno, y[i]!, culturas))) return null;
  // Tal como los lleva quien es de su mismo sexo; si no hay nadie, se pasan a su forma.
  const largo = x.length >= y.length ? x : y, igual = [a, b].find((p) => p.sexo === sexo && p.apellidos.split(' ').length === largo.length);
  if (igual) return igual.apellidos.split(' ');
  return largo.map((uno) => { const c = culturas.find((k) => culturaPorId(k).apellidos.includes(base(uno, k))); return c ? apellidoSegunSexo(base(uno, c), c, sexo) : uno; });
}

/** Los de un hijo: dos donde es costumbre (el primero de cada uno) y uno en el resto. */
export function apellidosDe(a: Persona, b: Persona, sexo: Sexo): { apellidos: string; cultura?: string } {
  const [primero, segundo] = b.sexo === 'hombre' && a.sexo === 'mujer' ? [b, a] : [a, b];
  const comunes = apellidosComunes(a, b, sexo);
  if (comunes) return { apellidos: comunes.join(' '), ...(primero.cultura && { cultura: primero.cultura }) };
  const cultura = culturaDe(primero), suyo = (p: Persona) => base(p.apellidos.split(' ')[0]!, culturaDe(p));
  return {
    apellidos: DOS_APELLIDOS.has(cultura) ? `${suyo(primero)} ${suyo(segundo)}` : apellidoSegunSexo(suyo(primero), cultura, sexo),
    ...(primero.cultura && { cultura }),
  };
}
