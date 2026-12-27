import { expect, it } from 'vitest';
import { AFICIONES } from '../../src/datos/aficiones';
import { ESPECIES } from '../../src/datos/mascotas';
import { PLANES } from '../../src/datos/planes';
import { ATRIBUTOS, HABILIDADES } from '../../src/datos/caracter';
import { ENFERMEDADES, tasaDe } from '../../src/datos/enfermedades';
import { PERCANCES, VIAJES } from '../../src/datos/viajes';
import { protagonista } from '../../src/motor/consultas';
import type { Mundo } from '../../src/motor/tipos';
import { adoptarMascota, decidir, dejarAdiccion, envejecer, hacerPlan, irAlMedico, nuevaVida, practicar, tratarse, viajar } from '../../src/sistemas';
import { costeRevisionMedica, expediente, saludPorEnfermedad } from '../../src/sistemas/enfermedades';
import { probabilidadDejar, saludPorHabitos } from '../../src/sistemas/habitos';
import { conQuien, motivoNoPlan } from '../../src/sistemas/ocio';
import { motivoNoViajar, presupuestoViaje } from '../../src/sistemas/viajes';
import { segunGenero } from '../../src/sistemas/textos';

const unicos = (lista: string[]) => new Set(lista).size === lista.length;

/** Alguien de una edad, sin nada pendiente, con dinero y sin enfermedades. */
function adulto(semilla = 3, edad = 30, efectivo = 20_000): Mundo {
  let m = nuevaVida(semilla, 2026);
  while (m.anio < 2026 + edad) {
    while (m.datos.sucesos.pendiente) m = decidir(m, m.datos.sucesos.pendiente.opciones.find((o) => !o.no)!.id);
    m = envejecer(m);
    if (protagonista(m).fallecimiento) throw new Error('elige otra semilla');
  }
  m.datos.sucesos.pendiente = null;
  m.datos.dinero.efectivo = efectivo;
  m.datos.enfermedades.de[m.protagonistaId] = { activas: [], pasadas: [], secuelas: [] };
  m.datos.atencion.lesiones = [];
  return m;
}
const enfermo = (id: string, detectada: boolean, m = adulto()) => {
  expediente(m, m.protagonistaId).activas.push({ id, desde: m.anio, detectada, avance: 30, via: null });
  return m;
};

it('las fichas de enfermedades, aficiones, planes y viajes están bien escritas', () => {
  for (const lista of [ENFERMEDADES, AFICIONES, PLANES, VIAJES]) expect(unicos(lista.map((x) => x.id))).toBe(true);
  expect(ENFERMEDADES.length).toBeGreaterThanOrEqual(40);
  expect(AFICIONES.length).toBeGreaterThanOrEqual(25);
  expect(VIAJES.length).toBeGreaterThanOrEqual(40);
  for (const e of ENFERMEDADES) {
    e.tasa.forEach(([a], i) => expect(a, e.id).toBeGreaterThan(i ? e.tasa[i - 1]![0] : -1));
    for (const x of e.agrava) expect(ENFERMEDADES.some((y) => y.id === x), `${e.id}: ${x}`).toBe(true);
    // Lo que puede matar tiene nombre como causa.
    expect(!!e.causa, e.id).toBe(e.mortal > 0 || !!e.agudo);
    expect(tasaDe(e, e.desde - 1)).toBe(0);
  }
  for (const a of AFICIONES) expect([...ATRIBUTOS, ...HABILIDADES], a.id).toContain(a.don);
  const textos = [...ENFERMEDADES.map((e) => e.texto), ...AFICIONES.flatMap((a) => a.logros), ...PLANES.flatMap((p) => [...p.bien, ...p.mal]), ...VIAJES.map((v) => v.recuerdo), ...PERCANCES.map((p) => p.texto), ...Object.values(ESPECIES).map((e) => e.llega)];
  for (const t of textos) for (const sexo of ['mujer', 'hombre'] as const) expect(segunGenero(t, sexo).replace(/<[^<>|]*\|[^<>|]*>/g, '')).not.toMatch(/[[\]|]/);
  for (const p of PLANES) expect((p.bien[0] + p.mal[0]).includes('{persona}'), p.id).toBe(false);
});

it('una revisión descubre lo que aún no tiene nombre, y tratarlo ayuda', () => {
  // La clínica no lo ve 3 de cada 100 veces: se prueba con varias suertes.
  const m = [1, 2, 3].map((i) => { const x = enfermo('colon', false, adulto(5)); x.azar += i * 7919; return irAlMedico(x, true); }).find((x) => expediente(x, x.protagonistaId).activas.some((d) => d.id === 'colon' && d.detectada))!;
  const d = expediente(m, m.protagonistaId).activas.find((x) => x.id === 'colon')!;
  expect(d.detectada).toBe(true);
  expect(m.datos.dinero.efectivo).toBe(20_000 - costeRevisionMedica(m, true));
  expect(m.datos.sucesos.pendiente?.origen).toBe('salud');
  expect(() => irAlMedico(m, false)).toThrow();
  const tratada = decidir(m, 'privada');
  expect(expediente(tratada, m.protagonistaId).activas[0]!.via).toBe('privada');
  expect(saludPorEnfermedad(tratada, m.protagonistaId)).toBeGreaterThan(saludPorEnfermedad(m, m.protagonistaId));
  // Sin dinero no hay clínica privada.
  const pobre = enfermo('colon', true, adulto(3, 30, 500));
  expect(() => tratarse(pobre, 'colon', 'privada')).toThrow('Necesitas');
});

it('tratarse salva vidas, sin garantizarlo', () => {
  // La misma persona en todos los casos: basta con criarla una vez.
  const base = adulto();
  const vivos = (via: 'publica' | null) => Array.from({ length: 80 }, (_, i) => {
    let m = enfermo('colon', true, structuredClone(base));
    m.semilla = i; m.azar = (i + 1) * 7919;
    expediente(m, m.protagonistaId).activas[0]!.via = via;
    for (let a = 0; a < 8 && !protagonista(m).fallecimiento; a++) {
      if (m.datos.sucesos.pendiente) m.datos.sucesos.pendiente = null;
      m = envejecer(m);
    }
    return protagonista(m).fallecimiento?.causa === 'un cáncer de colon' ? 0 : 1;
  }).reduce<number>((n, x) => n + x, 0);
  const con = vivos('publica'), sin = vivos(null);
  expect(con).toBeGreaterThan(sin + 10);
  expect(con).toBeLessThan(80);
}, 120_000);

it('los hábitos cambian la salud y dejar una adicción es más fácil con ayuda', () => {
  let m = adulto();
  const antes = saludPorHabitos(m);
  m = practicar(m, 'gimnasio');
  expect(m.datos.habitos.grado.ejercicio).toBe(2);
  expect(saludPorHabitos(m)).toBeGreaterThan(antes);
  m.datos.habitos.adicciones.tabaco = 60;
  expect(probabilidadDejar(m, 'tabaco', 'ayuda')).toBeGreaterThan(probabilidadDejar(m, 'tabaco', 'solo'));
  const despues = dejarAdiccion(m, 'tabaco', 'ayuda');
  expect(() => dejarAdiccion(despues, 'tabaco', 'ayuda')).toThrow();
});

const escapada = (paisId: string) => ({ paisId, con: 'solo' as const, transporte: 'avion' as const, alojamiento: 'economico' });
it('no se puede hacer más de lo que permiten la energía y el dinero', () => {
  let m = adulto();
  for (let vuelta = 0; vuelta < 4; vuelta++) for (const p of PLANES) if (!motivoNoPlan(m, p.id)) { m = hacerPlan(m, p.id, conQuien(m)[0] ?? null); m.datos.sucesos.pendiente = null; }
  expect(m.datos.energia.valor).toBeLessThan(20);
  expect(motivoNoViajar(m, escapada('es'))).toContain('Te falta energía');
  const pobre = adulto(3, 30, 100);
  expect(() => viajar(pobre, escapada('fr'))).toThrow('Necesitas');
  const rico = viajar(adulto(), escapada('fr'));
  rico.datos.sucesos.pendiente = null;
  expect(rico.datos.dinero.efectivo).toBeLessThanOrEqual(20_000 - presupuestoViaje(rico, escapada('fr')).total * 0.9);
  expect(() => viajar(rico, escapada('fr'))).toThrow('Ya has estado');
});

it('una mascota llega, acompaña y se recuerda', () => {
  // Puede que ya tuviera otro animal por algo que le pasó antes.
  const antes = adulto(5);
  let m = adoptarMascota(antes, 'hamster', 'compra');
  expect(m.datos.mascotas.tuyas).toHaveLength(antes.datos.mascotas.tuyas.length + 1);
  for (let i = 0; i < 10; i++) { m.datos.sucesos.pendiente = null; m = envejecer(m); }
  expect(m.datos.mascotas.recordadas.some((x) => x.especie === 'hamster')).toBe(true);
});
