import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { finAjedrez, INICIO, jugadas, mover, responder, type Tablero } from '../../src/datos/ajedrez';
import { casosDe, CASOS_COMUNES } from '../../src/datos/casos';
import { JUICIOS } from '../../src/datos/juicios';
import { MISIONES_ESPECIALES, type Especial } from '../../src/datos/misiones';
import { OFICIOS, oficioPorId } from '../../src/datos/oficios';
import { comparar, descartes, leerMano } from '../../src/datos/poker';
import { FALTAS_MAX, faltaDe, SITUACIONES } from '../../src/datos/practico';
import { CALLES } from '../../src/dibujos/calle.mjs';
import { SENALES } from '../../src/dibujos/senales.mjs';
import { TEORICO, TEORICO_AGUA, TEORICO_AIRE } from '../../src/datos/examenes';
import { deTexto } from '../../src/guardado/formato';
import type { Mundo } from '../../src/motor/tipos';
import { acabarPartida, apostarPoker, cambiarPoker, declararseEnQuiebra, empezarMision, envejecer, examinarse, pedirTraslado, presentarseEspecial, refundarNegocio, repartirPoker, resolverCaso, trabajarDesde } from '../../src/sistemas';
import { examenTeorico, momentosPractico } from '../../src/sistemas/bienes';
import { fichas } from '../../src/sistemas/casino';
import { casoDe, juicioDe, motivoNoCaso } from '../../src/sistemas/casos';
import { modoCasa, motivoNoTraslado } from '../../src/sistemas/destinos';
import { motivoNoQuiebra } from '../../src/sistemas/dinero';
import { misionesDe, motivoNoPresentarse, tuCarrera } from '../../src/sistemas/misiones';
import { motivoNoPartida, puntosDardo, rivalesDe } from '../../src/sistemas/partidas';
import { decidirTodo } from '../decidir';

const abrir = (n: string) => deTexto(readFileSync(`pruebas/partidas/${n}.json`, 'utf8')).mundo;
const todo = (m: Mundo, vistas?: Set<string>) => decidirTodo(m, {}, vistas);
/** Pone a la persona de una partida en un oficio, con energía y dinero de sobra. */
function con(oficio: string, base = 'con-cosas'): Mundo {
  const m = structuredClone(todo(abrir(base))), e = m.datos.trabajo.empleo;
  m.datos.trabajo.empleo = { ...(e ?? {}), oficio, puesto: 0, empresa: 'Prueba', jornada: 'completa', sueldo: 24000, desde: m.anio - 4, fijo: true, rendimiento: 80, solidez: 80, ventajas: [], turno: 'dia', horas: 38, avisos: 0, satisfaccion: 60 } as never;
  m.datos.energia.valor = 100;
  m.datos.dinero.efectivo = 80_000;
  return m;
}
const sano = (m: Mundo) => {
  const yo = m.protagonistaId, c = m.datos.caracter[yo]!;
  Object.assign(c.atributos, { fisico: 85, inteligencia: 90, social: 80, disciplina: 85 });
  m.datos.salud[yo]!.valor = 95;
  m.datos.energia.valor = 100;
  return m;
};

describe('casos y juicios', () => {
  it('todos los oficios tienen casos propios, completos y con una salida buena', () => {
    const faltan = OFICIOS.filter((o) => o.id !== 'juez' && casosDe(o.id).length < 2).map((o) => o.id);
    expect(faltan).toEqual([]);
    for (const c of [...OFICIOS.flatMap((o) => casosDe(o.id)), ...CASOS_COMUNES, ...MISIONES_ESPECIALES.flatMap((x) => x.pasos)]) {
      expect([c.titulo, c.opciones.map((o) => o.vale).sort().join()]).toEqual([c.titulo, '0,1,2']);
      expect(c.historia && c.pistas.length && c.opciones.every((o) => o.texto && o.pasa)).toBeTruthy();
      expect(JSON.stringify(c)).not.toMatch(/undefined|[{}#|]{2}|\{persona/);
    }
  });
  it('acertar mejora tu rendimiento, equivocarse lo baja y solo hay uno al año', () => {
    const m = con('enfermero'), c = casoDe(m, 'enfermero'), bien = resolverCaso(m, 'enfermero', c.opciones.findIndex((o) => o.vale === 2)), mal = resolverCaso(m, 'enfermero', c.opciones.findIndex((o) => o.vale === 0));
    expect(bien.datos.trabajo.empleo!.rendimiento).toBeGreaterThan(80);
    expect(mal.datos.trabajo.empleo!.rendimiento).toBeLessThan(80);
    expect(motivoNoCaso(bien, 'enfermero')).toMatch(/este año/);
  });
  it('quien juzga tiene juicios distintos, con pruebas y una verdad', () => {
    let m = con('juez');
    const vistos = new Set<string>();
    for (let n = 0; n < 40; n++) {
      m = structuredClone(todo(m)); m.datos.energia.valor = 100; m.datos.energia.veces = {};
      const j = juicioDe(m);
      vistos.add(j.id);
      expect(j.pruebas.length).toBeGreaterThanOrEqual(3);
      expect(j.fue < j.acusados.length && j.acusados.length > 0, j.id).toBe(true);
      expect(JSON.stringify(j).replace(/"[a-z]+":/gi, '').slice(1, -1)).not.toMatch(/\{q\}|undefined|\bde el\b|\ba el\b/);
      m = resolverCaso(m, 'juez', j.fue, j.fue < 0 ? undefined : j.pena);
    }
    expect(vistos.size).toBeGreaterThan(JUICIOS.length);
    expect(m.datos.casos!.justos).toBe(40);
  });
});

describe('astronauta y espía', () => {
  it.each(['astronauta', 'espia'] as Especial[])('%s: entrar, prepararse y cumplir una misión', (de) => {
    let m = sano(structuredClone(todo(abrir('con-cosas'))));
    m.personas[m.protagonistaId]!.nacimiento.anio = m.anio - 28;
    m.datos.trabajo.empleo = null;
    if (de === 'astronauta') m.datos.trabajo.experiencia = { ...(m.datos.trabajo.experiencia as object), piloto: 6 } as never;
    let entra = false;
    for (let i = 0; i < 25 && !entra; i++) {
      m = sano(structuredClone(m));
      const no = motivoNoPresentarse(m, de);
      expect(no).toBeNull();
      m = todo(presentarseEspecial(m, de));
      entra = !!tuCarrera(m);
      if (!entra) m = todo(envejecer(m));
    }
    expect(entra).toBe(true);
    let hecha = false;
    for (let i = 0; i < 8 && !hecha && tuCarrera(m); i++) {
      m = sano(structuredClone(m));
      const id = misionesDe(de)[0]!.id;
      try { m = empezarMision(m, id); } catch { m = todo(envejecer(m)); continue; }
      expect(m.datos.sucesos.pendiente?.origen).toBe('misiones');
      m = todo(m);
      hecha = true;
      expect(tuCarrera(m)!.hechas).toHaveLength(1);
      expect(tuCarrera(m)!.actual).toBeNull();
    }
    expect(hecha).toBe(true);
  });
});

describe('desde casa, traslados y quiebras', () => {
  it('se consigue trabajar siempre desde casa y mudarse no quita el empleo', () => {
    let m = con('programador');
    for (let i = 0; i < 12 && modoCasa(m.datos.trabajo.empleo!) !== 'remoto'; i++) {
      m = structuredClone(m); m.datos.energia.valor = 100; m.datos.energia.veces = {}; m.anio += 1; m.datos.sucesos.pendiente = null as never;
      m = trabajarDesde(m, 'remoto');
    }
    expect(modoCasa(m.datos.trabajo.empleo!)).toBe('remoto');
    expect(modoCasa(trabajarDesde(m, 'oficina').datos.trabajo.empleo!)).toBe('oficina');
  });
  it('la empresa te manda fuera y conservas la antigüedad', () => {
    let m = con('programador');
    expect(motivoNoTraslado(m)).toBeNull();
    for (let i = 0; i < 20 && m.datos.sucesos.pendiente?.origen !== 'destinos'; i++) { m = structuredClone(m); m.datos.energia.valor = 100; m.datos.energia.veces = {}; m.anio += 1; m = pedirTraslado(m); }
    const p = m.datos.sucesos.pendiente!, antes = m.personas[m.protagonistaId]!.ciudadId, desde = m.datos.trabajo.empleo!.desde;
    expect(p.origen).toBe('destinos');
    m = decidirTodo(m, { 'destinos:traslado': ['juntos', 'distancia', 'siPuede'] });
    expect(m.personas[m.protagonistaId]!.ciudadId).not.toBe(antes);
    expect(m.datos.trabajo.empleo).toMatchObject({ oficio: 'programador', empresa: 'Prueba', desde });
  });
  it('una empresa que quebró se puede levantar con el mismo nombre', () => {
    const m = con('programador');
    m.datos.empresas.pasadas = [{ tipo: 'cafeteria', nombre: 'La Vuelta', desde: m.anio - 6, hasta: m.anio, fin: 'quiebra' } as never];
    m.datos.dinero.efectivo = 500_000;
    const n = refundarNegocio(m, 'La Vuelta');
    expect(n.datos.empresas.tuyas.at(-1)).toMatchObject({ nombre: 'La Vuelta', locales: 1, empleados: 0 });
    expect(n.datos.empresas.pasadas).toHaveLength(0);
    expect(n.datos.dinero.efectivo).toBeLessThan(500_000);
    expect(() => todo(envejecer(n))).not.toThrow();
  });
  it('declararse en quiebra borra las deudas y solo cabe si de verdad no puedes pagar', () => {
    const m = con('programador');
    expect(motivoNoQuiebra(m)).toBeTruthy();
    m.datos.dinero.efectivo = -400_000; m.datos.viviendas.tuyas = []; m.datos.bienes.vehiculos = []; m.datos.empresas.tuyas = [];
    m.datos.inversiones = { ...m.datos.inversiones, cartera: [] } as never;
    expect(motivoNoQuiebra(m)).toBeNull();
    const n = declararseEnQuiebra(m);
    expect(n.datos.dinero.efectivo).toBe(0);
    expect(n.datos.dinero.prestamos).toHaveLength(0);
    expect(motivoNoQuiebra(n)).toMatch(/diez años/);
  });
});

describe('minijuegos', () => {
  const cuenta = (t: Tablero, n: number): number => (n ? jugadas(t).reduce((s, j) => s + cuenta(mover(t, j), n - 1), 0) : 1);
  it('el ajedrez sigue las reglas de verdad', () => {
    expect(cuenta(INICIO, 3)).toBe(8902);
    // Una posición con enroques, coronaciones y capturas al paso, con sus cuentas conocidas.
    const dificil: Tablero = { casillas: 'r...k..r' + 'p.ppqpb.' + 'bn..pnp.' + '...PN...' + '.p..P...' + '..N..Q.p' + 'PPPBBPPP' + 'R...K..R', turno: 'b', enroques: 'KQkq', paso: -1, quietas: 0 };
    expect([1, 2, 3].map((n) => cuenta(dificil, n))).toEqual([48, 2039, 97862]);
  });
  it('quien juega bien responde en poco tiempo y una partida acaba', () => {
    let t = INICIO, s = 7, peor = 0;
    const suerte = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 400 && !finAjedrez(t); i++) { const a = performance.now(); t = mover(t, responder(t, i % 2 ? 0.95 : 0.1, suerte)); peor = Math.max(peor, performance.now() - a); }
    expect(finAjedrez(t)).toBe('mate');
    expect(t.turno).toBe('b');
    expect(peor).toBeLessThan(2500);
  });
  it('las manos de póker se ordenan bien', () => {
    const c = (v: number, p = 0) => p * 13 + (v === 14 ? 0 : v - 1), manos = [[c(2), c(5, 1), c(9), c(12), c(14)], [c(2), c(2, 1), c(9), c(12), c(14)], [c(2), c(2, 1), c(9), c(9, 1), c(14)], [c(2), c(2, 1), c(2, 2), c(9, 1), c(14)], [c(14), c(2, 1), c(3), c(4), c(5)], [c(2), c(5), c(9), c(12), c(14)], [c(2), c(2, 1), c(2, 2), c(9, 1), c(9)], [c(2), c(2, 1), c(2, 2), c(2, 3), c(9)], [c(10), c(11), c(12), c(13), c(14)]].map(leerMano);
    expect(manos.map((m) => m.tipo)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
    expect(comparar(leerMano([c(3), c(3, 1), c(4), c(5), c(9)]), leerMano([c(3, 2), c(3, 3), c(4, 1), c(5, 1), c(8)]))).toBeGreaterThan(0);
    expect(descartes([c(2), c(2, 1), c(9), c(12), c(14)])).toHaveLength(3);
  });
  it('en el póker el dinero cuadra', () => {
    let m = con('programador');
    for (let i = 0; i < 24; i++) {
      m = structuredClone(m); m.datos.energia.valor = 100;
      const antes = m.datos.dinero.efectivo;
      m = cambiarPoker(repartirPoker(m, fichas(m)[1]!), []);
      m = apostarPoker(m, (['ver', 'subir', 'retirarte'] as const)[i % 3]!);
      const p = m.datos.casino.poker!;
      expect(p.paso).toBe('fin');
      expect(m.datos.dinero.efectivo).toBe(antes - p.pones + p.cobras!);
    }
  });
  it('la diana puntúa como una de verdad y jugar une', () => {
    expect([puntosDardo(0, 0), puntosDardo(0, -0.6), puntosDardo(0, -0.95), puntosDardo(0.3, 0), puntosDardo(0, 0.3), puntosDardo(-0.3, 0), puntosDardo(1.2, 0)]).toEqual([50, 60, 40, 6, 3, 11, 0]);
    const m = con('programador', 'pareja'), r = rivalesDe(m, 'dardos');
    expect(motivoNoPartida(m, 'dardos')).toBeNull();
    expect(acabarPartida(m, 'dardos', r[0]!, 'ganas', 200).datos.partidas!.dardos).toEqual({ jugadas: 1, ganadas: 1 });
  });
  it('el práctico son tres momentos distintos y se puede aprobar o suspender', () => {
    const base = con('programador');
    base.datos.bienes.carnets = []; base.datos.bienes.examen = {};
    for (let n = 0; n < 60; n++) {
      const l = momentosPractico({ ...base, anio: base.anio + n }, 'B');
      expect(new Set(l.map((m) => m.id)).size).toBe(3);
      expect(new Set(l.map((m) => m.bien)).size).toBeGreaterThan(1);
    }
    for (const m of SITUACIONES) {
      expect(CALLES).toContain(m.id);
      expect(Object.keys(m.mal).sort()).toEqual(['derecha', 'frenar', 'izquierda', 'seguir'].filter((x) => x !== m.bien));
      expect(faltaDe(m, m.bien)).toBe(0);
    }
    expect(examinarse(base, 'B', undefined, 0).datos.bienes.carnets).toContain('B');
    expect(examinarse(base, 'B', undefined, FALTAS_MAX + 1).datos.bienes.carnets).not.toContain('B');
  });
  it('el teórico tiene de sobra, enseña dibujos y no repite las del último examen', () => {
    expect(TEORICO.length).toBeGreaterThanOrEqual(100);
    expect(TEORICO.length + TEORICO_AGUA.length + TEORICO_AIRE.length).toBeGreaterThan(200);
    const claves = [...TEORICO, ...TEORICO_AGUA, ...TEORICO_AIRE].map((p) => p.dibujo ?? p.texto);
    expect(new Set(claves).size).toBe(claves.length);
    for (const p of [...TEORICO, ...TEORICO_AGUA, ...TEORICO_AIRE]) { expect(new Set(p.opciones).size).toBe(3); expect(p.opciones.every(Boolean)).toBe(true); if (p.dibujo) expect(SENALES).toContain(p.dibujo); }
    let m = con('programador'); m.datos.bienes.carnets = []; m.datos.bienes.examen = {};
    for (let n = 0; n < 12; n++) {
      const antes = examenTeorico(m, 'B').map((p) => p.clave);
      expect(antes).toHaveLength(3); expect(examenTeorico(m, 'B').some((p) => p.dibujo)).toBe(true);
      const x = examinarse(m, 'B', examenTeorico(m, 'B').map((p) => (p.buena + 1) % 3));
      m = { ...x, anio: x.anio + 1 }; m.datos.energia.veces = {}; m.datos.energia.valor = 100; m.datos.dinero.efectivo = 50_000;
      expect(examenTeorico(m, 'B').some((p) => antes.includes(p.clave))).toBe(false);
    }
  });
  it('el espía tiene sus misiones', () => {
    expect(oficioPorId('espia').aparte).toBe('mision');
  });
});
