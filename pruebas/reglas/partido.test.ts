import { describe, expect, it } from 'vitest';
import { JUGADAS, PASOS } from '../../src/datos/deportes/jugadas';
import { DEPORTES, FISICO } from '../../src/datos/deportes/deportes';
import { Azar } from '../../src/motor/azar';
import { comoVa, jugadaDe, jugar, notaDe, opcionesPartido, prepararPartido, resultadoDe } from '../../src/sistemas/partido';
import * as juego from '../../src/sistemas';

describe('los partidos que juegas tú', () => {
  it('cada jugada usa habilidades que existen y tiene tres salidas distintas', () => {
    for (const d of DEPORTES) {
      expect(PASOS[d.id], d.id).toHaveLength(5);
      const hay = new Set([...d.tecnica.map(([x]) => x), ...FISICO.map(([x]) => x), 'cabeza', 'labia']);
      for (const p of d.posiciones ? d.posiciones.map((_, i) => i) : [0]) expect(JUGADAS[d.id].filter((j) => !j.pos || j.pos.includes(p)).length, `${d.id} ${p}`).toBeGreaterThanOrEqual(5);
      for (const j of JUGADAS[d.id]) { expect(j.opciones, j.texto).toHaveLength(3); for (const o of j.opciones) { expect(hay.has(o.clave), `${d.id}: ${o.clave}`).toBe(true); expect(o.mal && o.bien && Number.isFinite(o.dif + o.gana + o.cae), o.texto).toBeTruthy(); } expect(new Set(j.opciones.map((o) => o.clave)).size, j.texto).toBeGreaterThan(1); }
    }
  });
  it.each(DEPORTES.flatMap((d) => (d.posiciones ?? [0]).map((_, i) => [d.id, i] as const)))('%s %i: se juega entero, sin números raros, y quien es mejor gana más', (deporte, posicion) => {
    const mundo = juego.nuevaVida(7, 2026, { sexo: 'hombre' }), at = mundo.datos.atleta, f = DEPORTES.find((x) => x.id === deporte)!;
    Object.assign(at, { deporte, posicion });
    const media = (nivel: number, rival: number) => {
      at.tecnica[deporte] = Object.fromEntries(f.tecnica.map(([x]) => [x, nivel])); at.fisico = Object.fromEntries(FISICO.map(([x]) => [x, nivel])); at.nivel = nivel;
      let gana = 0, goles = 0, suma = 0;
      for (let s = 0; s < 200; s++) {
        const ctx = { mundo, azar: new Azar({ azar: s * 7919 + 13 }) } as never, p = prepararPartido(ctx, { deporte, nombre: 'x', rival: 'y', tuyo: nivel, suyo: rival, ...(deporte === 'tenis' && { sets: 2 + (s % 2) }), campo: Array.from({ length: 30 }, (_, i) => rival + 8 - i) });
        let pasos = 0;
        while (!p.acaba) { const o = opcionesPartido(mundo, p); expect(o).toHaveLength(3); expect(jugadaDe(p)).toBeTruthy(); jugar(ctx, p, o[(s + pasos) % 3]!.id); expect(comoVa(p)).not.toMatch(/NaN|undefined/); expect(++pasos).toBeLessThan(8); }
        const r = resultadoDe(ctx, p), n = notaDe(p, r.gana);
        expect(n).toBeGreaterThanOrEqual(3); expect(n).toBeLessThanOrEqual(10); expect(pasos).toBeGreaterThanOrEqual(3);
        gana += r.gana ? 1 : 0; goles += r.gf + r.gc; suma += n;
      }
      return { gana: gana / 200, goles: goles / 200, nota: suma / 200 };
    };
    const mejor = media(76, 69), igual = media(70, 70), peor = media(64, 71);
    expect(mejor.gana).toBeGreaterThan(igual.gana); expect(igual.gana).toBeGreaterThan(peor.gana);
    expect(mejor.gana).toBeLessThan(0.97); expect(peor.gana).toBeGreaterThan(0.005);
  });
});
