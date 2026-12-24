import fs from 'node:fs';
import { expect, it } from 'vitest';
import { PREGUNTAS } from '../../src/datos/concursos';
import { aTexto } from '../../src/guardado/formato';
import { edadDe, protagonista } from '../../src/motor/consultas';
import type { Mundo } from '../../src/motor/tipos';
import { abdicar, dejarCasaReal, decidir, empezarPuja, envejecer, irACasting, nuevaVida, plantarse, pujar, responderConcurso, seguirCon, venderPieza } from '../../src/sistemas';
import { aseguradoHasta, ganadoHasta, motivoNoCasting } from '../../src/sistemas/concursos';
import { esReal, lineasReales, lugarEnLinea, reinas, sucesion, tituloReal } from '../../src/sistemas/corona';
import { siguientePuja, valorColeccion, valorPieza, type Pieza } from '../../src/sistemas/coleccion';
import { loQueTienes, patrimonioNeto } from '../../src/sistemas/dinero';
import { motivoNoSeguir } from '../../src/sistemas/linaje';
import { hayRealeza } from '../../src/sistemas/realeza';
import { motivoNoTrabajar } from '../../src/sistemas/trabajo';
import { resolver } from '../ayudas';
import { realezaYSala } from '../novedades';

const viva = (m: Mundo) => !protagonista(m).fallecimiento;
const hasta = (m: Mundo, edad: number) => { while (viva(m) && edadDe(m, protagonista(m)) < edad) m = resolver(envejecer(m)); return m; };
const pieza = (x: Partial<Pieza> = {}): Pieza => ({ id: 900, tipo: 'reloj', nombre: 'Reloj de prueba', epoca: 'de fecha desconocida', valor: 1000, falsa: false, sabido: false, compra: 500, desde: 2000, ...x });

it('solo se nace en la familia real donde hay corona', () => {
  expect(esReal(nuevaVida(1, 2026, { paisId: 'fr', realeza: true }))).toBe(false);
  expect(hayRealeza(nuevaVida(1, 2026, { paisId: 'fr' }))).toBe(false);
  expect(esReal(nuevaVida(1, 2026, { paisId: 'es' }))).toBe(false);
  for (const paisId of ['es', 'gb', 'jp', 'ma', 'mc']) for (const semilla of [1, 2, 3]) {
    const m = nuevaVida(semilla, 2026, { paisId, realeza: true });
    expect(tituloReal(m)).toMatch(/^Pr[ií]nc/);
    expect(lugarEnLinea(m)).toBeGreaterThan(0);
    expect(lineasReales(m)).toEqual([]);
  }
});

it('reinar, abdicar y seguir con un hijo', () => {
  let m = hasta(nuevaVida(6, 2026, { paisId: 'es', realeza: true }), 30);
  const d = m.datos.realeza, yo = m.protagonistaId;
  d.renuncias = sucesion(m).flatMap((x) => ('id' in x && x.id !== yo ? [x.id] : []));
  expect(lugarEnLinea(m)).toBe(0);
  m = envejecer(m);
  while (m.datos.sucesos.pendiente && m.datos.sucesos.pendiente.origen !== 'realeza') m = decidir(m, m.datos.sucesos.pendiente.opciones.find((o) => !o.no)!.id);
  expect(m.datos.sucesos.pendiente?.sucesoId).toBe('trono');
  m = resolver(decidir(m, 'aceptar'));
  expect(reinas(m)).toBe(true);
  expect(tituloReal(m)).toMatch(/^(Rey|Reina)$/);
  expect(motivoNoTrabajar(m)).toBe('Mientras reinas no puedes');
  expect(m.datos.trabajo.empleo).toBeNull();
  expect(lineasReales(m)[0]!.importe).toBeGreaterThan(50_000);
  m = abdicar(m);
  expect(reinas(m)).toBe(false);
  expect(lugarEnLinea(m)).toBe(-1);
  const fuera = dejarCasaReal(m);
  expect(esReal(fuera)).toBe(false);
  expect(lineasReales(fuera)).toEqual([]);
});

it('vidas de la familia real, con actos, subastas y concursos', () => {
  const textos = new Set<string>();
  let reinados = 0, seguidas = 0;
  for (const [semilla, paisId] of [[11, 'es'], [12, 'th'], [13, 'gb'], [14, 'ls']] as const) {
    let m = resolver(nuevaVida(semilla, 2026, { paisId, realeza: true })), turno = semilla;
    while (viva(m)) {
      m = resolver(envejecer(realezaYSala(m, turno++)));
      if (reinas(m)) reinados += 1;
      if (semilla === 11 && edadDe(m, protagonista(m)) === 33 && !fs.existsSync('pruebas/partidas/corte.json')) fs.writeFileSync('pruebas/partidas/corte.json', aTexto(m, new Date('2026-12-23')));
    }
    for (const e of m.datos.diario) textos.add(e.texto);
    const hijo = Object.values(m.personas).find((p) => !motivoNoSeguir(m, p.id));
    if (hijo && m.datos.realeza.casa && !m.datos.realeza.fuera) { m = seguirCon(m, hijo.id); seguidas += 1; expect(esReal(m)).toBe(true); expect(reinas(m)).toBe(false); m = resolver(envejecer(m)); }
  }
  if (process.env.VER) console.log({ reinados, seguidas });
  expect([...textos].filter((t) => /undefined|NaN|\{(?!persona\})|\[[^\]]*\|/.test(t))).toEqual([]);
}, 120_000);

it('la colección cuenta en el patrimonio, y una copia deja de valer al saberse', () => {
  const m = hasta(nuevaVida(21, 2026, { paisId: 'es' }), 25), antes = patrimonioNeto(m);
  m.datos.coleccion.piezas.push(pieza());
  expect(loQueTienes(m).coleccion).toBe(1000);
  expect(patrimonioNeto(m)).toBe(antes + 1000);
  m.datos.coleccion.piezas[0] = pieza({ falsa: true });
  expect(valorPieza(m.datos.coleccion.piezas[0]!)).toBe(1000);
  const v = venderPieza(m, 900, 'subasta');
  expect(v.datos.coleccion.piezas[0]!.sabido).toBe(true);
  expect(valorColeccion(v)).toBeLessThan(100);
});

it('una puja termina siempre, y se paga lo pujado', () => {
  let m = hasta(nuevaVida(22, 2026, { paisId: 'es' }), 25);
  m.datos.dinero.efectivo = 10_000_000; m.datos.energia.valor = 100;
  const lote = m.datos.coleccion.lotes[0]!;
  m = empezarPuja(m, lote.id);
  let ultimo = 0, pasos = 0;
  while (m.datos.coleccion.puja) { ultimo = siguientePuja(m); const { efectivo } = m.datos.dinero; m = pujar(m); if (!m.datos.coleccion.puja) expect(efectivo - m.datos.dinero.efectivo).toBe(ultimo); expect(++pasos).toBeLessThan(60); }
  expect(m.datos.coleccion.piezas.at(-1)).toMatchObject({ nombre: lote.nombre, compra: ultimo });
});

it('las preguntas del concurso están bien y el dinero asegurado se conserva', () => {
  for (const nivel of PREGUNTAS) for (const q of nivel) expect(new Set(q.opciones).size, q.texto).toBe(4);
  let m = hasta(nuevaVida(23, 2026, { paisId: 'es' }), 30);
  m.datos.sucesos.pendiente = null;
  for (let i = 0; i < 60 && !m.datos.concursos.actual; i++) { m.datos.energia.valor = 100; m.datos.energia.veces = {}; expect(motivoNoCasting(m, 'preguntas')).toBeNull(); m = irACasting(m, 'preguntas'); }
  const bien = (x: Mundo) => responderConcurso(x, x.datos.concursos.actual!.pregunta!.orden.indexOf(0));
  for (let i = 0; i < 4; i++) m = bien(m);
  const caja = m.datos.dinero.efectivo, orden = m.datos.concursos.actual!.pregunta!.orden;
  expect(plantarse(m).datos.dinero.efectivo - caja).toBe(ganadoHasta(m, 4));
  expect(responderConcurso(m, orden.indexOf(1)).datos.dinero.efectivo - caja).toBe(aseguradoHasta(m, 4));
  expect(aseguradoHasta(m, 4)).toBeGreaterThan(0);
  for (let i = 0; i < 3; i++) m = bien(m);
  expect(m.datos.concursos.historial.at(-1)).toMatchObject({ gana: true, ronda: 7 });
  expect(motivoNoCasting(m, 'preguntas')).toBe('Ya lo ganaste');
});
