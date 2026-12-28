import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { COMPETICION } from '../../src/datos/formacion';
import { motivoNoAccion } from '../../src/sistemas/formacion';
import { BOTS } from '../../src/datos/redes';
import { aTexto, deTexto } from '../../src/guardado/formato';
import { momentosDe } from '../../src/interfaz/momentos';
import { protagonista } from '../../src/motor/consultas';
import type { Mundo } from '../../src/motor/tipos';
import * as juego from '../../src/sistemas';
import { motivoNoElegir, motivoNoProbar, motivoNoUnirse, pruebasPosibles } from '../../src/sistemas/atleta';
import { audienciaDe, costeBots, cuentaDe, motivoNoAbrir, motivoNoBots, motivoNoPublicar, reales, riesgoBots } from '../../src/sistemas/redes';
import { conPermisos, decidirTodo } from '../decidir';

const abrir = (n: string) => { const m = structuredClone(decidirTodo(deTexto(readFileSync(`pruebas/partidas/${n}.json`, 'utf8')).mundo)); m.datos.dinero.efectivo = 90_000; m.datos.energia.valor = 100; return m; };
const conCuenta = () => { const m = abrir('con-cosas'); m.datos.redes.cuentas = []; return juego.abrirCuenta(m, 'instagram', 'prueba.bots', 'Prueba', { que: 'gato', color: 0 }); };
const suerte = (m: Mundo, i: number) => { const x = structuredClone(m); x.azar = (m.azar + i * 7919) | 0; return x; };

it('los bots cuestan dinero, suman seguidores y no cuentan como personas', () => {
  const m = conCuenta(), antes = cuentaDe(m, 'instagram')!, gente = audienciaDe(m).total;
  for (const [n] of BOTS) {
    const x = juego.comprarBots(m, 'instagram', n), c = cuentaDe(x, 'instagram')!;
    expect(c.seguidores).toBe(antes.seguidores + n); expect(reales(c)).toBe(antes.seguidores); expect(audienciaDe(x).total).toBe(gente);
    expect(x.datos.dinero.efectivo).toBe(m.datos.dinero.efectivo - costeBots(m, n));
  }
  const riesgos = BOTS.map(([n]) => riesgoBots(antes, n));
  expect([...riesgos].sort((a, b) => a - b)).toEqual(riesgos); expect(riesgos[0]).toBeLessThan(0.25); expect(riesgos.at(-1)).toBeGreaterThan(0.3);
  expect(riesgoBots({ ...antes, seguidores: 2_000_000 }, 10_000)).toBeLessThan(0.1);
  let x = m; for (let i = 0; i < 3; i++) x = juego.comprarBots(x, 'instagram', 1000);
  expect(motivoNoBots(x, 'instagram', 1000)).toMatch(/3 veces/);
  const pobre = structuredClone(m); pobre.datos.dinero.efectivo = 5; expect(motivoNoBots(pobre, 'instagram', 1000)).toMatch(/Necesitas/);
  expect(() => juego.comprarBots(m, 'instagram', 77)).toThrow();
});

it('al acabar el año puede no pasar nada, o te cierran la cuenta y toca empezar de cero', () => {
  const m = juego.comprarBots(conCuenta(), 'instagram', 1_000_000);
  let nada: Mundo | null = null, cierre: Mundo | null = null;
  for (let i = 0; i < 40 && !(nada && cierre); i++) { const x = juego.envejecer(suerte(m, i)), c = cuentaDe(x, 'instagram')!; if (protagonista(x).fallecimiento) continue; if (c.baneada) cierre ??= x; else nada ??= x; }
  const bien = cuentaDe(nada!, 'instagram')!, mal = cuentaDe(cierre!, 'instagram')!;
  expect(bien.seguidores).toBeGreaterThan(500_000); expect(bien.comprados).toBeUndefined(); expect(riesgoBots(bien)).toBe(0);
  expect(mal.seguidores).toBe(0); expect(momentosDe(m, cierre!).some((x) => /cerrado la cuenta/.test(x.titulo))).toBe(true);
  expect(motivoNoPublicar(cierre!, 'instagram', 'foto')).toMatch(/cerrado/); expect(() => juego.volverCuenta(cierre!, 'instagram')).toThrow(); expect(motivoNoAbrir(decidirTodo(cierre!), 'instagram')).toMatch(/año que viene/);
  const luego = decidirTodo(juego.envejecer(decidirTodo(cierre!)));
  expect(motivoNoAbrir(luego, 'instagram')).toBeNull();
  const otra = juego.abrirCuenta(luego, 'instagram', 'otra.vez', 'Otra', { que: 'gato', color: 0 });
  expect(otra.datos.redes.cuentas.filter((c) => c.red === 'instagram')).toHaveLength(1); expect(cuentaDe(otra, 'instagram')!.baneada).toBeUndefined();
  expect(deTexto(aTexto(cierre!)).mundo).toEqual(cierre);
});

it('la competición académica acaba con su cuadro, se gane o se pierda', () => {
  const m = abrir('estudiante'); m.datos.estudios.curso!.notas = [9]; delete m.datos.energia.veces['estudio:competicion'];
  expect(motivoNoAccion(m, 'competicion')).toBeNull();
  const vistos = new Set<string>();
  for (let i = 0; i < 400 && vistos.size < 6; i++) {
    const x = juego.estudiarMas(suerte(m, i), 'competicion'), c = x.datos.formacion.competicion!, cuadro = momentosDe(m, x).filter((y) => y.titulo === COMPETICION[c.puesto].titulo);
    expect(cuadro).toHaveLength(1); expect(cuadro[0]!.datos[0]![1]).toBe(c.nombre); vistos.add(c.puesto);
    if (c.puesto === 'oro') expect(x.datos.estudios.curso!.honores ?? 0).toBeGreaterThan(m.datos.estudios.curso!.honores ?? 0);
  }
  expect(vistos.size).toBe(6);
});

it('desde una cantera se puede probar en otra: si te cogen te cambias y si no, sigues', () => {
  let m = juego.nuevaVida(31, 2026, { sexo: 'mujer', talento: 'deporte' });
  while (m.anio - protagonista(m).nacimiento.anio < 13) m = decidirTodo(juego.envejecer(m));
  m = conPermisos(m);
  expect(motivoNoElegir(m, 'voleibol')).toBeNull();
  for (let i = 0; m.datos.atleta.deporte !== 'voleibol'; i++) { const x = decidirTodo(juego.elegirDeporte(suerte(m, i), 'voleibol', 0)); if (x.datos.atleta.deporte === 'voleibol') m = x; else if (i > 60) throw new Error('No la cogen'); }
  if (!motivoNoUnirse(m)) m = juego.competir(m);
  m = structuredClone(m); m.datos.energia.valor = 100;
  const club = pruebasPosibles(m)[0]!.club.id;
  m.datos.atleta.equipo = { clubId: club, tipo: 'cantera', desde: m.anio - 1, hasta: null, sueldo: 0, confianza: 50 };
  const otras = pruebasPosibles(m); expect(otras.length).toBeGreaterThan(0); expect(otras.some((x) => x.club.id === club)).toBe(false); expect(motivoNoProbar(m)).toBeNull();
  const destino = otras.sort((a, b) => b.posibilidad - a.posibilidad)[0]!.club.id; let si: Mundo | null = null, no: Mundo | null = null;
  for (let i = 0; i < 400 && !(si && no); i++) { const x = juego.hacerPruebaClub(suerte(m, i), destino); if (x.datos.atleta.equipo!.clubId === destino) si ??= x; else no ??= x; }
  expect(no!.datos.atleta.equipo!.clubId).toBe(club); expect(no!.datos.diario.at(-1)!.texto).toMatch(/Sigues en la cantera/);
  expect(si!.datos.atleta.equipo!.tipo).toBe('cantera'); expect(motivoNoProbar(si!)).toMatch(/Acabas de entrar/); expect(si!.datos.diario.some((e) => /dejas la cantera de/.test(e.texto))).toBe(true);
});
