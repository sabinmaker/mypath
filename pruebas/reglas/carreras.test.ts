import { describe, expect, it } from 'vitest';
import { OFICIOS, oficioPorId, SECTORES } from '../../src/datos/oficios';
import { PARTIDOS_REALES } from './partidos-reales';
import { paisPorId, PAISES } from '../../src/datos/paises';
import { laboralDe } from '../../src/datos/lugares/laboral';
import { NOMBRES_PARTIDO } from '../../src/datos/politica';
import { edadDe, protagonista } from '../../src/motor/consultas';
import type { Mundo } from '../../src/motor/tipos';
import * as juego from '../../src/sistemas';
import { motivoNoAccion, probabilidadExterna } from '../../src/sistemas/carrera';
import { cuentasAutonomo, motivoNoEmpezar, PROFESIONES, tuProfesion } from '../../src/sistemas/autonomo';
import { ambienteDe, experienciaPedida, satisfaccionDe, vacacionesDe } from '../../src/sistemas/condiciones';
import { motivoNoAlistarse, probabilidadRango, servicioDe } from '../../src/sistemas/ejercito';
import { cumpleRequisitos, sueldoDe } from '../../src/sistemas/ocupaciones';
import { motivoNoPresentarse, probabilidadGanar, tuCargo } from '../../src/sistemas/politica';
import { edadJubilacion, motivoNoActiva, motivoNoSolicitar, posiblesOficios, probabilidadLlamada, rendimientoPrevisto } from '../../src/sistemas/trabajo';
import { conPapel } from '../../src/sistemas/vinculos';
import { Azar } from '../../src/motor/azar';

const resolver = (m: Mundo) => { while (m.datos.sucesos.pendiente) m = juego.decidir(m, m.datos.sucesos.pendiente.opciones.find((o) => !o.no)!.id); return m; };
const con = (m: Mundo, cambio: (m: Mundo) => void) => { const x = structuredClone(m); cambio(x); return x; };
const lleno = (m: Mundo) => con(m, (x) => { x.datos.energia = { valor: 100, motivos: [], veces: {} }; x.datos.sucesos.pendiente = null; x.datos.sucesos.cola = []; });
const guardados = new Map<string, Mundo>();
/** Alguien sano de una edad, sin trabajo ni estudios. */
function alguien(edad: number, ciudadId?: string): Mundo {
  const clave = `${edad}${ciudadId}`;
  for (let s = 5; !guardados.has(clave); s += 101) {
    let m = juego.nuevaVida(s, 2026, ciudadId ? { ciudadId } : {});
    while (m.anio < 2026 + edad && !protagonista(m).fallecimiento) m = juego.envejecer(resolver(m));
    if (protagonista(m).fallecimiento || m.datos.justicia.condena || (ciudadId && protagonista(m).ciudadId !== ciudadId)) continue;
    guardados.set(clave, con(lleno(m), (x) => {
      Object.assign(x.datos.trabajo, { empleo: null, jubilacion: null, paro: null });
      x.datos.estudios.curso = null;
      x.datos.dinero.efectivo = 60_000;
      x.datos.enfermedades.de[x.protagonistaId] = { activas: [], pasadas: [], secuelas: [] };
      x.datos.enfermedades.baja = 0;
      x.datos.salud[x.protagonistaId]!.valor = 88;
    }));
  }
  return structuredClone(guardados.get(clave)!);
}
const contratado = (m: Mundo, oficio: string, puesto = 0) => lleno(juego.motor.enviar(m, 'trabajo.entra', { entrada: { oficio, puesto, empresa: 'Prueba', jornada: 'completa' }, fijo: true, rendimiento: 65 }));
const estudiar = (m: Mundo, ...ids: string[]) => con(m, (x) => { for (const id of ids) x.datos.estudios.logros.push({ id, anio: x.anio - 5, nota: 8 } as never); });

describe('catálogo y acceso', () => {
  it('hay mucho donde elegir, en todos los sectores, sin partidos de verdad', () => {
    expect(OFICIOS.length).toBeGreaterThan(160);
    for (const s of Object.keys(SECTORES)) expect(OFICIOS.some((o) => o.sector === s), s).toBe(true);
    for (const o of OFICIOS) for (const p of o.puestos) expect(p.sueldo, o.id).toBeGreaterThan(0);
    for (const n of NOMBRES_PARTIDO.flat()) expect(PARTIDOS_REALES).not.toContain(String(n).toLowerCase());
  });

  it('los sueldos, las vacaciones y los años que se piden cambian con el país', () => {
    const o = oficioPorId('enfermero'), de = (id: string) => { const p = paisPorId(id); return sueldoDe(new Azar({ azar: 1 }), o, 0, p, p.ciudades[0]!); };
    expect(de('ch')).toBeGreaterThan(de('es') * 1.3);
    expect(de('in')).toBeLessThan(de('es') * 0.6);
    expect(new Set(PAISES.map((p) => laboralDe(p).vacaciones)).size).toBeGreaterThan(5);
    expect(new Set(PAISES.map((p) => laboralDe(p).minimo)).size).toBeGreaterThan(2);
    const conAnios = OFICIOS.filter((x) => experienciaPedida(paisPorId('es'), x, 2) > 0);
    expect(conAnios.length).toBeGreaterThan(100);
  });

  it('lo que has estudiado abre puertas', () => {
    const sin = alguien(30, 'madrid'), medico = OFICIOS.find((o) => o.titulos?.includes('medicina'))!;
    expect(cumpleRequisitos(medico, 'bach', [])).toBe(false);
    expect(cumpleRequisitos(medico, 'master', ['medicina'])).toBe(true);
    expect(posiblesOficios(estudiar(sin, 'medicina')).length).toBeGreaterThanOrEqual(posiblesOficios(sin).length);
  });

  it('primero te presentas, luego te llaman, y la experiencia ayuda', () => {
    let m = alguien(30, 'madrid');
    m = juego.motor.enviar(m, 'trabajo.oportunidad', {});
    const o = m.datos.trabajo.ofertas.at(-1)!;
    delete o.llaman;
    expect(() => juego.entrevistarse(m, o.id)).toThrow();
    expect(motivoNoSolicitar(m, o)).toBeNull();
    const veterano = con(m, (x) => void (x.datos.trabajo.experiencia[o.oficio] = 12));
    expect(probabilidadLlamada(veterano, o)).toBeGreaterThan(probabilidadLlamada(con(m, (x) => void (x.datos.trabajo.experiencia = {})), o) - 0.001);
    const d = juego.solicitar(m, o.id);
    expect(d.datos.trabajo.solicitudes).toBe(m.datos.trabajo.solicitudes + 1);
  });
});

describe('en el trabajo', () => {
  it('el rendimiento depende de cómo estás, y decide si te va bien', () => {
    const m = contratado(alguien(35, 'madrid'), 'dependiente'), yo = m.protagonistaId, base = rendimientoPrevisto(m);
    expect(m.datos.trabajo.empleo).toMatchObject({ oficio: 'dependiente' });
    expect(rendimientoPrevisto(con(m, (x) => void (x.datos.estres[yo] = 98)))).toBeLessThan(base);
    expect(rendimientoPrevisto(con(m, (x) => void (x.datos.salud[yo]!.valor = 12)))).toBeLessThan(base);
    expect(rendimientoPrevisto(con(m, (x) => void (x.datos.caracter[yo]!.atributos.disciplina = 95)))).toBeGreaterThan(rendimientoPrevisto(con(m, (x) => void (x.datos.caracter[yo]!.atributos.disciplina = 10))));
    expect(probabilidadExterna(con(m, (x) => { x.datos.carrera.prestigio = 80; x.datos.trabajo.empleo!.desde = x.anio - 5; }))).toBeGreaterThan(probabilidadExterna(con(m, (x) => { x.datos.carrera.prestigio = 0; x.datos.trabajo.empleo!.desde = x.anio - 5; })));
    expect(vacacionesDe(m, m.datos.trabajo.empleo!)).toBeGreaterThanOrEqual(laboralDe(paisPorId('es')).vacaciones);
    for (const n of [satisfaccionDe(m), ambienteDe(m)]) { expect(n).toBeGreaterThanOrEqual(0); expect(n).toBeLessThanOrEqual(100); }
  });

  it('quien rinde asciende y quien no rinde acaba en la calle, con prestación', () => {
    const cuenta = (rinde: number) => {
      let subidas = 0, calle = 0, paro = 0;
      for (let s = 0; s < 40; s++) {
        let m = con(contratado(alguien(30, 'madrid'), 'dependiente'), (x) => { x.semilla = s; x.azar = s * 7919 + 1; x.datos.trabajo.empleo!.desde = x.datos.trabajo.empleo!.puestoDesde = x.anio - 4; x.datos.trabajo.experiencia.dependiente = 8; x.datos.trabajo.cotizadosParo = 4; Object.assign(x.datos.caracter[x.protagonistaId]!.atributos, { carisma: rinde, disciplina: rinde, inteligencia: rinde }); });
        for (let i = 0; i < 5 && m.datos.trabajo.empleo && !protagonista(m).fallecimiento; i++) { m = con(m, (x) => { x.datos.trabajo.empleo!.rendimiento = rinde; }); m = resolver(juego.envejecer(m)); if (!m.datos.trabajo.empleo) { calle++; if (m.datos.trabajo.paro) paro++; } }
        subidas += Math.max(0, m.datos.trabajo.empleo?.puesto ?? 0);
      }
      return { subidas, calle, paro };
    };
    const buenos = cuenta(96), malos = cuenta(4);
    expect(buenos.subidas).toBeGreaterThan(malos.subidas);
    expect(malos.calle).toBeGreaterThan(buenos.calle);
    expect(malos.paro).toBeGreaterThan(0);
  });

  it('hay jefe y compañeros, y cosas que hacer con ellos', () => {
    let m = contratado(alguien(35, 'madrid'), 'dependiente');
    expect(conPapel(m, 'jefe', 'trabajo').length).toBeGreaterThan(1);
    expect(motivoNoAccion(m, 'idea')).toBeNull();
    const antes = m.datos.energia.valor;
    m = juego.enElTrabajo(m, 'idea');
    expect(m.datos.energia.valor).toBeLessThan(antes);
  });
});

describe('otros caminos', () => {
  it('por tu cuenta: los clientes, los precios y los gastos deciden lo que ganas', () => {
    let m = con(alguien(35, 'madrid'), (x) => { for (const h of Object.keys(x.datos.caracter[x.protagonistaId]!.habilidades)) (x.datos.caracter[x.protagonistaId]!.habilidades as Record<string, number>)[h] = 80; });
    m = estudiar(m, PROFESIONES.find((x) => x.titulos)!.titulos![0]!);
    const p = PROFESIONES.find((x) => !motivoNoEmpezar(m, x))!;
    m = juego.empezarPorTuCuenta(m, p.id, 'completa');
    const a = tuProfesion(m)!, lleno_ = cuentasAutonomo(m, a, 90), vacio = cuentasAutonomo(m, a, 5);
    expect(lleno_.neto).toBeGreaterThan(vacio.neto);
    expect(lleno_.ingresos - lleno_.gastos).toBeCloseTo(lleno_.neto, 0);
    expect(tuProfesion(juego.cerrarTuCuenta(m))).toBeNull();
  });

  it('en el ejército se entra, se elige especialidad y se sube de rango', () => {
    let m = con(alguien(21, 'madrid'), (x) => { x.datos.caracter[x.protagonistaId]!.atributos.fisico = 90; });
    expect(motivoNoAlistarse(m, 'tropa')).toBeNull();
    for (let i = 0; i < 20 && !servicioDe(m); i++) m = con(juego.alistarse(con(m, (x) => void (x.datos.ejercito.intento = null)), 'tierra', 'tropa'), (x) => { x.datos.energia = { valor: 100, motivos: [], veces: {} }; });
    expect(servicioDe(m)).toMatchObject({ cuerpo: 'tierra', fase: 'instruccion' });
    // Hay quien deja el ejército antes de ascender: se prueba con varias suertes.
    const alta = m;
    let tope = 0;
    for (let k = 0; k < 12 && !tope; k++) for (let i = (m = { ...alta, azar: alta.azar + k * 7919 }, 0); i < 16 && servicioDe(m); i++) { m = resolver(juego.envejecer(resolver(m))); if (servicioDe(m)) { m.datos.trabajo.empleo!.rendimiento = 90; tope = Math.max(tope, m.datos.trabajo.empleo!.puesto); } }
    expect(m.datos.ejercito.actual?.especialidad ?? m.datos.ejercito.antes.length).toBeTruthy();
    expect(tope).toBeGreaterThan(0);
    if (servicioDe(m)) expect(probabilidadRango(m)).toBeGreaterThan(0);
  });

  it('en política hay partidos inventados, elecciones y cargos', () => {
    let m = alguien(35, 'madrid');
    const { lista, escanos } = m.datos.partidos;
    expect(lista.length).toBeGreaterThan(2);
    expect(lista.reduce((n, p) => n + p.escanos, 0)).toBe(escanos);
    for (const p of lista) { expect(p.programa).toHaveLength(3); expect(p.lider.nombre).toBeTruthy(); expect(p.miembros).toBeGreaterThan(0); }
    m = con(juego.afiliarse(m, lista[0]!.id), (x) => { x.datos.politica.peso = 80; x.datos.politica.apoyo = 85; });
    expect(probabilidadGanar(m, 0)).toBeGreaterThan(probabilidadGanar(con(m, (x) => void (x.datos.politica.apoyo = 5)), 0));
    let gano = false;
    for (let i = 0; i < 12 && !gano; i++) { m = con(lleno(m), (x) => { x.datos.politica.peso = 80; x.datos.politica.apoyo = 85; }); if (!motivoNoPresentarse(m, 0)) m = juego.presentarse(m, 0); m = resolver(juego.envejecer(resolver(m))); gano = tuCargo(m) !== null; }
    expect(gano).toBe(true);
    expect(tuCargo(juego.dimitirCargo(lleno(m)))).toBeNull();
  });

  it('la jubilación cambia con el país y se puede compaginar con unas horas', () => {
    // Sin las leyes que haya podido cambiar cada partida.
    const deSerie = (ciudad: string) => edadJubilacion(con(alguien(30, ciudad), (x) => void (x.datos.noticias.leyes = {})));
    expect(deSerie('madrid')).not.toBe(deSerie('fr-paris'));
    let m = con(contratado(alguien(66, 'madrid'), 'dependiente'), (x) => { x.datos.trabajo.cotizados = 40; x.datos.trabajo.bases = Array(25).fill(24_000); });
    expect(motivoNoActiva(m)).toBeNull();
    m = juego.gestionarTrabajo(m, 'jubilarseActiva');
    expect(m.datos.trabajo.jubilacion).not.toBeNull();
    expect(m.datos.trabajo.empleo?.jornada).toBe('parcial');
    expect(edadDe(m, protagonista(m))).toBe(66);
  });
});

it('los demás también tienen su carrera, y alguna acaba en el ejército o en la política', () => {
  const m = alguien(45), que = new Set<string>(), oficios = new Set<string>();
  for (const [id, o] of Object.entries(m.datos.ocupaciones.de)) if (m.personas[id] && o.empleo?.oficio) { oficios.add(o.empleo.oficio); que.add(String(o.empleo.puesto)); }
  expect(oficios.size).toBeGreaterThan(8);
  expect(que.size).toBeGreaterThan(2);
});
