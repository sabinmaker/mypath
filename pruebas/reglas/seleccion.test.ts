import { expect, it } from 'vitest';
import { DEPORTES, FISICO, type DeporteId } from '../../src/datos/deportes/deportes';
import { nombreSeleccion, seleccionDe, torneosDe } from '../../src/datos/deportes/selecciones';
import { momentosDe } from '../../src/interfaz/momentos';
import { tituloDecision } from '../../src/interfaz/temas';
import { aTexto, deTexto } from '../../src/guardado/formato';
import type { Mundo } from '../../src/motor/tipos';
import { protagonista } from '../../src/motor/consultas';
import * as juego from '../../src/sistemas';
import { esProfesional, motivoNoProbar, motivoNoUnirse, recalcular, sancionado } from '../../src/sistemas/atleta';
import { motivoNoDoparse, seOfreceDopaje } from '../../src/sistemas/dopaje';

const elegir = (m: Mundo, quiere: Record<string, string> = {}): Mundo => {
  for (let k = 0; k < 60 && m.datos.sucesos.pendiente; k++) {
    const p = m.datos.sucesos.pendiente, clave = `${p.origen}:${p.sucesoId.split(':')[0]}`, libres = p.opciones.filter((o) => !o.no), o = libres.find((x) => x.id === quiere[clave]) ?? libres.find((x) => clave === 'deporte:contrato' && x.id === 'renovar') ?? libres.find((x) => x.id === 'seguir') ?? (p.origen === 'dopaje' && p.sucesoId === 'oferta' ? libres.find((x) => x.id === 'no')! : libres[0]!);
    expect(p.texto + p.opciones.map((x) => x.texto).join()).not.toMatch(/undefined|NaN/);
    if (p.origen === 'seleccion' || p.origen === 'dopaje') expect(tituloDecision(p)).not.toBe('Toca decidir');
    const antes = m;
    m = juego.decidir(m, o.id);
    for (const x of momentosDe(antes, m)) expect(x.titulo + x.frase + x.datos.flat().join()).not.toMatch(/undefined|NaN/);
  }
  return m;
};
/** Una estrella de 20 años con el nivel puesto a mano. */
function estrella(semilla: number, deporte: DeporteId, valor = 95): Mundo {
  let m = juego.nuevaVida(semilla, 2026, { origen: 'acomodada', talento: 'deporte', atributos: { fisico: 90 } });
  for (let i = 0; i < 20; i++) { m = elegir(juego.envejecer(m)); if (m.personas[m.protagonistaId]!.fallecimiento) return estrella(semilla + 1000, deporte, valor); }
  for (let k = 0; k < 9 && m.datos.atleta.deporte !== deporte; k++) { const c = structuredClone(m); c.datos.atleta.negado = {}; c.azar += k * 7919; m = juego.elegirDeporte(c, deporte, 2); }
  m = structuredClone(m);
  const at = m.datos.atleta, f = DEPORTES.find((x) => x.id === deporte)!;
  for (const [h] of f.tecnica) at.tecnica[deporte]![h] = valor;
  for (const [x] of FISICO) at.fisico[x] = valor;
  at.equipo ??= null; recalcular(m);
  if (!motivoNoUnirse(m)) m = juego.competir(m);
  // Hay vidas en las que a los 20 años no se puede: se prueba con otra.
  if (m.datos.atleta.deporte === deporte && seOfreceDopaje(m)) return m;
  if (semilla > 20_000) throw new Error('Ninguna vida compite');
  return estrella(semilla + 1000, deporte, valor);
}
const mantener = (m: Mundo, v = 95) => { m = structuredClone(m); const at = m.datos.atleta; if (at.deporte) { for (const h in at.tecnica[at.deporte]) at.tecnica[at.deporte]![h] = v; for (const x in at.fisico) at.fisico[x] = v; recalcular(m); } return m; };

it('cada torneo sale en su año, y el Reino Unido se reparte por dónde naces', () => {
  const ids = (d: DeporteId, s: 'hombre' | 'mujer', a: number) => torneosDe(d, s, a).map((t) => t.id);
  expect(ids('futbol', 'hombre', 2030)).toContain('mundial'); expect(ids('futbol', 'hombre', 2028)).toEqual(expect.arrayContaining(['eurocopa', 'copa-america', 'jjoo']));
  expect(ids('futbol', 'mujer', 2027)).toContain('mundial-f'); expect(ids('futbol', 'mujer', 2030)).not.toContain('mundial');
  expect(ids('invierno', 'mujer', 2030)).toEqual(['jjoo-invierno']); expect(ids('beisbol', 'hombre', 2032)).not.toContain('jjoo'); expect(ids('mma', 'hombre', 2028)).toEqual([]);
  expect(nombreSeleccion(seleccionDe('gb', 'futbol', 'gb-glasgow'), 'futbol')).toBe('Escocia'); expect(nombreSeleccion(seleccionDe('gb', 'atletismo', 'gb-glasgow'), 'atletismo')).toBe('Gran Bretaña');
});

it('los mejores van con su país en todos los deportes, y sin nivel no te llaman', () => {
  const con: string[] = [];
  for (const [k, deporte] of (['futbol', 'baloncesto', 'rugby', 'voleibol', 'beisbol', 'tenis', 'golf', 'boxeo', 'atletismo', 'natacion', 'ciclismo', 'invierno'] as DeporteId[]).entries()) {
    let m = estrella(40 + k, deporte);
    for (let i = 0; i < 5; i++) m = elegir(juego.envejecer(mantener(m)), { 'seleccion:torneo': ['todas', 'guardar', 'no'][i % 3]! });
    const s = m.datos.atleta.seleccion;
    if (s?.torneos.length) con.push(deporte);
    if (s) { expect(s.enJuego).toBeUndefined(); expect(s.porJugar).toEqual([]); }
    expect(m.datos.deportes.selecciones!.length).toBeGreaterThan(30);
    expect(deTexto(aTexto(m)).mundo).toEqual(m);
  }
  expect(con.length).toBeGreaterThanOrEqual(11);
  let flojo = estrella(70, 'futbol', 40);
  for (let i = 0; i < 4; i++) flojo = elegir(juego.envejecer(mantener(flojo, 40)));
  expect(flojo.datos.atleta.seleccion?.torneos ?? []).toEqual([]);
});

it('doparse sube todo durante una temporada y luego se pierde', () => {
  let m = estrella(81, 'atletismo', 60);
  m.datos.dinero.efectivo = 200_000;
  const antes = structuredClone(m.datos.atleta), d = juego.doparse(m), at = d.datos.atleta;
  for (const x in antes.fisico) expect(at.fisico[x]).toBeGreaterThan(antes.fisico[x]!);
  for (const h in antes.tecnica.atletismo) expect(at.tecnica.atletismo![h]).toBeGreaterThan(antes.tecnica.atletismo![h]!);
  expect(at.nivel).toBeGreaterThan(antes.nivel); expect(d.datos.dinero.efectivo).toBeLessThan(200_000); expect(motivoNoDoparse(d)).toBe('Ya lo has hecho este año');
  m = elegir(juego.envejecer(elegir(juego.envejecer(d))));
  expect(m.datos.atleta.dopaje!.dosis).toBeUndefined();
});

it('cada respuesta al control tiene varios desenlaces, y una sanción te deja sin competir', () => {
  const base = estrella(82, 'futbol', 80);
  base.datos.dinero.efectivo = 900_000;
  for (const id of ['pasar', 'negarse', 'confesar', 'falsificar']) {
    const finales = new Set<string>();
    for (let k = 0; k < 60; k++) {
      let m = juego.doparse(base);
      m = structuredClone(m); m.azar += k * 104_729; m.datos.atleta.dopaje!.vigilado = m.anio + 1;
      if (k % 3 === 0) m.datos.atleta.dopaje!.positivos = 1;
      m = juego.envejecer(m);
      for (let n = 0; n < 40 && m.datos.sucesos.pendiente && m.datos.sucesos.pendiente.sucesoId !== 'control'; n++) m = juego.decidir(m, m.datos.sucesos.pendiente.opciones.find((o) => !o.no)!.id);
      if (m.datos.sucesos.pendiente?.sucesoId !== 'control') continue;
      const antes = m;
      m = juego.decidir(m, id);
      const x = m.datos.atleta.dopaje!, s = x.sancion;
      finales.add(s ? `${s.hasta === null ? 'siempre' : s.hasta - s.desde}` : m.datos.sucesos.pendiente?.sucesoId === 'chantaje' ? 'chantaje' : x.vigilado ? 'dudoso' : 'libre');
      if (s) {
        expect(momentosDe(antes, m)[0]!.titulo).toBe('Sanción por dopaje');
        expect(m.datos.atleta.equipo).toBeNull(); expect(esProfesional(m)).toBe(false); expect(sancionado(m)).toMatch(/dopaje/);
        expect(motivoNoUnirse(elegir(m))).toMatch(/dopaje/); expect(motivoNoProbar(elegir(m))).toMatch(/dopaje/);
        expect([m.datos.sucesos.pendiente, ...m.datos.sucesos.cola].some((y) => y?.origen === 'deporte' || y?.origen === 'seleccion')).toBe(false);
        if (s.hasta && k < 6) { let v = elegir(m); for (let i = s.desde; i < s.hasta && !protagonista(v).fallecimiento; i++) v = elegir(juego.envejecer(v)); if (!protagonista(v).fallecimiento) expect(sancionado(v)).toBeNull(); }
      }
      elegir(m, { 'dopaje:chantaje': ['pagar', 'nada', 'contarlo'][k % 3]! });
    }
    expect(finales.size, `${id}: ${[...finales]}`).toBeGreaterThanOrEqual(3);
  }
});
