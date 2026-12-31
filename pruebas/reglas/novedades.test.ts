
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { deTexto } from '../../src/guardado/formato';
import { decidirTodo } from '../decidir';
import { natural, sumar } from '../../src/datos/casino';

import { edadDe, persona, protagonista } from '../../src/motor/consultas';

import { conPapel } from '../../src/sistemas/vinculos';
import { complicesPosibles } from '../../src/sistemas/justicia';
import { motivoNoCiegas } from '../../src/sistemas/citas';
import { citaACiegas, cometerDelito, decidir, responderAcoso, envejecer, examinarse, girarRuleta, jugarMano, motor, nuevaVida, repartirCartas, repartirPoker } from '../../src/sistemas';
import { examenTeorico } from '../../src/sistemas/bienes';
import { fichas, motivoNoRepartir } from '../../src/sistemas/casino';

import { tumbaDe } from '../../src/sistemas/despedidas';

import { gemeloDe } from '../../src/sistemas/parentesco';

import { resolver } from '../ayudas';

describe('lo nuevo de la 0.21', () => {
  it('los gemelos nacen el mismo día, y los idénticos comparten cara', () => {
    for (const [parto, iguales] of [['gemelo', true], ['mellizo', false]] as const) {
      const m = nuevaVida(7, 2026, { paisId: 'es', parto }), yo = protagonista(m), otro = gemeloDe(m, yo.id)!;
      expect(otro.nacimiento).toEqual(yo.nacimiento);
      expect(yo.gemelo!.iguales).toBe(iguales);
      if (iguales) { expect(otro.sexo).toBe(yo.sexo); expect(m.datos.aspecto[otro.id]!.ojos).toBe(m.datos.aspecto[yo.id]!.ojos); }
    }
    expect(gemeloDe(nuevaVida(7, 2026, { paisId: 'es', parto: 'solo' }), protagonista(nuevaVida(7, 2026, { paisId: 'es', parto: 'solo' })).id)).toBeFalsy();
  });

  it('en el casino se puede apostar hasta un millón, en los tres juegos y solo si lo tienes', () => {
    const m = structuredClone(decidirTodo(deTexto(readFileSync('pruebas/partidas/con-cosas.json', 'utf8')).mundo)), alta = fichas(m).at(-1)!;
    m.datos.dinero.efectivo = alta * 2; m.datos.energia.valor = 100;
    expect(fichas(m)).toHaveLength(9);
    for (const x of [repartirCartas(m, alta), repartirPoker(m, alta), girarRuleta(m, alta, 'rojo', 0)]) expect(x.datos.dinero.efectivo).toBe(alta * 2 + x.datos.casino.saldo);
    m.datos.dinero.efectivo = alta - 1;
    expect(() => girarRuleta(m, alta, 'rojo', 0)).toThrow('No tienes tanto dinero');
  });

  it('las cuentas del casino cuadran con el dinero', () => {
    let m = resolver(nuevaVida(5, 2026, { paisId: 'es' }));
    while (edadDe(m, protagonista(m)) < 20) m = resolver(envejecer(m));
    m = structuredClone(m); m.datos.dinero.efectivo = 10_000;
    for (let i = 0; i < 12 && !motivoNoRepartir(m, fichas(m)[1]!); i++) { m = repartirCartas(m, fichas(m)[1]!); while (!m.datos.casino.mano!.fin) m = jugarMano(m, 'plantarse'); m = girarRuleta(m, fichas(m)[0]!, 'rojo', 0); }
    expect(m.datos.casino.jugadas).toBeGreaterThan(4);
    expect(m.datos.dinero.efectivo).toBe(10_000 + m.datos.casino.saldo);
    expect(natural([0, 12])).toBe(true);
    expect(sumar([0, 13, 8]).total).toBe(21);
  });

  it('suspender el teórico no da el carné, y cada examen es el mismo aunque se vuelva a abrir', () => {
    let m = resolver(nuevaVida(9, 2026, { paisId: 'es' }));
    while (edadDe(m, protagonista(m)) < 19) m = resolver(envejecer(m));
    m = structuredClone(m); m.datos.dinero.efectivo = 9000;
    const p = examenTeorico(m, 'B');
    expect(examenTeorico(m, 'B')).toEqual(p);
    expect(examinarse(m, 'B', p.map((x) => (x.buena + 1) % 3)).datos.bienes.carnets).not.toContain('B');
  });

  it('quien muere tiene despedida, y sus deudas o su casa se siguen decidiendo después', () => {
    let m = resolver(nuevaVida(22, 2026, { paisId: 'es' }));
    while (edadDe(m, protagonista(m)) < 26) m = resolver(envejecer(m));
    m = structuredClone(m); m.datos.dinero.efectivo = 50_000;
    const padres = protagonista(m).progenitores.filter((id) => !persona(m, id).fallecimiento);
    expect(padres.length).toBeGreaterThan(0);
    for (const personaId of padres) m = motor.enviar(m, 'persona.fallece', { personaId, causa: 'una enfermedad' });
    const origenes = new Set<string>();
    while (m.datos.sucesos.pendiente) { const p = m.datos.sucesos.pendiente; origenes.add(p.sucesoId.split(':')[0]!); m = decidir(m, p.opciones.find((o) => !o.no)!.id); }
    expect(origenes.has('organizar') || origenes.has('entierro')).toBe(true);
    for (const id of padres) expect(tumbaDe(m, id)).toBeTruthy();
  });

  it('el acoso se para pidiendo ayuda, y ningún camino se queda a medias', () => {
    let m = resolver(nuevaVida(33, 2026, { paisId: 'es' }));
    while (edadDe(m, protagonista(m)) < 11) m = resolver(envejecer(m));
    m = structuredClone(m); m.datos.colegio.acoso = { quien: conPapel(m, 'clase')[0]!, desde: m.anio };
    let intentos = 0;
    while (m.datos.colegio.acoso && intentos++ < 8) { m = resolver(responderAcoso(m, 'casa')); m = resolver(envejecer(m)); }
    expect(m.datos.colegio.acoso).toBeNull();
  });

  it('una cita a ciegas, un robo con imprevisto y delatar a quien iba contigo llegan hasta el final', () => {
    let m = resolver(nuevaVida(41, 2026, { paisId: 'es' }));
    while (edadDe(m, protagonista(m)) < 24) m = resolver(envejecer(m));
    m = structuredClone(m);
    for (const p of m.datos.parejas) if ([p.a, p.b].includes(m.protagonistaId) && !p.fin) Object.assign(p, { fin: 'ruptura', hasta: m.anio });
    for (const id of Object.keys(m.datos.vinculos.con)) m.datos.vinculos.con[id]!.cercania = 80;
    m.datos.energia.valor = 100;
    expect(motivoNoCiegas(m)).toBeNull();
    let c = citaACiegas(m), pasos = 0;
    while (c.datos.sucesos.pendiente && pasos++ < 10) c = decidir(c, c.datos.sucesos.pendiente.opciones.findLast((o) => !o.no)!.id);
    expect(c.datos.citas.cita).toBeNull();
    const con = complicesPosibles(m)[0]!, fines = new Set<string>();
    for (let i = 0; i < 80; i++) {
      let x = structuredClone(m); x.azar = i * 7919 + 5;
      x = cometerDelito(x, 'joyeria', 'empresa', undefined, { modo: 'todo', con });
      for (let p = x.datos.sucesos.pendiente; p; p = x.datos.sucesos.pendiente) { fines.add(p.sucesoId.split(':')[0]!); const delata = p.opciones.find((o) => o.id === 'delatar'); if (delata) fines.add('delatar'); x = decidir(x, delata ? 'delatar' : p.opciones[i % 3]?.no ? p.opciones.find((o) => !o.no)!.id : (p.opciones[i % 3] ?? p.opciones[0]!).id); }
      expect(x.datos.justicia.golpe).toBeNull();
      if (x.datos.justicia.condena) expect(x.datos.justicia.botin).toEqual([]);
      if (x.datos.justicia.botin.length) fines.add('botin');
    }
    expect([...fines].sort()).toEqual(expect.arrayContaining(['abogado', 'botin', 'declara', 'delatar', 'golpe']));
  });
});
