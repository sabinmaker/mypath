import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CULTURAS } from '../../src/datos/lugares/culturas';
import { LUGARES, mezclaDe } from '../../src/datos/lugares/poblacion';
import { RAICES, type Raices } from '../../src/datos/lugares/raices';
import { ciudadPorId, PAISES, paisPorId } from '../../src/datos/paises';
import { Azar } from '../../src/motor/azar';
import { persona, protagonista } from '../../src/motor/consultas';
import type { Sexo } from '../../src/motor/tipos';
import { nuevaVida } from '../../src/sistemas';
import { estatura, sortearAspecto, type Aspecto } from '../../src/sistemas/aspecto';
import { sortearCultura } from '../../src/sistemas/nombres';

const media = (x: number[]) => x.reduce((a, b) => a + b, 0) / x.length;
const azar = new Azar({ azar: 77 });
const gente = (paisId: string, ciudadId?: string, n = 900, sexo: Sexo = 'hombre') => Array.from({ length: n }, () => sortearAspecto(azar, sexo, [], {}, { paisId, ciudadId, cultura: sortearCultura(azar, paisId, ciudadId) }));
const tiene = (a: Aspecto, ...ids: (keyof Raices)[]) => ids.reduce((n, id) => n + (a.raices[id] ?? 0), 0);
const parte = (x: Aspecto[], f: (a: Aspecto) => boolean) => x.filter(f).length / x.length;

describe('los países', () => {
  it('están todos, cada uno con su bandera y al menos una ciudad', () => {
    expect(PAISES.length).toBeGreaterThanOrEqual(199);
    expect(new Set(PAISES.map((p) => p.id)).size).toBe(PAISES.length);
    const ciudades = PAISES.flatMap((p) => p.ciudades.map((c) => c.id));
    expect(new Set(ciudades).size).toBe(ciudades.length);
    for (const p of PAISES) {
      expect(p.ciudades.length, p.nombre).toBeGreaterThan(0);
      expect(fs.existsSync(`public/banderas/${p.id}.svg`), p.nombre).toBe(true);
    }
  });

  it('todas las mezclas de población existen y suman bien', () => {
    for (const [id, z] of Object.entries(LUGARES)) {
      const ciudad = id.includes('-') || !PAISES.some((p) => p.id === id), paisId = ciudad ? ciudadPorId(id).paisId : id;
      for (const c of Object.keys({ ...z.culturas, ...z.mezclas })) expect(CULTURAS, `${id}: ${c}`).toHaveProperty(c);
      // Una mezcla para quien no vive allí sería un descuido.
      const viven = { ...paisPorId(paisId).culturas, ...z.culturas };
      if (ciudad) for (const c of Object.keys(z.mezclas ?? {})) expect(viven, id).toHaveProperty(c);
    }
    for (const p of PAISES) for (const lugar of [undefined, ...p.ciudades.map((c) => c.id)]) for (const c of Object.keys(CULTURAS)) expect(mezclaDe(c, p.id, lugar).length).toBeGreaterThan(0);
  });
});

describe('el aspecto según el lugar', () => {
  const africanas = Object.entries(RAICES).filter(([, r]) => r.zona === 'África').map(([id]) => id as keyof Raices);

  it('cada país tiene rasgos propios sin que nadie sea imposible', () => {
    const nigeria = gente('ng'), japon = gente('jp'), noruega = gente('no');
    expect(parte(nigeria, (a) => tiene(a, ...africanas) > 80)).toBeGreaterThan(0.95);
    expect(media(nigeria.map((a) => a.piel))).toBeGreaterThan(75);
    expect(parte(japon, (a) => tiene(a, 'japonesa') > 80)).toBeGreaterThan(0.9);
    expect(media(noruega.map((a) => a.piel))).toBeLessThan(15);
    const claros = (x: Aspecto[]) => parte(x, (a) => /azul|gris|turquesa|verde/i.test(a.ojos)), rubios = (x: Aspecto[]) => parte(x, (a) => /rubio/i.test(a.pelo));
    expect(claros(noruega)).toBeGreaterThan(0.5);
    expect(rubios(noruega)).toBeGreaterThan(rubios(gente('gr')) + 0.15);
    expect(claros(japon)).toBeLessThan(0.02);
    // Las minorías existen, y no son la norma.
    const fuera = parte(noruega, (a) => tiene(a, 'nordica', 'centroeuropea', 'eslava') < 50);
    expect(fuera).toBeGreaterThan(0.005);
    expect(fuera).toBeLessThan(0.3);
  });

  it('en los países diversos la gente es muy distinta entre sí', () => {
    const varia = (x: Aspecto[]) => { const m = media(x.map((a) => a.piel)); return Math.sqrt(media(x.map((a) => (a.piel - m) ** 2))); };
    for (const p of ['us', 'br', 'za']) expect(varia(gente(p)), p).toBeGreaterThan(2 * varia(gente('kr')));
    const eeuu = gente('us');
    for (const f of [(a: Aspecto) => tiene(a, 'africaOccidental') > 50, (a: Aspecto) => tiene(a, 'mesoamericana') > 25, (a: Aspecto) => tiene(a, 'britanica', 'centroeuropea', 'nordica') > 80]) expect(parte(eeuu, f)).toBeGreaterThan(0.05);
  });

  it('dentro de un país, cada región es distinta', () => {
    const oscura = (p: string, c: string) => media(gente(p, c).map((a) => a.piel));
    expect(oscura('br', 'br-salvador')).toBeGreaterThan(oscura('br', 'br-porto-alegre') + 15);
    expect(oscura('us', 'us-detroit')).toBeGreaterThan(oscura('us', 'us-fargo') + 20);
    expect(oscura('in', 'in-chennai')).toBeGreaterThan(oscura('in', 'in-chandigarh') + 5);
  });

  it('las alturas son creíbles y varían', () => {
    const alto = (p: string, s: Sexo = 'hombre') => media(gente(p, undefined, 900, s).map((a) => a.altura));
    expect(alto('nl')).toBeGreaterThan(180);
    expect(alto('gt')).toBeLessThan(168);
    expect(alto('es') - alto('es', 'mujer')).toBeGreaterThan(10);
    const a = gente('es', undefined, 1)[0]!;
    expect(estatura(a, 'hombre', 0)).toBeLessThan(62);
    expect(estatura(a, 'hombre', 25)).toBe(a.altura);
    expect(estatura(a, 'hombre', 85)).toBeLessThan(a.altura);
  });
});

describe('la herencia', () => {
  it('los hijos salen a sus padres, pero no son copias', () => {
    const n = 500, padres = gente('us', undefined, n, 'mujer').map((m, i) => [m, gente('us', undefined, 1)[0]!, i] as const);
    const hijos = padres.map(([m, p]) => [0, 1].map(() => sortearAspecto(azar, 'hombre', [{ ...m, sexoAltura: 'mujer' }, { ...p, sexoAltura: 'hombre' }], {}, { paisId: 'us', cultura: 'inglesa' })));
    const cor = (x: number[], y: number[]) => { const a = media(x), b = media(y), s = (v: number[], m: number) => Math.sqrt(media(v.map((k) => (k - m) ** 2))); return media(x.map((k, i) => (k - a) * (y[i]! - b))) / (s(x, a) * s(y, b)); };
    expect(cor(padres.map(([m, p]) => (m.piel + p.piel) / 2), hijos.map((h) => h[0]!.piel))).toBeGreaterThan(0.85);
    expect(cor(padres.map(([m, p]) => m.altura + p.altura), hijos.map((h) => h[0]!.altura))).toBeGreaterThan(0.4);
    padres.forEach(([m, p], i) => {
      for (const h of hijos[i]!) {
        for (const c of ['pelo', 'ojos'] as const) { expect(m.genes[c]).toContain(h.genes[c][0]); expect(p.genes[c]).toContain(h.genes[c][1]); }
        expect(Object.keys({ ...m.raices, ...p.raices })).toEqual(expect.arrayContaining(Object.keys(h.raices)));
      }
      const [a, b] = hijos[i]!;
      expect(a!.rasgos).not.toEqual(b!.rasgos);
    });
    // Dos padres de ojos oscuros pueden tener un hijo de ojos claros.
    const claro = (a: Aspecto) => /azul|gris|verde/i.test(a.ojos);
    expect(padres.some(([m, p], i) => !claro(m) && !claro(p) && hijos[i]!.some(claro))).toBe(true);
  });

  it('hay familias que juntan orígenes distintos, más donde conviven muchos', () => {
    const mixtas = (paisId: string) => Array.from({ length: 150 }, (_, s) => { const m = nuevaVida(s + 1, 2026, { paisId, familia: 'juntos' }), [a, b] = protagonista(m).progenitores; return persona(m, a!).cultura !== persona(m, b!).cultura; }).filter(Boolean).length / 150;
    const eeuu = mixtas('us');
    expect(eeuu).toBeGreaterThan(0.04);
    expect(eeuu).toBeLessThan(0.3);
    expect(mixtas('kr')).toBeLessThan(eeuu);
  });

  it('la cara elegida es la que se tiene, y los padres se le parecen', () => {
    for (let s = 1; s <= 40; s++) {
      const aspecto = sortearAspecto(azar, 'mujer', [], { raices: { nordica: 50, africaOccidental: 50 } }), m = nuevaVida(s, 2026, { sexo: 'mujer', paisId: 'fr', aspecto, familia: 'juntos' }), yo = protagonista(m);
      expect(m.datos.aspecto[yo.id]).toMatchObject({ piel: aspecto.piel, ojos: aspecto.ojos, altura: aspecto.altura, rasgos: aspecto.rasgos });
      const [a, b] = yo.progenitores.map((id) => m.datos.aspecto[id]!);
      expect([a!.raices, b!.raices]).toEqual([{ nordica: 100 }, { africaOccidental: 100 }]);
      expect(b!.piel).toBeGreaterThan(a!.piel + 30);
    }
  });
});
