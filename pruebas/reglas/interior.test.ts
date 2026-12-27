import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ACCIONES_CASA, LIBRES, NOMBRE_CUARTO, ORDEN_LIBRES, type Cuarto } from '../../src/datos/interior';
import { CUARTOS, ESTILOS_DIBUJO, fachada, habitacion } from '../../src/dibujos/hogar.mjs';
import { CON_ESCENA, EPOCAS, viaje } from '../../src/dibujos/viajes.mjs';
import { tuHogar } from '../../src/interfaz/escenas/hogar';
import { deTexto } from '../../src/guardado/formato';
import { protagonista } from '../../src/motor/consultas';
import type { Mundo } from '../../src/motor/tipos';
import { acogerEnCasa, cambiarMuebles, decorarCuarto, despedirHuesped, envejecer, hacerEnCasa, montarCuarto } from '../../src/sistemas';
import { accionesDe, convivientes, cuartosDe, estiloDe, huecosLibres, huespedDe, libresDe, medidasCasa, motivoNoAcoger, motivoNoCuarto, motivoNoDecorar, motivoNoMuebles, paraAcoger, paraInvitar, puedesTocar } from '../../src/sistemas/interior';
import { energiaDe } from '../../src/sistemas/energia';
import { estresDe } from '../../src/sistemas/estres';
import { vinculoCon } from '../../src/sistemas/vinculos';
import { recibirCasa } from '../../src/sistemas/viviendas';

const partida = (cual: string): Mundo => { const m = structuredClone(deTexto(readFileSync(`pruebas/partidas/${cual}.json`, 'utf8')).mundo); m.datos.sucesos.pendiente = null; return m; };
const chalet = (): Mundo => {
  const m = partida('con-cosas'), ciudadId = protagonista(m).ciudadId;
  m.datos.dinero.efectivo = 2_000_000; m.datos.sucesos.pendiente = null; m.datos.energia.valor = 100;
  m.datos.viviendas.tuyas = [];
  recibirCasa(m, { zona: 'afueras', ciudadId, encanto: 1, construida: 1990, tipo: 'chalet', metros: 180, estado: 88 }, null);
  Object.assign(m.datos.viviendas.tuyas[0]!, { uso: 'hogar', desde: m.anio - 9 });
  m.datos.dinero.vivienda = 'propia';
  return m;
};
const sinDecision = (m: Mundo) => { m.datos.sucesos.pendiente = null; m.datos.energia.valor = 100; return m; };

describe('tu casa por dentro', () => {
  it('cada habitación se dibuja entera, con sitio para todos y sin fallos', () => {
    for (const c of CUARTOS) for (const e of ESTILOS_DIBUJO) for (const gente of [0, 1, 3]) for (const ancho of [2.8, 7]) {
      const h = habitacion(c, ancho, { e, gente, altos: gente });
      expect(h.fondo + h.frente, `${c} ${e}`).not.toMatch(/NaN|undefined|Infinity/);
      for (const [x, y, w] of h.sitios) { expect(x).toBeGreaterThan(0); expect(x).toBeLessThan(ancho * 100); expect(y).toBeLessThanOrEqual(260); expect(w).toBeGreaterThan(20); }
    }
    for (const t of ['casa', 'bloque', 'palacio'] as const) expect(fachada(700, 800, t, 26).dibujo).not.toMatch(/NaN|undefined/);
    expect(new Set(ESTILOS_DIBUJO.map((e) => habitacion('salon', 4, { e }).fondo)).size).toBe(4);
    for (const c of Object.keys(NOMBRE_CUARTO) as Cuarto[]) expect(CUARTOS).toContain(c);
  });

  it('decorar cambia la habitación, gusta más y se paga; los muebles se gastan', () => {
    let m = chalet();
    const antes = medidasCasa(m), dinero = m.datos.dinero.efectivo;
    m = decorarCuarto(m, 'salon', 'lujo');
    expect(estiloDe(m, 'salon')).toBe('lujo');
    expect(tuHogar(m).plantas.flat().find((x) => x.cuarto === 'salon')!.estilo).toBe('lujo');
    expect(medidasCasa(m).decoracion).toBeGreaterThan(antes.decoracion);
    expect(m.datos.dinero.efectivo).toBeLessThan(dinero);
    expect(motivoNoDecorar(m, 'salon', 'lujo')).toBe('Ya está así');
    m = cambiarMuebles(sinDecision(m), 'excelentes');
    const nuevos = medidasCasa(m).comodidad;
    expect(nuevos).toBeGreaterThan(antes.comodidad);
    m.anio += 15;
    expect(medidasCasa(m).comodidad).toBeLessThan(nuevos);
  });

  it('las habitaciones libres se montan hasta donde caben y se pueden cambiar', () => {
    let m = chalet();
    const caben = huecosLibres(m);
    expect(caben).toBeGreaterThanOrEqual(3);
    m = montarCuarto(m, 'gimnasio');
    expect(cuartosDe(m)).toContain('gimnasio');
    expect(motivoNoCuarto(m, 'gimnasio')).toBe('Ya lo tienes');
    const energia = energiaDe(m), fisico = m.datos.caracter[m.protagonistaId]!.atributos.fisico;
    m = hacerEnCasa(m, 'entrenar');
    expect(energiaDe(m)).toBeLessThan(energia);
    expect(m.datos.caracter[m.protagonistaId]!.atributos.fisico).toBeGreaterThan(fisico);
    expect(() => hacerEnCasa(m, 'entrenar')).toThrow('Ya lo has hecho este año');
    m = montarCuarto(sinDecision(m), 'biblioteca', 'gimnasio');
    expect(libresDe(m)).toEqual(['biblioteca']);
    expect(ORDEN_LIBRES.every((l) => LIBRES[l].coste > 0 && ACCIONES_CASA.some((a) => a.en === l))).toBe(true);
  });

  it('lo que haces con los tuyos no cansa y os acerca; a solas baja el estrés', () => {
    let m = chalet();
    const con = convivientes(m), todos = [...con.mayores, ...con.pequenos];
    expect(todos.length).toBeGreaterThan(0);
    for (const id of todos) vinculoCon(m, id)!.cercania = 50;
    const energia = energiaDe(m);
    m = hacerEnCasa(m, 'pelicula');
    expect(energiaDe(m)).toBe(energia);
    expect(todos.some((id) => vinculoCon(m, id)!.cercania > 50)).toBe(true);
    m.datos.estres[m.protagonistaId] = 60;
    m = hacerEnCasa(sinDecision(m), 'sofa');
    expect(estresDe(m, m.protagonistaId)).toBeLessThan(60);
    const quien = paraInvitar(m)[0]!;
    expect(todos).not.toContain(quien);
    expect(() => hacerEnCasa(sinDecision(m), 'invitar', todos[0])).toThrow('Elige a quién invitas');
    m = hacerEnCasa(m, 'invitar', quien);
    expect(m.datos.diario.at(-1)!.personas).toContain(quien);
  });

  it('con un cuarto de invitados puede venir alguien a vivir contigo', () => {
    let m = chalet();
    expect(motivoNoAcoger(m)).toBe('Necesitas un cuarto de invitados');
    m = sinDecision(montarCuarto(m, 'invitados'));
    const quien = paraAcoger(m)[0]!;
    vinculoCon(m, quien)!.cercania = 100;
    let ha = m;
    for (let i = 0; i < 12 && !huespedDe(ha); i++) { const x = structuredClone(m); x.azar = i * 977 + 3; ha = acogerEnCasa(x, quien); }
    expect(huespedDe(ha)).toBe(quien);
    expect(convivientes(ha).mayores).toContain(quien);
    expect(medidasCasa(ha).sois).toBe(medidasCasa(m).sois + 1);
    expect(() => montarCuarto(sinDecision(ha), 'musica', 'invitados')).toThrow('Alguien duerme en ese cuarto');
    expect(huespedDe(despedirHuesped(sinDecision(ha)))).toBeNull();
  });

  it('de alquiler puede decir que no el dueño, y con tus padres solo decides en tu cuarto', () => {
    const m = chalet();
    m.datos.dinero.vivienda = 'alquiler';
    let si = 0, no = 0;
    for (let i = 0; i < 40; i++) { const x = structuredClone(m); x.azar = i * 613 + 5; const antes = x.datos.dinero.efectivo, y = decorarCuarto(x, 'salon', 'moderno'); if (estiloDe(y, 'salon') === 'moderno') si++; else { no++; expect(y.datos.dinero.efectivo).toBe(antes); } }
    expect(si).toBeGreaterThan(no);
    expect(no).toBeGreaterThan(2);
    const nino = partida('colegial');
    expect(puedesTocar(nino, 'salon')).toBe(false);
    expect(puedesTocar(nino, 'ninos')).toBe(true);
    expect(motivoNoMuebles(nino, 'buenos')).toBe('Los muebles no son tuyos');
    expect(huecosLibres(nino)).toBe(0);
    expect(accionesDe(nino, 'ninos').map((x) => x.a.id)).toContain('ordenar');
  });

  it('una partida de antes sigue sin problemas y los años pasan', () => {
    let m = chalet();
    delete m.datos.interior;
    m = sinDecision(montarCuarto(m, 'invitados'));
    for (let i = 0; i < 6 && !protagonista(m).fallecimiento; i++) m = sinDecision(envejecer(m));
    expect(m.datos.interior!.casas).toBeDefined();
    expect(tuHogar(m).plantas.flat().length).toBeGreaterThan(3);
    expect(tuHogar(m, true).plantas.every((p) => p.length <= 2)).toBe(true);
  });
});

describe('los paisajes de los viajes', () => {
  it('todas las escenas salen enteras y el mismo viaje da siempre la misma imagen', () => {
    for (const lugar of [...CON_ESCENA, 'Ninguno']) for (const epoca of EPOCAS) {
      const v = { lugar, pais: 'espana', entorno: 'costa' as const, epoca } , s = viaje(v);
      expect(s, lugar).not.toMatch(/NaN|undefined/);
      expect(viaje(v)).toBe(s);
    }
  });
});
