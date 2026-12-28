/** Los partidos inventados del país donde vives y sus elecciones. Siguen existiendo te dediques o no a la política. */
import { gobiernoDe, LEGISLATURA } from '../datos/lugares/laboral';
import { IDEOLOGIAS, NOMBRES_PARTIDO, type Ideologia } from '../datos/politica';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { paisDe } from './lugar';
import { nombresDe } from '../datos/lugares/culturas';
import { culturaPrincipal, sortearApellidos, sortearNombre } from './nombres';
import { rachaParo } from './ocupaciones';
import { sortearSexo } from './personas';
import { limitar } from './salud';

export interface Partido {
  id: string; nombre: string; ideologia: Ideologia; programa: string[];
  lider: { nombre: string; desde: number };
  miembros: number;
  /** Intención de voto, en porcentaje. */
  popularidad: number;
  escanos: number;
  /** Si lo has fundado tú, con el color que elegiste. */
  color?: string;
  tuyo?: true;
}
export const colorPartido = (p: Partido) => p.color ?? IDEOLOGIAS[p.ideologia].color;
declare module '../motor/tipos' {
  interface DatosSistemas {
    partidos: { paisId: string; lista: Partido[]; escanos: number; gobierno: string; proximas: { local: number; general: number } };
  }
  interface Eventos {
    /** Se han contado los votos. */
    /** `antes`: quién gobernaba el país. */
    'elecciones.celebradas': { tipo: 'local' | 'general'; antes?: string };
    'elecciones.adelantar': Record<string, never>;
    /** Quien dirige un partido lo deja, y el partido elige a otra persona. */
    'partido.relevo': { id: string };
    'partido.relevado': { id: string; antes: string; ahora: string };
    'partido.fundado': { nombre: string; ideologia: Ideologia; programa: string[]; color: string; lider: string };
    /** Lo que han dicho las urnas cuando te presentabas tú. */
    'partido.recuento': { votos: Record<string, number>; gobierno: string };
    'partido.cambia': { id: string; puntos: number };
    'partido.lider': { id: string; nombre: string };
  }
}

const datos = (mundo: Mundo) => mundo.datos.partidos;
export const partidoPorId = (mundo: Mundo, id: string | null): Partido | undefined => datos(mundo).lista.find((p) => p.id === id);
export const legislaturaDe = (paisId: string) => LEGISLATURA[paisId] ?? 4;
/** Donde el gobierno no sale de unas elecciones, los cargos se nombran. */
export const seVota = (mundo: Mundo) => gobiernoDe(paisDe(mundo).id) !== 'designada';

function lider({ mundo, azar }: Contexto, sexo: 'hombre' | 'mujer') {
  const pais = paisDe(mundo), cultura = culturaPrincipal(pais.id);
  return { nombre: `${nombreDe(azar, cultura, sexo)} ${sortearApellidos(azar, cultura, sexo)}`, desde: mundo.anio - azar.entero(0, 6) };
}
const nombreDe = (azar: Contexto['azar'], cultura: string, sexo: 'hombre' | 'mujer') => sortearNombre(azar, nombresDe(cultura, sexo, 1970));

function repartir(d: Mundo['datos']['partidos']) {
  const total = d.lista.reduce((n, p) => n + p.popularidad, 0);
  // Quien no llega al 3 % se queda fuera; los restos van a los más votados.
  const dentro = d.lista.filter((p) => p.popularidad / total >= 0.03), suma = dentro.reduce((n, p) => n + p.popularidad, 0);
  for (const p of d.lista) p.escanos = dentro.includes(p) ? Math.floor((p.popularidad / suma) * d.escanos) : 0;
  const orden = [...dentro].sort((a, b) => b.popularidad - a.popularidad);
  for (let i = 0; orden.reduce((n, p) => n + p.escanos, 0) < d.escanos; i++) orden[i % orden.length]!.escanos += 1;
  d.gobierno = orden[0]!.id;
}
const normalizar = (lista: Partido[]) => { const total = lista.reduce((n, p) => n + p.popularidad, 0); for (const p of lista) p.popularidad = Math.round((p.popularidad / total) * 1000) / 10; };

function fundar(ctx: Contexto) {
  const { mundo, azar } = ctx, pais = paisDe(mundo), nombres = [...NOMBRES_PARTIDO], ideas = Object.keys(IDEOLOGIAS) as Ideologia[], n = azar.entero(5, 6), lista: Partido[] = [];
  const habitantes = pais.ciudades.reduce((x, c) => x + c.poblacion, 0) * 1000;
  for (let i = 0; i < n; i++) {
    const ideologia = azar.elegirPorPeso(ideas.map((id) => ({ id, peso: IDEOLOGIAS[id].peso }))).id;
    ideas.splice(ideas.indexOf(ideologia), 1);
    const nombre = azar.elegir(nombres), ideario = [...IDEOLOGIAS[ideologia].programa], programa: string[] = [];
    nombres.splice(nombres.indexOf(nombre), 1);
    while (programa.length < 3) programa.push(ideario.splice(azar.entero(0, ideario.length - 1), 1)[0]!);
    const popularidad = limitar(IDEOLOGIAS[ideologia].peso * 2.6 + azar.normal(6), 3, 45);
    lista.push({ id: `p${i}`, nombre, ideologia, programa, lider: lider(ctx, sortearSexo(ctx)), miembros: Math.max(60, Math.round((habitantes * popularidad * (0.6 + azar.decimal())) / 9000 / 10) * 10), popularidad, escanos: 0 });
  }
  normalizar(lista);
  lista.sort((a, b) => b.popularidad - a.popularidad);
  const cada = legislaturaDe(pais.id);
  mundo.datos.partidos = { paisId: pais.id, lista, escanos: Math.round(limitar(Math.sqrt(habitantes) / 11, 25, 450)), gobierno: 'p0', proximas: { local: mundo.anio + azar.entero(1, 4), general: mundo.anio + azar.entero(1, cada) } };
  repartir(mundo.datos.partidos);
}

export const partidos: Sistema = {
  id: 'partidos',
  iniciar: ({ mundo }) => void (mundo.datos.partidos = { paisId: '', lista: [], escanos: 0, gobierno: '', proximas: { local: 0, general: 0 } }),
  poblar: fundar,

  anual(ctx) {
    const { mundo, azar } = ctx;
    if (datos(mundo).paisId !== paisDe(mundo).id) fundar(ctx);
    const d = datos(mundo), crisis = rachaParo(mundo) - 1;
    for (const p of d.lista) {
      const medio = p.tuyo ? 3 + (mundo.datos.politica?.partidoId === p.id ? mundo.datos.politica.apoyo * 0.3 : 0) : IDEOLOGIAS[p.ideologia].peso * 2.4;
      // Gobernar desgasta, y más cuando falta trabajo.
      p.popularidad = limitar(p.popularidad + (medio - p.popularidad) * 0.06 + azar.normal(1.7) - (p.id === d.gobierno ? 0.6 + Math.max(0, crisis) * 3 : 0), 1.5, 55);
      p.miembros = Math.max(40, Math.round(p.miembros * (1 + azar.normal(0.03) + (p.popularidad - medio) / 900)));
      if (!(p.tuyo && mundo.datos.politica?.partidoId === p.id) && mundo.anio - p.lider.desde >= 5 && azar.ocurre(0.14)) p.lider = { ...lider(ctx, sortearSexo(ctx)), desde: mundo.anio };
    }
    normalizar(d.lista);
    for (const tipo of ['local', 'general'] as const) if (mundo.anio >= d.proximas[tipo]) {
      d.proximas[tipo] = mundo.anio + (tipo === 'local' ? 4 : legislaturaDe(d.paisId));
      if (!seVota(mundo)) { ctx.emitir('elecciones.celebradas', { tipo }); continue; }
      const antes = d.gobierno;
      if (tipo === 'general') repartir(d);
      ctx.emitir('elecciones.celebradas', { tipo, antes });
    }
  },

  escucha: {
    'residencia.cambia'(ctx) { if (datos(ctx.mundo).paisId !== paisDe(ctx.mundo).id) fundar(ctx); },
    'partido.cambia'({ mundo }, { id, puntos }) { const p = partidoPorId(mundo, id); if (p) { p.popularidad = limitar(p.popularidad + puntos, 1.5, 60); normalizar(datos(mundo).lista); } },
    'partido.fundado'({ mundo }, { lider: nombre, ...resto }) {
      const { lista } = datos(mundo);
      lista.push({ id: `tuyo${mundo.anio}`, ...resto, lider: { nombre, desde: mundo.anio }, miembros: 40, popularidad: 2.5, escanos: 0, tuyo: true });
      normalizar(lista);
    },
    'partido.recuento'({ mundo }, { votos, gobierno }) {
      const d = datos(mundo);
      for (const p of d.lista) p.popularidad = votos[p.id] ?? Math.min(p.popularidad, 2);
      normalizar(d.lista); repartir(d); d.gobierno = gobierno;
    },
    'elecciones.adelantar'({ mundo }) { datos(mundo).proximas.general = mundo.anio + 1; },
    'partido.relevo'(ctx, { id }) {
      const p = partidoPorId(ctx.mundo, id);
      if (!p) return;
      const antes = p.lider.nombre;
      p.lider = { ...lider(ctx, sortearSexo(ctx)), desde: ctx.mundo.anio };
      ctx.emitir('partido.relevado', { id, antes, ahora: p.lider.nombre });
    },
    'partido.lider'({ mundo }, { id, nombre }) { const p = partidoPorId(mundo, id); if (p) p.lider = { nombre, desde: mundo.anio }; },
  },
};
