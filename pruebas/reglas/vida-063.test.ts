import { expect, it } from 'vitest';
import { CLIENTES_MURAL } from '../../src/datos/escena';
import { ORDEN_ACTOS } from '../../src/datos/fama';
import { ARTES } from '../../src/datos/obras';
import { tiendas } from '../../src/datos/concesionarios';
import { PEINADOS_DE } from '../../src/datos/aspecto';
import { VEHICULOS } from '../../src/datos/vehiculos';
import { escaparate } from '../../src/interfaz/escenas/escaparates';
import { BULTO, imagenRealzada } from '../../src/interfaz/escenas/realce';
import { peinadoVisto, poseDe } from '../../src/interfaz/retratos/pose';
import * as juego from '../../src/sistemas';
import { caracterDe } from '../../src/sistemas/caracter';
import { cobroActo, cobroCampana, marcasDelAnio } from '../../src/sistemas/fama';
import { pagaMural, probabilidadMural } from '../../src/sistemas/pintor';
import { edadesParaSalir } from '../../src/sistemas/vinculos';
import { edadDe, protagonista } from '../../src/motor/consultas';
import { resolver } from '../ayudas';

let vida = juego.nuevaVida(3, 2026, { paisId: 'es' });
while (edadDe(vida, protagonista(vida)) < 20) vida = resolver(juego.envejecer(vida));
const base = structuredClone(vida); base.datos.sucesos.pendiente = null;
const artista = () => { const m = structuredClone(base); m.datos.escena.dedicado.artista = m.anio; m.datos.escena.pintor.escalon = 1; caracterDe(m, m.protagonistaId).habilidades.dibujo = 60; m.datos.energia.valor = 0; return m; };

it('un mural no cansa y se elige entre tres ideas que cambian', () => {
  for (const c of CLIENTES_MURAL) { expect(c.ideas).toHaveLength(12); for (const [, g] of c.ideas) expect(ARTES.artista.generos).toContain(g); }
  const m = artista(), vistas = new Set<string>(), primeras = new Set<number>(), [menos, mas] = pagaMural(m, 'colegio');
  let uno = null as typeof m | null;
  for (let i = 0; i < 80; i++) {
    const x = juego.proponerMural({ ...m, azar: m.azar + i * 7919 }, 'colegio'), p = x.datos.escena.pintor.mural;
    if (!p) continue;
    uno = x; expect(p.opciones).toHaveLength(3);
    const pagas = p.opciones!.map((o) => o.paga);
    primeras.add(pagas.indexOf(Math.max(...pagas))); expect(Math.min(...pagas)).toBeGreaterThanOrEqual(menos); expect(Math.max(...pagas)).toBeLessThanOrEqual(mas);
    vistas.add(p.opciones!.map((o) => o.que).join());
  }
  expect(vistas.size).toBeGreaterThan(10);
  // El orden no dice cuál se paga más, y el cuadro del centro tampoco enseña dinero.
  expect(primeras.size).toBe(3);
  const p = uno!.datos.sucesos.pendiente!, ideas = uno!.datos.escena.pintor.mural!.opciones!;
  expect([p.origen, p.sucesoId]).toEqual(['pintor', 'idea']); expect(p.opciones.map((o) => o.texto)).toEqual(ideas.map((o) => o.que));
  expect(JSON.stringify(p)).not.toMatch(/[€$£¥]|\d{3}/);
  const elegido = juego.decidir(uno!, '1'), pintado = juego.crearObra(elegido, 'artista', 'mural', 'Patio', '').datos.obras.hechas.at(-1)!;
  expect(elegido.datos.escena.pintor.mural!.opciones).toEqual([ideas[1]]); expect(pintado.dinero).toBe(ideas[1]!.paga);
  // Una pared de antes, con las ideas sin elegir, vuelve a enseñar el cuadro.
  const antes = structuredClone(uno!); antes.datos.sucesos.pendiente = null;
  expect(juego.pensarMural(antes).datos.sucesos.pendiente!.sucesoId).toBe('idea');
  expect(uno!.datos.energia.valor).toBe(0);
  for (const cual of [0, 2]) { const h = juego.crearObra(juego.decidir(uno!, String(cual)), 'artista', 'mural', 'Patio', ''), o = h.datos.obras.hechas.at(-1)!; expect(o.dinero).toBe(uno!.datos.escena.pintor.mural!.opciones![cual]!.paga); expect(o.genero).toBe(uno!.datos.escena.pintor.mural!.opciones![cual]!.genero); expect(h.datos.energia.valor).toBe(0); }
  expect(() => juego.crearObra(juego.decidir(uno!, '0'), 'artista', 'mural', 'Patio', '', undefined, 7)).toThrow();
  // Una pared de una partida anterior no trae ideas y se cobra lo pactado.
  const vieja = structuredClone(uno!); vieja.datos.sucesos.pendiente = null; delete vieja.datos.escena.pintor.mural!.opciones; vieja.datos.escena.pintor.mural!.paga = 1234;
  expect(juego.crearObra(vieja, 'artista', 'mural', 'Patio', 'Urbano').datos.obras.hechas.at(-1)!.dinero).toBe(1234);
});

it('a más nivel, más fácil que te digan que sí', () => {
  const m = artista(), de = (id: string, e: number) => { m.datos.escena.pintor.escalon = e; return probabilidadMural(m, id); };
  expect(de('colegio', 2)).toBeGreaterThan(de('colegio', 1) + 0.1);
  expect(de('colegio', 3)).toBeGreaterThan(de('colegio', 2) + 0.1);
  expect(de('comercio', 1)).toBeGreaterThan(de('comercio', 0) + 0.1);
});

it('lo que se cobra por la fama cae entre las dos cifras', () => {
  const m = structuredClone(base); m.datos.popularidad.de[m.protagonistaId] = 90; m.datos.energia.valor = 100;
  const gana = (x: typeof m) => x.datos.dinero.efectivo - m.datos.dinero.efectivo, marca = marcasDelAnio(m)[0]!, pagos = new Set<number>();
  for (let i = 0; i < 25; i++) {
    const n = gana(juego.hacerCampana({ ...m, azar: m.azar + i * 7919 }, marca.id)), [a, b] = cobroCampana(m, marca);
    expect(n).toBeGreaterThanOrEqual(a); expect(n).toBeLessThanOrEqual(b); pagos.add(n);
    for (const id of ORDEN_ACTOS) { const [x, y] = cobroActo(m, id); if (!y) continue; let h: typeof m; try { h = juego.actoDeFama({ ...m, azar: m.azar + i * 7919 }, id); } catch { continue; } expect(gana(h)).toBeGreaterThanOrEqual(x); expect(gana(h)).toBeLessThanOrEqual(y); }
  }
  expect(pagos.size).toBeGreaterThan(8);
});

it('cada peinado se ve distinto también de niño, y el de casa no es siempre el mismo', () => {
  const a = base.datos.aspecto[base.protagonistaId]!;
  for (const sexo of ['hombre', 'mujer'] as const) {
    const lista = Object.keys(PEINADOS_DE[sexo]) as (keyof (typeof PEINADOS_DE)[typeof sexo])[], cortes = lista.map((p) => poseDe({ ...a, looks: [{ desde: 0, peinado: p }] }, sexo, 8, true).melena.corte);
    expect(new Set(cortes).size).toBe(lista.length);
  }
  const casa = new Set(Array.from({ length: 10 }, (_, semilla) => poseDe({ ...a, rizo: 1, looks: [], semilla }, 'hombre', 8, true).melena.corte));
  expect(casa.size).toBe(5);
  expect(peinadoVisto({ ...a, peinado: 'tupe', looks: [] }, 'hombre', 20)).toBe('tupe');
});

it('las fachadas de los concesionarios se pueden dibujar', () => {
  const l = [...tiendas(5, 'madrid', 2026).flatMap((t) => t.modelos.map((x) => [t.id, x] as const)), ...VEHICULOS.map((v) => ['usados', v.id] as const)];
  for (const [id, modelo] of l) for (const t of decodeURIComponent(imagenRealzada('0 0 160 100', escaparate(id, modelo), BULTO.vehiculo).slice(19)).match(/<\w[^>]*>/g)!) {
    const n = [...t.matchAll(/ ([\w:-]+)="/g)].map((x) => x[1]);
    if (new Set(n).size !== n.length) throw new Error(`${id} ${modelo}: ${t}`);
  }
});

it('se puede salir con alguien desde los 14, con dos años de diferencia como mucho hasta los 18', () => {
  expect([[13, 13], [14, 14], [14, 16], [14, 17], [17, 18], [18, 40]].map(([a, b]) => edadesParaSalir(a!, b!))).toEqual([false, true, true, false, false, true]);
});
