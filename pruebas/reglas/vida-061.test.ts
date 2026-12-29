import { readFileSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FAMILIAS, paraPracticar, pidePermiso } from '../../src/datos/material';
import { AFICIONES } from '../../src/datos/aficiones';
import { enLaTiendaDe, objetoPorId, TIENDA } from '../../src/datos/objetos';
import { VARIANTES } from '../../src/datos/variantes';
import { dibujoObjeto } from '../../src/interfaz/escenas/objetos';
import { protagonista } from '../../src/motor/consultas';
import { resolver } from '../ayudas';
import type { Mundo } from '../../src/motor/tipos';
import * as juego from '../../src/sistemas';
import { motivoNoElegir } from '../../src/sistemas/atleta';
import { costeCuidadoObjeto, motivoNoCuidarObjeto } from '../../src/sistemas/bienes';
import { comoSeTeDa } from '../../src/sistemas/caracter';
import { aTexto, CONVERSIONES, deTexto } from '../../src/guardado/formato';
import { tuMaterial } from '../../src/sistemas/material';
import { motivoNoAficion, nivelDe } from '../../src/sistemas/ocio';
import { motivoNoPedir, motivoNoPedirRegalo, probabilidadPermiso, probabilidadRegalo } from '../../src/sistemas/permisos';

/** Alguien de esa edad, con energía y sin nada pendiente. */
function de(edad: number, holgura: 'holgada' | 'normal' | 'justa' | 'apurada' = 'normal', semilla = 7): Mundo {
  const m = juego.nuevaVida(semilla, 2026, { origen: 'trabajadora', paisId: 'es', talento: null });
  m.anio = protagonista(m).nacimiento.anio + edad;
  m.datos.energia = { valor: 100, motivos: [], veces: {} }; m.datos.sucesos.pendiente = null; m.datos.cuna.holgura = holgura; m.datos.dinero.efectivo = 0;
  return m;
}
const otra = (m: Mundo, i: number) => { const x = structuredClone(m); x.azar += i * 7919; return x; };
const veces = (n: number, f: (i: number) => boolean) => Array.from({ length: n }, (_, i) => f(i)).filter(Boolean).length / n;
const con = (m: Mundo, ficha: string, estado = 100): Mundo => { const x = structuredClone(m), d = x.datos.bienes; d.objetos.push({ id: d.siguiente++, ficha, valor: objetoPorId(ficha).precio, compra: 1, desde: x.anio, estado }); return x; };
const VIOLIN = TIENDA.filter((o) => o.pinta?.[0] === 'violin').sort((a, b) => a.precio - b.precio);

describe('permiso de casa', () => {
  it('con 7 años y sin dinero se juega y se dibuja, pero para apuntarse hay que pedir permiso', () => {
    const m = de(7, 'apurada');
    for (const id of ['dibujo', 'escritura', 'lectura', 'coro', 'baile', 'manualidades', 'magia', 'correr', 'futbol', 'baloncesto', 'ajedrez', 'aves', 'cocina', 'huerto', 'videojuegos']) expect(motivoNoAficion(m, id, { como: 'cuenta' }), id).toBeNull();
    for (const id of ['natacion', 'tenis', 'karate', 'teatro', 'patinaje', 'esqui', 'hipica', 'karts']) expect(motivoNoAficion(m, id, { como: 'cuenta' }), id).toContain('permiso');
    expect(motivoNoAficion(m, 'dibujo', { como: 'clases' })).toContain('permiso');
    expect(motivoNoAficion(de(18, 'apurada'), 'natacion', { como: 'cuenta' }) ?? '').not.toContain('permiso');
    expect(pidePermiso('fotografia')).toBe(false);
    expect(motivoNoElegir(m, 'tenis')).toContain('permiso');
  });

  it('la respuesta depende del dinero, de las notas y del peligro, y un no dura un año', () => {
    const notas = (n: number) => { const x = de(12); x.datos.estudios.curso = null; x.datos.estudios.logros = [{ id: 'primaria', nota: n, anio: x.anio }]; return x; };
    expect(probabilidadPermiso(notas(9), 'tenis')).toBeGreaterThan(probabilidadPermiso(notas(3), 'tenis') + 0.2);
    expect(probabilidadPermiso(de(12, 'holgada'), 'motos')).toBeLessThan(0.5);
    expect(probabilidadPermiso(de(12, 'apurada'), 'tenis')).toBe(0);
    expect(probabilidadPermiso(de(12, 'holgada'), 'natacion')).toBeGreaterThan(probabilidadPermiso(de(12, 'justa'), 'natacion'));
    const pobre = juego.pedirPermiso(de(12, 'apurada'), 'tenis');
    expect(pobre.datos.permisos.de.tenis).toEqual({ anio: pobre.anio, dado: false });
    expect(motivoNoPedir(pobre, 'tenis')).toContain('el año que viene');
    pobre.anio++;
    expect(motivoNoPedir(pobre, 'tenis')).toBeNull();
    const base = notas(5.5), sale = Array.from({ length: 80 }, (_, i) => juego.pedirPermiso(otra(base, i), 'boxeo').datos.permisos.de.boxeo!);
    expect(sale.some((x) => x.dado) && sale.some((x) => x.siAprueba) && sale.some((x) => !x.dado && !x.siAprueba)).toBe(true);
    const si = Array.from({ length: 40 }, (_, i) => juego.pedirPermiso(otra(notas(9), i), 'natacion')).find((x) => x.datos.permisos.de.natacion!.dado)!;
    expect(motivoNoAficion(si, 'natacion', { como: 'clases' })).toBeNull();
    expect(si.datos.diario.at(-1)!.texto).toContain('Has pedido en casa');
  });

  it('lo prometido llega al año siguiente si se aprueba, y suspender puede quitarlo', () => {
    const llega = (nota: number, que: Partial<Mundo['datos']['permisos']>) => (i: number) => { const x = otra(de(12), i); x.datos.estudios.curso = null; x.datos.estudios.logros = [{ id: 'primaria', nota, anio: x.anio }]; Object.assign(x.datos.permisos, structuredClone(que)); return x; };
    const ficha = VIOLIN[0]!.id, anio = de(12).anio;
    const regalo = juego.envejecer(llega(8, { regalo: { anio, aficion: 'musica', estilo: 'violin', sale: 'luego', ficha } })(1));
    expect(regalo.datos.bienes.objetos).toMatchObject([{ ficha, regalo: 'casa', estado: 100 }]);
    expect(regalo.datos.permisos.regalo).toBeNull();
    const hecho = juego.envejecer(llega(8, { de: { tenis: { anio, dado: false, siAprueba: true } } })(1)).datos;
    expect(hecho.permisos.de.tenis?.dado).toBe((hecho.estudios.curso?.notas.at(-1) ?? hecho.estudios.logros.at(-1)!.nota) >= 5 ? true : undefined);
    const quitados = (atributo: number) => veces(40, (i) => { const x = resolver(juego.envejecer(llega(atributo / 10, { de: { natacion: { anio: anio - 3, dado: true } } })(i))); Object.assign(x.datos.caracter[x.protagonistaId]!.atributos, { inteligencia: atributo, disciplina: atributo }); return !juego.envejecer(x).datos.permisos.de.natacion?.dado; });
    // Alguna familia se queda sin dinero, aunque las notas sean buenas.
    expect(quitados(90)).toBeLessThan(0.1);
    expect(quitados(3)).toBeGreaterThan(0.1);
  });
});

it('leer no tiene clases, y salir a entrenar por tu cuenta no pide permiso', () => {
  const m = de(12);
  for (const id of ['lectura', 'videojuegos', 'aves', 'mercadillo']) expect(motivoNoAficion(m, id, { como: 'clases' }), id).toContain('no hay clases');
  for (const id of ['deporte', 'yoga', 'senderismo', 'pesca']) {
    expect(motivoNoAficion(m, id, { como: 'cuenta' }) ?? '', id).not.toContain('permiso');
    expect(motivoNoAficion(m, id, { como: 'clases' }), id).toContain('permiso');
  }
  expect(motivoNoAficion(m, 'beisbol', { como: 'cuenta' })).toContain('permiso');
  expect(motivoNoElegir(m, 'atletismo')).toContain('permiso');
  // Un permiso dado antes del cambio sigue valiendo, y al pasar el año queda solo para las clases.
  m.datos.permisos.de = { deporte: { anio: m.anio, dado: true }, 'clases:lectura': { anio: m.anio, dado: true } };
  expect(motivoNoElegir(m, 'atletismo')).toBeNull();
  const claves = Object.keys(juego.envejecer(m).datos.permisos.de);
  expect(claves).not.toContain('deporte');
  expect(claves).not.toContain('clases:lectura');
  expect(claves).toContain('clases:deporte');
});

describe('instrumentos y material', () => {
  it('sin instrumento solo se toca en clase, con uno prestado y más despacio', () => {
    const m = de(20); m.datos.dinero.efectivo = 9000;
    expect(motivoNoAficion(m, 'musica', { estilo: 'violin', como: 'cuenta' })).toBe('Te hace falta un violín');
    expect(motivoNoAficion(con(m, VIOLIN[0]!.id), 'musica', { estilo: 'violin', como: 'cuenta' })).toBeNull();
    expect(motivoNoAficion(con(m, VIOLIN[0]!.id), 'musica', { estilo: 'guitarra', como: 'cuenta' })).toBe('Te hace falta una guitarra');
    expect(motivoNoAficion(m, 'ciclismo')).toBe('Te hace falta una bicicleta');
    expect(motivoNoAficion(m, 'astronomia')).toBe('Te hace falta un telescopio');
    expect(motivoNoAficion(m, 'dj')).toBe('Te hace falta una mesa de DJ');
    const p = { estilo: 'violin', como: 'clases' as const }, media = (x: Mundo) => Array.from({ length: 20 }, (_, i) => nivelDe(juego.practicar(otra(x, i), 'musica', p), 'musica', 'violin')).reduce((a, b) => a + b, 0);
    expect(media(con(m, VIOLIN[0]!.id))).toBeGreaterThan(media(m) * 1.3);
    expect(media(con(m, VIOLIN[0]!.id))).toBeGreaterThan(media(con(m, VIOLIN[0]!.id, 20)) * 1.15);
  });

  it('se gasta al usarlo, lo roto no suena y repararlo cuesta más cuanto peor está', () => {
    const m = de(30); m.datos.dinero.efectivo = 90_000;
    const caro = VIOLIN.at(-1)!.id, tras = (ficha: string) => { let n = 0; for (let i = 0; i < 40; i++) n += 100 - juego.practicar(otra(con(m, ficha), i), 'musica', { estilo: 'violin' }).datos.bienes.objetos[0]!.estado; return n; };
    expect(tras(caro)).toBeGreaterThan(0);
    expect(tras(caro)).toBeLessThan(tras(VIOLIN[0]!.id));
    const roto = con(m, VIOLIN[0]!.id, 10), o = roto.datos.bienes.objetos[0]!;
    expect(motivoNoAficion(roto, 'musica', { estilo: 'violin' })).toContain('estropeado');
    expect(costeCuidadoObjeto(m, { ...o, estado: 10 }, 'restaurar')).toBeGreaterThan(costeCuidadoObjeto(m, { ...o, estado: 60 }, 'restaurar'));
    const bien = juego.cuidarObjeto(roto, o.id, 'restaurar');
    expect(bien.datos.bienes.objetos[0]!.estado).toBeGreaterThan(90);
    expect(motivoNoAficion(bien, 'musica', { estilo: 'violin' })).toBeNull();
    const chico = con(de(9), VIOLIN[0]!.id, 40);
    expect(costeCuidadoObjeto(chico, chico.datos.bienes.objetos[0]!, 'restaurar')).toBe(0);
    expect(motivoNoCuidarObjeto(chico, chico.datos.bienes.objetos[0]!, 'restaurar')).toBeNull();
    expect(juego.envejecer(chico).datos.bienes.objetos[0]!.estado).toBeLessThan(40);
  });

  it('de niño se pide en casa, y según el dinero lo compran o no', () => {
    const m = de(9), p = (x: Mundo, estilo: string) => probabilidadRegalo(x, 'musica', estilo);
    expect(p(m, 'violin')).toBeGreaterThan(0.2);
    expect(p(de(9, 'apurada'), 'piano')).toBe(0);
    const x = Array.from({ length: 60 }, (_, i) => juego.pedirQueTeCompren(otra(m, i), 'musica', 'violin'));
    expect(new Set(x.map((y) => y.datos.permisos.regalo!.sale)).size).toBe(3);
    const ya = x.find((y) => y.datos.permisos.regalo!.sale === 'si')!;
    expect(ya.datos.bienes.objetos).toHaveLength(1);
    expect(ya.datos.dinero.efectivo).toBe(m.datos.dinero.efectivo);
    expect(motivoNoPedirRegalo(ya, 'musica', 'violin')).toBe('Ya lo tienes');
    expect(motivoNoPedirRegalo(ya, 'musica', 'piano')).toContain('Este año');
  });

  it('cada instrumento que se puede practicar se vende todos los años y tiene su dibujo', () => {
    for (const anio of [2026, 2031, 2047]) {
      const hay = Object.values(FAMILIAS).flat().flatMap(([, , formas]) => enLaTiendaDe(formas, anio, 3)), vale = hay.map((o) => paraPracticar(o)!);
      for (const v of VARIANTES.musica!) expect(vale.some((x) => x.estilo === v.id), v.id).toBe(true);
      for (const a of ['ciclismo', 'astronomia', 'dj']) expect(vale.some((x) => x.aficion === a), a).toBe(true);
    }
    for (const o of TIENDA.filter((x) => x.grupo === 'Material' || x.grupo === 'Instrumentos')) { expect(paraPracticar(o), o.id).not.toBeNull(); expect(dibujoObjeto(o)).not.toMatch(/undefined|NaN/); }
  });
});

it('cada talento se descubre practicando', () => {
  const m = de(25);
  expect(comoSeTeDa(m, 'musica')).toMatchObject({ probado: false, nivel: 'Sin probar' });
  const c = m.datos.caracter[m.protagonistaId]!;
  c.habilidades.musica = 20;
  expect(comoSeTeDa(m, 'musica').ritmo).toMatch(/^Aprendes/);
  c.talento = 'musica';
  expect(comoSeTeDa(m, 'musica')).toMatchObject({ nivel: 'Tienes talento', ritmo: 'Aprendes muy rápido' });
  expect(AFICIONES.length).toBeGreaterThan(50);
});

it('en una partida de antes se conserva lo que ya se practicaba', () => {
  const caja = JSON.parse(readFileSync('pruebas/partidas/v34.json', 'utf8')), dentro = JSON.parse(caja.contenido), w = dentro.mundo;
  w.datos.ocio.anios.ciclismo = 2; w.datos.ocio.niveles.ciclismo = 30; w.datos.ocio.anios.tenis = 2; w.datos.ocio.niveles.tenis = 20; w.datos.ocio.niveles['musica:violin'] = 25;
  const m = CONVERSIONES[34]!(w) as Mundo;
  expect(m.datos.permisos.de.tenis?.dado).toBe(true);
  for (const [a, e] of [['ciclismo'], ['musica', 'violin']] as const) expect(tuMaterial(m, a!, e)[0], a).toMatchObject({ estado: 100 });
});
it.runIf(process.env.PARTIDA_35)('escribe la partida de referencia', () => writeFileSync('pruebas/partidas/v35.json', aTexto(deTexto(readFileSync('pruebas/partidas/v34.json', 'utf8')).mundo, new Date('2026-12-29'))));
