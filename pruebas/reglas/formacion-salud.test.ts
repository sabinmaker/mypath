import { describe, expect, it } from 'vitest';
import { PRUEBAS, RECUPERACION, LESIONES_EN, CUIDADOS } from '../../src/datos/atencion';
import { ENFERMEDADES, enfermedadPorId } from '../../src/datos/enfermedades';
import { ACCIONES_ESTUDIO, CURSOS_CORTOS, ESPECIALIDADES } from '../../src/datos/formacion';
import { GEN_DE, GENES } from '../../src/datos/genes';
import { ESCUELAS, edadesDe, escuelaDelPais } from '../../src/datos/lugares/escuelas';
import { SUCESOS } from '../../src/datos/sucesos';
import { TITULOS } from '../../src/datos/titulos';
import { oficioPorId } from '../../src/datos/oficios';
import { Azar } from '../../src/motor/azar';
import { edadDe, persona, protagonista } from '../../src/motor/consultas';
import type { Mundo } from '../../src/motor/tipos';
import * as juego from '../../src/sistemas';
import { costeOperacion, costePrueba, motivoNoCobertura, motivoNoOperar } from '../../src/sistemas/atencion';
import { animoPorCansancio, bienestarDe, motivoNoCuidado } from '../../src/sistemas/bienestar';
import { costeTratamiento, expediente } from '../../src/sistemas/enfermedades';
import { cursosHechos, opcionesEstudio } from '../../src/sistemas/estudios';
import { motivoNoAccion, motivoNoCurso, valorFormacion } from '../../src/sistemas/formacion';
import { exposicion, probabilidadDejar, saludPorHabitos } from '../../src/sistemas/habitos';
import { motivoNoAficion } from '../../src/sistemas/ocio';
import { notaPrevista } from '../../src/sistemas/rendimiento';
import { heredarGenes, riesgoAnual, saludEsperada } from '../../src/sistemas/salud';

const resolver = (m: Mundo) => { while (m.datos.sucesos.pendiente) m = juego.decidir(m, m.datos.sucesos.pendiente.opciones.find((o) => !o.no)!.id); return m; };
const lleno = (m: Mundo) => { m = structuredClone(m); m.datos.energia = { valor: 100, motivos: [], veces: {} }; m.datos.sucesos.pendiente = null; m.datos.sucesos.cola = []; return m; };
/** Alguien sano de una edad, con dinero. */
function alguien(edad: number, ciudadId?: string, semilla = 3): Mundo {
  for (let s = semilla; ; s += 101) {
    let m = juego.nuevaVida(s, 2026, ciudadId ? { ciudadId } : {});
    while (m.anio < 2026 + edad && !protagonista(m).fallecimiento) m = juego.envejecer(resolver(m));
    if (protagonista(m).fallecimiento || (ciudadId && protagonista(m).ciudadId !== ciudadId) || m.datos.justicia.condena) continue;
    m = lleno(m);
    m.datos.dinero.efectivo = 80_000;
    m.datos.enfermedades.de[m.protagonistaId] = { activas: [], pasadas: [], secuelas: [] };
    m.datos.enfermedades.baja = 0;
    m.datos.atencion.lesiones = [];
    m.datos.salud[m.protagonistaId]!.valor = 85;
    return m;
  }
}
const con = (m: Mundo, cambio: (m: Mundo) => void) => { const x = structuredClone(m); cambio(x); return x; };
const enfermar = (m: Mundo, id: string, detectada = true, via: 'publica' | 'privada' | null = 'publica') => con(m, (x) => void expediente(x, x.protagonistaId).activas.push({ id, desde: x.anio - 2, detectada, avance: 40, via, tratada: x.anio - 1 }));

describe('educación', () => {
  it('cada país tiene su escuela: edades, nombres y duración', () => {
    const [es, fi, gb] = [escuelaDelPais('es', 'espana'), escuelaDelPais('cn', 'espana'), Object.values(ESCUELAS)[1]!];
    expect(es.acceso).not.toBe(fi.acceso);
    expect(new Set(Object.values(ESCUELAS).map((e) => `${e.inicio}/${e.cursos}`)).size).toBeGreaterThan(5);
    for (const e of [...Object.values(ESCUELAS), es, fi, gb]) { const x = edadesDe(e); expect(x.infantil).toBeLessThan(x.primaria); expect(x.primaria).toBeLessThan(x.eso); expect(x.eso).toBeLessThan(x.bach); expect(x.fin).toBeLessThan(21); }
  });

  it('la nota depende de quién eres y de cómo estás', () => {
    const m = con(alguien(13), (x) => void (x.datos.energia.valor = 100, x.datos.enfermedades.baja = 0, x.datos.sucesos.pendiente = null, delete x.datos.estudios.curso!.recupera)), yo = m.protagonistaId;
    expect(m.datos.estudios.curso).not.toBeNull();
    const base = notaPrevista(m);
    expect(notaPrevista(con(m, (x) => void (x.datos.caracter[yo]!.atributos.inteligencia += 25)))).toBeGreaterThan(base);
    expect(notaPrevista(con(m, (x) => void (x.datos.caracter[yo]!.atributos.disciplina += 25)))).toBeGreaterThan(base);
    expect(notaPrevista(con(m, (x) => void (x.datos.estres[yo] = 95)))).toBeLessThan(base);
    expect(notaPrevista(con(m, (x) => void (x.datos.enfermedades.baja = 0.8)))).toBeLessThan(base);
    expect(notaPrevista(con(m, (x) => void (x.datos.habitos.adicciones.pantallas = 80)))).toBeLessThan(base);
    const accion = ACCIONES_ESTUDIO.find((a) => a.puntos >= 0.2 && !motivoNoAccion(m, a.id))!;
    // Estudiando también pueden surgir imprevistos: se mira lo que pasa casi siempre.
    const veces = Array.from({ length: 12 }, (_, i) => juego.estudiarMas(con(m, (x) => void (x.azar += i * 7919)), accion.id)), despues = veces[0]!;
    expect(veces.filter((x) => x.datos.estudios.refuerzo > 0).length).toBeGreaterThan(8);
    expect(despues.datos.energia.valor).toBeLessThan(m.datos.energia.valor);
  });

  it('la inteligencia pesa más cuanto más difícil es lo que estudias, y el talento con disciplina lleva al nueve', () => {
    const quien = (etapa: 'primaria' | 'eso' | 'titulo', id: string | undefined, inteligencia: number, disciplina = 60, intelecto = 50) => {
      const m = con(alguien(13), (x) => {
        const yo = x.protagonistaId, c = x.datos.caracter[yo]!, e = x.datos.estudios, edad = etapa === 'primaria' ? 10 : etapa === 'eso' ? 14 : 21;
        x.personas[yo]!.nacimiento.anio = x.anio - edad; Object.assign(e.curso!, { etapa, id, adapta: 0 }); e.esfuerzo = 'mucho'; e.refuerzo = 1.2;
        const madurez = 1 - 0.5 * 0.88 ** edad;
        Object.assign(c.atributos, { inteligencia: inteligencia * (etapa === 'titulo' ? 1 : madurez), disciplina: disciplina * madurez }); c.talento = intelecto >= 80 ? 'estudios' : null;
        x.datos.enfermedades.baja = 0; x.datos.estres[yo] = 30;
      });
      return notaPrevista(m);
    };
    const pesa = (etapa: 'primaria' | 'eso' | 'titulo', id?: string) => quien(etapa, id, 60) - quien(etapa, id, 34);
    expect(pesa('eso')).toBeGreaterThan(pesa('primaria')); expect(pesa('titulo', 'matematicas')).toBeGreaterThan(pesa('titulo', 'turismo') + 0.3);
    // Esforzarse a fondo con poca inteligencia da para un notable; con talento y disciplina, para el nueve.
    expect(quien('eso', undefined, 34)).toBeGreaterThan(7); expect(quien('eso', undefined, 34)).toBeLessThan(8.6);
    expect(quien('eso', undefined, 34, 90, 85)).toBeGreaterThan(9); expect(quien('eso', undefined, 82)).toBeGreaterThan(9);
    expect(quien('titulo', 'medicina', 34)).toBeLessThan(quien('titulo', 'turismo', 34) - 0.8);
  });

  it('quien acaba la escuela obligatoria antes que en su nuevo país puede seguir estudiando', () => {
    const sin = con(alguien(15, 'madrid'), (x) => void (x.datos.estudios.curso = null)), bach = (m: Mundo) => opcionesEstudio(m).find((o) => o.id === 'bach')!.motivo;
    expect(bach(sin)).toMatch(/Podrás elegir/);
    const m = con(sin, (x) => void x.datos.estudios.logros.push({ id: 'eso', nota: 6, anio: x.anio }));
    expect(bach(m)).toBeNull();
    expect(juego.matricular(m, 'bach', false).datos.estudios.curso).not.toBeNull();
  });

  it('se puede estudiar a los treinta, a los cincuenta y a los setenta', () => {
    for (const edad of [30, 52, 70]) {
      const m = con(alguien(edad), (x) => { if (!x.datos.estudios.logros.some((l) => l.id === 'eso')) x.datos.estudios.logros.push({ id: 'eso', nota: 6, anio: x.anio - 10 }); x.datos.estudios.curso = null; });
      const o = opcionesEstudio(m).find((x) => !x.motivo && !x.motivoPublico && !x.id.startsWith('oposicion'))!;
      expect(o, `a los ${edad}`).toBeDefined();
      expect(juego.matricular(m, o.id, false).datos.estudios.curso).not.toBeNull();
      const curso = CURSOS_CORTOS.find((c) => !motivoNoCurso(m, c.id))!;
      expect(juego.hacerCurso(m, curso.id).datos.formacion.certificados[curso.id]).toBe(m.anio);
    }
  });

  it('lo que dejas a medias se retoma donde estaba', () => {
    const m = con(alguien(28), (x) => { x.datos.estudios.curso = null; x.datos.estudios.logros.push({ id: 'bach', nota: 8, anio: x.anio - 9 }); x.datos.estudios.acceso = 13; x.datos.estudios.dejados.push({ id: 'historia', anio: x.anio - 3, notas: [7, 7], de: 4, paisId: 'es' }); });
    expect(TITULOS.some((t) => t.id === 'historia')).toBe(true);
    expect(cursosHechos(m, 'historia', 4)).toBeGreaterThan(0);
    expect(juego.matricular(m, 'historia', false).datos.estudios.curso!.anio).toBeGreaterThan(1);
  });

  it('formarse mejora las opciones de trabajo sin garantizarlas', () => {
    const m = alguien(25), c = CURSOS_CORTOS[0]!, oficio = [...Array(1)].map(() => oficioPorId('camarero')).find(Boolean)!;
    const uno = CURSOS_CORTOS.find((x) => x.sectores.includes(oficio.sector)) ?? c;
    const sin = con(m, (x) => void (x.datos.formacion.certificados = {})), hecho = con(sin, (x) => void (x.datos.formacion.certificados[uno.id] = x.anio));
    expect(valorFormacion(hecho, { ...oficio, sector: uno.sectores[0]! })).toBeGreaterThan(valorFormacion(sin, { ...oficio, sector: uno.sectores[0]! }));
    expect(valorFormacion(hecho, oficio)).toBeLessThan(0.25);
    for (const lista of Object.values(ESPECIALIDADES)) expect(lista).toHaveLength(3);
  });
});

describe('salud', () => {
  it('los genes se parecen a los de los padres y no deciden solos', () => {
    const azar = new Azar({ azar: 77 } as never), bajos = GENES.map(() => -2), altos = GENES.map(() => 2);
    const media = (padres: number[][]) => Array.from({ length: 400 }, () => heredarGenes(azar, padres)[0]!).reduce((a, b) => a + b, 0) / 400;
    expect(media([altos, altos])).toBeGreaterThan(media([bajos, altos]) + 0.8);
    expect(media([bajos, altos])).toBeGreaterThan(media([bajos, bajos]) + 0.8);
    expect(Array.from({ length: 200 }, () => heredarGenes(azar, [bajos, bajos])[0]!).some((n) => n > 0)).toBe(true);
    for (const id of GEN_DE.keys()) expect(ENFERMEDADES.some((e) => e.id === id), id).toBe(true);
    const m = juego.nuevaVida(5, 2026);
    for (const id of Object.keys(m.datos.salud)) expect(m.datos.salud[id]!.genes).toHaveLength(GENES.length);
    // Envejecer bien da años, no inmortalidad.
    expect(saludEsperada(80, 2)).toBeGreaterThan(saludEsperada(80, -2));
    expect(riesgoAnual(85, 'mujer', 60, 0.25, 3)).toBeGreaterThan(0);
  });

  it('el precio de curarse depende del país y del seguro', () => {
    const es = alguien(30, 'madrid');
    expect(costeTratamiento(es, 'diabetes2', 'publica')).toBe(0);
    const us = con(es, (x) => { const p = protagonista(x); p.paisId = 'us'; });
    expect(costeTratamiento(us, 'diabetes2', 'publica')).toBeGreaterThan(0);
    const [completa, ninguna] = (['completa', 'ninguna'] as const).map((c) => con(us, (x) => void (x.datos.atencion.cobertura = c)));
    expect(costeTratamiento(completa!, 'diabetes2', 'publica')).toBeLessThan(costeTratamiento(us, 'diabetes2', 'publica'));
    expect(costeTratamiento(ninguna!, 'diabetes2', 'publica')).toBeGreaterThan(costeTratamiento(us, 'diabetes2', 'publica'));
    expect(motivoNoCobertura(es, 'ninguna')).toBe('Aquí no existe');
    expect(motivoNoCobertura(enfermar(es, 'corazon'), 'completa')).toContain('aseguradora');
    expect(juego.cambiarCobertura(es, 'completa').datos.atencion.cobertura).toBe('completa');
  });

  it('una prueba encuentra lo suyo y un estudio genético cuenta lo heredado', () => {
    const m = enfermar(alguien(45), 'colesterol', false, null);
    const visto = Array.from({ length: 6 }, (_, i) => juego.hacerPrueba(con(m, (x) => void (x.azar += i * 7919)), 'analitica')).filter((x) => expediente(x, x.protagonistaId).activas[0]!.detectada);
    expect(visto.length).toBeGreaterThan(3);
    expect(expediente(juego.hacerPrueba(m, 'sentidos'), m.protagonistaId).activas[0]!.detectada).toBe(false);
    const g = juego.hacerPrueba(m, 'genetica');
    expect(g.datos.dinero.efectivo).toBe(m.datos.dinero.efectivo - costePrueba(m, 'genetica'));
    expect(() => juego.hacerPrueba(g, 'genetica')).toThrow('Ya conoces');
    for (const p of PRUEBAS) for (const id of p.ve) expect(ENFERMEDADES.some((e) => e.id === id), id).toBe(true);
  });

  it('operarse puede curar, y en la pública hay espera', () => {
    const m = enfermar(alguien(66), 'cataratas');
    expect(motivoNoOperar(con(m, (x) => void (expediente(x, x.protagonistaId).activas[0]!.tratada = x.anio)), 'cataratas')).toContain('lista de espera');
    const curadas = Array.from({ length: 8 }, (_, i) => juego.operarse(con(m, (x) => void (x.azar += i * 7919)), 'cataratas')).filter((x) => !expediente(x, x.protagonistaId).activas.length);
    expect(curadas.length).toBeGreaterThan(4);
    const privada = con(m, (x) => void (expediente(x, x.protagonistaId).activas[0]!.via = 'privada'));
    expect(costeOperacion(privada, 'cataratas')).toBeGreaterThan(0);
  });

  it('los hábitos cuentan más cuanto más duran', () => {
    let m = alguien(30);
    m = con(m, (x) => { x.datos.habitos.historial = { ejercicio: 0, comida: 0, sueno: 0, higiene: 0 }; x.datos.habitos.grado = { ejercicio: 2, comida: 2, sueno: 2, higiene: 2 }; x.datos.habitos.adicciones = {}; x.datos.habitos.huella = {}; });
    const nuevo = saludPorHabitos(m), veterano = con(m, (x) => void (x.datos.habitos.historial = { ejercicio: 1, comida: 1, sueno: 1, higiene: 1 }));
    expect(saludPorHabitos(veterano)).toBeGreaterThan(nuevo + 3);
    expect(nuevo).toBeGreaterThan(0);
    // Quien fumó veinte años sigue teniendo más riesgo que quien nunca fumó.
    const ex = con(m, (x) => void (x.datos.habitos.huella.tabaco = 60));
    expect(exposicion(ex, ex.protagonistaId, 'tabaco')).toBeGreaterThan(exposicion(m, m.protagonistaId, 'tabaco'));
    const fuma = con(m, (x) => void (x.datos.habitos.adicciones.tabaco = 70));
    expect(probabilidadDejar(fuma, 'tabaco', 'poco')).toBeGreaterThan(probabilidadDejar(fuma, 'tabaco', 'solo'));
    const menos = juego.dejarAdiccion(fuma, 'tabaco', 'poco');
    expect(menos.datos.habitos.adicciones.tabaco).toBeLessThanOrEqual(70);
  });

  it('una lesión impide el deporte hasta que te recuperas', () => {
    let m = alguien(25);
    expect(motivoNoAficion(m, 'futbol')).toBeNull();
    m = con(m, (x) => void x.datos.atencion.lesiones.push({ id: 'esguince', anio: x.anio, falta: RECUPERACION.esguince! }));
    expect(motivoNoAficion(m, 'futbol')).toContain('recuperando');
    expect(motivoNoAficion(m, 'lectura')).toBeNull();
    m = juego.rehabilitar(m, 'esguince');
    expect(motivoNoAficion(lleno(m), 'futbol')).toBeNull();
    for (const l of Object.values(LESIONES_EN).flat()) { expect(enfermedadPorId(l.id).tipo).toBe('lesion'); expect(RECUPERACION[l.id]).toBeGreaterThan(0); }
  });

  it('lo que vives pesa por dentro y cuidarte lo alivia poco a poco', () => {
    const m = alguien(35), yo = m.protagonistaId;
    const mal = juego.motor.enviar(m, 'persona.efecto', { personaId: yo, felicidad: -20 });
    expect(mal.datos.bienestar.cansancio).toBeGreaterThan(m.datos.bienestar.cansancio);
    expect(bienestarDe(mal)).toBeLessThan(bienestarDe(m));
    const c = CUIDADOS.find((x) => !motivoNoCuidado(mal, x.id))!, mejor = juego.cuidarMente(mal, c.id);
    expect(mejor.datos.bienestar.cansancio).toBeLessThan(mal.datos.bienestar.cansancio);
    expect(mejor.datos.bienestar.cansancio).toBeGreaterThan(mal.datos.bienestar.cansancio - 15);
    expect(animoPorCansancio(con(m, (x) => void (x.datos.bienestar.cansancio = 90)))).toBeLessThan(0);
  });

  it('funciona al seguir con un hijo: hereda genes y empieza su propio historial', () => {
    for (let s = 2; s < 40; s += 2) {
      let m = alguien(45, undefined, s);
      const hijo = Object.values(m.personas).find((p) => p.progenitores.includes(m.protagonistaId) && !p.fallecimiento);
      if (!hijo) continue;
      m.datos.atencion.pruebas.genetica = m.anio; m.datos.habitos.adicciones.tabaco = 50;
      m = juego.motor.enviar(m, 'persona.fallece', { personaId: m.protagonistaId, causa: 'un infarto' });
      m = juego.seguirCon(m, hijo.id);
      expect(m.datos.atencion.pruebas).toEqual({});
      expect(m.datos.habitos.adicciones).toEqual({});
      expect(m.datos.salud[hijo.id]!.genes).toHaveLength(GENES.length);
      expect(edadDe(m, persona(m, hijo.id))).toBeGreaterThanOrEqual(0);
      return;
    }
    // Vidas con decisiones mínimas pueden no tener hijos: lo cubren las mil vidas.
  }, 240_000);

  it('nada de lo nuevo habla de épocas pasadas', () => {
    const textos = JSON.stringify([SUCESOS, ENFERMEDADES, PRUEBAS, CUIDADOS, ACCIONES_ESTUDIO, CURSOS_CORTOS, ESCUELAS]);
    expect(textos).not.toMatch(/(en|de|desde) 1[89]\d\d\b|medieval|siglo XIX|posguerra|dictadura/i);
  });
});
