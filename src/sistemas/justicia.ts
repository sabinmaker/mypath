/**
 * Delitos, detenciones, abogados, sentencias, prisión y antecedentes. Todo es narrativo: nunca se explica cómo se hace nada.
 * Una detención se resuelve entera en el mismo año: abogado, qué declaras y sentencia.
 */
import { ABOGADOS, ANTECEDENTES, CATEGORIAS_DELITO, COMPLICE, DELITOS, ENTREGARSE, ES_GOLPE, HAY_IMPREVISTO, IMPREVISTOS, MANA, MODOS, OFICIO, PILLAR, VENTA_BOTIN, justiciaDe, PRESCRIBE, SALIR_ANTES, SECTORES_VIGILADOS, type CategoriaDelito, type Delito, type Gravedad, type Imprevisto, type Modo, type Objetivo, type Reaccion, type Rutina } from '../datos/justicia';
import { culturaPorId } from '../datos/lugares/culturas';
import { oficioPorId } from '../datos/oficios';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { antecedentesDe, condenaDe, enPrision, estaPreso } from './ausencia';
import { caracterDe, tieneRasgo } from './caracter';
import { hacer, motivoNoHacer, type Requisitos } from './energia';
import { servicioDe } from './ejercito';
import { ciudadDe, escuelaDe, paisDe, redondo, renta } from './lugar';
import { nombreLocal, sortearApellidos, sortearCultura, sortearNombre } from './nombres';
import { rentaFamiliar } from './ocupaciones';
import { grado, parejaActual, comoLlamas } from './parentesco';
import { tuCargo } from './politica';
import { CONOCIDO, popularidadDe } from './popularidad';
import { lejosDeTi } from './residencia';
import { limitar } from './salud';
import { soltarOcupaciones } from './soltar';
import { planVetado } from './normas';
import { traerSecuela } from './secuelas';
import { conSuerte, suerteDe } from './suerte';
import { enMoneda } from './textos';
import { terminarPareja } from './familias';
import { esFamilia, esMiPareja, vinculoCon, tuPersona } from './vinculos';

export interface Caso { id: number; delito: string; anio: number; culpable: boolean; pruebas: number; ganado: number; victimaId?: string; /** La víctima sabe que fuiste tú. */ sabe?: true; /** Quien lo hizo contigo. */ complice?: string; seEntrega?: true; /** El acontecimiento del que viene, si no fue un delito elegido. */ motivo?: string }
/** Lo que se está haciendo ahora mismo. */
interface Golpe { delito: string; objetivo: Objetivo; personaId?: string; modo: Modo; con?: string }
export interface Botin { id: number; caso: number; que: string; valor: number; anio: number }
export interface Abogado { nombre: string; calidad: number; experiencia: number; especialidad: CategoriaDelito; coste: number }
export type ResultadoJuicio = 'absuelto' | 'multa' | 'comunitarios' | 'suspendida' | 'prision' | 'menores';
export interface Sentencia { delito: string; anio: number; resultado: ResultadoJuicio; anios: number; multa: number; abogado: string }
interface Antecedente { delito: string; categoria: CategoriaDelito; gravedad: Gravedad; anio: number; hasta: number }
interface CasoAjeno { delito: string; gravedad: Gravedad; anio: number; resultado: ResultadoJuicio; hasta: number }

declare module '../motor/tipos' {
  interface DatosSistemas {
    justicia: {
      /** Lo que hiciste y todavía no se ha descubierto. */
      casos: Caso[];
      siguiente: number;
      enCurso: { caso: Caso; relacionados: number; abogados: Abogado[]; oficio: number; elegido?: number | 'oficio' } | null;
      condena: { delito: string; desde: number; hasta: number; centro: 'prision' | 'menores'; rutina: Rutina; conducta: number; estudiado: number } | null;
      antecedentes: Antecedente[];
      historial: Sentencia[];
      /** Otras personas con problemas con la ley. `hasta` es el año en que salen de prisión, o 0. */
      otros: Record<string, CasoAjeno>;
      /** Alguien cercano espera su sentencia. */
      ajeno: { personaId: string; delito: string; coste: number } | null;
      /** Un robo o un atraco a medias, mientras decides qué haces. */
      golpe: Golpe | null;
      /** Lo que has robado y todavía no has vendido. */
      botin: Botin[];
      /** Los robos y atracos que te han salido bien. */
      golpes: number;
      /** El delito del que viene lo último que ha surgido. */
      secuela?: number;
    };
  }
  interface Eventos {
    'justicia.cometer': { delito: string; objetivo: Objetivo; personaId?: string; /** Solo en robos y atracos. */ modo?: Modo; con?: string };
    'justicia.botin': { id: number; que: 'vender' | 'devolver' };
    'justicia.entregarse': { id: number };
    /** Algo que ha pasado te mete en un lío. Sin `culpable: false`, lo hiciste. */
    'justicia.implicar': { delito: string; pruebas?: number; culpable?: boolean; yaMismo?: boolean; motivo?: string };
    /** Lo que surge después acerca o aleja a la policía de aquel delito. */
    'justicia.rastro': { puntos?: number; descubren?: boolean };
    'justicia.rutina': { rutina: Rutina };
  }
}

const porId = new Map(DELITOS.map((d) => [d.id, d]));
export const delitoPorId = (id: string): Delito => porId.get(id)!;
const datos = (mundo: Mundo) => mundo.datos.justicia;
export const justiciaAqui = (mundo: Mundo) => justiciaDe(paisDe(mundo));
const menor = (mundo: Mundo) => edadDe(mundo, protagonista(mundo)) < 18;
export const justiciaInicial = (): Mundo['datos']['justicia'] => ({ casos: [], siguiente: 1, enCurso: null, condena: null, antecedentes: [], historial: [], otros: {}, ajeno: null, golpe: null, botin: [], golpes: 0 });
const como = (d: Delito) => d.nombre.charAt(0).toLowerCase() + d.nombre.slice(1);
/** Lo mismo, dicho de otra persona: «quedarse dinero de su empresa». */
const ajeno = (d: Delito) => como(d).replace(/^(\w+)te\b/, '$1se').replace(/ tu /g, ' su ');
/** «dos años», para las condenas. */
const anios = (n: number) => (n === 1 ? 'un año' : `${n} años`);

// Cometer un delito

/** Sin tope al año: frenan la energía y que cuantos más llevas, y más graves, más fácil es que te pillen. */
const REQUISITOS = (d: Delito): Requisitos => ({ clave: 'delito', energia: 10, porAnio: Infinity, edad: [d.edad, 90] });
export function motivoNoDelito(mundo: Mundo, d: Delito): string | null {
  if (d.oculto) return 'No se puede elegir';
  const { empleo } = mundo.datos.trabajo;
  const comun = motivoNoHacer(mundo, REQUISITOS(d));
  if (comun) return comun;
  if (d.exige === 'trabaja' && (!empleo || oficioPorId(empleo.oficio).aparte)) return 'Solo si trabajas en una empresa';
  if (d.exige === 'empresa' && !mundo.datos.empresas.tuyas.length) return 'Solo si tienes una empresa';
  if (d.id === 'casino' && planVetado(mundo, 'casino')) return 'Aquí no hay casinos';
  if (d.exige === 'inversiones' && !Object.keys(mundo.datos.inversiones.cartera).length) return 'Solo si inviertes en bolsa';
  return null;
}
/** Gente de tu vida que puede ser la víctima. Nunca niños ni tu pareja. Primero, con quien peor te llevas. */
export const victimasPosibles = (mundo: Mundo): string[] => Object.entries(mundo.datos.vinculos.con)
  .filter(([id, v]) => { const p = persona(mundo, id); return !p.fallecimiento && !v.distante && edadDe(mundo, p) >= (menor(mundo) ? 16 : 18) && !esMiPareja(mundo, id) && !lejosDeTi(mundo, id) && !estaPreso(mundo, id); })
  .sort((a, b) => Number(!!b[1].enemistad) - Number(!!a[1].enemistad) || b[1].cercania - a[1].cercania).map(([id]) => id);

/** A quién le puedes proponer ir contigo. */
export const complicesPosibles = (mundo: Mundo): string[] => victimasPosibles(mundo).filter((id) => edadDe(mundo, persona(mundo, id)) >= 18 && vinculoCon(mundo, id)!.cercania >= COMPLICE.cercania && !vinculoCon(mundo, id)!.enemistad);
export const probabilidadComplice = (mundo: Mundo, id: string, d: Delito): number => {
  const r = (x: string, n: number) => (tieneRasgo(mundo, id, x) ? n : 0);
  return limitar(0.12 + vinculoCon(mundo, id)!.cercania / 220 + r('impulsivo', 0.22) + r('valiente', 0.12) + r('egoista', 0.12) + r('leal', 0.08) - r('responsable', 0.4) - r('prudente', 0.28) - (d.gravedad - 1) * 0.1, 0.02, 0.9);
};
/** Lo que ayuda haberlo hecho antes. */
export const oficioGolpes = (mundo: Mundo) => Math.min(OFICIO.tope, datos(mundo).golpes * OFICIO.cada);

/** De -1 a 1: lo bien que se te da no dejar rastro, según tus atributos, tu carácter y lo que llevas hecho. */
export function manaDelito(mundo: Mundo, d: Delito): number {
  const id = mundo.protagonistaId, a = caracterDe(mundo, id).atributos, de = MANA[d.categoria], r = (x: string, n: number) => (tieneRasgo(mundo, id, x) ? n : 0);
  return limitar((de.reduce((n, x) => n + a[x], 0) / de.length - 50) / 32 + r('prudente', 0.2) + r('tranquilo', 0.1) - r('impulsivo', 0.25) + (ES_GOLPE.has(d.categoria) ? oficioGolpes(mundo) * 3 : 0) + (caracterDe(mundo, id).talento === 'crimen' ? 0.7 : 0), -1, 1);
}
/** Lo que multiplica el riesgo tu forma de ser y la suerte de esta vida: a unos los pillan a la primera y a otros casi nunca. */
const facilDePillar = (mundo: Mundo, d: Delito) => limitar(Math.exp(-PILLAR.mana * manaDelito(mundo, d) - PILLAR.suerte * limitar(mundo.datos.suerte.vida * 1.5 + suerteDe(mundo) * 0.4, -1, 1)), PILLAR.minimo, PILLAR.maximo);
/** Lo atenta que está la policía por lo que ya llevas este año. */
export const policiaAtenta = (mundo: Mundo) => Math.min(PILLAR.tope, 1 + datos(mundo).casos.reduce((n, c) => n + (c.culpable && c.anio === mundo.anio ? PILLAR.repetir[delitoPorId(c.delito).gravedad] : 0), 0));
/** Que te pillen en el momento, antes de contar cómo lo haces y con quién. */
export const probabilidadPillar = (mundo: Mundo, d: Delito, sale: boolean) => limitar(d.enElActo * (0.7 + justiciaAqui(mundo).eficacia * 0.5) * (sale ? 0.7 : 1.5) * facilDePillar(mundo, d) * policiaAtenta(mundo), 0, 0.96);

function desconocido(ctx: Contexto): string {
  const { mundo, azar } = ctx, yo = protagonista(mundo), c = sortearCultura(azar, yo.paisId, yo.ciudadId), sexo = azar.elegir(['hombre', 'mujer'] as const);
  const { nombres } = culturaPorId(c), nace = mundo.anio - 40;
  return `${sortearNombre(azar, (nombres.find((x) => nace >= x.desde && nace <= x.hasta) ?? nombres[0]!)[sexo])} ${sortearApellidos(azar, c, sexo)}`;
}
const NEGOCIO: Record<string, string> = { atraco: 'el Banco', seguro: 'Seguros', museo: 'el Museo', tienda: 'la Tienda', gasolinera: 'la Gasolinera', joyeria: 'la Joyería', furgon: 'Transportes', casino: 'el Casino', almacen: 'Distribuciones' };
function nombreVictima(ctx: Contexto, d: Delito, objetivo: Objetivo, personaId?: string): string {
  const { mundo, azar } = ctx;
  if (personaId) return persona(mundo, personaId).nombre;
  if (objetivo === 'azar') return desconocido(ctx);
  if (d.id === 'caja') return mundo.datos.trabajo.empleo!.empresa;
  if (objetivo === 'empresa') return `${NEGOCIO[d.id] ?? 'Almacenes'} ${nombreLocal(azar, paisDe(mundo))}`;
  return 'un vecino';
}

/** Un robo o un atraco preparado: puede que nadie quiera acompañarte y puede que algo se tuerza a medias. */
function preparar(ctx: Contexto, g: Golpe) {
  const { mundo, azar } = ctx, f = delitoPorId(g.delito);
  if (g.con && !azar.ocurre(conSuerte(mundo, probabilidadComplice(mundo, g.con, f)))) {
    hacer(ctx, REQUISITOS(f));
    ctx.emitir('vinculo.cambia', { personaId: g.con, cercania: -6 * f.gravedad, suceso: true });
    return ctx.emitir('diario.anotar', { texto: azar.elegir(['Le has propuesto a {persona} hacer algo ilegal contigo. Te ha preguntado si estabas bien. No lo has hecho.', '{persona} te ha dicho que no contaras con su ayuda para eso, ni hoy ni nunca. Lo has dejado estar.']), personas: [g.con] });
  }
  if (f.gravedad === 1 || !azar.ocurre(HAY_IMPREVISTO)) return cometer(ctx, f, g.objetivo, g.personaId, g);
  const x = azar.elegir(IMPREVISTOS);
  datos(mundo).golpe = g;
  ctx.emitir('decision.plantear', { origen: 'justicia', sucesoId: `golpe:${x.id}`, espera: true, texto: `Estás en mitad de todo. ${x.texto}`, opciones: [{ id: 'seguir', texto: x.seguir[0] }, { id: 'irse', texto: x.irse[0] }, { id: 'dejarlo', texto: x.dejarlo }] });
}
function reaccionarGolpe(ctx: Contexto, x: Imprevisto, que: Reaccion) {
  const { mundo, azar } = ctx, d = datos(mundo), g = d.golpe;
  d.golpe = null;
  if (!g || (g.personaId && !mundo.personas[g.personaId])) return;
  if (g.con && !mundo.personas[g.con]) delete g.con;
  const f = delitoPorId(g.delito);
  if (que !== 'dejarlo') return cometer(ctx, f, g.objetivo, g.personaId, g, que === 'seguir' ? { sale: x.seguir[1], pillan: x.seguir[2], gana: 1.15 } : { sale: 0.1, pillan: x.irse[1], gana: 0.45 });
  hacer(ctx, REQUISITOS(f));
  if (g.con) ctx.emitir('vinculo.cambia', { personaId: g.con, cercania: -3, suceso: true });
  ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 2 });
  ctx.emitir('caracter.vive', { rasgo: x.id === 'mayor' ? 'generoso' : 'prudente', puntos: 0.6 });
  ctx.emitir('diario.anotar', { texto: x.id === 'mayor' ? 'Ibas a robar y has acabado acompañando a una persona mayor hasta su casa. Te ha dado las gracias cuatro veces.' : azar.elegir(['Ibas a robar y te has marchado sin nada. Has tardado una hora en dejar de oír tu propio corazón.', 'A mitad del robo te has dado la vuelta. No ha pasado nada, y eso es bastante.']) });
}

interface Ajuste { sale: number; pillan: number; gana: number }
export const valeBotin = (mundo: Mundo, b: Botin) => redondo(b.valor * (b.anio === mundo.anio ? VENTA_BOTIN.ya : VENTA_BOTIN.luego));
export function motivoNoBotin(mundo: Mundo): string | null {
  return protagonista(mundo).fallecimiento ? 'Esta vida ha terminado' : enPrision(mundo) ? 'En prisión no puedes' : mundo.datos.sucesos.pendiente ? 'Antes tienes que tomar la decisión pendiente' : null;
}
function cometer(ctx: Contexto, d: Delito, objetivo: Objetivo, personaId?: string, golpe?: Golpe, ajuste: Ajuste = { sale: 0, pillan: 1, gana: 1 }) {
  const { mundo, azar } = ctx, yo = protagonista(mundo), c = caracterDe(mundo, yo.id), modo = MODOS[golpe?.modo ?? 'normal'], con = golpe?.con;
  hacer(ctx, REQUISITOS(d));
  const maña = d.habilidad ? ((c.habilidades[d.habilidad] ?? 0) - 35) / 250 : 0, sale = azar.ocurre(conSuerte(mundo, limitar(d.sale + maña + modo.sale + ajuste.sale + (con ? COMPLICE.sale : 0) + (ES_GOLPE.has(d.categoria) ? oficioGolpes(mundo) : 0), 0.04, 0.97)));
  const victima = nombreVictima(ctx, d, objetivo, personaId), saca = sale && d.gana ? redondo(renta(mundo, azar.entero(...d.gana)) * modo.gana * ajuste.gana * (con ? COMPLICE.parte : 1)) : 0, ganado = d.botin && golpe ? 0 : saca;
  const caso: Caso = { id: datos(mundo).siguiente++, delito: d.id, anio: mundo.anio, culpable: true, pruebas: azar.entero(...d.pruebas), ganado, ...(personaId && { victimaId: personaId }), ...(con && { complice: con }) };
  if (sale && ES_GOLPE.has(d.categoria)) datos(mundo).golpes += 1;
  if (con) { ctx.emitir('vinculo.cambia', { personaId: con, cercania: sale ? 6 : -6, suceso: true }); ctx.emitir('persona.efecto', { personaId: con, felicidad: sale ? 2 : -5 }); }
  const mata = d.id === 'homicidio' && sale, cuenta = d.id === 'homicidio' && !sale ? `Has intentado matar a ${victima}. Ha sobrevivido, y sabe quién ha sido.` : ((personaId && d.aConocida) || d.cuenta).replace('{victima}', victima);
  ctx.emitir('diario.anotar', { texto: `${cuenta}${ganado ? ` Has sacado ${enMoneda(mundo, ganado)}${con ? `, después de repartir con ${comoLlamas(mundo, con, true)}` : ''}.` : saca ? ` Lo tienes escondido: vale unos ${enMoneda(mundo, saca)}.` : d.gana ? ' No has sacado nada.' : ''}`, importante: d.gravedad > 1, ...(personaId && { personas: [personaId] }) });
  if (ganado) ctx.emitir('dinero.mueve', { concepto: 'Dinero de origen ilegal', importe: ganado });
  const conciencia = ['responsable', 'leal', 'generoso'].some((r) => tieneRasgo(mundo, yo.id, r));
  ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: -[2, 5, 14][d.gravedad - 1]! * (conciencia ? 1.6 : 1) });
  if (personaId && !mata) {
    // Quien sufre daño sabe quién ha sido. De lo demás, no siempre se entera.
    const sabe = !!d.personal || azar.ocurre(0.25 + (tieneRasgo(mundo, personaId, 'desconfiado') ? 0.25 : 0));
    if (sabe) { caso.sabe = true; caso.pruebas = Math.min(98, caso.pruebas + 15); dolerse(ctx, personaId, d.gravedad); }
  }
  const pillan = probabilidadPillar(mundo, d, sale);
  datos(mundo).casos.push(caso);
  if (mata && personaId) ctx.emitir('persona.fallece', { personaId, causa: 'un crimen' });
  if (saca && !ganado) datos(mundo).botin.push({ id: datos(mundo).siguiente++, caso: caso.id, que: d.botin!, valor: saca, anio: mundo.anio });
  if (azar.ocurre(limitar(pillan * modo.pillan * ajuste.pillan * (con ? COMPLICE.pillan : 1), 0, 0.96))) detener(ctx, caso, true);
  else traerSecuela(ctx, caso, d, 'ya');
}
/** Cómo se lo toma la víctima, según cómo es. */
function dolerse(ctx: Contexto, id: string, gravedad: Gravedad) {
  const { mundo } = ctx, r = (x: string) => tieneRasgo(mundo, id, x);
  const duele = 22 * gravedad * (r('rencoroso') ? 1.4 : r('paciente') || r('tranquilo') ? 0.75 : 1);
  ctx.emitir('vinculo.cambia', { personaId: id, cercania: -duele });
  const v = vinculoCon(mundo, id);
  ctx.emitir('diario.anotar', { texto: v?.enemistad ? '{persona} sabe que has sido tú y no quiere volver a verte.' : (v?.cercania ?? 0) >= 45 ? '{persona} sabe que has sido tú. Te ha pedido una explicación y todavía te escucha.' : '{persona} sabe que has sido tú y ha dejado de contestarte.', personas: [id], tipo: esFamilia(mundo, id) ? 'familia' : 'amistad' });
}

// Detención y abogados

const PRECIO: Record<Gravedad, number> = { 1: 1, 2: 2.2, 3: 4 };
function crearAbogados(ctx: Contexto, d: Delito): Abogado[] {
  const { mundo, azar } = ctx, todas = Object.keys(CATEGORIAS_DELITO) as CategoriaDelito[];
  return ABOGADOS.map((a) => ({
    nombre: desconocido(ctx), calidad: azar.entero(...a.calidad), experiencia: azar.entero(...a.experiencia),
    especialidad: azar.ocurre(0.5) ? d.categoria : azar.elegir(todas), coste: redondo(renta(mundo, azar.entero(...a.coste) * PRECIO[d.gravedad])),
  }));
}
/** Lo que vale para este caso: quien está especializado rinde más. */
export const defensaDe = (mundo: Mundo, e: NonNullable<Mundo['datos']['justicia']['enCurso']>): number => {
  if (e.elegido === undefined || e.elegido === 'oficio') return justiciaAqui(mundo).oficio;
  const a = e.abogados[e.elegido]!;
  return Math.min(100, a.calidad + (a.especialidad === delitoPorId(e.caso.delito).categoria ? 8 : 0));
};
const fama = (n: number) => (n >= 80 ? 'muy buena reputación' : n >= 62 ? 'buena reputación' : n >= 48 ? 'reputación normal' : 'poca reputación');

function detener(ctx: Contexto, caso: Caso, enElActo = false) {
  const { mundo } = ctx, d = datos(mundo), f = delitoPorId(caso.delito), yo = protagonista(mundo);
  if (d.enCurso) return;
  const juntos = caso.culpable ? d.casos.filter((x) => x.id !== caso.id && delitoPorId(x.delito).categoria === f.categoria) : [];
  d.casos = d.casos.filter((x) => x.id !== caso.id && !juntos.includes(x));
  // Lo que se encuentra vuelve a su dueño.
  const suyos = new Set([caso.id, ...juntos.map((x) => x.id)]), requisado = d.botin.filter((b) => suyos.has(b.caso));
  d.botin = d.botin.filter((b) => !suyos.has(b.caso));
  if (requisado.length) ctx.emitir('diario.anotar', { texto: 'La policía ha encontrado lo que tenías escondido. Vuelve a su dueño.', menor: true });
  const gratis = menor(mundo) || mundo.datos.dinero.efectivo < renta(mundo, 30_000);
  d.enCurso = { caso: { ...caso, ganado: caso.ganado + juntos.reduce((n, x) => n + x.ganado, 0) }, relacionados: juntos.length, abogados: crearAbogados(ctx, f), oficio: gratis ? 0 : redondo(renta(mundo, 500 * PRECIO[f.gravedad])) };
  ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: -5 * f.gravedad });
  ctx.emitir('reputacion.cambia', { puntos: -2 * f.gravedad });
  if (popularidadDe(mundo) >= CONOCIDO) ctx.emitir('noticia.publicar', { ambito: 'nacional', categoria: 'sociedad', nivel: 2, titulo: `Detienen a ${yo.nombre} ${yo.apellidos}`, texto: 'Las cámaras llegaron antes que su abogado.', donde: paisDe(mundo).nombre, tuya: true });
  const paga = (coste: number) => (menor(mundo) ? rentaFamiliar(mundo) >= coste * 5 : mundo.datos.dinero.efectivo >= coste);
  const cuesta = (n: number) => (!n ? 'gratis' : `${enMoneda(mundo, n)}${menor(mundo) ? ', lo paga tu familia' : ''}`);
  ctx.emitir('decision.plantear', {
    origen: 'justicia', sucesoId: 'abogado', espera: true,
    texto: `${caso.seEntrega ? 'Has entrado en la comisaría y lo has contado todo' : enElActo ? 'Te han pillado y te han detenido' : caso.culpable ? 'La policía ha llamado a tu puerta y te ha detenido' : 'Te han detenido por algo que no has hecho'}. Te acusan de ${como(f)}${juntos.length ? ` y de ${juntos.length === 1 ? 'otro caso parecido' : `otros ${juntos.length} casos parecidos`}` : ''}.${porque(mundo, caso)} ¿Quién te defiende?`,
    opciones: [
      { id: 'oficio', texto: 'Abogado de oficio', detalle: `Lo pone el Estado: ${cuesta(d.enCurso.oficio)}` },
      ...d.enCurso.abogados.map((a, i) => ({ id: `abogado${i}`, texto: a.nombre, detalle: `${a.experiencia === 1 ? '1 año' : `${a.experiencia} años`} de experiencia, ${fama(a.calidad)}. Especialidad: ${CATEGORIAS_DELITO[a.especialidad].toLowerCase()}. Cuesta ${cuesta(a.coste)}`, ...(!paga(a.coste) && { no: menor(mundo) ? 'Tu familia no puede pagarlo' : 'No puedes pagarlo' }) })),
    ],
  });
}
function elegirAbogado(ctx: Contexto, opcionId: string) {
  const { mundo } = ctx, e = datos(mundo).enCurso;
  if (!e) return;
  e.elegido = opcionId === 'oficio' ? 'oficio' : Number(opcionId.slice(7));
  const coste = e.elegido === 'oficio' ? e.oficio : e.abogados[e.elegido]!.coste;
  if (coste && !menor(mundo)) ctx.emitir('dinero.mueve', { concepto: 'Abogado', importe: -coste });
  const p = probabilidadCondena(mundo);
  ctx.emitir('decision.plantear', {
    origen: 'justicia', sucesoId: 'declara', espera: true,
    texto: `Tu defensa ha leído el caso. «${p >= 0.85 ? 'Lo tienen casi todo contra ti' : p >= 0.6 ? 'Pinta mal, aunque hay cosas que discutir' : p >= 0.35 ? 'Está en el aire' : 'Tienen muy poco'}», te dice. ¿Qué haces?`,
    opciones: [
      { id: 'juicio', texto: e.caso.culpable ? 'Negarlo e ir a juicio' : 'Decir la verdad: no fuiste tú', detalle: 'Te pueden absolver o condenar' },
      { id: 'reconocer', texto: e.caso.culpable ? 'Reconocer lo que hiciste' : 'Aceptar un acuerdo para acabar cuanto antes', detalle: 'Condena segura, pero más corta' },
      ...(e.caso.complice && mundo.personas[e.caso.complice] && !persona(mundo, e.caso.complice).fallecimiento ? [{ id: 'delatar', texto: `Reconocerlo y decir que ${comoLlamas(mundo, e.caso.complice, true)} iba contigo`, detalle: 'Condena más corta todavía. No te lo perdonará' }] : []),
    ],
  });
}

// Sentencia

/** De dónde sale la acusación, para que nunca caiga del cielo. */
const porque = (mundo: Mundo, c: Caso) => { const cuando = c.anio < mundo.anio ? ` de ${c.anio}` : ''; return c.motivo ? ` Es por lo${cuando || ' que acaba de pasar'}: «${c.motivo}».` : cuando && c.culpable ? ` Es por lo que hiciste en ${c.anio}.` : ''; };
/** A quien no lo hizo, o no sabía lo que llevaba, casi siempre le creen; y si no, la condena es mucho menor. */
const INOCENTE = { condena: 0.35, maxima: 0.12, pena: 0.25 };
/** Que te condenen si vas a juicio. La defensa solo pesa donde hay algo que discutir. */
export function probabilidadCondena(mundo: Mundo, e = datos(mundo).enCurso!): number {
  const { gravedad } = delitoPorId(e.caso.delito), { pruebas } = e.caso, defensa = defensaDe(mundo, e);
  const discutible = Math.max(0, 1 - Math.abs(pruebas - 50) / 50), pesa = { 1: 1, 2: 0.85, 3: 0.55 }[gravedad];
  const p = 0.08 + pruebas / 108 + Math.min(0.08, antecedentesDe(mundo).length * 0.04) - ((defensa - 35) / 65) * (0.12 + discutible * 0.42) * pesa;
  if (!e.caso.culpable) return limitar(p * INOCENTE.condena, 0.02, INOCENTE.maxima);
  // Algo muy grave con pruebas de sobra no lo salva nadie.
  if (gravedad === 3 && pruebas >= 70) return Math.max(p, 0.97);
  return limitar(p, 0.04, 0.96);
}

function sentenciar(ctx: Contexto, reconoce: boolean, delata = false) {
  const { mundo, azar } = ctx, d = datos(mundo), e = d.enCurso;
  if (!e) return;
  const { caso } = e, f = delitoPorId(caso.delito), g = f.gravedad, yo = protagonista(mundo), joven = menor(mundo), j = justiciaAqui(mundo);
  const abogado = typeof e.elegido === 'number' ? e.abogados[e.elegido]!.nombre : 'Abogado de oficio', defensa = defensaDe(mundo, e), previos = antecedentesDe(mundo);
  const culpable = reconoce || azar.ocurre(probabilidadCondena(mundo, e));
  d.enCurso = null;
  const apuntar = (resultado: ResultadoJuicio, n = 0, multa = 0) => d.historial.push({ delito: f.id, anio: mundo.anio, resultado, anios: n, multa, abogado });
  if (!culpable) {
    apuntar('absuelto');
    ctx.emitir('reputacion.cambia', { puntos: 1.5 * g });
    ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: 6 + 3 * g });
    return ctx.emitir('diario.anotar', { texto: `Te han absuelto. ${caso.culpable ? 'Has salido del juzgado sin mirar atrás.' : 'Has salido del juzgado con las piernas flojas. Alguien te ha pedido perdón en voz baja.'}`, importante: true });
  }
  const t = limitar(0.2 + azar.decimal() * 0.35 + Math.min(2, previos.length) * 0.18 + e.relacionados * 0.1, 0, 1);
  const rebaja = 1 - limitar((defensa - 35) / 65, 0, 1) * (g === 3 ? 0.12 : 0.35);
  let n = Math.min(j.maxima, (f.prision[0] + (f.prision[1] - f.prision[0]) * t) * (f.categoria === 'sustancias' ? j.sustancias : j.dureza) * (reconoce ? 0.68 : 1) * (delata ? COMPLICE.delatar : 1) * (caso.seEntrega ? ENTREGARSE : 1) * (caso.culpable ? 1 : INOCENTE.pena) * rebaja);
  if (joven) n = Math.min(5, n * 0.4);
  // Lo leve no lleva a prisión, salvo que se repita.
  const repite = previos.some((a) => a.categoria === f.categoria || a.gravedad > 1);
  const encierro = g === 1 ? repite && !joven && n >= 0.4 : n >= 1;
  const suspende = encierro && !joven && (g < 3 || !caso.culpable) && n <= 2 && !previos.length && j.dureza < 1.5;
  const multaBruta = redondo(renta(mundo, f.multa * (0.6 + azar.decimal() * 0.7))), indemniza = caso.ganado + (f.personal ? redondo(renta(mundo, [600, 6000, 45_000][g - 1]!)) : 0);
  const puede = mundo.datos.dinero.efectivo >= multaBruta;
  const resultado: ResultadoJuicio = encierro && !suspende ? (joven ? 'menores' : 'prision') : suspende ? 'suspendida' : joven || !puede ? 'comunitarios' : 'multa';
  const multa = resultado === 'comunitarios' || joven ? 0 : multaBruta, dura = Math.max(1, Math.round(n)), total = multa + (joven ? 0 : indemniza);
  if (total) ctx.emitir('dinero.mueve', { concepto: 'Multas e indemnizaciones', importe: -total });
  apuntar(resultado, encierro ? dura : 0, total);
  const dentro = resultado === 'prision' || resultado === 'menores';
  if (!joven) d.antecedentes.push({ delito: f.id, categoria: f.categoria, gravedad: g, anio: mundo.anio, hasta: mundo.anio + (encierro ? dura : 0) + ANTECEDENTES[g] });
  ctx.emitir('reputacion.cambia', { puntos: -6 * g });
  ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: dentro ? -14 : -5 });
  const pago = total ? ` Pagas ${enMoneda(mundo, total)} entre multa e indemnización.` : joven && indemniza ? ' Tu familia ha tenido que pagar los daños.' : '';
  const TEXTO: Record<Exclude<ResultadoJuicio, 'absuelto'>, string> = {
    multa: `Te han puesto una multa por ${como(f)}.${pago}`,
    comunitarios: `Por ${como(f)}, te toca pasar los sábados del año limpiando parques.${pago}`,
    suspendida: `Te han condenado a ${anios(dura)} por ${como(f)}, pero no entrarás en prisión si no vuelves a meterte en líos.${pago}`,
    prision: `Te han condenado a ${anios(dura)} de prisión por ${como(f)}.${pago}`,
    menores: `Vas a pasar ${anios(dura)} en un centro de menores por ${como(f)}. Allí también hay clase.${pago}`,
  };
  ctx.emitir('diario.anotar', { texto: TEXTO[resultado as 'multa'], importante: true });
  if (g === 3 || (g === 2 && popularidadDe(mundo) >= CONOCIDO)) ctx.emitir('noticia.publicar', { ambito: g === 3 ? 'nacional' : 'local', categoria: 'sociedad', nivel: 2, titulo: dentro ? `${yo.nombre} ${yo.apellidos}, a prisión` : `Condenan a ${yo.nombre} ${yo.apellidos}`, texto: `La sentencia le considera culpable de ${ajeno(f)}.`, donde: (g === 3 ? paisDe(mundo) : ciudadDe(mundo)).nombre, tuya: true });
  if (dentro) {
    soltarOcupaciones(ctx, joven ? null : 'Has tenido que dejar los estudios.');
    d.condena = { delito: f.id, desde: mundo.anio, hasta: mundo.anio + dura, centro: joven ? 'menores' : 'prision', rutina: 'discreto', conducta: 50, estudiado: 0 };
    ctx.emitir('prision.entra', {});
  } else perderTrabajo(ctx, f);
  reaccionar(ctx, f, caso);
}

/** Sin entrar en prisión, una condena también puede costar el puesto. */
function perderTrabajo(ctx: Contexto, f: Delito) {
  const { mundo, azar } = ctx;
  if (f.gravedad < 2 && f.id !== 'caja') return;
  if (tuCargo(mundo)) return ctx.emitir('politica.dimitir', { aLaFuerza: true });
  if (servicioDe(mundo)) return ctx.emitir('ejercito.dejar', { aLaFuerza: true });
  const e = mundo.datos.trabajo.empleo;
  if (!e || !(f.id === 'caja' || SECTORES_VIGILADOS.has(oficioPorId(e.oficio).sector) || azar.ocurre(0.5))) return;
  ctx.emitir('trabajo.deja', {});
  ctx.emitir('diario.anotar', { texto: `${e.empresa} te ha despedido por la condena.`, importante: true });
}

/** Cada persona cercana responde a su manera: según lo unidos que estáis, cómo es y lo que has hecho. */
function reaccionar(ctx: Contexto, f: Delito, caso: Caso) {
  const { mundo, azar } = ctx, yo = protagonista(mundo), apoyan: string[] = [], dejan: string[] = [], g = f.gravedad;
  for (const [id, v] of Object.entries(mundo.datos.vinculos.con)) {
    const p = persona(mundo, id);
    if (p.fallecimiento || id === caso.victimaId || v.cercania < 25 || edadDe(mundo, p) < 8) continue;
    const r = (x: string) => tieneRasgo(mundo, id, x), suyo = caso.victimaId && mundo.personas[caso.victimaId] && grado(mundo, id, caso.victimaId);
    const apoyo = v.cercania / 100 + (esFamilia(mundo, id) ? 0.22 : 0) + (r('leal') ? 0.25 : 0) + (r('generoso') ? 0.1 : 0) - (r('rencoroso') ? 0.15 : 0) - (r('desconfiado') ? 0.12 : 0) - (r('responsable') ? 0.08 : 0) - g * 0.17 - (suyo ? 0.35 : 0) + azar.decimal() * 0.3 - 0.15;
    if (apoyo >= 0.6) { ctx.emitir('vinculo.cambia', { personaId: id, cercania: 3, suceso: true }); apoyan.push(id); continue; }
    const pareja = esMiPareja(mundo, id) && parejaActual(mundo, yo.id);
    if (pareja && apoyo < 0.28) { terminarPareja(ctx, pareja, 'ruptura'); continue; }
    ctx.emitir('vinculo.cambia', { personaId: id, cercania: apoyo < 0.3 ? -11 * g : -4 * g });
    if (apoyo < 0.3) dejan.push(id);
  }
  const lista = (ids: string[]) => ids.slice(0, 3).map((id) => persona(mundo, id).nombre).join(', ').replace(/, ([^,]*)$/, ' y $1');
  const varios = (ids: string[], uno: string, mas: string) => (ids.length === 1 ? uno : mas);
  if (apoyan.length || dejan.length) ctx.emitir('diario.anotar', { texto: [apoyan.length ? `${lista(apoyan)} ${varios(apoyan, 'ha', 'han')} estado contigo.` : '', dejan.length ? `${lista(dejan)} ${varios(dejan, 'ha', 'han')} tomado distancia.` : ''].filter(Boolean).join(' '), personas: [...apoyan.slice(0, 3), ...dejan.slice(0, 3)], tipo: 'familia' });
}

// Prisión

const DIAS = {
  estudiar: ['Has leído media biblioteca. La otra media son novelas del oeste repetidas.', 'Ayudas a otros a escribir cartas. Se te acumulan los encargos.'],
  trabajar: ['Has pasado el año en el taller de carpintería. Nadie habla mucho y se agradece.', 'Trabajas en la lavandería. El día pasa antes con las manos ocupadas.'],
  discreto: ['Has pasado el año sin llamar la atención. Los días se parecen mucho entre sí.', 'Cuentas los paseos del patio. Vas por más de mil.'],
};
/** Hasta la 0.51, llevar la bolsa de un desconocido sin que te pillaran podía traer una detención años después, sin explicación. Esas condenas se revisan. */
function revisar(ctx: Contexto): boolean {
  const { mundo } = ctx, d = datos(mundo), c = d.condena!;
  if (c.delito !== 'trafico' || !mundo.datos.diario.some((e) => e.anio <= c.desde && e.texto === 'Has cruzado y te ha dado las gracias. No quieres saber qué era.')) return false;
  d.condena = null;
  d.antecedentes = d.antecedentes.filter((a) => a.delito !== 'trafico');
  const juicio = d.historial.findLast((x) => x.delito === 'trafico');
  if (juicio) { if (juicio.multa) ctx.emitir('dinero.mueve', { concepto: 'Devolución de una multa', importe: juicio.multa }); Object.assign(juicio, { resultado: 'absuelto', anios: 0, multa: 0 }); }
  ctx.emitir('reputacion.cambia', { puntos: 18 });
  ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 20 });
  ctx.emitir('diario.anotar', { texto: 'Han revisado tu caso: no sabías lo que había en aquella bolsa. Sales de prisión, sin antecedentes y con una disculpa.', importante: true });
  return true;
}
function cumplir(ctx: Contexto) {
  const { mundo, azar } = ctx, d = datos(mundo), c = d.condena!, personaId = mundo.protagonistaId, total = c.hasta - c.desde, lleva = mundo.anio - c.desde;
  const lio = azar.ocurre(c.rutina === 'discreto' ? 0.06 : 0.14);
  c.conducta = Math.round(limitar(c.conducta + { estudiar: 7, trabajar: 7, discreto: 4 }[c.rutina] - (lio ? 18 : 0)));
  if (c.rutina === 'estudiar') {
    ctx.emitir('persona.aprende', { personaId, atributos: { inteligencia: 0.6, disciplina: 0.6 }, habilidad: ['intelecto', 2]});
    if (c.centro === 'prision') {
      c.estudiado += 1;
      const { logros } = mundo.datos.estudios, falta = (['eso', 'bach'] as const).find((x) => !logros.some((l) => l.id === x));
      if (c.estudiado >= 2 && falta) { c.estudiado = 0; logros.push({ id: falta, nota: 6.5, anio: mundo.anio }); ctx.emitir('diario.anotar', { texto: `Te has sacado ${falta === 'eso' ? escuelaDe(mundo).basica[1] : escuelaDe(mundo).superior} en prisión. El diploma no dice dónde.`, importante: true }); }
    }
  } else if (c.rutina === 'trabajar' && c.centro === 'prision') ctx.emitir('dinero.mueve', { concepto: 'Trabajo en prisión', importe: renta(mundo, 700) });
  const antes = total >= 2 && c.conducta >= SALIR_ANTES.conducta && lleva >= Math.ceil(total * SALIR_ANTES.parte);
  if (mundo.anio >= c.hasta || antes) {
    d.condena = null;
    ctx.emitir('persona.efecto', { personaId, felicidad: 15 });
    return ctx.emitir('diario.anotar', { texto: `Has salido ${c.centro === 'menores' ? 'del centro de menores' : 'de prisión'}${mundo.anio < c.hasta ? ' antes de tiempo, por buena conducta' : ''}. ${lleva > 4 ? 'La calle tiene más ruido del que recordabas.' : 'Lo primero ha sido desayunar sin prisa.'}`, importante: true });
  }
  ctx.emitir('persona.efecto', { personaId, felicidad: -4, salud: lio ? -5 : -0.6 });
  ctx.emitir('diario.anotar', { texto: lio ? 'Has tenido problemas con otros internos y ha contado en tu contra.' : azar.elegir(DIAS[c.rutina]), menor: !lio });
  const pareja = parejaActual(mundo, personaId), otro = pareja && (pareja.a === personaId ? pareja.b : pareja.a);
  if (pareja && otro && azar.ocurre(limitar(0.26 - (vinculoCon(mundo, otro)?.cercania ?? 0) / 350, 0.03, 0.26))) terminarPareja(ctx, pareja, 'ruptura');
}

// Lo que pasa cada año con lo que no se sabe

/** Que este año se descubra algo que hiciste. */
export function probabilidadDescubrir(mundo: Mundo, c: Caso): number {
  const f = delitoPorId(c.delito), parecidos = datos(mundo).casos.filter((x) => x.id !== c.id && delitoPorId(x.delito).categoria === f.categoria).length;
  return limitar(f.despues * justiciaAqui(mundo).eficacia * (0.5 + c.pruebas / 100) * (1 + parecidos * 0.2) * facilDePillar(mundo, f) * 0.75 ** Math.max(0, mundo.anio - c.anio - 1), 0, 0.9);
}
function investigar(ctx: Contexto) {
  const { mundo, azar } = ctx, d = datos(mundo);
  d.casos = d.casos.filter((c) => mundo.anio - c.anio <= PRESCRIBE[delitoPorId(c.delito).gravedad]);
  if (d.enCurso || d.condena) return;
  // Quien iba contigo puede acabar hablando, sobre todo si ya no os lleváis.
  const habla = d.casos.find((c) => c.complice && c.anio < mundo.anio && vinculoCon(mundo, c.complice) && !persona(mundo, c.complice).fallecimiento && azar.ocurre(COMPLICE.hablaCadaAnio * (vinculoCon(mundo, c.complice)!.enemistad ? 6 : vinculoCon(mundo, c.complice)!.cercania < 30 ? 3 : 1) * (tieneRasgo(mundo, c.complice, 'leal') ? 0.2 : 1)));
  if (habla) {
    ctx.emitir('diario.anotar', { texto: '{persona} ha contado a la policía lo que hicisteis.', importante: true, personas: [habla.complice!] });
    ctx.emitir('vinculo.cambia', { personaId: habla.complice!, cercania: -20 });
    habla.pruebas = Math.min(98, habla.pruebas + 25);
    return detener(ctx, habla);
  }
  const caso = d.casos.find((c) => c.anio < mundo.anio && azar.ocurre(probabilidadDescubrir(mundo, c)));
  if (caso) detener(ctx, caso);
}

// Los demás

const RIESGO_AJENO = 0.0022;
const COMUNES = DELITOS.filter((d) => !d.oculto && d.exige !== 'empresa' && d.exige !== 'inversiones');
function ajenos(ctx: Contexto) {
  const { mundo, azar } = ctx, d = datos(mundo);
  for (const [id, x] of Object.entries(d.otros)) {
    if (x.hasta !== mundo.anio || !vinculoCon(mundo, id) || persona(mundo, id).fallecimiento) continue;
    ctx.emitir('diario.anotar', { texto: `{persona} ha salido de prisión.${(vinculoCon(mundo, id)?.cercania ?? 0) >= 45 ? ' Has ido a buscarle a la puerta.' : ''}`, personas: [id], tipo: esFamilia(mundo, id) ? 'familia' : 'amistad' });
  }
  if (d.ajeno) return;
  for (const [id, v] of Object.entries(mundo.datos.vinculos.con)) {
    const p = persona(mundo, id), edad = edadDe(mundo, p);
    if (p.fallecimiento || edad < 18 || edad > 75 || v.distante || estaPreso(mundo, id) || p.paisId !== protagonista(mundo).paisId) continue;
    const r = (x: string, n: number) => (tieneRasgo(mundo, id, x) ? n : 0);
    if (!azar.ocurre(RIESGO_AJENO * Math.max(0.2, 1 + r('impulsivo', 1.4) + r('egoista', 0.7) + r('rencoroso', 0.5) - r('responsable', 0.6) - r('leal', 0.3)) * (edad < 35 ? 1.5 : 1))) continue;
    const f = azar.elegirPorPeso(COMUNES.filter((x) => edad >= x.edad && (x.exige !== 'trabaja' || mundo.datos.ocupaciones.de[id]?.empleo?.estado === 'trabaja')).map((x) => ({ x, peso: { 1: 6, 2: 2.6, 3: 0.35 }[x.gravedad] }))).x;
    if (v.cercania < 45 || menor(mundo)) return resolverAjeno(ctx, id, f, null);
    const coste = redondo(renta(mundo, 4000 * PRECIO[f.gravedad]));
    d.ajeno = { personaId: id, delito: f.id, coste };
    return ctx.emitir('decision.plantear', {
      origen: 'justicia', sucesoId: 'ajeno', personaId: id, espera: true,
      texto: `Han detenido a ${tuPersona(mundo, id)}. Le acusan de ${ajeno(f)}. ¿Qué haces?`,
      opciones: [
        { id: 'apoyar', texto: 'Estar a su lado' },
        { id: 'pagar', texto: 'Pagarle un buen abogado', detalle: `Cuesta ${enMoneda(mundo, coste)}`, ...(mundo.datos.dinero.efectivo < coste && { no: 'No puedes pagarlo' }) },
        { id: 'alejarte', texto: 'Tomar distancia' },
      ],
    });
  }
}
function resolverAjeno(ctx: Contexto, id: string, f: Delito, ayuda: 'apoyar' | 'pagar' | 'alejarte' | null) {
  const { mundo, azar } = ctx, d = datos(mundo), g = f.gravedad, p = persona(mundo, id), j = justiciaAqui(mundo);
  if (ayuda) ctx.emitir('vinculo.cambia', { personaId: id, cercania: { apoyar: 9, pagar: 14, alejarte: -20 }[ayuda], suceso: true });
  const condenan = azar.ocurre((ayuda === 'pagar' ? 0.55 : 0.75) + (g === 3 ? 0.12 : 0));
  const n = condenan && g > 1 ? Math.max(1, Math.min(j.maxima, Math.round((f.prision[0] + (f.prision[1] - f.prision[0]) * (0.2 + azar.decimal() * 0.5)) * j.dureza * (ayuda === 'pagar' ? 0.8 : 1)))) : 0;
  const entra = n > 1 || (n === 1 && azar.ocurre(0.4));
  d.otros[id] = { delito: f.id, gravedad: g, anio: mundo.anio, resultado: !condenan ? 'absuelto' : entra ? 'prision' : n ? 'suspendida' : 'multa', hasta: entra ? mundo.anio + n : 0 };
  const e = mundo.datos.ocupaciones.de[id]?.empleo;
  if (entra && e?.estado === 'trabaja' && !e.propio) Object.assign(e, { estado: 'paro', sueldo: 0, desde: mundo.anio });
  const cerca = (vinculoCon(mundo, id)?.cercania ?? 0) >= 35;
  ctx.emitir('diario.anotar', { texto: `${ayuda ? '{persona}' : 'Han detenido a {persona} por ' + ajeno(f) + '. Al final'} ${!condenan ? 'ha quedado libre: le han absuelto' : entra ? `irá a prisión ${n === 1 ? 'un año' : `${n} años`}` : n ? 'ha recibido una condena, pero no entrará en prisión' : 'ha tenido que pagar una multa'}.`, personas: [id], tipo: esFamilia(mundo, id) ? 'familia' : 'amistad', importante: cerca && entra });
  if (cerca) ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: entra ? -7 : condenan ? -2 : 3 });
  if (condenan && esFamilia(mundo, id)) ctx.emitir('reputacion.cambia', { puntos: -g });
  if (g > 1 && condenan) ctx.emitir('noticia.publicar', { ambito: 'local', categoria: 'sociedad', nivel: 1, titulo: `Condenan a ${p.nombre} ${p.apellidos}`, texto: `La sentencia le considera culpable de ${ajeno(f)}.`, donde: ciudadDe(mundo).nombre, tuya: true });
}

export const justicia: Sistema = {
  id: 'justicia',
  propio: true,
  // Lo de los demás no se borra al cambiar de protagonista.
  iniciar: ({ mundo }) => void (mundo.datos.justicia = { ...justiciaInicial(), otros: mundo.datos.justicia?.otros ?? {} }),
  /** Si dejas de llevar a alguien que está en prisión, sigue allí. */
  despide({ mundo }) {
    const { condena: c, otros } = datos(mundo), yo = protagonista(mundo);
    if (c && !yo.fallecimiento) otros[yo.id] = { delito: c.delito, gravedad: delitoPorId(c.delito).gravedad, anio: c.desde, resultado: c.centro, hasta: c.hasta };
  },
  olvida({ mundo }, id) {
    const d = datos(mundo);
    delete d.otros[id];
    for (const c of [...d.casos, ...(d.enCurso ? [d.enCurso.caso] : [])]) { if (c.victimaId === id) delete c.victimaId; if (c.complice === id) delete c.complice; }
    if (d.golpe && [d.golpe.personaId, d.golpe.con].includes(id)) d.golpe = null;
    if (d.ajeno?.personaId === id) d.ajeno = null;
  },
  /** Con otra persona se empieza de cero; si estaba en prisión, sigue allí lo que le quede. */
  continua({ mundo }) {
    const { otros } = datos(mundo), yo = mundo.protagonistaId, suyo = otros[yo], d = (mundo.datos.justicia = { ...justiciaInicial(), otros });
    delete otros[yo];
    if (!suyo || suyo.resultado === 'absuelto') return;
    const f = delitoPorId(suyo.delito), sale = Math.max(suyo.hasta, suyo.anio);
    d.antecedentes.push({ delito: f.id, categoria: f.categoria, gravedad: f.gravedad, anio: suyo.anio, hasta: sale + ANTECEDENTES[f.gravedad] });
    if (suyo.hasta > mundo.anio) d.condena = { delito: f.id, desde: suyo.anio, hasta: suyo.hasta, centro: 'prision', rutina: 'discreto', conducta: 50, estudiado: 0 };
  },

  anual(ctx) {
    const { mundo } = ctx, d = datos(mundo);
    if (protagonista(mundo).fallecimiento) return;
    if (condenaDe(mundo) && !revisar(ctx)) cumplir(ctx);
    const vigentes = d.antecedentes.filter((a) => a.hasta > mundo.anio);
    if (vigentes.length < d.antecedentes.length && !vigentes.length) ctx.emitir('diario.anotar', { texto: 'Tus antecedentes se han cancelado. En los papeles vuelves a empezar de cero.' });
    d.antecedentes = vigentes;
    // Quien no llegó a decidir por otra persona porque ya no está.
    if (d.ajeno && (!mundo.personas[d.ajeno.personaId] || persona(mundo, d.ajeno.personaId).fallecimiento)) d.ajeno = null;
    investigar(ctx);
    const pasado = d.casos.filter((c) => c.culpable && c.anio < mundo.anio).at(-1);
    if (pasado && !d.enCurso && !d.condena) traerSecuela(ctx, pasado, delitoPorId(pasado.delito), 'despues');
    ajenos(ctx);
  },

  escucha: {
    'justicia.cometer'(ctx, { delito, objetivo, personaId, modo, con }) {
      const { mundo } = ctx, d = porId.get(delito), motivo = d ? motivoNoDelito(mundo, d) : 'Ese delito no existe';
      if (motivo || !d) throw new Error(motivo ?? '');
      if (!d.objetivos.includes(objetivo)) throw new Error('Eso no puede ser el objetivo');
      if (objetivo === 'conocida' && !(personaId && victimasPosibles(mundo).includes(personaId))) throw new Error('Elige a alguien de tu vida');
      const quien = objetivo === 'conocida' ? personaId : undefined;
      if (!modo || !ES_GOLPE.has(d.categoria)) return cometer(ctx, d, objetivo, quien);
      if (con && (con === quien || !complicesPosibles(mundo).includes(con))) throw new Error('Esa persona no puede acompañarte');
      preparar(ctx, { delito, objetivo, modo, ...(quien && { personaId: quien }), ...(con && { con }) });
    },
    'justicia.rastro'(ctx, { puntos = 0, descubren }) {
      const d = datos(ctx.mundo), caso = d.casos.find((c) => c.id === d.secuela);
      if (!caso) return;
      caso.pruebas = Math.round(limitar(caso.pruebas + puntos, 5, 98));
      if (descubren) detener(ctx, caso);
    },
    'justicia.botin'(ctx, { id, que }) {
      const { mundo, azar } = ctx, d = datos(mundo), b = d.botin.find((x) => x.id === id), motivo = b ? motivoNoBotin(mundo) : 'Ya no lo tienes';
      if (motivo || !b) throw new Error(motivo ?? '');
      d.botin = d.botin.filter((x) => x !== b);
      const caso = d.casos.find((c) => c.id === b.caso), ya = b.anio === mundo.anio;
      if (que === 'devolver') {
        if (caso) caso.pruebas = Math.max(5, Math.round(caso.pruebas * 0.4));
        ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 4 });
        return ctx.emitir('diario.anotar', { texto: 'Has dejado lo que robaste donde pudieran encontrarlo. Has dormido nueve horas.' });
      }
      const n = valeBotin(mundo, b);
      if (caso) { caso.ganado += n; caso.pruebas = Math.min(98, caso.pruebas + (ya ? 10 : 3)); }
      ctx.emitir('dinero.mueve', { concepto: 'Dinero de origen ilegal', importe: n });
      ctx.emitir('diario.anotar', { texto: `Has vendido lo que tenías escondido por ${enMoneda(mundo, n)}. ${ya ? 'Quien compra algo tan reciente también sabe regatear.' : 'Nadie ha preguntado de dónde salía.'}`, menor: true, tipo: 'dinero' });
      if (caso && !d.enCurso && azar.ocurre(conSuerte(mundo, (ya ? VENTA_BOTIN.pillanYa : VENTA_BOTIN.pillanLuego) * (0.6 + justiciaAqui(mundo).eficacia), -0.03))) detener(ctx, caso);
    },
    'justicia.entregarse'(ctx, { id }) {
      const d = datos(ctx.mundo), caso = d.casos.find((c) => c.id === id), motivo = caso ? motivoNoBotin(ctx.mundo) : 'Eso ya no se investiga';
      if (motivo || !caso) throw new Error(motivo ?? '');
      caso.seEntrega = true; caso.pruebas = Math.max(caso.pruebas, 85);
      ctx.emitir('persona.efecto', { personaId: ctx.mundo.protagonistaId, felicidad: 4 });
      detener(ctx, caso);
    },
    'justicia.implicar'(ctx, { delito, pruebas, culpable = true, yaMismo, motivo }) {
      const { mundo, azar } = ctx, d = datos(mundo), f = delitoPorId(delito);
      const caso: Caso = { id: d.siguiente++, delito, anio: mundo.anio, culpable, pruebas: pruebas ?? azar.entero(...f.pruebas), ganado: 0, ...(motivo && { motivo }) };
      if (enPrision(mundo)) return;
      if (yaMismo && !d.enCurso) detener(ctx, caso);
      else if (culpable) d.casos.push(caso);
    },
    'justicia.rutina'({ mundo }, { rutina }) { const c = datos(mundo).condena; if (!c) throw new Error('No estás en prisión'); c.rutina = rutina; },
    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) {
      if (origen !== 'justicia') return;
      if (sucesoId === 'abogado') return elegirAbogado(ctx, opcionId);
      if (sucesoId.startsWith('golpe:')) return reaccionarGolpe(ctx, IMPREVISTOS.find((x) => x.id === sucesoId.slice(6))!, opcionId as Reaccion);
      if (sucesoId === 'declara') {
        const caso = datos(ctx.mundo).enCurso?.caso, con = opcionId === 'delatar' ? caso?.complice : undefined;
        sentenciar(ctx, opcionId !== 'juicio', !!con);
        if (con && caso && ctx.mundo.personas[con]) { ctx.emitir('vinculo.cambia', { personaId: con, cercania: -45 }); resolverAjeno(ctx, con, delitoPorId(caso.delito), null); }
        return;
      }
      const d = datos(ctx.mundo), a = d.ajeno;
      d.ajeno = null;
      if (!a || !ctx.mundo.personas[a.personaId]) return;
      if (opcionId === 'pagar') ctx.emitir('dinero.mueve', { concepto: 'Abogado para alguien cercano', importe: -a.coste });
      resolverAjeno(ctx, a.personaId, delitoPorId(a.delito), opcionId as 'apoyar');
    },
  },
};
