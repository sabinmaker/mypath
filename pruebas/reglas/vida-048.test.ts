import { expect, it } from 'vitest';
import { momentosDe } from '../../src/interfaz/momentos';
import { edadDe, persona, protagonista } from '../../src/motor/consultas';
import type { Mundo } from '../../src/motor/tipos';
import * as juego from '../../src/sistemas';
import { edadPro, enCompeticion, motivoNoProfesional, nivelContrato, nivelDeporte, pruebasPosibles, TOPE_JUGANDO } from '../../src/sistemas/atleta';
import { motivoNoAccion } from '../../src/sistemas/carrera';
import { gastosAnuales, prevision } from '../../src/sistemas/dinero';
import { clubPorId } from '../../src/sistemas/deportes';
import { motivoNoAficion, nivelAficion } from '../../src/sistemas/ocio';
import { motivoNoProyecto } from '../../src/sistemas/trabajo';
import { conPapel } from '../../src/sistemas/vinculos';
import { conPermisos, decidirTodo } from '../decidir';

const vida = (semilla: number, edad: number, sexo: 'mujer' | 'hombre' = 'mujer') => { let m = juego.nuevaVida(semilla, 2026, { sexo, paisId: 'es', talento: 'deporte' }); while (edadDe(m, protagonista(m)) < edad) m = decidirTodo(juego.envejecer(m)); m = structuredClone(m); m.datos.energia.valor = 100; return m; };
const suerte = (m: Mundo, i: number) => { const x = structuredClone(m); x.azar = (m.azar + i * 7919) | 0; return x; };
const conVoley = (m: Mundo) => { for (let i = 0; i < 80; i++) { const x = decidirTodo(juego.elegirDeporte(conPermisos(suerte(m, i)), 'voleibol', 1)); if (x.datos.atleta.deporte === 'voleibol') return structuredClone(x); } throw new Error('No la cogen'); };
const gasto = (m: Mundo, que: string, ingresos = 30_000) => -(gastosAnuales(m, ingresos).find((l) => l.concepto === que)?.importe ?? 0);

it('los gastos no dependen de lo que cobras, sino de tu casa y tu gente', () => {
  const m = vida(31, 25), casa = structuredClone(m); casa.datos.dinero.vivienda = 'familia'; casa.datos.dinero.efectivo = Math.max(0, casa.datos.dinero.efectivo); m.datos.dinero.vivienda = 'alquiler';
  for (const c of ['Alquiler', 'Gastos de la casa', 'Hijos']) expect(gasto(m, c, 300_000)).toBe(gasto(m, c, 20_000));
  expect(prevision(m).lineas.some((l) => /nivel de vida/i.test(l.concepto))).toBe(false);
  // Con tus padres, solo se ayuda en casa, y desde los 18.
  expect(gastosAnuales(casa, 7200).filter((l) => l.concepto !== 'Cuotas').map((l) => l.concepto)).toEqual(['Ayuda en casa']);
  expect(gasto(casa, 'Ayuda en casa', 7200)).toBeLessThan(900); expect(gasto(casa, 'Ayuda en casa', 700_000)).toBe(gasto(casa, 'Ayuda en casa', 70_000));
  const nino = vida(31, 16); expect(gastosAnuales(nino, 1400)).toEqual([]);
});

it('el nivel de un deporte es el mismo como afición, que sube despacio y con tope', () => {
  let m = vida(33, 12);
  for (let i = 0; i < 9; i++) { m = structuredClone(m); m.datos.energia.valor = 100; for (let k = 0; k < 3 && !motivoNoAficion(m, 'voleibol'); k++) m = decidirTodo(juego.practicar(m, 'voleibol')); m = decidirTodo(m); if (i < 8) m = decidirTodo(juego.envejecer(m)); }
  const jugando = nivelAficion(m, 'voleibol');
  expect(jugando).toBeGreaterThan(5); expect(jugando).toBeLessThanOrEqual(TOPE_JUGANDO);
  m = conVoley(m);
  expect(nivelAficion(m, 'voleibol')).toBe(m.datos.atleta.nivel); expect(m.datos.atleta.nivel).toBeGreaterThanOrEqual(jugando - 1);
  // Entrenar sube más que jugar, y las dos suben el mismo número.
  m.datos.energia.valor = 100; m.datos.energia.veces = {}; m.datos.atencion.lesiones = [];
  const jugar = juego.practicar(m, 'voleibol'), entrenar = ['saque', 'recepcion', 'colocacion', 'remate', 'bloqueo'].reduce((x, h) => { const y = decidirTodo(juego.entrenar(x, 'tecnico', h)); y.datos.atencion.lesiones = []; return y; }, m);
  expect(nivelAficion(jugar, 'voleibol')).toBe(jugar.datos.atleta.nivel); expect(jugar.datos.atleta.nivel).toBeGreaterThanOrEqual(m.datos.atleta.nivel);
  expect(entrenar.datos.atleta.nivel).toBeGreaterThan(jugar.datos.atleta.nivel);
  // Aunque cambies de deporte, sigue siendo uno solo.
  m.datos.atleta.deporte = 'tenis'; m.datos.atleta.tecnica.tenis = { saque: 20 };
  expect(nivelAficion(m, 'voleibol')).toBe(nivelDeporte(m, 'voleibol'));
});

it('con 16 años y mucho nivel te hacen contrato, sin irte de casa hasta los 18, y tu equipo es de tu sexo', () => {
  let m = vida(35, 16); m = conVoley(m); m.datos.atencion.lesiones = [];
  expect(edadPro(m, 'voleibol')).toBe(16); expect(edadPro(m, 'mma')).toBe(18);
  expect(pruebasPosibles(m)[0]!.tipo).toBe('cantera');
  for (const t of [m.datos.atleta.tecnica.voleibol!, m.datos.atleta.fisico]) for (const h of Object.keys(t)) t[h] = 88;
  m.datos.atleta.nivel = 66; m.datos.energia.valor = 100; m.datos.energia.veces = {};
  expect(enCompeticion(m)).toBeGreaterThanOrEqual(nivelContrato(m));
  const prueba = pruebasPosibles(m).sort((a, b) => b.posibilidad - a.posibilidad)[0]!; expect(prueba.tipo).toBe('pro');
  for (let i = 0; !m.datos.atleta.ofertas.length && i < 60; i++) { const x = juego.hacerPruebaClub(suerte(m, i), prueba.club.id); if (x.datos.atleta.ofertas.length) m = x; }
  const casa = protagonista(m).ciudadId;
  m = juego.responderClub(m, m.datos.atleta.ofertas[0]!.id, 'aceptar');
  expect(m.datos.atleta.equipo!.tipo).toBe('pro'); expect(m.datos.trabajo.empleo!.sueldo).toBeGreaterThan(0); expect(protagonista(m).ciudadId).toBe(casa);
  const equipo = conPapel(m, 'trabajo'); expect(equipo.length).toBeGreaterThan(0);
  for (const id of equipo) expect(persona(m, id).sexo).toBe('mujer');
  // Quien venía de antes con alguien del otro sexo en el equipo lo ve cambiar al pasar el año.
  m = structuredClone(m); persona(m, equipo[0]!).sexo = 'hombre'; m.datos.atleta.equipo!.hasta = m.anio + 4;
  // Nada de horarios ni propuestas de oficina.
  expect(motivoNoAccion(m, 'condiciones')).toMatch(/compitiendo/); expect(motivoNoAccion(m, 'idea')).toMatch(/compitiendo/); expect(motivoNoProyecto(m)).toMatch(/compitiendo/);
  const antes = m; m = decidirTodo(juego.envejecer(decidirTodo(m)));
  for (const id of conPapel(m, 'trabajo')) expect(persona(m, id).sexo).toBe('mujer');
  const fin = m.datos.atleta.fin!; expect(fin.datos.some(([n]) => n === 'Puesto')).toBe(true);
  const cuadros = momentosDe(antes, m); expect(cuadros.some((x) => x.titulo === fin.titulo || x.frase === 'Otro para la vitrina.' || x.frase.startsWith('Temporada redonda'))).toBe(true);
  while (edadDe(m, protagonista(m)) < 18) m = decidirTodo(juego.envejecer(m));
  const e = m.datos.atleta.equipo; if (e?.tipo === 'pro') { expect(e.menor).toBeUndefined(); expect(protagonista(m).ciudadId).toBe(clubPorId(m, e.clubId).ciudadId ?? casa); }
});

it('en un deporte individual profesional también se dice la edad y el nivel', () => {
  const m = vida(35, 15); m.datos.atleta.deporte = 'tenis'; m.datos.atleta.individual = { circuito: 'aficionado', desde: 2040 };
  expect(motivoNoProfesional(m)).toBe('A partir de los 16 años');
});

it('ganar la lotería sale en un cuadro', () => {
  const m = vida(31, 20), x = structuredClone(m);
  x.datos.loteria = { boletos: 10, ganado: 1_000_000, ultimo: { boletos: 10, premios: [0, 1, 0, 0, 0, 0, 0, 0] } }; x.datos.dinero.efectivo += 1_000_000;
  expect(momentosDe(m, x)[0]!.titulo).toMatch(/lotería/);
  const y = structuredClone(m); y.datos.dinero.registro.push({ anio: y.anio, concepto: 'Lotería', importe: 320_000 });
  expect(momentosDe(m, y)[0]!.datos[0]![1]).toMatch(/320/); expect(momentosDe(m, structuredClone(m))).toEqual([]);
  const z = structuredClone(m); z.datos.loteria = { boletos: 5, ganado: 2, ultimo: { boletos: 5, premios: [0, 0, 0, 0, 0, 0, 0, 1] } }; expect(momentosDe(m, z)).toEqual([]);
});
