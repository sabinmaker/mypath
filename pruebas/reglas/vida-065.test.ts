import { expect, test } from 'vitest';
import { momentosDe } from '../../src/interfaz/momentos';
import { cambiosEntre } from '../../src/interfaz/cambios';
import { genteEn } from '../../src/sistemas/visitas';
import { protagonista } from '../../src/motor/consultas';
import type { Mundo } from '../../src/motor/tipos';
import * as juego from '../../src/sistemas';
import { esFamilia, grupoDe, vinculoCon } from '../../src/sistemas/vinculos';
import { paisPorId } from '../../src/datos/paises';
import { cuentaDe, famaInsignias } from '../../src/sistemas/redes';
import { resolver } from '../ayudas';

/** Alguien de 30 años de Uzbekistán que vive en Reino Unido, con toda su gente allí. */
function fuera(): Mundo {
  for (let s = 1; s < 30; s++) {
    let m = resolver(juego.nuevaVida(s, 2026, { paisId: 'uz' }));
    for (let i = 0; i < 30 && !protagonista(m).fallecimiento; i++) m = resolver(juego.envejecer(m));
    m = resolver(m);
    if (protagonista(m).fallecimiento || m.datos.justicia.condena) continue;
    protagonista(m).paisId = 'gb'; protagonista(m).ciudadId = paisPorId('gb').ciudades[0]!.id;
    m.datos.dinero.efectivo = 500_000; m.datos.energia.valor = 100; m.datos.enfermedades.baja = 0; m.datos.sucesos.pendiente = null; m.datos.sucesos.cola = [];
    const familia = genteEn(m, 'uz').filter((id) => esFamilia(m, id));
    if (familia.length < 3) continue;
    for (const id of familia) vinculoCon(m, id)!.cercania = 65;
    return m;
  }
  throw new Error('Ninguna vida sirve');
}
const viaje = { paisId: 'uz', con: 'solo' as const, transporte: 'avion' as const, alojamiento: 'economico' };
const m = fuera(), alli = genteEn(m, 'uz'), v = juego.viajar(m, viaje);

test('al llegar pregunta a quién ves, y quien es solo conocido no cuenta', () => {
  const p = v.datos.sucesos.pendiente!;
  expect(p.origen).toBe('visitas');
  expect(p.opciones[0]!.id).toBe('todos'); expect(p.opciones.at(-1)!.id).toBe('nadie');
  // Con el nombre y lo que es para ti, para reconocer a cada cual.
  for (const o of p.varias!) expect(o.texto).toMatch(/^.+, tu .+/);
  const madre = p.varias!.find((o) => o.texto.endsWith(', tu madre'));
  if (madre) expect(madre.texto).toBe(`${m.personas[madre.id]!.nombre}, tu madre`);
  const x = structuredClone(m), id = alli[0]!;
  vinculoCon(x, id)!.distante = true;
  expect(genteEn(x, 'uz')).not.toContain(id);
  for (const y of alli) if (grupoDe(m, y) === 'amistad') expect(vinculoCon(m, y)!.cercania).toBeGreaterThanOrEqual(55);
});
test('ver a todo el mundo mejora la relación con cada persona, y sale su cuadro', () => {
  const d = juego.decidir(v, 'todos');
  for (const id of alli) { expect(vinculoCon(d, id)!.cercania).toBeGreaterThan(vinculoCon(v, id)!.cercania); expect(vinculoCon(d, id)!.accion).toBe(d.anio); }
  expect(momentosDe(v, d)[0]!.titulo).toBe('De visita');
});
test('se puede ver a varias personas, y solo mejora con ellas', () => {
  const dos = alli.slice(0, 2), d = juego.decidir(v, `ver:${dos.join(',')}`);
  for (const id of alli) { const sube = vinculoCon(d, id)!.cercania > vinculoCon(v, id)!.cercania; expect(sube).toBe(dos.includes(id)); }
  expect(() => juego.decidir(v, 'ver:nadie-conocido')).toThrow();
});
test('ver a una sola persona solo mejora esa relación', () => {
  const id = alli[0]!, d = juego.decidir(v, `ver:${id}`);
  expect(vinculoCon(d, id)!.cercania).toBeGreaterThan(vinculoCon(v, id)!.cercania);
  for (const y of alli) if (y !== id) expect(vinculoCon(d, y)!.cercania).toBe(vinculoCon(v, y)!.cercania);
});
test('no avisar a nadie le duele a quien más te quiere', () => {
  const d = juego.decidir(v, 'nadie');
  expect(alli.some((id) => vinculoCon(d, id)!.cercania < vinculoCon(v, id)!.cercania)).toBe(true);
  expect(momentosDe(v, d)[0]!.titulo).toBe('No has pasado a verles');
});
test('sin nadie allí no pregunta', () => { expect(juego.viajar(m, { ...viaje, paisId: 'is' }).datos.sucesos.pendiente?.origen).not.toBe('visitas'); });

test('verificar una cuenta sube un poco la fama, una sola vez por cuenta, y la sostiene después', () => {
  let x = structuredClone(m);
  for (const red of ['youtube', 'tiktok'] as const) if (!cuentaDe(x, red)) x = juego.abrirCuenta(x, red, `prueba.${red}`, 'Prueba', { que: 'retrato', color: 0 });
  for (const red of ['youtube', 'tiktok'] as const) Object.assign(cuentaDe(x, red)!, { seguidores: 3_000_000, desde: x.anio - 5, total: { publicaciones: 80, vistas: 9_000_000, ingresos: 0 } });
  const yo = x.protagonistaId; x.datos.popularidad.de[yo] = 62;
  let si: Mundo | null = null;
  for (let i = 0; i < 60 && !si; i++) { const y = juego.pedirVerificacion({ ...structuredClone(x), azar: x.azar + i * 977 }, 'youtube'); if (cuentaDe(y, 'youtube')!.verificada) si = y; else expect(y.datos.popularidad.de[yo]).toBe(62); }
  expect(si!.datos.popularidad.de[yo]).toBeGreaterThan(63); expect(si!.datos.popularidad.de[yo]).toBeLessThan(68);
  expect(cambiosEntre(x, si!, yo)!.lista.some((c) => c.clave === 'fama' && c.suma > 0)).toBe(true);
  const una = famaInsignias(si!, yo); cuentaDe(si!, 'tiktok')!.verificada = si!.anio;
  expect(una).toBe(4); expect(famaInsignias(si!, yo)).toBe(6);
});
