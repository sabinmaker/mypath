import { describe, expect, it } from 'vitest';
import { ACCIONES_POR_PERSONA, COSTE, ENERGIA } from '../../src/datos/energia';
import { categoriaDe, SUCESOS } from '../../src/datos/sucesos';
import { edadDe, protagonista } from '../../src/motor/consultas';
import type { Mundo } from '../../src/motor/tipos';
import { aTexto, deTexto } from '../../src/guardado/formato';
import { actuar, decidir, descansar, entrevistarse, envejecer, hacerPlan, motor, nuevaVida, practicar, viajar } from '../../src/sistemas';
import { DESCANSOS } from '../../src/datos/descanso';
import { devuelve, motivoNoDescansar } from '../../src/sistemas/descanso';
import { energiaDe, motivoNoHacer, recuperacion } from '../../src/sistemas/energia';
import { motivoNoAficion, motivoNoPlan } from '../../src/sistemas/ocio';
import { presupuestoViaje } from '../../src/sistemas/viajes';
import { efectoMundo, noticiasVacias } from '../../src/sistemas/noticias';
import { probabilidadEntrevista } from '../../src/sistemas/trabajo';
import { suerteDe } from '../../src/sistemas/suerte';
import { resolver, vivir } from '../ayudas';

const ESCAPADA = { paisId: 'es', con: 'solo' as const, transporte: 'avion' as const, alojamiento: 'economico' };
const edad = (m: Mundo) => edadDe(m, protagonista(m));
/** Una vida de esa edad, sin nada pendiente y con dinero. */
function de(anios: number, semilla = 5): Mundo {
  let m = nuevaVida(semilla, 2026);
  while (edad(m) < anios) {
    m = resolver(m);
    // Alguna vida acaba pronto: entonces sirve la siguiente.
    if (protagonista(m).fallecimiento) return de(anios, semilla + 1);
    m = envejecer(m);
  }
  if (protagonista(m).fallecimiento) return de(anios, semilla + 1);
  m = resolver(m);
  m.datos.dinero.efectivo = 30_000;
  m.datos.energia.valor = 100;
  m.datos.sucesos.futuro = []; // Ni consecuencias de antes por llegar.
  return m;
}
/** Plantea a mano una decisión concreta. */
function ante(m: Mundo, id: string, personaId?: string): Mundo {
  const s = SUCESOS.find((x) => x.id === id)!;
  m.datos.sucesos.pendiente = { sucesoId: id, texto: s.texto, opciones: s.opciones!.map((o) => ({ id: o.id, texto: o.texto })), ...(personaId && { personaId }) };
  return m;
}

describe('energía', () => {
  it('se nace con cero años, y al avanzar cambian la edad propia y la de los demás', () => {
    const m = nuevaVida(5, 2026), madre = protagonista(m).progenitores[0]!, despues = envejecer(m);
    expect(edad(m)).toBe(0);
    expect(edad(despues)).toBe(1);
    expect(edadDe(despues, despues.personas[madre]!)).toBe(edadDe(m, m.personas[madre]!) + 1);
  });

  it('se gasta al hacer cosas y se recupera al cambiar de año', () => {
    let m = practicar(de(25), 'natacion');
    m = resolver(m);
    expect(energiaDe(m)).toBeLessThanOrEqual(100 - COSTE.aficion.natacion! + 5);
    m.datos.energia.valor = 12;
    const nuevo = envejecer(m);
    expect(energiaDe(nuevo)).toBeGreaterThan(12);
    expect(nuevo.datos.energia.veces).toEqual({});
  });

  it('depende de la edad, el descanso, el trabajo y la salud', () => {
    const m = de(30);
    m.datos.enfermedades.baja = 0.4;
    m.datos.habitos.grado.sueno = 1;
    const base = recuperacion(m).valor;
    const con = (cambia: (x: Mundo) => void) => { const x = structuredClone(m); cambia(x); return recuperacion(x).valor; };
    expect(con((x) => { x.datos.habitos.grado.sueno = 0; })).toBeLessThan(base);
    expect(con((x) => { x.datos.enfermedades.baja = 1; })).toBeLessThan(base - 15);
    expect(con((x) => { x.datos.energia.valor = 2; })).toBe(base + ENERGIA.arrastre);
    expect(con((x) => { protagonista(x).nacimiento.anio -= 50; })).toBeLessThan(base);
  });

  it('joven y sano empieza al 100 aunque estudie, trabaje o tenga hijos; con los años, algo menos', () => {
    const con = (edad: number, cambia: (x: Mundo) => void = () => {}) => {
      const x = de(30); protagonista(x).nacimiento.anio += 30 - edad;
      x.datos.enfermedades = { ...x.datos.enfermedades, baja: 0, de: {} }; x.datos.atencion.lesiones = []; x.datos.habitos.grado.sueno = 1; x.datos.habitos.adicciones = {}; x.datos.estres[x.protagonistaId] = 20; x.datos.energia.valor = 50; x.datos.bienestar.cansancio = 0;
      cambia(x); return recuperacion(x).valor;
    };
    for (const edad of [14, 20, 25, 30]) expect(con(edad)).toBe(100);
    expect(con(45)).toBeLessThan(con(30)); expect(con(70)).toBeLessThan(con(45));
    const cuidado = (x: Mundo) => { x.datos.habitos.grado.sueno = 2; x.datos.habitos.grado.ejercicio = 2; };
    expect(con(60, cuidado)).toBeGreaterThan(con(60));
    // Se puede jugar a cualquier edad, y una enfermedad grave se nota también de joven.
    for (const edad of [50, 70, 90, 100]) expect(con(edad, (x) => { x.datos.habitos.grado.sueno = 0; x.datos.estres[x.protagonistaId] = 100; })).toBeGreaterThanOrEqual(60);
    expect(con(25, (x) => { x.datos.enfermedades.baja = 0.9; })).toBeLessThan(75);
    expect(con(90, (x) => { x.datos.enfermedades.baja = 1; })).toBeGreaterThanOrEqual(35);
  });

  it('descansar devuelve energía una vez al año', () => {
    const m = de(30);
    m.datos.energia.valor = 40;
    const d = resolver(descansar(m));
    expect(energiaDe(d)).toBeGreaterThanOrEqual(40 + 15);
    expect(() => descansar(d)).toThrow('Ya lo has hecho');
  });

  it('cada forma de descansar devuelve energía, y encadenarlas rinde cada vez menos', () => {
    let m = de(30);
    m.datos.dinero.efectivo = 50_000;
    for (const f of DESCANSOS) {
      if (motivoNoDescansar({ ...m, datos: { ...m.datos, energia: { ...m.datos.energia, valor: 30 } } }, f.id)) continue;
      m = structuredClone(m); m.datos.energia.valor = 30;
      const promete = devuelve(m, f.id), d = motor.enviar(m, 'energia.descansar', { id: f.id });
      // A veces, además, pasa algo mientras se descansa (una siesta de las largas) y la energía varía un poco más.
      const algoMas = d.datos.diario.length - m.datos.diario.length > 1;
      if (algoMas) expect(d.datos.energia.valor, f.id).toBeGreaterThanOrEqual(30 + promete - 10); else expect(d.datos.energia.valor, f.id).toBeCloseTo(30 + promete, 5);
      expect(devuelve(d, f.id)).toBeLessThanOrEqual(promete);
      m = resolver(d);
    }
    expect(devuelve(m, 'dias')).toBeLessThan(9);
    // Lo que necesita a alguien, una mascota o un empleo no se ofrece sin ello.
    const solo = structuredClone(m); solo.datos.vinculos.con = {}; solo.datos.mascotas.tuyas = []; solo.datos.trabajo.empleo = null;
    expect(motivoNoDescansar(solo, 'querido')).toBeTruthy(); expect(motivoNoDescansar(solo, 'mascota')).toBeTruthy(); expect(motivoNoDescansar(solo, 'libres')).toBeTruthy();
  });

  it('se hacen varias cosas en un año, pero no más de lo que permiten la energía, el dinero, la edad y el cuerpo', () => {
    let m = de(30);
    for (const plan of ['cine', 'cine', 'museo']) m = resolver(hacerPlan(m, plan, null));
    m = resolver(viajar(m, ESCAPADA));
    expect(m.datos.energia.veces).toMatchObject({ 'plan:cine': 2, 'plan:museo': 1, 'viaje:es': 1 });
    expect(motivoNoPlan({ ...m, datos: { ...m.datos, dinero: { ...m.datos.dinero, efectivo: 0 } } }, 'cine')).toContain('Necesitas');
    expect(motivoNoPlan({ ...de(8), datos: { ...de(8).datos, cuna: { origen: null, holgura: 'holgada', recuerdos: [] } } }, 'fiesta')).toContain('16 años');
    m.datos.enfermedades.baja = 0.8;
    expect(motivoNoAficion(m, 'futbol')).toContain('salud');
    expect(motivoNoAficion(m, 'lectura')).toBeNull();
    m.datos.energia.valor = 3;
    expect(motivoNoAficion(m, 'lectura')).toContain('Te falta energía');
    expect(ACCIONES_POR_PERSONA).toBeGreaterThan(1);
  });

  it('una actividad futura solo tiene que decir lo que pide', () => {
    const m = de(30);
    const mitin = { clave: 'politica:mitin', energia: 30, coste: 200, edad: [18, 90] as [number, number], porAnio: 2 };
    expect(motivoNoHacer(m, mitin)).toBeNull();
    m.datos.energia.valor = 20;
    expect(motivoNoHacer(m, mitin)).toContain('energía');
  });
});

describe('acontecimientos', () => {
  it('ocurren al envejecer y durante las actividades, y los raros son raros', () => {
    const cuenta = { cotidiano: 0, importante: 0, extraordinario: 0, haciendo: 0 };
    let anios = 0;
    for (let s = 0; s < 12; s++) vivir(300 + s, (m) => {
      anios++;
      for (const [id, anio] of Object.entries(m.datos.sucesos.vistos)) {
        const f = SUCESOS.find((x) => x.id === id)!;
        // Lo de las actividades pasa después de cumplir años: se ve al terminar ese año.
        if (f.momentos ? anio === m.anio - 1 : anio === m.anio) cuenta[f.momentos ? 'haciendo' : categoriaDe(f)]++;
      }
    });
    expect(cuenta.cotidiano / anios).toBeGreaterThan(0.45);
    // Según el lote sale entre 0,16 y 0,21, igual que en la 0.53.0.
    expect(cuenta.importante / anios).toBeGreaterThan(0.15);
    expect(cuenta.haciendo / anios).toBeGreaterThan(0.1);
    expect(cuenta.haciendo / anios).toBeLessThan(0.8);
    expect(cuenta.extraordinario / anios).toBeLessThan(0.05);
  }, 400_000);

  it('un imprevisto importante detiene lo que haces hasta que decides', () => {
    let m = de(30), i = 0;
    while (!m.datos.sucesos.pendiente && i++ < 80) { m = de(30, 5); m.azar += i * 7919; m = viajar(m, ESCAPADA); }
    expect(m.datos.sucesos.pendiente?.momento).toBe('viaje');
    expect(motivoNoPlan(m, 'cine')).toContain('decisión pendiente');
    // La última opción es siempre la prudente: la primera puede traer a la policía.
    const d = decidir(m, m.datos.sucesos.pendiente!.opciones.findLast((o) => !o.no)!.id);
    expect(d.datos.sucesos.pendiente).toBeNull();
    expect(d.datos.diario.at(-1)!.decision).toBeTruthy();
  });

  it('las decisiones tienen consecuencias, se registran y pueden volver años después', () => {
    const m = de(30);
    // Ayudar a un estudiante cuesta dinero cuatro años y, al final, llega su graduación.
    let d = decidir(ante(m, 'solidario-chico'), 'a');
    expect(d.datos.sucesos.registro.at(-1)).toEqual({ suceso: 'solidario-chico', opcion: 'a', anio: d.anio });
    expect(d.datos.sucesos.huellas).toContain('ahijado');
    expect(d.datos.reputacion.valor).toBeGreaterThan(m.datos.reputacion.valor);
    expect(d.datos.sucesos.futuro).toHaveLength(1);
    let pagos = 0;
    for (let i = 0; i < 8; i++) {
      d = envejecer(resolver(d));
      if (d.datos.dinero.movimientos.concat(d.datos.dinero.cuentas?.lineas ?? []).some((l) => l.concepto === 'Ayuda a un estudiante')) pagos++;
    }
    expect(pagos).toBeGreaterThanOrEqual(3);
    expect(d.datos.sucesos.huellas).not.toContain('ahijado');
    expect(d.datos.diario.some((e) => e.texto.startsWith('Aquel chico al que ayudaste'))).toBe(true);
  });

  it('lo que dejas pasar en el trabajo acaba saliendo solo si sigues trabajando', () => {
    const d = decidir(ante(de(30), 'trabajo-problema'), 'c');
    expect(d.datos.sucesos.futuro[0]).toMatchObject({ suceso: 'trabajo-descubierto' });
  });
});

describe('suerte y mundo', () => {
  it('la suerte influye sin mandar', () => {
    const m = de(30, 8);
    const exito = (racha: number) => {
      let n = 0;
      for (let i = 0; i < 300; i++) {
        const x = structuredClone(m);
        x.azar += i * 7919;
        x.datos.suerte = { vida: 0, racha };
        const d = decidir(ante(x, 'arte-encargo'), 'a');
        if (d.datos.animo[d.protagonistaId]!.valor - x.datos.animo[x.protagonistaId]!.valor > 4) n++;
      }
      return n / 300;
    };
    const buena = exito(1), mala = exito(-1);
    expect(buena).toBeGreaterThan(mala);
    expect(buena).toBeLessThan(0.98);
    expect(mala).toBeGreaterThan(0.4);
    expect(Math.abs(suerteDe(m))).toBeLessThanOrEqual(1);
  });

  it('las noticias cambian cosas de verdad y se pasan', () => {
    const m = de(30);
    m.datos.noticias.activas = [];
    const antes = presupuestoViaje(m, { ...ESCAPADA, paisId: 'fr' }).total;
    m.datos.noticias.activas = [{ id: 'combustible', desde: m.anio }];
    expect(presupuestoViaje(m, { ...ESCAPADA, paisId: 'fr' }).total).toBeGreaterThan(antes);
    const oferta = m.datos.trabajo.ofertas[0]!, p = probabilidadEntrevista(m, oferta);
    m.datos.noticias.activas.push({ id: 'contrataciones', desde: m.anio });
    expect(probabilidadEntrevista(m, oferta)).toBeGreaterThan(p);
    let d = m;
    for (let i = 0; i < 3; i++) d = envejecer(resolver(d));
    expect(d.datos.noticias.activas.some((x) => x.desde === m.anio)).toBe(false);
    expect(efectoMundo({ ...d, datos: { ...d.datos, noticias: noticiasVacias() } }, 'viajes')).toBe(0);
  });
});

describe('resumen y guardado', () => {
  it('el resumen anual compara de verdad con el año anterior', () => {
    let m = envejecer(de(30));
    m = resolver(m);
    const antes = m.datos.resumen.foto;
    m = envejecer(m);
    const { ultimo, foto } = m.datos.resumen;
    expect(ultimo!.anio).toBe(m.anio - 1);
    expect(ultimo!.antes.salud).toBe(antes.salud);
    expect(ultimo!.ahora.patrimonio).toBe(foto.patrimonio);
    const { lineas } = m.datos.dinero.cuentas!;
    expect(ultimo!.ingresos - ultimo!.gastos).toBe(lineas.reduce((n, l) => n + l.importe, 0));
    for (const p of ultimo!.personas) expect(p.cambio).toBe(foto.cercania[p.id]! - antes.cercania[p.id]!);
  });

  it('guardar y cargar conserva la energía, lo hecho, la decisión pendiente y las consecuencias aplazadas', () => {
    let m = decidir(ante(de(30), 'solidario-chico'), 'a');
    m = resolver(practicar(m, 'lectura'));
    const madre = protagonista(m).progenitores.find((id) => !m.personas[id]!.fallecimiento);
    if (madre) m = actuar(m, madre, 'hablar');
    m = ante(m, 'monte-perdido');
    const vuelta = deTexto(aTexto(m)).mundo;
    expect(vuelta).toEqual(m);
    expect(decidir(vuelta, 'c')).toEqual(decidir(m, 'c'));
  });

  it('una oportunidad añade una oferta que se puede aceptar', () => {
    const m = de(30);
    m.datos.trabajo.ofertas = [];
    const d = motor.enviar(m, 'trabajo.oportunidad', {});
    expect(d.datos.trabajo.ofertas).toHaveLength(1);
    const { id } = d.datos.trabajo.ofertas[0]!;
    expect(() => entrevistarse(d, id)).toThrow('candidatura');
    d.datos.trabajo.ofertas[0]!.llaman = true;
    expect(() => entrevistarse(d, id)).not.toThrow();
  });
});
