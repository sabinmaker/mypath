import { expect, it } from 'vitest';
import { DEPORTES } from '../../src/datos/deportes/deportes';
import { CANCHAS } from '../../src/datos/sucesos/canchas';
import { DEPORTE } from '../../src/datos/sucesos/deporte';
import { TITULO_SUCESO } from '../../src/datos/sucesos/titulos';

it('cada deporte tiene al menos 25 acontecimientos posibles, con título y resultados', () => {
  for (const d of DEPORTES) {
    const equipo = d.formato === 'equipo';
    const suyos = [...DEPORTE.filter((s) => equipo || ![s.si].flat().includes('enEquipo')), ...CANCHAS.filter((s) => s.deporte === d.id || (!equipo && s.deporte === 'solo'))];
    expect(suyos.length, d.id).toBeGreaterThanOrEqual(25);
  }
  for (const s of CANCHAS) {
    expect(TITULO_SUCESO[s.id], s.id).toBeTruthy();
    expect(s.opciones!.length, s.id).toBeGreaterThan(1);
    expect(s.repetirTras).toBeGreaterThan(5);
    for (const o of s.opciones!) for (const r of o.resultados) expect(r.texto, s.id).not.toMatch(/undefined|[[\]#>{}]/);
  }
  expect(new Set(CANCHAS.map((s) => s.texto)).size).toBe(CANCHAS.length);
});
