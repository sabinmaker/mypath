import { describe, expect, it } from 'vitest';
import * as juego from '../../src/sistemas';
import type { Mundo } from '../../src/motor/tipos';
import { edadDe, protagonista } from '../../src/motor/consultas';
import { felicidadDe } from '../../src/sistemas/animo';
import { dueloDe, enDuelo, penaPor, riesgoDepresion } from '../../src/sistemas/duelo';
import { expediente } from '../../src/sistemas/enfermedades';
import { momentosDe } from '../../src/interfaz/momentos';
import { parentesco } from '../../src/sistemas/parentesco';
import { trasladar } from '../../src/sistemas/residencia';
import { ARTES } from '../../src/datos/obras';
import { caracterDe } from '../../src/sistemas/caracter';
import { motivoNoObra } from '../../src/sistemas/obras';
import { motivoNoProponer, probabilidadMural } from '../../src/sistemas/pintor';
import { resolver } from '../ayudas';

const crecer = (semilla: number, hasta: number) => { let m = juego.nuevaVida(semilla, 2026, { paisId: 'es' }); while (edadDe(m, protagonista(m)) < hasta && !protagonista(m).fallecimiento) m = resolver(juego.envejecer(m)); return m; };
const pariente = (m: Mundo, que: RegExp) => Object.keys(m.datos.vinculos.con).find((id) => !m.personas[id]!.fallecimiento && que.test(parentesco(m, m.protagonistaId, id) ?? ''))!;
const con = (m: Mundo, id: string, cercania: number, felicidad = 80) => { const n = structuredClone(m); n.datos.vinculos.con[id]!.cercania = cercania; n.datos.animo[n.protagonistaId]!.valor = felicidad; return n; };
const matar = (m: Mundo, id: string) => juego.motor.enviar(m, 'persona.fallece', { personaId: id, causa: 'un infarto' });

describe('perder a alguien', () => {
  const m = crecer(3, 14), abuelo = pariente(m, /^abuel/), madre = pariente(m, /^(madre|padre)$/);

  it('duele según quién era y cómo os llevabais', () => {
    expect([90, 50, 20].map((c) => penaPor(con(m, abuelo, c), abuelo))).toEqual([35, 15, 3]);
    expect([90, 50, 20].map((c) => penaPor(con(m, madre, c), madre))).toEqual([45, 20, 5]);
  });

  it('se ve en su cuadro y en la felicidad', () => {
    const a = con(m, abuelo, 90), d = matar(a, abuelo), cuadro = momentosDe(a, d)[0]!;
    expect(felicidadDe(d, d.protagonistaId)).toBe(45);
    expect(cuadro.titulo).toMatch(/^Ha muerto/);
    expect(cuadro.datos).toContainEqual(['Tu felicidad', '−35, porque estabais muy unidos']);
    expect(enDuelo(d)?.meses).toBe(24);
  });

  it('despedirse nunca alegra, y hablar une a los que quedan', () => {
    const a = con(m, abuelo, 90); let d = matar(a, abuelo); const antes = felicidadDe(d, d.protagonistaId);
    const pend = () => d.datos.sucesos.pendiente;
    expect(pend()?.sucesoId).toBe(`entierro:${abuelo}`);
    d = juego.decidir(d, 'hablar');
    d = juego.decidir(d, pend()!.opciones[0]!.id);
    expect(felicidadDe(d, d.protagonistaId)).toBeLessThanOrEqual(antes);
  });

  it('el duelo frena la mejora y se acaba', () => {
    let d = resolver(matar(con(m, madre, 95), madre)); const pena = felicidadDe(d, d.protagonistaId);
    d = resolver(juego.envejecer(d));
    expect(felicidadDe(d, d.protagonistaId)).toBeLessThan(pena + 22);
    for (let i = 0; i < 3; i++) d = resolver(juego.envejecer(d));
    expect(dueloDe(d)?.de === madre).toBe(false);
  });
});

describe('la depresión', () => {
  it('sale según la felicidad, y por encima de 35 es imposible', () => {
    expect([80, 36, 35, 20, 19, 10, 9, 0].map(riesgoDepresion)).toEqual([0, 0, 0.1, 0.1, 0.25, 0.25, 0.5, 0.5]);
    const base = crecer(3, 20), yo = base.protagonistaId, tras = (felicidad: number) => { let n = 0; for (let i = 0; i < 60; i++) { const x = structuredClone(base); x.datos.enfermedades.de[yo] = { activas: [], pasadas: [], secuelas: [] }; x.datos.animo[yo]!.valor = felicidad; (x as { azar?: number }).azar = 1000 + i * 7919; const y = juego.envejecer(x); if (expediente(y, yo).activas.some((d) => d.id === 'depresion')) { n++; if (n === 1) expect(momentosDe(x, y).some((q) => q.titulo === 'Tienes depresión')).toBe(true); } } return n; };
    expect(tras(80)).toBe(0);
    const honda = tras(4);
    expect(honda).toBeGreaterThan(15); expect(honda).toBeLessThan(45);
  });
});

it('un cuadro ya vendido no vuelve a anunciarse', () => {
  const m = structuredClone(crecer(3, 20)), d = m.datos.escena.pintor;
  d.cuadros.push({ id: d.siguiente++, titulo: 'Marea baja', tema: 'Naturaleza', anio: m.anio, critica: 50 });
  const vendido = juego.motor.enviar(m, 'pintor.vender', { id: d.siguiente - 1 }), tras = juego.motor.enviar(vendido, 'diario.anotar', { texto: 'Has publicado algo.' });
  expect(momentosDe(m, vendido)[0]?.titulo).toBe('Has vendido un cuadro');
  expect(momentosDe(vendido, tras).some((x) => x.titulo === 'Has vendido un cuadro')).toBe(false);
});

it('quien vuelve contigo a su país deja de vivir fuera', () => {
  const m = structuredClone(crecer(3, 20)), id = pariente(m, /^(madre|padre)$/), casa = m.personas[id]!.ciudadId;
  trasladar(m, [id], 'de-berlin'); m.datos.emigracion.fuera[id] = { casa, desde: m.anio };
  trasladar(m, [id], 'de-berlin'); expect(m.datos.emigracion.fuera[id]).toBeDefined();
  trasladar(m, [id], casa); expect(m.datos.emigracion.fuera[id]).toBeUndefined();
});

it('un mural necesita que alguien deje la pared', () => {
  const m = structuredClone(crecer(3, 20)), p = m.datos.escena.pintor;
  m.datos.escena.dedicado.artista = m.anio; caracterDe(m, m.protagonistaId).habilidades.dibujo = 60; m.datos.energia.valor = 100;
  expect(motivoNoObra(m, 'artista', 'mural')).toBe('Nadie te ha dejado una pared');
  expect(motivoNoProponer(m, 'ayuntamiento')).toContain('Solo si ya eres artista');
  expect(probabilidadMural(m, 'comercio')).toBeLessThan(0.3);
  // Con la misma situación, unas veces dicen que sí y casi todas que no.
  let si = 0, bien: Mundo | null = null, mal: Mundo | null = null;
  for (let i = 0; i < 300; i++) { const x = juego.proponerMural({ ...m, azar: m.azar + i * 7919 }, 'comercio'); if (x.datos.escena.pintor.mural) { si++; bien = x; } else mal = x; }
  expect(si).toBeGreaterThan(20); expect(si).toBeLessThan(120);
  expect(momentosDe(m, mal!)[0]?.titulo).toBe('Te han dicho que no');
  expect(motivoNoProponer(mal!, 'comercio')).toBe('Este año ya lo has pedido');
  expect(momentosDe(m, bien!)[0]?.titulo).toBe('Tienes un mural por pintar');
  const { paga } = bien!.datos.escena.pintor.mural!, listo = structuredClone(bien!); listo.datos.energia.valor = 100; listo.datos.popularidad.de[m.protagonistaId] = 90;
  const hecho = juego.crearObra(listo, 'artista', 'mural', 'Fruta', ARTES.artista.generos[0]!);
  expect(hecho.datos.obras.hechas.at(-1)!.dinero).toBe(paga);
  expect(hecho.datos.escena.pintor.mural).toBeUndefined();
  expect(motivoNoObra(hecho, 'artista', 'mural')).toBe('Nadie te ha dejado una pared');
  // Si te lo ofrecen, hasta que digas que sí no es tuyo.
  p.mural = { quien: 'colegio', paga: 900, hasta: m.anio + 1, ofrecen: true };
  expect(motivoNoObra(m, 'artista', 'mural')).toBe('Nadie te ha dejado una pared');
  const acepta = juego.motor.enviar(m, 'decision.respondida', { origen: 'pintor', sucesoId: 'mural', opcionId: 'si' });
  expect(motivoNoObra(acepta, 'artista', 'mural')).toBeNull();
});
