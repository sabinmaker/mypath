import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { PAISES } from '../../src/datos/paises';
import { deTexto } from '../../src/guardado/formato';
import { persona, protagonista } from '../../src/motor/consultas';
import type { Mundo } from '../../src/motor/tipos';
import * as juego from '../../src/sistemas';
import { humorDe } from '../../src/sistemas/caracter';
import { energiaDe } from '../../src/sistemas/energia';
import { dominio, planMudanza, probabilidadFuera } from '../../src/sistemas/residencia';
import { motivoIdioma, notaIdioma } from '../../src/sistemas/trabajo';
import { decidirTodo } from '../decidir';

const base = () => { const m = structuredClone(decidirTodo(deTexto(readFileSync('pruebas/partidas/con-cosas.json', 'utf8')).mundo)); m.datos.dinero.efectivo = 200_000; m.datos.energia.valor = 100; m.datos.energia.veces = {}; m.datos.enfermedades.baja = 0; m.datos.justicia.antecedentes = []; return m; };
const en = (pais: string, idiomas: Record<string, number>): Mundo => { const m = base(), yo = persona(m, m.protagonistaId); yo.paisId = pais; yo.ciudadId = PAISES.find((p) => p.id === pais)!.ciudades[0]!.id; m.datos.residencia.idiomas = idiomas; return m; };

it('mudarse no gasta energía, ni la pide', () => {
  const m = base(); m.datos.energia.valor = 0;
  expect(planMudanza(m, 'pt-lisboa', 'libre', false).motivo ?? '').not.toMatch(/energía/i);
  const via = protagonista(m).paisId === 'pt' ? 'libre' : (['libre', 'buscar'] as const).find((v) => !planMudanza(m, 'pt-lisboa', v, false).motivo)!;
  const x = juego.emigrar(m, 'pt-lisboa', via, false);
  expect(protagonista(x).paisId).toBe('pt'); expect(energiaDe(x)).toBe(0);
});

it('se puede estudiar cualquier idioma, por tu cuenta o con un curso', () => {
  for (const idioma of ['japonés', 'urdu', 'francés']) {
    const m = base(); delete m.datos.residencia.idiomas[idioma];
    const solo = juego.practicar(juego.estudiarIdioma(m, idioma), 'idiomas'), curso = juego.cursoDeIdioma(m, idioma);
    expect(dominio(solo, idioma)).toBeGreaterThan(5); expect(dominio(curso, idioma)).toBeGreaterThan(dominio(solo, idioma));
    expect(solo.datos.dinero.efectivo).toBe(m.datos.dinero.efectivo); expect(curso.datos.dinero.efectivo).toBeLessThan(m.datos.dinero.efectivo);
  }
});

it('el idioma cuenta según el trabajo, y el inglés sirve en muchos', () => {
  const ingles = en('pk', { español: 100, inglés: 80 }), nada = en('pk', { español: 100, inglés: 5 }), local = en('pk', { español: 100, urdu: 80 });
  expect(motivoIdioma(ingles, { oficio: 'programador' })).toBeNull(); expect(notaIdioma(ingles, { oficio: 'programador' })).toMatchObject({ bien: true });
  expect(motivoIdioma(nada, { oficio: 'programador' })).toMatch(/urdu o inglés/);
  expect(motivoIdioma(ingles, { oficio: 'abogado' })).toBe('Para este puesto piden hablar bien urdu');
  expect(motivoIdioma(local, { oficio: 'abogado' })).toBeNull(); expect(notaIdioma(local, { oficio: 'abogado' })).toBeNull();
  // Para el campo casi no hace falta hablar; para vender, sí.
  expect(notaIdioma(nada, { oficio: 'jornalero' })).toMatchObject({ bien: true }); expect(notaIdioma(nada, { oficio: 'dependiente' })).toMatchObject({ bien: false });
  // En Japón el inglés sirve menos para la sanidad que en Pakistán.
  const bueno = { español: 100, inglés: 95 };
  expect(motivoIdioma(en('pk', bueno), { oficio: 'medico' })).toBeNull(); expect(motivoIdioma(en('jp', bueno), { oficio: 'medico' })).toMatch(/japonés$/);
  // En un país de habla inglesa no se ofrece el inglés como alternativa.
  expect(motivoIdioma(en('us', { español: 100 }), { oficio: 'programador' })).toBe('Para este puesto piden hablar bien inglés');
  const sabe = base(), no = base(); sabe.datos.residencia.idiomas = { español: 100, inglés: 90 }; no.datos.residencia.idiomas = { español: 100 };
  expect(probabilidadFuera(sabe, 'jp-tokio')).toBeGreaterThan(probabilidadFuera(no, 'jp-tokio'));
});

it('el sentido del humor varía de una persona a otra y va de 0 a 100', () => {
  const m = base(), n = Object.keys(m.datos.caracter).map((id) => humorDe(m, id));
  expect(n.every((x) => x >= 0 && x <= 100)).toBe(true);
  expect(Math.max(...n) - Math.min(...n)).toBeGreaterThan(35);
  expect(n.reduce((a, b) => a + b, 0) / n.length).toBeGreaterThan(35); expect(n.reduce((a, b) => a + b, 0) / n.length).toBeLessThan(70);
});
