import fs from 'node:fs';
import { expect, it } from 'vitest';
import { ACCIONES } from '../../src/datos/acciones';
import { momentosDe } from '../../src/interfaz/momentos';
import { aTexto } from '../../src/guardado/formato';
import { edadDe, persona, protagonista } from '../../src/motor/consultas';
import type { Mundo } from '../../src/motor/tipos';
import { actuar, envejecer, moverDinero, nuevaVida, quedar, seguirCon } from '../../src/sistemas';
import { patrimonioNeto } from '../../src/sistemas/dinero';
import { deudaHipotecas } from '../../src/sistemas/viviendas';
import { motivoNoSeguir, sucesores } from '../../src/sistemas/linaje';
import { hijosDe } from '../../src/sistemas/parentesco';
import { motivoNoDinero } from '../../src/sistemas/propuestas';
import { accionesCon, cuadrilla, motivoNoQuedar, vinculoCon } from '../../src/sistemas/vinculos';
import { resolver, vivir } from '../ayudas';

/** Con hijos, padres y amistades, para las pruebas de pantalla. */
const PARTIDA = 'pruebas/partidas/con-hijos.json';
const viva = (m: Mundo) => !protagonista(m).fallecimiento;
const hasta = (m: Mundo, edad: number) => { while (viva(m) && edadDe(m, protagonista(m)) < edad) m = resolver(envejecer(m)); return m; };
const limpio = (t: string) => expect(t).not.toMatch(/undefined|NaN|null|[{}[\]|<>]/);

it('al nacer se dice la ciudad y el país', () => {
  for (const [paisId, pais] of [['es', 'España'], ['fr', 'Francia'], ['jp', 'Japón']] as const) expect(nuevaVida(3, 2026, { paisId }).datos.diario[0]!.texto).toMatch(new RegExp(`^Has nacido en .+, ${pais}`));
});

it('cada cosa que haces con alguien sale en su cuadro', () => {
  const m = hasta(nuevaVida(7, 2026, { paisId: 'es' }), 12), madre = protagonista(m).progenitores[0]!, n = actuar(m, madre, 'abrazo'), [c, ...mas] = momentosDe(m, n);
  expect(mas).toEqual([]);
  expect(c).toMatchObject({ titulo: 'Darle un abrazo', tema: 'Familia', gente: [m.protagonistaId, madre] });
  expect(c!.frase).toBe(n.datos.diario.at(-1)!.texto);
  expect(c!.datos.map(([x]) => x)).toEqual(['Con', 'Vuestra relación']);
  for (const a of accionesCon(m, madre).filter((x) => !x.falta)) for (const x of momentosDe(m, actuar(m, madre, a.id))) for (const t of [x.titulo, x.frase, ...x.datos.flat()]) limpio(t);
  // Cumplidos hay varios, y en familia no salen los de pareja.
  const cumplidos = accionesCon(m, madre).filter((a) => a.clase === 'cumplido').map((a) => a.id);
  expect(cumplidos.length).toBe(ACCIONES.filter((a) => a.clase === 'cumplido').length - 1);
  expect(cumplidos).not.toContain('cumplidoamor');
});

it('pasar tiempo con todos mejora de una vez la relación con toda la familia', () => {
  let hechos = 0;
  for (const semilla of [1, 2, 3, 4]) {
    const m = hasta(nuevaVida(semilla, 2026, { paisId: 'es' }), 9);
    if (motivoNoQuedar(m, 'familia')) continue;
    const gente = cuadrilla(m, 'familia'), n = quedar(m, 'familia');
    // A alguno puede no sentarle bien, pero nunca es una catástrofe.
    for (const id of gente) expect(vinculoCon(n, id)!.cercania).toBeGreaterThanOrEqual(vinculoCon(m, id)!.cercania - 4);
    expect(gente.filter((id) => vinculoCon(n, id)!.cercania > vinculoCon(m, id)!.cercania).length).toBeGreaterThan(gente.length / 2);
    expect(momentosDe(m, n)[0]).toMatchObject({ titulo: 'Un día en familia' });
    hechos++;
  }
  expect(hechos).toBeGreaterThan(1);
});

it('el dinero de tus padres casi nunca es una deuda; el de los amigos, según quién', () => {
  const cuenta = { padres: { regalo: 0, deuda: 0, no: 0 }, amigos: { regalo: 0, deuda: 0, no: 0 } };
  for (let semilla = 1; semilla <= 14; semilla++) {
    let m = hasta(nuevaVida(semilla, 2026, { paisId: 'es' }), 24);
    if (!viva(m)) continue;
    const yo = protagonista(m);
    const amigos = Object.keys(m.datos.vinculos.con).filter((id) => !yo.progenitores.includes(id) && !persona(m, id).fallecimiento && !persona(m, id).progenitores.some((x) => yo.progenitores.includes(x)));
    for (const id of [...yo.progenitores, ...amigos]) {
      const que = yo.progenitores.includes(id) ? 'padres' as const : 'amigos' as const, pide = 150;
      vinculoCon(m, id)!.cercania = 80;
      if (motivoNoDinero(m, 'pedir', id, pide)) continue;
      const n = moverDinero(m, 'pedir', id, pide), entra = n.datos.dinero.efectivo - m.datos.dinero.efectivo, debes = n.datos.dinero.prestamos.length - m.datos.dinero.prestamos.length, [c] = momentosDe(m, n);
      expect([0, pide]).toContain(entra);
      if (!entra) expect(debes).toBe(0);
      expect(c!.titulo).toBe(!entra ? 'Te dice que no' : debes ? 'Te lo presta' : 'Te lo da');
      limpio(c!.frase);
      cuenta[que][!entra ? 'no' : debes ? 'deuda' : 'regalo']++;
    }
  }
  expect(cuenta.padres.regalo).toBeGreaterThan(cuenta.padres.deuda * 4);
  expect(cuenta.amigos.regalo).toBeGreaterThan(0);
  expect(cuenta.amigos.deuda).toBeGreaterThan(0);
}, 120_000);

it('de menor se le puede pedir a la familia y nunca se debe nada', () => {
  const m = hasta(nuevaVida(5, 2026, { paisId: 'es' }), 13), [padre] = protagonista(m).progenitores;
  expect(motivoNoDinero(m, 'dar', padre!, 5)).toBeTruthy();
  expect(motivoNoDinero(m, 'pedir', padre!, 20)).toBeNull();
  expect(moverDinero(m, 'pedir', padre!, 20).datos.dinero.prestamos).toEqual([]);
});

it('se puede seguir con un hijo sin morir, y quien dejas sigue con lo suyo', () => {
  let relevos = 0, menores = 0;
  for (const semilla of [4, 8, 16, 24]) {
    // La misma vida, parada a media edad.
    const paradas: Mundo[] = [];
    vivir(semilla, (x) => { const e = edadDe(x, protagonista(x)); if (viva(x) && e >= 32 && e % 6 === 0) { const y = resolver(structuredClone(x)); if (viva(y)) paradas.push(y); } });
    for (const m of paradas) {
      if (!viva(m)) continue;
      if (!fs.existsSync(PARTIDA) && !motivoNoQuedar(m, 'amigos') && !motivoNoQuedar(m, 'familia') && protagonista(m).progenitores.some((id) => !motivoNoDinero(m, 'pedir', id, 500)) && sucesores(m).some((h) => !motivoNoSeguir(m, h.id))) fs.writeFileSync(PARTIDA, aTexto(m, new Date('2026-12-24')));
      const hijo = sucesores(m)[relevos % 2] ?? sucesores(m)[0];
      if (!hijo || motivoNoSeguir(m, hijo.id)) continue;
      const yo = protagonista(m), tenia = patrimonioNeto(m), n = seguirCon(m, hijo.id), suya = n.datos.riqueza[yo.id]!, [c] = momentosDe(m, n);
      relevos++;
      if (edadDe(n, hijo) < 18) menores++;
      expect(n.anio).toBe(m.anio);
      expect(n.protagonistaId).toBe(hijo.id);
      expect(persona(n, yo.id).fallecimiento).toBeNull();
      expect(n.datos.linaje.vidas.at(-1)).toMatchObject({ id: yo.id, sigue: true, hasta: m.anio });
      expect(Object.keys(n.datos.ocupaciones.de)).toContain(yo.id);
      expect(n.datos.ocupaciones.de[hijo.id]).toBeUndefined();
      const { empleo } = n.datos.ocupaciones.de[yo.id]!;
      if (empleo?.estado === 'trabaja') expect(empleo.oficio).toBeTruthy();
      // Nadie hereda de quien está vivo, y lo que tenía sigue siendo suyo.
      expect(n.datos.herencias.dejado ?? []).toEqual([]);
      if (tenia > 0) expect(suya.ahorros).toBeLessThanOrEqual(Math.max(tenia, 0) + 1 + m.datos.dinero.prestamos.reduce((x, p) => x + p.pendiente, 0) + deudaHipotecas(m));
      expect(vinculoCon(n, yo.id)!.cercania).toBe(vinculoCon(m, hijo.id)!.cercania);
      expect(n.datos.diario.at(-1)!.texto).toMatch(/^A partir de aquí, la historia es la tuya/);
      expect(c!.titulo).toBe(`Ahora eres ${hijo.nombre}`);
      for (const t of [c!.frase, ...c!.datos.flat(), ...n.datos.diario.map((e) => e.texto)]) limpio(t);
      expect(() => seguirCon(n, yo.id)).toThrow();
      // Y el mundo sigue: cinco años más sin romperse.
      let z = n;
      for (let i = 0; i < 5 && viva(z); i++) z = resolver(envejecer(z));
      expect(hijosDe(z, yo.id).some((h) => h.id === hijo.id)).toBe(true);
      for (const e of z.datos.diario) limpio(e.texto);
    }
  }
  expect(relevos).toBeGreaterThan(4);
  expect(menores).toBeGreaterThan(0);
}, 180_000);

it('un cumplido bien recibido se nota aunque ya os llevéis muy bien, y uno mal recibido resta', () => {
  for (const a of ACCIONES.filter((x) => x.clase === 'cumplido')) {
    // Con 80 de relación, lo que sube de verdad después de aplicar que cada vez cuesta más.
    expect(a.bien.cercania * (1.25 - 80 / 110), a.id).toBeGreaterThanOrEqual(5);
    expect(a.mal.cercania, a.id).toBeLessThanOrEqual(-5);
  }
});
