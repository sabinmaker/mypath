import { motivoAntecedentes, motivoPrision } from './ausencia';
import {
  COSTE_EMPLEADO, DESPIDO, DILEMAS, negocioPorId, NEGOCIOS, PRECIOS, REPARTOS, type FichaNegocio, type Precios, type Reparto,
} from '../datos/negocios';
import { nombresDe } from '../datos/lugares/culturas';
import { ciudadPorId, paisEnAnio, PAISES } from '../datos/paises';
import { RANGO, TITULOS } from '../datos/titulos';
import type { Azar } from '../motor/azar';
import { edadDe, nombreCompleto, persona, protagonista } from '../motor/consultas';
import { elOtro, hijosDe, parejaActual } from './parentesco';
import type { Contexto, Mundo, Sexo, Sistema } from '../motor/tipos';
import { efectoMundo } from './noticias';
import { porLey } from './legislacion';
import { caracterDe, porRasgos, soltura } from './caracter';
import { autogestion, asuntoDelAnio, responderAsunto } from './consejo';
import type { Cocina } from '../datos/cocina';
import type { Linea } from './dinero';
import { calidadDe, efectoMedios, informar, pasaCompetencia, previsionDe, type LoQueDecides } from './gestion';
import { NORMAL, TAMANOS } from '../datos/gestion';
import { efectoEquipo, efectoOferta, type LoPropio } from './plantilla';
import { tusTitulos } from './estudios';
import { paisDe, redondo } from './lugar';
import { demandaGeneral, vacasFlacas } from './mercado';
import { sortearApellidos, sortearCultura, sortearNombre } from './nombres';
import { limitar } from './salud';
import { suerteDe } from './suerte';
import { enMoneda } from './textos';
import { amistades, esFamilia, esMiPareja } from './vinculos';

/** Quien tiene una parte. `id` está si es alguien que conoces. */
export interface Socio { id: string | null; nombre: string; /** De 0 a 1. */ parte: number }
export interface Director { nombre: string; sexo: Sexo; nacido: number; gestion: number; experiencia: number; fiabilidad: number; sueldo: number; desde: number }
export interface Empresa extends LoPropio, LoQueDecides {
  id: number;
  tipo: string;
  nombre: string;
  desde: number;
  /** Con cuánto empezó, entre todos. */
  capital: number;
  /** Dónde está la sede. */
  ciudadId: string;
  /** Los demás dueños. Tu parte es lo que falta hasta el total. */
  socios: Socio[];
  /** Quien la lleva por ti. Sin director la llevas tú. */
  director: Director | null;
  /** El director decide solo la plantilla, las ampliaciones y los problemas. */
  delega: boolean;
  empleados: number;
  /** Cuántos locales tiene en total, y cuántos de ellos están en otras ciudades. */
  locales: number;
  otras: { ciudadId: string; locales: number }[];
  /** De 0 a 100: lo que se dice de ella. */
  fama: number;
  /** De 0 a 100: cuánta competencia tiene. */
  rivales: number;
  /** Clientes posibles respecto a un sitio corriente. Nadie lo sabe hasta abrir. */
  tiron: number;
  /** Un cliente grande: ventas de más, en parte de las de un sitio corriente. */
  contrato: { hasta: number; extra: number } | null;
  caja: number;
  deuda: { pendiente: number; cuota: number; interes: number } | null;
  precios: Precios;
  publicidad: boolean;
  reparto: Reparto;
  /** Lo que has puesto de tu bolsillo. */
  puesto: number;
  /** Lo que te llegó el último año. */
  cobrado: number;
  /** Grupo de empresas al que pertenece. */
  grupo: number | null;
  historial: { anio: number; ventas: number; beneficio: number }[];
}
/** Una empresa en venta, entera o en parte. */
export interface EnVenta { id: number; parte: number; precio: number; e: Empresa }

declare module '../motor/tipos' {
  interface DatosSistemas {
    empresas: {
      tuyas: Empresa[]; siguiente: number; grupos: { id: number; nombre: string }[]; venta: EnVenta[]; candidatos: Director[];
      pasadas: { nombre: string; tipo: string; desde: number; hasta: number; fin: 'venta' | 'cierre' | 'quiebra' }[];
    };
  }
  interface Eventos {
    /** `director`: a cuál de los candidatos del año pones al frente. `extra`: lo que pones además de lo mínimo. */
    /** Volver a levantar una que quebró o cerraste. */
    'empresa.refundar': { nombre: string };
    'empresa.abrir': { tipo: string; nombre: string; socios: { id: string; parte: number }[]; director?: number | null; ciudadId?: string; extra?: number; cocina?: Cocina; tamano?: number };
    'empresa.ajustar': { id: number; empleados?: number; precios?: Precios; publicidad?: boolean; reparto?: Reparto; delega?: boolean };
    'empresa.aportar': { id: number; importe: number };
    'empresa.ampliar': { id: number; ciudadId?: string };
    'empresa.reducir': { id: number };
    'empresa.vender': { id: number };
    'empresa.cerrar': { id: number };
    'empresa.dirigir': { id: number; candidato: number | null };
    'empresa.comprar': { ofertaId: number };
    /** Vender parte de lo tuyo a un inversor, o comprar la suya a un socio. */
    'empresa.ceder': { id: number; parte: number };
    'empresa.recomprar': { id: number; socio: number };
    'empresa.prestamo': { id: number; importe: number };
    'empresa.amortizar': { id: number };
    'empresa.crearGrupo': { nombre: string };
    'empresa.agrupar': { id: number; grupo: number | null };
    'empresa.traspasar': { de: number; a: number; importe: number };
  }
}

// ---------- Cuentas ----------

/** Un negocio se mueve en las cantidades del país donde está: lo que vende, lo que paga y lo que cuesta abrirlo. */
export const rentaEn = (mundo: Mundo, ciudadId: string, n: number) => Math.round(n * paisEnAnio(ciudadPorId(ciudadId).paisId, mundo.anio).sueldos);
export function negocioEn(mundo: Mundo, id: string, ciudadId = protagonista(mundo).ciudadId, tamano: number = NORMAL): FichaNegocio {
  const f = negocioPorId(id), t = TAMANOS[tamano] ?? TAMANOS[NORMAL], de = (n: number) => redondo(rentaEn(mundo, ciudadId, n));
  return { ...f, inversion: de(f.inversion * t.inversion * (1 + porLey(mundo, ciudadPorId(ciudadId).paisId, 'abrir'))), fijos: de(f.fijos * t.fijos), mercado: de(f.mercado * t.mercado), porPersona: de(f.porPersona) };
}
const fichaDe = (mundo: Mundo, e: Empresa) => negocioEn(mundo, e.tipo, e.ciudadId, e.tamano);
export const costeEmpleado = (mundo: Mundo, e?: Empresa) => rentaEn(mundo, e?.ciudadId ?? protagonista(mundo).ciudadId, COSTE_EMPLEADO);
export const costeDespido = (mundo: Mundo, e?: Empresa) => rentaEn(mundo, e?.ciudadId ?? protagonista(mundo).ciudadId, DESPIDO);

const partes = (n: number) => Math.round(n * 10_000) / 10_000;
/** Tu parte, de 0 a 1. */
export const parteEmpresa = (e: Empresa) => partes(1 - e.socios.reduce((n, s) => n + s.parte, 0));
/** Con la mitad o más, decides tú. */
export const mandas = (e: Empresa) => parteEmpresa(e) >= 0.5;
/** Las que llevas en persona. */
export const aTuCargo = (mundo: Mundo) => mundo.datos.empresas.tuyas.filter((e) => !e.director);

/** Cuánto puedes estar en cada negocio: 1 es a jornada completa. */
export function atencion(mundo: Mundo, cuantas = aTuCargo(mundo).length): number {
  const { empleo } = mundo.datos.trabajo, { baja } = mundo.datos.enfermedades;
  const horas = !empleo ? 1 : empleo.jornada === 'completa' ? 0.5 : empleo.jornada === 'parcial' ? 0.75 : 0.9;
  return (horas * (mundo.datos.estudios.curso ? 0.75 : 1) * (1 - baja * 0.7)) / Math.max(1, cuantas) ** 0.6;
}
/** Lo bien atendida que está: por ti o por quien la dirige. */
/** Con un solo local, quien dirige también atiende. */
const manos = (e: Empresa) => (e.locales === 1 ? 0.95 : 0.5);
const direccion = (mundo: Mundo, e: Empresa) => (e.director ? 0.5 + e.director.gestion * 0.005 + e.director.experiencia * 0.0015 : atencion(mundo));

/** Abrir es fácil; que entre gente, no tanto. Ajustado para que a los cinco años siga abierto algo menos de la mitad, como en España. */
const EXIGENCIA = 0.56, VARIEDAD = 0.45, ALTIBAJOS = 0.14;
/** Dentro de una misma ciudad, cada local nuevo quita algo de clientela a los demás. */
const plazas = (mundo: Mundo, e: Empresa) => {
  const sede = rentaEn(mundo, e.ciudadId, 1000), fuera = e.otras.reduce((n, x) => n + x.locales, 0);
  return Math.max(0, e.locales - fuera) ** 0.9 + e.otras.reduce((n, x) => n + x.locales ** 0.9 * 0.94 * (rentaEn(mundo, x.ciudadId, 1000) / sede), 0);
};

export interface CuentasEmpresa { ventas: number; genero: number; sueldos: number; direccion: number; fijos: number; publicidad: number; intereses: number; beneficio: number; faltanManos: boolean; demanda: number }
/** Cuentas de un año. `suerte` es 1 si va como se espera. */
export function cuentasEmpresa(mundo: Mundo, e: Empresa, suerte = 1): CuentasEmpresa {
  const vende = efectoOferta(mundo, e), gente = efectoEquipo(e);
  const f = fichaDe(mundo, e), p = PRECIOS[e.precios], calidad = calidadDe(e), medios = efectoMedios(e), mando = direccion(mundo, e), edad = mundo.anio - e.desde;
  const arranque = edad <= 1 ? 0.68 : edad === 2 ? 0.88 : 1;
  const demanda = EXIGENCIA * f.mercado * plazas(mundo, e) * e.tiron * vende.clientes * vende.tarifa * calidad.clientes * (0.45 + e.fama * 0.011) * (1.12 - e.rivales * 0.003) * p.clientes * medios.clientes * (0.72 + mando * 0.28) * arranque * demandaGeneral(mundo) * (1 + efectoMundo(mundo, 'demanda')) * suerte + (e.contrato ? f.mercado * e.contrato.extra : 0);
  const capacidad = f.porPersona * (e.empleados * gente.rinde + (e.director ? manos(e) : mando)) * vende.encarece ** 0.7;
  const ventas = Math.round(Math.min(demanda, capacidad));
  const enGrupo = e.grupo !== null && mundo.datos.empresas.tuyas.filter((x) => x.grupo === e.grupo).length > 1;
  const genero = Math.round(ventas * (1 - limitar(f.margen + p.margen + vende.margen + vende.tarifaMargen + calidad.margen, 0.1, 0.97))), sueldos = Math.round((e.empleados + gente.sueldos) * costeEmpleado(mundo, e)), dirige = e.director?.sueldo ?? 0;
  // En un grupo se comparten oficinas, seguros y proveedores.
  const fijos = Math.round(f.fijos * e.locales * (enGrupo ? 0.95 : 1)), publicidad = Math.round(f.mercado * e.locales * medios.coste), intereses = Math.round((e.deuda?.pendiente ?? 0) * (e.deuda?.interes ?? 0));
  return { ventas, genero, sueldos, direccion: dirige, fijos, publicidad, intereses, beneficio: ventas - genero - sueldos - dirige - fijos - publicidad - intereses, faltanManos: demanda > capacidad * 1.05, demanda };
}
/** La plantilla con la que más se ganaría un año corriente. */
export function plantillaIdeal(mundo: Mundo, e: Empresa): number {
  const c = cuentasEmpresa(mundo, e), justo = Math.max(0, c.demanda / fichaDe(mundo, e).porPersona - (e.director ? manos(e) : atencion(mundo)));
  return [0, Math.floor(justo), Math.ceil(justo)].map((n) => ({ n, gana: cuentasEmpresa(mundo, { ...e, empleados: n }).beneficio })).sort((a, b) => b.gana - a.gana)[0]!.n;
}

const material = (mundo: Mundo, e: Empresa) => fichaDe(mundo, e).inversion * (0.22 + (e.locales - 1) * 0.12);
/** Lo que quedaría al cerrar: máquinas vendidas, despidos y deudas pagados, y la caja. */
export const alCerrar = (mundo: Mundo, e: Empresa) => Math.round(e.caja + material(mundo, e) - e.empleados * costeDespido(mundo, e) - (e.deuda?.pendiente ?? 0));
/** Lo que pagaría alguien por ella: varios años de beneficio, si los hay sin contar tu trabajo. */
export function ofertaEmpresa(mundo: Mundo, e: Empresa): number {
  const anios = e.historial.slice(-3), media = anios.length < 2 ? 0 : anios.reduce((n, h) => n + h.beneficio, 0) / anios.length;
  return Math.round(Math.max(alCerrar(mundo, e), e.caja - (e.deuda?.pendiente ?? 0) + Math.max(0, media - (e.director ? 0 : rentaEn(mundo, e.ciudadId, 19_000))) * (1.8 + e.fama / 50)) / 100) * 100;
}
export const valorTuParte = (mundo: Mundo, e: Empresa) => Math.round(Math.max(0, ofertaEmpresa(mundo, e)) * parteEmpresa(e));
export const valorEmpresas = (mundo: Mundo) => mundo.datos.empresas.tuyas.reduce((n, e) => n + valorTuParte(mundo, e), 0);

const colchon = (mundo: Mundo, e: Empresa) => fichaDe(mundo, e).inversion * 0.12 * e.locales;
/** Lo prestado no se reparte: primero hay que poder devolverlo. */
const repartible = (mundo: Mundo, e: Empresa) => Math.max(0, e.caja - colchon(mundo, e) - (e.deuda?.pendiente ?? 0)) * REPARTOS[e.reparto].parte;
/** Lo que cobrarías este año si todo va como se espera. */
export function lineasEmpresas(mundo: Mundo): Linea[] {
  const total = Math.round(mundo.datos.empresas.tuyas.reduce((n, e) => n + repartible(mundo, { ...e, caja: e.caja + cuentasEmpresa(mundo, e).beneficio }) * parteEmpresa(e), 0));
  return total ? [{ concepto: 'Tus empresas', importe: total }] : [];
}
/** Un grupo entero, sumado. `tuyo` es lo que te corresponde de su valor. */
export function cuentasGrupo(mundo: Mundo, grupo: number) {
  const suyas = mundo.datos.empresas.tuyas.filter((e) => e.grupo === grupo), suma = (de: (e: Empresa) => number) => suyas.reduce((n, e) => n + de(e), 0);
  return { empresas: suyas, valor: suma((e) => Math.max(0, ofertaEmpresa(mundo, e))), tuyo: suma((e) => valorTuParte(mundo, e)), ventas: suma((e) => e.historial.at(-1)?.ventas ?? 0), beneficio: suma((e) => e.historial.at(-1)?.beneficio ?? 0), empleados: suma((e) => e.empleados), caja: suma((e) => e.caja), deuda: suma((e) => e.deuda?.pendiente ?? 0) };
}

// ---------- Directores ----------

const porGestion = (gestion: number, experiencia: number) => 13_000 + gestion * 230 + experiencia * 70;
/** Llevar una tienda no se paga como llevar una cadena de hoteles. */
const tamano = (tipo: string, locales: number) => limitar((negocioPorId(tipo).mercado * locales / 250_000) ** 0.3, 0.7, 2.5);
export function crearDirector(mundo: Mundo, azar: Azar, ciudadId = protagonista(mundo).ciudadId): Director {
  const { paisId } = ciudadPorId(ciudadId), cultura = sortearCultura(azar, paisId, ciudadId), sexo: Sexo = azar.ocurre(0.5) ? 'hombre' : 'mujer', edad = azar.entero(29, 58);
  const gestion = Math.round(limitar(52 + azar.normal(17), 12, 97)), experiencia = Math.round(limitar((edad - 25) * 2.4 + azar.normal(8), 3, 95)), fiabilidad = Math.round(limitar(64 + azar.normal(18), 8, 98));
  return { nombre: `${sortearNombre(azar, nombresDe(cultura, sexo, mundo.anio - edad))} ${sortearApellidos(azar, cultura, sexo).split(' ')[0]}`, sexo, nacido: mundo.anio - edad, gestion, experiencia, fiabilidad, sueldo: redondo(rentaEn(mundo, ciudadId, porGestion(gestion, experiencia))), desde: mundo.anio };
}
/** Lo que cobraría un candidato en esa empresa: donde se gana más, pide más. */
export const sueldoDirector = (mundo: Mundo, d: Director, e: Pick<Empresa, 'tipo' | 'ciudadId' | 'locales'>) => redondo(rentaEn(mundo, e.ciudadId, porGestion(d.gestion, d.experiencia) * tamano(e.tipo, e.locales)));
export function nombrarDirector(ctx: Contexto, e: Empresa, d = crearDirector(ctx.mundo, ctx.azar, e.ciudadId)) {
  e.director = { ...d, sueldo: sueldoDirector(ctx.mundo, d, e), desde: ctx.mundo.anio };
}

// ---------- Propietarios ----------

/** Da a cada socio lo suyo. Un número negativo es lo que ponen. */
export function darSocios(mundo: Mundo, e: Empresa, total: number) {
  for (const s of e.socios) { const r = s.id && mundo.datos.riqueza[s.id]; if (r) r.ahorros = Math.max(0, Math.round(r.ahorros + total * s.parte)); }
}
/** Pasa parte del capital de unas manos a otras. `de` y `a` son socios; sin ellos, eres tú. */
export function traspasarParte(e: Empresa, parte: number, de: Socio | null, a: Omit<Socio, 'parte'> | null) {
  const cuanto = Math.min(parte, de ? de.parte : parteEmpresa(e));
  if (de) de.parte = partes(de.parte - cuanto);
  if (a) {
    const ya = e.socios.find((s) => s.nombre === a.nombre && s.id === a.id);
    if (ya) ya.parte = partes(ya.parte + cuanto); else e.socios.push({ id: a.id, nombre: a.nombre, parte: partes(cuanto) });
  }
  e.socios = e.socios.filter((s) => s.parte > 0.0005);
}
/** Alguien pone dinero en la empresa a cambio de una parte: los demás bajan en proporción. */
export function ampliarCapital(e: Empresa, importe: number, parte: number, quien: Omit<Socio, 'parte'> | null) {
  for (const s of e.socios) s.parte = partes(s.parte * (1 - parte));
  e.caja += Math.round(importe);
  if (quien) traspasarParte(e, parte, null, quien);
}
export function crearInversor(mundo: Mundo, azar: Azar, ciudadId: string): Omit<Socio, 'parte'> {
  const { paisId } = ciudadPorId(ciudadId), cultura = sortearCultura(azar, paisId, ciudadId), sexo: Sexo = azar.ocurre(0.5) ? 'hombre' : 'mujer';
  return { id: null, nombre: `${sortearNombre(azar, nombresDe(cultura, sexo, mundo.anio - 50))} ${sortearApellidos(azar, cultura, sexo).split(' ')[0]}` };
}
/** Quien muere o desaparece de tu vida deja su parte a su familia: sigue habiendo socio, pero ya no es alguien que conozcas. */
export function socioDesconocido(mundo: Mundo, id: string) {
  for (const e of mundo.datos.empresas.tuyas) for (const s of e.socios) if (s.id === id) { s.id = null; s.nombre = `la familia de ${s.nombre}`; }
}

// ---------- Qué se puede hacer ----------

/** Quien ha sido condenado por esto no puede llevar un negocio mientras duren sus antecedentes. */
const DE_DINERO = ['economicos', 'estafas', 'empresas'];
const general = (mundo: Mundo): string | null =>
  protagonista(mundo).fallecimiento ? 'Esta vida ha terminado' : edadDe(mundo, protagonista(mundo)) < 18 ? 'Podrás llevar un negocio a los 18 años'
    : mundo.datos.sucesos.pendiente ? 'Antes tienes que tomar la decisión pendiente' : null;
const falta = (mundo: Mundo, importe: number) => (mundo.datos.dinero.efectivo < importe ? `Necesitas ${enMoneda(mundo, importe)}` : null);
export const mandar = (mundo: Mundo, e: Empresa) => general(mundo) ?? (mandas(e) ? null : 'Con menos de la mitad no decides tú');

/** `suya`: la parte del capital que ponen los socios. */
export function motivoNoAbrir(mundo: Mundo, tipo: string, suya: boolean | number, { director = false, ciudadId, extra = 0, tamano }: { director?: boolean; ciudadId?: string; extra?: number; tamano?: number } = {}): string | null {
  const comun = general(mundo), yo = protagonista(mundo), f = negocioEn(mundo, tipo, ciudadId, tamano), fuera = motivoPrision(mundo) ?? motivoAntecedentes(mundo, 2, DE_DINERO);
  if (comun ?? fuera) return comun ?? fuera;
  if (!director) {
    if (edadDe(mundo, yo) > 72) return 'A tu edad necesitas a alguien que lo dirija';
    if (ciudadId && ciudadId !== yo.ciudadId) return 'Fuera de tu ciudad necesitas a alguien que lo dirija';
    const { titulos } = tusTitulos(mundo);
    if (f.pide && !TITULOS.some((x) => titulos.includes(x.id) && x.campo === f.pide!.campo && RANGO[x.nivel] >= RANGO[f.pide!.nivel])) return 'Te faltan los estudios que exige. Con un director no hacen falta';
  }
  return falta(mundo, Math.round(f.inversion * (1 - (suya === true ? 0.5 : Number(suya)))) + extra);
}
const ANIOS_REFUNDAR = 8;
/** Con lo aprendido y material de segunda mano, volver cuesta la mitad. */
export const costeRefundar = (mundo: Mundo, tipo: string) => Math.round((negocioEn(mundo, tipo).inversion * 0.5) / 100) * 100;
export function motivoNoRefundar(mundo: Mundo, nombre: string): string | null {
  const p = mundo.datos.empresas.pasadas.findLast((x) => x.nombre === nombre && x.fin !== 'venta');
  return !p ? 'No tienes nada que recuperar' : mundo.anio - p.hasta > ANIOS_REFUNDAR ? 'Ha pasado demasiado tiempo' : motivoNoAbrir(mundo, p.tipo, 0.5);
}
function refundar(ctx: Contexto, nombre: string) {
  const { mundo } = ctx, d = mundo.datos.empresas, no = motivoNoRefundar(mundo, nombre), p = d.pasadas.findLast((x) => x.nombre === nombre && x.fin !== 'venta');
  exigir(no);
  const coste = costeRefundar(mundo, p!.tipo), yo = protagonista(mundo);
  d.pasadas = d.pasadas.filter((x) => x !== p);
  d.tuyas.push({
    id: d.siguiente++, tipo: p!.tipo, nombre, desde: mundo.anio, capital: coste, ciudadId: yo.ciudadId, socios: [], director: null, delega: false, empleados: 0, locales: 1, otras: [], rivales: 0, fama: 34,
    tiron: 1, contrato: null, caja: Math.round(coste * 0.4), deuda: null, precios: 'normales', publicidad: false, reparto: 'todo', puesto: coste, cobrado: 0, grupo: null, historial: [],
  });
  ctx.emitir('dinero.mueve', { concepto: 'Dinero para tus empresas', importe: -coste });
  ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: 9 });
  ctx.emitir('persona.aprende', { personaId: yo.id, atributos: { disciplina: 1 } });
  ctx.emitir('diario.anotar', { texto: `Has vuelto a abrir ${nombre} desde cero. Mismo letrero, local más pequeño y ninguna deuda.`, importante: true, tipo: 'dinero' });
}
/** Quién aceptaría entrar: gente cercana, adulta y con ahorros. */
export const posiblesSocios = (mundo: Mundo, tipo: string, parte = 0.5, tamano?: number): string[] => {
  const pone = negocioEn(mundo, tipo, undefined, tamano).inversion * parte, { con } = mundo.datos.vinculos;
  return Object.keys(con).filter((id) => {
    const p = persona(mundo, id), edad = edadDe(mundo, p);
    return !p.fallecimiento && edad >= 18 && edad < 66 && con[id]!.cercania >= 55 && (esMiPareja(mundo, id) || esFamilia(mundo, id) || amistades(mundo).includes(id)) && (mundo.datos.riqueza[id]?.ahorros ?? 0) >= pone;
  }).sort((a, b) => con[b]!.cercania - con[a]!.cercania);
};
/** Abrir en otra ciudad cuesta más; en otro país, todavía más. */
export function costeAmpliar(mundo: Mundo, e: Empresa, ciudadId = e.ciudadId): number {
  const lejos = ciudadId === e.ciudadId ? 1 : ciudadPorId(ciudadId).paisId === ciudadPorId(e.ciudadId).paisId ? 1.15 : 1.45;
  return Math.round(negocioEn(mundo, e.tipo, ciudadId, e.tamano).inversion * 0.6 * lejos);
}
export function motivoNoAmpliar(mundo: Mundo, e: Empresa, ciudadId = e.ciudadId): string | null {
  const comun = mandar(mundo, e);
  if (comun) return comun;
  if (e.historial.length < 2) return 'Espera a llevar dos años abierto';
  if (ciudadId !== e.ciudadId && !e.director) return 'Para crecer fuera necesitas un director';
  return e.caja < costeAmpliar(mundo, e, ciudadId) ? `La empresa necesita ${enMoneda(mundo, costeAmpliar(mundo, e, ciudadId))} en caja` : null;
}
export const motivoNoReducir = (mundo: Mundo, e: Empresa) => mandar(mundo, e) ?? (e.locales < 2 ? 'Solo tiene un local' : null);
export const motivoNoAportar = (mundo: Mundo, importe: number, e?: Empresa) => general(mundo) ?? (e?.socios.length ? 'Con socios, todos tendríais que poner a la vez' : importe > 0 && mundo.datos.dinero.efectivo >= importe ? null : 'No tienes tanto dinero');
export const motivoNoCerrar = (mundo: Mundo, e: Empresa) => mandar(mundo, e);
/** Vender tu parte siempre se puede; la empresa entera, solo si mandas. */
export const motivoNoVender = (mundo: Mundo, _e: Empresa) => general(mundo);
export const motivoNoDirigir = (mundo: Mundo, e: Empresa, quitar = false) => mandar(mundo, e) ?? (quitar && e.ciudadId !== protagonista(mundo).ciudadId ? 'Está en otra ciudad: no puedes llevarla tú' : quitar && !e.director ? 'Ya la llevas tú' : null);

export const PLAZO_EMPRESA = 7;
export const interesEmpresa = (mundo: Mundo) => Math.round((mundo.datos.mercado.interes + 0.035) * 1000) / 1000;
/** Lo máximo que le prestarían: ni más de lo que vale ni más de tres años de beneficio. */
export function topeEmpresa(mundo: Mundo, e: Empresa): number {
  const anios = e.historial.slice(-3), media = anios.length ? anios.reduce((n, h) => n + h.beneficio, 0) / anios.length : 0;
  return Math.max(0, Math.floor((Math.min(Math.max(0, ofertaEmpresa(mundo, e)) * 0.7, media * 3) * (vacasFlacas(mundo) ? 0.7 : 1) - (e.deuda?.pendiente ?? 0)) / 100) * 100);
}
export const motivoNoPrestarle = (mundo: Mundo, e: Empresa, importe: number) => mandar(mundo, e) ?? (topeEmpresa(mundo, e) < 100 ? 'El banco quiere ver antes beneficios' : !(importe >= 100) || importe > topeEmpresa(mundo, e) ? `Como mucho le prestan ${enMoneda(mundo, topeEmpresa(mundo, e))}` : null);

/** Lo que te daría un inversor por una parte. */
export const precioParte = (mundo: Mundo, e: Empresa, parte: number, factor = 0.95) => Math.round(Math.max(0, ofertaEmpresa(mundo, e)) * parte * factor);
export const motivoNoCeder = (mundo: Mundo, e: Empresa, parte: number) => general(mundo) ?? (!(parte > 0) || parte >= parteEmpresa(e) ? 'No tienes tanta parte' : precioParte(mundo, e, parte) < 100 ? 'Ahora nadie pagaría nada por ella' : null);
export const motivoNoRecomprar = (mundo: Mundo, e: Empresa, socio: number) => { const s = e.socios[socio]; return general(mundo) ?? (!s ? 'Ese socio ya no está' : s.id && (mundo.datos.vinculos.con[s.id]?.cercania ?? 50) > 80 && s.parte >= 0.4 ? `${s.nombre} no quiere vender` : falta(mundo, precioParte(mundo, e, s.parte, 1.12))); };
export const motivoNoComprarEmpresa = (mundo: Mundo, o: EnVenta) => general(mundo) ?? motivoPrision(mundo) ?? motivoAntecedentes(mundo, 2, DE_DINERO) ?? falta(mundo, o.precio);

const suya = (mundo: Mundo, id: number) => {
  const e = mundo.datos.empresas.tuyas.find((x) => x.id === id);
  if (!e) throw new Error('Ese negocio no es tuyo');
  return e;
};
const exigir = (motivo: string | null) => { if (motivo) throw new Error(motivo); };

/** Consecuencia de algo que ha hecho la empresa. */
export function cambioEnEmpresa(e: Empresa, { fama = 0, clientes = 1, caja = 0 }: { fama?: number; clientes?: number; caja?: number }) {
  e.caja += Math.round(caja);
  e.fama = Math.round(limitar(e.fama + fama));
  e.tiron = Math.round(limitar(e.tiron * clientes, 0.25, 3) * 1000) / 1000;
}
export const tuEmpresa = suya;

// ---------- Lo que le pasa a una empresa ----------

const COMISION_VENTA = 0.03;
/** Deja de ser tuya. Devuelve tu parte del total. En una quiebra no se responde con lo de casa. */
export function soltarEmpresa(mundo: Mundo, e: Empresa, total: number, fin: 'venta' | 'cierre' | 'quiebra'): { tuyo: number } {
  const d = mundo.datos.empresas, reparte = fin === 'quiebra' ? Math.max(0, total) : total;
  darSocios(mundo, e, Math.max(0, reparte));
  d.tuyas = d.tuyas.filter((x) => x !== e);
  d.pasadas.push({ nombre: e.nombre, tipo: e.tipo, desde: e.desde, hasta: mundo.anio, fin });
  return { tuyo: Math.round(reparte * parteEmpresa(e)) };
}
export function terminar(ctx: Contexto, e: Empresa, fin: 'venta' | 'cierre' | 'quiebra', precio?: number) {
  const { mundo } = ctx, parte = parteEmpresa(e), total = precio ?? (fin === 'venta' ? Math.round(ofertaEmpresa(mundo, e) * (1 - COMISION_VENTA)) : alCerrar(mundo, e));
  const { tuyo } = soltarEmpresa(mundo, e, total, fin);
  ctx.emitir('dinero.mueve', { concepto: fin === 'venta' ? 'Venta de una empresa' : 'Cierre de una empresa', importe: tuyo });
  const anios = mundo.anio - e.desde, tiempo = anios < 1 ? 'antes de cumplir un año' : anios === 1 ? 'después de un año' : `después de ${anios} años`;
  ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: fin === 'venta' ? (tuyo > e.puesto ? 8 : 0) : fin === 'cierre' ? -5 : parte >= 0.5 ? -12 : -5 });
  if (fin === 'quiebra') {
    for (const s of e.socios) if (s.id) ctx.emitir('vinculo.cambia', { personaId: s.id, cercania: -16 });
    if (parte >= 0.5) {
      ctx.emitir('reputacion.cambia', { puntos: -5 }); ctx.emitir('dinero.historial', { puntos: -10 }); ctx.emitir('estres.cambia', { puntos: 8 });
      const coste = costeRefundar(mundo, e.tipo), impide = motivoNoAbrir({ ...mundo, datos: { ...mundo.datos, dinero: { ...mundo.datos.dinero, efectivo: mundo.datos.dinero.efectivo + tuyo }, sucesos: { ...mundo.datos.sucesos, pendiente: null } } }, e.tipo, 0.5);
      if (!impide || /^Necesitas/.test(impide)) ctx.emitir('decision.plantear', {
        origen: 'empresas', sucesoId: `refundar:${e.nombre}`, espera: true, texto: `${e.nombre} ha quebrado. Has entregado las llaves y sobre la mesa quedan el letrero y una libreta con todo lo que has aprendido.`,
        opciones: [
          { id: 'si', texto: 'Empezar de cero con el mismo nombre', detalle: `Un local pequeño y sin personal: ${enMoneda(mundo, coste)}`, ...(impide && { no: impide }) },
          { id: 'luego', texto: 'Ahora no', detalle: `Podrás volver a levantarla durante ${ANIOS_REFUNDAR} años` },
        ],
      });
    }
  }
  ctx.emitir('diario.anotar', {
    texto: fin === 'venta' ? `Has vendido ${parte < 1 ? 'tu parte de ' : ''}${e.nombre} ${tiempo}. Te llevas ${enMoneda(mundo, tuyo)}.` : fin === 'cierre' ? `Has cerrado ${e.nombre} ${tiempo}. Has bajado la persiana despacio.`
      : `${e.nombre} ha quebrado ${tiempo}. ${tuyo > 0 ? `Has recuperado ${enMoneda(mundo, tuyo)} de lo que pusiste.` : 'Las deudas se quedan en la empresa, pero lo que pusiste se ha perdido.'}`,
    importante: true, tipo: 'dinero',
  });
}
/** Un local más, aquí o en otro sitio. */
export function crecer(ctx: Contexto, e: Empresa, ciudadId = e.ciudadId, solo = false) {
  const { mundo } = ctx, f = fichaDe(mundo, e);
  e.caja -= costeAmpliar(mundo, e, ciudadId);
  e.locales += 1;
  e.empleados += Math.max(1, Math.round((f.mercado * 0.5 * e.tiron) / f.porPersona));
  const fuera = ciudadId !== e.ciudadId, ya = e.otras.find((x) => x.ciudadId === ciudadId);
  if (ya) ya.locales += 1; else if (fuera) e.otras.push({ ciudadId, locales: 1 });
  if (!solo) ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 6 });
  ctx.emitir('diario.anotar', { texto: fuera ? `${e.nombre} abre en ${ciudadPorId(ciudadId).nombre}${ya ? ' otra vez' : ''}. Ya son ${e.locales}.` : `${e.nombre} crece: ya ${e.locales === 2 ? 'son dos' : `son ${e.locales}`}.${solo ? ' Ha sido cosa de quien la dirige.' : e.director ? '' : ' No puedes estar en todos a la vez, y se nota.'}`, importante: !solo || fuera, menor: solo && !fuera, tipo: 'dinero' });
}
export function encoger(ctx: Contexto, e: Empresa, solo = false) {
  const { mundo } = ctx, ultima = e.otras.at(-1), manda = Math.max(1, Math.round(e.empleados / e.locales));
  if (ultima && --ultima.locales < 1) e.otras.pop();
  e.locales -= 1;
  const fuera = Math.min(e.empleados, manda);
  e.empleados -= fuera;
  e.caja += Math.round(fichaDe(mundo, e).inversion * 0.1) - fuera * costeDespido(mundo, e);
  ctx.emitir('diario.anotar', { texto: `${e.nombre} cierra un local y se queda con ${e.locales}.`, menor: solo, tipo: 'dinero' });
}

function pasarAnio(ctx: Contexto, e: Empresa): number {
  const { mundo, azar } = ctx, yo = mundo.protagonistaId, f = fichaDe(mundo, e), c0 = caracterDe(mundo, yo), { atributos, habilidades } = c0, d = e.director;
  if (e.contrato && e.contrato.hasta < mundo.anio) {
    e.contrato = null;
    ctx.emitir('diario.anotar', { texto: `Se ha acabado el contrato grande que tenía ${e.nombre}.`, menor: true, tipo: 'dinero' });
  }
  e.tiron = Math.round(limitar(e.tiron * Math.exp(azar.normal(0.05) + (d ? (d.gestion - 55) / 2500 : suerteDe(mundo) * 0.015)) * (azar.ocurre(0.05) ? 0.84 : 1), 0.25, 3) * 1000) / 1000;
  const suerte = Math.exp(azar.normal(ALTIBAJOS)), espera = previsionDe(mundo, e).beneficio, c = cuentasEmpresa(mundo, e, suerte);
  e.informe = informar(mundo, e, c, suerte, espera);
  e.historial = [...e.historial, { anio: mundo.anio, ventas: c.ventas, beneficio: c.beneficio }].slice(-12);
  e.caja += c.beneficio;
  if (e.deuda) {
    const paga = Math.min(e.deuda.pendiente, Math.max(0, e.deuda.cuota - c.intereses));
    e.caja -= paga;
    e.deuda.pendiente = Math.round(e.deuda.pendiente - paga);
    if (e.deuda.pendiente < 50) e.deuda = null;
  }
  // Donde se gana dinero acaba llegando competencia.
  e.rivales = Math.round(limitar(e.rivales + (40 - e.rivales) * 0.12 + (c.beneficio > c.ventas * 0.15 ? 2 : -1) + azar.normal(6), 5, 95));
  const quien = d ? 32 + d.gestion * 0.34 + d.experiencia * 0.1 : 34 + atributos[f.atributo] * 0.3 + (f.habilidad ? (habilidades[f.habilidad] ?? 0) * 0.12 : 0) + (soltura(c0, 'negocios') - 20) * 0.22 + porRasgos(mundo, yo, 'negocio') + atencion(mundo) * 10;
  const caro = efectoOferta(mundo, e).encarece, meta = quien + efectoEquipo(e).fama + (c.faltanManos ? -9 : 0) + PRECIOS[e.precios].fama * 3 + calidadDe(e).fama + (caro > 1 ? -28 : -10) * (caro - 1) - Math.min(14, (e.locales - 1) * (d ? 0.8 : 1.5));
  e.fama = Math.round(limitar(e.fama + (meta - e.fama) * 0.3 + azar.normal(4) + efectoMedios(e).fama));
  pasaCompetencia(ctx, e);
  const saca = Math.round(repartible(mundo, e)), parte = parteEmpresa(e);
  e.caja -= saca;
  darSocios(mundo, e, saca);
  for (const s of e.socios) if (s.id) ctx.emitir('vinculo.cambia', { personaId: s.id, cercania: c.beneficio > 0 ? 2 : -5 });
  ctx.emitir('persona.efecto', { personaId: yo, felicidad: (c.beneficio < 0 ? -5 : c.beneficio > rentaEn(mundo, e.ciudadId, 30_000) ? 3 : 1) * (d ? 0.4 : 1) });
  ctx.emitir('persona.aprende', { personaId: yo, atributos: { disciplina: d ? 0.2 : 0.6, carisma: d ? 0.1 : 0.3 }, habilidad: ['negocios', d ? 1 : 3.2], pista: d ? 0.3 : 1 });
  if (e.empleados && !d) ctx.emitir('persona.aprende', { personaId: yo, habilidad: ['liderazgo', 1.8], pista: 0.5 });
  const primera = e.historial.length === 1;
  ctx.emitir('diario.anotar', { texto: `${e.nombre} ha ${c.beneficio >= 0 ? `ganado ${enMoneda(mundo, c.beneficio)}` : `perdido ${enMoneda(mundo, -c.beneficio)}`} este año.${primera ? ' El primero nunca se olvida.' : ''}`, menor: !primera, tipo: 'dinero' });
  if (d) {
    d.experiencia = Math.min(98, d.experiencia + 1);
    if (mundo.anio - d.nacido >= 67) {
      const sigue = e.delega || !mandas(e) || e.ciudadId !== protagonista(mundo).ciudadId;
      e.director = null;
      if (sigue) nombrarDirector(ctx, e);
      ctx.emitir('diario.anotar', { texto: `${d.nombre} se jubila y deja la dirección de ${e.nombre}. ${sigue ? `Le sustituye ${e.director!.nombre}.` : 'De momento la llevas tú.'}`, tipo: 'dinero' });
    }
  }
  if (e.director && (e.delega || !mandas(e))) autogestion(ctx, e, c);
  return Math.round(saca * parte);
}

/** Lo que hay en venta este año, entero o en parte. */
function ponerEnVenta(ctx: Contexto) {
  const { mundo, azar } = ctx, d = mundo.datos.empresas, yo = protagonista(mundo), { ciudades } = paisDe(mundo);
  const usados = new Set([...d.tuyas, ...d.pasadas].map((x) => x.nombre));
  d.venta = Array.from({ length: 6 }, (_, i) => {
    const f = azar.elegir(NEGOCIOS), ciudadId = azar.ocurre(0.65) ? yo.ciudadId : azar.elegir(ciudades).id, locales = azar.ocurre(0.3) ? azar.entero(2, 7) : 1;
    const nombre = f.nombres.find((n) => !usados.has(n)) ?? `${f.nombres[0]!} ${sortearApellidos(azar, sortearCultura(azar, yo.paisId, ciudadId), 'hombre').split(' ')[0]}`, desde = mundo.anio - azar.entero(4, 30);
    usados.add(nombre);
    const e: Empresa = {
      id: d.siguiente++, tipo: f.id, nombre, desde, capital: negocioEn(mundo, f.id, ciudadId).inversion, ciudadId, socios: [], director: crearDirector(mundo, azar, ciudadId), delega: true, empleados: 0, locales, otras: [], fama: azar.entero(35, 72), rivales: azar.entero(20, 65),
      tiron: Math.round(limitar(Math.exp(azar.normal(0.28) + 0.22), 0.6, 2.6) * 1000) / 1000, contrato: null, caja: 0, deuda: null, precios: 'normales', publicidad: false, reparto: 'todo', puesto: 0, cobrado: 0, grupo: null, historial: [],
    };
    e.director!.sueldo = sueldoDirector(mundo, e.director!, e);
    e.empleados = plantillaIdeal(mundo, e);
    e.caja = Math.round(colchon(mundo, e));
    for (let a = 3; a > 0; a--) { const c = cuentasEmpresa(mundo, e, Math.exp(azar.normal(ALTIBAJOS))); e.historial.push({ anio: mundo.anio - a, ventas: c.ventas, beneficio: c.beneficio }); }
    if (e.historial.at(-1)!.beneficio < 0 && azar.ocurre(0.5)) e.deuda = { pendiente: Math.round(e.capital * 0.2), cuota: Math.round(e.capital * 0.04), interes: interesEmpresa(mundo) };
    const parte = i % 2 ? azar.elegir([0.1, 0.2, 0.25, 0.3, 0.4]) : 1;
    if (parte < 1) e.socios = [{ ...crearInversor(mundo, azar, ciudadId), parte: partes(1 - parte) }];
    return { id: d.siguiente++, parte, precio: redondo(Math.max(e.capital * 0.25, ofertaEmpresa(mundo, e)) * parte * (1.02 + azar.decimal() * 0.25)), e };
  }).sort((a, b) => a.precio - b.precio);
}

export const empresas: Sistema = {
  id: 'empresas',
  propio: true,

  iniciar: ({ mundo }) => void (mundo.datos.empresas = { tuyas: [], siguiente: 1, grupos: [], venta: [], candidatos: [], pasadas: [] }),

  olvida({ mundo }, id) { socioDesconocido(mundo, id); },

  anual(ctx) {
    const { mundo, azar } = ctx, d = mundo.datos.empresas, yo = protagonista(mundo);
    if (yo.fallecimiento) return;
    if (edadDe(mundo, yo) >= 18) { d.candidatos = Array.from({ length: 4 }, () => crearDirector(mundo, azar)); ponerEnVenta(ctx); }
    if (!d.tuyas.length) return;
    let total = 0;
    for (const e of d.tuyas) total += e.cobrado = pasarAnio(ctx, e);
    if (total) ctx.emitir('dinero.mueve', { concepto: 'Tus empresas', importe: total });

    for (const e of [...d.tuyas]) if (e.caja < -fichaDe(mundo, e).inversion * 0.35 * e.locales - rentaEn(mundo, e.ciudadId, 4000)) terminar(ctx, e, 'quiebra');
    const apurada = d.tuyas.find((e) => e.caja < 0 && mandas(e));
    if (apurada && edadDe(mundo, yo) >= 18) {
      const pone = Math.round((-apurada.caja * parteEmpresa(apurada)) / 100) * 100 + 500;
      return ctx.emitir('decision.plantear', {
        origen: 'empresas', sucesoId: `rescate:${apurada.id}`, texto: `${apurada.nombre} se ha quedado sin dinero y debe facturas.`,
        opciones: [...(mundo.datos.dinero.efectivo > pone ? [{ id: 'poner', texto: `Poner ${enMoneda(mundo, pone)} de tu bolsillo` }] : []), { id: 'aguantar', texto: 'Aguantar un año más' }, ...(apurada.locales > 1 ? [{ id: 'encoger', texto: 'Cerrar un local y recortar plantilla' }] : []), { id: 'cerrar', texto: alCerrar(mundo, apurada) < 0 ? 'Declararla en quiebra' : 'Cerrar' }],
      });
    }
    if (!d.tuyas.length || edadDe(mundo, yo) < 18 || !azar.ocurre(Math.min(0.5, 0.33 + d.tuyas.length * 0.03))) return;
    // Los problemas del día a día solo llegan a tu mesa si nadie los resuelve por ti.
    if (azar.ocurre(0.5) && asuntoDelAnio(ctx)) return;
    const mias = d.tuyas.filter((e) => mandas(e) && !(e.director && e.delega));
    if (!mias.length) return void asuntoDelAnio(ctx);
    const e = azar.elegir(mias), dilema = azar.elegir(DILEMAS.filter((x) => !x.empleados || e.empleados));
    ctx.emitir('decision.plantear', { origen: 'empresas', sucesoId: `${dilema.id}:${e.id}`, texto: dilema.texto.replaceAll('{negocio}', e.nombre), opciones: dilema.opciones.map(([texto], i) => ({ id: `o${i}`, texto })) });
  },

  escucha: {
    /** Lo de un socio pasa a sus hijos o a su pareja. Si uno eres tú, esa parte se suma a la tuya. */
    'persona.fallece'(ctx, { personaId }) {
      const { mundo } = ctx;
      for (const e of mundo.datos.empresas.tuyas) {
        const s = e.socios.find((x) => x.id === personaId);
        if (!s) continue;
        const adultos = hijosDe(mundo, personaId).filter((p) => !p.fallecimiento && edadDe(mundo, p) >= 18), p = parejaActual(mundo, personaId), otro = p && persona(mundo, elOtro(p, personaId));
        const van = adultos.length ? adultos : otro && !otro.fallecimiento ? [otro] : [];
        if (!van.length) { socioDesconocido(mundo, personaId); continue; }
        e.socios = e.socios.filter((x) => x !== s);
        for (const h of van) {
          if (h.id === mundo.protagonistaId) continue;
          const ya = e.socios.find((x) => x.id === h.id);
          if (ya) ya.parte += s.parte / van.length; else e.socios.push({ id: h.id, nombre: nombreCompleto(h), parte: s.parte / van.length });
        }
        ctx.emitir('diario.anotar', { texto: van.some((h) => h.id === mundo.protagonistaId) ? `Has heredado una parte de ${e.nombre}: ya es tuyo el ${Math.round(parteEmpresa(e) * 100)} %.` : `La parte que ${s.nombre} tenía en ${e.nombre} ha pasado a su familia.`, tipo: 'dinero' });
      }
    },
    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) {
      if (origen !== 'empresas') return;
      if (sucesoId.startsWith('refundar:')) {
        if (opcionId !== 'si') return;
        // Entre la quiebra y la respuesta puede haber cambiado algo.
        const no = motivoNoRefundar(ctx.mundo, sucesoId.slice(9));
        return no ? ctx.emitir('diario.anotar', { texto: `Querías volver a levantar ${sucesoId.slice(9)}, pero ahora mismo no puedes. ${no}.`, menor: true }) : refundar(ctx, sucesoId.slice(9));
      }
      const { mundo, azar } = ctx, [que, id] = sucesoId.split(':'), e = mundo.datos.empresas.tuyas.find((x) => x.id === Number(id));
      if (!e) return;
      if (que === 'rescate') {
        if (opcionId === 'cerrar') return terminar(ctx, e, alCerrar(mundo, e) < 0 ? 'quiebra' : 'cierre');
        if (opcionId === 'encoger') return encoger(ctx, e);
        if (opcionId === 'aguantar') return ctx.emitir('diario.anotar', { texto: `Has decidido que ${e.nombre} aguante. Los proveedores esperan, de momento.`, menor: true, tipo: 'dinero' });
        const parte = parteEmpresa(e), pone = Math.round((-e.caja * parte) / 100) * 100 + 500;
        darSocios(mundo, e, -pone / parte);
        e.caja += Math.round(pone / parte);
        e.puesto += pone;
        ctx.emitir('dinero.mueve', { concepto: 'Dinero para tus empresas', importe: -pone });
        return ctx.emitir('diario.anotar', { texto: `Has puesto ${enMoneda(mundo, pone)} para que ${e.nombre} siga abierto.`, tipo: 'dinero' });
      }
      if (responderAsunto(ctx, e, que!, opcionId)) return;
      const opcion = DILEMAS.find((x) => x.id === que)?.opciones[Number(opcionId.slice(1))];
      if (!opcion) return;
      const r = azar.elegirPorPeso(opcion.slice(1) as Extract<(typeof opcion)[number], object>[]);
      e.caja += Math.round((r.caja ?? 0) * fichaDe(mundo, e).mercado * e.locales);
      e.fama = limitar(e.fama + (r.fama ?? 0));
      e.tiron = Math.round(e.tiron * (r.clientes ?? 1) * 1000) / 1000;
      if (r.animo) ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: r.animo });
      ctx.emitir('diario.anotar', { texto: r.texto, decision: DILEMAS.find((x) => x.id === que)!.texto.replaceAll('{negocio}', e.nombre), tipo: 'dinero' });
    },

    'empresa.refundar': (ctx, { nombre }) => refundar(ctx, nombre),
    'empresa.abrir'(ctx, { tipo, nombre, socios, director = null, ciudadId, extra = 0, cocina, tamano = NORMAL }) {
      const { mundo, azar } = ctx, d = mundo.datos.empresas, yo = protagonista(mundo), sede = ciudadId ?? yo.ciudadId, f = negocioEn(mundo, tipo, sede, tamano), suyo = partes(socios.reduce((n, s) => n + s.parte, 0)), dirige = director === null ? null : d.candidatos[director];
      exigir(!TAMANOS[tamano] ? 'Ese tamaño no existe' : dirige === undefined ? 'Esa persona ya ha encontrado otro trabajo' : !(suyo >= 0 && suyo < 1) || !(extra >= 0) || new Set(socios.map((s) => s.id)).size < socios.length ? 'Ese reparto no es posible' : motivoNoAbrir(mundo, tipo, suyo, { director: !!dirige, ciudadId: sede, extra, tamano }));
      for (const s of socios) if (!(s.parte > 0) || !posiblesSocios(mundo, tipo, s.parte, tamano).includes(s.id)) throw new Error('Esa persona no puede entrar en el negocio');
      const pones = Math.round(f.inversion * (1 - suyo)) + Math.round(extra), limpioNombre = nombre.replace(/[{}[\]|<>]/g, '').trim().slice(0, 30) || f.nombres[0]!;
      const manos = Math.max(0, Math.round((f.mercado * 0.72) / f.porPersona - (dirige ? 0.6 : atencion(mundo, aTuCargo(mundo).length + 1))));
      const e: Empresa = {
        id: d.siguiente++, tipo, nombre: limpioNombre, desde: mundo.anio, capital: f.inversion + Math.round(extra), ciudadId: sede, socios: socios.map((s) => ({ id: s.id, nombre: persona(mundo, s.id).nombre, parte: partes(s.parte) })), director: null, delega: false, empleados: manos, locales: 1, otras: [], fama: 45, rivales: azar.entero(25, 60),
        // Casi todos son corrientes. Alguno, muy de vez en cuando, es extraordinario.
        tiron: Math.round(limitar(Math.exp(azar.normal(VARIEDAD) - 0.03), 0.35, 2.8) * 1000) / 1000, contrato: null,
        caja: Math.round(f.inversion * 0.25) + Math.round(extra), deuda: null, precios: 'normales', publicidad: false, reparto: 'todo', puesto: pones, cobrado: 0, grupo: null, historial: [], ...(cocina && tipo === 'restaurante' && { cocina }), ...(tamano !== NORMAL && { tamano }),
      };
      if (dirige) { nombrarDirector(ctx, e, dirige); d.candidatos = d.candidatos.filter((x) => x !== dirige); }
      d.tuyas.push(e);
      for (const s of socios) mundo.datos.riqueza[s.id]!.ahorros -= Math.round(f.inversion * s.parte);
      ctx.emitir('dinero.mueve', { concepto: 'Dinero para tus empresas', importe: -pones });
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: d.tuyas.length > 3 ? 4 : 10 });
      ctx.emitir('diario.anotar', { texto: `${socios.length === 1 ? '{persona} y tú habéis abierto' : socios.length ? 'Entre varios habéis abierto' : 'Has abierto'} un negocio: ${limpioNombre} (${f.nombre.toLowerCase()})${sede !== yo.ciudadId ? ` en ${ciudadPorId(sede).nombre}` : ''}. ${dirige ? `${dirige.nombre} lo llevará por ti.` : 'El primer cliente ha sido un vecino. El segundo, su madre.'}`, importante: true, tipo: 'dinero', ...(socios.length && { personas: socios.map((s) => s.id) }) });
    },

    'empresa.ajustar'(ctx, { id, empleados, ...resto }) {
      const { mundo } = ctx, e = suya(mundo, id);
      exigir(mandar(mundo, e) ?? (resto.delega && !e.director ? 'Antes necesita un director' : null));
      if (empleados !== undefined) {
        if (!Number.isInteger(empleados) || empleados < 0 || empleados > 20_000) throw new Error('Esa plantilla no es posible');
        // Despedir se paga de la caja.
        e.caja -= Math.max(0, e.empleados - empleados) * costeDespido(mundo, e);
        e.empleados = empleados;
      }
      Object.assign(e, resto);
      if (resto.precios) delete e.tarifas;
      if (resto.publicidad !== undefined) delete e.medios;
    },

    'empresa.aportar'(ctx, { id, importe }) {
      const { mundo } = ctx, e = suya(mundo, id);
      exigir(motivoNoAportar(mundo, importe, e));
      e.caja += Math.round(importe);
      e.puesto += Math.round(importe);
      ctx.emitir('dinero.mueve', { concepto: 'Dinero para tus empresas', importe: -Math.round(importe) });
    },

    'empresa.ampliar'(ctx, { id, ciudadId }) {
      const e = suya(ctx.mundo, id);
      exigir(motivoNoAmpliar(ctx.mundo, e, ciudadId));
      crecer(ctx, e, ciudadId);
    },
    'empresa.reducir'(ctx, { id }) { const e = suya(ctx.mundo, id); exigir(motivoNoReducir(ctx.mundo, e)); encoger(ctx, e); },

    'empresa.vender'(ctx, { id }) {
      const { mundo } = ctx, e = suya(mundo, id);
      exigir(motivoNoVender(mundo, e));
      if (!e.socios.length || mandas(e)) return terminar(ctx, e, 'venta');
      // Con menos de la mitad solo vendes lo tuyo: la empresa sigue sin ti.
      const parte = parteEmpresa(e), cobra = precioParte(mundo, e, parte), d = mundo.datos.empresas;
      d.tuyas = d.tuyas.filter((x) => x !== e);
      d.pasadas.push({ nombre: e.nombre, tipo: e.tipo, desde: e.desde, hasta: mundo.anio, fin: 'venta' });
      ctx.emitir('dinero.mueve', { concepto: 'Venta de una empresa', importe: cobra });
      ctx.emitir('diario.anotar', { texto: `Has vendido tu parte de ${e.nombre} por ${enMoneda(mundo, cobra)}.`, tipo: 'dinero' });
    },
    'empresa.cerrar'(ctx, { id }) {
      const e = suya(ctx.mundo, id);
      exigir(motivoNoCerrar(ctx.mundo, e));
      terminar(ctx, e, 'cierre');
    },

    'empresa.dirigir'(ctx, { id, candidato }) {
      const { mundo } = ctx, e = suya(mundo, id), d = mundo.datos.empresas, antes = e.director, nuevo = candidato === null ? null : d.candidatos[candidato];
      exigir(motivoNoDirigir(mundo, e, candidato === null) ?? (nuevo === undefined ? 'Esa persona ya ha encontrado otro trabajo' : null));
      // Echar a quien dirige cuesta unos meses de sueldo.
      if (antes) e.caja -= Math.round(antes.sueldo * 0.25);
      if (nuevo) { nombrarDirector(ctx, e, nuevo); d.candidatos = d.candidatos.filter((x) => x !== nuevo); } else { e.director = null; e.delega = false; }
      ctx.emitir('diario.anotar', { texto: nuevo ? `${nuevo.nombre} se pone al frente de ${e.nombre}${antes ? ` en lugar de ${antes.nombre}` : ''}.` : `${antes!.nombre} deja ${e.nombre}: vuelves a llevarla tú.`, tipo: 'dinero' });
    },

    'empresa.comprar'(ctx, { ofertaId }) {
      const { mundo } = ctx, d = mundo.datos.empresas, o = d.venta.find((x) => x.id === ofertaId);
      if (!o) throw new Error('Esa empresa ya no está en venta');
      exigir(motivoNoComprarEmpresa(mundo, o));
      d.venta = d.venta.filter((x) => x !== o);
      d.tuyas.push({ ...o.e, puesto: o.precio });
      ctx.emitir('dinero.mueve', { concepto: 'Compra de empresas', importe: -o.precio });
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: o.parte === 1 ? 7 : 3 });
      ctx.emitir('diario.anotar', { texto: o.parte === 1 ? `Has comprado ${o.e.nombre} por ${enMoneda(mundo, o.precio)}. ${o.e.director!.nombre} sigue al frente y te ha enseñado dónde está la cafetera.` : `Has comprado el ${Math.round(o.parte * 100)} % de ${o.e.nombre} por ${enMoneda(mundo, o.precio)}.`, importante: true, tipo: 'dinero' });
    },

    'empresa.ceder'(ctx, { id, parte }) {
      const { mundo, azar } = ctx, e = suya(mundo, id);
      exigir(motivoNoCeder(mundo, e, parte));
      const quien = crearInversor(mundo, azar, e.ciudadId), cobra = precioParte(mundo, e, parte);
      traspasarParte(e, parte, null, quien);
      if (!mandas(e) && !e.director) nombrarDirector(ctx, e);
      ctx.emitir('dinero.mueve', { concepto: 'Venta de participaciones', importe: cobra });
      ctx.emitir('diario.anotar', { texto: `Has vendido el ${Math.round(parte * 100)} % de ${e.nombre} a ${quien.nombre} por ${enMoneda(mundo, cobra)}.${mandas(e) ? '' : ' Ya no tienes la mayoría.'}`, importante: true, tipo: 'dinero' });
    },
    'empresa.recomprar'(ctx, { id, socio }) {
      const { mundo } = ctx, e = suya(mundo, id);
      exigir(motivoNoRecomprar(mundo, e, socio));
      comprarASocio(ctx, e, e.socios[socio]!, precioParte(mundo, e, e.socios[socio]!.parte, 1.12));
    },

    'empresa.prestamo'(ctx, { id, importe }) {
      const { mundo } = ctx, e = suya(mundo, id), interes = interesEmpresa(mundo);
      exigir(motivoNoPrestarle(mundo, e, importe));
      const pendiente = (e.deuda?.pendiente ?? 0) + Math.round(importe);
      e.deuda = { pendiente, interes, cuota: Math.round((pendiente * interes) / (1 - (1 + interes) ** -PLAZO_EMPRESA)) };
      e.caja += Math.round(importe);
      ctx.emitir('diario.anotar', { texto: `${e.nombre} ha pedido un préstamo de ${enMoneda(mundo, importe)} para seguir creciendo.`, menor: true, tipo: 'dinero' });
    },
    'empresa.amortizar'(ctx, { id }) {
      const { mundo } = ctx, e = suya(mundo, id);
      exigir(mandar(mundo, e) ?? (!e.deuda ? 'No debe nada' : e.caja < e.deuda.pendiente ? 'No tiene tanto en caja' : null));
      e.caja -= e.deuda!.pendiente;
      e.deuda = null;
    },

    'empresa.crearGrupo'({ mundo }, { nombre }) {
      const d = mundo.datos.empresas, limpio = nombre.replace(/[{}[\]|<>]/g, '').trim().slice(0, 30);
      exigir(general(mundo) ?? (limpio ? null : 'Ponle un nombre'));
      d.grupos.push({ id: d.siguiente++, nombre: limpio });
    },
    'empresa.agrupar'({ mundo }, { id, grupo }) {
      const e = suya(mundo, id), d = mundo.datos.empresas;
      exigir(mandar(mundo, e) ?? (grupo === null || d.grupos.some((g) => g.id === grupo) ? null : 'Ese grupo no existe'));
      e.grupo = grupo;
    },
    'empresa.traspasar'({ mundo }, { de, a, importe }) {
      const uno = suya(mundo, de), otro = suya(mundo, a);
      exigir(general(mundo) ?? (uno === otro || uno.grupo === null || uno.grupo !== otro.grupo ? 'Tienen que ser del mismo grupo' : uno.socios.length || otro.socios.length ? 'Con otros socios no puedes mover el dinero de una a otra' : !(importe > 0) || uno.caja < importe ? 'No tiene tanto en caja' : null));
      uno.caja -= Math.round(importe);
      otro.caja += Math.round(importe);
    },

    /** Si te vas a otra ciudad, los negocios siguen: alguien se queda al frente. */
    'residencia.cambia'(ctx) {
      const { mundo } = ctx;
      for (const e of mundo.datos.empresas.tuyas) if (!e.director && e.ciudadId !== protagonista(mundo).ciudadId) {
        nombrarDirector(ctx, e);
        ctx.emitir('diario.anotar', { texto: `Como te has ido, ${e.director!.nombre} se queda al frente de ${e.nombre}.`, tipo: 'dinero' });
      }
    },
  },
};

/** Compras a un socio lo suyo. */
export function comprarASocio(ctx: Contexto, e: Empresa, s: Socio, precio: number) {
  const { mundo } = ctx, r = s.id && mundo.datos.riqueza[s.id];
  if (r) r.ahorros += precio;
  traspasarParte(e, s.parte, s, null);
  e.puesto += precio;
  ctx.emitir('dinero.mueve', { concepto: 'Compra de participaciones', importe: -precio });
  ctx.emitir('diario.anotar', { texto: `Has comprado a ${s.nombre} su parte de ${e.nombre} por ${enMoneda(mundo, precio)}. ${e.socios.length ? `Ya tienes el ${Math.round(parteEmpresa(e) * 100)} %.` : 'Ahora es toda tuya.'}`, importante: true, tipo: 'dinero' });
}
/** Ciudades donde se puede abrir, del país que se pida. */
export const ciudadesDe = (paisId: string) => PAISES.find((p) => p.id === paisId)?.ciudades ?? [];
