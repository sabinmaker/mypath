/** Las ligas de Arabia Saudí, Argentina y Brasil, y lo que paga cada una. */
import { readFileSync, writeFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { Mundo } from '../../src/motor/tipos';
import { aTexto, deTexto } from '../../src/guardado/formato';
import * as juego from '../../src/sistemas';
import { sueldoPro } from '../../src/sistemas/atleta';
import { clubPorId, idLiga, ligaDeClub, zonas } from '../../src/sistemas/deportes';
import { resolver } from '../ayudas';

const m = juego.nuevaVida(7, 2026, { paisId: 'es' }), paga = (id: string, nivel: number, w = m) => sueldoPro(w, clubPorId(w, id), nivel);

it('el mismo jugador cobra según la liga: Arabia Saudí, muchísimo; Argentina, poco', () => {
  const [sa, en, es, br, ar] = ['saudi-al-nassr', 'premier-tottenham', 'laliga-real-betis', 'brasileirao-flamengo', 'argentina-river-plate'].map((x) => paga(x, 88)) as [number, number, number, number, number];
  expect(sa).toBeGreaterThan(en * 3); expect(en).toBeGreaterThan(es); expect(es).toBeGreaterThan(br); expect(br).toBeGreaterThan(ar * 1.8);
  expect(paga('saudi-al-nassr', 95)).toBeGreaterThan(40_000_000); expect(paga('laliga-real-madrid', 95)).toBeLessThan(20_000_000);
  // Un jugador corriente de la Premier, millones; uno de un club modesto argentino, no.
  expect(paga('premier-tottenham', 77)).toBeGreaterThan(1_000_000); expect(paga('argentina-aldosivi', 61)).toBeLessThan(120_000);
  // Al subir de nivel siempre se cobra más.
  for (const x of ['saudi-abha', 'nba-boston-celtics', 'laliga-getafe']) for (let n = 50; n < 95; n += 5) expect(paga(x, n + 5)).toBeGreaterThanOrEqual(paga(x, n));
});

it('cada una con sus equipos, sus descensos y su copa, y ninguna en la Champions', () => {
  let w: Mundo = m; for (let i = 0; i < 6; i++) w = resolver(juego.envejecer(w));
  const d = w.datos.deportes;
  for (const [id, pais, n, bajan] of [['saudi', 'sa', 18, 3], ['argentina', 'ar', 30, 2], ['brasileirao', 'br', 20, 4]] as const) {
    expect(idLiga('futbol', pais, 1)).toBe(id);
    expect(d.ligas[id]!.equipos).toHaveLength(n); expect(zonas(d.ligas[id]!).descenso).toBe(bajan);
    expect(zonas(d.ligas[`futbol-${pais}-2`]!).asciende).toBe(bajan); expect(d.ligas[`futbol-${pais}-2`]!.equipos).toHaveLength(20);
    expect(d.copas[id]!.campeon).toBeTruthy(); expect(d.ligas[id]!.campeones.length).toBeGreaterThan(3);
    expect(d.ligas[id]!.equipos.some((x) => x.startsWith('futbol-'))).toBe(true);
    expect([...d.europa.champions, ...d.europa.europa].some((x) => x.startsWith(id))).toBe(false);
  }
});

it('las grandes de Arabia Saudí van a por jugadores mejores que su equipo', () => {
  const cuenta = (nivel: number) => {
    const s = deTexto(readFileSync('pruebas/partidas/v33-saudi.json', 'utf8')).mundo; let n = 0;
    for (let i = 0; i < 12; i++) { const x = structuredClone(s); x.azar += i * 7919; x.datos.atleta.nivel = nivel; x.datos.atleta.merma = 0; x.datos.sucesos.pendiente = null; const y = resolver(juego.envejecer(x)); n += y.datos.atleta.ofertas.filter((o) => ['al-hilal', 'al-nassr', 'al-ahli', 'al-ittihad', 'al-qadsiah'].some((c) => o.clubId === `saudi-${c}`)).length; }
    return n;
  };
  expect(cuenta(88)).toBeGreaterThan(0);
});

it('quien ya jugaba en la liga inventada de Arabia Saudí sigue en su equipo, ahora contra los de verdad', () => {
  const texto = readFileSync('pruebas/partidas/v33-saudi.json', 'utf8'), antes = JSON.parse(texto), { mundo: w } = deTexto(texto), e = w.datos.atleta.equipo!, d = w.datos.deportes;
  const viejo = (antes.mundo ?? JSON.parse(antes.contenido ?? '{}').mundo)?.datos;
  if (viejo) { expect(e.clubId).toBe(viejo.atleta.equipo.clubId); expect(clubPorId(w, e.clubId!).plantilla).toHaveLength(viejo.deportes.clubes[e.clubId!].plantilla.length); expect(e.sueldo).toBeGreaterThanOrEqual(viejo.atleta.equipo.sueldo); }
  expect(ligaDeClub(w, e.clubId)!.id).toBe('saudi'); expect(d.ligas['futbol-sa-1']).toBeUndefined();
  expect(d.ligas.saudi!.equipos).toHaveLength(18); expect(d.ligas.saudi!.equipos.filter((x) => x.startsWith('saudi-'))).toHaveLength(17); expect(d.ligas['futbol-sa-2']!.equipos).toHaveLength(20);
  for (const l of Object.values(d.ligas)) for (const x of l.equipos) expect(d.clubes[x], x).toBeTruthy();
  for (const x of d.tuyos.pendientes) expect(d.clubes[x.rival!], x.rival!).toBeTruthy();
  let y: Mundo = w; for (let i = 0; i < 8; i++) y = resolver(juego.envejecer(resolver(y)));
  expect(y.datos.deportes.ligas.saudi!.tabla).toHaveLength(18); expect(y.datos.deportes.ligas.argentina!.tabla).toHaveLength(30);
});

it('una partida cualquiera de antes también las recibe', () => {
  const { mundo: w } = deTexto(readFileSync('pruebas/partidas/v33.json', 'utf8'));
  expect(['saudi', 'argentina', 'brasileirao'].map((x) => w.datos.deportes.ligas[x]?.equipos.length)).toEqual([18, 30, 20]);
  const y = resolver(juego.envejecer(resolver(w))); expect(y.datos.deportes.ligas.brasileirao!.campeon).toBeTruthy();
});

it.runIf(process.env.PARTIDA_34)('escribe la partida de referencia', () => writeFileSync('pruebas/partidas/v34.json', aTexto(resolver(deTexto(readFileSync('pruebas/partidas/v33-saudi.json', 'utf8')).mundo), new Date('2026-12-28'))));
