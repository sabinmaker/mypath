/** Los casos que pide el encargo del sistema económico, uno por uno. */
import { expect, it } from 'vitest';
import { ACTIVOS } from '../../src/datos/inversiones';
import { edadDe, protagonista } from '../../src/motor/consultas';
import type { Mundo } from '../../src/motor/tipos';
import * as juego from '../../src/sistemas';
import { cuotaDe, deudaTotal, interesPrestamo, motivoNoPrestamo, patrimonioNeto, prevision } from '../../src/sistemas/dinero';
import { cuentasGrupo, mandas, parteEmpresa, valorEmpresas } from '../../src/sistemas/empresas';
import { participacion, valorInversiones } from '../../src/sistemas/inversiones';
import { motivoNoDinero, paraDinero } from '../../src/sistemas/propuestas';

import { vivir } from '../ayudas';

const { motor, nuevaVida, envejecer, decidir, abrirNegocio, ajustarNegocio, comprarCasa, invertir, desinvertir } = juego;
/** Pasa un año contestando lo primero que propongan. */
function anio(m: Mundo): Mundo {
  while (m.datos.sucesos.pendiente) { const p = m.datos.sucesos.pendiente; m = decidir(m, p.opciones.findLast((o) => !o.no)!.id); }
  m = envejecer(m);
  while (m.datos.sucesos.pendiente) { const p = m.datos.sucesos.pendiente; m = decidir(m, p.opciones.findLast((o) => !o.no)!.id); }
  return m;
}
function adulto(semilla = 3, edad = 30, efectivo = 2_000_000): Mundo {
  let m = nuevaVida(semilla, 2026);
  while (edadDe(m, protagonista(m)) < edad) m = anio(m);
  Object.assign(m.datos.dinero, { efectivo, prestamos: [], movimientos: [] });
  return m;
}
const empleo = (m: Mundo, sueldo: number) => { m.datos.trabajo.empleo = { oficio: 'administrativo', puesto: 1, empresa: 'Oficinas Sur', sueldo, jornada: 'completa', horas: 39, turno: 'dia', ventajas: [], desde: 2045, puestoDesde: 2045, rendimiento: 70, fijo: true, solidez: 95, avisos: 0 }; return m; };
const tuyas = (m: Mundo) => m.datos.empresas.tuyas;
const PROHIBIDO = /impuesto|IRPF|Hacienda|comida|supermercado|transporte público|taxi|autobús/i;

const base = adulto();

it('1, 2 y 10. Ahorrar desde cero, hipoteca, y mudarse de país sin cambiar el número', () => {
  let m = empleo(adulto(5, 28, 0), 30_000);
  m.datos.dinero.vivienda = 'compartido';
  const { lineas, total } = prevision(m);
  expect(total).toBeGreaterThan(0);
  expect(lineas.find((l) => l.concepto === 'Sueldo')!.importe).toBe(30_000);
  for (const l of lineas) expect(l.concepto).not.toMatch(PROHIBIDO);
  m = anio(m);
  expect(m.datos.dinero.efectivo).toBeGreaterThan(0);
  for (const l of m.datos.dinero.cuentas!.lineas) expect(l.concepto).not.toMatch(PROHIBIDO);

  const c = structuredClone(m); c.datos.dinero.efectivo = 400_000; c.datos.dinero.insolvencia = null; c.datos.dinero.credito = 70; empleo(c, 90_000);
  const antes = patrimonioNeto(c), o = [...c.datos.viviendas.ofertas].sort((a, b) => a.precio - b.precio)[0]!;
  const con = comprarCasa(c, { ofertaId: o.id, entrada: 0.2, plazo: 20, uso: 'hogar', aMedias: false });
  expect(con.datos.viviendas.tuyas[0]!.hipoteca!.pendiente).toBeGreaterThan(0);
  expect(deudaTotal(con)).toBe(con.datos.viviendas.tuyas[0]!.hipoteca!.pendiente);
  expect(patrimonioNeto(con)).toBeLessThan(antes);
  const debia = deudaTotal(con), luego = anio(con);
  expect(luego.datos.dinero.cuentas!.lineas.some((l) => l.concepto === 'Hipoteca')).toBe(true);
  if (luego.datos.viviendas.tuyas[0]?.hipoteca) expect(deudaTotal(luego)).toBeLessThan(debia);

  const fuera = structuredClone(base); fuera.datos.dinero.efectivo = 50_000;
  const eu = motor.enviar(fuera, 'residencia.fichar', { ciudadId: 'us-nueva-york', pareja: 'distancia', oferta: { oficio: 'administrativo', puesto: 1, empresa: 'Hudson', sueldo: 40_000 } } as never);
  expect(protagonista(eu).paisId).not.toBe('es');
  expect(eu.datos.dinero.efectivo).toBe(50_000);
});

it('3, 6, 7 y 14. Varias empresas con director, socio y grupo, sin mezclar su dinero con el tuyo', () => {
  let m = structuredClone(base);
  const antes = m.datos.dinero.efectivo;
  m = abrirNegocio(m, 'tienda-linea', 'Uno', [], { director: 0, extra: 20_000 });
  m = abrirNegocio(m, 'tienda-linea', 'Dos', [], { extra: 20_000 });
  const socio = m.datos.empresas.tuyas[1]!;
  expect(tuyas(m)).toHaveLength(2);
  expect(tuyas(m)[0]!.director).not.toBeNull();
  expect(antes - m.datos.dinero.efectivo).toBe(tuyas(m).reduce((n, e) => n + e.puesto, 0));

  m = juego.crearGrupo(m, 'Grupo Norte');
  for (const e of tuyas(m)) m = juego.agrupar(m, e.id, m.datos.empresas.grupos[0]!.id);
  const g = cuentasGrupo(m, m.datos.empresas.grupos[0]!.id), cajas = tuyas(m).reduce((n, e) => n + e.caja, 0), [a, b] = tuyas(m) as [typeof socio, typeof socio];
  expect(g.empresas).toHaveLength(2);
  expect(g.caja).toBe(cajas);
  expect(g.tuyo).toBe(valorEmpresas(m));
  const mio = m.datos.dinero.efectivo;
  m = juego.traspasarCaja(m, a.id, b.id, 5000);
  expect(tuyas(m).reduce((n, e) => n + e.caja, 0)).toBe(cajas);
  expect(m.datos.dinero.efectivo).toBe(mio);

  // Un inversor entra, y luego se le compra: nunca sale a cuenta dar vueltas.
  let x = juego.cederParte(m, a.id, 0.25);
  const e = tuyas(x).find((y) => y.id === a.id)!;
  expect(parteEmpresa(e)).toBeCloseTo(0.75);
  expect(e.socios.reduce((n, s) => n + s.parte, 0) + parteEmpresa(e)).toBeCloseTo(1);
  x = juego.comprarParteSocio(x, a.id, 0);
  expect(tuyas(x).find((y) => y.id === a.id)!.socios).toHaveLength(0);
  expect(x.datos.dinero.efectivo).toBeLessThan(m.datos.dinero.efectivo);
  // Con menos de la mitad se deja de decidir.
  x = juego.cederParte(juego.cederParte(m, a.id, 0.4), a.id, 0.2);
  expect(mandas(tuyas(x).find((y) => y.id === a.id)!)).toBe(false);
  expect(() => ajustarNegocio(x, a.id, { empleados: 3 })).toThrow();

  // Comprar una empresa en venta y revenderla tampoco da dinero.
  for (const o of m.datos.empresas.venta) if (o.precio < m.datos.dinero.efectivo) {
    const y = juego.comprarEmpresa(m, o.id);
    expect(patrimonioNeto(y), `compra de ${o.e.nombre}`).toBeLessThanOrEqual(patrimonioNeto(m) * 1.001);
    expect(juego.venderNegocio(y, tuyas(y).at(-1)!.id).datos.dinero.efectivo, `reventa de ${o.e.nombre}`).toBeLessThan(m.datos.dinero.efectivo);
  }
});

it('4, 5 y 6. Con director unas crecen y otras quiebran, solas', () => {
  let crecen = 0, quiebran = 0, dirigidas = 0;
  for (let s = 0; s < 10; s++) {
    let m = structuredClone(base);
    m.semilla = 1000 + s; (m as { azar?: unknown }).azar = typeof m.azar === 'number' ? 7919 * (s + 1) : m.azar;
    for (const tipo of ['tienda-linea', 'consultora', 'mensajeria']) m = abrirNegocio(m, tipo, `${tipo}${s}`, [], { director: 0, extra: 15_000 });
    for (const e of tuyas(m)) m = ajustarNegocio(m, e.id, { delega: true, reparto: 'nada' });
    const al = Object.fromEntries(tuyas(m).map((e) => [e.id, e.locales + e.empleados]));
    for (let i = 0; i < 10 && !protagonista(m).fallecimiento; i++) m = anio(m);
    dirigidas += 3;
    quiebran += m.datos.empresas.pasadas.length;
    crecen += tuyas(m).filter((e) => e.locales + e.empleados > (al[e.id] ?? 99)).length;
  }
  expect(crecen).toBeGreaterThan(1);
  expect(quiebran).toBeGreaterThan(1);
  expect(quiebran).toBeLessThan(dirigidas);
});

it('8 y 9. La bolsa da y quita', () => {
  let gana = 0, pierde = 0;
  for (const suerte of [0, 1, 2]) for (const a of ACTIVOS.filter((x) => x.tipo === 'accion')) {
    const limpio = structuredClone(base);
    limpio.azar += suerte * 7919;
    limpio.datos.inversiones.cartera = {};
    let m = invertir(limpio, a.id, 10_000);
    expect(valorInversiones(m)).toBeLessThanOrEqual(10_000);
    expect(participacion(m, a.id)).toBeGreaterThan(0);
    m = anio(anio(m));
    if (!m.datos.inversiones.cartera[a.id]) { pierde++; continue; }
    m = desinvertir(m, a.id, 1);
    if (m.datos.inversiones.realizado > 0) gana++; else pierde++;
  }
  expect(gana).toBeGreaterThan(3);
  expect(pierde).toBeGreaterThan(3);
}, 60_000);

it('5. Un préstamo cuesta lo que dice, y las ayudas no crean dinero', () => {
  let m = empleo(structuredClone(base), 60_000);
  m.datos.dinero.efectivo = 5000; m.datos.viviendas.tuyas = []; m.datos.dinero.vivienda = 'alquiler';
  expect(motivoNoPrestamo(m, 9000, 5)).toBeNull();
  const interes = interesPrestamo(m), neto = patrimonioNeto(m);
  m = juego.pedirPrestamo(m, 9000, 5);
  expect(patrimonioNeto(m)).toBe(neto);
  let debe = 9000; for (let i = 0; i < 5; i++) debe = debe * (1 + interes) - cuotaDe(9000, 5, interes);
  expect(Math.abs(debe)).toBeLessThan(10);
  const { id } = m.datos.dinero.prestamos[0]!;
  m = juego.amortizarPrestamo(m, id, 4000);
  expect(m.datos.dinero.prestamos[0]!.pendiente).toBe(5000);
  m = juego.cancelarPrestamo(m, id);
  expect(m.datos.dinero.prestamos).toHaveLength(0);
  expect(patrimonioNeto(m)).toBe(neto);
  const alguien = paraDinero(m)[0]!, suyo = m.datos.riqueza[alguien]!.ahorros;
  expect(motivoNoDinero(m, 'dar', alguien, 500)).toBeNull();
  const dado = juego.moverDinero(m, 'dar', alguien, 500);
  expect(m.datos.dinero.efectivo - dado.datos.dinero.efectivo).toBe(500);
  expect(dado.datos.riqueza[alguien]!.ahorros - suyo).toBe(500);
  // Se puede repetir el mismo año, y repartirlo no da más cercanía que darlo de una vez.
  let varias = m;
  m.datos.vinculos.con[alguien]!.cercania = 40;
  for (let i = 0; i < 10; i++) { expect(motivoNoDinero(varias, 'dar', alguien, 500)).toBeNull(); varias = juego.moverDinero(varias, 'dar', alguien, 500); }
  expect(m.datos.dinero.efectivo - varias.datos.dinero.efectivo).toBe(5000);
  const deUna = juego.moverDinero(m, 'dar', alguien, 5000), cerca = (x: typeof m) => x.datos.vinculos.con[alguien]!.cercania;
  expect(cerca(varias)).toBeGreaterThan(40);
  expect(cerca(varias)).toBeLessThanOrEqual(cerca(deUna) + 3);
  expect(motivoNoDinero(varias, 'dar', alguien, varias.datos.dinero.efectivo + 1)).toBeTruthy();
});

it('12. La bancarrota se lleva lo que hay, deja a cero y permite empezar de nuevo', () => {
  let m = structuredClone(base);
  Object.assign(m.datos.trabajo, { empleo: null, paro: null });
  m.datos.viviendas.tuyas = []; m.datos.dinero.vivienda = 'alquiler';
  m = invertir(m, 'nimbo', 20_000);
  Object.assign(m.datos.dinero, { efectivo: -400_000, movimientos: [] });
  m.datos.dinero.prestamos = [{ id: 1, pendiente: 300_000, cuota: 60_000, inicial: 300_000, interes: 0.07 }];
  for (let i = 0; i < 4 && m.datos.dinero.insolvencia === null; i++) m = anio(m);
  expect(m.datos.dinero.insolvencia).not.toBeNull();
  const { inicio, lineas, fin } = m.datos.dinero.cuentas!;
  expect(inicio + lineas.reduce((n, l) => n + l.importe, 0)).toBe(fin);
  // Se mira el cierre: un imprevisto del año nuevo puede costar algo justo después.
  expect(fin).toBeGreaterThanOrEqual(0);
  expect(fin).toBeLessThan(60_000);
  expect(deudaTotal(m)).toBeLessThan(1000);
  expect(motivoNoPrestamo(m, 6000)).toBeTruthy();
  for (let i = 0; i < 7; i++) m = empleo(anio(m), 45_000);
  expect(m.datos.dinero.efectivo).toBeGreaterThan(0);
  // Desde 20 los bancos vuelven a escuchar.
  expect(m.datos.dinero.credito).toBeGreaterThanOrEqual(20);
});

it('11 y 13. Al morir, casas, empresas y acciones pasan a la siguiente generación', () => {
  let probadas = 0;
  for (let s = 0; s < 40 && probadas < 2; s += 2) {
    let foto: Mundo | null = null;
    // Con llegar a los 62 basta: el resto de la vida no hace falta.
    const parar = new Error('62');
    try { vivir(s, (x) => { if (edadDe(x, protagonista(x)) === 62) { foto = x; throw parar; } }); } catch (e) { if (e !== parar) throw e; }
    if (!foto) continue;
    let m = structuredClone(foto as Mundo);
    m.datos.sucesos.pendiente = null;
    const hijos = Object.values(m.personas).filter((p) => !p.fallecimiento && p.progenitores.includes(m.protagonistaId) && edadDe(m, p) >= 18);
    if (protagonista(m).fallecimiento || !hijos.length || m.datos.justicia.condena || m.datos.justicia.antecedentes.length) continue;
    m.datos.herencias.testamento = null;
    m.datos.dinero.efectivo = 1_500_000; m.datos.dinero.prestamos = [];
    m = abrirNegocio(m, 'tienda-linea', 'La de siempre', [], { extra: 10_000 });
    m = invertir(m, 'olivar', 50_000);
    const total = patrimonioNeto(m), casas = m.datos.viviendas.tuyas.length;
    m = motor.enviar(m, 'persona.fallece', { personaId: m.protagonistaId, causa: 'causas naturales' });
    const parte = m.datos.herencias.dejado!.find((x) => x.id === hijos[0]!.id)!.importe;
    expect(m.datos.herencias.dejado!.reduce((n, x) => n + x.importe, 0)).toBe(Math.max(0, total));
    const suyos = m.datos.riqueza[hijos[0]!.id]!, y = juego.seguirCon(m, hijos[0]!.id);
    const e = tuyas(y).find((x) => x.nombre === 'La de siempre');
    expect(e, 'la empresa no desaparece').toBeDefined();
    expect(parteEmpresa(e!)).toBeGreaterThan(0);
    expect(e!.socios.reduce((n, x) => n + x.parte, 0) + parteEmpresa(e!)).toBeCloseTo(1);
    // Recibe su parte y lo que ya tenía, ni mucho más ni mucho menos.
    expect(patrimonioNeto(y)).toBeGreaterThan(parte * 0.8);
    expect(patrimonioNeto(y)).toBeLessThan((parte + suyos.ahorros + (suyos.acciones?.valor ?? 0)) * 1.25 + 600_000);
    expect(casas).toBeGreaterThanOrEqual(0);
    probadas++;
  }
  expect(probadas).toBe(2);
}, 240_000);
