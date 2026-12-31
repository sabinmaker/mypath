import { describe, expect, it } from 'vitest';
import { INVITADOS, type PlanBoda, type TipoFamilia } from '../../src/datos/familia';
import { aTexto, deTexto } from '../../src/guardado/formato';
import { edadDe, persona, protagonista } from '../../src/motor/consultas';
import { Azar } from '../../src/motor/azar';
import type { Mundo } from '../../src/motor/tipos';
import { acordarConvivencia, actuar, celebrarBoda, envejecer, motor, nuevaVida, solicitarAdopcion } from '../../src/sistemas';
import { descendencia, motivoNoAdoptar, riesgoPerdida } from '../../src/sistemas/descendencia';
import { conviviente } from '../../src/sistemas/dinero';
import { hijosDe, parejaActual } from '../../src/sistemas/parentesco';
import { motivoNoBoda, presupuestoBoda } from '../../src/sistemas/romance';
import { accionesCon, esMiPareja, vinculoCon } from '../../src/sistemas/vinculos';
import { resolver, vivir } from '../ayudas';

const yo = (m: Mundo) => protagonista(m), edad = (m: Mundo) => edadDe(m, yo(m));
const suelto = (m: Mundo) => { const x = structuredClone(m); x.datos.sucesos.pendiente = null; x.datos.sucesos.cola = []; x.datos.energia = { valor: 100, motivos: [], veces: {} }; x.datos.dinero.efectivo = Math.max(60_000, x.datos.dinero.efectivo); return x; };
/** Lo que ha ido pasando en unas cuantas vidas enteras. */
const visto = { textos: [] as string[], partidas: [] as Mundo[], tratos: new Set<string>(), exes: 0, bajan: 0, suben: 0, casado: null as Mundo | null, conHijo: null as Mundo | null, conviven: null as Mundo | null, ajenos: 0 };
for (const semilla of [1, 2, 3, 4, 6, 8, 9, 12, 14, 16]) {
  let antes: Record<string, number> = {};
  const fin = vivir(semilla, (m) => {
    const ahora = Object.fromEntries(Object.entries(m.datos.vinculos.con).map(([id, v]) => [id, v.cercania]));
    for (const id in ahora) if (antes[id] !== undefined) { if (ahora[id]! < antes[id]! - 1) visto.bajan++; if (ahora[id]! > antes[id]! + 1) visto.suben++; }
    antes = ahora;
    if (yo(m).fallecimiento) return;
    const p = parejaActual(m, m.protagonistaId);
    if (p?.tipo === 'matrimonio' && edad(m) < 50 && !visto.casado && !motivoNoAdoptar(suelto(m), 'pequeno')) visto.casado = m;
    if (p && conviviente(m) && hijosDe(m, m.protagonistaId).some((h) => !h.fallecimiento && edadDe(m, h) < 10 && h.progenitores.includes(conviviente(m)!))) visto.conHijo ??= m;
    if (p && conviviente(m) && edad(m) >= 28 && edad(m) < 45) visto.conviven ??= m;
  });
  visto.partidas.push(fin);
  visto.textos.push(...fin.datos.diario.map((e) => e.texto));
  visto.ajenos += fin.datos.parejas.filter((p) => p.a !== fin.protagonistaId && p.b !== fin.protagonistaId && p.desde > fin.anio - 60).length;
}

describe('cada relación es distinta', () => {
  it('tiene su propia confianza, respeto, roces y contacto, y todo va entre 0 y 100', () => {
    for (const m of visto.partidas) {
      const tratos = Object.values(m.datos.vinculos.con).map((v) => v.trato);
      for (const t of tratos) for (const n of Object.values(t)) { expect(n).toBeGreaterThanOrEqual(0); expect(n).toBeLessThanOrEqual(100); }
      expect(new Set(tratos.map((t) => JSON.stringify(t))).size).toBeGreaterThan(tratos.length / 2);
    }
  });

  it('mejoran y también se estropean', () => {
    expect(visto.suben).toBeGreaterThan(50);
    expect(visto.bajan).toBeGreaterThan(50);
  });

  it('hablar es una sola acción con resultado inmediato', () => {
    const m = suelto(visto.casado!), id = Object.keys(m.datos.vinculos.con).find((x) => accionesCon(m, x).some((a) => a.id === 'hablar' && !a.falta))!, d = actuar(m, id, 'hablar');
    expect(d.datos.diario.length).toBeGreaterThan(m.datos.diario.length);
    expect(d.datos.diario.at(-1)!.personas).toContain(id);
    expect(d.datos.vinculos.con[id]).not.toEqual(m.datos.vinculos.con[id]);
  });
});

describe('familia', () => {
  it('se nace en familias distintas y todas son coherentes', () => {
    for (const familia of ['juntos', 'separados', 'monoparental', 'reconstituida'] as TipoFamilia[]) for (let s = 1; s <= 8; s++) {
      let m = nuevaVida(s, 2026, { familia });
      const padres = yo(m).progenitores, medios = Object.values(m.personas).filter((h) => h.id !== m.protagonistaId && h.progenitores.some((x) => padres.includes(x)) && h.progenitores.filter((x) => padres.includes(x)).length < padres.length);
      expect(padres.length, `${familia} ${s}`).toBe(familia === 'monoparental' ? 1 : 2);
      const juntos = padres.length === 2 && m.datos.parejas.some((p) => p.hasta === null && padres.includes(p.a) && padres.includes(p.b));
      expect(juntos, `${familia} ${s}`).toBe(familia === 'juntos' || familia === 'reconstituida');
      if (familia === 'reconstituida') expect(medios.length).toBeGreaterThan(0);
      for (let i = 0; i < 12 && !yo(m).fallecimiento; i++) m = resolver(envejecer(m));
      if (!yo(m).fallecimiento) expect(yo(m).progenitores.some((x) => persona(m, x).fallecimiento || persona(m, x).ciudadId === yo(m).ciudadId)).toBe(true);
    }
  });

  it('los demás se casan, se separan y tienen hijos por su cuenta', () => {
    expect(visto.ajenos).toBeGreaterThan(20);
  });
});

describe('pareja', () => {
  it('la boda cuesta lo que dice el presupuesto y deja el régimen elegido', () => {
    const m = suelto(visto.conviven!), p = m.datos.parejas.find((x) => x.hasta === null && [x.a, x.b].includes(m.protagonistaId))!, con = p.a === m.protagonistaId ? p.b : p.a;
    p.tipo = 'convivencia';
    m.datos.romance.boda = null; m.datos.romance.separados = null; m.datos.herencias.matrimonio = null;
    m.datos.romance.prometidos = { con: con!, desde: m.anio };
    const plan = { estilo: 'tradicional', lugar: 'finca', tipo: 'civil', invitados: 40, regimen: 'mixto' } satisfies PlanBoda, cuenta = presupuestoBoda(m, plan);
    expect(cuenta.tuyo + cuenta.pareja + cuenta.familia).toBe(cuenta.total);
    expect(presupuestoBoda(m, { ...plan, estilo: 'lujosa', lugar: 'castillo' }).total).toBeGreaterThan(cuenta.total * 1.5);
    // Llenar la boda de gente cuesta dinero: nunca sale a cuenta.
    const aPagar = (invitados: number) => { const c = presupuestoBoda(m, { ...plan, invitados }); return c.tuyo - c.regalos / 2; };
    expect(INVITADOS.at(-1)).toBe(500);
    expect(aPagar(500)).toBeGreaterThan(aPagar(180));
    m.datos.dinero.efectivo = 0;
    expect(motivoNoBoda(m, plan)).toContain('Te faltan');
    expect(() => celebrarBoda(m, plan)).toThrow();
    m.datos.dinero.efectivo = 200_000;
    const d = celebrarBoda(m, plan);
    expect(parejaActual(d, d.protagonistaId)!.tipo).toBe('matrimonio');
    expect(d.datos.herencias.matrimonio!.regimen).toBe('mixto');
    expect(d.datos.dinero.efectivo).toBeLessThan(200_000 + cuenta.regalos * 1.6 - cuenta.tuyo + 1);
    expect(motivoNoBoda(d, plan)).toBeTruthy();
    expect(deTexto(aTexto(d)).mundo).toEqual(d);
  });

  it('se reparten gastos y tareas, y se nota', () => {
    const m = suelto(visto.conviven!); yo(m).nacimiento.anio -= 18; // De joven, el día a día no cansa.
    const pasar = (x: Mundo) => resolver(envejecer(x));
    const d = acordarConvivencia(m, { tareas: 'tuyas' });
    expect(d.datos.romance.acuerdo).toMatchObject({ tareas: 'tuyas', gastos: m.datos.romance.acuerdo.gastos });
    if (!yo(pasar(d)).fallecimiento && conviviente(pasar(d))) expect(pasar(d).datos.energia.motivos).not.toEqual(pasar(acordarConvivencia(m, { tareas: 'suyas' })).datos.energia.motivos);
  });

  it('separarse, romper y volver a hablarse: la expareja sigue ahí', () => {
    const m = suelto(visto.casado!), con = Object.keys(m.datos.vinculos.con).find((id) => esMiPareja(m, id))!;
    const aparte = motor.enviar(m, 'pareja.separa', { con }), libre = resolver(motor.enviar(m, 'pareja.rompe', { con }));
    expect(aparte.personas[con]).toBeDefined();
    expect(parejaActual(libre, libre.protagonistaId)).toBeFalsy();
    expect(libre.datos.parejas.some((p) => [p.a, p.b].includes(con) && p.hasta === libre.anio)).toBe(true);
    const x = suelto(libre), v = vinculoCon(x, con)!;
    v.cercania = 60; delete v.enemistad; delete v.distante;
    const pasos = accionesCon(x, con).map((a) => a.id);
    expect(pasos).toEqual(expect.arrayContaining(['hablar', 'bloquear']));
    const fuera = actuar(x, con, 'bloquear');
    expect(accionesCon(fuera, con).map((a) => a.id)).toEqual(['desbloquear']);
    expect(accionesCon(actuar(fuera, con, 'desbloquear'), con).length).toBeGreaterThan(1);
  });

  it('nada íntimo entre menores ni con la familia', () => {
    const INTIMO = ['intimidad', 'intimidadSin', 'aventura', 'hijo'];
    for (let s = 1; s <= 6; s++) {
      let m = nuevaVida(s, 2026);
      while (edad(m) < 18 && !yo(m).fallecimiento) {
        for (const id of Object.keys(m.datos.vinculos.con)) if (persona(m, id).fallecimiento === undefined || persona(m, id).fallecimiento === null) expect(accionesCon(m, id).some((a) => INTIMO.includes(a.id))).toBe(false);
        m = resolver(envejecer(m));
      }
    }
    for (const m of [visto.casado!, visto.conviven!]) for (const id of Object.keys(m.datos.vinculos.con)) {
      const p = persona(m, id);
      if (!p.fallecimiento && (edadDe(m, p) < 18 || p.progenitores.includes(m.protagonistaId) || yo(m).progenitores.includes(id))) expect(accionesCon(m, id).some((a) => INTIMO.includes(a.id))).toBe(false);
    }
  });
});

describe('hijos', () => {
  it('un embarazo puede interrumpirse por azar, y baja la felicidad de quienes lo esperaban', () => {
    const base = suelto(visto.conHijo!), con = conviviente(base)!, mujer = [yo(base), persona(base, con)].find((p) => p.sexo === 'mujer')!;
    const probar = (plan: 'juntos' | 'lejos') => {
      const cuenta = { perdidos: 0, nacidos: 0 };
      for (let s = 0; s < 60; s++) {
        const m = structuredClone(base), azar = new Azar({ azar: s * 7919 + 1 }), efectos: Record<string, number> = {}, textos: string[] = [];
        m.datos.descendencia.embarazo = { madre: mujer.id, otro: con, desde: m.anio - 1, buscado: true, plan };
        if (plan === 'lejos') for (const p of m.datos.parejas) if (p.hasta === null && [p.a, p.b].includes(con)) p.hasta = m.anio;
        const antes = Object.keys(m.personas).length;
        descendencia.anual!({ mundo: m, azar, nacer: (p: any) => (m.personas.bebe = { ...p, id: 'bebe' }), emitir: (tipo: string, x: any) => { if (tipo === 'persona.efecto' && x.felicidad) efectos[x.personaId] = (efectos[x.personaId] ?? 0) + x.felicidad; if (tipo === 'diario.anotar') textos.push(x.texto); } } as never);
        expect(m.datos.descendencia.embarazo).toBeNull();
        if (!textos.some((t) => t.startsWith('El embarazo se ha interrumpido'))) { cuenta.nacidos++; continue; }
        cuenta.perdidos++;
        expect(Object.keys(m.personas).length).toBe(antes);
        expect(efectos[mujer.id]).toBeLessThan(0);
        const padre = mujer.id === con ? m.protagonistaId : con;
        if (plan === 'juntos') expect(efectos[padre]).toBeLessThan(0); else expect(efectos[padre]).toBeUndefined();
      }
      expect(cuenta.perdidos).toBeGreaterThan(0);
      expect(cuenta.nacidos).toBeGreaterThan(cuenta.perdidos);
    };
    probar('juntos');
    probar('lejos');
    expect(riesgoPerdida(43, 80)).toBeGreaterThan(riesgoPerdida(28, 80));
    expect(riesgoPerdida(28, 20)).toBeGreaterThan(riesgoPerdida(28, 80));
  });

  it('ante un embarazo se puede elegir no tener el bebé; si no eres tú quien lo espera, la última palabra no es tuya', () => {
    const base = suelto(visto.conHijo!), con = conviviente(base)!, fines = { mio: new Set<boolean>(), suyo: new Set<boolean>() };
    for (const de of ['mio', 'suyo'] as const) for (let s = 0; s < 40; s++) {
      const m = structuredClone(base), textos: string[] = [];
      m.datos.descendencia.embarazo = { madre: de === 'mio' ? m.protagonistaId : con, otro: con, desde: m.anio, buscado: false, plan: 'juntos' };
      descendencia.escucha!['decision.respondida']!({ mundo: m, azar: new Azar({ azar: s * 7919 + 3 }), emitir: (tipo: string, x: any) => { if (tipo === 'diario.anotar') textos.push(x.texto); } } as any, { origen: 'descendencia', sucesoId: 'embarazo', opcionId: 'no' });
      const sigue = !!m.datos.descendencia.embarazo;
      fines[de].add(sigue);
      if (sigue) expect(['juntos', 'aparte']).toContain(m.datos.descendencia.embarazo!.plan);
      expect(textos).toHaveLength(1);
    }
    expect([...fines.mio]).toEqual([false]);
    expect(fines.suyo.size).toBe(2);
  });

  it('se puede adoptar en pareja, y el hijo tiene carácter y familia', () => {
    let hecho = 0, rechazos = 0;
    for (let s = 0; s < 12; s++) {
      let m = suelto(visto.casado!);
      m.semilla += s * 977; m.azar += s * 7919;
      m.datos.descendencia.adopcion = null; m.datos.descendencia.embarazo = null; m.datos.descendencia.reintento = 0;
      m.datos.habitos.adicciones = {}; delete m.datos.enfermedades.de[m.protagonistaId]; m.datos.animo[m.protagonistaId]!.valor = 75;
      for (const p of m.datos.parejas) if (p.hasta === null && [p.a, p.b].includes(m.protagonistaId)) p.desde = m.anio - 5;
      if (motivoNoAdoptar(m, 'pequeno')) continue;
      const antes = new Set(hijosDe(m, m.protagonistaId).map((h) => h.id));
      m = solicitarAdopcion(m, 'pequeno');
      for (let i = 0; i < 6 && m.datos.descendencia.adopcion; i++) m = resolver(envejecer(m));
      const nuevo = hijosDe(m, m.protagonistaId).find((h) => !antes.has(h.id) && edadDe(m, h) >= 2);
      if (!nuevo) { rechazos++; continue; }
      hecho++;
      expect(m.datos.caracter[nuevo.id]!.rasgos.length).toBeGreaterThan(0);
      expect(vinculoCon(m, nuevo.id)).toBeTruthy();
      expect(edadDe(m, yo(m)) - edadDe(m, nuevo)).toBeGreaterThanOrEqual(18);
    }
    expect(hecho, `rechazos ${rechazos}`).toBeGreaterThan(0);
  }, 30_000);

  it('al separarse con hijos hay que decidir la custodia', () => {
    const m = suelto(visto.conHijo!), con = Object.keys(m.datos.vinculos.con).find((id) => esMiPareja(m, id))!;
    const hijo = hijosDe(m, m.protagonistaId).find((h) => edadDe(m, h) < 18 && h.progenitores.includes(con));
    const roto = motor.enviar(m, 'pareja.rompe', { con });
    const preguntas = [roto.datos.sucesos.pendiente, ...roto.datos.sucesos.cola].map((q) => q?.sucesoId ?? '');
    expect(preguntas.some((q) => q.startsWith('custodia:'))).toBe(true);
    const despues = resolver(roto);
    expect(['compartida', 'tu', 'otro']).toContain(despues.datos.descendencia.custodia[hijo!.id]);
  });
});
