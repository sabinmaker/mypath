import { describe, expect, it } from 'vitest';
import { CLUBES } from '../../src/datos/deportes/clubes';
import { DEPORTES } from '../../src/datos/deportes/deportes';
import { protagonista } from '../../src/motor/consultas';
import type { Mundo } from '../../src/motor/tipos';
import { motivoNoElegir, motivoNoEntrenar, motivoNoOferta, motivoNoProbar, motivoNoProfesional, motivoNoUnirse, pruebasPosibles } from '../../src/sistemas/atleta';
import { fuerzaDe, jugarEncuentro, ligaDeClub, tuPuesto, type Encuentro, vuelta } from '../../src/sistemas/deportes';
import * as juego from '../../src/sistemas';
import { conPermisos } from '../decidir';
import { FISICO, deportePorId, type DeporteId } from '../../src/datos/deportes/deportes';

const nueva = (semilla: number, talento: number, sexo: 'hombre' | 'mujer' = 'hombre'): Mundo => juego.nuevaVida(semilla, 2026, { sexo, origen: 'acomodada', talento: talento >= 70 ? 'deporte' : null, atributos: { disciplina: 75, fisico: 80 } });
const decidir = (m: Mundo, elige = 0): Mundo => { for (let k = 0; k < 120 && m.datos.sucesos.pendiente; k++) { const opciones = m.datos.sucesos.pendiente.opciones.filter((o) => !o.no && !(m.datos.sucesos.pendiente!.sucesoId === 'oferta' && o.id === 'si')); m = juego.decidir(m, opciones[Math.min(elige, opciones.length - 1)]!.id); } return m; };
/** Una vida dedicada a un deporte: entrena, compite y acepta lo que llega. */
function carrera(semilla: number, deporte: DeporteId, talento: number, hasta: number, visto?: (m: Mundo) => void): Mundo {
  let m = nueva(semilla, talento);
  for (let edad = 0; edad < hasta; edad++) {
    m = decidir(juego.envejecer(m));
    if (protagonista(m).fallecimiento) break;
    if (edad < 18) m = conPermisos(m);
    if (edad >= 7) {
      if (m.datos.atleta.deporte !== deporte && !m.datos.atleta.retirado && !motivoNoElegir(m, deporte)) m = juego.elegirDeporte(m, deporte, 3);
      if (!motivoNoUnirse(m) && !m.datos.atleta.retirado) m = juego.competir(m);
      for (const [tipo, foco] of [...deportePorId(deporte).tecnica.map(([h]) => ['tecnico', h] as const), ...FISICO.map(([x]) => ['fisico', x] as const)]) if (m.datos.energia.valor > 25 && !motivoNoEntrenar(m, tipo, foco)) m = decidir(juego.entrenar(m, tipo, foco));
      if (!motivoNoProfesional(m)) m = decidir(juego.hacerseProfesional(m));
      const prueba = pruebasPosibles(m).sort((a, b) => b.posibilidad - a.posibilidad)[0];
      if (prueba && !motivoNoProbar(m)) m = decidir(juego.hacerPruebaClub(m, prueba.club.id));
      const oferta = m.datos.atleta.ofertas.find((o) => o.tipo !== 'cesion');
      if (oferta && !motivoNoOferta(m, oferta, 'aceptar')) m = decidir(juego.responderClub(m, oferta.id, 'aceptar'));
    }
    visto?.(m);
  }
  return m;
}

describe('el mundo del deporte', () => {
  const inicial = nueva(5, 50);
  it('tiene todos los clubes reales de las cinco grandes ligas y de la NBA', () => {
    expect(Object.fromEntries(Object.entries(CLUBES).map(([k, v]) => [k, v.length]))).toEqual({ laliga: 20, premier: 20, seriea: 20, bundesliga: 18, ligue1: 18, saudi: 18, argentina: 30, brasileirao: 20, nba: 30 });
    for (const x of Object.values(CLUBES).flat()) { const c = inicial.datos.deportes.clubes[x.id]!; expect(c.ciudadId, x.nombre).toBeTruthy(); expect(c.plantilla.length).toBeGreaterThanOrEqual(10); }
    const f = CLUBES.laliga.map((x) => fuerzaDe(inicial.datos.deportes.clubes[x.id]!));
    expect(Math.max(...f) - Math.min(...f)).toBeGreaterThan(10);
  });
  it('empareja a todos contra todos', () => {
    const v = vuelta(Array.from({ length: 20 }, (_, i) => `e${i}`));
    expect(v.length).toBe(19);
    expect(new Set(v.flat().map(([a, b]) => [a, b].sort().join())).size).toBe(190);
  });
  it('juega temporadas completas y coherentes durante veinte años', () => {
    let m = inicial;
    const campeones = new Set<string>();
    for (let i = 0; i < 20; i++) {
      m = decidir(juego.envejecer(m));
      const d = m.datos.deportes, todos = Object.values(d.ligas).filter((l) => l.deporte === 'futbol' && l.nivel < 3).flatMap((l) => l.equipos);
      expect(new Set(todos).size).toBe(todos.length);
      for (const [id, n, j] of [['laliga', 20, 38], ['premier', 20, 38], ['seriea', 20, 38], ['bundesliga', 18, 34], ['ligue1', 18, 34], ['saudi', 18, 34], ['argentina', 30, 29], ['brasileirao', 20, 38], ['nba', 30, 82]] as const) {
        const l = d.ligas[id]!;
        expect(l.cerrada).toBe(true);
        expect(l.tabla.length).toBe(n);
        for (const f of l.tabla) { expect(f.j).toBe(j); expect(f.g + f.e + f.p).toBe(j); }
        const s = (k: 'gf' | 'gc' | 'g' | 'p') => l.tabla.reduce((a, f) => a + f[k], 0);
        expect(s('gf')).toBe(s('gc')); expect(s('g')).toBe(s('p'));
        expect(l.lideres[0]!.length).toBeGreaterThan(3);
        expect(l.campeon).toBeTruthy();
      }
      campeones.add(d.ligas.laliga!.campeon!);
      expect(d.europa.champions.length).toBe(36);
      expect(new Set(d.europa.champions).size).toBe(36);
      expect(d.copas.champions!.campeon).toBeTruthy();
      expect(d.circuitos.tenis!.torneos.length).toBe(21);
      expect(d.circuitos.tenis!.lista.length).toBe(128);
      for (const v of Object.values(d.divisiones)) { expect(v.lista.length).toBe(24); for (const c of Object.values(v.campeones)) expect(v.lista.some((x) => x.id === c)).toBe(true); }
      expect(d.premios.some((p) => p.nombre === 'Balón de Oro')).toBe(true);
    }
    expect(campeones.size).toBeGreaterThan(1);
    const goles = m.datos.deportes.ligas.laliga!.lideres[0]![0]!.valor, puntos = m.datos.deportes.ligas.nba!.lideres[0]![0]!.valor;
    expect(goles).toBeGreaterThan(12); expect(goles).toBeLessThan(55);
    expect(puntos).toBeGreaterThan(17); expect(puntos).toBeLessThan(45);
    // El guardado no puede crecer sin parar.
    expect(JSON.stringify(m.datos.deportes).length).toBeLessThan(1_100_000);
  });
});

describe('tu carrera', () => {
  it('con mucho talento se llega a profesional en fútbol, con mudanza, compañeros de verdad y encuentros decididos', () => {
    let pro = 0, mudanzas = 0, encuentros = 0, titulos = 0;
    for (const s of [11, 12, 13]) {
      const ciudad = new Set<string>();
      const m = carrera(s, 'futbol', 96, 43, (x) => {
        const e = x.datos.atleta.equipo;
        if (e?.tipo !== 'pro') return;
        const c = x.datos.deportes.clubes[e.clubId]!, yo = protagonista(x);
        if (!e.menor) expect(yo.ciudadId).toBe(c.ciudadId); // Quien firma siendo menor sigue en casa.
        expect(x.datos.trabajo.empleo?.empresa).toBe(c.nombre);
        expect(c.plantilla.filter((j) => j.id === 'tu').length).toBe(1);
        expect(ligaDeClub(x, c.id)).toBeTruthy();
        expect(c.plantilla.filter((j) => j.id && j.id !== 'tu').length).toBeGreaterThan(0);
        ciudad.add(yo.ciudadId);
        encuentros += x.datos.deportes.tuyos.jugados.filter((j) => j.clave).length;
      });
      if (m.datos.atleta.historia.length) pro++;
      if (ciudad.size > 1) mudanzas++;
      titulos += m.datos.atleta.palmares.length;
      if (!protagonista(m).fallecimiento) expect(m.datos.atleta.equipo?.tipo).not.toBe('pro'); // Quien muere joven no llega a retirarse.
    }
    expect(pro).toBeGreaterThanOrEqual(2); expect(mudanzas).toBeGreaterThan(0); expect(encuentros).toBeGreaterThan(8); expect(titulos).toBeGreaterThan(0);
  });
  it('sin talento no se llega', () => { for (const s of [21, 22]) expect(carrera(s, 'futbol', 25, 32).datos.atleta.mejor).toBeLessThan(72); });
  it.each(['baloncesto', 'tenis', 'boxeo', 'mma'] as const)('se puede hacer carrera en %s', (deporte) => {
    let pro = 0, mayor = 0;
    for (const s of [31, 32, 33]) {
      const m = carrera(s, deporte, 97, 40, (x) => { const a = x.datos.atleta; if (a.individual?.circuito === 'mayor') { mayor++; expect(tuPuesto(deporte === 'tenis' ? x.datos.deportes.circuitos.tenis : x.datos.deportes.divisiones[`${deporte}-${a.peso}`])).toBeGreaterThan(0); } });
      if (m.datos.atleta.historia.length) pro++;
    }
    expect(pro).toBeGreaterThanOrEqual(2);
    if (deporte !== 'baloncesto') expect(mayor).toBeGreaterThan(3);
  });
  it('todos los demás deportes se pueden practicar hasta los treinta', () => { for (const f of DEPORTES.filter((x) => !x.completo)) expect(carrera(41, f.id, 92, 31).datos.atleta.historia.length, f.id).toBeGreaterThan(0); });
  it('las decisiones pesan, sin asegurar nada', () => {
    const base = nueva(5, 50), e: Encuentro = { tipo: 'combate', comp: 'local-boxeo', nombre: 'x', rival: '', rivalNombre: 'x', rivalNivel: 50, casa: true, motivo: '', objetivo: '' };
    base.datos.atleta.nivel = 50;
    const gana = (ventaja: number) => Array.from({ length: 300 }, () => jugarEncuentro(base, e, ventaja).gana).filter(Boolean).length;
    const bien = gana(8), mal = gana(-6);
    expect(bien).toBeGreaterThan(mal + 60); expect(bien).toBeLessThan(290); expect(mal).toBeGreaterThan(20);
  });
});
