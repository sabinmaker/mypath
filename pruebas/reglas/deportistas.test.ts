import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DEPORTES } from '../../src/datos/deportes/deportes';
import medidas from '../../src/dibujos/deportistas/medidas.json';
import { hojasDe } from '../../src/interfaz/cuerpoEntero';

describe('los dibujos de los deportistas', () => {
  it('hay uno de hombre y otro de mujer en cada deporte, menos en las motos, que tienen los suyos', () => {
    for (const { id } of DEPORTES) for (const sexo of ['hombre', 'mujer'] as const) {
      if (id === 'motociclismo') continue;
      for (const hoja of hojasDe(id, sexo)) {
        expect(existsSync(`src/dibujos/deportistas/${hoja}.webp`), hoja).toBe(true);
        expect((medidas as Record<string, { w: number }>)[hoja]?.w, hoja).toBeGreaterThan(0.5);
      }
      expect((medidas as unknown as Record<string, { cabeza: number[]; pies: number[][] }>)[`${id}-${sexo}`]!.cabeza, id).toHaveLength(3);
    }
  });
});
