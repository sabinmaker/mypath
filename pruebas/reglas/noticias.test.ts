import { writeFileSync } from 'node:fs';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { LEYES, NOTICIAS, PAISES_INVENTADOS } from '../../src/datos/noticias';
import { PAISES } from '../../src/datos/paises';
import { SUCESOS } from '../../src/datos/sucesos';
import { protagonista } from '../../src/motor/consultas';
import type { Mundo } from '../../src/motor/tipos';
import { envejecer, nuevaVida } from '../../src/sistemas';
import { probabilidadEntrevista, sueldoMinimo } from '../../src/sistemas/trabajo';
import { cuentasEmpresa, negocioEn } from '../../src/sistemas/empresas';
import { costeVivienda } from '../../src/sistemas/dinero';
import { costeEstudio } from '../../src/sistemas/estudios';
import { jubilacionDe, leyesDe } from '../../src/sistemas/lugar';
import { motivoNoPlan } from '../../src/sistemas/ocio';
import { motivoNoViajar } from '../../src/sistemas/viajes';
import { efectoMundo, noticiasDe, TOPE, type Noticia } from '../../src/sistemas/noticias';
import { resolver } from '../ayudas';

const sinRed = vi.fn(() => { throw new Error('El juego no usa internet'); });
vi.stubGlobal('fetch', sinRed);
const VIDAS = 6, ANIOS = 55;
/** Mundos que avanzan solos, con todo lo publicado. */
const vidas: { m: Mundo; todas: Noticia[]; fotos: Mundo[] }[] = [];
beforeAll(() => {
  for (let s = 0; s < VIDAS; s++) {
    let m = nuevaVida(4100 + s * 17 + (s === 5 ? 1 : 0), 2026, s === 4 ? { paisId: 'mx' } as never : s === 5 ? { paisId: 'jp' } as never : {});
    const todas: Noticia[] = [], fotos: Mundo[] = [];
    for (let i = 0; i < ANIOS && !protagonista(m).fallecimiento; i++) { m = envejecer(resolver(m)); m = resolver(m); todas.push(...noticiasDe(m)); fotos.push(m); }
    vidas.push({ m, todas, fotos });
  }
  if (process.env.SALIDA) writeFileSync(process.env.SALIDA, vidas.map((v) => v.todas.map((n) => `${n.anio} ${n.ambito} ${n.categoria} ${n.nivel}${n.tuya ? ' *' : ''} | ${n.titulo} | ${n.texto} | ${n.donde ?? ''}`).join('\n')).join('\n\n'));
}, 240_000);
const todas = () => vidas.flatMap((v) => v.todas), adulto = () => { const m = structuredClone(vidas[0]!.fotos[30]!); m.datos.sucesos.pendiente = null; m.datos.sucesos.cola = []; Object.assign(m.datos.noticias, { activas: [], conflictos: [], leyes: {} }); return m; };

describe('noticias', () => {
  it('hay de todos los ámbitos y categorías, con titular, texto, lugar y año', () => {
    for (const x of ['local', 'nacional', 'internacional', 'mundial']) expect(todas().filter((n) => n.ambito === x).length).toBeGreaterThan(20);
    expect(new Set(todas().map((n) => n.categoria)).size).toBe(9);
    for (const n of todas()) {
      expect(n.titulo.length).toBeGreaterThan(5);
      expect(`${n.titulo} ${n.texto}`).not.toMatch(/[{}[\]|<>]|undefined|NaN|^[a-z]/);
      if (n.ambito !== 'mundial') expect(n.donde, n.titulo).toBeTruthy();
    }
  });

  it('no saturan ni se repiten, y lo extraordinario es poco frecuente', () => {
    for (const v of vidas) {
      const anios = new Map<number, Noticia[]>();
      for (const n of v.todas) anios.set(n.anio, [...(anios.get(n.anio) ?? []), n]);
      const media = v.todas.filter((n) => !n.tuya).length / v.fotos.length;
      expect(media).toBeGreaterThan(2.5);
      expect(media).toBeLessThan(6.5);
      for (const [, x] of anios) expect(x.filter((n) => !n.tuya).length).toBeLessThanOrEqual(TOPE + 5);
      expect(v.todas.filter((n) => n.nivel === 3).length / v.todas.length).toBeLessThan(0.16);
      const cuenta = new Map<string, number[]>();
      for (const n of v.todas.filter((x) => !['deportes', 'economia', 'conflictos', 'politica'].includes(x.categoria))) cuenta.set(n.titulo, [...(cuenta.get(n.titulo) ?? []), n.anio]);
      for (const [t, a] of cuenta) for (let i = 1; i < a.length; i++) expect(a[i]! - a[i - 1]!, t).toBeGreaterThanOrEqual(4);
    }
  });

  it('las historias duran varios años y siguen un orden posible', () => {
    const conflictos = vidas.flatMap((v) => v.todas.filter((n) => n.categoria === 'conflictos'));
    expect(conflictos.length).toBeGreaterThan(8);
    const largos = new Set(vidas.flatMap((v) => v.fotos.flatMap((f) => f.datos.noticias.conflictos.filter((c) => f.anio - c.desde >= 2).map((c) => c.a + c.b + c.desde))));
    expect(largos.size).toBeGreaterThan(2);
    const reales = new Set(PAISES.map((p) => p.nombre));
    for (const x of Object.values(PAISES_INVENTADOS).flat()) expect(reales.has(x)).toBe(false);
    for (const f of vidas.flatMap((v) => v.fotos)) {
      const c = f.datos.noticias.conflictos.flatMap((x) => [x.a, x.b]);
      expect(new Set(c).size).toBe(c.length);
      // Una sola ley por asunto, y ninguna economía extranjera es la tuya.
      for (const l of Object.values(f.datos.noticias.leyes)) { const a = l.map((x) => LEYES.find((y) => y.id === x.id)!.asunto); expect(new Set(a).size).toBe(a.length); }
    }
  });

  it('lo económico, lo político y lo deportivo coincide con lo que ha pasado de verdad', () => {
    let ligas = 0, gobiernos = 0, tipos = 0;
    for (const v of vidas) for (const f of v.fotos) {
      const d = f.datos, hoy = noticiasDe(f);
      if (hoy.some((n) => n.titulo === 'La economía entra en crisis')) expect(d.mercado.estado).toBe('crisis');
      if (hoy.some((n) => n.titulo === 'La economía crece con fuerza') && !hoy.some((n) => n.titulo === 'La economía se frena')) expect(d.mercado.estado).toBe('crecimiento');
      for (const n of hoy.filter((x) => /campeón de|vez seguida/.test(x.titulo))) { ligas++; expect(Object.values(d.deportes.ligas).some((l) => l.campeon && n.titulo.includes(l.nombre) && n.titulo.startsWith(d.deportes.clubes[l.campeon]!.nombre)), n.titulo).toBe(true); }
      for (const n of hoy.filter((x) => x.titulo.startsWith('Cambio de gobierno'))) { gobiernos++; expect(n.titulo).toContain(d.partidos.lista.find((p) => p.id === d.partidos.gobierno)!.nombre); }
      for (const n of hoy.filter((x) => x.titulo.includes('tipos de interés'))) { tipos++; expect(n.texto).toContain(`${(d.mercado.interes * 100).toLocaleString('es-ES', { maximumFractionDigits: 1 })} %`); }
    }
    expect(ligas).toBeGreaterThan(10);
    expect(gobiernos).toBeGreaterThan(3);
    expect(tipos).toBeGreaterThan(3);
  });

  it('tienen consecuencias en los sistemas de siempre', () => {
    const m = adulto(), con = (id: string, extra = {}) => { const x = structuredClone(m); x.datos.noticias.activas = [{ id, desde: x.anio, ...extra }]; return x; }, plan = { paisId: 'fr', con: 'solo', transporte: 'avion', alojamiento: 'economico' } as never;
    expect(motivoNoViajar(con('terremoto', { paisId: 'fr' }), plan)).toMatch(/no se puede viajar/);
    expect(motivoNoViajar(con('terremoto', { paisId: 'it' }), plan) ?? '').not.toMatch(/no se puede viajar/);
    expect(motivoNoPlan(con('epidemia'), 'discoteca')).toBe('Con la epidemia no se puede');
    expect(efectoMundo(con('terremoto', { paisId: 'fr' }), 'felicidad')).toBe(0);
    expect(efectoMundo(con('inundaciones', { paisId: protagonista(m).paisId, ciudadId: protagonista(m).ciudadId }), 'felicidad')).toBeLessThan(0);
    const negocio = { id: 1, tipo: 'cafeteria', ciudadId: protagonista(m).ciudadId, desde: m.anio - 5, tiron: 1, fama: 60, rivales: 30, precios: 'normales', publicidad: false, empleados: 3, locales: 1, otras: [], director: null, contrato: null, deuda: null, grupo: null, socios: [], historial: [], caja: 0 } as never;
    expect(cuentasEmpresa(con('epidemia'), negocio).demanda).toBeLessThan(cuentasEmpresa(m, negocio).demanda);
    const ley = (id: string) => { const x = structuredClone(m); x.datos.noticias.leyes = { [protagonista(x).paisId]: [{ id, desde: x.anio }] }; return x; };
    expect(jubilacionDe(ley('jubilacion-sube'))).toBe(jubilacionDe(m) + 1);
    expect(sueldoMinimo(ley('minimo-sube'))).toBeGreaterThan(sueldoMinimo(m));
    expect(costeVivienda(ley('alquiler-tope'), 'alquiler')).toBeLessThan(costeVivienda(m, 'alquiler'));
    expect(costeEstudio(ley('becas'), 'medicina', false)).toBeLessThan(costeEstudio(m, 'medicina', false));
    expect(negocioEn(ley('abrir-facil'), 'cafeteria').inversion).toBeLessThan(negocioEn(m, 'cafeteria').inversion);
    expect(leyesDe(ley('boda-igualitaria')).bodaIgualitaria).toBe(true);
    const o = m.datos.trabajo.ofertas[0];
    if (o) expect(probabilidadEntrevista(con('contrataciones'), o, 'natural')).toBeGreaterThanOrEqual(probabilidadEntrevista(m, o, 'natural'));
  });

  it('algunas tienen que ver contigo y te piden decidir', () => {
    expect(vidas.filter((v) => v.todas.some((n) => n.tuya)).length).toBeGreaterThan(1);
    const ids = new Set(SUCESOS.map((s) => s.id));
    for (const f of NOTICIAS) { if (f.decide) expect(ids.has(f.decide[0])).toBe(true); for (const l of f.luego ?? []) expect(NOTICIAS.some((x) => x.id === l.id)).toBe(true); }
    expect(vidas.some((v) => v.fotos.some((f) => Object.keys(f.datos.sucesos.vistos).some((x) => x.startsWith('noticia-'))))).toBe(true);
  });

  it('el archivo se conserva, cabe en la partida y no usa internet', () => {
    for (const { m } of vidas) {
      const { historial } = m.datos.noticias;
      expect(historial[0]!.anio).toBeLessThan(2036);
      expect(JSON.stringify(m.datos.noticias).length).toBeLessThan(160_000);
    }
    expect(sinRed).not.toHaveBeenCalled();
  });
});
