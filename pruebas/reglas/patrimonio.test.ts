import { readFileSync, writeFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { ACTIVOS } from '../../src/datos/inversiones';
import { DILEMAS, NEGOCIOS } from '../../src/datos/negocios';
import { OBJETOS } from '../../src/datos/objetos';
import { VEHICULOS } from '../../src/datos/vehiculos';
import { aTexto, deTexto } from '../../src/guardado/formato';
import { edadDe, persona, protagonista } from '../../src/motor/consultas';
import type { Mundo } from '../../src/motor/tipos';
import {
  abrirNegocio, cancelarHipoteca, cerrarNegocio, comprarCasa, comprarObjeto, comprarVehiculo, decidir, desinvertir, envejecer, hacerTestamento, invertir, motor, nuevaVida, reformarCasa, regalarObjeto, revisarVehiculo, venderCasa, venderNegocio, venderObjeto, venderVehiculo,
} from '../../src/sistemas';
import { aQuienRegalar, tiendasDe, valorObjeto } from '../../src/sistemas/bienes';
import { loQueTienes, patrimonioNeto } from '../../src/sistemas/dinero';
import { legado } from '../../src/sistemas/herencias';
import { hijosDe, parejaActual } from '../../src/sistemas/parentesco';
import { valorCoche } from '../../src/sistemas/riqueza';
import { antiguedad, motivoNoComprar, recibirCasa, valorCasa } from '../../src/sistemas/viviendas';
import { vivir } from '../ayudas';

function adulto(semilla = 3, edad = 30, efectivo = 2_000_000): Mundo {
  let m = nuevaVida(semilla, 2026);
  while (edadDe(m, protagonista(m)) < edad) { const p = m.datos.sucesos.pendiente; m = p ? decidir(m, p.opciones.find((o) => !o.no)!.id) : envejecer(m); }
  // Lo que haya pendiente se contesta: si solo se borra, quien lo planteó puede volver a preguntar.
  while (m.datos.sucesos.pendiente) m = decidir(m, m.datos.sucesos.pendiente.opciones.findLast((o) => !o.no)!.id);
  // Y aquí no interrumpe nada al salir de compras.
  m.datos.sucesos.enActividades = 60;
  m.datos.dinero.efectivo = efectivo;
  m.datos.dinero.prestamos = [];
  m.datos.bienes.carnets = ['AM', 'A', 'B', 'barco', 'avion', 'helicoptero'];
  m.datos.bienes.objetos = [];
  return m;
}

it('comprar y revender en el momento siempre pierde dinero', () => {
  const m = adulto(3, 30, 900_000_000), antes = patrimonioNeto(m), final = (x: Mundo) => x.datos.dinero.efectivo;
  const pierde = (x: Mundo, que: string) => { expect(final(x), que).toBeLessThan(antes); expect(x.datos.sucesos.pendiente).toBeNull(); };
  for (const o of OBJETOS) { const x = comprarObjeto(m, o.id); pierde(venderObjeto(x, x.datos.bienes.objetos.at(-1)!.id), o.id); }
  for (const v of tiendasDe(m).flatMap((t) => t.modelos.map((id) => ({ id })))) { const x = comprarVehiculo(m, v.id, null, 'terceros'); pierde(venderVehiculo(x, x.datos.bienes.vehiculos.at(-1)!.id), v.id); }
  for (const u of m.datos.bienes.usados) {
    let x = comprarVehiculo(m, u.modelo, u.id, 'terceros');
    const { id } = x.datos.bienes.vehiculos.at(-1)!;
    pierde(venderVehiculo(x, id), u.modelo);
    // Tampoco sirve arreglarlo para revenderlo.
    while (x.datos.bienes.vehiculos.at(-1)!.estado <= 82) x = revisarVehiculo(x, id);
    pierde(venderVehiculo(x, id), `${u.modelo} arreglado`);
  }
  for (const o of m.datos.viviendas.ofertas) {
    let x = comprarCasa(m, { ofertaId: o.id, entrada: 1, plazo: 20, uso: 'inversion', aMedias: false });
    const { id, estado } = x.datos.viviendas.tuyas.at(-1)!;
    pierde(venderCasa(x, id), `casa de ${o.precio}`);
    if (estado < 90) { x = reformarCasa(x, id, 'integral'); pierde(venderCasa(x, id), 'casa reformada'); }
  }
  for (const a of ACTIVOS.filter((y) => !['pensiones', 'ahorro'].includes(y.tipo))) pierde(desinvertir(invertir(m, a.id, 10_000), a.id, 1), a.id);
  for (const n of NEGOCIOS.filter((y) => !y.pide)) { const x = abrirNegocio(m, n.id, ''), { id } = x.datos.empresas.tuyas[0]!; pierde(venderNegocio(x, id), n.id); pierde(cerrarNegocio(x, id), n.id); }
});

it('los años malos existen en todo lo que puede dar mucho', () => {
  const vistos: Record<string, number[]> = {};
  for (let s = 0; s < 6; s++) { let m = nuevaVida(s, 2026); while (!protagonista(m).fallecimiento) { const p = m.datos.sucesos.pendiente; if (p) { m = decidir(m, p.opciones.find((o) => !o.no)!.id); continue; } m = envejecer(m); for (const a of ACTIVOS) if (m.datos.mercado.cambio[a.id] !== undefined) (vistos[a.id] ??= []).push(m.datos.mercado.cambio[a.id]!); } }
  for (const a of ACTIVOS) {
    const l = vistos[a.id]!, media = l.reduce((n, x) => n + x, 0) / l.length;
    if (media > 0.01) expect(Math.min(...l), a.id).toBeLessThan(-0.03);
    if (a.tipo === 'accion' || a.tipo === 'cripto') expect(Math.min(...l), a.id).toBeLessThan(-0.2);
  }
}, 60_000);

it('una hipoteca se paga entera y desaparece al vender', () => {
  let m = adulto(7, 30, 90_000);
  Object.assign(m.datos.bienes, { objetos: [], vehiculos: [] });

  m.datos.trabajo.empleo = { oficio: 'x', puesto: 0, sueldo: 60_000, jornada: 'completa', fijo: true, empresa: 'X', desde: 2020 } as never;
  const compra = m.datos.viviendas.ofertas.map((o) => ({ ofertaId: o.id, entrada: 0.2, plazo: 15, uso: 'hogar' as const, aMedias: false })).find((c) => !motivoNoComprar(m, c));
  expect(compra).toBeDefined();
  m = comprarCasa(m, compra!);
  const v = m.datos.viviendas.tuyas[0]!;
  expect(m.datos.dinero.vivienda).toBe('propia');
  // Con su cuota y su interés, en quince años no queda nada.
  let debe = v.hipoteca!.pendiente;
  for (let i = 0; i < 15; i++) debe = debe * (1 + v.hipoteca!.interes) - v.hipoteca!.cuota;
  expect(Math.abs(debe)).toBeLessThan(50);
  const vendida = venderCasa(m, v.id);
  expect(vendida.datos.viviendas.tuyas).toHaveLength(0);
  // Puede que por su vida ya tuviera otras cosas: lo que no puede quedar es la casa ni su deuda.
  expect(loQueTienes(vendida).casas).toBe(0);
  expect(patrimonioNeto(vendida)).toBe(Math.round(vendida.datos.dinero.efectivo + Object.values(loQueTienes(vendida)).reduce((a, b) => a + b, 0)));
  expect(() => venderCasa(vendida, v.id)).toThrow('no es tuya');
  m.datos.dinero.efectivo = 1e6;
  expect(cancelarHipoteca(m, v.id).datos.viviendas.tuyas[0]!.hipoteca).toBeNull();
  expect(motivoNoComprar(adulto(3, 30, 5000), compra!)).toBeTruthy();
});

const total = (m: Mundo) => patrimonioNeto(m) + Object.entries(m.datos.riqueza).reduce((n, [id, r]) => n + (persona(m, id).fallecimiento ? 0 : r.ahorros + (r.casa ? valorCasa(m, r.casa) - r.casa.debe : 0) + (r.coche ? valorCoche(m, id, r.coche) : 0) + (r.acciones?.valor ?? 0)), 0);
const morir = (m: Mundo, id: string) => motor.enviar(m, 'persona.fallece', { personaId: id, causa: 'causas naturales' });

it('una herencia reparte lo que había, ni más ni menos', () => {
  let probadas = 0;
  for (const semilla of [1, 2, 3, 5, 8, 13]) {
    const m = adulto(semilla, 30, 1000);
    for (const id of protagonista(m).progenitores) {
      if (persona(m, id).fallecimiento) continue;
      Object.assign(m.datos.riqueza[id]!, { ahorros: 90_000, casa: null, coche: null, acciones: undefined, deudas: undefined });
      m.datos.sucesos.pendiente = null;
      const despues = morir(m, id);
      // Los recuerdos de familia no estaban contados antes.
      const recuerdos = despues.datos.bienes.objetos.filter((o) => o.de).reduce((n, o) => n + valorObjeto(o), 0) - m.datos.bienes.objetos.filter((o) => o.de).reduce((n, o) => n + valorObjeto(o), 0);
      expect(Math.abs(total(m) - total(despues) + recuerdos), `semilla ${semilla}`).toBeLessThan(5);
      expect(despues.datos.herencias.recibido.length).toBe(m.datos.herencias.recibido.length + 1);
      expect(despues.datos.riqueza[id]).toBeUndefined();
      probadas++;
    }
  }
  expect(probadas).toBeGreaterThan(5);
});

it('lo tuyo se reparte entero, y el testamento decide solo la parte libre', () => {
  let conHijos = 0;
  for (let s = 0; s < 14; s += 2) {
    let ultimo: Mundo | null = null;
    vivir(s, (m) => { if (edadDe(m, protagonista(m)) === 60 && !protagonista(m).fallecimiento) ultimo = m; });
    if (!ultimo) continue;
    let m = structuredClone(ultimo as Mundo);
    m.datos.sucesos.pendiente = null; m.datos.herencias.testamento = null; m.datos.dinero.efectivo = 300_000;
    const hijos = hijosDe(m, m.protagonistaId).filter((h) => !h.fallecimiento);
    m = hacerTestamento(m, { partes: [{ para: 'ong', parte: 100 }], cosas: {} });
    const reparto = legado(m), neto = Math.max(0, patrimonioNeto(m));
    expect(reparto.reduce((n, x) => n + x.importe, 0)).toBe(neto);
    const ong = reparto.find((x) => x.nombre === 'Obras benéficas')!.importe;
    expect(Math.abs(ong - (hijos.length ? neto / 3 : neto))).toBeLessThan(5);
    if (hijos.length) conHijos++;
    const muerta = morir(m, m.protagonistaId);
    expect(muerta.datos.herencias.dejado!.reduce((n, x) => n + x.importe, 0)).toBe(neto);
  }
  expect(conHijos).toBeGreaterThan(0);
}, 120_000);

it('al separarse no se crea ni se pierde dinero', () => {
  let probadas = 0;
  for (let s = 0; s < 40 && probadas < 4; s += 2) {
    let boda: Mundo | null = null;
    vivir(s, (m) => { const p = parejaActual(m, m.protagonistaId); if (!boda && p?.tipo === 'matrimonio' && !protagonista(m).fallecimiento) boda = m; });
    if (!boda) continue;
    const m = structuredClone(boda as Mundo), p = parejaActual(m, m.protagonistaId)!, ella = p.a === m.protagonistaId ? p.b : p.a;
    m.datos.sucesos.pendiente = null;
    // Aquí solo se mira el dinero: con hijos, antes se pregunta por la custodia.
    for (const h of Object.values(m.personas)) if (h.progenitores.includes(ella)) h.progenitores = h.progenitores.filter((x) => x !== ella);
    m.datos.viviendas = { ...m.datos.viviendas, tuyas: [] }; m.datos.empresas.tuyas = [];
    m.datos.dinero.efectivo = 80_000; m.datos.dinero.prestamos = []; m.datos.riqueza[ella] = { ahorros: 20_000, casa: null, coche: null };
    m.datos.herencias.matrimonio = { con: ella, regimen: 'compartidos', tuyo: 0, suyo: 0 };
    const pareja = m.datos.parejas.find((x) => x.a === p.a && x.b === p.b && x.hasta === null)!;
    pareja.hasta = m.anio; pareja.fin = 'ruptura';
    const solo = (x: Mundo) => patrimonioNeto(x) + x.datos.riqueza[ella]!.ahorros;
    const fin = motor.enviar(m, 'pareja.termina', { a: p.a, b: p.b, motivo: 'ruptura', tipo: 'matrimonio' });
    expect(solo(fin)).toBe(solo(m));
    expect(fin.datos.riqueza[ella]!.ahorros).toBeGreaterThan(20_000);
    // La casa a medias: al venderla solo se van la agencia y los impuestos.
    m.datos.herencias.matrimonio = null; m.datos.dinero.efectivo = 300_000;
    const v = recibirCasa(m, { tipo: 'piso', metros: 90, zona: 'barrio', estado: 80, ciudadId: 'zaragoza', encanto: 1, construida: 1990 }, { pendiente: 50_000, cuota: 5000, interes: 0.03 }, { con: ella, uso: 'hogar', vivida: 5 });
    m.datos.dinero.vivienda = 'propia';
    const pregunta = motor.enviar(m, 'pareja.termina', { a: p.a, b: p.b, motivo: 'ruptura', tipo: 'matrimonio' });
    expect(pregunta.datos.sucesos.pendiente!.origen).toBe('herencias');
    const vendida = decidir(pregunta, 'vender'), valor = valorCasa(m, v);
    expect(vendida.datos.viviendas.tuyas).toHaveLength(0);
    const parte = Math.round((valor * 0.96 - 50_000) / 2);
    expect(Math.abs(vendida.datos.dinero.efectivo - 300_000 - parte)).toBeLessThan(3);
    expect(Math.abs(vendida.datos.riqueza[ella]!.ahorros - 20_000 - parte)).toBeLessThan(3);
    const mia = decidir(pregunta, 'quedar');
    expect(mia.datos.viviendas.tuyas[0]!.con).toBeNull();
    expect(mia.datos.dinero.vivienda).toBe('propia');
    probadas++;
  }
  expect(probadas).toBeGreaterThan(0);
}, 60_000);

it('regalar algo une, y deja de ser tuyo', () => {
  const m = comprarObjeto(adulto(), OBJETOS.find((o) => o.grupo === 'Accesorios')!.id), quien = aQuienRegalar(m).at(-1)!;
  const antes = m.datos.vinculos.con[quien]!.cercania, x = regalarObjeto(m, m.datos.bienes.objetos[0]!.id, quien);
  expect(x.datos.bienes.objetos).toHaveLength(0);
  expect(x.datos.vinculos.con[quien]!.cercania).toBeGreaterThan(antes);
});

it('los catálogos no tienen repetidos y las decisiones de negocio tienen salida', () => {
  for (const lista of [ACTIVOS, NEGOCIOS, OBJETOS, VEHICULOS, DILEMAS] as { id: string }[][]) expect(new Set(lista.map((x) => x.id)).size).toBe(lista.length);
  expect(VEHICULOS.length).toBeGreaterThanOrEqual(40);
  expect(NEGOCIOS.length).toBeGreaterThanOrEqual(20);
  for (const d of DILEMAS) for (const [, ...r] of d.opciones) expect(r.length, d.id).toBeGreaterThan(0);
});

it('cada casa anunciada dice cuándo se construyó, y al comprarla no cambia', () => {
  const m = deTexto(readFileSync('pruebas/partidas/con-cosas.json', 'utf8')).mundo;
  for (const c of [...m.datos.viviendas.ofertas, ...m.datos.viviendas.tuyas]) {
    expect(Number.isInteger(c.construida)).toBe(true);
    expect(c.construida).toBeLessThanOrEqual(m.anio);
    expect(antiguedad(m, c)).toMatch(/^Se (construyó hace \d+ años?|acaba de construir)$/);
  }
  const o = m.datos.viviendas.ofertas[0] ?? { tipo: 'piso', metros: 90, zona: 'barrio', estado: 80, ciudadId: 'zaragoza', encanto: 1, construida: 1984 } as const;
  expect(recibirCasa(m, o, null).construida).toBe(o.construida);
  expect(antiguedad({ ...m, anio: o.construida + 1 }, o)).toBe('Se construyó hace 1 año');
});

it.runIf(process.env.PARTIDA_32)('escribe la partida de referencia', () => writeFileSync('pruebas/partidas/v32.json', aTexto(deTexto(readFileSync('pruebas/partidas/con-cosas.json', 'utf8')).mundo, new Date('2026-12-25'))));
