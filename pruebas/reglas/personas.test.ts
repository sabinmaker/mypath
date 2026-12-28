import { caracterDe } from '../../src/sistemas/caracter';
import { describe, expect, it } from 'vitest';
import { protagonista } from '../../src/motor/consultas';
import type { Mundo, OpcionesVida } from '../../src/motor/tipos';
import { actuar, conocerGente, decidir, envejecer, nuevaVida, practicar } from '../../src/sistemas';
import { energiaDe } from '../../src/sistemas/energia';
import { motivoNoAficion } from '../../src/sistemas/ocio';
import { afinidad, parentesco, procedencia } from '../../src/sistemas/parentesco';
import { riesgoAnual } from '../../src/sistemas/salud';
import { probabilidadPrueba } from '../../src/sistemas/sucesos';
import { accionesCon, amistades, edadesParaSalir, motivoNoBuscar } from '../../src/sistemas/vinculos';

const media = (n: number[]) => n.reduce((a, b) => a + b, 0) / n.length;

/** Vive hasta una edad; devuelve null si muere antes. */
function hasta(semilla: number, edad: number, opciones: OpcionesVida, cadaAnio = (m: Mundo) => m): Mundo | null {
  let m = nuevaVida(semilla, 2026, opciones);
  while (m.anio < 2026 + edad) {
    while (m.datos.sucesos.pendiente) m = decidir(m, m.datos.sucesos.pendiente.opciones.find((o) => !o.no)!.id);
    m = envejecer(cadaAnio(m));
    if (protagonista(m).fallecimiento) return null;
  }
  return m;
}

describe('creación de una vida', () => {
  it('respeta todo lo elegido', () => {
    const m = nuevaVida(4, 2026, {
      nombre: 'Vera', apellido1: 'Soler', apellido2: 'Mora', sexo: 'mujer', ciudadId: 'vigo', hermanos: 2,
      rasgos: ['timido', 'curioso'], atributos: { inteligencia: 90 }, aspecto: { pelo: 'cobrizo', ojos: 'ambar', peinado: 'trenza', raices: { coreana: 100 }, altura: 175, piel: 30 },
    });
    const yo = protagonista(m);
    expect(yo).toMatchObject({ nombre: 'Vera', apellidos: 'Soler Mora', sexo: 'mujer', ciudadId: 'vigo' });
    expect(m.datos.caracter[yo.id]!.rasgos).toEqual(expect.arrayContaining(['timido', 'curioso']));
    expect(m.datos.caracter[yo.id]!.potencial.inteligencia).toBe(90);
    expect(m.datos.aspecto[yo.id]).toMatchObject({ pelo: 'cobrizo', ojos: 'ambar', peinado: 'trenza', piel: 30, altura: 175 });
    expect(Object.keys(m.personas).filter((id) => /^herman/.test(parentesco(m, yo.id, id) ?? ''))).toHaveLength(2);
    // La familia que ya existía se parece a la cara elegida.
    for (const id of yo.progenitores) expect(m.datos.aspecto[id]!.raices).toEqual({ coreana: 100 });
    const [madre, padre] = yo.progenitores.map((id) => m.personas[id]!.apellidos.split(' ')[0]);
    expect([padre, madre]).toEqual(['Soler', 'Mora']);
  });

  it('de cada pariente se sabe de parte de quién viene', () => {
    const frases = new Set<string>();
    const vidas = [1, 2, 3, 4, 5, 6].flatMap((s) => (['juntos', 'separados', 'reconstituida', 'monoparental'] as const).map((familia) => nuevaVida(s, 2026, { familia }))).concat([1, 2, 3].map((s) => hasta(s, 45, {})).filter((m) => m !== null));
    for (const m of vidas) {
      const yo = protagonista(m);
      for (const p of Object.values(m.personas)) {
        const que = parentesco(m, yo.id, p.id), politico = que ? null : afinidad(m, yo.id, p.id), viene = procedencia(m, yo.id, p.id);
        if (que && !/^(padre|madre|hij[oa]|herman[oa])$/.test(que)) expect(viene, que).not.toBeNull();
        if (politico && /^(tí|cuñ|sueg|yern|nuer|padrast|madrast|hijast|hermanast)/.test(politico)) expect(viene, politico).not.toBeNull();
        if (!viene) continue;
        frases.add(`${que ?? politico}: ${viene.frase.replace(/ \S+$/, '')}`);
        if (que && /^(abuel|tí|prim)/.test(que)) expect(yo.progenitores).toContain(viene.lado);
        // Un tío es, de verdad, hermano de ese progenitor.
        if (que === 'tío' || que === 'tía') expect(parentesco(m, viene.lado!, p.id)).toMatch(/herman/);
      }
    }
    if (process.env.VER) console.log([...frases].sort().join('\n'));
    expect([...frases]).toEqual(expect.arrayContaining(['abuela: madre de tu madre,', 'abuelo: padre de tu padre,', 'tía: hermana de tu madre,', 'tío: hermano de tu padre,', 'tía política: esposa de tu tío', 'prima: hija de tu tía']));
  });

  it('lo que no se elige queda al azar', () => {
    const nombres = new Set(Array.from({ length: 20 }, (_, i) => protagonista(nuevaVida(i, 2026, { sexo: 'mujer' })).nombre));
    expect(nombres.size).toBeGreaterThan(5);
  });
});

describe('carácter', () => {
  const dato = (ms: Mundo[], f: (m: Mundo) => number) => media(ms.map(f));

  it('personalidades distintas producen vidas distintas', { timeout: 300_000 }, () => {
    // Las dos ponen el mismo empeño en conocer gente y en cuidarla.
    const salir = (m: Mundo) => {
      for (let i = 0; i < 2 && m.anio > 2033 && !m.datos.sucesos.pendiente && !motivoNoBuscar(m); i++) m = conocerGente(m);
      for (const id of Object.keys(m.datos.vinculos.con).slice(-3)) if (!m.datos.sucesos.pendiente && accionesCon(m, id).some((a) => a.id === 'hablar' && !a.falta)) m = actuar(m, id, 'hablar');
      return m.datos.sucesos.pendiente ? decidir(m, m.datos.sucesos.pendiente.opciones.find((o) => !o.no)!.id) : m;
    };
    const vidas = (rasgos: string[]) => Array.from({ length: 40 }, (_, i) => hasta(i + 1, 26, { rasgos }, salir)).filter((m) => m !== null);
    const abiertos = vidas(['sociable', 'alegre']);
    const cerrados = vidas(['timido', 'melancolico']);
    const animo = (m: Mundo) => m.datos.animo[m.protagonistaId]!.valor;
    const amigos = (m: Mundo) => amistades(m).length;
    expect(dato(abiertos, animo)).toBeGreaterThan(dato(cerrados, animo) + 5);
    // El rasgo no da carisma: lo que cambia es la gente que se tiene cerca.
    expect(dato(abiertos, amigos)).toBeGreaterThan(dato(cerrados, amigos) * 1.1);
  });

  it('el talento ayuda, pero sin práctica no sirve y la constancia lo compensa en parte', () => {
    const musica = (talento: number, anios: number, disciplina: number) => {
      let m = nuevaVida(14, 2026, { atributos: { disciplina } });
      const c = () => m.datos.caracter[m.protagonistaId]!;
      c().talento = talento >= 80 ? 'musica' : null; if (talento < 80) c().potencial.creatividad = talento;
      m.anio += 6;
      m.datos.dinero.efectivo = 50_000;
      for (let i = 0; i < anios; i++) { m = practicar(m, 'musica'); m.anio++; m.datos.energia = { valor: 100, motivos: [], veces: {} }; m.datos.sucesos.pendiente = null; }
      return c().habilidades.musica ?? 0;
    };
    expect(musica(95, 0, 50)).toBe(0);
    expect(musica(95, 10, 50)).toBeGreaterThan(musica(20, 10, 50));
    expect(musica(40, 25, 90)).toBeGreaterThan(musica(95, 4, 20));
  });

  it('las aficiones empiezan a los cinco años y se repiten con límite y mientras quede energía', () => {
    const bebe = nuevaVida(1, 2026);
    expect(motivoNoAficion(bebe, 'musica')).toContain('5 años');
    expect(() => practicar(bebe, 'musica')).toThrow();
    let m = hasta(2, 8, { origen: 'acomodada' })!;
    while (m.datos.sucesos.pendiente) m = decidir(m, m.datos.sucesos.pendiente.opciones.find((o) => !o.no)!.id);
    const antes = energiaDe(m), nivel = () => caracterDe(m, m.protagonistaId).habilidades.musica ?? 0;
    const subidas: number[] = [];
    for (let i = 0; i < 3; i++) { const n = nivel(); m = practicar(m, 'musica'); m.datos.sucesos.pendiente = null; subidas.push(nivel() - n); }
    expect(subidas[0]!).toBeGreaterThan(subidas[2]!);
    expect(energiaDe(m)).toBeLessThan(antes - 25);
    expect(() => practicar(m, 'musica')).toThrow('3 veces');
    m.datos.energia.valor = 5;
    expect(() => practicar(m, 'lectura')).toThrow('Te falta energía');
  });
});

describe('relaciones', () => {
  it('hasta tres acciones distintas por persona y año', () => {
    let m = hasta(2, 10, {})!;
    while (m.datos.sucesos.pendiente) m = decidir(m, m.datos.sucesos.pendiente.opciones.find((o) => !o.no)!.id);
    const madre = protagonista(m).progenitores[0]!;
    expect(accionesCon(m, madre).map((a) => a.id)).toContain('hablar');
    expect(accionesCon(m, madre).map((a) => a.id)).not.toContain('salir');
    let despues = actuar(m, madre, 'hablar');
    expect(() => actuar(despues, madre, 'hablar')).toThrow();
    for (const id of ['ayudar', 'regalo', 'abrazo']) despues = actuar(despues, madre, id);
    expect(accionesCon(despues, madre)).toEqual([]);
  });

  it('las relaciones que se cuidan acaban más unidas que las que no', () => {
    const cercania = (cuidar: boolean) => media([1, 2, 3, 5, 6, 7].flatMap((s) => {
      const m = hasta(s, 25, {}, (x) => {
        const madre = protagonista(x).progenitores[0]!;
        const a = cuidar && accionesCon(x, madre).find((y) => y.id === 'hablar');
        return a ? actuar(x, madre, a.id) : x;
      });
      const v = m?.datos.vinculos.con[m.personas[m.protagonistaId]!.progenitores[0]!];
      return v ? [v.cercania] : [];
    }));
    expect(cercania(true)).toBeGreaterThan(cercania(false) + 10);
  });

  it('un adulto nunca puede salir con un menor', () => {
    expect(edadesParaSalir(18, 17)).toBe(false);
    expect(edadesParaSalir(40, 16)).toBe(false);
    expect(edadesParaSalir(15, 13)).toBe(false);
    expect(edadesParaSalir(16, 15)).toBe(true);
    expect(edadesParaSalir(30, 60)).toBe(true);
  });
});

it('peor salud significa más riesgo, y más nivel, más éxito', () => {
  expect(riesgoAnual(60, 'mujer', 40)).toBeGreaterThan(riesgoAnual(60, 'mujer', 80));
  expect(riesgoAnual(80, 'hombre', 60)).toBeGreaterThan(riesgoAnual(80, 'mujer', 60));
  expect(probabilidadPrueba(80, 50)).toBeGreaterThan(probabilidadPrueba(30, 50));
});
