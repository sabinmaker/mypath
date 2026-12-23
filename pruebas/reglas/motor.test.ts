import { describe, expect, it } from 'vitest';
import { edadDe, protagonista } from '../../src/motor/consultas';
import { crearMotor } from '../../src/motor/motor';
import type { Sistema } from '../../src/motor/tipos';
import { decidir, envejecer, nuevaVida } from '../../src/sistemas';
import { vivir } from '../ayudas';

describe('motor', () => {
  it('la misma semilla y las mismas decisiones dan la misma vida', () => {
    expect(vivir(77)).toEqual(vivir(77));
    expect(vivir(77)).not.toEqual(vivir(78));
  });

  it('nunca modifica la partida que recibe', () => {
    const antes = nuevaVida(5, 2026);
    const copia = structuredClone(antes);
    envejecer(antes);
    expect(antes).toEqual(copia);
  });

  it('cada avance suma un año', () => {
    const vida = envejecer(nuevaVida(5, 2026));
    expect(vida.anio).toBe(2027);
    expect(edadDe(vida, protagonista(vida))).toBe(1);
  });

  it('no avanza con una decisión pendiente, y sí después de tomarla', () => {
    let vida = nuevaVida(5, 2026);
    while (!vida.datos.sucesos.pendiente) vida = envejecer(vida);
    expect(() => envejecer(vida)).toThrow('decisión');
    expect(() => decidir(vida, 'no-existe')).toThrow();
    const despues = decidir(vida, vida.datos.sucesos.pendiente.opciones.find((o) => !o.no)!.id);
    expect(despues.datos.sucesos.decisiones).toBe(1);
    expect(envejecer(despues).anio).toBe(vida.anio + 1);
    expect(() => decidir(despues, 'a')).toThrow();
  });

  it('no permite seguir después de morir', () => {
    expect(() => envejecer(vivir(3))).toThrow('terminado');
  });

  it('detecta sistemas que se responden sin fin', () => {
    const eco: Sistema = {
      id: 'eco',
      poblar: (ctx) => ctx.emitir('decision.tomada', { opcionId: '' }),
      escucha: { 'decision.tomada': (ctx, d) => ctx.emitir('decision.tomada', d) },
    };
    expect(() => crearMotor([eco]).nuevaVida(1, 2026)).toThrow('no dejan de anunciar');
  });
});
