import { expect, it } from 'vitest';
import { DEPORTES, FISICO } from '../../src/datos/deportes/deportes';
import { PREMIOS } from '../../src/datos/deportes/premios';
import { momentosDe } from '../../src/interfaz/momentos';
import { cargar, type Almacen } from '../../src/guardado/almacen';
import { aTexto } from '../../src/guardado/formato';
import type { Mundo } from '../../src/motor/tipos';
import * as juego from '../../src/sistemas';
import { motivoNoElegir, motivoNoEntrenar, posibilidadEmpezar, techoTecnica } from '../../src/sistemas/atleta';
import { conPermisos } from '../decidir';
import { atleticoEn, caracterDe } from '../../src/sistemas/caracter';

const resolver = (m: Mundo) => { for (let k = 0; k < 40 && m.datos.sucesos.pendiente; k++) m = juego.decidir(m, m.datos.sucesos.pendiente.opciones.find((o) => !o.no)!.id); return m; };
const conEdad = (semilla: number, edad: number, deporte: number, fisico = 50) => { let m = juego.nuevaVida(semilla, 2026, { origen: 'acomodada', talento: deporte >= 70 ? 'deporte' : null, atributos: { fisico } }); for (let i = 0; i < edad; i++) m = resolver(juego.envejecer(m)); return conPermisos(m); };
const media = (n: number[]) => n.reduce((a, b) => a + b, 0) / n.length;
const flojos = [1, 2, 3, 4, 5, 6].map((s) => conEdad(s, 9, 12, 12)), buenos = [1, 2, 3, 4, 5, 6].map((s) => conEdad(s, 9, 92, 88));

it('al empezar hay tres finales donde se elige posición y dos donde no, y cada uno tiene su cuadro', () => {
  const vistos = { con: new Set<string>(), sin: new Set<string>() };
  for (const m of [...flojos, ...buenos]) for (const f of DEPORTES) for (let p = 0; p < (f.posiciones?.length ?? 1); p++) {
    const n = juego.elegirDeporte(m, f.id, p), x = n.datos.atleta.acceso!;
    vistos[f.posiciones ? 'con' : 'sin'].add(x.sale);
    const cuadro = momentosDe(m, n)[0]!;
    expect(cuadro.titulo).toBe(x.sale === 'no' ? 'No te han aceptado' : x.sale === 'otra' ? 'Te aceptan, pero en otro puesto' : 'Te han aceptado');
    expect(cuadro.datos.flat().join()).not.toMatch(/undefined|NaN/);
    if (x.sale === 'no') { expect(n.datos.atleta.deporte).toBeNull(); expect(motivoNoElegir(n, f.id)).toBe('Este año no te han aceptado'); }
    else { expect(n.datos.atleta.deporte).toBe(f.id); if (f.posiciones) expect(n.datos.atleta.posicion === p).toBe(x.sale === 'si'); }
  }
  expect([...vistos.con].sort()).toEqual(['no', 'otra', 'si']);
  expect([...vistos.sin].sort()).toEqual(['no', 'si']);
});

it('quien es poco atlético lo tiene mucho más difícil, y empieza peor', () => {
  const p = (l: Mundo[]) => media(l.flatMap((m) => DEPORTES.map((f) => posibilidadEmpezar(m, f.id))));
  expect(p(buenos)).toBeGreaterThan(0.9); expect(p(flojos)).toBeLessThan(0.5);
  expect(media(buenos.map((m) => atleticoEn(caracterDe(m, m.protagonistaId))))).toBeGreaterThan(media(flojos.map((m) => atleticoEn(caracterDe(m, m.protagonistaId)))) + 15);
});

it('en ningún deporte salen todas las habilidades iguales, y las de tu puesto son las mejores', () => {
  for (const f of DEPORTES) {
    const amplitud: number[] = [], ventaja: number[] = [];
    for (const m of buenos) for (let p = 0; p < (f.posiciones?.length ?? 1); p++) {
      const n = juego.elegirDeporte(m, f.id, p), at = n.datos.atleta;
      if (at.deporte !== f.id) continue;
      const t = at.tecnica[f.id]!, v = Object.values(t);
      expect(new Set(v).size, f.id).toBeGreaterThan(1);
      amplitud.push(Math.max(...v) - Math.min(...v));
      const clave: string[] | undefined = f.posiciones?.[at.posicion]!.clave;
      if (clave) ventaja.push(media(clave.map((h) => techoTecnica(n, f.id, h))) - media(f.tecnica.filter(([h]) => !clave.includes(h)).map(([h]) => techoTecnica(n, f.id, h))));
      expect(new Set(Object.values(at.fisico)).size).toBeGreaterThan(1);
    }
    expect(media(amplitud), f.id).toBeGreaterThan(4);
    if (ventaja.length) expect(media(ventaja), f.id).toBeGreaterThan(4);
  }
});

it('entrenar no cuesta dinero y cada habilidad se trabaja una vez al año', () => {
  for (const f of DEPORTES) {
    let m = buenos.map((x) => juego.elegirDeporte(x, f.id, 0)).find((x) => x.datos.atleta.deporte === f.id && !motivoNoEntrenar(x, 'fisico', FISICO[0]![0]))!;
    const dinero = m.datos.dinero.efectivo;
    for (const [tipo, h] of [['tecnico', f.tecnica[0]![0]], ['fisico', FISICO[0]![0]], ['tecnico', f.tecnica[1]![0]]] as const) {
      expect(motivoNoEntrenar(m, tipo, h)).toBeNull();
      m = resolver(juego.entrenar(m, tipo, h));
      if (!motivoNoEntrenar(m, tipo, h)?.startsWith('Te estás')) expect(motivoNoEntrenar(m, tipo, h)).toMatch(/Ya lo has hecho este año|decisión|energía|salud/);
      expect(() => juego.entrenar(m, tipo, h)).toThrow();
    }
    expect(m.datos.dinero.efectivo).toBe(dinero);
  }
});

it('todos los deportes dan premios, y los de juventud respetan la edad', () => {
  let m = buenos[0]!;
  const dados = new Set(m.datos.deportes.premios.map((p) => p.deporte));
  for (const f of DEPORTES) if (!['rugby', 'voleibol', 'beisbol'].includes(f.id)) expect(dados.has(f.id), f.id).toBe(true);
  for (const p of m.datos.deportes.premios) { expect(PREMIOS[p.id!], p.nombre).toBeDefined(); expect(p.quien).toBeTruthy(); expect(p.nombre).not.toContain('{'); }
  m = resolver(juego.envejecer(m));
  const d = m.datos.deportes, jugadores = new Map(Object.values(d.clubes).flatMap((c) => c.plantilla.map((j) => [j.n + c.nombre, j] as const)));
  for (const p of d.premios.filter((x) => x.anio === d.anio && x.id === 'kopa')) { const j = jugadores.get(p.quien + p.club); if (j) expect(d.anio - j.a).toBeLessThan(21); }
});

it('una partida de antes, con todo igual, se separa al abrirla', async () => {
  const m = structuredClone(buenos.map((x) => juego.elegirDeporte(x, 'tenis')).find((x) => x.datos.atleta.deporte === 'tenis')!), at = m.datos.atleta;
  delete at.perfil;
  for (const h of Object.keys(at.tecnica.tenis!)) at.tecnica.tenis![h] = 6;
  for (const h of Object.keys(at.fisico)) at.fisico[h] = 18;
  const texto = aTexto(m), n = (await cargar({ leer: async () => texto } as unknown as Almacen, 1)).datos.atleta;
  expect(new Set(Object.values(n.tecnica.tenis!)).size).toBeGreaterThan(4);
  expect(new Set(Object.values(n.fisico)).size).toBeGreaterThan(3);
});
