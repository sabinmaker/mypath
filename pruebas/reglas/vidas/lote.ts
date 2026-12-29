import { beforeAll, expect, it } from 'vitest';
import { chocan } from '../../../src/datos/caracter';
import { edadDe, protagonista } from '../../../src/motor/consultas';
import type { Mundo } from '../../../src/motor/tipos';
import { ENFERMEDADES } from '../../../src/datos/enfermedades';
import { expediente } from '../../../src/sistemas/enfermedades';
import { oficioPorId } from '../../../src/datos/oficios';
import { sueldoMinimo } from '../../../src/sistemas/trabajo';
import { RANGO } from '../../../src/datos/titulos';
import { conviviente, patrimonioNeto } from '../../../src/sistemas/dinero';
import { valorCasa } from '../../../src/sistemas/viviendas';
import { tusTitulos } from '../../../src/sistemas/estudios';
import { cumpleRequisitos } from '../../../src/sistemas/ocupaciones';
import { jubilacionDe, paisDe } from '../../../src/sistemas/lugar';
import { esProfesional } from '../../../src/sistemas/atleta';
import { parteEmpresa } from '../../../src/sistemas/empresas';
import { clubPorId, hayClub } from '../../../src/sistemas/deportes';
import { parejaLejos } from '../../../src/sistemas/residencia';
import { grado } from '../../../src/sistemas/parentesco';
import { vivir } from '../../ayudas';

const media = (n: number[]) => n.reduce((a, b) => a + b, 0) / n.length;
const edad = (m: Mundo) => edadDe(m, protagonista(m));

/** Causas que exigen haber tenido la enfermedad. El tráfico también puede ser un accidente sin más. */
const CON_ENFERMEDAD = new Map(ENFERMEDADES.filter((e) => e.causa && e.id !== 'trafico').map((e) => [e.causa!, ENFERMEDADES.filter((x) => x.causa === e.causa).map((x) => x.id)]));

/** Ocho lotes a la vez: 200 vidas a diario y mil al cerrar una fase. */
export function comprobarLote(desde: number) {
  const medidas = { causas: [] as string[], sueldos: [] as number[], conEstudios: [] as number[], sinEstudios: [] as number[], superiores: 0, adultos: 0, paro: 0, activos: 0, ahorro: [] as number[], conCasa: 0, enEdad: 0, independencia: [] as number[], otros: { superiores: 0, total: 0, paro: 0, activos: 0 } };
  const fuera = new Set<number>();
  let antes: Mundo | null = null;

  /** Reglas que deben cumplirse todos los años, y datos para las medias. */
  const revisar = (m: Mundo, semilla: number) => {
    const { trabajo: { empleo, jubilacion, ofertas }, estudios: { curso }, dinero, ocupaciones } = m.datos;
    const yo = protagonista(m), e = edad(m);
    const falla = (texto: string) => { throw new Error(`Vida ${semilla}, ${e} años: ${texto}`); };
    for (const p of Object.values(m.personas)) {
      if (p.fallecimiento?.anio !== m.anio) continue;
      medidas.causas.push(p.fallecimiento.causa);
      const exige = CON_ENFERMEDAD.get(p.fallecimiento.causa);
      if (exige && !expediente(m, p.id).activas.some((d) => exige.includes(d.id))) falla(`${p.nombre} muere de ${p.fallecimiento.causa} sin tenerlo`);
    }
    if (m.datos.mascotas.tuyas.some((x) => x.edad > 90)) falla('mascota inmortal');
    if (yo.fallecimiento) return void (antes = null);
    const { energia, reputacion, suerte, noticias, sucesos } = m.datos;
    if (!(energia.valor >= 0 && energia.valor <= 100 && reputacion.valor >= 0 && reputacion.valor <= 100 && Math.abs(suerte.vida + suerte.racha) <= 2)) falla('energía, reputación o suerte fuera de su sitio');
    const { redes, popularidad } = m.datos;
    if (Object.values(popularidad.de).some((x) => !(x > 0 && x <= 100))) falla('popularidad fuera de su sitio');
    if (redes.cuentas.some((c) => !Number.isInteger(c.seguidores) || c.seguidores < 0 || c.historial.length > 20 || (e < 18 && c.total.ingresos > 0)) || new Set(redes.cuentas.map((c) => c.red)).size !== redes.cuentas.length) falla('cuenta de redes imposible');
    if (Object.keys(redes.creadores).some((id) => !m.personas[id])) falla('creador sin persona');
    if (noticias.activas.length > 14 || noticias.historial.filter((x) => x.anio === m.anio && !x.tuya).length > 11 || noticias.historial.some((x) => /[{}|]|undefined|NaN/.test(x.titulo + x.texto)) || sucesos.futuro.some((f) => f.anio < m.anio - 12)) falla('se acumulan noticias o consecuencias sin resolver');
    const { nivel, titulos } = tusTitulos(m);
    if (empleo) {
      if (e < 16 || (jubilacion && (jubilacion.incapacidad || (empleo.jornada === 'completa' && empleo.oficio !== 'politico') || (e > 75 && empleo.oficio !== 'politico')))) falla('trabaja sin poder');
      if (!oficioPorId(empleo.oficio).aparte && !cumpleRequisitos(oficioPorId(empleo.oficio), nivel, titulos, paisDe(m))) falla(`no cumple los requisitos de ${empleo.oficio}`);
      if (yo.paisId === 'es' && !oficioPorId(empleo.oficio).aparte && empleo.sueldo < sueldoMinimo(m) - 10) falla(`cobra menos del mínimo: ${empleo.oficio}, ${empleo.jornada}, ${empleo.sueldo}, desde ${empleo.desde}`);
    }
    for (const o of ofertas) if (!cumpleRequisitos(oficioPorId(o.oficio), nivel, titulos, paisDe(m)) || (e < 18 && o.jornada === 'completa')) falla('oferta imposible');
    if (e >= 3 && e < 16 && !curso && !m.datos.estudios.logros.some((l) => l.id === 'eso')) falla('no va a clase');
    if (dinero.cuentas && dinero.cuentas.anio === m.anio) {
      const { inicio, lineas, fin } = dinero.cuentas;
      if (inicio + lineas.reduce((n, l) => n + l.importe, 0) !== fin || fin + dinero.movimientos.reduce((n, l) => n + l.importe, 0) !== dinero.efectivo) falla('las cuentas no cuadran');
      const previo = antes?.datos.dinero;
      if (previo && antes!.personas[antes!.protagonistaId]!.nacimiento.anio === yo.nacimiento.anio && antes!.semilla === m.semilla && previo.cuentas && previo.cuentas.fin !== inicio) falla('el dinero no continúa de un año a otro');
      const cobra = lineas.some((l) => l.concepto === 'Sueldo');
      if (cobra && antes?.semilla === m.semilla && antes.datos.trabajo.jubilacion?.incapacidad) falla('cobra sueldo jubilado');
    }
    antes = m;
    const { viviendas: { tuyas }, inversiones, empresas, bienes, riqueza } = m.datos;
    const hogares = tuyas.filter((v) => v.uso === 'hogar').length;
    if (hogares !== (dinero.vivienda === 'propia' ? 1 : 0)) falla(`${hogares} hogares y vive en ${dinero.vivienda}`);
    if (dinero.vivienda === 'pareja' && !conviviente(m)) falla('vive en casa de una pareja que no tiene');
    for (const v of tuyas) if ((v.hipoteca && !(v.hipoteca.pendiente > 0)) || (v.con && v.con !== conviviente(m) && v.con !== parejaLejos(m) && m.datos.romance.separados?.con !== v.con && ![m.datos.sucesos.pendiente, ...m.datos.sucesos.cola].some((x) => x?.origen === 'herencias')) || !(valorCasa(m, v) > 0)) falla('casa con datos imposibles');
    const { atleta: at, deportes: dep } = m.datos;
    if (at.equipo?.clubId && !hayClub(m, at.equipo.clubId)) falla('juega en un club que no existe');
    if (at.equipo?.tipo === 'pro' && ((!at.equipo.menor && clubPorId(m, at.equipo.clubId).ciudadId !== yo.ciudadId) || empleo?.empresa !== clubPorId(m, at.equipo.clubId).nombre)) falla('su club y su vida no coinciden');
    if (esProfesional(m) && (e < 16 || !['futbolista', 'deportista'].includes(empleo?.oficio ?? ''))) falla('deportista profesional sin serlo');
    if (![at.nivel, at.fatiga, ...Object.values(at.fisico)].every((n) => n >= 0 && n <= 100)) falla('nivel deportivo imposible');
    if (!m.datos.sucesos.pendiente && dep.tuyos.pendientes.length) falla('encuentro sin resolver');
    if (Object.values(dep.clubes).filter((c) => c.plantilla.some((j) => j.id === 'tu')).length > 1) falla('juega en dos clubes');
    if (Object.values(inversiones.cartera).some((p) => !(p.valor > 0 && p.coste > 0))) falla('inversión sin valor');
    if (empresas.tuyas.some((x) => x.empleados < 0 || !Number.isFinite(x.caja) || x.socios.some((s) => (s.id && !m.personas[s.id]) || !(s.parte > 0)) || !(parteEmpresa(x) > 0 && parteEmpresa(x) <= 1) || (x.director && x.director.sueldo < 0))) falla('negocio imposible');
    if (bienes.objetos.some((o) => !(o.valor > 0))) falla('objeto sin valor');
    for (const [id, r] of Object.entries(riqueza)) if (!m.personas[id] || id === m.protagonistaId || !(r.ahorros >= 0)) falla('riqueza de nadie');
    if (e >= 40 && e <= 65 && dinero.vivienda === 'propia') medidas.conCasa++;
    if (e >= 40 && e <= 65) medidas.enEdad++;
    for (const [id, o] of Object.entries(ocupaciones.de)) {
      const p = m.personas[id];
      if (!p) falla('ocupación de alguien que no existe');
      // La edad de jubilación puede bajar varios años de golpe por ley; quien vuelve a tu vida ese año se jubila al siguiente.
      if (o.empleo?.estado === 'trabaja' && !p!.fallecimiento && (edadDe(m, p!) < 16 || edadDe(m, p!) > jubilacionDe(m, p!.id) + 6)) falla('otro trabaja sin edad');
      if (o.empleo?.oficio && !cumpleRequisitos(oficioPorId(o.empleo.oficio), o.plan.nivel, o.plan.titulos) && o.empleo.estado !== 'jubilado') falla('otro trabaja sin requisitos');
      if (e === 30 && !p!.fallecimiento && edadDe(m, p!) >= 25 && edadDe(m, p!) < 60 && o.empleo) {
        const { otros } = medidas;
        if (o.empleo.estado !== 'hogar') otros.activos++;
        if (o.empleo.estado === 'paro') otros.paro++;
        if (edadDe(m, p!) < 35) { otros.total++; if (RANGO[o.plan.nivel] >= 3) otros.superiores++; }
      }
    }
    if (e >= 18 && dinero.vivienda !== 'familia' && !fuera.has(semilla)) { fuera.add(semilla); medidas.independencia.push(e); }
    if (e === 40) {
      medidas.adultos++;
      const superior = RANGO[nivel] >= 3;
      if (superior) medidas.superiores++;
      if (!curso && !jubilacion) { medidas.activos++; if (!empleo) medidas.paro++; }
      if (yo.paisId === 'es' && empleo?.jornada === 'completa') { medidas.sueldos.push(empleo.sueldo); (superior ? medidas.conEstudios : medidas.sinEstudios).push(empleo.sueldo); }
    }
    if (e === 65 && yo.paisId === 'es') medidas.ahorro.push(patrimonioNeto(m));
  };
  const total = Number(process.env.VIDAS_POR_LOTE ?? 25);
  const vidas: Mundo[] = [];
  let maximoPersonas = 0;

  beforeAll(() => {
    for (let semilla = desde; semilla < desde + total; semilla++) {
      vidas.push(vivir(semilla, (m) => {
        maximoPersonas = Math.max(maximoPersonas, Object.keys(m.personas).length);
        const { salud, animo, vinculos, caracter } = m.datos;
        revisar(m, semilla);
        for (const valor of [
          ...Object.values(salud).map((x) => x.valor), ...Object.values(animo).map((x) => x.valor),
          ...Object.values(vinculos.con).map((x) => x.cercania), ...Object.values(caracter).flatMap((x) => Object.values(x.atributos)),
        ]) if (!(valor >= 0 && valor <= 100)) throw new Error(`Valor fuera de rango en la vida ${semilla}`);
      }));
    }
  }, 240_000);

  it('estudios, trabajo y dinero son creíbles para España', () => {
    const { sueldos, superiores, adultos, paro, activos, ahorro, independencia, otros } = medidas;
    const cuantil = (n: number[], q: number) => [...n].sort((a, b) => a - b)[Math.floor(n.length * q)]!;
    expect(cuantil(sueldos, 0.5)).toBeGreaterThan(20_000);
    // Con 200 vidas ronda los 31.500 €; en un lote suelto, de unos veinte sueldos, llega a pasar de 45.000 por azar.
    expect(cuantil(sueldos, 0.5)).toBeLessThan(total >= 100 ? 37_000 : 48_000);
    // Ronda el 35 %, pero en 25 vidas sueltas baja a veces por puro azar.
    expect(superiores / adultos).toBeGreaterThan(total >= 100 ? 0.15 : 0.08);
    expect(otros.superiores / otros.total).toBeGreaterThan(0.38);
    expect(otros.superiores / otros.total).toBeLessThan(0.68);
    // En las 200 vidas juntas de la 0.16.0: 4,9 % de paro, 7,5 % de incapacidad y 75.000 € en el decil bajo. Un lote de 25 baila más.
    expect(otros.paro / otros.activos).toBeGreaterThan(total >= 100 ? 0.03 : 0.015);
    expect(otros.paro / otros.activos).toBeLessThan(0.2);
    // En las 200 vidas juntas de la 0.24.0: 16 % de paro propio y 27.750 € de sueldo mediano. Por lotes de 25, del 8 al 29 %.
    // En la 0.43.0, 20 % en las 200 juntas (21 % en la 0.42.0), con lotes sueltos del 8 al 48 % por azar.
    expect(paro / activos).toBeLessThan(total >= 100 ? 0.25 : 0.55);
    // En la 0.53.0, 21,6 en las vidas medidas juntas; un lote suelto de 25 baja hasta 20,9 por azar.
    expect(media(independencia)).toBeGreaterThan(total >= 100 ? 21 : 20);
    // Ni todos ricos ni todos arruinados.
    // La riqueza mediana de un hogar español ronda los 143.000 € y sube con la edad.
    // Con las mismas 65 vidas en España, 0.27.0 y 0.28.0 dan lo mismo: 618.000 y 626.000 € de mediana, y un 26 y un 29 % de millonarios. Era más de lo realista: en la 0.29.0 se gasta más al ganar más. La vida corriente se mide en `corriente.test.ts`.
    // En la 0.41.0, 150 vidas juntas: 101.000 € en el decil bajo y 505.000 € de mediana (149.000 y 505.000 en la 0.40.0). Un lote suelto llegó a 397.000 €.
    // En la 0.55.0, 138 vidas juntas: 457.500 € en el decil bajo. En un lote de 14 personas ese decil es una sola y llegó a 925.000 € (1.160.000 en la 0.60.0, cuando el conjunto baja: 667.000 € en 60 vidas corrientes, 710.000 en la 0.59.0).
    expect(cuantil(ahorro, 0.1)).toBeLessThan(total >= 100 ? 500_000 : 1_300_000);
    expect(cuantil(ahorro, 0.5)).toBeGreaterThan(90_000);
    // Con unas veinte personas por lote, la mediana baila; en las 200 vidas juntas fue de 295.000 €.
    // En la 0.26.0, con unas 32 vidas por caso: 497.000 € con las funciones de los oficios y las artes, y 496.000 € sin ellas. Un lote suelto llegó a 764.000 €.
    // En la 0.41.0, las mismas 200 vidas dan 516.000 € (496.000 en la 0.40.0). Por lotes de 25, de 415.000 a 937.000 €.
    // En la 0.48.0 se quita el gasto de «nivel de vida» (D-224): lo que no gastas se queda.
    // En la 0.45.0, las mismas 200 vidas dan 551.000 € y un 23 % de millonarios; un lote suelto de 18 personas llegó a 1.049.000 €.
    expect(cuantil(ahorro, 0.5)).toBeLessThan(total >= 100 ? 1_500_000 : 2_600_000);
    // En la 0.14.0, con 121 personas juntas: 90.000 € el decil bajo, 292.000 € la mediana y un 10 % de millonarios.
    // En la 0.30.0, con 267 vidas en España: 557.000 € de mediana y un 24 % de millonarios a los 65 (0.29.0: 510.000 € y 20 %; a los 60, 421.000 y 407.000 €). La diferencia cabe en el azar. Con unas veinte personas, ese 24 % baila nueve puntos arriba o abajo.
    expect(cuantil(ahorro, 0.5)).toBeLessThan(cuantil(ahorro, 0.95));
    // En la 0.41.0, 200 vidas juntas: 20,0 % (19,9 % en la 0.40.0), con un lote suelto de 9 entre 19.
    // En la 0.60.0, 120 vidas juntas: 68 % (66 % en 144 de la 0.59.0) y la misma mediana, 1.370.000 €. Un lote suelto llegó a 18 de 19.
    expect(ahorro.filter((x) => x > 1_000_000).length / ahorro.length).toBeLessThan(total >= 100 ? 0.7 : 0.97);
    expect(medidas.conCasa / medidas.enEdad).toBeGreaterThan(0.35);
    // En la 0.65.0, un lote suelto llegó a 0,907; los otros siete quedaron por debajo de 0,9.
    expect(medidas.conCasa / medidas.enEdad).toBeLessThan(total >= 100 ? 0.9 : 0.95);
    // La media ronda el 13 %; entre lotes de 125 vidas varía unos tres puntos arriba o abajo.
    // En la 0.33.0, 200 vidas juntas: 16 %. Un lote suelto de 25 llegó al 28 %.
    expect(vidas.filter((m) => m.datos.dinero.insolvencia).length / total).toBeLessThan(total >= 100 ? 0.25 : 0.36);
    // Estudiar ayuda, pero sin universidad también se vive bien.
    // En las mil vidas juntas ganan un 15 % más; en un lote suelto, con unos 35 titulados, hay que dejar margen.
    if (total >= 100) expect(media(medidas.conEstudios)).toBeGreaterThan(media(medidas.sinEstudios) * 0.92);
    // Con pocas personas en cualquiera de los dos grupos puede ser casualidad: en la 0.32.0 un lote tuvo solo cuatro con estudios. En los ocho lotes juntos ganan 39.900 € con estudios y 31.000 € sin ellos.
    if (medidas.sinEstudios.length >= 15 && medidas.conEstudios.length >= 10) expect(Math.max(...medidas.sinEstudios)).toBeGreaterThan(cuantil(medidas.conEstudios, total >= 100 ? 0.4 : 0.3));
  });

  it('las edades de fallecimiento son creíbles', () => {
    const edades = vidas.map(edad);
    // La media real es 79 (667 vidas medidas). En un lote de 125 se desvía 1,4 años por azar: se admite el triple.
    expect(media(edades)).toBeGreaterThan(total >= 100 ? 74.8 : 68);
    // En la 0.41.0, 150 vidas juntas: 82,1 años (83,3 en la 0.40.0). Un lote suelto de 25 llegó a 89,4.
    expect(media(edades)).toBeLessThan(total >= 100 ? 89 : 92);
    // En los lotes pequeños, dos casos pueden ser casualidad.
    expect(edades.filter((e) => e < 18).length).toBeLessThanOrEqual(Math.max(2, total * 0.03));
    expect(Math.max(...edades)).toBeLessThan(120);
  });

  it('las causas de muerte se parecen a las de España', () => {
    const { causas } = medidas;
    const parte = (que: RegExp) => causas.filter((c) => que.test(c)).length / causas.length;
    expect(parte(/cáncer|tumor|leucemia|linfoma/)).toBeGreaterThan(0.09);
    expect(parte(/cáncer|tumor|leucemia|linfoma/)).toBeLessThan(0.32);
    expect(parte(/infarto|ictus|corazón|cardíaca/)).toBeGreaterThan(0.2);
    expect(parte(/infarto|ictus|corazón|cardíaca/)).toBeLessThan(0.45);
    expect(parte(/tráfico/)).toBeLessThan(0.04);
    expect(new Set(causas).size).toBeGreaterThan(15);
    const incapaces = vidas.filter((m) => m.datos.trabajo.jubilacion?.incapacidad).length / total;
    expect(incapaces).toBeLessThan(total >= 100 ? 0.2 : 0.3);
  });

  it('no hay parentescos ni parejas imposibles', () => {
    for (const m of vidas) {
      for (const p of Object.values(m.personas)) {
        for (const id of p.progenitores) {
          const mayor = m.personas[id]!;
          expect(p.nacimiento.anio - mayor.nacimiento.anio).toBeGreaterThanOrEqual(p.adoptado ? 18 : 17);
          if (mayor.fallecimiento) expect(p.nacimiento.anio).toBeLessThanOrEqual(mayor.fallecimiento.anio);
        }
        const suyos = m.datos.caracter[p.id]!.rasgos;
        expect(suyos.length).toBeLessThanOrEqual(4);
        for (const r of suyos) expect(suyos.some((x) => chocan(x, r)), suyos.join()).toBe(false);
      }
      const ocupados = new Set<string>();
      for (const x of m.datos.parejas) {
        expect(grado(m, x.a, x.b)).toBeNull();
        const [a, b] = [m.personas[x.a]!, m.personas[x.b]!];
        const edades = [x.desde - a.nacimiento.anio, x.desde - b.nacimiento.anio];
        if (Math.min(...edades) < 18) expect(Math.abs(edades[0]! - edades[1]!)).toBeLessThanOrEqual(3);
        if (x.hasta !== null) continue;
        for (const p of [a, b]) {
          expect(p.fallecimiento).toBeNull();
          expect(ocupados.has(p.id)).toBe(false);
          ocupados.add(p.id);
        }
      }
    }
  });

  // En la 0.60.0, los 68 clubes de las ligas nuevas añaden unos 200.000 caracteres. El navegador la guarda comprimida (unas cinco veces menos).
  it('la población y el tamaño de la partida no crecen sin control', () => {
    expect(maximoPersonas).toBeLessThan(260);
    expect(Math.max(...vidas.map((m) => JSON.stringify(m).length))).toBeLessThan(2_000_000);
  });

  it('los textos están completos y el diario termina con el fallecimiento', () => {
    for (const { datos: { diario } } of vidas) {
      expect(diario.at(-1)!.texto).toContain('Has fallecido');
      for (const e of diario) expect(e.texto).not.toMatch(/[{}[\]|<>]|undefined|\bnull\b|desconocid|^\p{Ll}/u);
      expect(diario.every((e, i) => i === 0 || e.anio >= diario[i - 1]!.anio)).toBe(true);
    }
  });

  it('hay familias, parejas e hijos, pero no en todas las vidas', () => {
    const hijos = vidas.map((m) => Object.values(m.personas).filter((p) => p.progenitores.includes(m.protagonistaId)).length);
    const conPareja = vidas.filter((m) => m.datos.parejas.some((x) => x.a === m.protagonistaId || x.b === m.protagonistaId)).length;
    const buscan = vidas.map((_, i) => i).filter((i) => (desde + i) % 2 === 0);
    expect(buscan.filter((i) => hijos[i]! > 0).length / buscan.length).toBeGreaterThan(0.4);
    expect(conPareja / total).toBeGreaterThan(0.5);
    // Casi todas estas vidas buscan hijos: que en un lote de 25 nadie se quede sin ellos puede ser casualidad.
    expect((total < 100 || hijos.some((n) => n === 0)) && hijos.some((n) => n < 2) && hijos.some((n) => n > 1)).toBe(true);
    expect(Math.max(...hijos)).toBeLessThan(15);
  });
}
