import { RASGOS } from '../datos/caracter';
import { edadDe } from '../motor/consultas';
import type { Mundo, Persona, Sexo } from '../motor/tipos';
import { familiaDe, type Familiar } from '../sistemas/allegados';
import { ocupacionDe } from '../sistemas/ocupaciones';

export const mayuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const nombreRasgo = (rasgo: string, sexo: Sexo) => RASGOS[rasgo]![sexo];

export function textoEdad(mundo: Mundo, p: Persona): string {
  const edad = edadDe(mundo, p);
  if (p.fallecimiento) return `Falleció a los ${edad} ${edad === 1 ? 'año' : 'años'}`;
  return edad === 0 ? `Recién nacid${p.sexo === 'hombre' ? 'o' : 'a'}` : edad === 1 ? '1 año' : `${edad} años`;
}

export function enAnios(edad: number): string {
  return edad === 0 ? 'Recién nacido' : edad === 1 ? '1 año' : `${edad} años`;
}

export const enLista = (nombres: string[]) => nombres.join(', ').replace(/, ([^,]*)$/, (_, x: string) => (/^h?i(?!e)/i.test(x) ? ` e ${x}` : ` y ${x}`));
const cuantos = (hijos: Familiar[]) => (hijos.length === 1 ? (hijos[0]!.sexo === 'hombre' ? '1 hijo' : '1 hija') : `${hijos.length} ${hijos.every((h) => h.sexo === 'mujer') ? 'hijas' : 'hijos'}`);

/** «Casada con Mario Ruiz, juntos desde 2050», «2 hijos: Ana y Pol». */
export function frasesFamilia(mundo: Mundo, p: Persona): string[] {
  const { pareja, hijos } = familiaDe(mundo, p.id), frases: string[] = [];
  if (pareja) {
    const verbo = { noviazgo: 'Sale', convivencia: 'Vive', matrimonio: p.sexo === 'hombre' ? 'Casado' : 'Casada' }[pareja.tipo];
    frases.push(`${verbo} ${pareja.id === mundo.protagonistaId ? 'contigo' : `con ${pareja.completo}`}, juntos desde ${pareja.desde}`);
  } else if (!p.fallecimiento && edadDe(mundo, p) >= 18) frases.push('Sin pareja');
  if (hijos.length) frases.push(`${cuantos(hijos).replace(' ', '\u00a0')}: ${enLista(hijos.map((h) => h.nombre))}`);
  else if (!p.fallecimiento && edadDe(mundo, p) >= 25) frases.push('No tiene hijos');
  return frases;
}
/** En una línea: «Enfermera. Casada, 2 hijos». */
export function enBreve(mundo: Mundo, p: Persona): string {
  const { pareja, hijos } = familiaDe(mundo, p.id), adulta = edadDe(mundo, p) >= 18;
  const estado = !adulta || p.fallecimiento ? null : pareja ? (pareja.tipo === 'matrimonio' ? `Casad${p.sexo === 'hombre' ? 'o' : 'a'}` : 'Con pareja') : 'Sin pareja';
  return [ocupacionDe(mundo, p.id), [estado, hijos.length ? cuantos(hijos) : null].filter(Boolean).join(', ')].filter(Boolean).join('. ');
}
