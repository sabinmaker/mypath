import { describe, expect, it } from 'vitest';
import { ATRIBUTOS, chocan, HABILIDADES, MAX_RASGOS, RAREZAS, RASGOS, type Habilidad } from '../../src/datos/caracter';
import { AFICIONES } from '../../src/datos/aficiones';
import { POR_ACCION, POR_AFICION, POR_PLAN } from '../../src/datos/madurez';
import { ESTILOS, PRENDAS, TONOS } from '../../src/datos/aspecto';
import { edadDe, protagonista } from '../../src/motor/consultas';
import type { Mundo, OpcionesVida } from '../../src/motor/tipos';
import { cambiarImagen, envejecer, motor, nuevaVida, practicar } from '../../src/sistemas';
import { aparienciaDe, motivoNoCambiar } from '../../src/sistemas/apariencia';
import { imagenA } from '../../src/sistemas/aspecto';
import { caracterDe, descubierto, experienciaEn, potencialEn, velocidadEn } from '../../src/sistemas/caracter';
import { estresPrevisto } from '../../src/sistemas/estres';
import { nivelAficion } from '../../src/sistemas/ocio';
import { poseDe } from '../../src/interfaz/retratos/pose';
import { resolver } from '../ayudas';

const yo = (m: Mundo) => caracterDe(m, m.protagonistaId);
const vidas = (n: number, o: OpcionesVida = {}, desde = 0) => Array.from({ length: n }, (_, i) => nuevaVida(desde + i, 2026, o));
/** Practica algo un año tras otro, con todo lo demás en calma. */
function dedicar(m: Mundo, id: string, anios: number): Mundo {
  for (let i = 0; i < anios; i++) {
    m = practicar(m, id);
    m.anio++;
    m.datos.energia = { valor: 100, motivos: [], veces: {} };
    m.datos.sucesos.pendiente = null;
    // Aquí solo se mide la práctica, sin lesiones de por medio.
    m.datos.atencion.lesiones = [];
  }
  return m;
}
const deNinez = (semilla: number, o: OpcionesVida = {}) => { const m = nuevaVida(semilla, 2026, { origen: 'acomodada', ...o }); m.anio += 10; m.datos.dinero.efectivo = 99_999; return m; };

describe('atributos, rasgos y talentos', () => {
  it('toda vida empieza al nacer, con todos los datos completos', () => {
    for (const m of [...vidas(12), ...vidas(6, { sexo: 'mujer', rasgos: ['competitivo'], talentos: { deporte: 88 }, origen: 'media', hermanos: 1 })]) {
      const c = yo(m);
      expect(edadDe(m, protagonista(m))).toBe(0);
      for (const a of ATRIBUTOS) { expect(c.atributos[a]).toBeGreaterThan(0); expect(c.potencial[a]).toBeLessThanOrEqual(100); }
      for (const h of HABILIDADES) expect(c.talentos[h]).toBeGreaterThan(0);
      expect(c.rasgos.length).toBeGreaterThanOrEqual(3);
      expect(c.rasgos.length).toBeLessThanOrEqual(MAX_RASGOS);
      expect(c.rasgos.some((a) => c.rasgos.some((b) => chocan(a, b)))).toBe(false);
      expect(aparienciaDe(m, m.protagonistaId)).toBeGreaterThan(0);
    }
  });

  it('los rasgos no cambian los atributos, y todos sirven para algo', () => {
    for (const r of Object.keys(RASGOS)) {
      expect(Object.keys(RASGOS[r]!.efectos).length, r).toBeGreaterThan(0);
      for (const x of RASGOS[r]!.opuestos ?? []) expect(RASGOS, r).toHaveProperty(x);
    }
    for (const x of [...Object.values(POR_ACCION), ...Object.values(POR_AFICION), ...Object.values(POR_PLAN)].flat()) expect(RASGOS).toHaveProperty(x[0]);
    const media = (rasgo: string) => vidas(60, { rasgos: [rasgo] }).reduce((n, m) => n + yo(m).potencial.carisma, 0) / 60;
    expect(Math.abs(media('timido') - media('sociable'))).toBeLessThan(7);
  });

  it('hay talentos para todos los gustos: varios, uno o ninguno, y los excepcionales son raros', () => {
    const cuantos = vidas(300).map((m) => HABILIDADES.filter((h) => yo(m).talentos[h] >= RAREZAS[2].desde).length);
    for (const n of [0, 1, 2]) expect(cuantos.filter((x) => x === n).length / 300, `${n}`).toBeGreaterThan(0.08);
    const excepcionales = vidas(300).flatMap((m) => HABILIDADES.filter((h) => yo(m).talentos[h] >= RAREZAS[0].desde)).length / (300 * HABILIDADES.length);
    expect(excepcionales).toBeGreaterThan(0.0005);
    expect(excepcionales).toBeLessThan(0.02);
    // Cada familia de talentos se puede descubrir con alguna afición.
    for (const h of HABILIDADES) expect(AFICIONES.some((a) => a.don === h), h).toBe(true);
  });

  it('el potencial pone el límite: con la misma práctica no se llega igual de lejos', () => {
    const futbol = (talento: number) => { const m = dedicar(deNinez(5, { talentos: { deporte: talento }, atributos: { disciplina: 70 } }), 'futbol', 30); return { m, nivel: nivelAficion(m, 'futbol'), techo: potencialEn(yo(m), 'deporte', 'futbol') }; };
    const crack = futbol(97), normal = futbol(45);
    expect(crack.techo).toBeGreaterThan(84);
    expect(normal.techo).toBeLessThan(70);
    expect(normal.nivel).toBeLessThanOrEqual(normal.techo);
    expect(normal.nivel).toBeGreaterThan(40);
    expect(crack.nivel).toBeGreaterThan(normal.nivel + 15);
    expect(experienciaEn(yo(crack.m), 'futbol')).toBeGreaterThan(80);
    // El mismo talento no da el mismo techo en todo ni a todo el mundo.
    const c = yo(crack.m);
    expect(new Set(AFICIONES.filter((a) => a.don === 'deporte').map((a) => potencialEn(c, 'deporte', a.id))).size).toBeGreaterThan(2);
    expect(velocidadEn({ ...c, talentos: { ...c.talentos, deporte: 95 } }, 'deporte')).toBeGreaterThan(velocidadEn({ ...c, talentos: { ...c.talentos, deporte: 20 } }, 'deporte') + 0.4);
  });

  it('hacer algo una vez apenas se nota; la constancia, sí', () => {
    const una = dedicar(deNinez(3), 'ajedrez', 1), cinco = dedicar(deNinez(3), 'ajedrez', 5);
    expect(nivelAficion(una, 'ajedrez')).toBeLessThan(6);
    expect(nivelAficion(cinco, 'ajedrez')).toBeGreaterThan(nivelAficion(una, 'ajedrez') * 5);
  });

  it('los talentos están ocultos hasta practicarlos, y los más grandes se notan antes', () => {
    const alDescubrir = (talento: number) => {
      let m = deNinez(9, { talentos: { musica: talento } }), n = 0;
      expect(descubierto(yo(m), 'musica')).toBe(false);
      while (!descubierto(yo(m), 'musica')) { m = dedicar(m, 'coro', 1); if (++n > 9) throw new Error('no se descubre'); }
      return n;
    };
    expect([95, 85, 72, 40].map(alDescubrir)).toEqual([1, 2, 3, 3]);
    let sinProbar = nuevaVida(4, 2026);
    for (let i = 0; i < 12; i++) sinProbar = envejecer(resolver(sinProbar));
    const ocultos: Habilidad[] = HABILIDADES.filter((h) => !descubierto(yo(sinProbar), h));
    expect(ocultos.length).toBeGreaterThan(5);
  });

  it('la forma de ser cambia con lo que se vive, menos el primer rasgo', () => {
    let m = nuevaVida(6, 2026, { rasgos: ['curioso', 'timido', 'leal'] });
    m.anio += 12;
    for (let i = 0; i < 14; i++) {
      m = motor.enviar(m, 'caracter.vive', { rasgo: 'extrovertido', puntos: 1.5 });
      m.datos.sucesos.pendiente = null;
      m = resolver(envejecer(m));
      if (protagonista(m).fallecimiento) throw new Error('otra semilla');
    }
    expect(yo(m).rasgos).toContain('extrovertido');
    expect(yo(m).rasgos).not.toContain('timido');
    expect(yo(m).rasgos[0]).toBe('curioso');
    expect(m.datos.madurez.cambios.some((x) => x.gana === 'extrovertido' && x.pierde === 'timido')).toBe(true);
  });

  it('el estrés sube con lo que pesa y baja con el descanso', () => {
    const m = nuevaVida(2, 2026, { rasgos: ['tranquilo'] }), n = nuevaVida(2, 2026, { rasgos: ['ambicioso', 'competitivo'] });
    m.anio += 30; n.anio += 30;
    expect(estresPrevisto(n)).toBeGreaterThan(estresPrevisto(m) + 10);
    const antes = estresPrevisto(m);
    m.datos.dinero.vivienda = 'alquiler'; m.datos.dinero.efectivo = -500;
    expect(estresPrevisto(m)).toBeGreaterThan(antes + 12);
  });
});

describe('imagen', () => {
  it('se puede cambiar durante la vida y las fotos antiguas no cambian', () => {
    let m = nuevaVida(7, 2026, { sexo: 'hombre' });
    m.anio += 20; m.datos.dinero.efectivo = 1000;
    const id = m.protagonistaId, antes = structuredClone(m.datos.aspecto[id]!), foto = (e: number) => JSON.stringify(poseDe(m.datos.aspecto[id]!, 'hombre', e, true));
    const nino = foto(10);
    m = cambiarImagen(m, { pelo: 'rojo', peinado: 'rapado', barba: 'poblada', estilo: 'elegante' });
    expect(m.datos.dinero.efectivo).toBeLessThan(1000);
    expect(foto(10)).toBe(nino);
    expect(imagenA(m.datos.aspecto[id]!, 40)).toMatchObject({ pelo: 'rojo', tenido: true, peinado: 'rapado', barba: 'poblada', estilo: 'elegante' });
    // Los rasgos, la piel y los genes son los de siempre.
    expect(m.datos.aspecto[id]).toMatchObject({ rasgos: antes.rasgos, piel: antes.piel, genes: antes.genes, pelo: antes.pelo, semilla: antes.semilla });
    m = cambiarImagen(m, { pelo: 'natural' });
    expect(imagenA(m.datos.aspecto[id]!, 20)).toMatchObject({ pelo: antes.pelo, tenido: false });
    expect(m.datos.aspecto[id]!.looks).toHaveLength(1);
    const bebe = nuevaVida(7, 2026);
    expect(motivoNoCambiar(bebe, { peinado: 'rapado' })).toContain('5 años');
  });

  it('la apariencia no depende del tono de piel ni del origen', () => {
    const todas = Array.from({ length: 200 }, (_, i) => ['es', 'ng', 'jp', 'in', 'se'].map((paisId) => nuevaVida(i, 2026, { paisId }).datos.aspecto)).flat().flatMap((x) => Object.values(x));
    const media = (l: typeof todas) => l.reduce((n, a) => n + a.gracia, 0) / l.length;
    expect(TONOS.length).toBeGreaterThan(5);
    expect(Math.abs(media(todas.filter((a) => a.piel < 35)) - media(todas.filter((a) => a.piel > 65)))).toBeLessThan(2.5);
  });

  it('cada estilo tiene ropa para todos y colores propios', () => {
    for (const [id, e] of Object.entries(ESTILOS)) {
      for (const s of ['mujer', 'hombre'] as const) { expect(e.prendas[s].length, id).toBeGreaterThan(0); for (const p of e.prendas[s]) expect(PRENDAS).toHaveProperty([p]); }
      expect(e.telas.length, id).toBeGreaterThan(4);
    }
  });
});
