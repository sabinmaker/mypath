import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MISIONES } from '../../src/datos/ejercito';
import { TABLEROS } from '../../src/datos/mando';
import { deTexto } from '../../src/guardado/formato';
import { protagonista } from '../../src/motor/consultas';
import type { Mundo } from '../../src/motor/tipos';
import * as juego from '../../src/sistemas';
import { servicioDe } from '../../src/sistemas/ejercito';
import { alcanzable, crearTablero, cuantosCerca, haLlegado, riesgoDeIr, tareasDe, vecinas, voluntariados, type Guerra } from '../../src/sistemas/guerra';
import { decidirTodo } from '../decidir';

const militar = (cambia?: (m: Mundo) => void) => {
  let m = structuredClone(decidirTodo(deTexto(readFileSync('pruebas/partidas/militar.json', 'utf8')).mundo));
  for (let i = 0; i < 6 && servicioDe(m)?.fase !== 'servicio'; i++) m = structuredClone(decidirTodo(juego.envejecer(m)));
  const s = servicioDe(m)!;
  Object.assign(s, { especialidad: s.especialidad ?? 'sanidad', mision: null, guerra: null });
  m.datos.energia = { valor: 100, motivos: [], veces: {} };
  cambia?.(m);
  return m;
};
const llamado = (dureza: 1 | 2 | 3 = 2) => militar((m) => { const s = servicioDe(m)!, t = crearTablero(m, dureza); s.guerra = { a: 'Aria', b: 'Boria', anio: m.anio, dureza, ...t, vistas: Array.from({ length: t.ancho }, (_, i) => t.ancho * (t.alto - 1) + i), sabidas: [], marcas: [], pisados: [], ayudas: 2 }; });
const zona = (m: Mundo) => servicioDe(m)?.guerra as Guerra | null;

describe('el ejército', () => {
  it('hay veinte misiones y cada una trae algo que decidir', () => {
    expect(MISIONES).toHaveLength(20);
    for (const x of MISIONES) { expect(x.caso.opciones.map((o) => o.vale).sort()).toEqual([0, 1, 2]); expect(x.caso.pistas).toHaveLength(3); expect(x.vuelta.length).toBeGreaterThan(0); }
  });
  it('cada especialidad tiene sus tareas y se puede ir de misión por voluntad propia', () => {
    let m = militar();
    expect(tareasDe(m)).toHaveLength(3);
    const antes = m.datos.diario.length;
    m = juego.tareaMilitar(m, tareasDe(m)[0]!.id);
    expect(m.datos.diario.length).toBeGreaterThan(antes);
    m = juego.irVoluntario(m, voluntariados(m)[0]!.id);
    expect(servicioDe(m)!.mision).toBeTruthy();
    expect(m.datos.sucesos.pendiente?.opciones).toHaveLength(3);
    m = decidirTodo(m);
    expect(servicioDe(m)!.va).toBeDefined();
    m = decidirTodo(juego.envejecer(m));
    expect(m.datos.ejercito.actual ? m.datos.ejercito.actual.misiones.length : 1).toBeGreaterThan(0);
  });
  it('con rango mandas una unidad con nombres y caras, y se nota cómo la tratas', () => {
    let m = militar((x) => { x.datos.trabajo.empleo!.puesto = 3; });
    m = structuredClone(decidirTodo(juego.envejecer(m)));
    const s = servicioDe(m)!;
    expect(s.unidad).toHaveLength(5);
    expect(new Set(s.unidad!.map((x) => x.nombre)).size).toBe(5);
    s.guerra = null; s.mision = null; m.datos.sucesos.pendiente = null; m.datos.energia = { valor: 100, motivos: [], veces: {} };
    const animo = s.unidad![0]!.animo, hablado = juego.mandar(m, 'hablar', 0), prep = s.unidad![1]!.prep;
    expect(servicioDe(hablado)!.unidad![0]!.animo).toBeGreaterThan(animo);
    expect(servicioDe(juego.mandar(m, 'preparar'))!.unidad![1]!.prep).toBeGreaterThan(prep);
  });
});

describe('la guerra', () => {
  it('el tablero siempre tiene un camino seguro y los números dicen la verdad', () => {
    for (const dureza of [1, 2, 3] as const) for (let i = 0; i < 25; i++) {
      const m = militar(), t = crearTablero(m, dureza, String(i)), g = { ...t, vistas: [], pisados: [] } as unknown as Guerra;
      expect(t.ancho).toBe(TABLEROS[dureza].ancho);
      expect(t.peligros.every((p) => p < t.ancho * (t.alto - 1))).toBe(true);
      g.vistas = Array.from({ length: t.ancho * t.alto }, (_, j) => j).filter((j) => !t.peligros.includes(j));
      expect(haLlegado(g)).toBe(true);
      expect(cuantosCerca(g, 0)).toBe(vecinas(g, 0).filter((j) => t.peligros.includes(j)).length);
    }
  }, 40_000);
  it('llegar arriba sin pisar nada te devuelve a salvo y con medalla', () => {
    let m = llamado();
    for (let i = 0; i < 80 && zona(m); i++) { const g = zona(m)!, va = Array.from({ length: g.ancho * g.alto }, (_, j) => j).find((j) => alcanzable(g, j) && !g.peligros.includes(j))!; m = juego.casillaGuerra(m, va, 'avanzar'); }
    expect(servicioDe(m)!.guerras!.at(-1)!.como).toBe('salvo');
    expect(servicioDe(m)!.medallas.some((x) => x.nombre === 'Medalla al valor')).toBe(true);
    expect(m.datos.diario.slice(-4).map((x) => x.texto).join(' ')).toMatch(/vuelto de la guerra/);
  });
  it('al tercer aviso te sacan de allí o no vuelves; retirarse también se puede', () => {
    const como = new Set<string>();
    for (let k = 0; k < 14; k++) {
      let m = llamado(3); m.azar += k * 7919;
      for (let i = 0; i < 3; i++) { const g = zona(m)!, malo = g.peligros.find((p) => !g.pisados.includes(p))!, x = structuredClone(m); zona(x)!.vistas.push(...vecinas(g, malo, false).filter((j) => !g.peligros.includes(j)).slice(0, 1)); if (!alcanzable(zona(x)!, malo)) zona(x)!.pisados.push(...vecinas(g, malo, false).slice(0, 0)); if (!alcanzable(zona(x)!, malo)) break; m = juego.casillaGuerra(x, malo, 'avanzar'); if (!zona(m)) break; }
      if (zona(m)) continue;
      const muerto = !!protagonista(m).fallecimiento;
      como.add(muerto ? 'muerto' : 'evacuado');
      if (!muerto) expect(m.datos.enfermedades.de[m.protagonistaId]!.secuelas.length).toBeGreaterThan(0);
    }
    expect(como).toContain('evacuado'); expect(como).toContain('muerto');
    expect(servicioDe(juego.retirarseGuerra(llamado()))!.guerras!.at(-1)!.como).toBe('retirada');
  });
  it('las ayudas descubren sin riesgo y se gastan', () => {
    const m = llamado(), g = zona(m)!, x = juego.casillaGuerra(m, g.peligros[0]!, 'mirar');
    expect(zona(x)).toMatchObject({ ayudas: 1, pisados: [] });
    expect(zona(x)!.marcas).toContain(g.peligros[0]);
  });
  it('la primera línea corre más riesgo que la enfermería, y mandar lo baja', () => {
    const r = (e: string, puesto: number) => riesgoDeIr(militar((m) => { servicioDe(m)!.especialidad = e; m.datos.trabajo.empleo!.puesto = puesto; }));
    expect(r('rescate', 0)).toBeGreaterThan(r('mecanica', 0));
    expect(r('mecanica', 0)).toBeGreaterThan(r('musica', 0));
    expect(r('rescate', 4)).toBeLessThan(r('rescate', 0));
  });
  it('si tu país entra en guerra te pueden llamar, y negarse tiene consecuencias', () => {
    let visto = 0; const fin = new Set<string>();
    for (let k = 0; k < 40 && (visto < 6 || fin.size < 2); k++) {
      const m = militar((x) => { x.semilla = (x.semilla ?? 1) + k * 101; x.azar += k * 977; servicioDe(x)!.especialidad = 'rescate'; x.datos.noticias.conflictos = [{ ...(x.datos.noticias.conflictos[0] ?? { zona: 'el norte' }), a: `Aria${k}`, b: 'Boria', fase: 'guerra', desde: x.anio, cambia: x.anio + 9 } as never]; });
      let n = juego.envejecer(m);
      for (let i = 0; i < 12 && n.datos.sucesos.pendiente && n.datos.sucesos.pendiente.sucesoId !== 'guerra'; i++) n = juego.decidir(n, n.datos.sucesos.pendiente.opciones.find((o) => !o.no)!.id);
      if (n.datos.sucesos.pendiente?.sucesoId !== 'guerra') continue;
      visto++;
      expect(zona(juego.decidir(n, 'ir'))).toBeTruthy();
      const no = juego.decidir(n, 'negarse');
      fin.add(servicioDe(no) ? 'sigue' : 'fuera');
      if (servicioDe(no)) expect(no.datos.trabajo.empleo!.rendimiento).toBeLessThan(n.datos.trabajo.empleo!.rendimiento);
    }
    expect(visto).toBeGreaterThan(1);
  }, 60_000);
  it('si dejas pasar el año, se resuelve y nadie muere sin haberlo jugado', () => {
    for (let k = 0; k < 6; k++) { const m = llamado(3); m.azar += k * 331; const n = decidirTodo(juego.envejecer(m)); expect(zona(n)?.anio === m.anio).toBe(false); expect(protagonista(n).fallecimiento?.causa ?? '').not.toMatch(/guerra/); }
  });
});
