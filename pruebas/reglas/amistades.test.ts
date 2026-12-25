import { describe, expect, it } from 'vitest';
import { edadDe, persona, protagonista } from '../../src/motor/consultas';
import type { Mundo } from '../../src/motor/tipos';
import { actuar, conocerGente, decidir, envejecer, nuevaVida, quedar } from '../../src/sistemas';
import { accionesCon, amistades, AMIGO, conPapel, motivoNoBuscar, motivoNoQuedar, sinAmistad, vinculoCon } from '../../src/sistemas/vinculos';

const resuelta = (m: Mundo) => { while (m.datos.sucesos.pendiente) m = decidir(m, m.datos.sucesos.pendiente.opciones.find((o) => !o.no)!.id); return m; };
const amigos = (m: Mundo) => amistades(m).filter((id) => !m.datos.parejas.some((p) => p.a === id || p.b === id) && vinculoCon(m, id)!.cercania >= AMIGO);
/** Juega un año; `sociable` gasta la energía en la gente. */
function anio(m: Mundo, sociable = false): Mundo {
  m = resuelta(m);
  while (sociable && !motivoNoQuedar(m, 'clase')) m = quedar(m, 'clase');
  while (sociable && !motivoNoQuedar(m, 'amigos')) m = quedar(m, 'amigos');
  const pedir = (cercania: number) => { for (const id of sociable ? amistades(m) : []) if (vinculoCon(m, id)!.cercania >= cercania && accionesCon(m, id).some((x) => !x.falta && x.id === 'amistad')) m = actuar(m, id, 'amistad'); };
  pedir(40);
  while (sociable && !motivoNoBuscar(m)) m = conocerGente(m);
  for (const id of sociable ? amistades(m) : []) {
    const a = accionesCon(m, id).find((x) => !x.falta && x.id === 'hablar');
    if (a) m = actuar(m, id, a.id);
  }
  return resuelta(envejecer(m));
}
const hasta = (semilla: number, edad: number, sociable = false, paisId = 'es') => {
  let m = nuevaVida(semilla, 2026, { paisId });
  while (edadDe(m, protagonista(m)) < edad && !protagonista(m).fallecimiento) m = anio(m, sociable);
  return m;
};
const compas = (m: Mundo) => conPapel(m, 'clase');
const nombres = (m: Mundo) => compas(m).map((id) => persona(m, id).nombre);

describe('la clase', () => {
  it('tiene el tamaño de una clase de verdad, con gente de tu edad y un profesor', () => {
    for (const [semilla, paisId] of [[1, 'es'], [2, 'es'], [3, 'jp'], [4, 'ng']] as const) for (const edad of [4, 8, 13]) {
      const m = hasta(semilla, edad, false, paisId), n = compas(m).length + 1;
      if (protagonista(m).fallecimiento) continue;
      expect(n, `${paisId} ${edad}`).toBeGreaterThanOrEqual(9);
      expect(n, `${paisId} ${edad}`).toBeLessThanOrEqual(40);
      expect(conPapel(m, 'profesor')).toHaveLength(1);
      for (const id of compas(m)) expect(Math.abs(edadDe(m, persona(m, id)) - edad)).toBeLessThanOrEqual(2);
      expect(new Set(nombres(m)).size, 'nombres distintos').toBe(n - 1);
    }
  });

  it('en buena parte sigue contigo al cambiar de etapa y se despide al terminar', () => {
    let m = hasta(5, 11);
    const antes = new Set(compas(m));
    m = anio(anio(m));
    const siguen = compas(m).filter((id) => antes.has(id)).length;
    expect(siguen).toBeGreaterThan(4);
    expect(siguen).toBeLessThan(compas(m).length);
    while (m.datos.estudios.curso) m = anio(m);
    m = anio(m);
    if (!m.datos.estudios.curso) expect(compas(m)).toHaveLength(0);
  });
});

describe('las amistades', () => {
  it('no tienen tope: con diez años puedes tener quince amigos', () => {
    const cuantos = [11, 12, 13].map((s) => amigos(hasta(s, 10, true)).length);
    expect(Math.min(...cuantos), String(cuantos)).toBeGreaterThanOrEqual(15);
  });

  it('se puede salir a conocer gente mientras quede energía', () => {
    let m = hasta(21, 8), veces = 0;
    while (!motivoNoBuscar(m)) { m = conocerGente(m); veces += 1; }
    expect(veces).toBeGreaterThan(3);
    expect(motivoNoBuscar(m)).toMatch('energía');
  });

  it('nadie se hace amigo tuyo si no haces nada', () => {
    // Las decisiones sí son hacer algo: ir a una fiesta con alguien puede acabar en amistad. El paso de los años, no.
    const solos: string[] = [];
    let deDecidir = 0;
    for (let i = 0; i < 12; i++) {
      let m = nuevaVida(30 + i, 2026, { paisId: 'es' });
      while (edadDe(m, protagonista(m)) < 25 && !protagonista(m).fallecimiento) {
        const p = m.datos.sucesos.pendiente, antes = new Set(amigos(m)), n = p ? decidir(m, p.opciones.find((o) => !o.no)!.id) : envejecer(m), nuevos = amigos(n).filter((id) => !antes.has(id) && vinculoCon(m, id)?.cercania !== undefined);
        if (p) deDecidir += nuevos.length; else solos.push(...nuevos);
        m = n;
      }
    }
    expect(solos).toEqual([]);
    expect(deDecidir).toBeLessThan(6);
  });

  it('llegan al tratarse lo suficiente, y se cuenta en el diario', () => {
    let m = hasta(41, 8);
    const id = compas(m)[0]!;
    vinculoCon(m, id)!.cercania = AMIGO - 1;
    for (let i = 0; i < 10 && sinAmistad(m, id); i++) {
      m.datos.energia = { ...m.datos.energia, valor: 100, veces: {} };
      m = actuar(m, id, 'hablar');
    }
    expect(sinAmistad(m, id)).toBe(false);
    expect(m.datos.diario.some((e) => e.personas?.includes(id) && /ya sois amig[oa]s/.test(e.texto))).toBe(true);
  });

  it('se pueden pedir: cuanto mejor os lleváis, más fácil es que acepte', () => {
    const base = hasta(42, 9), aceptan = (cercania: number) => compas(base).filter((id, i) => {
      const m = structuredClone(base);
      m.azar = base.azar + i * 7919;
      Object.assign(vinculoCon(m, id)!, { cercania, enemistad: undefined });
      return !sinAmistad(actuar(m, id, 'amistad'), id);
    }).length;
    const [poco, mucho] = [aceptan(26), aceptan(53)];
    expect(mucho).toBeGreaterThan(poco);
    expect(mucho).toBeLessThanOrEqual(compas(base).length);
    const m = structuredClone(base), id = compas(m)[0]!;
    vinculoCon(m, id)!.cercania = 15;
    expect(accionesCon(m, id).map((a) => a.id)).not.toContain('amistad');
  });
});

it('de una vida a otra, la gente se llama de otra manera', () => {
  const vidas = Array.from({ length: 6 }, (_, i) => new Set(nombres(hasta(50 + i, 7))));
  for (let i = 1; i < vidas.length; i++) {
    const comunes = [...vidas[i]!].filter((n) => vidas[i - 1]!.has(n)).length;
    expect(comunes / vidas[i]!.size).toBeLessThan(0.5);
  }
  expect(new Set(vidas.flatMap((v) => [...v])).size).toBeGreaterThan(70);
});
