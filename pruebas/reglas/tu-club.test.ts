import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { deTexto } from '../../src/guardado/formato';
import type { Mundo } from '../../src/motor/tipos';
import { motivoNoTrato, objetivoClub, traspasoA } from '../../src/sistemas/atleta';
import * as juego from '../../src/sistemas';
import { decidirTodo } from '../decidir';

const abrir = (): Mundo => decidirTodo(deTexto(readFileSync('pruebas/partidas/v17.json', 'utf8')).mundo);

describe('lo que pides en tu club', () => {
  it('el traspaso depende de tu nivel y de que tu club te deje, y con oferta no hay trampa', () => {
    const m = abrir(), a = m.datos.atleta, otros = Object.values(m.datos.deportes.clubes).filter((c) => c.deporte === a.deporte && c.id !== a.equipo!.clubId);
    expect(traspasoA(m, a.equipo!.clubId!).no).toBeTruthy();
    const mirados = otros.map((c) => ({ c, x: traspasoA(m, c.id) })), si = mirados.filter(({ x }) => !x.no);
    expect(si.length).toBeGreaterThan(0);
    const peor = structuredClone(m); peor.datos.atleta.nivel = 25;
    const quieren = (y: Mundo) => otros.reduce((n, c) => n + (traspasoA(y, c.id).no ? 0 : traspasoA(y, c.id).quieren), 0);
    expect(quieren(peor)).toBeLessThan(quieren(m));
    let ofertas = 0;
    for (const { c } of si.slice(0, 20)) { const y = juego.pedirTraspaso(m, c.id); if (y.datos.atleta.ofertas.length > a.ofertas.length) { ofertas++; expect(y.datos.atleta.ofertas.some((o) => o.clubId === c.id)).toBe(true); } expect(JSON.stringify(y)).not.toContain('NaN'); }
    expect(ofertas).toBeLessThanOrEqual(si.length);
  });
  it('descansar quita cansancio, dos veces al año como mucho, y la mejora nunca baja el sueldo', () => {
    let m = structuredClone(abrir()); m.datos.atleta.fatiga = 80;
    m = juego.enElEquipo(m, 'descanso'); expect(m.datos.atleta.fatiga).toBeLessThan(80);
    m = juego.enElEquipo(m, 'descanso'); expect(motivoNoTrato(m, 'descanso')).toBeTruthy();
    if (!motivoNoTrato(m, 'mejora')) { const antes = m.datos.atleta.equipo!.sueldo, y = juego.enElEquipo(m, 'mejora'); expect(y.datos.atleta.equipo!.sueldo).toBeGreaterThanOrEqual(antes); expect(motivoNoTrato(y, 'mejora')).toBeTruthy(); }
  });
  it('la temporada termina de una de las cinco maneras, y el club te dice qué espera', () => {
    let m = abrir(); const vistos = new Set<string>();
    expect(objetivoClub(m)!.texto).toBeTruthy();
    for (let i = 0; i < 6; i++) { m = decidirTodo(juego.envejecer(m)); const f = m.datos.atleta.fin; if (f?.como) { vistos.add(f.como); expect(f.titulo && f.texto).toBeTruthy(); expect(f.texto).not.toMatch(/undefined|NaN/); } }
    expect(vistos.size).toBeGreaterThan(0);
    for (const x of vistos) expect(['campeon', 'segundo', 'ascenso', 'descenso', 'fin']).toContain(x);
  });
});
