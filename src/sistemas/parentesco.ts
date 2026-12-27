import { persona } from '../motor/consultas';
import type { Mundo, Persona } from '../motor/tipos';

export type TipoPareja = 'noviazgo' | 'convivencia' | 'matrimonio';
export interface Pareja {
  a: string;
  b: string;
  tipo: TipoPareja;
  desde: number;
  hasta: number | null;
  fin?: 'ruptura' | 'muerte';
}

export const parejaActual = (mundo: Mundo, id: string): Pareja | null =>
  mundo.datos.parejas.find((x) => x.hasta === null && (x.a === id || x.b === id)) ?? null;
export const elOtro = (x: Pareja, id: string) => (x.a === id ? x.b : x.a);

/** De quién hereda: con donante, solo de quien puso lo suyo. */
export const sangreDe = (p: Persona): string[] => (p.adoptado ? [] : p.donante ? [p.donante] : p.progenitores);
export const hijosDe = (mundo: Mundo, id: string): Persona[] =>
  Object.values(mundo.personas).filter((p) => p.progenitores.includes(id));

function ancestros(mundo: Mundo, id: string): Map<string, number> {
  const vistos = new Map([[id, 0]]);
  for (const [x, n] of vistos) {
    if (n < 4) for (const p of mundo.personas[x]?.progenitores ?? []) if (!vistos.has(p)) vistos.set(p, n + 1);
  }
  return vistos;
}

/** Distancia de cada uno al antepasado común más cercano, o null si no son familia. */
export function grado(mundo: Mundo, yo: string, otro: string): [number, number] | null {
  const mios = ancestros(mundo, yo);
  let mejor: [number, number] | null = null;
  for (const [id, n] of ancestros(mundo, otro)) {
    const m = mios.get(id);
    if (m !== undefined && (!mejor || m + n < mejor[0] + mejor[1])) mejor = [m, n];
  }
  return mejor;
}

const NOMBRES: Record<string, [hombre: string, mujer: string]> = {
  '0,1': ['hijo', 'hija'], '0,2': ['nieto', 'nieta'], '0,3': ['bisnieto', 'bisnieta'],
  '1,0': ['padre', 'madre'], '2,0': ['abuelo', 'abuela'], '3,0': ['bisabuelo', 'bisabuela'],
  '1,1': ['hermano', 'hermana'], '2,1': ['tío', 'tía'], '1,2': ['sobrino', 'sobrina'],
  '2,2': ['primo', 'prima'], '1,3': ['sobrino nieto', 'sobrina nieta'], '3,1': ['tío abuelo', 'tía abuela'],
  '2,3': ['sobrino segundo', 'sobrina segunda'],
};
const POLITICOS: Record<string, [string, string]> = {
  '1,0': ['padrastro', 'madrastra'], '1,1': ['cuñado', 'cuñada'], '0,1': ['yerno', 'nuera'], '2,1': ['tío político', 'tía política'],
};
const DE_TU_PAREJA = { suegro: ['suegro', 'suegra'], cunado: ['cuñado', 'cuñada'], hijastro: ['hijastro', 'hijastra'] };

/** Con quién compartió parto, si esa persona sigue en esta historia. */
export const gemeloDe = (mundo: Mundo, id: string): Persona | null => mundo.personas[mundo.personas[id]?.gemelo?.con ?? ''] ?? null;
/** «gemela», «mellizo». */
export const palabraGemelo = (p: Persona): string => `${p.gemelo?.iguales ? 'gemel' : 'melliz'}${p.sexo === 'hombre' ? 'o' : 'a'}`;
/** De los dos, quien nació después: el parto se cuenta una sola vez. */
export const segundoDelParto = (p: Persona): boolean => !!p.gemelo && Number(p.id.slice(1)) > Number(p.gemelo.con.slice(1));

/** Parentesco de sangre o adopción, en minúscula: «hermana». */
export function parentesco(mundo: Mundo, yo: string, otro: string): string | null {
  const g = grado(mundo, yo, otro);
  const p = persona(mundo, otro);
  const nombres = g && NOMBRES[g.join()];
  if (!nombres) return null;
  const nombre = nombres[p.sexo === 'hombre' ? 0 : 1];
  if (g!.join() !== '1,1') return nombre;
  const mios = persona(mundo, yo).progenitores;
  return p.progenitores.filter((x) => mios.includes(x)).length < Math.min(2, mios.length) ? `medio ${nombre}`.replace('medio hermana', 'media hermana') : nombre;
}

/** A tu madre o a tu abuelo no los llamas por su nombre. */
const SIN_NOMBRE = /^(padre|madre|abuel[oa]|bisabuel[oa]|tí[oa])$/;
/** Cómo nombras a alguien al contar algo: «tu abuela», «Lucía». Con `precisa`, si tienes dos abuelas se dice cuál. */
export function comoLlamas(mundo: Mundo, id: string, precisa = false): string {
  const yo = mundo.protagonistaId, p = persona(mundo, id), que = id === yo ? null : parentesco(mundo, yo, id);
  if (!que || !SIN_NOMBRE.test(que)) return p.nombre;
  const otros = precisa && Object.values(mundo.personas).some((x) => x.id !== id && x.id !== yo && !x.fallecimiento && x.sexo === p.sexo && parentesco(mundo, yo, x.id) === que);
  return `tu ${que}${otros ? ` ${p.nombre}` : ''}`;
}

/** Vínculo de pareja, por matrimonio de un familiar o por la familia de tu pareja. */
export function afinidad(mundo: Mundo, yo: string, otro: string): string | null {
  const sexo = persona(mundo, otro).sexo === 'hombre' ? 0 : 1;
  const mias = mundo.datos.parejas.filter((x) => (x.a === yo && x.b === otro) || (x.b === yo && x.a === otro));
  const mia = mias.at(-1);
  if (mia) {
    if (mia.fin === 'ruptura') return mia.tipo === 'matrimonio' ? ['exmarido', 'exesposa'][sexo]! : 'expareja';
    return mia.tipo === 'matrimonio' ? ['marido', 'esposa'][sexo]! : mia.tipo === 'convivencia' ? 'pareja' : ['novio', 'novia'][sexo]!;
  }
  for (const x of mundo.datos.parejas) {
    if (x.fin === 'ruptura' || (x.a !== otro && x.b !== otro)) continue;
    const nombres = POLITICOS[grado(mundo, yo, elOtro(x, otro))?.join() ?? ''];
    if (nombres) return nombres[sexo]!;
  }
  // Quien creció en otra familia sigue siendo de tu sangre, aunque la ley diga otra cosa.
  if (persona(mundo, otro).sangre?.includes(yo)) return ['hijo biológico', 'hija biológica'][sexo]!;
  if (persona(mundo, yo).sangre?.includes(otro)) return ['padre biológico', 'madre biológica'][sexo]!;
  const deSangre = (id: string) => persona(mundo, id).sangre ?? persona(mundo, id).progenitores;
  if ((persona(mundo, otro).sangre || persona(mundo, yo).sangre) && deSangre(otro).some((x) => deSangre(yo).includes(x))) return ['hermano de sangre', 'hermana de sangre'][sexo]!;
  const { progenitores: suyos } = persona(mundo, otro), { progenitores: mios } = persona(mundo, yo);
  let antes: string | null = null;
  for (const x of mundo.datos.parejas) {
    if (x.a === yo || x.b === yo) {
      const con = elOtro(x, yo), padres = mundo.personas[con]?.progenitores ?? [];
      const que = padres.includes(otro) ? 'suegro' : suyos.some((p) => padres.includes(p)) ? 'cunado' : suyos.includes(con) ? 'hijastro' : null;
      if (!que) continue;
      const nombre = DE_TU_PAREJA[que][sexo]!;
      if (x.fin !== 'ruptura') return nombre;
      antes = `ex${nombre}`;
    } else if (x.fin !== 'ruptura' && ((mios.includes(x.a) && suyos.includes(x.b)) || (mios.includes(x.b) && suyos.includes(x.a)))) return ['hermanastro', 'hermanastra'][sexo]!;
  }
  return antes;
}

/** Si uno es o fue pareja del padre o la madre del otro. Entre ellos no hay romance, aunque aquello se acabara. */
export const fuePadrastro = (mundo: Mundo, a: string, b: string): boolean => {
  const suyos = (x: string) => mundo.personas[x]?.progenitores ?? [], de = (x: string, otro: string) => suyos(x).some((p) => mundo.datos.parejas.some((q) => (q.a === p && q.b === otro) || (q.b === p && q.a === otro)));
  return de(a, b) || de(b, a);
};

/** Alguien con quien tuviste una relación que se acabó. */
export const esEx = (mundo: Mundo, id: string): boolean => /^ex(pareja|marido|esposa)$/.test(afinidad(mundo, mundo.protagonistaId, id) ?? '');

/** De dónde os viene el parentesco: «hermano de tu madre, Carmen», y por cuál de tus padres llega. */
export function procedencia(mundo: Mundo, yo: string, otro: string): { frase: string; lado: string | null } | null {
  const p = persona(mundo, otro), segun = (hombre: string, mujer: string) => (p.sexo === 'hombre' ? hombre : mujer);
  const tuyo = (id: string) => {
    const que = parentesco(mundo, yo, id) ?? afinidad(mundo, yo, id), { nombre } = persona(mundo, id);
    return que ? `tu ${que}${/^(padre|madre|pareja|expareja|marido|esposa|novi[oa])$/.test(que) ? ',' : ''} ${nombre}` : nombre;
  };
  const porLado = (id: string) => { const g = grado(mundo, yo, id); return g && g[0] > 0 && !g.every((n) => n === 1) ? persona(mundo, yo).progenitores.find((x) => { const suyo = grado(mundo, x, id); return suyo && suyo[0] === g[0] - 1 && suyo[1] === g[1]; }) ?? null : null; };
  const g = grado(mundo, yo, otro);
  if (g && NOMBRES[g.join()]) {
    const [m, n] = g, lado = m >= 2 ? porLado(otro) : null;
    if (m === 1 && n === 1) {
      const comun = parentesco(mundo, yo, otro)!.startsWith('medi') && p.progenitores.find((x) => persona(mundo, yo).progenitores.includes(x));
      return comun ? { frase: `${segun('hijo', 'hija')} de ${tuyo(comun)}`, lado: null } : null;
    }
    if (n >= 2) {
      const nexo = p.progenitores.find((x) => grado(mundo, yo, x)?.join() === `${m},${n - 1}`);
      return nexo ? { frase: `${segun('hijo', 'hija')} de ${tuyo(nexo)}`, lado } : null;
    }
    if (m < 2) return null;
    // Se sube por tu rama hasta quien está justo debajo del antepasado común.
    const comunes = n === 0 ? [otro] : p.progenitores;
    const nexo = [...ancestros(mundo, yo)].find(([id, nivel]) => nivel === m - 1 && mundo.personas[id]?.progenitores.some((x) => comunes.includes(x)))?.[0];
    return nexo ? { frase: `${n === 0 ? segun('padre', 'madre') : segun('hermano', 'hermana')} de ${tuyo(nexo)}`, lado } : null;
  }
  const que = afinidad(mundo, yo, otro);
  if (!que || mundo.datos.parejas.some((x) => (x.a === yo && x.b === otro) || (x.b === yo && x.a === otro))) return null;
  const union = (x: Pareja) => (x.tipo === 'matrimonio' ? segun('marido', 'esposa') : x.tipo === 'convivencia' ? 'pareja' : segun('novio', 'novia'));
  const suya = mundo.datos.parejas.find((x) => x.fin !== 'ruptura' && (x.a === otro || x.b === otro) && POLITICOS[grado(mundo, yo, elOtro(x, otro))?.join() ?? '']);
  if (suya) return { frase: `${union(suya)} de ${tuyo(elOtro(suya, otro))}`, lado: porLado(elOtro(suya, otro)) };
  for (const x of mundo.datos.parejas) {
    if (x.a !== yo && x.b !== yo) continue;
    const con = elOtro(x, yo), padres = mundo.personas[con]?.progenitores ?? [];
    const lazo = padres.includes(otro) ? segun('padre', 'madre') : p.progenitores.some((y) => padres.includes(y)) ? segun('hermano', 'hermana') : p.progenitores.includes(con) ? segun('hijo', 'hija') : null;
    if (lazo) return { frase: `${lazo} de ${tuyo(con)}`, lado: null };
  }
  const padre = p.progenitores.find((x) => /^(padrastro|madrastra)$/.test(afinidad(mundo, yo, x) ?? ''));
  return padre ? { frase: `${segun('hijo', 'hija')} de ${tuyo(padre)}`, lado: null } : null;
}

/** Los hermanos de alguien, de mayor a menor. */
export const hermanosDe = (mundo: Mundo, id: string): Persona[] => {
  const { progenitores } = persona(mundo, id);
  return Object.values(mundo.personas).filter((x) => x.id !== id && x.progenitores.some((y) => progenitores.includes(y)));
};
