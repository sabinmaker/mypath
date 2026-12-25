import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { LANCES_CASA } from '../../src/datos/anfitrion';
import { LANCES_PODCAST } from '../../src/datos/podcast';
import { LANCES_CALLE, LANCES_TRABAJO } from '../../src/datos/rivales';
import { aTexto, deTexto } from '../../src/guardado/formato';
import { edadDe } from '../../src/motor/consultas';
import type { Mundo } from '../../src/motor/tipos';
import * as juego from '../../src/sistemas';
import { invitables, motivoNoFiesta } from '../../src/sistemas/anfitrion';
import { famososDelAnio, invitadosTuyos, motivoNoGrabar, tuPodcast } from '../../src/sistemas/podcast';
import { rivalDe } from '../../src/sistemas/rivales';
import { amistades, vinculoCon } from '../../src/sistemas/vinculos';
import { decidirTodo, textoDe } from '../decidir';

const abrir = (n: string) => { const m = structuredClone(decidirTodo(deTexto(readFileSync(`pruebas/partidas/${n}.json`, 'utf8')).mundo)); m.datos.dinero.efectivo = 600_000; m.datos.energia.valor = 100; return m; };
const otraVez = (m: Mundo, i: number) => { const c = structuredClone(m); c.azar += i * 7919; c.semilla += i * 104729; return c; };

it('una enemistad se vuelve rivalidad, sigue años y puede aparecer en el trabajo', () => {
  const base = abrir('pareja'), id = amistades(base).find((x) => { const e = edadDe(base, base.personas[x]!); return e >= 18 && e < 50; })!;
  Object.assign(vinculoCon(base, id)!, { enemistad: true, cercania: 4 }); vinculoCon(base, id)!.trato.roce = 90; delete vinculoCon(base, id)!.papel;
  let rival = 0, juntos = 0, paz = 0, largo = 0;
  const vistas = new Set<string>();
  for (let i = 0; i < 24; i++) {
    let m = otraVez(base, i);
    for (let k = 0; k < 14 && !m.personas[m.protagonistaId]!.fallecimiento; k++) {
      m = decidirTodo(juego.envejecer(m), {}, vistas);
      const r = rivalDe(m, id);
      if (r) { largo = Math.max(largo, m.anio - r.desde); if (r.trabajo) juntos++; }
      if (k === 6 && r) { rival++; const c = structuredClone(m); const v = vinculoCon(c, id)!; delete v.papel; delete r.trabajo; m = c; m.datos.trabajo.ofertas = []; }
    }
    if (/habéis hecho las paces/.test(textoDe(m))) paz++;
  }
  expect(rival).toBeGreaterThan(8); expect(largo).toBeGreaterThanOrEqual(8); expect(juntos).toBeGreaterThan(0); expect(paz).toBeLessThan(20);
  expect([...vistas].filter((x) => x.startsWith('rivales:')).length).toBeGreaterThan(1);
});

it('en una fiesta en casa se elige a los invitados y cada una acaba a su manera', () => {
  const base = abrir('pareja'), gente = invitables(base);
  expect(gente.length).toBeGreaterThan(3);
  expect(motivoNoFiesta(base, 'cena', 'buena', gente.slice(0, 1))).toContain('dos personas');
  expect(motivoNoFiesta(base, 'cena', 'buena', gente.slice(0, 9))).toMatch(/caben 8|^$/);
  const finales = new Set<string>(), vistas = new Set<string>();
  for (let i = 0; i < 70; i++) {
    const tipo = (['cena', 'juegos', 'barbacoa', 'cumple', 'fieston'] as const)[i % 5]!, m = juego.darFiesta(otraVez(base, i), tipo, (['justa', 'buena', 'lujo'] as const)[i % 3]!, gente.slice(i % 3, (i % 3) + 6));
    expect(m.datos.dinero.efectivo).toBeLessThan(base.datos.dinero.efectivo);
    const d = decidirTodo(m, {}, vistas), t = textoDe(d);
    expect(d.datos.anfitrion!.actual).toBeUndefined();
    for (const x of ['de las que se cuentan', 'Se han ido tarde', 'no ha acabado de arrancar', 'Un desastre.', 'no ha venido nadie']) if (t.includes(x)) finales.add(x);
  }
  expect(finales.size).toBeGreaterThanOrEqual(3);
  const conRival = structuredClone(base), r = gente.find((x) => vinculoCon(base, x)!.cercania < 90 && edadDe(base, base.personas[x]!) >= 14)!;
  conRival.datos.rivales = { de: { [r]: { desde: base.anio - 3, odio: 60 } }, vistas: {} };
  let salon = 0;
  for (let i = 0; i < 15; i++) if (juego.darFiesta(otraVez(conRival, i), 'juegos', 'buena', [r, ...gente.filter((x) => x !== r).slice(0, 3)]).datos.sucesos.pendiente?.sucesoId === 'rival') salon++;
  expect(salon).toBeGreaterThan(2);
});

it('el pódcast crece con los episodios, trae invitados y también líos', () => {
  let m = juego.crearPodcast(abrir('pareja'), 'Sin guion', 'humor');
  expect(famososDelAnio(m)).toEqual(famososDelAnio(m)); expect(famososDelAnio(m)).toHaveLength(3);
  expect(motivoNoGrabar(m, 'solo')).toBeNull();
  const vistas = new Set<string>(), tuyo = invitadosTuyos(m)[0]!;
  for (let k = 0; k < 9; k++) {
    for (const [i, q] of ['famoso:0', tuyo, 'solo', 'famoso:1'].entries()) { m.datos.energia.valor = 100; if (!motivoNoGrabar(m, q)) m = decidirTodo(juego.grabarEpisodio(m, q, (['amable', 'sincero', 'polemico', 'polemico'] as const)[i]!), {}, vistas); }
    expect(motivoNoGrabar(m, 'solo')).toBeTruthy();
    m = decidirTodo(juego.envejecer(m)); m = structuredClone(m); m.datos.dinero.efectivo += 50_000;
    if (!tuPodcast(m)) break;
  }
  const p = tuPodcast(m)!;
  expect(p.episodios).toBeGreaterThan(15); expect(p.oyentes).toBeGreaterThan(1500); expect(p.ultimos).toHaveLength(6);
  expect(vistas.size).toBeGreaterThan(2);
  expect(deTexto(aTexto(m)).mundo).toEqual(m);
  expect(tuPodcast(juego.cerrarPodcast(m))).toBeNull();
});

it('las escenas están bien escritas', () => {
  for (const l of [...LANCES_CASA, ...LANCES_PODCAST, ...LANCES_CALLE, ...LANCES_TRABAJO]) {
    expect(l.opciones.length, l.id).toBeGreaterThanOrEqual(2);
    for (const o of l.opciones) expect(!o.prueba || !!o.mal, l.id).toBe(true);
  }
});
