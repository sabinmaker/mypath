import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ENTRENOS, HISTORIAS, MISIONES_ESPECIALES, PREPARA, PRUEBAS_ACCESO, TRAS, type Especial } from '../../src/datos/misiones';
import { deTexto } from '../../src/guardado/formato';
import type { Mundo } from '../../src/motor/tipos';
import * as juego from '../../src/sistemas';
import { misionesDe, motivoNoMision, tuCarrera, ventaja, type CarreraEspecial } from '../../src/sistemas/misiones';
import { decidirTodo } from '../decidir';

const con = (de: Especial, extra: Partial<CarreraEspecial> = {}, k = 0) => {
  const m = structuredClone(decidirTodo(deTexto(readFileSync('pruebas/partidas/pareja.json', 'utf8')).mundo));
  Object.assign(m.datos.trabajo, { jubilacion: null, empleo: { ...m.datos.trabajo.empleo!, oficio: de, puesto: 0, empresa: 'X', jornada: 'completa' } });
  m.datos.misiones = { intento: null, antes: [], carrera: { de, desde: m.anio - 4, hechas: [], actual: null, ...extra } };
  m.datos.energia = { valor: 100, motivos: [], veces: {} }; m.datos.sucesos.pendiente = null; m.azar += k * 613;
  m.datos.salud[m.protagonistaId]!.valor = 98;
  return m;
};
const acierta = (m: Mundo) => { for (let i = 0; i < 6 && m.datos.sucesos.pendiente?.origen === 'misiones'; i++) { const [, id, paso] = m.datos.sucesos.pendiente.sucesoId.split(':'), f = MISIONES_ESPECIALES.find((x) => x.id === id)!; m = juego.decidir(m, String(f.pasos[Number(paso)]!.opciones.findIndex((o) => o.vale === 2))); } return m; };

describe('astronauta e inteligencia', () => {
  it('hay doce misiones de cada, con tres momentos que se aciertan fijándose', () => {
    for (const de of ['astronauta', 'espia'] as const) {
      expect(misionesDe(de)).toHaveLength(12);
      expect(HISTORIAS[de].misiones.every((id) => misionesDe(de).some((m) => m.id === id))).toBe(true);
      expect(PRUEBAS_ACCESO[de]).toHaveLength(3);
    }
    for (const m of MISIONES_ESPECIALES) { expect(m.pasos).toHaveLength(3); for (const p of m.pasos) { expect(p.opciones.map((o) => o.vale).sort(), m.id).toEqual([0, 1, 2]); expect(p.pistas).toHaveLength(3); expect(p.opciones.every((o) => o.texto && o.pasa)).toBe(true); } expect(m.mal).toBeTruthy(); }
    expect(misionesDe('astronauta').every((m) => PREPARA[m.id] && ENTRENOS[PREPARA[m.id]!])).toBe(true);
    expect(new Set(MISIONES_ESPECIALES.map((m) => m.id)).size).toBe(24);
  });
  it('la historia larga va por orden', () => {
    const m = con('espia');
    expect(motivoNoMision(m, 'golondrina')).toBeNull();
    expect(motivoNoMision(m, 'golondrina2')).toMatch(/Antes tienes que cumplir/);
    const x = acierta(juego.empezarMision(m, 'golondrina'));
    expect(tuCarrera(x)!.hechas).toMatchObject([{ id: 'golondrina', salio: 2 }]);
    expect(motivoNoMision(x, 'golondrina2')).not.toMatch(/Antes tienes que cumplir/);
    expect(motivoNoMision(x, 'golondrina')).toMatch(/cumplido/);
    expect(TRAS.marte).toBe('carguero');
  });
  it('entrenar y llevarse bien con la tripulación ayudan', () => {
    let m = con('astronauta');
    m = structuredClone(decidirTodo(juego.envejecer(m)));
    m.datos.energia = { valor: 100, motivos: [], veces: {} }; m.datos.sucesos.pendiente = null;
    expect(tuCarrera(m)!.equipo).toHaveLength(3);
    const antes = ventaja(tuCarrera(m)!, 'estacion').suma, trato = tuCarrera(m)!.equipo![0]!.trato;
    m = juego.accionMision(juego.accionMision(m, 'entrenar', { entreno: 'laboratorio' }), 'charla', { quien: 0 });
    m = juego.accionMision(m, 'entrenar', { entreno: 'laboratorio' });
    expect(tuCarrera(m)!.equipo![0]!.trato).toBeGreaterThan(trato);
    expect(ventaja(tuCarrera(m)!, 'estacion').suma).toBeGreaterThan(antes);
    expect(() => juego.accionMision(m, 'rutina')).toThrow();
  });
  it('en inteligencia eliges quién eres, buscas contactos y te pueden descubrir', () => {
    let m = juego.cambiarIdentidad(con('espia'), 'vinos', 'Bruno Lago');
    expect(tuCarrera(m)!.tapadera).toMatchObject({ id: 'vinos', nombre: 'Bruno Lago' });
    expect(() => juego.cambiarIdentidad(m, 'mapas', 'Otra')).toThrow();
    let hay = false; for (let k = 0; k < 8 && !hay; k++) hay = !!tuCarrera(juego.accionMision(con('espia', {}, k), 'contacto'))!.equipo?.length;
    expect(hay).toBe(true);
    m = juego.accionMision(con('espia', { sospecha: 60 }), 'rutina');
    expect(tuCarrera(m)!.sospecha).toBeLessThan(60);
    const fin = new Set<string>(); let visto = 0;
    for (let k = 0; k < 50 && fin.size < 2; k++) {
      let n = juego.envejecer(con('espia', { sospecha: 100 }, k));
      for (let i = 0; i < 14 && n.datos.sucesos.pendiente && n.datos.sucesos.pendiente.sucesoId !== 'descubierto'; i++) n = juego.decidir(n, n.datos.sucesos.pendiente.opciones.find((o) => !o.no)!.id);
      if (n.datos.sucesos.pendiente?.sucesoId !== 'descubierto') continue;
      visto++;
      expect(tuCarrera(juego.decidir(n, 'irse'))!.sospecha).toBeLessThan(20);
      fin.add(tuCarrera(juego.decidir(n, 'negar')) ? 'cuela' : 'fuera');
    }
    expect(visto).toBeGreaterThan(0); expect(fin.size).toBe(2);
  }, 60_000);
  it('para entrar hay tres pruebas', () => {
    let m = con('espia'); m.datos.misiones = { intento: null, antes: [], carrera: null }; m.datos.trabajo.empleo = null;
    Object.assign(m.datos.caracter[m.protagonistaId]!.atributos, { inteligencia: 90, social: 90, fisico: 90 });
    m = juego.presentarseEspecial(m, 'espia');
    for (let i = 0; i < 3; i++) { expect(m.datos.sucesos.pendiente?.sucesoId).toBe(`acceso:espia:${i}`); m = juego.decidir(m, m.datos.sucesos.pendiente!.opciones[0]!.id); }
    expect(m.datos.misiones!.prueba).toBeNull();
  });
});
