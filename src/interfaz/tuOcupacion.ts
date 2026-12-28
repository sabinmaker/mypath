import { protagonista } from '../motor/consultas';
import type { Mundo } from '../motor/tipos';
import { nombreProfesion, tuProfesion } from '../sistemas/autonomo';
import { tuCargo } from '../sistemas/politica';
import { tituloReal } from '../sistemas/corona';
import { describirCurso } from '../sistemas/estudios';
import { edadTrabajar } from '../sistemas/lugar';
import { nombrePuesto } from '../sistemas/ocupaciones';
import { mayuscula } from './textos';
import { nombreVocacion, vocaciones } from '../sistemas/vocacion';

/** A qué te dedicas ahora, en pocas palabras. */
export function tuOcupacion(mundo: Mundo): string | null {
  const { estudios: { curso }, trabajo: { empleo, jubilacion, historial } } = mundo.datos;
  const yo = protagonista(mundo), a = yo.sexo === 'hombre' ? 'o' : 'a';
  const { justicia: { condena }, servicio: { actual: filas }, apuros: { fuera } } = mundo.datos;
  if (condena?.centro === 'prision') return `En prisión hasta ${condena.hasta}`;
  const partes = [...(condena ? [`En un centro de menores hasta ${condena.hasta}`] : []), ...(filas ? [`En el servicio ${filas.civil ? 'civil' : 'militar'}${filas.indefinido ? '' : ` hasta ${filas.hasta}`}`] : []), ...(empleo ? [`${nombrePuesto(empleo.oficio, empleo.puesto, yo)} en ${empleo.empresa}`] : []), ...(curso ? [mayuscula(describirCurso(mundo, curso))] : [])];
  const { tuyas } = mundo.datos.empresas;
  if (tuyas.length) partes.push(`Dueñ${a} de ${tuyas.length > 2 ? `${tuyas.length} empresas` : tuyas.map((e) => e.nombre).join(' y ')}`);
  const real = tituloReal(mundo);
  if (real) partes.unshift(real);
  const porCuenta = tuProfesion(mundo), cargo = tuCargo(mundo);
  if (porCuenta) partes.push(nombreProfesion(mundo, porCuenta.ficha));
  for (const a of vocaciones(mundo)) if (empleo?.oficio !== a) partes.push(nombreVocacion(mundo, a));
  if (cargo?.puesto === 0) partes.push(nombrePuesto('politico', 0, yo));
  if (partes.length) return partes.join('. ');
  if (fuera && mundo.anio - yo.nacimiento.anio < 18) return 'Ayudas en casa. Has dejado la escuela';
  if (jubilacion) return `Jubilad${a}`;
  return mundo.anio - yo.nacimiento.anio < edadTrabajar(mundo) ? null : historial.length ? 'Sin trabajo' : 'Sin estudios ni trabajo por ahora';
}
