import { ATRIBUTOS, NOMBRE_HABILIDAD, type Habilidad } from '../datos/caracter';
import { ciudadPorId, paisEnAnio, PAISES, paisPorId } from '../datos/paises';
import { tituloPorId } from '../datos/titulos';
import { edadDe, nombreCompleto, persona, protagonista } from '../motor/consultas';
import { copiar } from '../motor/motor';
import type { Contexto, Mundo, Persona, Sistema } from '../motor/tipos';
import { seguirVida } from './allegados';
import type { Aspecto } from './aspecto';
import { forma, type Caracter } from './caracter';
import { graveDe, type Expediente } from './enfermedades';
import { ajusteVida } from './lugar';
import { anioLaboral, nombrePuesto, planDe, type CambioLaboral, type Ocupacion } from './ocupaciones';
import { afinidad, elOtro, hijosDe, parejaActual, type TipoPareja } from './parentesco';
import type { Riqueza } from './riqueza';
import { causa, genDe, limitar, riesgoAnual, saludEsperada } from './salud';
import type { Lazo } from './sociedad';
import { tratoInicial } from './trato';
import { esFamilia, type Papel, type Vinculo } from './vinculos';

export interface Hito { anio: number; texto: string }

/** Alguien con quien ya no tienes trato. Conserva quién es y todo lo que le ha pasado, en poco sitio, y su vida sigue de forma resumida. */
export interface Recordada {
  p: Persona;
  /** Lo que hubo entre vosotros. Falta si solo la conoces por otra persona. */
  v: Vinculo | null;
  trabajo: Ocupacion | null;
  dinero: Riqueza | null;
  salud: { valor: number; constitucion: number; genes: number[] } | null;
  animo: { valor: number; caracter: number } | null;
  fuera?: { casa: string; desde: number };
  pareja?: { con: string; tipo: TipoPareja; desde: number };
  lazos?: Lazo[];
  /** Carácter, aspecto y enfermedades, apretados en un solo texto: no cambian mientras no os veis. */
  detalle: string;
  /** Año en que dejasteis de coincidir. */
  desde: number;
}

declare module '../motor/tipos' {
  interface DatosSistemas {
    /** `gente`: a quienes ya no tratas. `hitos`: lo importante que le ha pasado a cada persona que conoces o conociste. */
    pasado: { gente: Record<string, Recordada>; hitos: Record<string, Hito[]> };
  }
}

type Detalle = { c: Caracter; a: Aspecto; e?: Expediente };
const DONES = Object.keys(NOMBRE_HABILIDAD) as Habilidad[];
const enLista = <K extends string>(claves: readonly K[], x: Record<K, number>) => claves.map((k) => x[k]);
const deLista = <K extends string>(claves: readonly K[], x: number[]) => Object.fromEntries(claves.map((k, i) => [k, x[i]])) as Record<K, number>;
/** Los números van en lista, sin repetir los nombres en cada persona: son cientos. */
const apretar = ({ c, ...resto }: Detalle) => JSON.stringify({ c: { ...c, atributos: enLista(ATRIBUTOS, c.atributos), potencial: enLista(ATRIBUTOS, c.potencial), talentos: enLista(DONES, c.talentos) }, ...resto }).replaceAll('"', '~');
function desplegar(texto: string): Detalle {
  const { c, ...resto } = JSON.parse(texto.replaceAll('~', '"'));
  return { c: { ...c, atributos: deLista(ATRIBUTOS, c.atributos), potencial: deLista(ATRIBUTOS, c.potencial), talentos: deLista(DONES, c.talentos) }, ...resto };
}
const leidos = new Map<string, Caracter>();
/** Su carácter, solo para consultarlo. Se lee cada año, así que se tiene a mano. */
export function caracterRecordado({ detalle }: Recordada): Caracter {
  let c = leidos.get(detalle);
  if (!c) {
    if (leidos.size > 3000) leidos.clear();
    leidos.set(detalle, (c = desplegar(detalle).c));
  }
  return c;
}
/** Quien está en el recuerdo no se copia en cada acción: para cambiarle algo, primero hay que pasar por aquí. */
export const recordadaParaCambiar = (mundo: Mundo, id: string): Recordada => (mundo.datos.pasado.gente[id] = copiar(mundo.datos.pasado.gente[id]!));

const MAXIMO_HITOS = 8;
export function apuntarHito(mundo: Mundo, id: string, texto: string, anio = mundo.anio) {
  mundo.datos.pasado.hitos[id] = [...hitosDe(mundo, id), { anio, texto }].slice(-MAXIMO_HITOS);
}
export const hitosDe = (mundo: Mundo, id: string): Hito[] => mundo.datos.pasado.hitos[id] ?? [];

/** Pareja actual, hijos y padres: quienes no se pueden separar sin romper una familia. */
function allegados(mundo: Mundo, id: string): string[] {
  const grupo = [id];
  for (const x of grupo) {
    const pareja = parejaActual(mundo, x);
    for (const y of [...(pareja ? [elOtro(pareja, x)] : []), ...hijosDe(mundo, x).map((h) => h.id), ...persona(mundo, x).progenitores]) if (!grupo.includes(y) && mundo.personas[y]) grupo.push(y);
  }
  return grupo;
}

/** Nadie de tu familia, ni quien tiene algo a medias contigo, puede pasar al recuerdo. */
function sujeta(mundo: Mundo, id: string): boolean {
  const { sucesos, empresas, herencias, emigracion, propuestas, romance, descendencia } = mundo.datos;
  return id === mundo.protagonistaId || esFamilia(mundo, id) || afinidad(mundo, mundo.protagonistaId, id) !== null
    || sucesos.pendiente?.personaId === id || empresas.tuyas.some((e) => e.socios.some((s) => s.id === id)) || herencias.testamento?.partes.some((p) => p.para === id) || Object.values(herencias.testamento?.cosas ?? {}).includes(id)
    || romance.tuya?.con === id || descendencia.embarazo?.otro === id
    || emigracion.idea?.id === id || propuestas.enCurso.some((x) => x.personaId === id) || propuestas.actual?.personaId === id || !!graveDe(mundo, id);
}

function guardar(mundo: Mundo, id: string) {
  const d = mundo.datos, p = persona(mundo, id), v = d.vinculos.con[id] ?? null, pareja = parejaActual(mundo, id);
  if (v) { delete v.papel; delete v.distante; }
  const lazos = d.sociedad.lazos.filter((l) => l.a === id || l.b === id);
  d.pasado.gente[id] = {
    p, v, trabajo: d.ocupaciones.de[id] ?? null, dinero: d.riqueza[id] ?? null, salud: d.salud[id] ?? null, animo: d.animo[id] ?? null, desde: mundo.anio,
    ...(d.emigracion.fuera[id] && { fuera: d.emigracion.fuera[id] }),
    ...(pareja && { pareja: { con: elOtro(pareja, id), tipo: pareja.tipo, desde: pareja.desde } }),
    ...(lazos.length && { lazos }),
    detalle: apretar({ c: d.caracter[id]!, a: d.aspecto[id]!, ...(d.enfermedades.de[id] && { e: d.enfermedades.de[id] }) }),
  };
}

/** Deja de formar parte de tu día a día, con los suyos, pero no desaparece. Devuelve `false` si algo le retiene. */
export function archivar(ctx: Contexto, id: string): boolean {
  const { mundo } = ctx, grupo = allegados(mundo, id);
  if (grupo.some((x) => sujeta(mundo, x) || (x !== id && mundo.datos.vinculos.con[x]))) return false;
  for (const x of grupo) guardar(mundo, x);
  for (const x of grupo) ctx.olvidar(x);
  return true;
}

/** Vuelve a la historia tal como es ahora, con su familia. Es la misma persona: nada se inventa de nuevo. */
export function traer(ctx: Contexto, id: string): Persona {
  const { mundo } = ctx, d = mundo.datos, { gente } = d.pasado;
  if (!gente[id]) return persona(mundo, id);
  const r = recordadaParaCambiar(mundo, id);
  delete gente[id];
  r.p.progenitores.forEach((x) => gente[x] && traer(ctx, x));
  ctx.nacer(r.p);
  if (r.detalle) {
    const { c, a, e } = desplegar(r.detalle), edad = edadDe(mundo, r.p);
    // Quien dejaste de ver de niño vuelve con lo que ha crecido.
    for (const x of ATRIBUTOS) {
      const crecido = Math.round(c.potencial[x] * (x === 'fisico' ? forma(edad) : Math.min(1, 0.5 + edad / 44)) * 10) / 10;
      c.atributos[x] = x === 'fisico' ? Math.min(Math.max(c.atributos[x], crecido), 98) : Math.max(c.atributos[x], crecido);
    }
    d.caracter[id] = c;
    d.aspecto[id] = a;
    if (e) d.enfermedades.de[id] = e;
  }
  const poner = <T,>(en: Record<string, T>, x: T | null) => { if (x) en[id] = x; };
  poner(d.ocupaciones.de, r.trabajo);
  poner(d.riqueza, r.dinero);
  poner(d.salud, r.salud);
  poner(d.animo, r.animo);
  if (r.fuera) d.emigracion.fuera[id] = r.fuera;
  if (r.v) d.vinculos.con[id] = r.v;
  if (r.pareja) {
    const { con, tipo, desde } = r.pareja;
    if (gente[con]) traer(ctx, con);
    if (mundo.personas[con] && !parejaActual(mundo, id) && !parejaActual(mundo, con)) d.parejas.push({ a: id, b: con, tipo, desde, hasta: null });
  }
  for (const [x, otro] of Object.entries(gente)) if (gente[x] && otro.p.progenitores.includes(id)) traer(ctx, x);
  for (const l of r.lazos ?? []) {
    const suId = l.a === id ? l.b : l.a, otro = gente[suId];
    if (otro) { if (!otro.lazos?.some((x) => x.a === l.a && x.b === l.b)) (recordadaParaCambiar(mundo, suId).lazos ??= []).push(l); }
    else if (mundo.personas[l.a] && mundo.personas[l.b] && !d.sociedad.lazos.some((x) => x.a === l.a && x.b === l.b)) d.sociedad.lazos.push(l);
  }
  return r.p;
}

export interface Busca {
  edad: [number, number];
  /** Cuánto cuadra esa persona; con 0 no sirve. */
  peso?: (id: string, p: Persona, t: Ocupacion | null, v: Vinculo) => number;
  /** También gente que solo conocían los tuyos. */
  ajenas?: boolean;
  /** Solo gente a la que ya no ves. */
  soloPasado?: boolean;
  ciudadId?: string;
}
/** Personas que ya existen y podrían volver a cruzarse contigo, en vez de inventar a alguien. */
export function yaExisten(mundo: Mundo, { edad: [min, max], peso = () => 1, ajenas = true, soloPasado, ciudadId = protagonista(mundo).ciudadId }: Busca): { id: string; peso: number }[] {
  const lista: { id: string; peso: number }[] = [];
  const mirar = (id: string, p: Persona, t: Ocupacion | null, v: Vinculo | null | undefined) => {
    if (!v || p.fallecimiento || p.ciudadId !== ciudadId || (!ajenas && v.ajena)) return;
    const suya = edadDe(mundo, p), n = suya >= min && suya <= max ? peso(id, p, t, v) : 0;
    if (n > 0) lista.push({ id, peso: n });
  };
  for (const [id, r] of Object.entries(mundo.datos.pasado.gente)) mirar(id, r.p, r.trabajo, r.v);
  if (!soloPasado) for (const [id, v] of Object.entries(mundo.datos.vinculos.con)) if (!v.papel && !esFamilia(mundo, id) && afinidad(mundo, mundo.protagonistaId, id) === null) mirar(id, persona(mundo, id), mundo.datos.ocupaciones.de[id] ?? null, v);
  return lista;
}

/** Recupera a alguien y os volvéis a tratar. La relación parte de lo que hubo. */
export function reencontrar(ctx: Contexto, id: string, papel?: Papel, minima = 20): Vinculo {
  const { mundo, azar } = ctx;
  traer(ctx, id);
  const { con } = mundo.datos.vinculos, antes = con[id];
  if (!antes || antes.ajena) {
    const cercania = azar.entero(minima - 4, minima + 14);
    con[id] = { cercania, maxima: cercania, desde: mundo.anio, quimica: azar.entero(0, 100), trato: antes?.trato ?? tratoInicial(cercania), ...(antes?.ajena && { ajena: antes.ajena }), ...(antes?.vida && { vida: antes.vida }) };
  }
  const v = con[id]!;
  if (!v.enemistad) v.cercania = Math.max(v.cercania, Math.min(minima, 54));
  v.maxima = Math.max(v.maxima, v.cercania);
  delete v.distante;
  if (papel) v.papel = papel;
  return v;
}

const DE_QUE: Record<Papel, string> = { directivo: 'dirigía la empresa', cliente: 'era <cliente|clienta> habitual', clase: 'ibais a la misma clase', profesor: 'te daba clase', director: 'dirigía el centro', personal: 'trabajaba en el centro', trabajo: 'trabajabais juntos', jefe: 'era tu <jefe|jefa>', sitio: 'os veíais a menudo', celda: 'cumplíais condena', banda: 'andabais en lo mismo', vecino: 'vivíais puerta con puerta' };
/** «Os conocéis del Colegio Aurora, donde ibais a la misma clase». */
export function deQueOsConoceis(mundo: Mundo, id: string, v: Vinculo): string | null {
  const sexo = (mundo.personas[id] ?? mundo.datos.pasado.gente[id]?.p)?.sexo;
  const frase = v.ajena ? `Ya conocía a ${v.ajena}` : v.conoces ? (v.conoces.papel ? `Os conocisteis en ${v.conoces.donde}, donde ${DE_QUE[v.conoces.papel]}` : `Os conocisteis en ${v.conoces.donde}`) : null;
  return frase && frase.replace(/<([^|]*)\|([^>]*)>/, (_, h: string, m: string) => (sexo === 'hombre' ? h : m));
}
/** Para recordarlo en una frase: «del Colegio Aurora». */
export const deDonde = (v: Vinculo): string => (v.ajena ? `, que conocía a ${v.ajena}` : v.conoces ? `, de ${v.conoces.donde}`.replace(', de el ', ', del ') : '');

const puestoDe = (p: Persona, t: Ocupacion) => nombrePuesto(t.empleo!.oficio!, t.empleo!.puesto, p).toLowerCase();
/** Cómo queda un cambio de trabajo en la historia de alguien. */
export function hitoLaboral(p: Persona, t: Ocupacion, que: CambioLaboral, empresa?: string): string {
  const e = t.empleo;
  switch (que) {
    case 'contrato': return `Empezó a trabajar como ${puestoDe(p, t)}`;
    case 'profesion': return `Cambió de profesión: ${puestoDe(p, t)}`;
    case 'elecciones': return 'Dejó la política';
    case 'cambio': return `Cambió de trabajo: ${puestoDe(p, t)}${e?.empresa ? ` en ${e.empresa}` : ''}`;
    case 'ascenso': return `Ascendió a ${puestoDe(p, t)}`;
    case 'despido': return 'Se quedó sin trabajo';
    case 'jubilacion': return 'Se jubiló';
    case 'negocio': return `Abrió su propio negocio${e?.propio ? `: ${e.propio.nombre}` : ''}`;
    case 'quiebra': return `Tuvo que cerrar ${empresa}`;
  }
}

export function ocupacionRecordada(mundo: Mundo, { p, trabajo: t }: Recordada): string | null {
  const edad = edadDe(mundo, p), e = t?.empleo, a = p.sexo === 'hombre' ? 'o' : 'a';
  if (edad < 16) return edad < 3 ? null : 'va al colegio';
  if (!t || edad < t.plan.fin) return 'estudia';
  if (!e) return null;
  if (e.estado === 'jubilado') return `jubilad${a}`;
  if (e.estado === 'paro') return 'sin trabajo';
  if (e.estado === 'hogar') return 'se ocupa de su casa';
  return e.propio ? `dueñ${a} de ${e.propio.nombre}` : `${puestoDe(p, t)}${e.empresa ? ` en ${e.empresa}` : ''}`;
}

const MUDARSE = 0.012, IRSE_LEJOS = 0.22;
/** Un año en la vida de quien ya no ves. Se calcula por encima, pero le pasa lo mismo que a los demás. */
function pasarAnio(ctx: Contexto, id: string, r: Recordada) {
  const { mundo, azar } = ctx, { p } = r, edad = mundo.anio - p.nacimiento.anio, pais = paisEnAnio(p.paisId, mundo.anio), { gente } = mundo.datos.pasado;
  const hito = (texto: string) => { if (r.v) apuntarHito(mundo, id, texto); };
  if (r.salud) {
    r.salud.valor = Math.round(limitar(r.salud.valor + (saludEsperada(edad, genDe(r.salud, 'vejez')) + r.salud.constitucion - r.salud.valor) * 0.3 + azar.normal(2), 1));
    if (azar.ocurre(riesgoAnual(edad - 1, p.sexo, r.salud.valor, 1, ajusteVida(pais) + genDe(r.salud, 'vejez') * 1.6))) return fallecer(ctx, id, r);
  }
  if (edad < 16) return;
  let c: Caracter | null = null;
  const caracter = () => (c ??= caracterRecordado(r));
  r.trabajo ??= { plan: planDe(ctx, p, caracter()), empleo: null };
  if (edad === r.trabajo.plan.fin && r.trabajo.plan.titulos.length) hito(`Terminó sus estudios: ${tituloPorId(r.trabajo.plan.titulos.at(-1)!).nombre}`);
  if (edad >= r.trabajo.plan.fin && r.trabajo.empleo?.estado !== 'jubilado' && r.trabajo.empleo?.estado !== 'hogar') {
    const t = r.trabajo;
    anioLaboral(ctx, p, t, caracter(), p.paisId === protagonista(mundo).paisId ? mundo.datos.ocupaciones.paroPais / pais.paro : 1, (que, empresa) => hito(hitoLaboral(p, t, que, empresa)));
  }
  if (r.dinero && edad >= 18) {
    const { empleo } = r.trabajo, k = pais.sueldos;
    r.dinero.ahorros = Math.max(0, Math.round(r.dinero.ahorros + (empleo?.estado === 'trabaja' ? empleo.sueldo * 0.04 * azar.decimal() * 1.4 : empleo?.estado === 'paro' ? -1200 * k : 0) - Math.max(0, r.dinero.ahorros - 30_000 * k) * 0.08));
    if (r.dinero.casa) r.dinero.casa.debe = Math.max(0, Math.round(r.dinero.casa.debe * 0.95 - 1500 * k));
    if (r.dinero.coche && ++r.dinero.coche.edad > 15) r.dinero.coche.edad = azar.entero(0, 6);
  }
  if (edad < 18) return;
  if (r.pareja) {
    const otro = gente[r.pareja.con];
    if (!otro || azar.ocurre(r.pareja.tipo === 'noviazgo' ? 0.1 : 0.012)) {
      if (otro) { delete otro.pareja; if (otro.v) apuntarHito(mundo, r.pareja.con, `Se separó de ${p.nombre}`); hito(`Se separó de ${otro.p.nombre}`); }
      delete r.pareja;
    } else if (r.pareja.tipo !== 'matrimonio' && otro.pareja && azar.ocurre(0.12) && (p.sexo !== otro.p.sexo || pais.leyes.bodaIgualitaria)) {
      r.pareja.tipo = otro.pareja.tipo = 'matrimonio';
      hito(`Se casó con ${otro.p.nombre}`);
      if (otro.v) apuntarHito(mundo, r.pareja.con, `Se casó con ${p.nombre}`);
    }
  } else if (r.v) vidaResumida(ctx, r, edad, hito);
  // Quien tiene familia real se muda con ella; los demás, por su cuenta.
  if (!r.pareja && edad <= 70 && azar.ocurre(MUDARSE * (edad < 36 ? 2 : 0.7))) {
    const vecinos = PAISES.filter((x) => x.id !== p.paisId && x.zonas.some((z) => pais.zonas.includes(z)));
    const lejos = azar.ocurre(IRSE_LEJOS) && vecinos.length ? azar.elegir(vecinos).id : p.paisId;
    const ciudades = paisPorId(lejos).ciudades.filter((x) => x.id !== p.ciudadId);
    if (ciudades.length) {
      const { id: ciudadId } = azar.elegirPorPeso(ciudades.map((x) => ({ id: x.id, peso: x.poblacion ** 0.7 })));
      mudar(mundo, r, ciudadId);
      hito(`Se mudó a ${lejos === p.paisId ? ciudadPorId(ciudadId).nombre : `${ciudadPorId(ciudadId).nombre}, ${paisPorId(lejos).nombre}`}`);
    }
  }
}

function mudar(mundo: Mundo, r: Recordada, ciudadId: string) {
  const { p } = r, antes = p.paisId, origen = p.origen ?? p.paisId, { paisId } = ciudadPorId(ciudadId);
  p.natal ??= p.ciudadId;
  if (p.natal === ciudadId) delete p.natal;
  if (paisId !== antes) {
    if (paisId === origen) delete r.fuera; else r.fuera ??= { casa: p.ciudadId, desde: mundo.anio };
    if (r.dinero) r.dinero.coche = null;
  }
  p.paisId = paisId;
  p.ciudadId = ciudadId;
  if (origen === paisId) delete p.origen; else p.origen = origen;
  if (r.dinero) r.dinero.casa = null;
}

/** De la familia de quien solo conociste de paso se sabe quiénes son, sin simularlos aparte. */
function vidaResumida({ mundo, azar }: Contexto, r: Recordada, edad: number, hito: (texto: string) => void) {
  const vida = (r.v!.vida ??= { pareja: false, hijos: 0 });
  let boda = false, termina = false, nace = false;
  if (!vida.pareja) {
    if (azar.ocurre(edad < 40 ? 0.09 : 0.03)) { vida.pareja = true; boda = azar.ocurre(0.55); }
  } else if (azar.ocurre(0.028)) { vida.pareja = false; termina = true; }
  else nace = edad >= 22 && edad < 43 && vida.hijos < 4 && azar.ocurre([0.13, 0.12, 0.03, 0.01][vida.hijos]!);
  seguirVida(r.p, vida, mundo.anio, caracterRecordado(r).atraccion, { termina, nace, boda }, hito);
}

function fallecer(ctx: Contexto, id: string, r: Recordada) {
  const { mundo, azar } = ctx, edad = mundo.anio - r.p.nacimiento.anio, porque = causa(azar, edad), { gente } = mundo.datos.pasado;
  r.p.fallecimiento = { anio: mundo.anio, edad, causa: porque };
  if (r.pareja) { delete gente[r.pareja.con]?.pareja; delete r.pareja; }
  r.trabajo = r.dinero = r.salud = r.animo = null;
  delete r.lazos;
  r.detalle = '';
  if (r.v && r.v.maxima >= 48 && !r.v.ajena) ctx.emitir('diario.anotar', { texto: `Te has enterado de que ha muerto ${nombreCompleto(r.p)}${deDonde(r.v)}. Tenía ${edad} años.`, tipo: 'amistad', menor: r.v.maxima < 60 });
}

export const pasado: Sistema = {
  id: 'pasado',

  copia: ({ gente, hitos }: Mundo['datos']['pasado']) => ({ gente: { ...gente }, hitos: { ...hitos } }),
  iniciar: ({ mundo }) => void (mundo.datos.pasado = { gente: {}, hitos: {} }),

  // Quien pasa al recuerdo conserva su historia; solo se borra la de quien no deja rastro.
  olvida: ({ mundo }, id) => { if (!mundo.datos.pasado.gente[id]) delete mundo.datos.pasado.hitos[id]; },

  anual(ctx) {
    const { gente } = ctx.mundo.datos.pasado;
    for (const id of Object.keys(gente)) if (!gente[id]!.p.fallecimiento) recordadaParaCambiar(ctx.mundo, id);
    for (const id of Object.keys(gente)) if (gente[id] && !gente[id]!.p.fallecimiento) pasarAnio(ctx, id, gente[id]!);
  },

  escucha: {
    'empleo.cambia'({ mundo }, { personaId, que, empresa }) {
      if (mundo.datos.vinculos.con[personaId]) apuntarHito(mundo, personaId, hitoLaboral(persona(mundo, personaId), mundo.datos.ocupaciones.de[personaId]!, que, empresa));
    },
    'persona.muda'({ mundo }, { personaId, ciudadId }) {
      if (!mundo.datos.vinculos.con[personaId]) return;
      const { nombre, paisId } = ciudadPorId(ciudadId);
      apuntarHito(mundo, personaId, `Se mudó a ${[...new Set([nombre, paisPorId(paisId).nombre])].join(', ')}`);
    },
    'pareja.avanza'({ mundo }, { a, b, tipo }) {
      for (const [x, y] of [[a, b], [b, a]] as const) if (mundo.datos.vinculos.con[x] && y !== mundo.protagonistaId) apuntarHito(mundo, x, `${tipo === 'matrimonio' ? 'Se casó con' : 'Se fue a vivir con'} ${persona(mundo, y).nombre}`);
    },
    'familia.nace'({ mundo }, { personaId }) {
      const p = persona(mundo, personaId);
      for (const x of p.progenitores) if (mundo.datos.vinculos.con[x]) apuntarHito(mundo, x, `Tuvo ${p.sexo === 'hombre' ? 'un hijo' : 'una hija'}: ${p.nombre}`);
    },
  },
};
