import { describe, expect, it } from 'vitest';
import { ACCIONES } from '../../src/datos/acciones';
import { RASGOS, type Atributo } from '../../src/datos/caracter';
import { ALCANCE, TECHO } from '../../src/datos/crecimiento';
import { COSTE } from '../../src/datos/energia';
import { DECORADOS } from '../../src/interfaz/escenas/decorados';
import { lugarDeDecision, recuerdosDe } from '../../src/interfaz/escenas/lugares';
import { edadDe, protagonista } from '../../src/motor/consultas';
import type { Mundo } from '../../src/motor/tipos';
import { envejecer, esforzarse, estudiarMas, nuevaVida, pedirPermisoRedes, practicar } from '../../src/sistemas';
import { caracterDe, topeAtributo } from '../../src/sistemas/caracter';
import { motivoNoAccion } from '../../src/sistemas/formacion';
import { motivoNoAficion } from '../../src/sistemas/ocio';
import { edadParaRedes, motivoNoAbrir, motivoNoPedirRedes, probabilidadPermisoRedes } from '../../src/sistemas/redes';
import { resolver } from '../ayudas';

const edad = (m: Mundo) => edadDe(m, protagonista(m)), de = (m: Mundo) => caracterDe(m, m.protagonistaId);
type Vida = (m: Mundo) => Mundo;
const estudia: Vida = (m) => {
  if (m.datos.estudios.curso && edad(m) >= 6) m = esforzarse(m, 'estudios', 'mucho');
  for (const id of ['repasar', 'biblioteca', 'examenes']) if (!motivoNoAccion(m, id)) m = resolver(estudiarMas(m, id));
  return m;
};
/** Con dinero para pagarlo: aquí solo se mide la constancia. */
const entrena: Vida = (m) => {
  if (edad(m) >= 14) { m = structuredClone(m); m.datos.dinero.efectivo = Math.max(m.datos.dinero.efectivo, 5000); }
  for (const id of ['gimnasio', 'correr']) if (!motivoNoAficion(m, id)) m = resolver(practicar(m, id));
  return m;
};
/** Media de varias vidas con lo mismo de nacimiento. */
function media(hacer: Vida, hasta: number, base: Partial<Record<Atributo, number>>) {
  const total = { inteligencia: 0, disciplina: 0 }, n = 3;
  for (let s = 0, van = 0; van < n; s++) {
    let m = nuevaVida(700 + s, 2026, { atributos: base });
    while (edad(m) < hasta && !protagonista(m).fallecimiento) m = resolver(envejecer(resolver(hacer(resolver(m)))));
    if (protagonista(m).fallecimiento) continue;
    van++;
    for (const a of ['inteligencia', 'disciplina'] as const) total[a] += de(m).atributos[a] / n;
  }
  return total;
}

describe('los atributos y lo que haces', () => {
  it('estudiar mucho sube la inteligencia, sin igualar a quien nació con más', () => {
    const nada = media((m) => m, 18, { inteligencia: 50, disciplina: 50 }), mucho = media(estudia, 18, { inteligencia: 50, disciplina: 50 }), poca = media(estudia, 18, { inteligencia: 25, disciplina: 50 });
    expect(mucho.inteligencia).toBeGreaterThan(nada.inteligencia + 8);
    expect(mucho.inteligencia).toBeLessThanOrEqual(50 + ALCANCE.inteligencia);
    expect(poca.inteligencia).toBeLessThan(mucho.inteligencia - 12);
    // La constancia sube más que la inteligencia.
    expect(mucho.disciplina - nada.disciplina).toBeGreaterThan(mucho.inteligencia - nada.inteligencia);
  }, 60_000);

  it('entrenar un año tras otro lleva la disciplina muy arriba aunque se nazca con poca', () => {
    expect(media(entrena, 45, { disciplina: 25, inteligencia: 50 }).disciplina).toBeGreaterThan(75);
  }, 60_000);

  it('nada pasa de su tope', () => {
    const m = nuevaVida(3, 2026), c = de(m);
    for (const a of Object.keys(ALCANCE) as Atributo[]) { expect(topeAtributo(c, a)).toBeLessThanOrEqual(Math.max(TECHO[a], c.potencial[a])); expect(topeAtributo(c, a)).toBeGreaterThanOrEqual(c.potencial[a]); }
  });
});

describe('tratar a la gente', () => {
  it('cada acción tiene coste de energía, textos y rasgos que existen', () => {
    expect(new Set(ACCIONES.map((a) => a.id)).size).toBe(ACCIONES.length);
    for (const a of ACCIONES) {
      expect(COSTE.accion, a.id).toHaveProperty([a.id]);
      for (const r of [...(a.ayuda ?? []), ...(a.molesta ?? [])]) expect(RASGOS, `${a.id}: ${r}`).toHaveProperty([r]);
    }
  });
});

describe('redes antes de los 14', () => {
  it('a los 12 hace falta permiso, y solo se pide una vez al año', () => {
    let con: Mundo | null = null, sin: Mundo | null = null;
    for (let s = 0; s < 60 && !(con && sin); s++) {
      let m = nuevaVida(s, 2026);
      while (edad(m) < 12 && !protagonista(m).fallecimiento) m = resolver(envejecer(resolver(m)));
      if (motivoNoPedirRedes(m)) continue;
      expect(motivoNoAbrir(m, 'instagram' as never) ?? '').toContain('permiso');
      expect(probabilidadPermisoRedes(m)).toBeGreaterThan(0);
      const r = pedirPermisoRedes(m);
      if (r.datos.redes.permiso!.dado) con = r; else sin = r;
    }
    expect(edadParaRedes(con!)).toBe(12);
    expect(edadParaRedes(sin!)).toBe(14);
    expect(motivoNoPedirRedes(sin!)).toBeTruthy();
    expect(() => pedirPermisoRedes(sin!)).toThrow();
  }, 60_000);
});

describe('escenas y álbum', () => {
  it('toda decisión ocurre en un sitio dibujado y el álbum no repite año', () => {
    let m = nuevaVida(21, 2026), vistas = 0;
    for (let i = 0; i < 60 && !protagonista(m).fallecimiento; i++) {
      m = envejecer(m);
      const d = m.datos.sucesos.pendiente;
      if (d) { vistas++; expect(DECORADOS).toHaveProperty([lugarDeDecision(m, d)]); }
      m = resolver(m);
    }
    const fotos = recuerdosDe(m);
    expect(vistas).toBeGreaterThan(5);
    expect(fotos.length).toBeGreaterThan(3);
    expect(new Set(fotos.map((f) => f.anio)).size).toBe(fotos.length);
    for (const f of fotos) expect(DECORADOS).toHaveProperty([f.lugar]);
  }, 60_000);
});
