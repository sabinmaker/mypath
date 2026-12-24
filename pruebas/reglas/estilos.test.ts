import { expect, it } from 'vitest';
import { CLUBES } from '../../src/datos/deportes/clubes';
import { INVITADOS } from '../../src/datos/deportes/competiciones';
import { ESTILOS, estiloDe } from '../../src/datos/deportes/estilos';

it('cada club de verdad tiene su equipación y su escudo propios, sin datos rotos', () => {
  const ids = [...Object.values(CLUBES).flat().map((c) => c.id), ...INVITADOS.map(([n]) => `invitado:${n}`)];
  expect(Object.keys(ESTILOS).sort()).toEqual([...ids].sort());
  for (const [id, e] of Object.entries(ESTILOS)) for (const [k, v] of Object.entries(e)) expect(v, `${id} ${k}`).toBeTruthy();
  const vistos = Object.values(ESTILOS).map((e) => [e.patron, e.cuerpo, e.segundo, e.detalle, e.iniciales, e.emblema, e.forma, e.campo].join());
  expect(new Set(vistos).size).toBe(vistos.length);
});
it('un club inventado viste siempre igual', () => {
  const c = { id: 'futbol-pt-1:3', nombre: 'Racing de Lisboa', colores: ['#c8202f', '#ffffff'] as [string, string] };
  expect(estiloDe(c)).toEqual(estiloDe(c)); expect(estiloDe(c).iniciales).toBe('RL');
});
