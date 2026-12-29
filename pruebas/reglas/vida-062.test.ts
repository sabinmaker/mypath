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
import { descripcionReal } from '../../src/sistemas/corona';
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
  // La creatividad ayuda, y el ayuntamiento siempre es el más difícil.
  const crea = structuredClone(m); caracterDe(crea, m.protagonistaId).atributos.creatividad = 95; caracterDe(m, m.protagonistaId).atributos.creatividad = 50;
  expect(probabilidadMural(crea, 'comercio')).toBeGreaterThan(probabilidadMural(m, 'comercio'));
  expect(probabilidadMural(m, 'colegio')).toBeGreaterThan(probabilidadMural(m, 'ayuntamiento'));
  let si = 0, bien: Mundo | null = null, mal: Mundo | null = null;
  for (let i = 0; i < 300; i++) { const x = juego.proponerMural({ ...m, azar: m.azar + i * 7919 }, 'comercio'); if (x.datos.escena.pintor.mural) { si++; bien = x; } else mal = x; }
  expect(si).toBeGreaterThan(130); expect(si).toBeLessThan(230);
  expect(momentosDe(m, mal!)[0]?.titulo).toBe('Te han dicho que no');
  expect(motivoNoProponer(mal!, 'comercio')).toBe('Este año ya se lo has pedido');
  // A cada uno se le pregunta por su lado.
  mal!.datos.escena.pintor.escalon = 1; mal!.datos.energia.valor = 100;
  expect(motivoNoProponer(mal!, 'colegio')).toBeNull();
  expect(momentosDe(mal!, juego.proponerMural(mal!, 'colegio'))[0]?.titulo).toMatch(/dicho que no|mural por pintar/);
  expect(momentosDe(m, bien!)[0]?.titulo).toBe('Tienes un mural por pintar');
  const { paga } = bien!.datos.escena.pintor.mural!.opciones![0]!, listo = juego.decidir(bien!, '0'); listo.datos.energia.valor = 100; listo.datos.popularidad.de[m.protagonistaId] = 90;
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

it('quien dibuja regular no llega a consagrado aunque tenga todo lo demás', () => {
  const de = (nivel: number) => { const m = structuredClone(crecer(3, 20)), p = m.datos.escena.pintor; m.datos.escena.dedicado.artista = m.anio; Object.assign(p, { nombre: 100, vendidos: 50, exposiciones: 20, museos: 3, ultimo: m.anio }); m.datos.energia.valor = 100;
    let x = m; for (let i = 0; i < 6; i++) { caracterDe(x, x.protagonistaId).habilidades.dibujo = nivel; x.datos.escena.pintor.nombre = 100; x.datos.escena.pintor.cuadros = [90, 90, 90, 90].map((critica, j) => ({ id: 900 + i * 4 + j, titulo: 'P', tema: 'Paisaje', anio: x.anio, critica })); x = structuredClone(juego.motor.enviar(x, 'pintor.vender', { id: 900 + i * 4 })); }
    return x.datos.escena.pintor.escalon; };
  expect([25, 40, 50, 65, 80].map(de)).toEqual([0, 1, 1, 2, 3]);
});

it('de la realeza se dice de qué país es', () => {
  const m = structuredClone(crecer(3, 20)), id = pariente(m, /^madre$/), en = (paisId: string, delante: number, abuelos = false) => { m.datos.realeza.casa = { paisId, nombre: 'Arlén', raiz: id, delante: Array.from({ length: delante }, (_, i) => ({ nombre: 'Teodoro', sexo: 'hombre' as const, nacio: 1950 + i })), abuelos }; return descripcionReal(m, id); };
  expect(descripcionReal(m, id)).toBeNull();
  expect(en('gb', 2)).toBe('Es la princesa del Reino Unido, de la Casa de Arlén');
  expect(en('nl', 1)).toBe('Es la princesa heredera de los Países Bajos, de la Casa de Arlén');
  expect(en('es', 0)).toBe('Es la reina de España, de la Casa de Arlén');
  expect(en('jp', 0)).toBe('Es la emperatriz de Japón, de la Casa de Arlén');
});
