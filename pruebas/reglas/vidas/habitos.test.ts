import { expect, it } from 'vitest';
import { protagonista } from '../../../src/motor/consultas';
import { vivir } from '../../ayudas';

const media = (n: number[]) => n.reduce((a, b) => a + b, 0) / n.length;

// Las mismas personas, cuidándose y sin cuidarse. Son muchas vidas: solo al cerrar una fase.
it.runIf(process.env.VIDAS_POR_LOTE)('cuidarse alarga la vida de media, pero no la garantiza', () => {
  const edades = (modo: 'sano' | 'descuidado') => Array.from({ length: 55 }, (_, i) => protagonista(vivir(3000 + i, undefined, {}, modo)).fallecimiento!.edad);
  const sanos = edades('sano'), descuidados = edades('descuidado');
  expect(media(sanos)).toBeGreaterThan(media(descuidados) + 2);
  expect(media(sanos)).toBeLessThan(media(descuidados) + 16);
  expect(Math.max(...descuidados)).toBeGreaterThan(media(sanos));
  expect(Math.min(...sanos)).toBeLessThan(media(descuidados));
}, 300_000);
