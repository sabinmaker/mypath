/** La carrera de artista, los instrumentos, los cinturones, la música y la moda. */
import { expect, it } from 'vitest';
import { AFICIONES } from '../../src/datos/aficiones';
import { COSTE } from '../../src/datos/energia';
import { AGENCIAS, SELLOS } from '../../src/datos/escena';
import { CINTURONES, estiloDe, VARIANTES } from '../../src/datos/variantes';
import { FRUTOS } from '../../src/datos/frutos';
import { edadDe, protagonista } from '../../src/motor/consultas';
import type { Mundo } from '../../src/motor/tipos';
import * as juego from '../../src/sistemas';
import { caracterDe } from '../../src/sistemas/caracter';
import { bandasLibres, motivoNoBuscar, motivoNoEchar, motivoNoMusica, motivoNoSello, motivoNoSeparar, probabilidadSello, techoPublico, tuMusica } from '../../src/sistemas/musico';
import { motivoNoAgencia, motivoNoCasting, probabilidadAgencia } from '../../src/sistemas/modelo';
import { cinturonDe, misAficiones, motivoNoAficion, motivoNoExamen, nivelAficion, nivelDe, probabilidadExamen, reqAficion } from '../../src/sistemas/ocio';
import { aLaVenta, motivoNoExponer, motivoNoPintar, motivoNoVender, ofertaDe, valorCuadro } from '../../src/sistemas/pintor';
import { motivoNoDedicar, seDedica } from '../../src/sistemas/vocacion';
import { resolver } from '../ayudas';
import { conPermisos } from '../decidir';
import { readFileSync, writeFileSync } from 'node:fs';
import { aTexto, deTexto } from '../../src/guardado/formato';

const pasa = (m: Mundo) => { let x = m; for (let i = 0; i < 20; i++) { x = resolver(juego.envejecer({ ...m, azar: m.azar + i * 7919 })); if (!protagonista(x).fallecimiento) break; } sano(x); return x; };
const sano = (m: Mundo) => { m.datos.energia.valor = 100; m.datos.salud[m.protagonistaId]!.valor = 90; m.datos.enfermedades.baja = 0; m.datos.justicia.condena = null; m.datos.dinero.efectivo = Math.max(m.datos.dinero.efectivo, 50_000); return m; };
const a = (edad: number, semilla = 14): Mundo => { let m = juego.nuevaVida(semilla, 2026, { paisId: 'es' }); while (edadDe(m, protagonista(m)) < edad) m = resolver(juego.envejecer(m)); return structuredClone(m); };
const base = a(20), nino = a(8);
const con = (m: Mundo, f: (x: Mundo) => void) => { const x = structuredClone(m); f(x); return sano(x); };
const yo = (m: Mundo) => caracterDe(m, m.protagonistaId);

it('las aficiones nuevas están completas y los instrumentos tienen cada uno su barra', () => {
  for (const x of AFICIONES) { expect(COSTE.aficion[x.id], x.id).toBeGreaterThan(0); if (x.id !== 'idiomas') expect(FRUTOS[x.id]!.length, x.id).toBeGreaterThan(0); }
  expect(VARIANTES.musica!.length).toBeGreaterThanOrEqual(20);
  let m = con(base, (x) => { x.datos.ocio.niveles = {}; yo(x).habilidades.musica = 0; });
  m = resolver(juego.practicar(m, 'musica', { estilo: 'banjo', como: 'clases' }));
  m = resolver(juego.practicar(m, 'musica', { estilo: 'violonchelo', como: 'clases' }));
  expect(nivelDe(m, 'musica', 'banjo')).toBeGreaterThan(0);
  expect(nivelDe(m, 'musica', 'violonchelo')).toBeGreaterThan(0);
  expect(m.datos.ocio.niveles[estiloDe('musica', 'arpa')]).toBeUndefined();
  expect(misAficiones(m).filter((x) => x.id === 'musica').length).toBeLessThanOrEqual(2);
  // Por tu cuenta es gratis y más lento; con clases cuesta y cunde el doble.
  expect(reqAficion(m, 'dibujo', { como: 'cuenta' }).coste).toBe(0);
  expect(reqAficion(m, 'dibujo', { como: 'clases' }).coste).toBeGreaterThan(0);
  const sube = (como: 'cuenta' | 'clases') => { const x = juego.practicar(m, 'ajedrez', { como }); return nivelAficion(x, 'ajedrez') - nivelAficion(m, 'ajedrez'); };
  expect(sube('clases')).toBeGreaterThan(sube('cuenta') * 1.6);
  expect(motivoNoAficion(m, 'ajedrez', { como: 'concurso' })).toBe('Todavía te falta nivel');
  expect(motivoNoAficion(nino, 'gimnasio')).toBe('A partir de los 14 años');
});

it('en judo el negro cuesta unos diez años y suspender obliga a esperar', () => {
  const tarda = (id: string, veces: number) => {
    let m = con(nino, (x) => { yo(x).talento = null; x.datos.ocio.niveles = {}; }); const fechas: number[] = [];
    for (let i = 0; i < 30 && cinturonDe(m, id)!.ahora.nombre !== 'negro'; i++) {
      m = conPermisos(m);
      for (let k = 0; k < veces; k++) if (!motivoNoAficion(m, id)) m = resolver(juego.practicar(m, id));
      if (!motivoNoExamen(m, id)) { m = resolver(juego.examinarseCinturon(m, id)); if (cinturonDe(m, id)!.grado > fechas.length) fechas.push(i + 1); }
      m = pasa(m);
    }
    return { m, fechas };
  };
  const judo = tarda('judo', 3), jiu = tarda('jiujitsu', 3);
  console.log('judo', judo.fechas, 'jiujitsu', jiu.fechas);
  expect(judo.fechas.length).toBe(CINTURONES.judo!.grados.length - 1);
  expect(judo.fechas.at(-1)).toBeGreaterThanOrEqual(7);
  expect(judo.fechas.at(-1)).toBeLessThanOrEqual(16);
  expect(cinturonDe(judo.m, 'judo')!.siguiente).toBe('1.º dan');
  let malo = con(base, (x) => { x.datos.ocio.cinturones.judo = { grado: 1, dan: 0, barra: 100, anios: [2040, 2041] }; });
  expect(probabilidadExamen(malo, 'judo')).toBeLessThan(1);
  for (let i = 0; i < 60; i++) { const n = juego.examinarseCinturon({ ...malo, azar: malo.azar + i * 7919 }, 'judo'); if (cinturonDe(n, 'judo')!.suspenso) { malo = n; break; } }
  expect(motivoNoExamen(malo, 'judo')).toContain('El año que viene');
  expect(cinturonDe(malo, 'judo')!.ahora.nombre).toBe('amarillo');
});

it('en prisión no se venden cuadros ni se maneja la banda, y el botón dice por qué', () => {
  const m = con(base, (x) => { x.datos.escena.pintor.cuadros.push({ id: 900, titulo: 'Prueba', tema: 'Paisaje', anio: x.anio, critica: 50 }); });
  expect(motivoNoVender(m, 900)).toBeNull(); expect(motivoNoSeparar(m)).toBeNull();
  m.datos.justicia.condena = { delito: 'trafico', desde: m.anio, hasta: m.anio + 3, centro: 'prision', rutina: 'discreto', conducta: 50, estudiado: 0 };
  for (const no of [motivoNoVender(m, 900), motivoNoBuscar(m, 'bajo'), motivoNoEchar(m, 'x'), motivoNoSeparar(m)]) expect(no).toContain('prisión');
});

it('artista: se pinta, se vende, se sube por escalones y sin enseñar nada se olvida', () => {
  let m = con(base, (x) => { yo(x).talento = 'arte'; yo(x).habilidades.dibujo = 45; yo(x).atributos.creatividad = 75; });
  expect(motivoNoDedicar(m, 'artista')).toBeNull();
  m = juego.dedicarse(m, 'artista');
  expect(motivoNoExponer(m)).toContain('galería');
  const primero = valorCuadro(m, 50); expect(primero).toBeGreaterThanOrEqual(60); expect(primero).toBeLessThanOrEqual(300);
  const paso: string[] = [];
  for (let i = 0; i < 30; i++) {
    yo(m).habilidades.dibujo = Math.min(90, 45 + i * 3);
    while (!motivoNoPintar(m)) m = resolver(juego.pintarCuadro(m, `Cuadro ${i}`, 'Paisaje'));
    if (!motivoNoExponer(m)) m = resolver(juego.exponerCuadros(m)); else for (const c of aLaVenta(m).slice(0, 2)) { const o = ofertaDe(m, c), antes = m.datos.dinero.efectivo; m = resolver(juego.venderCuadro(m, c.id)); expect(m.datos.dinero.efectivo - antes).toBe(o); }
    m = pasa(m);
    const e = `:${m.datos.escena.pintor.escalon}`; if (!paso.at(-1)?.endsWith(e)) paso.push(`${i + 1}${e}`);
  }
  console.log('artista', paso, m.datos.escena.pintor.nombre);
  expect(m.datos.escena.pintor.escalon).toBe(3);
  expect(valorCuadro(m, 80)).toBeGreaterThanOrEqual(20_000);
  const nombre = m.datos.escena.pintor.nombre;
  for (let i = 0; i < 14; i++) m = pasa(m);
  expect(m.datos.escena.pintor.nombre).toBeLessThan(nombre - 25);
  expect(m.datos.escena.pintor.escalon).toBeLessThan(3);
}, 60_000);

it('música: sin talento no se pasa de los bares, con él se firma y se sube', () => {
  const carrera = (talento: 'musica' | null) => {
    let m = con(base, (x) => { yo(x).talento = talento; yo(x).habilidades.musica = 70; x.datos.ocio.niveles['musica:guitarra'] = 70; });
    m = resolver(juego.formarBanda(m, 'Los de Prueba', 'guitarra'));
    expect(seDedica(m, 'musico')).toBe(true); expect(tuMusica(m)!.miembros).toHaveLength(3); expect(motivoNoMusica(m, 'festival')).toBe('Todavía te conoce poca gente');
    for (let i = 0; i < 14; i++) {
      if (!tuMusica(m)) break;
      m.datos.ocio.niveles['musica:guitarra'] = 70; yo(m).habilidades.musica = 70;
      for (const x of ['ensayar', 'concierto', 'videoclip', 'festival', 'colaborar'] as const) if (!motivoNoMusica(m, x)) m = resolver(juego.hacerMusica(m, x));
      m.datos.energia.valor = 100; m = resolver(juego.crearObra(m, 'musico', i % 2 ? 'disco' : 'sencillo', `Tema ${i}`, 'Pop', 'Un amor'));
      for (const s of SELLOS.toReversed()) if (!motivoNoSello(m, s)) { expect(probabilidadSello(m, s)).toBeGreaterThan(0); m = resolver(juego.firmarConSello(m, s.id)); }
      m = pasa(m);
    }
    return m;
  };
  const sin = carrera(null), conDon = carrera('musica');
  console.log('público', tuMusica(sin)?.publico, tuMusica(conDon)?.publico, tuMusica(conDon)?.sello);
  expect(techoPublico(sin)).toBeLessThan(40);
  expect(tuMusica(sin)?.publico ?? 0).toBeLessThanOrEqual(techoPublico(sin));
  expect(tuMusica(conDon)!.publico).toBeGreaterThan(50);
  expect(motivoNoSello(con(sin, (x) => { x.datos.escena.musico.actual!.sello = null; }), SELLOS[3]!)).toBeTruthy();
  const sola = juego.separarse(sano(structuredClone(conDon)), true);
  expect(tuMusica(sola)!.forma).toBe('solista'); expect(sola.datos.escena.musico.antes.at(-1)!.nombre).toBe('Los de Prueba');
  expect(bandasLibres(conDon).length).toBeLessThanOrEqual(3);
}, 60_000);

it('moda: hace falta agencia y ser mayor de edad', () => {
  let m = con(base, (x) => { yo(x).atributos.fisico = 75; });
  expect(motivoNoAgencia(nino, AGENCIAS[0]!)).toBe('A partir de los 18 años');
  expect(motivoNoCasting(m, 'catalogo')).toBe('Necesitas una agencia');
  m.datos.escena.modelo.agencia = 'percha'; m.datos.escena.dedicado.modelo = m.anio;
  let algo = 0;
  for (let i = 0; i < 12; i++) { for (const t of ['catalogo', 'pasarela', 'portada', 'campana', 'extranjero'] as const) if (!motivoNoCasting(m, t)) m = resolver(juego.castingModelo(m, t)); algo = m.datos.escena.modelo.trabajos.length; m = pasa(m); }
  expect(algo).toBeGreaterThan(5); expect(m.datos.escena.modelo.cache).toBeGreaterThan(15);
  expect(probabilidadAgencia(m, AGENCIAS[3]!)).toBeLessThan(probabilidadAgencia(m, AGENCIAS[0]!));
});

it.runIf(process.env.PARTIDA_33)('escribe la partida de referencia', () => {
  let m = con(deTexto(readFileSync('pruebas/partidas/con-cosas.json', 'utf8')).mundo, (x) => {
    const h = yo(x).habilidades; h.dibujo = 57; h.musica = 61; x.datos.ocio.niveles['musica:guitarra'] = 61; x.datos.sucesos.pendiente = null;
    x.datos.ocio.cinturones = { judo: { grado: 3, dan: 0, barra: 60, anios: [x.anio - 5, x.anio - 4, x.anio - 3, x.anio - 1] } };
  });
  m = resolver(juego.dedicarse(m, 'artista'));
  for (const tema of ['Marina', 'Bodegón', 'Retrato']) m = resolver(juego.pintarCuadro(m, `${tema} de prueba`, tema));
  m = resolver(juego.guardarCuadro(m, m.datos.escena.pintor.cuadros[0]!.id, true));
  m = pasa(resolver(juego.formarBanda(sano(m), 'Los del Ensayo', 'guitarra')));
  expect([m.datos.escena.pintor.cuadros.length, m.datos.escena.musico.actual?.nombre]).toEqual([3, 'Los del Ensayo']);
  writeFileSync('pruebas/partidas/v33.json', aTexto(m, new Date('2026-12-28')));
});
