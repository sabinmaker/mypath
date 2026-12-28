import fs from 'node:fs';
import { expect, it } from 'vitest';
import { edadDe, persona, protagonista } from '../../src/motor/consultas';
import type { Mundo } from '../../src/motor/tipos';
import { aTexto, deTexto } from '../../src/guardado/formato';
import { contarTestamento, decidir, hacerTestamento, motor, seguirCon } from '../../src/sistemas';
import { legado } from '../../src/sistemas/herencias';
import { hijosDe } from '../../src/sistemas/parentesco';
import { motivoNoRepartir, quitarDelTestamento } from '../../src/sistemas/testamentos';
import { vinculoCon } from '../../src/sistemas/vinculos';
import { recibirCasa } from '../../src/sistemas/viviendas';
import { vivir } from '../ayudas';

/** Alguien de 60 años con dos hijos adultos o más, dinero y una casa. */
const familias: Mundo[] = [];
function familia(n: number): Mundo {
  for (let s = 0; familias.length <= n && s < 60; s++) {
    let m: Mundo | null = null;
    vivir(s, (x) => { if (!m && edadDe(x, protagonista(x)) === 62 && !protagonista(x).fallecimiento && hijosDe(x, x.protagonistaId).filter((h) => !h.fallecimiento && edadDe(x, h) >= 18).length >= 2) m = structuredClone(x); });
    if (!m) continue;
    const y = m as Mundo;
    y.datos.sucesos.pendiente = null; y.datos.sucesos.cola = []; y.datos.herencias.testamento = null; y.datos.dinero.efectivo = 900_000; y.datos.dinero.prestamos = [];
    recibirCasa(y, { tipo: 'piso', metros: 80, zona: 'barrio', estado: 70, ciudadId: protagonista(y).ciudadId, encanto: 1, construida: 1990 }, null);
    if (!familias.some((f) => f.semilla === y.semilla)) familias.push(y);
  }
  return structuredClone(familias[n]!);
}
const suyos = (m: Mundo) => hijosDe(m, m.protagonistaId).filter((h) => !h.fallecimiento && edadDe(m, h) >= 18);
const morir = (m: Mundo) => motor.enviar(m, 'persona.fallece', { personaId: m.protagonistaId, causa: 'causas naturales' });

it('reparte la parte libre entre varios y no deja firmar cuentas que no salen', () => {
  const m = familia(0), [a, b] = suyos(m), t = { partes: [{ para: a!.id, parte: 75 }, { para: 'ong', parte: 25 }], cosas: {} };
  const con = legado(hacerTestamento(m, t)), ley = legado(m), de = (l: typeof con, id: string) => l.find((x) => x.id === id)?.importe ?? 0;
  expect(de(con, a!.id)).toBeGreaterThan(de(con, b!.id));
  expect(de(con, b!.id)).toBeCloseTo((de(ley, b!.id) * 2) / 3, -2);
  expect(con.find((x) => x.nombre === 'Obras benéficas')!.importe).toBeGreaterThan(0);
  expect(motivoNoRepartir(m, { ...t, partes: [{ para: a!.id, parte: 60 }] })).toContain('40 %');
  expect(motivoNoRepartir(m, { ...t, partes: [{ para: a!.id, parte: 100 }, { para: 'ong', parte: 10 }] })).toContain('Te pasas');
  expect(() => hacerTestamento(m, { partes: [{ para: m.protagonistaId, parte: 100 }], cosas: {} })).toThrow();
});

it('si alguien falta, lo suyo pasa a los demás y sigue sumando 100', () => {
  const t = { partes: [{ para: 'x', parte: 33 }, { para: 'y', parte: 33 }, { para: 'ong', parte: 34 }], cosas: { 'casa:1': 'x', 'casa:2': 'y' }, anio: 2060, contado: false };
  const q = quitarDelTestamento(t, 'x')!;
  expect(q.partes.reduce((n, p) => n + p.parte, 0)).toBe(100);
  expect(q.cosas).toEqual({ 'casa:2': 'y' });
  expect(quitarDelTestamento({ ...t, partes: [t.partes[0]!] }, 'x')).toBeNull();
});

it('contarlo duele a quien pierde, y se guarda igual', () => {
  const m = familia(0), [a, b] = suyos(m);
  let y = hacerTestamento(m, { partes: [{ para: a!.id, parte: 100 }], cosas: {} });
  const antes = vinculoCon(y, b!.id)!.cercania;
  y = contarTestamento(y);
  expect(vinculoCon(y, b!.id)!.cercania).toBeLessThan(antes);
  expect(y.datos.herencias.testamento!.contado).toBe(true);
  expect(() => contarTestamento(y)).toThrow('Ya lo saben');
  expect(deTexto(aTexto(y)).mundo).toEqual(y);
});

it('un reparto desigual acaba en pelea a veces, y la casa va a quien dice el testamento', () => {
  let peleas = 0, calma = 0, casas = 0, pleitos = 0;
  for (let i = 0; i < 24; i++) {
    const m = familia(i % 2), [a, b] = suyos(m), dejada = m.datos.viviendas.tuyas.at(-1)!, casa = `casa:${dejada.id}`;
    const firmado = hacerTestamento(m, { partes: [{ para: a!.id, parte: 100 }], cosas: { [casa]: a!.id } });
    firmado.azar = 1000 + i * 7919;
    const muerta = morir(firmado), h = muerta.datos.herencias;
    expect(protagonista(muerta).fallecimiento).toBeTruthy();
    expect(h.lectura.length).toBeGreaterThan(0);
    expect(h.lectura.map((x) => x.texto).join(' ')).not.toMatch(/[{}]|undefined/);
    if (h.pleitos.length) {
      peleas++;
      expect(muerta.datos.sociedad.lazos.some((l) => l.tipo === 'distancia' && [l.a, l.b].includes(a!.id))).toBe(true);
    }
    // Quien pierde se queja siempre, pero no siempre acaba en pelea.
    calma += h.lectura.filter((x) => x.personas.length === 2).length - h.pleitos.length;
    const sigue = seguirCon(muerta, a!.id);
    if (sigue.datos.viviendas.tuyas.some((v) => v.heredada && v.metros === 80 && v.construida === dejada.construida)) casas++;
    // Con quien todavía es menor no hay juicio.
    if (h.pleitos.some((p) => p.b === a!.id && vinculoCon(sigue, p.a) && [p.a, p.b].every((id) => edadDe(sigue, persona(sigue, id)) >= 18))) {
      const d = [sigue.datos.sucesos.pendiente, ...sigue.datos.sucesos.cola].find((x) => x?.sucesoId.startsWith('disputa:'));
      expect(d, 'la pelea te espera').toBeTruthy();
      expect(sigue.datos.despedidas.disputa!.de).toBe(m.protagonistaId);
      pleitos++;
    }
    const otro = seguirCon(muerta, b!.id);
    expect(otro.datos.viviendas.tuyas.some((v) => v.metros === 80 && v.heredada && v.construida === dejada.construida)).toBe(false);
  }
  expect(peleas).toBeGreaterThan(3); expect(calma).toBeGreaterThan(1); expect(casas).toBeGreaterThan(20); expect(pleitos).toBeGreaterThan(0);
});

it('reclamar lo tuyo tiene las tres salidas', () => {
  const m = familia(0), hermano = Object.keys(m.datos.vinculos.con).find((id) => !persona(m, id).fallecimiento)!;
  for (const que of ['aceptar', 'hablar', 'abogados']) {
    const y = motor.enviar(structuredClone(m), 'herencia.disputada', { de: m.protagonistaId, contra: hermano, importe: 50_000, tuya: true }), z = decidir(y, que);
    expect(z.datos.despedidas.disputa).toBeNull();
    expect(z.datos.diario.length).toBeGreaterThan(y.datos.diario.length);
  }
});

it.runIf(process.env.PARTIDA_29)('escribe la partida de referencia', () => {
  const m = familia(0), [a] = suyos(m);
  fs.writeFileSync('pruebas/partidas/v29.json', aTexto(hacerTestamento(m, { partes: [{ para: a!.id, parte: 60 }, { para: 'ong', parte: 40 }], cosas: { [`casa:${m.datos.viviendas.tuyas.at(-1)!.id}`]: a!.id } })));
});
