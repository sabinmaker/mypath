import { expect, it } from 'vitest';
import type { Mundo } from '../../src/motor/tipos';
import { actuar, envejecer, motivoBloqueo, nuevaVida } from '../../src/sistemas';
import { parentesco } from '../../src/sistemas/parentesco';
import { gustoPor } from '../../src/sistemas/sintonia';
import { accionesCon, AMIGO, conPapel, vinculoCon } from '../../src/sistemas/vinculos';
import { resolver } from '../ayudas';

const crecer = (m: Mundo, anios: number) => { for (let i = 0; i < anios; i++) { m = resolver(m); if (motivoBloqueo(m)) break; m = envejecer(m); } return resolver(m); };
const nota = (m: Mundo, id: string) => vinculoCon(m, id)!.cercania;
const reparto = (l: number[]) => ({ bajas: l.filter((n) => n < 35).length / l.length, medias: l.filter((n) => n >= 40 && n <= 60).length / l.length, altas: l.filter((n) => n >= 70).length / l.length });
const vidas = Array.from({ length: 40 }, (_, i) => crecer(nuevaVida(9000 + i * 37, 2026), 9));

it('los abuelos y los hermanos no empiezan siempre por la mitad: los hay cercanos y los hay fríos', () => {
  const de = (que: RegExp) => Array.from({ length: 160 }, (_, i) => nuevaVida(500 + i * 13, 2026)).flatMap((m) => Object.keys(m.datos.vinculos.con).filter((id) => que.test(parentesco(m, m.protagonistaId, id) ?? '')).map((id) => nota(m, id)));
  for (const que of [/^abuel/, /^herman/]) {
    const r = reparto(de(que));
    expect(r.bajas).toBeGreaterThan(0.12);
    expect(r.altas).toBeGreaterThan(0.12);
    expect(r.medias).toBeLessThan(0.5);
  }
  // Con los padres, casi siempre bien de pequeño, pero no siempre igual.
  const padres = de(/^(padre|madre)$/);
  expect(Math.max(...padres) - Math.min(...padres)).toBeGreaterThan(35);
  expect(padres.reduce((a, b) => a + b, 0) / padres.length).toBeGreaterThan(62);
});

it('en una misma clase hay de todo, y nadie llega siendo ya tu amigo', () => {
  const clases = vidas.map((m) => conPapel(m, 'clase').map((id) => nota(m, id))).filter((l) => l.length >= 6);
  expect(clases.length).toBeGreaterThan(20);
  const ancho = clases.map((l) => Math.max(...l) - Math.min(...l)).sort((a, b) => a - b);
  expect(ancho[ancho.length >> 1]).toBeGreaterThan(26);
  expect(clases.flat().every((n) => n < AMIGO + 15)).toBe(true);
});

it('la misma interacción sienta distinto a cada persona, y a alguna le resta', () => {
  for (const accion of ['hablar', 'broma', 'cumplidologro']) {
    const cambios = vidas.flatMap((m) => Object.keys(m.datos.vinculos.con).filter((id) => accionesCon(m, id).some((a) => a.id === accion)).slice(0, 14).map((id) => ({ d: Math.round((nota(actuar(m, id, accion), id) - nota(m, id)) * 10) / 10, g: gustoPor(m, id, accion === 'cumplidologro' ? 'cumplido' : 'charla', accion) })));
    const resta = cambios.filter((x) => x.d < 0).length / cambios.length, gusta = cambios.filter((x) => x.g > 0.3), no = cambios.filter((x) => x.g < -0.3), media = (l: typeof cambios) => l.reduce((n, x) => n + x.d, 0) / l.length;
    expect(new Set(cambios.map((x) => x.d)).size).toBeGreaterThan(30);
    expect(resta).toBeGreaterThan(0.06);
    expect(resta).toBeLessThan(0.45);
    expect(media(gusta)).toBeGreaterThan(media(no) + 2);
  }
});

it('la sintonía es de cada vida: la misma partida da siempre lo mismo', () => {
  const a = nuevaVida(77, 2026), b = nuevaVida(77, 2026);
  expect(Object.keys(a.datos.vinculos.con).map((id) => nota(a, id))).toEqual(Object.keys(b.datos.vinculos.con).map((id) => nota(b, id)));
});
