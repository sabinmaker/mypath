import { negocioPorId } from '../datos/negocios';
import { DONDE, SITIOS, type TipoSitio } from '../datos/sitios';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { jubilacionDe, paisDe } from './lugar';
import { nombreLocal } from './nombres';
import { colocar } from './ocupaciones';
import { recordadaParaCambiar, reencontrar, type Hito } from './pasado';
import { limitar } from './salud';
import { dejarDeCoincidir, llegar, vinculoCon } from './vinculos';

export interface Sitio {
  id: number;
  tipo: TipoSitio;
  nombre: string;
  ciudadId: string;
  desde: number;
  visitas: number;
  ultima: number;
  /** Cómo le va el negocio, de 0 a 100, y lo cuidado que está, de 1 a 3. */
  marcha: number;
  nivel: number;
  dueno: string | null;
  gente: { id: string; papel: 'personal' | 'cliente' }[];
  historia: Hito[];
  cierre?: number;
}
declare module '../motor/tipos' {
  interface DatosSistemas {
    /** Solo existen los sitios a los que vas; los demás están ahí, pero no tienen nombre. */
    sitios: { de: Sitio[]; siguiente: number };
  }
}

const HABITUAL = 2, GENTE = 7, SIN_IR = 3;
export const esHabitual = (s: Sitio) => s.visitas >= HABITUAL;
/** Tus sitios de siempre, del que más pisas al que menos. */
export const tusSitios = (mundo: Mundo): Sitio[] => mundo.datos.sitios.de.filter((s) => !s.cierre && s.visitas > 0 && s.ciudadId === protagonista(mundo).ciudadId).sort((a, b) => b.visitas - a.visitas);
export const sitiosCerrados = (mundo: Mundo): Sitio[] => mundo.datos.sitios.de.filter((s) => s.cierre && esHabitual(s));

function bautizar({ azar, mundo }: Contexto, tipo: TipoSitio): string {
  const { negocio, nombres } = SITIOS[tipo], usados = mundo.datos.sitios.de.map((s) => s.nombre);
  const libres = negocio ? negocioPorId(negocio).nombres.filter((n) => !usados.includes(n)) : [];
  return libres.length ? azar.elegir(libres) : `${negocio ? SITIOS[tipo].nombre : azar.elegir(nombres!)} ${nombreLocal(azar, paisDe(mundo))}`;
}
const apuntar = (mundo: Mundo, s: Sitio, texto: string) => { s.historia.push({ anio: mundo.anio, texto }); if (s.historia.length > 8) s.historia.shift(); };
const presentes = (mundo: Mundo, s: Sitio) => s.gente.filter(({ id }) => mundo.personas[id] && !persona(mundo, id).fallecimiento && !!vinculoCon(mundo, id) && persona(mundo, id).ciudadId === s.ciudadId);

function contratar(ctx: Contexto, s: Sitio, manda = false): string {
  const { azar, mundo } = ctx, nuevo = llegar(ctx, { papel: 'sitio', edad: manda ? azar.entero(30, 58) : azar.entero(20, 55) }, s.nombre), { oficios, negocio } = SITIOS[s.tipo];
  colocar(ctx, nuevo.id, { empresa: s.nombre, oficios, manda });
  if (!s.gente.some((x) => x.id === nuevo.id)) s.gente.push({ id: nuevo.id, papel: 'personal' });
  if (manda) {
    s.dueno = nuevo.id;
    const e = mundo.datos.ocupaciones.de[nuevo.id]?.empleo;
    if (negocio && e?.estado === 'trabaja') e.propio = { tipo: negocio, nombre: s.nombre, desde: Math.max(nuevo.nacimiento.anio + 20, mundo.anio - 5) };
  }
  return nuevo.id;
}
function nuevoCliente(ctx: Contexto, s: Sitio): string | null {
  const { azar, mundo } = ctx, edad = edadDe(mundo, protagonista(mundo));
  const { id } = llegar(ctx, { papel: 'sitio', edad: edad < 18 ? Math.max(5, edad + azar.entero(-1, 1)) : Math.round(limitar(edad + azar.entero(-9, 9), 18, 88)) }, s.nombre);
  if (s.gente.some((x) => x.id === id)) return null;
  s.gente.push({ id, papel: 'cliente' });
  return id;
}

/** A partir de la segunda vez ya hay caras. Si hacía años que no ibas, siguen los que sigan. */
function llenar(ctx: Contexto, s: Sitio): string[] {
  const { mundo, azar } = ctx, vuelven: string[] = [];
  for (const { id } of s.gente) {
    const r = mundo.datos.pasado.gente[id];
    if (!r?.v || r.p.fallecimiento || r.p.ciudadId !== s.ciudadId || (r.trabajo?.empleo?.empresa !== s.nombre && azar.ocurre(0.5))) continue;
    reencontrar(ctx, id, 'sitio', 22);
    vuelven.push(id);
  }
  s.gente = presentes(mundo, s);
  if (SITIOS[s.tipo].negocio && !s.gente.some((x) => x.id === s.dueno)) contratar(ctx, s, true);
  while (s.gente.filter((x) => x.papel === 'personal').length < 2) contratar(ctx, s);
  if (s.gente.length < 4) nuevoCliente(ctx, s);
  return vuelven;
}

function visitar(ctx: Contexto, clave: string) {
  const { mundo, azar } = ctx, tipo = DONDE[clave], yo = protagonista(mundo), d = mundo.datos.sitios;
  if (!tipo || edadDe(mundo, yo) < SITIOS[tipo].edad) return;
  let s = d.de.find((x) => x.tipo === tipo && x.ciudadId === yo.ciudadId && !x.cierre);
  if (!s) d.de.push((s = { id: d.siguiente++, tipo, nombre: bautizar(ctx, tipo), ciudadId: yo.ciudadId, desde: mundo.anio, visitas: 0, ultima: mundo.anio, marcha: azar.entero(42, 72), nivel: azar.entero(1, 2), dueno: null, gente: [], historia: [] }));
  s.visitas += 1;
  s.ultima = mundo.anio;
  if (s.visitas < HABITUAL) return;
  const contar = (texto: string, id: string) => ctx.emitir('diario.anotar', { texto, tipo: 'amistad', personas: [id], menor: true });
  if (!presentes(mundo, s).length) {
    const vuelven = llenar(ctx, s), id = vuelven[0] ?? s.gente[0]!.id;
    return contar(vuelven.length ? `Has vuelto a ${s.nombre} y {persona} sigue allí. Se acordaba de ti.` : `Empiezan a conocerte en ${s.nombre}. {persona} ya te saluda por tu nombre.`, id);
  }
  if (s.gente.length < GENTE && azar.ocurre(0.12)) {
    const id = nuevoCliente(ctx, s);
    if (id) return contar(`En ${s.nombre} coincides a menudo con {persona}.`, id);
  }
  if (!azar.ocurre(0.4)) return;
  const { id } = azar.elegir(presentes(mundo, s));
  ctx.emitir('vinculo.cambia', { personaId: id, cercania: azar.entero(4, 9), suceso: true });
  contar(azar.elegir(SITIOS[s.tipo].charla), id);
}

const quitar = (mundo: Mundo, id: string) => {
  for (const s of mundo.datos.sitios.de) if (s.gente.some((x) => x.id === id)) { s.gente = s.gente.filter((x) => x.id !== id); if (s.dueno === id) s.dueno = null; }
};
/** Dejas de coincidir con la gente del sitio, pero el sitio y ellos siguen existiendo. */
function dispersar(ctx: Contexto, s: Sitio) {
  for (const { id } of s.gente) if (vinculoCon(ctx.mundo, id)?.papel === 'sitio') dejarDeCoincidir(ctx, id);
}

function cerrar(ctx: Contexto, s: Sitio, porque: string) {
  const { mundo, azar } = ctx, ficha = SITIOS[s.tipo], contado = presentes(mundo, s).length > 0;
  apuntar(mundo, s, porque);
  for (const { id, papel } of s.gente) {
    const e = (mundo.datos.ocupaciones.de[id] ?? (mundo.datos.pasado.gente[id] && recordadaParaCambiar(mundo, id).trabajo))?.empleo;
    if (papel === 'personal' && e?.empresa === s.nombre && e.estado === 'trabaja') { e.estado = 'paro'; e.desde = mundo.anio; delete e.empresa; delete e.propio; }
  }
  dispersar(ctx, s);
  s.cierre = mundo.anio;
  // A veces el local reabre con otra cosa y otra gente.
  if (!azar.ocurre(0.4)) return void (contado && ctx.emitir('diario.anotar', { texto: `Ha cerrado ${s.nombre}. ${porque}.`, tipo: 'amistad' }));
  const tipo = azar.elegir(ficha.pasaASer), d = mundo.datos.sitios;
  if (d.de.some((x) => x.tipo === tipo && x.ciudadId === s.ciudadId && !x.cierre)) return void (contado && ctx.emitir('diario.anotar', { texto: `Ha cerrado ${s.nombre}. ${porque}.`, tipo: 'amistad' }));
  const nombre = bautizar(ctx, tipo);
  d.de.push({ id: d.siguiente++, tipo, nombre, ciudadId: s.ciudadId, desde: mundo.anio, visitas: 1, ultima: mundo.anio, marcha: 55, nivel: 2, dueno: null, gente: [], historia: [{ anio: mundo.anio, texto: `Abrió donde antes estaba ${s.nombre}` }] });
  if (contado) ctx.emitir('diario.anotar', { texto: `Ha cerrado ${s.nombre}. En su lugar han abierto ${nombre}, que ya no es ${ficha.nombre.toLowerCase()} sino ${SITIOS[tipo].nombre.toLowerCase()}.`, tipo: 'amistad' });
}

/** El negocio cambia de manos: a veces se lo queda alguien de dentro. */
function traspasar(ctx: Contexto, s: Sitio, porque: string) {
  const { mundo, azar } = ctx, negocio = SITIOS[s.tipo].negocio;
  if (!negocio) return;
  const dentro = presentes(mundo, s).filter((x) => x.papel === 'personal' && x.id !== s.dueno && edadDe(mundo, persona(mundo, x.id)) >= 25 && mundo.datos.ocupaciones.de[x.id]?.empleo?.estado === 'trabaja' && edadDe(mundo, persona(mundo, x.id)) <= jubilacionDe(mundo, x.id));
  let id: string;
  if (dentro.length && azar.ocurre(0.5)) {
    ({ id } = azar.elegir(dentro));
    colocar(ctx, id, { empresa: s.nombre, manda: true });
    mundo.datos.ocupaciones.de[id]!.empleo!.propio = { tipo: negocio, nombre: s.nombre, desde: mundo.anio };
    s.dueno = id;
  } else id = contratar(ctx, s, true);
  s.marcha = Math.max(s.marcha, 45);
  apuntar(mundo, s, `${porque}. Pasó a manos de ${persona(mundo, id).nombre}`);
  ctx.emitir('diario.anotar', { texto: `${s.nombre} tiene dueño nuevo: ahora lo lleva {persona}.`, tipo: 'amistad', personas: [id], menor: true });
}

export const sitios: Sistema = {
  id: 'sitios',

  iniciar: ({ mundo }) => void (mundo.datos.sitios = { de: [], siguiente: 1 }),
  // Quien pasa al recuerdo puede seguir trabajando allí.
  olvida: ({ mundo }, id) => { if (!mundo.datos.pasado.gente[id]) quitar(mundo, id); },
  continua({ mundo }) { for (const s of mundo.datos.sitios.de) s.visitas = Math.min(s.visitas, s.cierre ? s.visitas : 1); },

  anual(ctx) {
    const { mundo, azar } = ctx;
    if (protagonista(mundo).fallecimiento) return;
    for (const s of [...mundo.datos.sitios.de]) {
      if (s.cierre) continue;
      if (mundo.anio - s.ultima >= SIN_IR) dispersar(ctx, s);
      const vas = presentes(mundo, s).length > 0, negocio = !!SITIOS[s.tipo].negocio;
      s.marcha = Math.round(limitar(s.marcha + (55 - s.marcha) * 0.08 + azar.normal(9) - (mundo.datos.mercado.crisis ? 9 : 0) + (negocio ? 0 : 3)));
      if (s.marcha < 14 && azar.ocurre(0.55)) { cerrar(ctx, s, 'No salían las cuentas'); continue; }
      if (s.marcha > 80 && s.nivel < 3 && azar.ocurre(0.3)) {
        s.nivel += 1;
        apuntar(mundo, s, 'Se reformó de arriba abajo');
        if (vas) ctx.emitir('diario.anotar', { texto: `Han reformado ${s.nombre}. Está mejor que nunca y hay que reservar.`, tipo: 'vida', menor: true });
      }
      if (vas && negocio && s.dueno && s.marcha < 30 && azar.ocurre(0.25)) traspasar(ctx, s, 'El dueño anterior se cansó');
    }
  },

  escucha: {
    'actividad.hecha': (ctx, { clave }) => { if (!protagonista(ctx.mundo).fallecimiento) visitar(ctx, clave); },

    'empleo.cambia'(ctx, { personaId, que, empresa }) {
      const { mundo } = ctx, s = mundo.datos.sitios.de.find((x) => !x.cierre && x.gente.some((y) => y.id === personaId && y.papel === 'personal'));
      if (!s || que === 'ascenso' || que === 'contrato' || (empresa ?? s.nombre) !== s.nombre) return;
      // Ese mismo año puede haber pasado ya al recuerdo.
      const eraDueno = s.dueno === personaId, { nombre } = mundo.personas[personaId] ?? mundo.datos.pasado.gente[personaId]!.p, coincidis = vinculoCon(mundo, personaId)?.papel === 'sitio';
      quitar(mundo, personaId);
      if (coincidis) dejarDeCoincidir(ctx, personaId);
      if (protagonista(mundo).fallecimiento || !presentes(mundo, s).length) return;
      if (eraDueno && que === 'quiebra' && ctx.azar.ocurre(0.5)) return cerrar(ctx, s, `${nombre} no pudo seguir`);
      if (eraDueno) return traspasar(ctx, s, `${nombre} lo dejó`);
      const id = contratar(ctx, s);
      apuntar(mundo, s, `${nombre} se fue y llegó ${persona(mundo, id).nombre}`);
      ctx.emitir('diario.anotar', { texto: `${nombre} ya no trabaja en ${s.nombre}. Ahora está {persona}.`, tipo: 'amistad', personas: [id], menor: true });
    },
    'persona.muda': ({ mundo }, { personaId }) => quitar(mundo, personaId),
    'persona.fallece'(ctx, { personaId }) {
      const { mundo } = ctx, s = mundo.datos.sitios.de.find((x) => !x.cierre && x.dueno === personaId);
      quitar(mundo, personaId);
      if (s && !protagonista(mundo).fallecimiento && presentes(mundo, s).length) traspasar(ctx, s, `Murió ${persona(mundo, personaId).nombre}`);
    },
    'residencia.cambia'(ctx) { for (const s of ctx.mundo.datos.sitios.de) if (!s.cierre) dispersar(ctx, s); },
  },
};
