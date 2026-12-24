import { expect, it } from 'vitest';
import { SUCESOS } from '../../src/datos/sucesos';
import { DE_DUELO, DE_EQUIPO } from '../../src/datos/sucesos/partidos';
import { AFICIONES } from '../../src/datos/aficiones';
import { DELITOS } from '../../src/datos/justicia';
import type { Mundo } from '../../src/motor/tipos';
import { decidir, envejecer, nuevaVida } from '../../src/sistemas';
import { resolver } from '../ayudas';

it('ninguna edad temprana trae siempre lo mismo, y a veces no pasa nada', () => {
  const cuenta: Record<string, number> = {}, vidas = 60;
  let decidido = 0;
  for (let s = 0; s < vidas; s++) {
    let m = nuevaVida(s * 31 + 5, 2026, { paisId: 'es' });
    for (let e = 1; e <= 6; e++) {
      m = envejecer(m);
      for (const [id, anio] of Object.entries(m.datos.sucesos.vistos)) if (anio === m.anio) { cuenta[`${e} ${id}`] = (cuenta[`${e} ${id}`] ?? 0) + 1; if (e === 2 && SUCESOS.find((x) => x.id === id)!.opciones) decidido++; }
      m = resolver(m);
    }
  }
  for (const [que, n] of Object.entries(cuenta)) expect(n / vidas, que).toBeLessThan(0.3);
  expect(decidido).toBeLessThan(vidas * 0.6);
  expect(Object.keys(cuenta).filter((x) => x.startsWith('4 ')).length).toBeGreaterThan(12);
});

it('los partidos piden aficiones que existen y los delitos de los sucesos también', () => {
  for (const c of [...DE_EQUIPO, ...DE_DUELO]) expect(AFICIONES.some((a) => `aficion:${a.id}` === c), c).toBe(true);
  for (const s of SUCESOS) for (const r of (s.opciones ?? []).flatMap((o) => o.resultados)) {
    const id = r.detenido ?? r.delito ?? r.acusado;
    if (id) { const d = DELITOS.find((x) => x.id === id); expect(d, s.id).toBeDefined(); if (r.detenido) expect(s.edad[0], s.id).toBeGreaterThanOrEqual(14); }
  }
});

/** Pone delante un acontecimiento concreto y elige una opción. */
function plantear(m: Mundo, id: string, opcion: string): Mundo {
  const s = SUCESOS.find((x) => x.id === id)!, copia = structuredClone(m);
  copia.datos.sucesos.pendiente = { sucesoId: id, texto: s.texto, opciones: s.opciones!.map((o) => ({ id: o.id, texto: o.texto })) };
  return decidir(copia, opcion);
}

it('lo que decides tiene consecuencias: ganar la semifinal lleva a la final, y un robo puede acabar en detención', () => {
  const finales = new Set<boolean>(), detenido = new Set<boolean>();
  let campeones = 0;
  for (let s = 0; s < 25; s++) {
    let m = nuevaVida(s + 900, 2026, { paisId: 'es' });
    while (m.anio < 2026 + 19) m = resolver(envejecer(m));
    const tras = plantear(m, 'partido-ultimo', 'b');
    finales.add(tras.datos.sucesos.futuro.some((f) => f.suceso === 'partido-final'));
    // Quien no destaca en deporte gana pocas veces: hacen falta varias finales para verlo.
    if ([0, 1, 2, 3].some((k) => plantear({ ...m, azar: m.azar + k * 7919 }, 'partido-final', 'a').datos.sucesos.huellas.includes('campeon'))) campeones++;
    detenido.add(!!plantear(m, 'j-tienda-reto', 'a').datos.justicia.enCurso);
  }
  expect(finales.size).toBe(2);
  expect(detenido.size).toBe(2);
  expect(campeones).toBeGreaterThan(0);
  expect(campeones).toBeLessThan(25);
});
