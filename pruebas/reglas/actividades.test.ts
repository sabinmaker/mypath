import { expect, it } from 'vitest';
import { AFICIONES } from '../../src/datos/aficiones';
import { CATEGORIAS_MASCOTA, ESPECIES, IDS_ESPECIE } from '../../src/datos/mascotas';
import { GRUPOS_OBJETO, objetoPorId, OBJETOS, TIENDA } from '../../src/datos/objetos';
import { CATEGORIAS_PLAN, PLANES } from '../../src/datos/planes';
import { SUCESOS } from '../../src/datos/sucesos';
import { protagonista } from '../../src/motor/consultas';
import type { Mundo } from '../../src/motor/tipos';
import { adoptarMascota, comprarObjeto, cuidarMascota, decidir, envejecer, hacerPlan, nuevaVida, pedirMatrimonio, practicar, regalarObjeto, viajar } from '../../src/sistemas';
import { tusAnillos } from '../../src/sistemas/bienes';
import { hayEsteAnio, motivoNoAdoptar } from '../../src/sistemas/mascotas';
import { esFamilia } from '../../src/sistemas/vinculos';
import { conQuien, motivoNoPlan, nivelDe } from '../../src/sistemas/ocio';
import { ALOJAMIENTOS, motivoNoViajar, presupuestoViaje, type PlanViaje } from '../../src/sistemas/viajes';
import { accionesCon, esMiPareja } from '../../src/sistemas/vinculos';
import { resolver, vivir } from '../ayudas';

const lleno = (m: Mundo): Mundo => { const x = structuredClone(m); x.datos.sucesos.pendiente = null; x.datos.energia = { ...x.datos.energia, valor: 100, veces: {} }; x.datos.enfermedades.baja = 0; x.datos.dinero.efectivo = 200_000; return x; };
/** Alguien que no es de tu familia y a quien podrías proponerle algo aunque apenas os tratéis. */
const alguienDeFuera = (b: Mundo) => Object.keys(b.datos.vinculos.con).find((x) => { const m = structuredClone(b); Object.assign(m.datos.vinculos.con[x]!, { cercania: 26, distante: false, enemistad: false }); return !esFamilia(b, x) && conQuien(m).includes(x); });
/** Una vida de 30 años, criada una sola vez: la primera en la que conoces a alguien así. */
const base = (() => { for (let s = 3; ; s++) { let m = nuevaVida(s, 2026); while (m.anio < 2056 && !m.personas[m.protagonistaId]!.fallecimiento) m = envejecer(resolver(m)); m = lleno(m); if (m.anio === 2056 && !m.personas[m.protagonistaId]!.fallecimiento && alguienDeFuera(m) && conQuien(m).length) return m; } })();
const otra = (i: number) => { const m = structuredClone(base); m.azar += i * 7919; return m; };
const viaje = (x: Partial<PlanViaje> = {}): PlanViaje => ({ paisId: 'it', con: 'solo', transporte: 'avion', clase: 'economica', alojamiento: 'estandar', ...x });

it('hay actividades de todas las clases, y ninguna compra es ropa ni tecnología', () => {
  for (const c of Object.keys(CATEGORIAS_PLAN)) expect(PLANES.filter((p) => p.categoria === c).length, c).toBeGreaterThanOrEqual(5);
  expect(PLANES.length + AFICIONES.length).toBeGreaterThan(55);
  for (const [g] of GRUPOS_OBJETO) expect([...OBJETOS, ...TIENDA].filter((o) => o.grupo === g).length, g).toBeGreaterThanOrEqual(8);
  expect(OBJETOS.map((o) => o.nombre).join()).not.toMatch(/móvil|ordenador|televisor|consola|camisa|zapat/i);
  const anillos = OBJETOS.filter((o) => o.clase === 'anillo').map((o) => o.precio);
  expect(Math.min(...anillos)).toBeLessThan(50);
  expect(Math.max(...anillos)).toBeGreaterThan(20_000);
});

it('los planes se pagan, cansan, quedan apuntados y mueven las relaciones', () => {
  const con = conQuien(base)[0]!;
  base.datos.vinculos.con[con]!.cercania = 55;
  const m = hacerPlan(base, 'cine', con), solo = hacerPlan(base, 'cine', null), invitas = hacerPlan(base, 'cine', con, true);
  expect(m.datos.dinero.efectivo).toBeLessThan(base.datos.dinero.efectivo);
  expect(invitas.datos.dinero.efectivo).toBeLessThan(solo.datos.dinero.efectivo);
  expect(m.datos.energia.valor).toBeLessThan(100);
  expect(m.datos.diario.length).toBeGreaterThan(base.datos.diario.length);
  const cambios = Array.from({ length: 60 }, (_, i) => hacerPlan(otra(i), 'bar', con).datos.vinculos.con[con]!.cercania - base.datos.vinculos.con[con]!.cercania);
  expect(new Set(cambios).size).toBeGreaterThan(1);
  expect(cambios.some((x) => x > 0)).toBe(true);
  for (const p of PLANES) if (!motivoNoPlan(base, p.id, con)) hacerPlan(base, p.id, con);
  // Proponer un plan no gasta energía aunque digan que no.
  const lejano = alguienDeFuera(base)!;
  const intentos = Array.from({ length: 20 }, (_, i) => { const m = structuredClone(otra(i)); m.datos.energia.valor = 0; Object.assign(m.datos.vinculos.con[lejano]!, { cercania: 26, distante: false, enemistad: false }); return hacerPlan(m, 'spa', lejano); });
  expect(intentos.some((m) => m.datos.energia.veces[`invitar:${lejano}`])).toBe(true);
});

it('una afición enseña poco a poco y un buen instrumento ayuda', () => {
  const sube = (m: Mundo) => Array.from({ length: 20 }, (_, i) => { const x = structuredClone(m); x.azar += i * 7919; return nivelDe(practicar(x, 'musica', { estilo: 'violin', como: 'clases' }), 'musica', 'violin') - nivelDe(x, 'musica', 'violin'); }).reduce((a, b) => a + b, 0) / 20, con = lleno(comprarObjeto(base, 'violin'));
  expect(sube(base)).toBeGreaterThan(0);
  expect(sube(base)).toBeLessThan(20);
  expect(sube(con)).toBeGreaterThan(sube(base));
  expect(con.datos.bienes.objetos.at(-1)).toMatchObject({ ficha: 'violin' });
});

/** La misma vida, con pareja en casa y muy unida. */
let juntos: { m: Mundo; id: string } | null = null;
function conPareja(): { m: Mundo; id: string } {
  for (let s = 0; s < 60 && !juntos; s++) vivir(400 + s, (mundo) => {
    if (juntos || mundo.datos.sucesos.pendiente || mundo.datos.justicia.condena || protagonista(mundo).fallecimiento || mundo.anio < 2050) return;
    const id = Object.keys(mundo.datos.vinculos.con).find((x) => esMiPareja(mundo, x));
    if (!id) return;
    const m = lleno(mundo);
    m.datos.vinculos.con[id]!.cercania = 80;
    m.datos.bienes.objetos = [];
    if (accionesCon(m, id).some((a) => a.id === 'casarse')) juntos = { m, id };
  });
  if (!juntos) throw new Error('ninguna pareja');
  return juntos;
}
it('un anillo que ya tienes sirve para pedir matrimonio', () => {
  const { m, id } = conPareja(), listo = lleno(comprarObjeto(m, 'anillo-zafiro')), anillo = tusAnillos(listo)[0]!;
  let si = 0, sinAnillo = 0;
  for (let i = 0; i < 120; i++) {
    const x = structuredClone(listo); x.azar += i * 7919;
    const y = pedirMatrimonio(x, id, anillo.id), dice = !tusAnillos(y).some((o) => o.id === anillo.id);
    if (dice) si++;
    expect(y.datos.diario.some((e) => e.texto.includes('con un anillo: anillo con zafiro'))).toBe(true);
    if (!pedirMatrimonio(x, id, null).datos.diario.at(-1)!.texto.includes('que no')) sinAnillo++;
  }
  expect(si).toBeGreaterThan(10);
  expect(sinAnillo).toBeGreaterThan(0);
  expect(() => pedirMatrimonio(listo, id, 9999)).toThrow();
});

it('un regalo une más cuando se acierta', () => {
  const { m, id } = conPareja(), regalar = (ficha: string) => { const x = lleno(comprarObjeto(m, ficha)); x.datos.vinculos.con[id]!.cercania = 40; return regalarObjeto(x, x.datos.bienes.objetos.at(-1)!.id, id).datos.vinculos.con[id]!.cercania; };
  expect(regalar('perfume')).toBeGreaterThan(40);
  expect(regalar('perfume')).toBeGreaterThan(regalar('peluche'));
});

it('te invitan de vez en cuando, y decir que no siempre no sale gratis', () => {
  const tipos = new Set<string>();
  let anios = 0, planes = 0;
  for (let s = 0; s < 8; s++) { const m = vivir(700 + s, () => { anios++; }); for (const x of m.datos.propuestas.registro) { tipos.add(x.tipo); if (x.tipo === 'plan') planes++; } }
  expect(tipos.has('plan')).toBe(true);
  expect(planes / anios).toBeLessThan(0.6);
}, 300_000);

it('los viajes dependen del transporte, la clase y el alojamiento, y no cambian dónde vives', () => {
  const total = (x: Partial<PlanViaje>) => presupuestoViaje(base, viaje(x)).total;
  expect(total({ clase: 'business' })).toBeGreaterThan(total({}));
  expect(total({ clase: 'primera' })).toBeGreaterThan(total({ clase: 'business' }));
  expect(total({ alojamiento: 'lujo' })).toBeGreaterThan(total({ alojamiento: 'camping' }));
  expect(ALOJAMIENTOS.length).toBeGreaterThanOrEqual(6);
  expect(motivoNoViajar(base, viaje({ paisId: 'jp', transporte: 'coche' }))).toBeTruthy();
  const hechos = Array.from({ length: 25 }, (_, i) => viajar(otra(i), viaje()));
  for (const m of hechos) {
    expect(protagonista(m).ciudadId).toBe(protagonista(base).ciudadId);
    expect(m.datos.ocio.viajes.at(-1)).toMatchObject({ paisId: 'it', transporte: 'avion', alojamiento: 'estandar' });
    expect(m.datos.dinero.efectivo).toBeLessThanOrEqual(base.datos.dinero.efectivo - total({}) + 1000);
  }
  expect(new Set(hechos.map((m) => m.datos.ocio.viajes.at(-1)!.lugar)).size).toBeGreaterThan(2);
  expect(new Set(hechos.map((m) => m.datos.ocio.viajes.at(-1)!.nota)).size).toBeGreaterThan(1);
});

it('hay mascotas comunes y exóticas, y no todas se consiguen igual', () => {
  for (const c of CATEGORIAS_MASCOTA) expect(IDS_ESPECIE.some((id) => ESPECIES[id].categoria === c), c).toBe(true);
  expect(motivoNoAdoptar(base, 'lemur', 'adopcion')).toContain('adopción');
  const anios = Array.from({ length: 60 }, (_, i) => { const m = structuredClone(base); m.anio += i; return m; });
  const veces = (id: 'perro' | 'capibara') => anios.filter((m) => hayEsteAnio(m, id, 'compra')).length;
  expect(veces('perro')).toBe(60);
  expect(veces('capibara')).toBeGreaterThan(2);
  expect(veces('capibara')).toBeLessThan(30);
});

it('una mascota cuidada vive mejor y más que una olvidada', () => {
  const vida = (i: number, cuida: boolean) => {
    let m = adoptarMascota(otra(i), 'conejo', 'compra', 'Belier'), anios = 0;
    const { id } = m.datos.mascotas.tuyas.at(-1)!;
    expect(m.datos.mascotas.tuyas.at(-1)).toMatchObject({ especie: 'conejo', raza: 'Belier', origen: 'comprada' });
    while (anios < 30) {
      const x = m.datos.mascotas.tuyas.find((y) => y.id === id);
      if (!x) break;
      m = lleno(m);
      if (cuida) for (const c of ['jugar', 'alimentar', 'revision', ...(x.mal ? ['tratar' as const] : [])] as const) { m = cuidarMascota(m, id, c); m.datos.sucesos.pendiente = null; }
      m = envejecer(m);
      if (protagonista(m).fallecimiento) break;
      anios++;
    }
    return anios;
  };
  const media = (c: boolean) => [1, 2, 3, 4, 5, 6].reduce((n, i) => n + vida(i, c), 0) / 6;
  expect(media(true)).toBeGreaterThan(media(false));
}, 120_000);

it('las crías llegan con una decisión, y quedarse una la suma a la casa', () => {
  let m = lleno(base), n = 0;
  m.datos.mascotas.tuyas = [];
  m = adoptarMascota(m, 'hamster', 'compra'); m = adoptarMascota(lleno(m), 'hamster', 'compra');
  const [a, b] = m.datos.mascotas.tuyas;
  a!.sexo = 'hembra'; b!.sexo = 'macho';
  let con: Mundo | null = null;
  while (!con && n++ < 40) {
    const x = structuredClone(m);
    for (const y of x.datos.mascotas.tuyas) Object.assign(y, { edad: 0, vida: 6, salud: 95, bienestar: 90 });
    x.azar += n * 7919;
    const y = envejecer(x);
    if (y.datos.sucesos.pendiente?.origen === 'mascotas') con = y;
  }
  const antes = con!.datos.mascotas.tuyas.length, d = decidir(con!, 'quedar');
  expect(d.datos.mascotas.tuyas).toHaveLength(antes + 1);
  expect(d.datos.mascotas.tuyas.at(-1)).toMatchObject({ edad: 0, origen: 'cria', especie: 'hamster' });
});

it('hay imprevistos para cada clase de actividad', () => {
  for (const momento of ['viaje', 'fiesta', 'restaurante', 'cultura', 'deporte', 'compras', 'mascota'] as const) expect(SUCESOS.filter((f) => f.momentos?.includes(momento)).length, momento).toBeGreaterThanOrEqual(2);
  for (const o of OBJETOS) expect(objetoPorId(o.id)).toBe(o);
});
