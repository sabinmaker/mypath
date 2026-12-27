import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { aTexto, deTexto } from '../../src/guardado/formato';
import { familiaDe } from '../../src/sistemas/allegados';
import { edadDe, persona, protagonista } from '../../src/motor/consultas';
import type { Mundo } from '../../src/motor/tipos';
import { envejecer, nuevaVida, reencontrarse, seguirCon } from '../../src/sistemas';
import { sucesores } from '../../src/sistemas/linaje';
import { patrimonioNeto } from '../../src/sistemas/dinero';
import { hijosDe, parejaActual, parentesco } from '../../src/sistemas/parentesco';
import { deQueOsConoceis, hitosDe } from '../../src/sistemas/pasado';
import { motivoNoReencontrar, vinculoCon } from '../../src/sistemas/vinculos';
import { resolver, vivir, vivirDesde } from '../ayudas';

const yo = (m: Mundo) => protagonista(m);
const edad = (m: Mundo) => edadDe(m, yo(m));
const guardada = (m: Mundo, id: string) => m.datos.pasado.gente[id];
const quien = (m: Mundo, id: string) => m.personas[id] ?? guardada(m, id)?.p;

/** Todo lo que tiene que ser cierto cada año, pase lo que pase. */
function coherente(m: Mundo, falla: (texto: string) => void) {
  const { personas, datos: d } = m, gente = d.pasado.gente;
  for (const [id, r] of Object.entries(gente)) {
    if (personas[id]) falla(`${id} está a la vez en tu vida y en el recuerdo`);
    if (r.p.id !== id) falla('identidad cambiada');
    if (r.pareja && gente[r.pareja.con]?.pareja?.con !== id) falla('pareja a medias en el recuerdo');
    for (const x of r.p.progenitores) if (!personas[x] && !gente[x]) falla('hijo sin padres');
  }
  for (const p of Object.values(personas)) for (const x of p.progenitores) if (!personas[x]) falla('hijo sin padres');
  for (const l of d.sociedad.lazos) if (!personas[l.a] || !personas[l.b] || l.a === l.b || l.a === m.protagonistaId || l.b === m.protagonistaId) falla('lazo con quien no existe');
  if (new Set(d.sociedad.lazos.map((l) => [l.a, l.b].sort().join())).size !== d.sociedad.lazos.length) falla('lazo repetido');
  for (const s of d.sitios.de) {
    if (new Set(s.gente.map((x) => x.id)).size !== s.gente.length) falla('persona repetida en un sitio');
    for (const { id } of s.gente) if (!personas[id] && !gente[id]) falla(`en ${s.nombre} hay alguien que no existe`);
  }
  if (d.propuestas.enCurso.some((x) => !personas[x.personaId])) falla('algo a medias con quien no existe');
  if (d.ocupaciones.de[m.protagonistaId] || d.riqueza[m.protagonistaId] || d.vinculos.con[m.protagonistaId]) falla('te trata como a los demás');
  const hogares = d.viviendas.tuyas.filter((v) => v.uso === 'hogar').length;
  if (hogares !== (d.dinero.vivienda === 'propia' ? 1 : 0)) falla(`${hogares} hogares y vive en ${d.dinero.vivienda}`);
}
/** Quien está en el recuerdo se comparte entre una partida y su copia: si algo lo modificara sin copiarlo, aquí saltaría. */
function congelar(x: unknown) { if (typeof x === 'object' && x !== null && !Object.isFrozen(x)) { Object.freeze(x); Object.values(x).forEach(congelar); } }
const revisar = (m: Mundo) => { congelar(m); mirar(m); };
const mirar = (m: Mundo) => coherente(m, (texto) => { throw new Error(`${texto} (${yo(m).nombre}, ${edad(m)} años, ${m.anio})`); });

/** Avanza sin hacer nada más que contestar a lo que surja. */
function pasar(m: Mundo, hasta: number, cada?: (m: Mundo) => void): Mundo {
  while (edad(m) < hasta && !yo(m).fallecimiento) { m = resolver(envejecer(resolver(m))); revisar(m); cada?.(m); }
  return m;
}

describe('la gente de tu vida', () => {
  const vidas: Mundo[] = [];
  const identidad = new Map<string, string>();
  const cuenta = { reaparecen: 0, tarde: 0, compis: 0, siguenLuego: 0, lazos: 0, rivales: 0, distancias: 0, propuestas: new Set<string>(), sitios: 0, cierres: 0, traspasos: 0, coloca: 0, equipo: 0, nuevosJefes: 0 };
  beforeAll(() => {
    for (let s = 700; s < 712; s++) {
      const fuera = new Map<string, number>(), clase = new Set<string>();
      vidas.push(vivir(s, (m) => {
        revisar(m);
        for (const p of [...Object.values(m.personas), ...Object.values(m.datos.pasado.gente).map((r) => r.p)]) {
          const suyo = (p.id === m.protagonistaId && m.datos.identidad.nombres.length) || m.datos.apellidos?.pensado.includes(p.id) ? "con otro nombre" : `${p.nombre} ${p.apellidos}`, clave = `${suyo} ${p.sexo} ${p.nacimiento.dia}/${p.nacimiento.mes}/${p.nacimiento.anio}`, k = `${s}:${p.id}`;
          if (identidad.has(k) && suyo !== "con otro nombre" && identidad.get(k) !== clave) throw new Error(`${k} ha cambiado de identidad: ${identidad.get(k)} → ${clave}`);
          identidad.set(k, clave);
        }
        // Nadie que hayas tratado se esfuma.
        for (const id of clase) if (!quien(m, id)) throw new Error(`Ha desaparecido ${id}, que fue a tu clase`);
        for (const [id, v] of Object.entries(m.datos.vinculos.con)) {
          if (v.papel === 'clase' && edad(m) <= 11) clase.add(id);
          if (fuera.has(id)) { cuenta.reaparecen++; if (m.anio - fuera.get(id)! >= 10) cuenta.tarde++; fuera.delete(id); }
          if (clase.has(id) && edad(m) > 16 && v.papel) cuenta.siguenLuego++;
          if (v.papel === 'trabajo' || v.papel === 'jefe') { cuenta.equipo++; if (m.datos.ocupaciones.de[id]?.empleo?.empresa === m.datos.trabajo.empleo?.empresa) cuenta.coloca++; }
        }
        for (const [id, r] of Object.entries(m.datos.pasado.gente)) if (r.v && !fuera.has(id)) fuera.set(id, m.anio);
        for (const l of m.datos.sociedad.lazos) { cuenta.lazos++; if (l.tipo === 'rivalidad') cuenta.rivales++; if (l.tipo === 'distancia') cuenta.distancias++; }
        for (const r of m.datos.propuestas.registro) cuenta.propuestas.add(r.tipo);
      }));
      cuenta.compis += clase.size;
    }
    for (const m of vidas) for (const x of m.datos.sitios.de) { cuenta.sitios++; if (x.cierre) cuenta.cierres++; if (x.historia.some((h) => h.texto.includes('Pasó a manos'))) cuenta.traspasos++; }
  }, 400_000);

  it('conserva su identidad toda la vida y vuelve a aparecer años después', () => {
    expect(identidad.size).toBeGreaterThan(1200);
    expect(cuenta.reaparecen).toBeGreaterThan(40);
    expect(cuenta.tarde).toBeGreaterThan(8);
  });

  it('los compañeros del colegio aparecen en etapas posteriores', () => expect(cuenta.siguenLuego).toBeGreaterThan(10));

  it('quien trabaja contigo tiene su puesto en tu empresa', () => expect(cuenta.coloca / cuenta.equipo).toBeGreaterThan(0.95));

  it('cambian de trabajo, de ciudad y de situación familiar, y cada uno a su manera', () => {
    const textos = vidas.flatMap((m) => Object.values(m.datos.pasado.hitos).flat().map((h) => h.texto));
    for (const que of ['Empezó a trabajar', 'Cambió de trabajo', 'Ascendió', 'Se quedó sin trabajo', 'Se jubiló', 'Abrió su propio negocio', 'Tuvo que cerrar', 'Se mudó a', 'Se casó', 'Se separó', 'Tuvo un', 'Compró una casa', 'Pasó apuros', 'Terminó sus estudios']) expect(textos.filter((t) => t.startsWith(que)).length, que).toBeGreaterThan(3);
    for (const t of textos) expect(t).not.toMatch(/[{}[\]|<>]|undefined|\bnull\b/);
    const historias = vidas.flatMap((m) => Object.values(m.datos.pasado.hitos).filter((h) => h.length > 4).map((h) => h.map((x) => x.texto).join()));
    expect(new Set(historias).size / historias.length).toBeGreaterThan(0.97);
  });

  it('forman familias con hijos que son personas completas', () => {
    let hijos = 0;
    for (const m of vidas) for (const p of Object.values(m.personas)) if (p.progenitores.length && p.id !== m.protagonistaId && !p.progenitores.includes(m.protagonistaId) && parentesco(m, m.protagonistaId, p.id) === null) { hijos++; expect(m.datos.caracter[p.id]).toBeTruthy(); expect(m.datos.aspecto[p.id]).toBeTruthy(); }
    expect(hijos).toBeGreaterThan(6);
  });

  it('se relacionan entre sí sin ti', () => {
    expect(cuenta.lazos).toBeGreaterThan(300);
    expect(cuenta.rivales).toBeGreaterThan(10);
    expect(cuenta.distancias).toBeGreaterThan(3);
  });

  it('los sitios de siempre tienen gente fija, cierran y cambian de manos', () => {
    expect(cuenta.sitios).toBeGreaterThan(20);
    expect(cuenta.cierres).toBeGreaterThan(2);
    expect(cuenta.traspasos).toBeGreaterThan(2);
  });

  it('te piden y te proponen cosas distintas, sin agobiar', { timeout: 600_000 }, () => {
    // Que un hijo te pida ayuda está en «hijo-en-apuros». Que vuelva un ex pasa en una vida de cada diez, y acoger a alguien en casa, en una de cada quince o veinte: se buscan más hasta verlo.
    const TODAS = ['alojamiento', 'cuidar', 'dinero', 'ex', 'invitacion', 'mayor', 'negocio', 'presentar', 'reencuentro', 'trabajo', 'plan'];
    for (let s = 400; s < 500 && !TODAS.every((x) => cuenta.propuestas.has(x)); s++) for (const x of vivir(s).datos.propuestas.registro) cuenta.propuestas.add(x.tipo);
    expect([...cuenta.propuestas].sort()).toEqual(expect.arrayContaining(TODAS));
    for (const m of vidas) expect(m.datos.propuestas.registro.length).toBeLessThan(40);
  });

  it('no hay dos veces la misma persona', () => {
    for (const m of vidas) {
      const todos = [...Object.values(m.personas), ...Object.values(m.datos.pasado.gente).map((r) => r.p)];
      const claves = todos.map((p) => `${p.nombre} ${p.apellidos} ${p.nacimiento.anio}`);
      expect(new Set(claves).size).toBeGreaterThanOrEqual(claves.length - 1);
    }
  });

  it('puedes volver a escribir a alguien del pasado, y es la misma persona', () => {
    let probadas = 0;
    for (let s = 40; s < 52; s++) {
      const m = pasar(nuevaVida(s, 2026), 33), id = Object.keys(m.datos.pasado.gente).find((x) => !motivoNoReencontrar(m, x));
      if (!id) continue;
      const antes = structuredClone(guardada(m, id)!), hitos = hitosDe(m, id).length, d = reencontrarse(m, id);
      if (!vinculoCon(d, id) || !d.personas[id]) continue;
      probadas++;
      expect(persona(d, id)).toMatchObject({ nombre: antes.p.nombre, apellidos: antes.p.apellidos, nacimiento: antes.p.nacimiento });
      expect(d.datos.ocupaciones.de[id]).toEqual(antes.trabajo);
      expect(hitosDe(d, id).length).toBeGreaterThanOrEqual(hitos);
      expect(deQueOsConoceis(d, id, vinculoCon(d, id)!)).toBeTruthy();
      revisar(d);
    }
    expect(probadas).toBeGreaterThan(1);
  });
});

describe('seguir con un hijo', () => {
  /** Cinco generaciones seguidas en el mismo mundo. */
  it('el mundo continúa: nadie desaparece y la partida no se dispara', { timeout: 120_000 }, () => {
    let relevos = 0, menores = 0, casas = 0;
    for (const semilla of [4, 8, 16, 24]) {
      let m = vivir(semilla, revisar);
      for (let i = 0; i < 4; i++) {
        const [hijo] = sucesores(m);
        if (!hijo) break;
        const antes = m, padre = yo(m);
        expect(() => seguirCon(antes, padre.id)).toThrow();
        m = seguirCon(antes, hijo.id);
        relevos++;
        if (edad(m) < 18) menores++;
        casas += m.datos.viviendas.tuyas.length;
        revisar(m);
        expect(m.anio).toBe(antes.anio);
        expect(yo(m)).toMatchObject({ id: hijo.id, nombre: hijo.nombre, apellidos: hijo.apellidos, progenitores: hijo.progenitores });
        expect(persona(m, padre.id).fallecimiento).toEqual(padre.fallecimiento);
        for (const id of [...Object.keys(antes.personas), ...Object.keys(antes.datos.pasado.gente)]) if (!quien(m, id)) throw new Error(`Se ha perdido ${id} al cambiar de protagonista`);
        expect(m.datos.linaje.vidas.at(-1)).toMatchObject({ id: padre.id, heredero: hijo.id });
        expect(m.datos.linaje.vidas.at(-1)!.momentos.length).toBeGreaterThan(2);
        expect(m.datos.caracter[hijo.id]).toEqual(antes.datos.caracter[hijo.id]);
        expect(parejaActual(m, hijo.id)).toEqual(parejaActual(antes, hijo.id));
        for (const h of hijosDe(m, hijo.id)) if (!h.fallecimiento) expect(vinculoCon(m, h.id)).toBeTruthy();
        expect(Number.isFinite(patrimonioNeto(m))).toBe(true);
        for (const e of m.datos.diario) { expect(e.texto).not.toMatch(/[{}[\]|<>]|undefined|\bnull\b|^\p{Ll}/u); expect(e.edad).toBeGreaterThanOrEqual(0); }
        expect(m.datos.diario.map((e) => e.anio)).toEqual(m.datos.diario.map((e) => e.anio).sort((a, b) => a - b));
        m = vivirDesde(m, semilla + i * 2, revisar);
      }
      expect(aTexto(m).length, `vida ${semilla}`).toBeLessThan(3_500_000);
    }
    // Cuántas familias llegan a tener sucesor depende del azar: basta con ver varios relevos.
    expect(relevos).toBeGreaterThan(3);
    expect(casas).toBeGreaterThan(0);
  });
});

describe('lo que se sabe de cada uno', () => {
  it('de todos se sabe quién es su pareja, quiénes son sus hijos y a qué se dedican', () => {
    let parejas = 0, hijos = 0, amigas = 0;
    for (let semilla = 1; semilla <= 6; semilla++) {
      let antes: Mundo | null = null;
      vivir(500 + semilla, (m) => {
        const vinculos = [...Object.entries(m.datos.vinculos.con).map(([id, v]) => [m.personas[id]!, v] as const), ...Object.values(m.datos.pasado.gente).filter((r) => r.v).map((r) => [r.p, r.v!] as const)];
        for (const [p, { vida }] of vinculos) {
          const f = familiaDe(m, p.id);
          for (const h of f.hijos) if (!h.nombre || h.edad < 0 || (h.edad >= 22 && !h.id && !h.trabajo)) throw new Error(`hijo sin datos de ${p.id}`);
          if (!vida) continue;
          if (!!vida.con !== vida.pareja || (vida.suyos?.length ?? 0) !== vida.hijos) throw new Error(`familia sin nombres de ${p.id} en ${m.anio}`);
          for (const h of vida.suyos ?? []) if (h.anio < p.nacimiento.anio + 18 || h.anio > m.anio) throw new Error('hijo de edad imposible');
          if (vida.con) parejas++;
          hijos += vida.hijos;
          // Al hacerse amigos, su familia es la misma de la que ya se sabía.
          const ahora = antes?.datos.vinculos.con[p.id]?.vida;
          if (ahora && vida.con && ahora.con && ahora.con.desde === vida.con.desde && ahora.con.nombre !== vida.con.nombre) throw new Error('pareja cambiada');
        }
        if (antes) for (const [id, { vida }] of Object.entries(antes.datos.vinculos.con)) {
          const v = m.datos.vinculos.con[id];
          if (!vida?.con || !v || v.vida || !m.personas[id]) continue;
          const suyos = familiaDe(m, id).hijos.map((h) => h.nombre);
          if (vida.suyos!.every((h) => suyos.includes(h.nombre))) amigas++; else if (!Object.values(m.personas).some((x) => x.fallecimiento && x.progenitores.includes(id))) throw new Error('hijos cambiados');
        }
        antes = m;
      });
    }
    expect(parejas).toBeGreaterThan(500);
    expect(hijos).toBeGreaterThan(500);
    expect(amigas).toBeGreaterThan(3);
  });

  it('las partidas anteriores también lo saben al abrirlas', () => {
    const { mundo: m } = deTexto(readFileSync('pruebas/partidas/v12.json', 'utf8'));
    const vidas = [...Object.values(m.datos.vinculos.con), ...Object.values(m.datos.pasado.gente).map((r) => r.v)].filter((v) => v?.vida);
    expect(vidas.length).toBeGreaterThan(50);
    for (const v of vidas) expect([!!v!.vida!.con, v!.vida!.suyos?.length ?? 0]).toEqual([v!.vida!.pareja, v!.vida!.hijos]);
  });
});
