import { expect, it } from 'vitest';
import { ACCIONES, PASOS } from '../../src/datos/acciones';
import { ICONOS } from '../../src/interfaz/BotonIcono';

it('todo lo que se puede hacer con alguien tiene su icono y un nombre corto', () => {
  const todas = [...ACCIONES.map((a) => a.id), ...Object.keys(PASOS)];
  expect(todas.filter((id) => !ICONOS[id])).toEqual([]);
  for (const [id, [, corto]] of Object.entries(ICONOS)) expect(corto.length, id).toBeLessThanOrEqual(22);
});
