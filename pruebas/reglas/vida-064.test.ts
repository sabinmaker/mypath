import { expect, test } from 'vitest';
import { OBJETOS, objetoPorId, RECUERDOS, TIENDA } from '../../src/datos/objetos';
import { SUCESOS } from '../../src/datos/sucesos';
import { protagonista } from '../../src/motor/consultas';
import * as juego from '../../src/sistemas';
import { decidir, envejecer, motor, tirarObjeto, venderObjeto } from '../../src/sistemas';
import { aniosEnFamilia, motivoNoObjeto } from '../../src/sistemas/bienes';
import { opcionesCorona } from '../../src/sistemas/colegio';
import { accionesCon, vinculoCon } from '../../src/sistemas/vinculos';
import { momentosDe } from '../../src/interfaz/momentos';
import { resolver } from '../ayudas';
import { dibujoObjeto } from '../../src/interfaz/escenas/objetos';

const vida = (semilla: number, anios: number) => { let m = resolver(juego.nuevaVida(semilla, 2026, { paisId: 'es' })); for (let i = 0; i < anios; i++) m = resolver(envejecer(m)); return m; };

test('los recuerdos no se venden, tienen dibujo y los da algún acontecimiento', () => {
  const dan = new Set(['r-corona', ...SUCESOS.flatMap((s) => (s.opciones ?? []).flatMap((o) => o.resultados.map((r) => r.recuerdo))).filter(Boolean)]);
  const m = vida(5, 0);
  for (const r of RECUERDOS) {
    expect([...OBJETOS, ...TIENDA].some((o) => o.id === r.id)).toBe(false);
    expect(motivoNoObjeto(m, r.id)).not.toBeNull();
    expect(dibujoObjeto(r)).not.toMatch(/undefined|NaN/);
    expect(dan.has(r.id)).toBe(true);
  }
  for (const id of dan) expect(objetoPorId(id!).grupo).toBe('Recuerdos');
});

test('los años en familia avanzan, y un recuerdo se puede vender o tirar', () => {
  let m = motor.enviar(vida(7, 15), 'objeto.recibir', { ficha: 'r-corona' });
  const id = m.datos.bienes.objetos.at(-1)!.id, suyo = () => m.datos.bienes.objetos.find((o) => o.id === id)!;
  expect(aniosEnFamilia(m, suyo())).toBe(0);
  m = resolver(envejecer(resolver(m)));
  expect(aniosEnFamilia(m, suyo())).toBe(1);
  expect(venderObjeto(m, id).datos.dinero.efectivo).toBeGreaterThan(m.datos.dinero.efectivo);
  expect(tirarObjeto(m, id).datos.bienes.objetos.some((o) => o.id === id)).toBe(false);
});

test('gana el baile más fácilmente quien tiene más carisma, y la corona se guarda', () => {
  const m = vida(9, 17), poco = structuredClone(m), mucho = structuredClone(m);
  poco.datos.caracter[m.protagonistaId]!.atributos.carisma = 10; mucho.datos.caracter[m.protagonistaId]!.atributos.carisma = 95;
  expect(opcionesCorona(mucho, 'carisma')).toBeGreaterThan(opcionesCorona(poco, 'carisma'));
  // De la votación salen los dos finales, y ganar deja la corona en Patrimonio y en el cuadro.
  const vota = structuredClone(mucho); vota.datos.colegio.baile = { anio: vota.anio, con: null };
  vota.datos.sucesos.pendiente = { origen: 'colegio', sucesoId: 'momento', texto: '', opciones: [{ id: 'bailar', texto: '' }] } as never;
  const finales = new Set<boolean>();
  for (let i = 0; i < 60; i++) {
    const antes = decidir({ ...structuredClone(vota), azar: vota.azar + i * 7919 }, 'bailar');
    expect(antes.datos.sucesos.pendiente!.sucesoId).toBe('corona');
    const x = decidir(antes, 'saludar'), gana = x.datos.bienes.objetos.some((o) => o.ficha === 'r-corona');
    if (gana) expect(momentosDe(antes, x)[0]!.objeto).toBe('r-corona');
    finales.add(gana);
  }
  expect(finales.size).toBe(2);
});

test('un rollo solo se puede proponer entre mayores de edad', () => {
  for (const [semilla, anios] of [[11, 15], [12, 17], [13, 17]] as const) {
    const m = vida(semilla, anios);
    if (protagonista(m).fallecimiento) continue;
    for (const id of Object.keys(m.datos.vinculos.con)) {
      vinculoCon(m, id)!.cercania = 90;
      expect(accionesCon(m, id).some((a) => a.id.startsWith('intimidad'))).toBe(false);
    }
  }
});

test('proponer un rollo a una amistad adulta: puede salir bien o mal, y si no, baja la relación', () => {
  const base = vida(3, 24), yo = protagonista(base), id = Object.keys(base.datos.vinculos.con).find((x) => { vinculoCon(base, x)!.cercania = 80; vinculoCon(base, x)!.quimica = 70; return accionesCon(base, x).some((a) => a.id === 'intimidad'); });
  expect(yo.fallecimiento).toBeFalsy(); expect(id).toBeDefined();
  const bajan = [];
  for (let i = 0; i < 60; i++) { const x = juego.actuar({ ...structuredClone(base), azar: base.azar + i * 7919 }, id!, 'intimidad'); bajan.push(vinculoCon(x, id!)!.cercania < 80); }
  expect(bajan).toContain(true);
});

test('el baile de fin de curso sale en unas vidas sí y en otras no', () => {
  let m = resolver(juego.nuevaVida(1, 2026, { paisId: 'es' }));
  const ultimo = (x: typeof m) => { const c = x.datos.estudios.curso; return c?.etapa === 'bach' && c.anio === c.de; };
  let antes = m;
  for (let s = 1; s < 15 && !ultimo(m); s++) { m = resolver(juego.nuevaVida(s, 2026, { paisId: 'es' })); for (let i = 0; i < 20 && !ultimo(m); i++) { antes = m; m = resolver(envejecer(m)); } }
  expect(ultimo(m)).toBe(true);
  let bailes = 0;
  for (let i = 0; i < 100; i++) if (envejecer({ ...structuredClone(antes), azar: antes.azar + i * 7919 }).datos.colegio.baile) bailes++;
  expect(bailes).toBeGreaterThan(20); expect(bailes).toBeLessThan(60);
});
