import { expect, it } from 'vitest';
import { SUCESOS_DELITO } from '../../src/datos/sucesos/delitos';
import { DELITOS } from '../../src/datos/justicia';
import { edadDe, persona, protagonista } from '../../src/motor/consultas';
import type { Mundo } from '../../src/motor/tipos';
import { cometerDelito, decidir, envejecer, motor, nuevaVida } from '../../src/sistemas';
import { delitoPorId, victimasPosibles } from '../../src/sistemas/justicia';
import { secuelasPosibles } from '../../src/sistemas/secuelas';

const seguro = (m: Mundo) => { while (m.datos.sucesos.pendiente) m = decidir(m, m.datos.sucesos.pendiente.opciones.find((o) => !o.no)!.id); return m; };
function adulta(): Mundo {
  for (let s = 40; ; s++) {
    let m = seguro(nuevaVida(s, 2026, { paisId: 'es' }));
    while (edadDe(m, protagonista(m)) < 30 && !protagonista(m).fallecimiento) m = seguro(envejecer(m));
    const j = m.datos.justicia;
    if (protagonista(m).fallecimiento || j.condena || j.enCurso || j.casos.length || victimasPosibles(m).length < 3) continue;
    m = structuredClone(m);
    m.datos.energia.valor = 100; m.datos.dinero.efectivo = 60_000; m.datos.enfermedades.baja = 0;
    const quien = victimasPosibles(m).at(-1)!, v = m.datos.vinculos.con[quien]!;
    v.enemistad = true; v.cercania = 6;
    return m;
  }
}
const base = adulta(), enemigo = victimasPosibles(base)[0]!;

it('se puede elegir a un enemigo, y sale el primero', () => {
  expect(base.datos.vinculos.con[enemigo]!.enemistad).toBe(true);
  const nombre = persona(base, enemigo).nombre;
  for (const id of ['secuestro', 'casa', 'asalto', 'coche', 'cartera', 'pintadas']) {
    expect(delitoPorId(id).objetivos).toContain('conocida');
    const m = cometerDelito(structuredClone(base), id, 'conocida', enemigo), caso = [...m.datos.justicia.casos, ...(m.datos.justicia.enCurso ? [m.datos.justicia.enCurso.caso] : [])].at(-1)!;
    expect(caso.victimaId).toBe(enemigo);
    expect(m.datos.diario.some((e) => e.anio === m.anio && e.texto.includes(nombre))).toBe(true);
  }
  // Y al azar sigue sin tocar a nadie de tu vida.
  expect(cometerDelito(structuredClone(base), 'secuestro', 'azar').datos.justicia.casos.every((c) => !c.victimaId)).toBe(true);
});

it('de vez en cuando trae cola, pero no siempre ni dos veces seguidas', () => {
  let ya = 0, vueltas = 0; const vistos = new Set<string>();
  for (let i = 0; i < 160; i++) {
    let m = structuredClone(base); m.azar += i * 7919;
    m = cometerDelito(m, i % 2 ? 'casa' : 'destrozos', 'conocida', enemigo);
    if (m.datos.justicia.enCurso) continue;
    vueltas++;
    const p = m.datos.sucesos.pendiente;
    if (!p?.sucesoId.startsWith('del-')) continue;
    ya++; vistos.add(p.sucesoId);
    expect(p.texto).not.toMatch(/[{}[\]<>|]/);
    m = seguro(m);
    m.datos.energia.valor = 100; m.datos.energia.veces = {}; m.datos.enfermedades.baja = 0;
    if (!m.datos.justicia.enCurso && !m.datos.justicia.condena) { const otra = cometerDelito(m, 'pintadas', 'bien'); expect(otra.datos.sucesos.pendiente?.sucesoId.startsWith('del-') ?? false).toBe(false); }
  }
  expect(ya / vueltas).toBeGreaterThan(0.2);
  expect(ya / vueltas).toBeLessThan(0.6);
  expect(vistos.size).toBeGreaterThan(6);
});

it('tras un homicidio sin resolver puede venir su familia o un chantaje, y nunca el insomnio', () => {
  const d = delitoPorId('homicidio'), caso = { id: 901, delito: d.id, anio: base.anio, culpable: true, pruebas: 50, ganado: 0 }, ids = secuelasPosibles(base, caso, d).map((x) => x.s.id);
  expect(ids).toContain('del-familia-venganza'); expect(ids).toContain('del-chantaje'); expect(ids).not.toContain('del-insomnio');
  expect(secuelasPosibles(base, { ...caso, delito: 'casa' }, delitoPorId('casa')).map((x) => x.s.id)).not.toContain('del-familia-venganza');
});

it('cada acontecimiento encaja con algún delito y todas sus salidas funcionan', () => {
  const vistos = new Set<string>();
  for (const d of DELITOS.filter((x) => !x.oculto)) for (const sabe of [true, false]) {
    const caso = { id: 900, delito: d.id, anio: base.anio, culpable: true, pruebas: 50, ganado: 5000, ...(d.objetivos.includes('conocida') && { victimaId: enemigo }), ...(sabe && { sabe: true as const }) };
    for (const { s, quienes } of secuelasPosibles(base, caso, d)) {
      if (vistos.has(s.id)) continue;
      vistos.add(s.id);
      for (const o of s.opciones!) for (let i = 0; i < 4; i++) {
        const m = structuredClone(base); m.azar += i * 104_729; m.datos.justicia.casos.push({ ...caso }); m.datos.justicia.secuela = 900;
        const fin = decidir(motor.enviar(m, 'suceso.ahora', { suceso: s.id, ...(quienes[0] && { personaId: quienes[0] }) }), o.id);
        for (const e of fin.datos.diario.slice(-4)) expect(e.texto).not.toMatch(/[{}[\]<>|]|undefined/);
      }
    }
  }
  expect([...vistos].sort()).toEqual(SUCESOS_DELITO.map((s) => s.id).sort());
});

it('lo que decides acerca o aleja a la policía', () => {
  const m = structuredClone(base), caso = { id: 900, delito: 'casa', anio: base.anio, culpable: true, pruebas: 50, ganado: 500 };
  m.datos.justicia.casos.push(caso); m.datos.justicia.secuela = 900;
  expect(motor.enviar(m, 'justicia.rastro', { puntos: 20 }).datos.justicia.casos.at(-1)!.pruebas).toBe(70);
  expect(motor.enviar(m, 'justicia.rastro', { descubren: true }).datos.justicia.enCurso?.caso.id).toBe(900);
});
