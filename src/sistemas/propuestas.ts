import { enFilas, enPrision } from './ausencia';
import { noPega } from './normas';
import { ATRIBUTO_CONFIANZA, INVITACIONES, PROPUESTAS, type Invitacion } from '../datos/propuestas';
import { PAISES, paisPorId } from '../datos/paises';
import { oficioPorId } from '../datos/oficios';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Persona, Sistema } from '../motor/tipos';
import { destinoCerrado } from './noticias';
import { caracterDe, tieneRasgo, facilidadPara } from './caracter';
import { deber } from './dinero';
import { hacer, motivoNoHacer } from './energia';
import { redondo, renta, aqui } from './lugar';
import { emprender } from './ocupaciones';
import { esEx, hijosDe, parejaActual, parentesco } from './parentesco';
import { deDonde, reencontrar } from './pasado';
import { limitar } from './salud';
import { enMoneda, mayuscula } from './textos';
import { bloqueado } from './romance';
import { tocar } from './trato';
import { AMIGO, amistades, conPapel, conPareja, esFamilia, esMiPareja, etiqueta, presentar, vinculoCon, tuPersona } from './vinculos';
import { distancia, lejosDeTi } from './residencia';
import { presupuestoViaje, vivirViaje, type PlanViaje } from './viajes';

export type TipoPropuesta = 'dinero' | 'alojamiento' | 'trabajo' | 'cuidar' | 'negocio' | 'invitacion' | 'reencuentro' | 'viaje' | 'plan' | 'presentar' | 'prestarte' | 'mayor' | 'hijo' | 'ex';
interface Actual { tipo: TipoPropuesta; personaId: string; importe?: number; empresa?: string; motivo?: string; /** La invitación concreta y, si es un viaje, adónde. */ plan?: string; paisId?: string }
declare module '../motor/tipos' {
  interface DatosSistemas {
    propuestas: {
      actual: Actual | null;
      /** Lo que has aceptado y todavía no ha acabado. */
      enCurso: { tipo: 'dinero' | 'alojamiento' | 'negocio'; personaId: string; importe: number; hasta: number; nombre?: string; /** Ya le diste una segunda oportunidad. */ otra?: true }[];
      /** Todo lo que te han pedido u ofrecido y lo que contestaste. */
      registro: { tipo: TipoPropuesta; personaId: string; anio: number; acepta: boolean }[];
      /** Lo que alguien no te ha devuelto, mientras decides qué hacer. */
      deuda?: { personaId: string; importe: number; otra?: true };
      /** Lo que has regalado este año a cada persona. */
      dado?: { anio: number; a: Record<string, number> };
      /** El último año en que pediste dinero a cada persona. */
      pedidos: Record<string, number>;
    };
  }
  interface Eventos {
    /** Dar, dejar o pedir dinero a alguien que conoces, cuando tú quieras. */
    'dinero.dar': { personaId: string; importe: number };
    'dinero.prestar': { personaId: string; importe: number };
    'dinero.pedir': { personaId: string; importe: number };
    /** Has respondido a lo que alguien te pedía u ofrecía. Lo recoge el sistema de relaciones. */
    'propuesta.respondida': { personaId: string; tipo: TipoPropuesta; acepta: boolean };
    /** Cómo ha acabado algo que aceptaste. */
    'propuesta.acaba': { personaId: string; tipo: TipoPropuesta; bien: boolean };
  }
}

/** Con quién se puede mover dinero: gente adulta de tu círculo. */
export const paraDinero = (mundo: Mundo): string[] => Object.entries(mundo.datos.vinculos.con).filter(([id, v]) => mundo.datos.riqueza[id] && !persona(mundo, id).fallecimiento && !v.distante && !v.enemistad && !bloqueado(mundo, id) && edadDe(mundo, persona(mundo, id)) >= 18).sort(([, a], [, b]) => b.cercania - a.cercania).map(([id]) => id);
const PEDIR = (id: string) => ({ ...paso('pedir', id), edad: [PEDIR_EN_CASA, 120] as [number, number] });
const paso = (que: string, id: string, coste = 0) => ({ clave: `${que}:${id}`, coste, porAnio: 1, edad: [18, 120] as [number, number] });
/** Regalar dinero se puede las veces que quieras. */
const DAR = (id: string, importe: number) => ({ ...paso('dar', id, importe), porAnio: Infinity });
/** A quién se le puede pedir. De menor, solo a los mayores de tu familia. */
export const puedeDejarte = (mundo: Mundo, id: string): boolean => {
  const edad = edadDe(mundo, protagonista(mundo));
  return edad >= 18 ? paraDinero(mundo).includes(id) : edad >= PEDIR_EN_CASA && paraDinero(mundo).includes(id) && esFamilia(mundo, id);
};
const PEDIR_EN_CASA = 10;
/** Lo que de verdad pasa por la cabeza de cada cual: unos lo dan y otros lo apuntan. */
export function loCuentaComoDeuda(mundo: Mundo, id: string, importe: number): number {
  if (edadDe(mundo, protagonista(mundo)) < 18) return 0;
  const v = vinculoCon(mundo, id)!, que = parentesco(mundo, mundo.protagonistaId, id) ?? '', r = mundo.datos.riqueza[id], pesa = r?.ahorros ? importe / r.ahorros : 1;
  const base = /^(padre|madre)$|^abuel/.test(que) ? 0.02 : esMiPareja(mundo, id) ? 0.05 : que ? 0.35 : 0.62;
  return limitar(base + pesa * (base < 0.1 ? 0.5 : 0.9) + (55 - v.cercania) / 170 + (tieneRasgo(mundo, id, 'generoso') ? -0.25 : tieneRasgo(mundo, id, 'egoista') ? 0.35 : 0), 0, 0.97);
}
export function motivoNoDinero(mundo: Mundo, que: 'dar' | 'prestar' | 'pedir', id: string, importe: number): string | null {
  if (!(que === 'pedir' ? puedeDejarte(mundo, id) : paraDinero(mundo).includes(id))) return 'Ahora no puedes hablar de dinero con esa persona';
  if (!(importe >= 1)) return 'Elige una cantidad';
  if (que === 'prestar' && debe(mundo, id)) return 'Todavía tiene algo pendiente contigo';
  if (que === 'pedir') {
    if (mundo.anio - (mundo.datos.propuestas.pedidos[id] ?? -9) < (persona(mundo, mundo.protagonistaId).progenitores.includes(id) ? 1 : 2)) return 'Ya se lo pediste hace poco';
    if (mundo.datos.dinero.prestamos.some((p) => p.a === persona(mundo, id).nombre)) return 'Antes tienes que devolverle lo que le debes';
  }
  return motivoNoHacer(mundo, que === 'pedir' ? PEDIR(id) : que === 'dar' ? DAR(id, importe) : paso(que, id, importe));
}
/** Da dinero a alguien: primero tapa sus deudas. */
function entregar(mundo: Mundo, id: string, importe: number) {
  const r = mundo.datos.riqueza[id];
  if (!r) return;
  const tapa = Math.min(r.deudas ?? 0, importe);
  if (r.deudas) r.deudas = r.deudas - tapa || undefined;
  r.ahorros += importe - tapa;
}
/** Una cantidad se agradece según lo que ayuda a quien la recibe. */
const seNota = (mundo: Mundo, id: string, importe: number) => Math.min(12, 1 + 9 * Math.sqrt(importe / Math.max(1, renta(mundo, 6000, id) + (mundo.datos.riqueza[id]?.ahorros ?? 0) * 0.4)));
const dadoEsteAnio = (mundo: Mundo, id: string) => { const d = mundo.datos.propuestas.dado; return d?.anio === mundo.anio ? d.a[id] ?? 0 : 0; };

const RITMO = 0.32;
const quien = (mundo: Mundo, id: string) => mayuscula(tuPersona(mundo, id));
const recientes = (mundo: Mundo, tipo: TipoPropuesta, anios: number) => mundo.datos.propuestas.registro.some((r) => r.tipo === tipo && mundo.anio - r.anio < anios);
const debe = (mundo: Mundo, id: string) => mundo.datos.propuestas.enCurso.some((x) => x.personaId === id);

type Posible = Actual & { peso: number };
/** Quién podría pedirte u ofrecerte algo este año, y por qué precisamente esa persona. */
function posibles(ctx: Contexto): Posible[] {
  const { mundo, azar } = ctx, yo = protagonista(mundo), edad = edadDe(mundo, yo), { trabajo: t, dinero: d, estudios: { curso } } = mundo.datos, lista: Posible[] = [];
  const gente = Object.entries(mundo.datos.vinculos.con).filter(([id, v]) => !persona(mundo, id).fallecimiento && !v.distante && !v.enemistad && !debe(mundo, id) && !esMiPareja(mundo, id) && !bloqueado(mundo, id));
  const poner = (tipo: TipoPropuesta, personaId: string, peso: number, extra: Partial<Actual> = {}) => { if (peso > 0 && !recientes(mundo, tipo, PROPUESTAS[tipo].cada)) lista.push({ tipo, personaId, peso: peso * PROPUESTAS[tipo].peso, ...extra }); };
  for (const [id, v] of gente) {
    const p = persona(mundo, id), suya = edadDe(mundo, p), e = mundo.datos.ocupaciones.de[id]?.empleo, r = mundo.datos.riqueza[id], cerca = !lejosDeTi(mundo, id), familia = parentesco(mundo, yo.id, id) !== null;
    const adultos = edad >= 20 && suya >= 18;
    if (adultos && v.cercania >= 32 && d.efectivo > renta(mundo, 1500) && r) {
      const aprieta = (r.deudas ? 3 : 0) + (e?.estado === 'paro' ? 2 : 0) + (e?.propio ? 0.6 : 0);
      if (aprieta && r.ahorros < renta(mundo, 8000)) poner('dinero', id, aprieta * (familia ? 1.3 : 1), { importe: redondo(Math.min(d.efectivo * 0.4, renta(mundo, azar.entero(4, 45) * 100))), motivo: r.deudas ? 'Tiene deudas y no llega a fin de mes.' : e?.propio ? `Es para que ${e.propio.nombre} aguante unos meses.` : 'Lleva un tiempo sin trabajo.' });
    }
    if (adultos && cerca && v.cercania >= 45 && suya < 70 && (d.vivienda === 'propia' || d.vivienda === 'alquiler') && !parejaActual(mundo, id)) {
      const roto = mundo.datos.parejas.some((x) => x.fin === 'ruptura' && x.hasta !== null && mundo.anio - x.hasta <= 1 && (x.a === id || x.b === id));
      poner('alojamiento', id, (roto ? 5 : 0) + (e?.estado === 'paro' ? 1.5 : 0), { motivo: roto ? 'Acaba de separarse y no tiene adónde ir.' : 'Sin trabajo no puede pagar el alquiler.' });
    }
    if (edad >= 18 && edad < 60 && !t.jubilacion && !curso && v.conoces && ['trabajo', 'clase', 'jefe'].includes(v.conoces.papel ?? '') && !v.papel && e?.estado === 'trabaja' && e.empresa && !e.empresa.startsWith('la') && cerca) poner('trabajo', id, 0.5 + e.puesto * 0.6 + (t.empleo ? 0 : 1.5), { empresa: e.empresa });
    if (edad >= 14 && familia && cerca && v.cercania >= 35 && suya >= 20 && hijosDe(mundo, id).some((h) => !h.fallecimiento && h.id !== yo.id && edadDe(mundo, h) <= 10 && h.ciudadId === yo.ciudadId)) poner('cuidar', id, 1.6);
    if (edad >= 21 && edad < 68 && suya >= 21 && suya < 62 && v.cercania >= 45 && d.efectivo > renta(mundo, 6000) && e?.oficio && !oficioPorId(e.oficio).aparte && (e.estado === 'paro' || (e.estado === 'trabaja' && !e.propio))) poner('negocio', id, (tieneRasgo(mundo, id, 'ambicioso') || tieneRasgo(mundo, id, 'valiente') ? 1.6 : 0.4) * (facilidadPara(caracterDe(mundo, id), 'negocios') / 50), { importe: redondo(Math.min(d.efectivo * 0.35, renta(mundo, azar.entero(3, 20) * 1000))) });
    if (edad >= 12 && cerca && v.cercania >= AMIGO && !familia && Math.abs(suya - edad) <= 12 && !esEx(mundo, id)) poner('presentar', id, tieneRasgo(mundo, id, 'sociable') ? 0.8 : 0.25);
    if (edad >= 18 && suya >= 20 && v.cercania >= 58 && d.efectivo < renta(mundo, 700) && r && r.ahorros > renta(mundo, 6000)) poner('prestarte', id, (familia ? 1.5 : 0.7) * (tieneRasgo(mundo, id, 'generoso') ? 2 : tieneRasgo(mundo, id, 'egoista') ? 0.2 : 1), { importe: redondo(Math.min(r.ahorros * 0.3, renta(mundo, azar.entero(8, 30) * 100))) });
    if (edad >= 25 && suya >= 73 && /^(padre|madre|suegr[oa]|padrastro|madrastra)$/.test(etiqueta(mundo, id)) && cerca) poner('mayor', id, 0.8 + (suya - 73) / 8, { importe: aqui(mundo, 2400) });
    if (p.progenitores.includes(yo.id) && suya >= 16) {
      const animo = mundo.datos.animo[id]?.valor ?? 60, motivo = e?.estado === 'paro' ? 'Ha perdido el trabajo.' : r?.deudas ? 'Se le han juntado las facturas.' : animo < 50 ? 'Lleva semanas sin levantar cabeza.' : null;
      if (motivo) poner('hijo', id, 1.6, { motivo, importe: redondo(Math.max(renta(mundo, 300), Math.min(d.efectivo * 0.3, renta(mundo, 2500)))) });
    }
    if (edad >= 6 && suya >= 5 && cerca && v.cercania >= 38) {
      const boda = mundo.datos.parejas.some((x) => x.tipo === 'matrimonio' && x.hasta === null && (x.a === id || x.b === id) && mundo.anio - x.desde <= 3);
      const propio = e?.propio && mundo.anio - e.propio.desde <= 1;
      if (propio && edad >= 18) poner('invitacion', id, 1.2, { motivo: `Abre ${e!.propio!.nombre} y quiere que estés el primer día.` });
      else if (boda && edad >= 14 && v.cercania >= AMIGO - 8) poner('invitacion', id, 0.8, { motivo: 'Celebra su aniversario de boda por todo lo alto.' });
      else poner('invitacion', id, 0.12, { motivo: suya < 18 ? 'Cumple años y lo celebra en casa.' : `Cumple ${suya} años y ha juntado a todo el mundo.` });
    }
  }
  // Un ex puede aparecer aunque hiciera años que no hablabais.
  if (edad >= 18) for (const [id, v] of Object.entries(mundo.datos.vinculos.con)) {
    const p = persona(mundo, id);
    if (p.fallecimiento || !esEx(mundo, id) || bloqueado(mundo, id) || v.enemistad || debe(mundo, id)) continue;
    const fin = mundo.datos.parejas.findLast((x) => (x.a === id && x.b === yo.id) || (x.b === id && x.a === yo.id))?.hasta ?? mundo.anio;
    if (mundo.anio - fin >= 1) poner('ex', id, 0.25 + v.maxima / 160 - (conPareja(mundo, id) ? 0.2 : 0));
  }
  if (edad >= 18) for (const [id, r] of Object.entries(mundo.datos.pasado.gente)) {
    const anios = mundo.anio - r.desde;
    if (r.v && !r.v.ajena && !r.p.fallecimiento && !r.v.enemistad && anios >= 5 && edadDe(mundo, r.p) >= 16) poner('reencuentro', id, 0.02 + r.v.maxima / 900 + Math.min(anios, 30) / 900);
  }
  return lista;
}

/** El viaje que te proponen: siempre razonable, y pagas solo tu parte. */
const planDe = (paisId: string): PlanViaje => ({ paisId, con: 'solo', transporte: 'avion', clase: 'economica', alojamiento: 'estandar' });
const invitacionPorId = (id: string) => INVITACIONES.find((i) => i.id === id)!;
/** De los últimos años con esa persona: cuántas veces has dicho que no y cuántas que sí. */
function historial(mundo: Mundo, id: string): { no: number; si: number } {
  const suyas = mundo.datos.propuestas.registro.filter((r) => r.personaId === id && (r.tipo === 'plan' || r.tipo === 'invitacion') && mundo.anio - r.anio <= 6);
  return { no: suyas.filter((r) => !r.acepta).length, si: suyas.filter((r) => r.acepta).length };
}
const RITMO_PLANES = 0.36;
/** Alguien te propone un plan. A quien siempre dice que no se le deja de llamar; a quien se apunta a todo, se le llama más. */
function invitar(ctx: Contexto) {
  const { mundo, azar } = ctx, yo = protagonista(mundo), edad = edadDe(mundo, yo), { con } = mundo.datos.vinculos, amigos = new Set(amistades(mundo)), diario = new Set(conPapel(mundo, 'clase', 'trabajo'));
  if (edad < 8 || mundo.datos.enfermedades.baja >= 0.6) return;
  const lista: { peso: number; i: Invitacion; id: string; paisId?: string; importe?: number }[] = [];
  const destino = azar.elegir(PAISES.filter((p) => distancia(yo.paisId, p.id) === 'cerca' && p.id !== yo.paisId && !destinoCerrado(mundo, p.id))), precio = { mismo: presupuestoViaje(mundo, planDe(yo.paisId)).total, cerca: destino ? presupuestoViaje(mundo, planDe(destino.id)).total : 0 };
  for (const [id, v] of Object.entries(con)) {
    const p = persona(mundo, id), suya = edadDe(mundo, p), pareja = esMiPareja(mundo, id), familia = esFamilia(mundo, id);
    if (p.fallecimiento || v.distante || v.enemistad || bloqueado(mundo, id) || lejosDeTi(mundo, id) || v.cercania < (diario.has(id) ? 20 : 32) || v.trato.roce > 60) continue;
    const { no, si } = historial(mundo, id);
    if (no >= 3 && !si) continue;
    const ganas = (0.4 + v.cercania / 100) * (1 + si * 0.25) / (1 + no * 0.8) * (tieneRasgo(mundo, id, 'sociable') || tieneRasgo(mundo, id, 'extrovertido') ? 1.5 : tieneRasgo(mundo, id, 'introvertido') ? 0.6 : 1);
    for (const i of INVITACIONES) {
      if (noPega(mundo, `${i.texto} ${i.si}`)) continue;
      const encaja = i.de === 'pareja' ? pareja : i.de === 'familia' ? familia && !pareja && suya >= 22 && !p.progenitores.includes(yo.id) : i.de === 'amigo' ? amigos.has(id) && Math.abs(suya - edad) <= 20 : diario.has(id) && !pareja && !familia;
      if (!encaja || edad < i.edad[0] || edad > i.edad[1] || suya < i.edad[0]) continue;
      const importe = i.viaje ? precio[i.viaje] : undefined;
      if (importe !== undefined && (!importe || mundo.datos.dinero.efectivo < importe * 1.6)) continue;
      lista.push({ peso: ganas, i, id, ...(i.viaje && { paisId: i.viaje === 'mismo' ? yo.paisId : destino!.id, importe }) });
    }
  }
  if (!lista.length) return;
  // Primero qué, después quién.
  const { que } = azar.elegirPorPeso([...new Set(lista.map((x) => x.i))].map((que) => ({ que, peso: que.peso }))), x = azar.elegirPorPeso(lista.filter((y) => y.i === que));
  mundo.datos.propuestas.actual = { tipo: 'plan', personaId: x.id, plan: que.id, ...(x.paisId && { paisId: x.paisId, importe: x.importe }) };
  const poner = (t: string) => t.replace('{quien}', quien(mundo, x.id)).replace('{destino}', x.paisId === yo.paisId ? 'sin salir del país' : x.paisId ? paisPorId(x.paisId).nombre : '').replace('{importe}', enMoneda(mundo, x.importe ?? 0));
  ctx.emitir('decision.plantear', { origen: 'propuestas', sucesoId: 'plan', personaId: x.id, texto: poner(que.texto), opciones: [{ id: 'si', texto: que.si }, { id: 'luego', texto: 'Proponer otro día' }, { id: 'no', texto: 'Decirle que no' }] });
}
/** Rechazar duele más cuanto más lo haces, y según cómo se tome las cosas la otra persona. */
function declinar(ctx: Contexto, x: Actual) {
  const { mundo, azar } = ctx, { no } = historial(mundo, x.personaId), dolido = tieneRasgo(mundo, x.personaId, 'sensible') || tieneRasgo(mundo, x.personaId, 'rencoroso') ? 1.6 : tieneRasgo(mundo, x.personaId, 'tranquilo') ? 0.5 : 1;
  ctx.emitir('diario.anotar', { texto: `${azar.elegir(invitacionPorId(x.plan!).no)}${no >= 2 ? ' Últimamente siempre dices que no, y se nota.' : ''}`, tipo: esMiPareja(mundo, x.personaId) ? 'amor' : esFamilia(mundo, x.personaId) ? 'familia' : 'amistad', personas: [x.personaId], menor: true });
  ctx.emitir('vinculo.cambia', { personaId: x.personaId, cercania: -Math.round((2 + Math.min(4, no) * 1.5) * dolido), suceso: true });
}

function plantear(ctx: Contexto, x: Actual) {
  const { mundo, azar } = ctx, r = mundo.datos.pasado.gente[x.personaId], ficha = PROPUESTAS[x.tipo];
  mundo.datos.propuestas.actual = x;
  const nombre = r ? `${r.p.nombre}${r.v ? deDonde(r.v) : ''}` : quien(mundo, x.personaId), anios = r ? mundo.anio - r.desde : 0;
  const poner = (t: string) => t.replace('{quien}', nombre).replace('{importe}', enMoneda(mundo, x.importe ?? 0)).replace('{motivo}', x.motivo ?? '').replace('{empresa}', x.empresa ?? '').replace('{anios}', String(anios)).trim();
  ctx.emitir('decision.plantear', { origen: 'propuestas', sucesoId: x.tipo, ...(!r && { personaId: x.personaId }), texto: poner(azar.elegir(ficha.texto)), opciones: ficha.opciones.map(([id, t]) => ({ id, texto: poner(t) })) });
}

/** Lo que tiene que cumplirse con el tiempo: que te lo devuelvan, que se vaya de tu casa, que el negocio salga bien. */
/** Tocaba devolverlo y no lo ha hecho: tú dices qué pesa más, el dinero o la amistad. */
function noDevuelve(ctx: Contexto, { personaId, importe, otra }: { personaId: string; importe: number; otra?: true }) {
  const { mundo, azar } = ctx, { nombre } = persona(mundo, personaId), cuanto = enMoneda(mundo, importe);
  mundo.datos.propuestas.deuda = { personaId, importe, ...(otra && { otra }) };
  ctx.emitir('decision.plantear', {
    origen: 'prestamo', sucesoId: `deuda:${personaId}`, personaId, espera: true,
    texto: otra ? `${nombre} tampoco te ha devuelto esta vez los ${cuanto}. Dice que el mes que viene, seguro.` : azar.elegir([`${nombre} te debe ${cuanto} y acaba de subir fotos de sus vacaciones.`, `Ha pasado la fecha y ${nombre} no te ha devuelto los ${cuanto}. Te has cruzado con sus zapatillas nuevas, y con ${nombre} dentro.`, `${nombre} tenía que devolverte ${cuanto}. Hoy te ha pedido que pagues tú el café.`]),
    opciones: [
      { id: 'reclamar', texto: 'Pedírselo a la cara', detalle: 'Puede incomodarle, y puede funcionar' }, ...(otra ? [] : [{ id: 'plazo', texto: 'Darle más tiempo', detalle: 'Un par de años más' }]),
      { id: 'perdonar', texto: 'Perdonarle la deuda', detalle: 'No verás el dinero' }, { id: 'contarlo', texto: 'Contarlo delante de todos', detalle: 'Vergüenza asegurada' },
      ...(esFamilia(mundo, personaId) || esMiPareja(mundo, personaId) ? [] : [{ id: 'cortar', texto: 'No volver a hablarle' }]),
    ],
  });
}
function resolverDeuda(ctx: Contexto, opcion: string) {
  const { mundo, azar } = ctx, d = mundo.datos.propuestas, x = d.deuda, v = x && mundo.personas[x.personaId] && vinculoCon(mundo, x.personaId);
  delete d.deuda;
  if (!x || !v) return;
  const { personaId, importe } = x, r = mundo.datos.riqueza[personaId], cuanto = enMoneda(mundo, importe), nota = (texto: string, cercania: number, felicidad: number) => {
    ctx.emitir('diario.anotar', { texto, tipo: 'dinero', personas: [personaId], importante: true });
    if (cercania) ctx.emitir('vinculo.cambia', { personaId, cercania, suceso: true });
    ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad });
  };
  const cobrar = (parte: number) => { const n = Math.max(1, Math.round(importe * parte)); if (r) r.ahorros = Math.max(0, r.ahorros - n); ctx.emitir('dinero.mueve', { concepto: 'Préstamos a conocidos', importe: n }); return enMoneda(mundo, n); };
  const puede = (r?.ahorros ?? 0) >= importe, paga = limitar((puede ? 0.55 : 0.2) + v.cercania / 400 + (tieneRasgo(mundo, personaId, 'responsable') ? 0.15 : 0) - (tieneRasgo(mundo, personaId, 'egoista') ? 0.2 : 0), 0.08, 0.85);
  switch (opcion) {
    case 'plazo': d.enCurso.push({ tipo: 'dinero', personaId, importe, hasta: mundo.anio + 2, otra: true }); return nota('Le has dado más tiempo a {persona}. Te lo ha agradecido tanto que casi te sientes mal por esperarlo.', 9, -1);
    case 'perdonar': tocar(v.trato, { confianza: 8, respeto: 4 }); return nota(`Le has perdonado los ${cuanto} a {persona}. Se le han quitado diez años de encima, y a ti un peso.`, 15, 1);
    case 'reclamar':
      if (azar.ocurre(paga)) return nota(`Se lo has pedido a {persona} a la cara. Se ha puesto roj<o|a> y te ha devuelto los ${cobrar(1)} esa misma tarde.`, -1, 4);
      tocar(v.trato, { roce: 12 });
      return azar.ocurre(0.45) ? nota(`Se lo has pedido a {persona}. Te ha dado ${cobrar(0.5)} y ha dicho que con eso estáis en paz.`, -6, -2) : nota('Se lo has pedido a {persona}. Te ha dicho que parece mentira que le hables de dinero.', -10, -4);
    case 'contarlo':
      ctx.emitir('reputacion.cambia', { puntos: -1 }); tocar(v.trato, { roce: 25, confianza: -15 });
      return azar.ocurre(Math.min(0.92, paga + 0.25)) ? nota(`Lo has contado delante de todos. {persona} te ha dejado ${cobrar(1)} en la mesa y se ha ido sin despedirse.`, -24, 0) : nota('Lo has contado delante de todos. {persona} ha dicho que era mentira, y la mitad no sabe a quién creer.', -28, -5);
    case 'cortar': v.distante = true; v.cercania = Math.min(v.cercania, 12); return nota(`Has dejado de hablarte con {persona}. Te ha costado ${cuanto} saber cómo era.`, 0, -5);
  }
}

function vencer(ctx: Contexto, x: Mundo['datos']['propuestas']['enCurso'][number]) {
  const { mundo, azar } = ctx, d = mundo.datos.propuestas, p = mundo.personas[x.personaId], v = vinculoCon(mundo, x.personaId);
  d.enCurso = d.enCurso.filter((y) => y !== x);
  if (!p || p.fallecimiento || !v) return;
  const e = mundo.datos.ocupaciones.de[p.id]?.empleo, r = mundo.datos.riqueza[p.id], c = caracterDe(mundo, p.id);
  const contar = (texto: string, cercania: number, felicidad: number, bien: boolean) => {
    ctx.emitir('diario.anotar', { texto, tipo: x.tipo === 'alojamiento' ? 'amistad' : 'dinero', personas: [p.id] });
    ctx.emitir('vinculo.cambia', { personaId: p.id, cercania, suceso: true });
    ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad });
    ctx.emitir('propuesta.acaba', { personaId: p.id, tipo: x.tipo, bien });
  };
  if (x.tipo === 'dinero') {
    const cumple = limitar(0.52 + c.atributos[ATRIBUTO_CONFIANZA] / 220 + v.cercania / 320 - (e?.estado === 'paro' ? 0.25 : 0) - (r?.deudas ? 0.2 : 0), 0.1, 0.96);
    if (!azar.ocurre(cumple)) {
      contar(`{persona} no te ha devuelto los ${enMoneda(mundo, x.importe)}, y cambia de tema cada vez que sale el asunto.`, d.deuda ? -16 : -8, -5, false);
      return d.deuda ? undefined : noDevuelve(ctx, x);
    }
    if (r) r.ahorros = Math.max(0, r.ahorros - x.importe);
    ctx.emitir('dinero.mueve', { concepto: 'Préstamos a conocidos', importe: x.importe });
    return contar(`{persona} te ha devuelto los ${enMoneda(mundo, x.importe)} que le prestaste.`, 6, 3, true);
  }
  if (x.tipo === 'alojamiento') {
    const bien = azar.ocurre(limitar(0.55 + v.cercania / 300 + c.atributos.disciplina / 400, 0.2, 0.92));
    return bien ? contar('{persona} ya tiene su propio sitio. Se ha ido de tu casa dejándola más limpia que cuando llegó.', 9, 3, true) : contar('{persona} se ha ido por fin de tu casa, después de meses de platos sin fregar.', -8, -2, false);
  }
  if (!e?.propio || e.propio.nombre !== x.nombre) return contar(`El negocio de {persona} no salió adelante. Has perdido los ${enMoneda(mundo, x.importe)} que pusiste.`, -4, -6, false);
  const saca = Math.round(x.importe * (0.9 + azar.decimal() * 1.1 + facilidadPara(c, 'negocios') / 140));
  ctx.emitir('dinero.mueve', { concepto: 'Negocio de un conocido', importe: saca });
  contar(`A ${x.nombre} le va bien, y {persona} te ha comprado tu parte por ${enMoneda(mundo, saca)}.`, 8, 6, true);
}

function aceptar(ctx: Contexto, x: Actual, opcion: string) {
  const { mundo, azar } = ctx, d = mundo.datos.propuestas, yo = mundo.protagonistaId, p: Persona | undefined = mundo.personas[x.personaId], importe = x.importe ?? 0;
  const contar = (texto: string, cercania: number, felicidad = 0, importante = false) => {
    ctx.emitir('diario.anotar', { texto, tipo: 'amistad', personas: [x.personaId], importante });
    if (cercania) ctx.emitir('vinculo.cambia', { personaId: x.personaId, cercania, suceso: true });
    if (felicidad) ctx.emitir('persona.efecto', { personaId: yo, felicidad });
  };
  switch (x.tipo) {
    case 'dinero': {
      const pones = opcion === 'mitad' ? Math.round(importe / 2) : importe, r = mundo.datos.riqueza[x.personaId];
      ctx.emitir('dinero.mueve', { concepto: 'Préstamos a conocidos', importe: -pones });
      if (r?.deudas) r.deudas = Math.max(0, r.deudas - pones) || undefined; else if (r) r.ahorros += pones;
      d.enCurso.push({ tipo: 'dinero', personaId: x.personaId, importe: pones, hasta: mundo.anio + azar.entero(1, 4) });
      return contar(`Le has dejado ${enMoneda(mundo, pones)} a {persona}. Ha prometido devolvértelo.`, opcion === 'mitad' ? 5 : 11, 1);
    }
    case 'alojamiento':
      d.enCurso.push({ tipo: 'alojamiento', personaId: x.personaId, importe: 0, hasta: mundo.anio + 1 });
      return contar('{persona} se ha instalado en tu casa una temporada.', 12, 1);
    case 'trabajo':
      ctx.emitir('trabajo.oportunidad', { empresa: x.empresa });
      return contar(`{persona} ha hablado de ti en ${x.empresa}. Tienes la oferta en «Trabajo y estudios».`, 6, 2);
    case 'cuidar': {
      for (const h of hijosDe(mundo, x.personaId)) if (vinculoCon(mundo, h.id) && !h.fallecimiento && h.id !== yo) ctx.emitir('vinculo.cambia', { personaId: h.id, cercania: 9, suceso: true });
      return contar(azar.elegir(['Has cuidado de los niños de {persona} todo el fin de semana. Te han pintado las uñas y la pared.', 'Te has quedado con los niños de {persona}. Se han dormido a la quinta historia.']), 9, 3);
    }
    case 'negocio': {
      const nombre = emprender(ctx, x.personaId);
      ctx.emitir('dinero.mueve', { concepto: 'Negocio de un conocido', importe: -importe });
      d.enCurso.push({ tipo: 'negocio', personaId: x.personaId, importe, hasta: mundo.anio + azar.entero(3, 6), nombre });
      return contar(`Has puesto ${enMoneda(mundo, importe)} en ${nombre}, el negocio de {persona}.`, 9, 3, true);
    }
    case 'invitacion': {
      if (edadDe(mundo, protagonista(mundo)) >= 18) ctx.emitir('dinero.mueve', { concepto: 'Regalos', importe: -aqui(mundo, 60) });
      return contar(azar.elegir(['Has ido a la celebración de {persona}. Había más comida que gente, y había mucha gente.', 'Has pasado un día estupendo en casa de {persona}.']), 8, 5);
    }
    case 'plan': {
      const i = invitacionPorId(x.plan!), tipo = esMiPareja(mundo, x.personaId) ? 'amor' as const : esFamilia(mundo, x.personaId) ? 'familia' as const : 'amistad' as const;
      if (opcion === 'luego') {
        const cuaja = azar.ocurre(0.5);
        ctx.emitir('vinculo.cambia', { personaId: x.personaId, cercania: cuaja ? 3 : -1, suceso: true });
        if (cuaja) ctx.emitir('persona.efecto', { personaId: yo, felicidad: 1.5 });
        return ctx.emitir('diario.anotar', { texto: cuaja ? 'Le has propuesto otro día a {persona}, y habéis quedado de verdad. Un pequeño milagro.' : 'Le has propuesto otro día a {persona}. Seguís buscando fecha.', tipo, personas: [x.personaId], menor: true });
      }
      if (i.viaje && x.paisId) {
        ctx.emitir('dinero.mueve', { concepto: 'Viajes', importe: -importe });
        return vivirViaje(ctx, planDe(x.paisId), [x.personaId], 1);
      }
      const bien = azar.ocurre(i.base);
      if (i.coste && edadDe(mundo, protagonista(mundo)) >= 18) ctx.emitir('dinero.mueve', { concepto: 'Ocio', importe: -aqui(mundo, i.coste) });
      ctx.emitir('diario.anotar', { texto: azar.elegir(bien ? i.bien : i.mal), tipo, personas: [x.personaId], menor: true });
      ctx.emitir('vinculo.cambia', { personaId: x.personaId, cercania: bien ? i.cercania : 1, suceso: true });
      ctx.emitir('persona.efecto', { personaId: yo, felicidad: bien ? i.animo : -1, salud: i.salud });
      ctx.emitir('persona.efecto', { personaId: x.personaId, felicidad: 2 });
      if (i.aprende) ctx.emitir('persona.aprende', { personaId: yo, habilidad: [i.aprende === 'baile' ? 'deporte' : i.aprende, 0.8]});
      if (i.gente && azar.ocurre(i.gente)) ctx.emitir('diario.anotar', { texto: 'Allí has conocido a {persona}. Habéis hablado como si os conocierais de antes.', tipo: 'amistad', personas: [presentar(ctx, azar.entero(34, 50)).id], menor: true });
      return;
    }
    case 'viaje':
      ctx.emitir('dinero.mueve', { concepto: 'Viajes', importe: -importe });
      if (azar.ocurre(0.12)) return contar('El viaje con {persona} ha acabado en silencio en el coche: seis horas para discutir por un desvío.', -9, -3);
      return contar(azar.elegir(['Has viajado con {persona}. Os habéis perdido dos veces y las dos han sido lo mejor del viaje.', 'Unos días fuera con {persona}: poco dormir, mucho reír y una multa de aparcamiento.']), 10, 8);
    case 'presentar': {
      const nueva = presentar(ctx, 44);
      ctx.emitir('diario.anotar', { texto: `${p?.nombre ?? 'Alguien'} te ha presentado a {persona}. Habéis acabado hablando los dos aparte.`, tipo: 'amistad', personas: [nueva.id] });
      return void ctx.emitir('vinculo.cambia', { personaId: x.personaId, cercania: 4, suceso: true });
    }
    case 'prestarte': {
      const r = mundo.datos.riqueza[x.personaId];
      if (r) r.ahorros = Math.max(0, r.ahorros - importe);
      ctx.emitir('dinero.mueve', { concepto: 'Préstamos de los tuyos', importe });
      deber(mundo, { pendiente: importe, interes: 0, cuota: Math.ceil(importe / 4), a: p?.nombre ?? 'Un conocido' });
      return contar(`{persona} te ha prestado ${enMoneda(mundo, importe)}. Se lo irás devolviendo en cuatro años, sin intereses.`, 6, 4);
    }
    case 'mayor':
      if (opcion === 'pagar') { ctx.emitir('dinero.mueve', { concepto: 'Ayuda a tus padres', importe: -importe }); ctx.emitir('persona.efecto', { personaId: x.personaId, salud: 1.5, felicidad: 3 }); return contar('Has contratado a alguien para que ayude a {persona} por las mañanas. Dice que cocina con poca sal.', 6, 1); }
      ctx.emitir('persona.efecto', { personaId: x.personaId, salud: 2, felicidad: 7 });
      return contar('Este año has pasado muchas tardes en casa de {persona}: compra, pastillas y las mismas historias, que ya te sabes.', 14, 2, true);
    case 'hijo': {
      const v = vinculoCon(mundo, x.personaId);
      if (opcion === 'dinero') { const r = mundo.datos.riqueza[x.personaId]; ctx.emitir('dinero.mueve', { concepto: 'Ayuda a tus hijos', importe: -importe }); if (r?.deudas) r.deudas = Math.max(0, r.deudas - importe) || undefined; else if (r) r.ahorros += importe; }
      else { if (v) tocar(v.trato, { confianza: 8, intimidad: 8 }); }
      ctx.emitir('persona.efecto', { personaId: x.personaId, felicidad: opcion === 'dinero' ? 6 : 10 });
      return contar(opcion === 'dinero' ? 'Has ayudado a {persona} con dinero. Ha dicho «te lo devuelvo» y los dos sabéis que no hace falta.' : 'Has escuchado a {persona} hasta las tantas. No has arreglado nada y, aun así, algo se ha arreglado.', opcion === 'dinero' ? 8 : 12, 2);
    }
    case 'ex': {
      const v = vinculoCon(mundo, x.personaId);
      if (v) { delete v.distante; v.quimica = limitar(v.quimica + (opcion === 'quedar' ? 6 : 0)); }
      if (opcion === 'escribir') return contar('Le has contestado a {persona}. Dos mensajes amables y un punto final bien puesto.', 7, 1);
      const pareja = parejaActual(mundo, yo);
      if (pareja && azar.ocurre(0.25)) { const w = vinculoCon(mundo, pareja.a === yo ? pareja.b : pareja.a); if (w) tocar(w.trato, { roce: 10, confianza: -5 }); }
      return azar.ocurre(0.72) ? contar('Has quedado con {persona}. Os habéis pedido perdón por cosas que el otro ya no recordaba.', 20, 4, true) : contar('Has quedado con {persona}. A la media hora ya discutíais por lo de siempre.', -6, -4);
    }
    case 'reencuentro': {
      if (!p && !mundo.datos.pasado.gente[x.personaId]) return;
      const anios = mundo.anio - (mundo.datos.pasado.gente[x.personaId]?.desde ?? mundo.anio), v = reencontrar(ctx, x.personaId, undefined, opcion === 'quedar' ? 48 : 34);
      return contar(opcion === 'quedar' ? `Has quedado con {persona}${deDonde(v)}, después de ${anios} años. A los cinco minutos era como si nada.` : `Has empezado a escribirte otra vez con {persona}${deDonde(v)}.`, 0, opcion === 'quedar' ? 7 : 3, opcion === 'quedar');
    }
  }
}

export const propuestas: Sistema = {
  id: 'propuestas',
  propio: true,

  iniciar: ({ mundo }) => void (mundo.datos.propuestas = { actual: null, enCurso: [], registro: [], pedidos: {} }),
  olvida({ mundo: { datos: { propuestas: d } } }, id) {
    d.enCurso = d.enCurso.filter((x) => x.personaId !== id);
    if (d.actual?.personaId === id) d.actual = null;
    if (d.deuda?.personaId === id) delete d.deuda;
    delete d.pedidos[id];
  },

  anual(ctx) {
    const { mundo, azar } = ctx, d = mundo.datos.propuestas;
    if (protagonista(mundo).fallecimiento) return;
    for (const x of d.enCurso.filter((y) => y.hasta <= mundo.anio)) vencer(ctx, x);
    if (mundo.datos.sucesos.pendiente || enPrision(mundo) || enFilas(mundo)) return;
    if (!azar.ocurre(RITMO)) return azar.ocurre(RITMO_PLANES) ? invitar(ctx) : undefined;
    const lista = posibles(ctx);
    if (!lista.length) return;
    // Primero qué, después quién: así no gana siempre lo que puede pedir más gente.
    const tipos = [...new Set(lista.map((x) => x.tipo))].map((tipo) => ({ tipo, peso: PROPUESTAS[tipo].peso })), { tipo } = azar.elegirPorPeso(tipos);
    const { peso: _, ...elegida } = azar.elegirPorPeso(lista.filter((x) => x.tipo === tipo));
    plantear(ctx, elegida);
  },

  escucha: {
    'dinero.dar'(ctx, { personaId, importe }) {
      const { mundo } = ctx, motivo = motivoNoDinero(mundo, 'dar', personaId, importe), da = Math.round(importe), antes = dadoEsteAnio(mundo, personaId), d = mundo.datos.propuestas;
      if (motivo) throw new Error(motivo);
      // Cuenta lo que le has dado en todo el año: repartirlo en muchas veces no se agradece más que darlo de una.
      const nota = seNota(mundo, personaId, antes + da) - (antes ? seNota(mundo, personaId, antes) : 0);
      d.dado = { anio: mundo.anio, a: { ...(d.dado?.anio === mundo.anio ? d.dado.a : {}), [personaId]: antes + da } };
      hacer(ctx, DAR(personaId, da));
      ctx.emitir('dinero.mueve', { concepto: 'Ayudas a los tuyos', importe: -da });
      entregar(mundo, personaId, da);
      ctx.emitir('vinculo.cambia', { personaId, cercania: Math.round(nota), suceso: true });
      ctx.emitir('persona.efecto', { personaId, felicidad: Math.round(nota / 2) });
      if (!antes) ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 2 });
      ctx.emitir('diario.anotar', { texto: `Le has dado ${enMoneda(mundo, da)}${antes ? ' más' : ''} a {persona}. ${nota > 6 ? 'No sabía qué decir.' : antes ? 'Te ha vuelto a dar las gracias.' : 'Lo ha agradecido.'}`, tipo: 'dinero', personas: [personaId] });
    },
    'dinero.prestar'(ctx, { personaId, importe }) {
      const { mundo, azar } = ctx, motivo = motivoNoDinero(mundo, 'prestar', personaId, importe), pone = Math.round(importe);
      if (motivo) throw new Error(motivo);
      hacer(ctx, paso('prestar', personaId, pone));
      ctx.emitir('dinero.mueve', { concepto: 'Préstamos a conocidos', importe: -pone });
      entregar(mundo, personaId, pone);
      mundo.datos.propuestas.enCurso.push({ tipo: 'dinero', personaId, importe: pone, hasta: mundo.anio + azar.entero(1, 4) });
      ctx.emitir('vinculo.cambia', { personaId, cercania: 4, suceso: true });
      ctx.emitir('diario.anotar', { texto: `Le has dejado ${enMoneda(mundo, pone)} a {persona}. Ha prometido devolvértelo.`, tipo: 'dinero', personas: [personaId] });
    },
    'dinero.pedir'(ctx, { personaId, importe }) {
      const { mundo, azar } = ctx, motivo = motivoNoDinero(mundo, 'pedir', personaId, importe), pide = Math.round(importe);
      if (motivo) throw new Error(motivo);
      const seguido = mundo.anio - (mundo.datos.propuestas.pedidos[personaId] ?? -9) < 3 ? 0.2 : 0;
      hacer(ctx, PEDIR(personaId));
      mundo.datos.propuestas.pedidos[personaId] = mundo.anio;
      const v = vinculoCon(mundo, personaId)!, r = mundo.datos.riqueza[personaId]!, familia = parentesco(mundo, mundo.protagonistaId, personaId) !== null, generoso = tieneRasgo(mundo, personaId, 'generoso') ? 0.25 : tieneRasgo(mundo, personaId, 'egoista') ? -0.35 : 0;
      const puede = pide <= r.ahorros * 0.5, quiere = limitar(v.cercania / 100 - 0.12 + (familia ? 0.15 : 0) + generoso - (r.ahorros ? pide / r.ahorros : 1) * 0.5 - seguido, 0, 0.95);
      const decir = (texto: string, cercania: number) => { ctx.emitir('vinculo.cambia', { personaId, cercania, suceso: true }); ctx.emitir('diario.anotar', { texto, tipo: 'dinero', personas: [personaId] }); };
      if (!puede || !azar.ocurre(quiere)) return decir(!puede ? '{persona} no tiene tanto. Te ha enseñado la cuenta para que le creas.' : seguido ? '{persona} te ha dicho que no: todavía se acuerda de la última vez.' : familia ? '{persona} te ha dicho que esta vez no. Dice que te vendrá bien apañarte.' : '{persona} te ha dicho que no presta dinero, y ha cambiado de tema.', puede ? -5 : -2);
      r.ahorros -= pide;
      const regalo = !azar.ocurre(loCuentaComoDeuda(mundo, personaId, pide)), dado = enMoneda(mundo, pide), padres = protagonista(mundo).progenitores.includes(personaId);
      ctx.emitir('dinero.mueve', { concepto: regalo ? 'Regalos de los tuyos' : 'Préstamos de los tuyos', importe: pide });
      if (!regalo) deber(mundo, { pendiente: pide, interes: 0, cuota: Math.ceil(pide / 4), a: persona(mundo, personaId).nombre });
      const frases = regalo
        ? edadDe(mundo, protagonista(mundo)) < 18 ? [`{persona} te ha dado ${dado}. «No te lo gastes todo el primer día», ha dicho.`, `{persona} te ha dado ${dado} y te ha guiñado un ojo: «De esto, ni palabra».`]
          : padres ? [`{persona} te ha dado ${dado}. «Para eso estamos», ha dicho, y no quiere ni oír hablar de devolverlo.`, `{persona} te ha dado ${dado} y ha pedido una sola cosa a cambio: que llames más.`]
          : familia ? [`{persona} te ha dado ${dado} y no quiere que se lo devuelvas.`] : [`{persona} te ha dado ${dado}. Dice que no es un préstamo, que ya le invitarás a algo.`, `{persona} te ha dado ${dado} y ha dicho que entre vosotros no se lleva la cuenta.`]
        : padres ? [`{persona} te ha dejado ${dado}, pero esta vez quiere que se lo devuelvas. Lo harás en cuatro años, sin intereses.`] : [`{persona} te ha prestado ${dado} y lo ha apuntado. Se lo devolverás en cuatro años, sin intereses.`, `{persona} te ha prestado ${dado}: «Pero me lo devuelves, ¿eh?». Lo harás en cuatro años, sin intereses.`];
      decir(azar.elegir(frases), regalo ? 1 : -2);
    },
    'decision.respondida'(ctx, { origen, opcionId }) {
      if (origen === 'prestamo') return resolverDeuda(ctx, opcionId);
      const d = ctx.mundo.datos.propuestas, x = d.actual;
      if (origen !== 'propuestas' || !x) return;
      d.actual = null;
      const acepta = opcionId !== 'no';
      d.registro = [...d.registro, { tipo: x.tipo, personaId: x.personaId, anio: ctx.mundo.anio, acepta }].slice(-40);
      if (acepta) aceptar(ctx, x, opcionId);
      else if (x.tipo === 'plan') { if (ctx.mundo.personas[x.personaId]) declinar(ctx, x); }
      else {
        const { rechazo, texto } = { rechazo: PROPUESTAS[x.tipo].rechazo, texto: ctx.azar.elegir(PROPUESTAS[x.tipo].alNegarse) }, esta = !!ctx.mundo.personas[x.personaId];
        ctx.emitir('diario.anotar', { texto: esta ? texto : texto.replace('{persona}', ctx.mundo.datos.pasado.gente[x.personaId]?.p.nombre ?? 'esa persona'), tipo: 'amistad', menor: true, ...(esta && { personas: [x.personaId] }) });
        if (rechazo && esta) ctx.emitir('vinculo.cambia', { personaId: x.personaId, cercania: rechazo, suceso: true });
      }
      ctx.emitir('propuesta.respondida', { personaId: x.personaId, tipo: x.tipo, acepta });
    },
    /** Lo prestado a quien muere no vuelve. */
    'persona.fallece': ({ mundo: { datos: { propuestas: d } } }, { personaId }) => { d.enCurso = d.enCurso.filter((x) => x.personaId !== personaId); if (d.deuda?.personaId === personaId) delete d.deuda; },
  },
};
