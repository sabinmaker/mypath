import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { ACTOS, AREAS, COLORES_PARTIDO, DEBATE, PROMESAS } from '../../src/datos/campana';
import { IDEOLOGIAS } from '../../src/datos/politica';
import { deTexto } from '../../src/guardado/formato';
import { momentosDe } from '../../src/interfaz/momentos';
import * as juego from '../../src/sistemas';
import { AREA_IDS, contarVotos, encuesta, gobiernoTuyo, hayQuePactar, mayoria, motivoNoActo, motivoNoLey, notaGobierno, probabilidadLey } from '../../src/sistemas/campana';
import { probabilidadGanar, tuCargo, tuPartido } from '../../src/sistemas/politica';
import { azarDe } from '../../src/sistemas/aparte';
import type { Mundo } from '../../src/motor/tipos';
import { decidirTodo } from '../decidir';

const lleno = (m: Mundo) => { const x = structuredClone(m); x.datos.energia = { valor: 100, motivos: [], veces: {} }; x.datos.sucesos.enActividades = 60; x.datos.dinero.efectivo = Math.max(x.datos.dinero.efectivo, 900_000); return x; };
const con = (m: Mundo, f: (x: Mundo) => void) => { const x = lleno(m); f(x); return x; };
const partida = decidirTodo(juego.envejecer(decidirTodo(deTexto(readFileSync('pruebas/partidas/pareja.json', 'utf8')).mundo)));
const base = () => lleno(partida);
const dentro = (peso = 90, apoyo = 60) => { const m = base(); return con(juego.afiliarse(m, m.datos.partidos.lista[0]!.id), (x) => { Object.assign(x.datos.politica, { peso, apoyo }); x.datos.partidos.proximas = { local: x.anio + 1, general: x.anio + 1 }; }); };
const manda = (puesto: number, semilla = 0) => con(dentro(), (x) => { x.semilla += semilla; x.datos.politica.cargo = { puesto, desde: x.anio }; x.datos.politica.cargos = [{ puesto, desde: x.anio, hasta: null }]; x.datos.partidos.proximas = { local: x.anio + 9, general: x.anio + 9 }; x.datos.trabajo.empleo = { ...(x.datos.trabajo.empleo ?? {}), oficio: 'politico', puesto, jornada: 'completa', empresa: 'Ayuntamiento', rendimiento: 60, desde: x.anio } as never; });

it('se puede fundar un partido con nombre, color e ideas', () => {
  const m = base(), x = { nombre: 'Gente de aquí', ideologia: 'ecologismo' as const, programa: IDEOLOGIAS.ecologismo.programa.slice(0, 3), color: COLORES_PARTIDO[2]![0] }, n = juego.fundarPartido(m, x), p = tuPartido(n)!;
  expect(p).toMatchObject({ nombre: x.nombre, color: x.color, tuyo: true, escanos: 0 });
  expect(n.datos.partidos.lista).toHaveLength(m.datos.partidos.lista.length + 1);
  expect(n.datos.partidos.lista.reduce((k, q) => k + q.popularidad, 0)).toBeCloseTo(100, 0);
  expect(n.datos.dinero.efectivo).toBeLessThan(m.datos.dinero.efectivo);
  expect(() => juego.fundarPartido(n, x)).toThrow('Ya tienes el tuyo');
  expect(() => juego.fundarPartido(m, { ...x, programa: x.programa.slice(1) })).toThrow('tres ideas');
  // En el tuyo no hay primarias.
  expect(juego.presentarse(con(n, (y) => void (y.datos.partidos.proximas.local = y.anio + 1)), 0).datos.politica.candidatura).toMatchObject({ puesto: 0 });
});

it('con poco peso hay que ganarse la candidatura, y puede salir de las dos maneras', () => {
  const sale = new Set<boolean>();
  for (let s = 0; s < 24; s++) {
    let m = juego.presentarse(con(dentro(16, 30), (x) => { x.azar += s * 7919; }), 0);
    expect(m.datos.politica.primaria!.rivales.length).toBeGreaterThan(1);
    for (const j of s % 2 ? (['militantes', 'discurso', 'acuerdo'] as const) : (['trapos', 'militantes', 'militantes'] as const)) m = juego.jugarPrimaria(lleno(m), j);
    expect(m.datos.politica.primaria).toBeNull();
    sale.add(!!m.datos.politica.candidatura);
  }
  expect(sale.size).toBe(2);
});

it('la campaña mueve las encuestas, tiene un tope de semanas y no regala dinero', () => {
  let m = juego.presentarse(dentro(), 0);
  const antes = probabilidadGanar(m, 0), caja = m.datos.politica.candidatura!.caja!;
  expect(encuesta(m).reduce((n, x) => n + x.voto, 0)).toBeCloseTo(100, 3);
  m = juego.prometer(m, ['aulas', 'baches', 'esperas']);
  expect(() => juego.prometer(m, ['aulas'])).toThrow();
  for (const a of ACTOS) if (!motivoNoActo(lleno(m), a.id)) m = juego.actoCampana(lleno(m), a.id);
  expect(m.datos.politica.candidatura!.semanas).toBe(0);
  expect(m.datos.politica.candidatura!.caja).toBeGreaterThanOrEqual(0); expect(m.datos.politica.candidatura!.caja).toBeLessThan(caja);
  for (let i = 0; i < 3; i++) { const q = DEBATE[m.datos.politica.candidatura!.debate?.preguntas[i] ?? 0]!; m = juego.contestarDebate(m, m.datos.politica.candidatura!.debate ? q.opciones.findIndex((o) => o[1] === Math.max(...q.opciones.map((y) => y[1]))) : 0); }
  expect(() => juego.contestarDebate(m, 0)).toThrow('terminado');
  expect(probabilidadGanar(m, 0)).toBeGreaterThan(antes);
});

it('la noche electoral cuadra siempre: votos, puestos y quién gana', () => {
  let pactos = 0, solas = 0;
  const uno = dentro();
  for (let s = 0; s < 60; s++) for (const puesto of [0, 1, 2, 4, 5]) for (const gana of [true, false]) {
    const m = { ...uno, semilla: uno.semilla + s * 31 }, n = contarVotos({ mundo: m, azar: azarDe(m, `noche${s}`), emitir() {} } as never, puesto, gana), mio = n.filas.find((f) => f.id === m.datos.politica.partidoId)!;
    expect(n.filas.reduce((k, f) => k + f.voto, 0)).toBeCloseTo(100, 0);
    if (n.escanos) expect(n.filas.reduce((k, f) => k + f.escanos, 0)).toBe(n.escanos);
    if ([1, 4, 5].includes(puesto)) expect(n.filas[0] === mio).toBe(gana);
    if (puesto === 0 && gana) expect(mio.escanos).toBeGreaterThan(0);
    if (gana && [1, 4].includes(puesto)) { expect(hayQuePactar(m, n)).toBe(mio.escanos < mayoria(n)); hayQuePactar(m, n) ? pactos++ : solas++; }
  }
  expect(pactos).toBeGreaterThan(10); expect(pactos + solas).toBe(120);
});

it('de la campaña al gobierno, con pactos, sin dejar nada a medias', () => {
  const fin = new Set<string>();
  for (let s = 0; s < 36; s++) for (const puesto of [1, 4]) {
    let m = con(dentro(92, 80), (x) => { x.azar += s * 104729; x.datos.politica.cargos = [{ puesto: puesto === 4 ? 2 : 0, desde: x.anio - 9, hasta: x.anio - 1 }]; if (s % 2) x.datos.partidos.lista[0]!.popularidad = 180; });
    m = juego.presentarse(m, puesto); m = juego.prometer(m, ['aulas']); m.datos.partidos.proximas = { local: m.anio + 1, general: m.anio + 1 };
    const n = juego.envejecer(lleno(m)), ve = momentosDe(m, n);
    if (n.datos.politica.noche) { expect(ve.some((x) => x.titulo === 'Noche electoral')).toBe(true); }
    const quiere = s % 3 === 0 ? 'minoria' : s % 3 === 1 ? 'ceder' : m.datos.partidos.lista.slice(1).map((p) => `con:${p.id}`), z = decidirTodo(n, { 'politica:pacto': quiere }), g = tuCargo(z)?.puesto === puesto;
    expect(z.datos.politica.noche?.pacto).not.toBe('pendiente');
    if (n.datos.politica.noche) fin.add(`${n.datos.politica.noche.pacto ? 'pacto' : 'claro'}-${g}`);
    if (g) { expect(gobiernoTuyo(z)).toBeTruthy(); expect(z.datos.politica.promesas).toHaveLength(1); if (puesto === 4) expect(z.datos.partidos.gobierno).toBe(z.datos.politica.partidoId); }
  }
  expect(fin).toEqual(new Set(['pacto-true', 'pacto-false', 'claro-true', 'claro-false']));
});

it('lo que repartes se nota, y las promesas se cumplen o se pagan', () => {
  const mira = (reparto: number[]) => { let m = con(manda(1), (x) => void (x.datos.politica.promesas = [{ id: 'aulas', desde: x.anio }])); m = juego.repartirPresupuesto(m, Object.fromEntries(AREA_IDS.map((a, i) => [a, reparto[i]!])) as never); m = juego.nombrarEquipo(m, 'cuentas', 0); for (let i = 0; i < 3; i++) { m = decidirTodo(juego.envejecer(lleno(m)), { 'politica:repetir': 'no' }); if (tuCargo(m)?.puesto !== 1) break; } return m; };
  const si = mira([40, 12, 12, 12, 12, 12]), no = mira([0, 20, 20, 20, 20, 20]), nota = (m: Mundo) => m.datos.politica.gobierno?.estado.escuelas;
  if (nota(si) !== undefined && nota(no) !== undefined) expect(nota(si)!).toBeGreaterThan(nota(no)! + 15);
  expect(notaGobierno(gobiernoTuyo(manda(1))!)).toBeGreaterThan(20);
  expect(() => juego.repartirPresupuesto(manda(1), Object.fromEntries(AREA_IDS.map((a) => [a, 20])) as never)).toThrow('100 de 100');
  expect(() => juego.nombrarEquipo(dentro(), 'prensa', 0)).toThrow();
});

it('una ley tuya entra en vigor de verdad, y no se pueden pedir seguidas', () => {
  const sale = new Set<boolean>();
  for (let s = 0; s < 20; s++) { const m = con(manda(4), (x) => { x.azar += s * 7919; }), n = juego.proponerLey(m, 'patio-verde'); expect(probabilidadLey(m, 'patio-verde')).toBeGreaterThan(0.05); sale.add(Object.values(n.datos.noticias.leyes).flat().some((l) => l.id === 'patio-verde')); expect(motivoNoLey(lleno(n))).toMatch(/Podrás proponer/); }
  expect(sale.size).toBe(2);
  expect(motivoNoLey(manda(1))).toMatch(/no se proponen/);
});

it('las fichas de campaña están completas', () => {
  expect(new Set(PROMESAS.map((p) => p.id)).size).toBe(PROMESAS.length);
  for (const p of PROMESAS) expect(AREAS[p.area], p.id).toBeTruthy();
  for (const q of DEBATE) { expect(q.opciones).toHaveLength(3); expect(Math.max(...q.opciones.map((o) => o[1])), q.texto).toBeGreaterThan(0); }
  for (const c of COLORES_PARTIDO) expect(c[0]).toMatch(/^#/);
});
