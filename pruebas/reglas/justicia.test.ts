import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ENCARGOS } from '../../src/datos/banda';
import { SUCESOS } from '../../src/datos/sucesos';
import { DELITOS, justiciaDe, type Gravedad } from '../../src/datos/justicia';
import { edadDe, persona, protagonista } from '../../src/motor/consultas';
import type { Mundo } from '../../src/motor/tipos';
import { cambiarRutina, cometerDelito, decidir, envejecer, motor, nuevaVida } from '../../src/sistemas';
import { probabilidadApuro } from '../../src/sistemas/apuros';
import { motivoAntecedentes, motivoAusente } from '../../src/sistemas/ausencia';
import { delitoPorId, motivoNoDelito, probabilidadCondena, probabilidadDescubrir, victimasPosibles } from '../../src/sistemas/justicia';
import { motivoNoAlistarse } from '../../src/sistemas/ejercito';
import { ocupacionDe } from '../../src/sistemas/ocupaciones';
import { opcionesEstudio } from '../../src/sistemas/estudios';
import { motivoNoTrabajar } from '../../src/sistemas/trabajo';
// Lo que un acontecimiento puede dejarte encima sin haberlo elegido en la lista de delitos.
const DE_SUCESOS = new Set<string | undefined>([...ENCARGOS.map((e) => e.delito), 'banda', ...SUCESOS.flatMap((s) => (s.opciones ?? []).flatMap((o) => o.resultados.flatMap((r) => r.delito ?? r.detenido ?? [])))]);

const seguro = (m: Mundo) => { while (m.datos.sucesos.pendiente) m = decidir(m, m.datos.sucesos.pendiente.opciones.find((o) => !o.no)!.id); return m; };
const hasta = (m: Mundo, edad: number) => { m = seguro(m); while (edadDe(m, protagonista(m)) < edad && !protagonista(m).fallecimiento) m = seguro(envejecer(m)); return m; };
// Alguien sin líos previos: ni condena, ni causas, ni banda.
const adulto = Array.from({ length: 30 }, (_, i) => 11 + i).map((s) => () => hasta(nuevaVida(s, 2026, { paisId: 'es', sexo: 'hombre' }), 27)).reduce<Mundo | null>((ya, vive) => { if (ya) return ya; const m = vive(), j = m.datos.justicia; return protagonista(m).fallecimiento || j.condena || j.antecedentes.length || m.datos.banda.actual ? null : m; }, null)!;
const con = (dinero: number) => { const m = structuredClone(adulto); m.datos.dinero.efectivo = dinero; return m; };
const detenido = (delito: string, pruebas: number, dinero = 200_000) => motor.enviar(con(dinero), 'justicia.implicar', { delito, pruebas, yaMismo: true });
const elegido = (m: Mundo, elige: number | 'oficio') => { const c = structuredClone(m); c.datos.justicia.enCurso!.elegido = elige; return probabilidadCondena(c); };

describe('delitos y detenciones', () => {
  it('se pueden cometer los que quieras en un año, mientras te quede energía', () => {
    const hurto = delitoPorId('hurto');
    let m = con(1000), van = 0;
    m.datos.energia.valor = 100;
    // Aquí se mira el tope, no la suerte: si te detienen a mitad, se quita de en medio y se sigue.
    while (!motivoNoDelito(m, hurto) && van < 30) { m = structuredClone(cometerDelito(m, 'hurto', hurto.objetivos[0]!)); van++; m.datos.sucesos.pendiente = null; m.datos.sucesos.cola = []; m.datos.justicia.enCurso = null; }
    expect(van).toBeGreaterThan(6);
    expect(motivoNoDelito(m, hurto)).toMatch(/energía/i);
  });
  it('hay delitos de las nueve clases y de tres gravedades, y solo se cometen si se eligen', () => {
    expect(new Set(DELITOS.map((d) => d.categoria)).size).toBe(9);
    for (const g of [1, 2, 3] as Gravedad[]) expect(DELITOS.filter((d) => d.gravedad === g).length).toBeGreaterThan(3);
    expect(adulto.datos.justicia.casos.filter((c) => c.culpable && !DE_SUCESOS.has(c.delito))).toEqual([]);
    expect(motivoNoDelito(adulto, delitoPorId('soborno'))).toMatch(/empresa/);
    expect(motivoNoDelito(nuevaVida(1, 2026, { paisId: 'es' }), delitoPorId('hurto'))).toBeTruthy();
  });

  it('unos se descubren y otros no, y cuesta más ocultar lo grave', () => {
    let pillados = 0;
    for (let i = 0; i < 60; i++) { const m = con(1000); m.azar = i * 7919 + 3; if (cometerDelito(m, 'hurto', 'empresa').datos.justicia.enCurso) pillados++; }
    expect(pillados).toBeGreaterThan(5);
    expect(pillados).toBeLessThan(40);
    const caso = (delito: string) => ({ id: 99, delito, anio: adulto.anio, culpable: true, pruebas: 70, ganado: 0 });
    expect(probabilidadDescubrir(adulto, caso('homicidio'))).toBeGreaterThan(probabilidadDescubrir(adulto, caso('pintadas')) * 5);
  });

  it('a la víctima que conoces le duele, y nunca es tu pareja ni un niño', () => {
    const v = victimasPosibles(adulto)[0]!, antes = adulto.datos.vinculos.con[v]!.cercania;
    expect(edadDe(adulto, persona(adulto, v))).toBeGreaterThanOrEqual(16);
    expect(cometerDelito(con(1000), 'pelea', 'conocida', v).datos.vinculos.con[v]!.cercania).toBeLessThan(antes);
  });
});

describe('abogados y sentencias', () => {
  it('el de oficio es gratis si no puedes pagar, y los otros tres se diferencian en precio y nivel', () => {
    const pobre = detenido('agresion', 60, 100), opciones = pobre.datos.sucesos.pendiente!.opciones;
    expect(opciones.length).toBe(4);
    expect(opciones[0]).toMatchObject({ id: 'oficio', detalle: expect.stringContaining('gratis') });
    expect(opciones.slice(1).every((o) => o.no)).toBe(true);
    expect(() => decidir(pobre, 'abogado2')).toThrow('No puedes pagarlo');
    const [a, b, c] = pobre.datos.justicia.enCurso!.abogados;
    expect(a!.coste < b!.coste && b!.coste < c!.coste && a!.calidad < c!.calidad).toBe(true);
    const rico = detenido('agresion', 60), coste = rico.datos.justicia.enCurso!.abogados[2]!.coste;
    expect(decidir(rico, 'abogado2').datos.dinero.efectivo).toBe(200_000 - coste);
  });

  it('un buen abogado ayuda cuando hay dudas, pero no salva lo muy grave con pruebas', () => {
    const dudoso = detenido('casa', 50);
    expect(elegido(dudoso, 'oficio') - elegido(dudoso, 2)).toBeGreaterThan(0.15);
    for (const id of ['homicidio', 'atraco', 'secuestro']) expect(elegido(detenido(id, 80), 2)).toBeGreaterThanOrEqual(0.97);
  });

  it('cada gravedad tiene su castigo, y todo se resuelve en el mismo año', () => {
    const penas = (id: string) => Array.from({ length: 12 }, (_, i) => { let m = detenido(id, 95); m.azar = i * 104729 + 1; m = decidir(decidir(m, 'oficio'), 'reconocer'); expect(m.anio).toBe(adulto.anio); expect(m.datos.justicia.enCurso).toBeNull(); return m.datos.justicia.historial.at(-1)!; });
    expect(penas('hurto').every((s) => s.anios === 0)).toBe(true);
    const atraco = penas('atraco'), homicidio = penas('homicidio');
    expect(atraco.every((s) => s.resultado === 'prision' && s.anios >= 2 && s.anios <= 12)).toBe(true);
    expect(Math.min(...homicidio.map((s) => s.anios))).toBeGreaterThan(Math.min(...atraco.map((s) => s.anios)) + 3);
    expect(justiciaDe({ id: 'no', sueldos: 1 }).dureza).toBeLessThan(justiciaDe({ id: 'us', sueldos: 1 }).dureza);
  });
});

describe('prisión y después', () => {
  it('se pierde el trabajo, casi nada se puede hacer dentro, y al salir quedan los antecedentes', () => {
    let m = decidir(decidir(detenido('atraco', 95), 'oficio'), 'reconocer');
    expect(m.datos.trabajo.empleo).toBeNull();
    expect(m.datos.estudios.curso).toBeNull();
    expect(motivoAusente(m)).toBeTruthy();
    expect(motivoNoTrabajar(m)).toBeTruthy();
    expect(motivoNoDelito(m, delitoPorId('hurto'))).toBeTruthy();
    expect(opcionesEstudio(m).every((o) => o.motivo)).toBe(true);
    m = cambiarRutina(m, 'trabajar');
    let { hasta: fin, desde } = m.datos.justicia.condena!;
    // Lo que pasa dentro puede alargar la condena.
    while (m.datos.justicia.condena) { fin = m.datos.justicia.condena.hasta; m = seguro(envejecer(m)); fin = Math.max(fin, m.datos.justicia.condena?.hasta ?? 0); expect(m.anio).toBeLessThanOrEqual(fin); }
    expect(m.anio - desde).toBeGreaterThanOrEqual(Math.min(2, fin - desde));
    expect(motivoAntecedentes(m)).toMatch(/antecedentes/);
    expect(motivoNoAlistarse(m, 'tropa')).toMatch(/antecedentes|años/);
    const { hasta: caduca } = m.datos.justicia.antecedentes[0]!;
    m = structuredClone(m); m.datos.justicia.antecedentes[0]!.hasta = m.anio + 1;
    m = envejecer(m);
    expect(caduca).toBeGreaterThan(m.anio);
    expect(motivoAntecedentes(m)).toBeNull();
  });

  it('un menor va a un centro, sigue con sus estudios y no le quedan antecedentes', () => {
    const joven = structuredClone(hasta(nuevaVida(11, 2026, { paisId: 'es', sexo: 'hombre' }), 16));
    const m = decidir(decidir(motor.enviar(joven, 'justicia.implicar', { delito: 'atraco', pruebas: 95, yaMismo: true }), 'oficio'), 'reconocer');
    expect(m.datos.justicia.condena?.centro).toBe('menores');
    expect(m.datos.justicia.antecedentes).toEqual([]);
    expect(!!m.datos.estudios.curso).toBe(!!joven.datos.estudios.curso);
  });

  it('cada persona responde a su manera, y a los demás también les pasa', () => {
    const m = decidir(decidir(detenido('homicidio', 95), 'oficio'), 'reconocer');
    const cambios = Object.entries(m.datos.vinculos.con).map(([id, v]) => Math.sign(Math.round(v.cercania - (adulto.datos.vinculos.con[id]?.cercania ?? v.cercania))));
    expect(cambios.some((x) => x < 0)).toBe(true);
    let casos = 0, presos = 0;
    for (let s = 1; s <= 8; s++) { const x = hasta(nuevaVida(s, 2026, { paisId: 'mx' }), 60); for (const [id, o] of Object.entries(x.datos.justicia.otros)) { casos++; if (o.hasta > x.anio && !persona(x, id).fallecimiento) { presos++; expect(ocupacionDe(x, id)).toMatch(/prisión/); } } }
    expect(casos).toBeGreaterThan(2);
    expect(casos).toBeLessThan(90);
    expect(presos).toBeLessThan(casos);
  });
});

describe('servicio militar y escuela', () => {
  it('en Corea del Sur llaman a filas y se puede hacer; en España no existe', () => {
    let m = nuevaVida(3, 2026, { paisId: 'kr', sexo: 'hombre' }), dentro = false;
    while (edadDe(m, protagonista(m)) < 30 && !protagonista(m).fallecimiento) { m = seguro(envejecer(m)); if (m.datos.servicio.actual) { dentro = true; expect(m.datos.trabajo.empleo).toBeNull(); } }
    expect(dentro || ['exento', 'negado'].includes(m.datos.servicio.estado!)).toBe(true);
    expect(m.datos.servicio.actual).toBeNull();
    expect(adulto.datos.servicio).toEqual({ estado: null, actual: null, antes: null });
  });

  it('sin apuros nunca hay que dejar la escuela; con ellos sí puede pasar, y se puede volver', () => {
    const nene = structuredClone(hasta(nuevaVida(3, 2026, { paisId: 'ne', sexo: 'mujer' }), 10));
    nene.datos.cuna.holgura = 'normal';
    expect(probabilidadApuro(nene)).toBe(0);
    nene.datos.cuna.holgura = 'apurada';
    expect(probabilidadApuro(nene)).toBeGreaterThan(0.08);
    let m = structuredClone(nene);
    m.datos.sucesos.pendiente = { origen: 'apuros', sucesoId: 'escuela', texto: '', opciones: [{ id: 'dejar', texto: '' }] };
    m = decidir(m, 'dejar');
    expect(m.datos.estudios.curso).toBeNull();
    m = motor.enviar(seguro(envejecer(m)), 'apuros.volver', {});
    expect(m.datos.estudios.curso).not.toBeNull();
  });
});

describe('acusaciones sin haber hecho nada', () => {
  const bolsa = (n: number) => { const m = con(200_000), s = SUCESOS.find((x) => x.id === 'j-paquete-aeropuerto')!; m.azar = n * 7919 + 3; m.datos.sucesos.pendiente = { sucesoId: s.id, texto: s.texto, opciones: s.opciones!.map((o) => ({ id: o.id, texto: o.texto })) }; return decidir(m, s.opciones![0]!.id); };
  it('llevar la bolsa de un desconocido puede acabar en detención en el momento, y dice por qué; nunca años después', () => {
    let pillado = 0;
    for (let i = 0; i < 40; i++) {
      const m = bolsa(i);
      expect(m.datos.justicia.casos).toEqual([]);
      if (!m.datos.justicia.enCurso) continue;
      pillado++; expect(m.datos.sucesos.pendiente!.texto).toMatch(/La bolsa de un desconocido/);
    }
    expect(pillado).toBeGreaterThan(8); expect(pillado).toBeLessThan(38);
  });
  it('a quien no lo hizo casi siempre le absuelven, aun con el abogado más barato', () => {
    let dentro = 0;
    for (let i = 0; i < 100; i++) { const m = con(200_000); m.azar = i * 7919 + 3; const x = decidir(decidir(motor.enviar(m, 'justicia.implicar', { delito: 'trafico', culpable: false, pruebas: 45, yaMismo: true }), 'oficio'), 'juicio'); if (x.datos.justicia.condena) dentro++; }
    expect(dentro).toBeLessThan(15);
  });
  it('ningún acontecimiento sin decisión lleva a una detención, y viajar tampoco', () => {
    for (const s of SUCESOS) if (!s.opciones) expect([s.delito, s.detenido, s.acusado], s.id).toEqual([undefined, undefined, undefined]);
    // Y siempre hay una respuesta que no trae problemas con la ley.
    for (const s of SUCESOS) if (s.opciones?.some((o) => o.resultados.some((r) => r.detenido ?? r.delito))) expect(s.opciones.some((o) => o.resultados.every((r) => !r.detenido && !r.delito && !r.acusado)), s.id).toBe(true);
    for (const f of ['viajes', 'ocio', 'invitar']) expect(readFileSync(`src/sistemas/${f}.ts`, 'utf8')).not.toContain('justicia.');
  });
  it('quien ya estaba en prisión por aquella bolsa sale al revisarse su caso; quien lo hizo a sabiendas, no', () => {
    const preso = (texto: string) => { const m = con(1000); m.datos.sucesos.pendiente = null; m.datos.justicia.condena = { delito: 'trafico', desde: m.anio, hasta: m.anio + 7, centro: 'prision', rutina: 'discreto', conducta: 50, estudiado: 0 }; m.datos.diario.push({ ...m.datos.diario.at(-1)!, anio: m.anio, texto }); return envejecer(m); };
    expect(preso('Has cruzado y te ha dado las gracias. No quieres saber qué era.').datos.justicia.condena).toBeNull();
    expect(preso('Has hecho un trabajo para una red de tráfico.').datos.justicia.condena).not.toBeNull();
  });
});
