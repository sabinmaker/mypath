import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { AFICIONES } from '../../src/datos/aficiones';
import { ACCIONES } from '../../src/datos/acciones';
import { FRUTOS } from '../../src/datos/frutos';
import { CUENTA_EN, TEMAS_IDS } from '../../src/datos/redes';
import { LUGARES } from '../../src/dibujos/lugares.mjs';
import { momentosDe } from '../../src/interfaz/momentos';
import { deTexto } from '../../src/guardado/formato';
import type { Mundo } from '../../src/motor/tipos';
import * as juego from '../../src/sistemas';
import { leGusta, motivoNoRegalo, regalosPara } from '../../src/sistemas/bienes';
import { frutosDe, motivoNoFruto } from '../../src/sistemas/ocio';
import { cuentaDe, faltaCobrar, motivoNoMonetizar, motivoNoVerificar } from '../../src/sistemas/redes';
import { motivoNoBuscarOficio } from '../../src/sistemas/trabajo';
import { alquilerCasa, cobroPrevisto, facilidadAlquiler, motivoNoRenta, rangoAlquiler, rentaDe } from '../../src/sistemas/viviendas';
import { amistades } from '../../src/sistemas/vinculos';
import { decidirTodo } from '../decidir';
import { caracterDe } from '../../src/sistemas/caracter';

const abrir = (n = 'con-cosas') => { const m = structuredClone(decidirTodo(deTexto(readFileSync(`pruebas/partidas/${n}.json`, 'utf8')).mundo)); m.datos.dinero.efectivo = 900_000; m.datos.energia.valor = 100; m.datos.sucesos.enActividades = 99; return m; };
const conSuerte = (m: Mundo, i: number) => { const n = structuredClone(m); n.azar = (m.azar + i * 7919) | 0; return n; };
const sinRedes = () => { const m = abrir(); m.datos.redes.cuentas = []; return m; };
/** Una casa tuya, vacía. */
const conCasa = () => { const m = abrir(), o = m.datos.viviendas.ofertas.find((x) => x.estado > 60)!; m.datos.viviendas.tuyas = [{ ...o, id: 900, compra: o.precio, reformas: 0, desde: m.anio - 1, con: null, hipoteca: null, uso: 'vacia', vivida: 0 } as never]; m.datos.noticias.leyes = {}; return m; };
const casa = (m: Mundo) => m.datos.viviendas.tuyas.find((v) => v.id === 900)!;

it('cada afición lleva a algo: los frutos están completos y se consiguen con nivel', () => {
  for (const a of AFICIONES) if (a.id !== 'idiomas') {
    const f = FRUTOS[a.id]!;
    expect(f.length, a.id).toBeGreaterThanOrEqual(2);
    expect(new Set(f.map((x) => x.id)).size, a.id).toBe(f.length);
    for (const x of f) { expect(LUGARES as string[], a.id).toContain(x.lugar); expect(x.bien + x.mal).not.toMatch(/undefined/); }
  }
  const m = abrir(); m.datos.ocio.anios.dibujo = 6; caracterDe(m, m.protagonistaId).habilidades.dibujo = 5;
  expect(motivoNoFruto(m, 'dibujo', 'exposicion')).toBe('Todavía te falta práctica');
  caracterDe(m, m.protagonistaId).habilidades.dibujo = 70;
  expect(frutosDe(m, 'dibujo').ya.map((x) => x.id)).toEqual(['retratos', 'clases']);
  // Con el nivel justo unas veces sale bien y otras no.
  caracterDe(m, m.protagonistaId).habilidades.dibujo = FRUTOS.dibujo!.find((x) => x.id === 'clases')!.nivel;
  let bien = 0, mal = 0;
  for (let i = 0; i < 30; i++) {
    const n = juego.aprovecharAficion(conSuerte(m, i), 'dibujo', 'clases');
    if (n.datos.ocio.frutos?.length) bien++; else mal++;
    expect(motivoNoFruto(n, 'dibujo', 'clases')).toBeTruthy();
    expect(momentosDe(m, n)[0]!.titulo).toBe('Dar clases de pintura');
  }
  expect(bien).toBeGreaterThan(8);
  expect(mal).toBeGreaterThan(1);
});

it('el alquiler lo pones tú: caro tarda y barato se alquila enseguida', () => {
  const m = conCasa(), r = rangoAlquiler(m, casa(m));
  expect(r.minimo).toBeLessThan(r.habitual); expect(r.maximo).toBeGreaterThan(r.habitual); expect(r.ley).toBe(false);
  expect([r.minimo, r.habitual, r.maximo].map((x) => facilidadAlquiler(m, casa(m), x))).toEqual(['Muy fácil', 'Normal', 'Difícil']);
  const vive = (renta: number) => {
    let cobrado = 0, vacios = 0;
    for (let i = 0; i < 12; i++) {
      let n = juego.usarCasa(conSuerte(m, i), 900, 'alquilada', renta);
      for (let k = 0; k < 4; k++) { n = decidirTodo(juego.envejecer(n)); if (!n.datos.viviendas.tuyas.some((v) => v.id === 900 && v.uso === 'alquilada')) break; const linea = n.datos.dinero.cuentas!.lineas.filter((l) => l.concepto === 'Alquileres cobrados').reduce((s, l) => s + l.importe, 0); cobrado += linea / alquilerCasa(n, casa(n)); if (casa(n).inquilino === null) vacios++; }
    }
    return { cobrado: cobrado / 48, vacios };
  };
  const barato = vive(r.minimo), normal = vive(r.habitual), caro = vive(r.maximo);
  expect(caro.vacios).toBeGreaterThan(barato.vacios);
  expect(normal.cobrado).toBeGreaterThan(barato.cobrado);
  expect(normal.cobrado).toBeGreaterThan(0.75);
  expect(caro.cobrado).toBeLessThan(1.35);
  expect(cobroPrevisto(m, casa(m), r.habitual)).toBeLessThan(r.habitual);
}, 120_000);

it('el precio se cambia una vez al año, y una ley baja el máximo', () => {
  const m = conCasa(), r = rangoAlquiler(m, casa(m)), n = juego.usarCasa(m, 900, 'alquilada', r.habitual);
  expect(momentosDe(m, n)[0]!.titulo).toBe('Casa en alquiler');
  casa(n).inquilino = { desde: n.anio };
  let sevan = 0;
  for (let i = 0; i < 20; i++) { const x = juego.cambiarRenta(conSuerte(n, i), 900, r.maximo * 2); expect(rentaDe(x, casa(x))).toBe(r.maximo); expect(motivoNoRenta(x, casa(x))).toContain('Este año'); if (casa(x).inquilino === null) sevan++; }
  expect(sevan).toBeGreaterThan(10);
  expect(casa(juego.cambiarRenta(n, 900, r.minimo)).inquilino).not.toBeNull();
  const pais = m.personas[m.protagonistaId]!.paisId, con = structuredClone(m);
  con.datos.noticias.leyes[pais] = [{ id: 'alquiler-tope', anio: con.anio }] as never;
  const l = rangoAlquiler(con, casa(con));
  expect(l.ley).toBe(true); expect(l.maximo / l.habitual).toBeLessThan(r.maximo / r.habitual);
});

it('los regalos se compran en el momento y cuentan los gustos', () => {
  expect(ACCIONES.some((a) => a.id === 'regalar')).toBe(false);
  const m = abrir(), quien = amistades(m).find((x) => !m.personas[x]!.fallecimiento && !motivoNoRegalo(m, 'rosas', x))!, lista = regalosPara(m, quien);
  expect(lista.length).toBeGreaterThan(8);
  const n = juego.comprarRegalo(m, lista[0]!.id, quien);
  expect(n.datos.dinero.efectivo).toBeLessThan(m.datos.dinero.efectivo);
  expect(n.datos.bienes.objetos).toHaveLength(m.datos.bienes.objetos.length);
  expect(momentosDe(m, n)[0]!.gente).toContain(quien);
  expect(typeof leGusta(m, lista[0]!, quien)).toBe('boolean');
});

it('en las redes se solicita la monetización, la verificación no da pistas y la fama viene detrás', () => {
  for (const t of TEMAS_IDS) expect(CUENTA_EN[t].reduce((n, [, p]) => n + p, 0), t).toBeCloseTo(1);
  const foto = { que: 'retrato', color: 0 } as const;
  let m = juego.abrirCuenta(sinRedes(), 'youtube', 'ana.prueba', 'Ana', foto);
  expect(motivoNoMonetizar(m, 'youtube')).toBe('Todavía no cumples lo que piden');
  // Pedir la insignia se puede siempre; si no llegas, no te dicen qué falta.
  expect(motivoNoVerificar(m, 'youtube')).toBeNull();
  const no = juego.pedirVerificacion(m, 'youtube');
  expect(cuentaDe(no, 'youtube')!.verificada).toBeNull();
  expect(momentosDe(m, no)[0]!.titulo).toContain('Ups');
  m = structuredClone(m);
  Object.assign(cuentaDe(m, 'youtube')!, { seguidores: 2_000_000, desde: m.anio - 4 }); cuentaDe(m, 'youtube')!.total = { publicaciones: 60, vistas: 50_000_000, ingresos: 0 };
  expect(faltaCobrar(m, cuentaDe(m, 'youtube')!)).toEqual([]);
  let si = 0; const con = (falsos: number) => { si = 0; for (let i = 0; i < 40; i++) { const x = conSuerte(m, i); cuentaDe(x, 'youtube')!.falsos = falsos; if (cuentaDe(juego.pedirMonetizacion(x, 'youtube'), 'youtube')!.monetiza) si++; } return si; };
  const limpia = con(0), sucia = con(1_500_000);
  expect(limpia).toBeGreaterThan(20); expect(limpia).toBeLessThan(40); expect(sucia).toBeLessThan(limpia);
  // Una cuenta nueva trae solo a una parte de quien ya te sigue en otra: con dos millones, unas decenas de miles.
  for (let i = 0; i < 6; i++) { const n = cuentaDe(juego.abrirCuenta(conSuerte(m, i), 'instagram', 'ana.otra', 'Ana', foto), 'instagram')!.seguidores; expect(n).toBeGreaterThan(25_000); expect(n).toBeLessThan(180_000); }
});

it('buscar un trabajo concreto lo trae a la lista o te lo dice', () => {
  const m = abrir('solteria');
  let hay = 0, no = 0;
  for (const id of ['camarero', 'enfermero', 'cocinero', 'programador']) if (!motivoNoBuscarOficio(m, id)) for (let i = 0; i < 6; i++) { const n = juego.buscarOficio(conSuerte(m, i), id); if (n.datos.trabajo.ofertas.some((o) => o.oficio === id)) hay++; else { no++; expect(n.datos.trabajo.busco?.oficio).toBe(id); } }
  expect(hay + no).toBeGreaterThan(0);
});

it('jornada completa y clases a la vez: hay que decidir', () => {
  const m = abrir('bachiller'), e = structuredClone(abrir().datos.trabajo.empleo!);
  expect(m.datos.estudios.curso).toBeTruthy();
  m.datos.trabajo.empleo = { ...e, jornada: 'completa' };
  const n = juego.motor.enviar(m, 'estudios.empieza', { etapa: m.datos.estudios.curso!.etapa } as never), p = n.datos.sucesos.pendiente!;
  expect(p.opciones.map((o) => o.id)).toEqual(expect.arrayContaining(['media', 'dejarTrabajo', 'seguir']));
  expect(juego.decidir(n, 'dejarTrabajo').datos.trabajo.empleo).toBeNull();
  expect(juego.decidir(n, 'seguir').datos.trabajo.empleo!.jornada).toBe('completa');
});
