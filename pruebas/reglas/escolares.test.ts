import { expect, it } from 'vitest';
import { DEPORTES } from '../../src/datos/deportes/deportes';
import type { TipoDeporte, EtapaDeporte } from '../../src/datos/deportes/escolares';
import { momentosDe } from '../../src/interfaz/momentos';
import { edadDe, protagonista } from '../../src/motor/consultas';
import type { Mundo } from '../../src/motor/tipos';
import * as juego from '../../src/sistemas';
import { motivoNoEscolar } from '../../src/sistemas/atleta';
import { equipoEscolar, equiposDe, tuCentro } from '../../src/sistemas/escolares';

const centros = (pais: string, tipo: TipoDeporte, etapa: EtapaDeporte) => Array.from({ length: 400 }, (_, i) => equiposDe(i, pais, { nombre: `Centro ${i}`, tipo }, etapa));
const con = (x: unknown[][]) => x.filter((e) => e.length).length / x.length;
const decidir = (m: Mundo) => { for (let k = 0; k < 40 && m.datos.sucesos.pendiente; k++) m = juego.decidir(m, m.datos.sucesos.pendiente.opciones.find((o) => !o.no)!.id); return m; };

it('en Estados Unidos casi todos tienen equipos; en España, sobre todo los privados', () => {
  expect(con(centros('us', 'publico', 'secundaria'))).toBeGreaterThan(0.85);
  expect(con(centros('es', 'publico', 'secundaria'))).toBeLessThan(0.12);
  expect(con(centros('es', 'privado', 'secundaria'))).toBeGreaterThan(0.5);
});

it('ningún centro tiene todos los deportes, cada uno tiene los suyos y todos existen en alguno', () => {
  const todos = [...centros('us', 'privado', 'universidad'), ...centros('es', 'privado', 'secundaria')].filter((e) => e.length);
  for (const e of todos) { expect(e.length).toBeGreaterThanOrEqual(2); expect(e.length).toBeLessThan(DEPORTES.length); expect(new Set(e).size).toBe(e.length); }
  expect(new Set(todos.map((e) => [...e].sort().join())).size).toBeGreaterThan(200);
  expect(new Set(todos.flat()).size).toBe(DEPORTES.length);
  expect(todos.some((e) => e.includes('tenis') && e.includes('futbol') && !e.includes('baloncesto'))).toBe(true);
});

it('se entra, se compite cada curso y se deja al cambiar de centro', () => {
  let entradas = 0, cursos = 0, salidas = 0, negados = 0, becas = 0;
  for (let s = 1; s <= 14; s++) {
    let m = juego.nuevaVida(s * 31, 2026, { paisId: 'us', talentos: { deporte: 60 + s * 2 } } as Parameters<typeof juego.nuevaVida>[2]);
    for (let e = 0; e < 24 && !protagonista(m).fallecimiento; e++) {
      const antes = m;
      m = decidir(juego.envejecer(m));
      const era = equipoEscolar(antes), es = equipoEscolar(m), edad = edadDe(m, protagonista(m));
      if (es) expect(tuCentro(m)?.nombre).toBe(es.centro);
      if (era && es) cursos++; else if (era) salidas++;
      if (m.datos.estudios.curso?.beca === 'deporte') becas++;
      if (edad === 18 && !m.datos.estudios.curso) { const r = m.datos.estudios.logros.some((l) => l.id === 'bach') && ['ade', 'derecho', 'psicologia'].find((id) => { try { juego.matricular(m, id); return true; } catch { return false; } }); if (r) m = juego.matricular(m, r); }
      const d = tuCentro(m)?.equipos.find((id) => !motivoNoEscolar(m, id));
      if (!d) continue;
      const n = juego.entrarEquipoEscolar(m, d);
      if (!equipoEscolar(n)) { negados++; m = n; continue; }
      entradas++;
      expect(n.datos.atleta.deporte).toBe(d);
      expect(motivoNoEscolar(n, d)).toBe('Ya estás en este equipo');
      expect(momentosDe(m, n)[0]?.titulo).toBe(equipoEscolar(n)!.centro);
      expect(n.datos.diario).toBeDefined();
      m = decidir(n);
    }
  }
  expect(entradas).toBeGreaterThan(14); expect(negados).toBeGreaterThan(0); expect(cursos).toBeGreaterThan(20); expect(salidas).toBeGreaterThan(8);
}, 120_000);
