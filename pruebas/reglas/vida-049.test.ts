import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { deTexto } from '../../src/guardado/formato';
import { momentosDe } from '../../src/interfaz/momentos';
import { edadDe, persona } from '../../src/motor/consultas';
import type { Mundo } from '../../src/motor/tipos';
import * as juego from '../../src/sistemas';
import { motivoNoFamosos } from '../../src/sistemas/citas';
import { famaDeportiva, motivosFama, popularidadDe, tieneFama } from '../../src/sistemas/popularidad';
import { decidirTodo } from '../decidir';

const abrir = (nombre: string) => { const m = deTexto(readFileSync(`pruebas/partidas/${nombre}.json`, 'utf8')).mundo; m.datos.sucesos.pendiente = null; m.datos.energia.valor = 100; return m; };
const con = (m: Mundo, cambia: (x: Mundo) => void) => { const x = structuredClone(m); cambia(x); return x; };

it('la fama de un deportista depende del deporte, de la liga y de su nivel', () => {
  const m = abrir('v17'), alto = famaDeportiva(m);
  expect(alto).toBeGreaterThan(60);
  expect(famaDeportiva(con(m, (x) => { x.datos.atleta.nivel = 60; }))).toBeLessThan(alto - 15);
  expect(famaDeportiva(con(m, (x) => { x.datos.atleta.deporte = 'voleibol'; }))).toBeLessThan(alto - 20);
  expect(famaDeportiva(con(m, (x) => { const { clubId } = x.datos.atleta.equipo!; for (const id of Object.values(x.datos.deportes.ligas).find((l) => l.equipos.includes(clubId!))!.equipos) x.datos.deportes.clubes[id]!.rep = 42; }))).toBeLessThan(alto - 20);
  expect(famaDeportiva(con(m, (x) => { x.datos.atleta.equipo!.tipo = 'amateur'; }))).toBe(0);
  expect(motivosFama(m, m.protagonistaId).map(([t]) => t)).toContain('Tu carrera deportiva');
});

it('una estrella se hace famosa en pocos años, y sale su cuadro', () => {
  let m = con(abrir('v17'), (x) => { x.datos.popularidad.de[x.protagonistaId] = 12; x.datos.popularidad.hito = 0; }), cuadro = false;
  for (let i = 0; i < 4 && !tieneFama(m); i++) { const n = juego.envejecer(decidirTodo(m)); cuadro ||= momentosDe(m, n).some((x) => x.tema === 'Redes y fama' && x.datos?.some(([d]) => d === 'Fama')); m = n; }
  expect(tieneFama(m)).toBe(true); expect(cuadro).toBe(true);
});

it('con un trabajo de empresa se puede sonar de algo, pero no ser famoso', () => {
  let m = con(abrir('solteria'), (x) => { x.datos.popularidad.de[x.protagonistaId] = 0; x.datos.redes.cuentas = []; });
  if (motivosFama(m, m.protagonistaId).length) throw new Error('la partida ya no sirve');
  for (let i = 0; i < 40; i++) m = juego.motor.enviar(m, 'popularidad.cambia', { personaId: m.protagonistaId, puntos: 6 });
  expect(tieneFama(m)).toBe(false); expect(popularidadDe(m)).toBeGreaterThan(20);
});

it('las citas con gente famosa piden tener fama', () => {
  const m = abrir('solteria');
  expect(motivoNoFamosos(m)).toBe('Se abre cuando tengas fama');
  expect(() => juego.buscarCitas(m, true)).toThrow();
  const f = con(m, (x) => { x.datos.popularidad.de[x.protagonistaId] = 70; x.datos.citas.perfil = { busca: 'todo', de: 24, a: 45 } as never; });
  const n = juego.buscarCitas(f, true);
  expect(n.datos.citas.ven.length).toBe(4);
  for (const id of n.datos.citas.ven) { expect(tieneFama(n, id)).toBe(true); expect(edadDe(n, persona(n, id))).toBeGreaterThanOrEqual(18); expect(n.datos.ocupaciones.de[id]?.empleo?.estado).toBe('trabaja'); }
});
