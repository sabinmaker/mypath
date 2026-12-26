import { expect, it } from 'vitest';
import { PRUEBAS } from '../../src/datos/atencion';
import { motivoNoConsulta, motivoNoOperar, motivoNoPrueba, motivoNoRehabilitar } from '../../src/sistemas/atencion';
import { CUIDADOS } from '../../src/datos/mascotas';
import { FICHAS_RED, REDES } from '../../src/datos/redes';
import { requisitosPublicar } from '../../src/sistemas/redes';
import type { Mundo } from '../../src/motor/tipos';
import { actuar, decidir, envejecer, nuevaVida } from '../../src/sistemas';
import { emparejar } from '../../src/sistemas/familias';
import { parejaActual } from '../../src/sistemas/parentesco';
import { accionesCon, amigosDesde, amistades, agotadas, AMIGO, sinAmistad, vinculoCon } from '../../src/sistemas/vinculos';
import { resolver } from '../ayudas';

const hasta = (semilla: number, edad: number) => { let m = nuevaVida(semilla, 2026, { paisId: 'es' }); for (let i = 0; i < edad; i++) m = resolver(envejecer(resolver(m))); return structuredClone(resolver(m)); };
const vidas = [3, 4, 5].map((s) => hasta(s, 10));
const conocidos = (m: Mundo) => amistades(m).filter((id) => sinAmistad(m, id));

it('pedir ser amigos acerca de verdad, y no a todos por igual', () => {
  const quedan = new Set<number>(); let noes = 0;
  for (const base of vidas) for (const id of conocidos(base).slice(0, 8)) for (const c of [30, 54]) {
    const m = structuredClone(base); vinculoCon(m, id)!.cercania = c; delete vinculoCon(m, id)!.enemistad; m.azar += c * 7919;
    const n = actuar(m, id, 'amistad'), v = vinculoCon(n, id)!;
    if (sinAmistad(n, id)) { noes++; expect(v.cercania).toBeLessThan(c); continue; }
    expect(v.cercania).toBeGreaterThanOrEqual(AMIGO + 2);
    expect(v.cercania).toBeGreaterThan(c + 4);
    quedan.add(Math.round(v.cercania));
  }
  expect(quedan.size).toBeGreaterThan(4);
  expect(noes).toBeGreaterThan(0);
});

it('se puede pedir ser amigos aunque ya se haya hecho todo lo del año', () => {
  let m = structuredClone(vidas[0]!); const id = conocidos(m)[0]!;
  for (let i = 0; i < 8 && !agotadas(m, id); i++) { m = structuredClone(m); vinculoCon(m, id)!.cercania = 40; m = resolver(actuar(m, id, accionesCon(m, id).find((a) => a.clase === 'charla' || a.clase === 'cumplido' || a.clase === 'juntos')!.id)); }
  m = structuredClone(m); vinculoCon(m, id)!.cercania = 40; delete vinculoCon(m, id)!.enemistad;
  expect(agotadas(m, id)).toBe(true);
  expect(accionesCon(m, id).map((a) => a.id)).toEqual(['amistad']);
  // Se pregunta una vez al año, y después solo queda dejarlo, si os habéis hecho amigos.
  expect(accionesCon(resolver(actuar(m, id, 'amistad')), id).filter((a) => a.id !== 'finamistad')).toEqual([]);
});

/** Pasan los años hasta que se plantea algo, sin hacer caso a nadie. */
function pasar(m: Mundo, origen: string, suceso: RegExp, tope = 25): Mundo | null {
  for (let i = 0; i < tope; i++) {
    m = envejecer(m);
    for (let j = 0; j < 40 && m.datos.sucesos.pendiente; j++) {
      const p = m.datos.sucesos.pendiente;
      if (p.origen === origen && suceso.test(p.sucesoId)) return m;
      m = decidir(m, p.opciones.find((o) => !o.no)!.id);
    }
  }
  return null;
}

it('una amistad abandonada se acaba con una conversación, y solo una vez', () => {
  const m = structuredClone(vidas[1]!), id = conocidos(m)[0]!, v = vinculoCon(m, id)!;
  Object.assign(v, { cercania: 26, maxima: 62, accion: m.anio - 4 }); delete v.papel; delete v.enemistad;
  const n = pasar(m, 'vinculos', new RegExp(`^fin:${id}$`), 3)!;
  expect(n).toBeTruthy();
  const fin = decidir(n, 'aceptar'), w = vinculoCon(fin, id)!;
  expect(w).toMatchObject({ distante: true, fin: n.anio });
  expect(sinAmistad(fin, id)).toBe(true);
  expect(fin.datos.diario.at(-1)!.texto).toMatch(/habéis dejado de ser amig[oa]s/);
  expect(pasar(fin, 'vinculos', new RegExp(`^fin:${id}$`), 5)).toBeNull();
  expect(vinculoCon(decidir(n, 'reprochar'), id)!.enemistad).toBe(true);
  // Pedir perdón casi nunca basta, pero a veces sí. Con un trato corriente, sin depender de quién haya tocado.
  Object.assign(vinculoCon(n, id)!.trato, { confianza: 60, roce: 5 }); delete vinculoCon(n, id)!.enemistad;
  const veces = Array.from({ length: 60 }, (_, i) => { const c = structuredClone(n); c.azar += i * 7919; return vinculoCon(decidir(c, 'arreglar'), id)!.fin === undefined; }).filter(Boolean).length;
  expect(veces).toBeGreaterThan(0); expect(veces).toBeLessThan(35);
});

it('una pareja descuidada rompe contigo', () => {
  const m = hasta(6, 24), id = conocidos(m)[0]!;
  for (const p of m.datos.parejas) if (p.hasta === null && [p.a, p.b].includes(id)) { p.hasta = m.anio; p.fin = 'ruptura'; }
  const mia = parejaActual(m, m.protagonistaId); if (mia) { mia.hasta = m.anio; mia.fin = 'ruptura'; }
  emparejar({ mundo: m } as never, m.protagonistaId, id);
  Object.assign(vinculoCon(m, id)!, { cercania: 18, maxima: 80, accion: m.anio - 5 });
  const n = pasar(m, 'romance', /^deja$/, 6)!;
  expect(n).toBeTruthy();
  expect(n.datos.sucesos.pendiente!.personaId).toBe(id);
  expect(parejaActual(n, n.protagonistaId)).toBeTruthy();
  expect(parejaActual(decidir(n, 'aceptar'), n.protagonistaId)).toBeNull();
});

it('se sabe desde cuándo sois amigos, y al retomar una amistad rota la cuenta empieza de nuevo', () => {
  const pedir = (base: Mundo, id: string) => { for (let i = 0; i < 40; i++) { const x = structuredClone(base); x.azar += i * 7919; x.datos.energia.veces = {}; vinculoCon(x, id)!.cercania = 54; delete vinculoCon(x, id)!.enemistad; const n = actuar(x, id, 'amistad'); if (!sinAmistad(n, id)) return structuredClone(n); } throw new Error('nunca acepta'); };
  const base = vidas[0]!, id = conocidos(base).find((x) => vinculoCon(base, x)!.maxima < AMIGO)!;
  expect(amigosDesde(base, id)).toBeNull();
  const m = pedir(base, id), anio = m.anio;
  expect(amigosDesde(m, id)).toBe(anio);
  m.anio += 5; expect(amigosDesde(m, id)).toBe(anio);
  // En una partida antigua, sin ese dato, sale del diario.
  const vieja = structuredClone(m); delete vinculoCon(vieja, id)!.amigos; expect(amigosDesde(vieja, id)).toBe(anio);
  Object.assign(vinculoCon(m, id)!, { cercania: 40, fin: m.anio }); expect(amigosDesde(m, id)).toBeNull();
  expect(amigosDesde(pedir(m, id), id)).toBe(anio + 5);
});

it('publicar en las redes y cuidar de una mascota no gastan energía', () => {
  const m = vidas[0]!;
  for (const red of REDES) for (const f of FICHAS_RED[red].formatos) expect(requisitosPublicar(m, red, f.id).energia ?? 0).toBe(0);
  expect(Object.values(CUIDADOS).some((c) => 'energia' in c)).toBe(false);
});

it('sin nada de energía se puede ir al médico, operarse y hacer rehabilitación', () => {
  const m = structuredClone(vidas[0]!), sinFuerzas = /energía/;
  Object.assign(m.datos.energia, { valor: 0, veces: {} }); m.datos.dinero.efectivo = 1_000_000;
  m.datos.atencion.lesiones = [{ id: 'esguince', falta: 60 } as (typeof m.datos.atencion.lesiones)[number]];
  for (const motivo of [motivoNoConsulta(m), motivoNoRehabilitar(m, 'esguince'), motivoNoOperar(m, 'esguince'), ...PRUEBAS.map((p) => motivoNoPrueba(m, p.id))]) expect(motivo ?? '').not.toMatch(sinFuerzas);
});
