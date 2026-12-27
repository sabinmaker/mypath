/** Trabajar por cuenta propia: sin jefe, sin sueldo fijo y sin empresa. Vives de quien te llama. */
import { PROFESIONES_VIGILADAS } from '../datos/justicia';
import { motivoAntecedentes, motivoAusente } from './ausencia';
import { motivoReinar } from './corona';
import { motivoProfesion } from './normas';
import { DEDICACION, PROFESIONES, profesionPorId, TARIFAS, type Dedicacion, type Profesion, type Tarifa } from '../datos/autonomo';
import { edadDe, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { caracterDe, soltura } from './caracter';
import { hacer, motivoNoHacer, type Requisitos } from './energia';
import { tusTitulos } from './estudios';
import { ciudadDe, oportunidades, renta } from './lugar';
import { rachaParo } from './ocupaciones';
import { porFama } from './popularidad';
import { audienciaDe, cuentasActivas, daDinero } from './redes';
import { limitar } from './salud';
import { conSuerte } from './suerte';
import { enMoneda, segunGenero } from './textos';

export interface PorTuCuenta {
  id: string; desde: number; dedicacion: Dedicacion; tarifa: Tarifa;
  /** Lo llena que tienes la agenda, de 0 a 100. */
  clientes: number;
  /** Encargos grandes de este año. */
  encargos: number;
  historial: { anio: number; ingresos: number; gastos: number; neto: number }[];
}
declare module '../motor/tipos' {
  interface DatosSistemas { autonomo: { actual: PorTuCuenta | null; antes: { id: string; desde: number; hasta: number }[] } }
  interface Eventos {
    /** `decidido`: viene de responder a una pregunta, así que no importa que ya espere la siguiente. */
    'autonomo.abrir': { id: string; dedicacion: Dedicacion; decidido?: true };
    'autonomo.ajustar': { tarifa?: Tarifa; dedicacion?: Dedicacion };
    'autonomo.clientes': Record<string, never>;
    'autonomo.encargo': Record<string, never>;
    /** La gente habla de cómo trabajas y la agenda lo nota. */
    'autonomo.agenda': { puntos: number };
    'autonomo.cerrar': Record<string, never>;
  }
}

const EDAD_TOPE = 80;
export const tuProfesion = (mundo: Mundo) => { const { actual } = mundo.datos.autonomo; return actual && { ...actual, ficha: profesionPorId(actual.id) }; };
export const nombreProfesion = (mundo: Mundo, p: Profesion) => segunGenero(p.nombre, protagonista(mundo).sexo);
/** Con una jornada completa en otro sitio, o ya con la pensión, solo quedan ratos. */
export const soloRatos = (mundo: Mundo) => mundo.datos.trabajo.empleo?.jornada === 'completa' || !!mundo.datos.trabajo.jubilacion;
const dedicacionReal = (mundo: Mundo, a: PorTuCuenta): Dedicacion => (soloRatos(mundo) ? 'ratos' : a.dedicacion);

/** De crear contenido se vive publicando: lo que entra ya se ha cobrado con cada publicación. */
const CREADOR = 'creador';
const agendaCreador = (mundo: Mundo) => limitar(10 + 10.5 * Math.log10(1 + audienciaDe(mundo).total), 4, 97);

export function faltaPara(mundo: Mundo, p: Profesion): string | null {
  if (p.id === CREADOR) return cuentasActivas(mundo).some((c) => daDinero(mundo, c)) ? null : 'Necesitas una cuenta en redes que ya gane dinero';
  const { titulos } = tusTitulos(mundo), { experiencia } = mundo.datos.trabajo, vale = p.titulos?.some((t) => titulos.includes(t)), anios = Math.max(0, ...p.oficios.map((o) => experiencia[o] ?? 0));
  if (p.titulos && !vale && !(p.seAprende && anios >= 2)) return p.seAprende ? 'Necesitas estudios de esto o dos años de oficio' : 'Te faltan los estudios';
  return !vale && anios < 2 && soltura(caracterDe(mundo, mundo.protagonistaId), p.habilidad) < p.nivel ? 'Todavía no se te da bastante bien' : null;
}
const general = (mundo: Mundo): string | null => {
  const yo = protagonista(mundo), edad = edadDe(mundo, yo);
  return yo.fallecimiento ? 'Esta vida ha terminado' : edad < 18 ? 'Podrás a los 18 años' : edad > EDAD_TOPE ? 'A tu edad ya no te apetece empezar'
    : mundo.datos.trabajo.jubilacion?.incapacidad ? 'Tienes reconocida la incapacidad' : motivoAusente(mundo) ?? motivoReinar(mundo) ?? (mundo.datos.sucesos.pendiente ? 'Antes tienes que tomar la decisión pendiente' : null);
};
export const costeEmpezar = (mundo: Mundo, p: Profesion) => Math.round(renta(mundo, 400 + p.fijos * 0.3) / 10) * 10;
export function motivoNoEmpezar(mundo: Mundo, p: Profesion, decidido = false): string | null {
  const o = mundo.datos.trabajo.empleo;
  return (decidido ? null : general(mundo)) ?? (PROFESIONES_VIGILADAS.has(p.id) ? motivoAntecedentes(mundo) : null) ?? motivoProfesion(mundo, p.id) ?? (mundo.datos.autonomo.actual ? 'Ya trabajas por tu cuenta' : o && mundo.datos.ejercito.actual ? 'En el ejército no se puede' : null) ?? faltaPara(mundo, p)
    ?? (mundo.datos.dinero.efectivo < costeEmpezar(mundo, p) ? `Necesitas ${enMoneda(mundo, costeEmpezar(mundo, p))} para empezar` : null);
}

/** Los clientes que acabarías teniendo si sigues así, de 0 a 100. */
export function clientelaPrevista(mundo: Mundo, a: PorTuCuenta): number {
  if (a.id === CREADOR) return agendaCreador(mundo);
  const p = profesionPorId(a.id), c = caracterDe(mundo, mundo.protagonistaId), { experiencia } = mundo.datos.trabajo;
  const sabe = soltura(c, p.habilidad), anios = Math.max(0, ...p.oficios.map((o) => experiencia[o] ?? 0));
  return limitar(20 + sabe * 0.42 + (c.atributos.carisma - 50) * 0.22 + (soltura(c, 'negocios') - 18) * 0.12 + Math.min(12, anios * 1.4) + Math.min(12, (mundo.anio - a.desde) * 1.6)
    + mundo.datos.carrera.prestigio * 0.18 + (mundo.datos.reputacion.valor - 50) * 0.16 + porFama(mundo) * 60 + (oportunidades(ciudadDe(mundo)) - 1) * 22 + TARIFAS[a.tarifa].clientes - (rachaParo(mundo) - 1) * 14, 4, 97);
}
/** Ajusta la facturación de las fichas para que trabajar por tu cuenta rinda como un sueldo del mismo oficio. */
const QUEDA = 0.84;
/** Lo que entra y lo que sale en un año con esa clientela. */
export function cuentasAutonomo(mundo: Mundo, a: PorTuCuenta, clientes = a.clientes) {
  if (a.id === CREADOR) { const n = mundo.datos.redes.cuentas.reduce((s, c) => s + c.anio.ingresos, 0); return { ingresos: n, gastos: 0, neto: n }; }
  const p = profesionPorId(a.id), { parte } = DEDICACION[dedicacionReal(mundo, a)], { baja } = mundo.datos.enfermedades;
  const ingresos = Math.round(renta(mundo, p.factura) * QUEDA * parte * (clientes / 72) * TARIFAS[a.tarifa].ingreso * (1 - baja * 0.7) + a.encargos * renta(mundo, p.factura) * 0.05);
  const gastos = Math.round(ingresos * p.material + renta(mundo, p.fijos) * Math.max(0.25, parte));
  const neto = ingresos - gastos;
  return { ingresos, gastos, neto };
}
export function lineasAutonomo(mundo: Mundo): { concepto: string; importe: number }[] {
  const { actual } = mundo.datos.autonomo;
  const neto = actual && actual.id !== CREADOR ? cuentasAutonomo(mundo, actual).neto : 0;
  return neto ? [{ concepto: 'Trabajo por tu cuenta', importe: neto }] : [];
}
/** Ingresos estables desde hace años: lo que mira un banco. */
export const autonomoSolido = (mundo: Mundo) => { const h = mundo.datos.autonomo.actual?.historial ?? []; return h.length >= 3 && h.slice(-3).every((x) => x.neto > renta(mundo, 11_000)); };

const CLIENTES: Requisitos = { clave: 'autonomo:clientes', energia: 9, porAnio: 2 };
const ENCARGO: Requisitos = { clave: 'autonomo:encargo', energia: 14, porAnio: 2 };
const activo = (mundo: Mundo) => (mundo.datos.autonomo.actual ? general(mundo) : 'No trabajas por tu cuenta');
const deCreador = (mundo: Mundo) => (mundo.datos.autonomo.actual?.id === CREADOR ? 'Tu trabajo está en Redes sociales' : null);
export const motivoNoClientes = (mundo: Mundo) => activo(mundo) ?? deCreador(mundo) ?? motivoNoHacer(mundo, CLIENTES);
export const motivoNoEncargo = (mundo: Mundo) => activo(mundo) ?? deCreador(mundo) ?? (mundo.datos.autonomo.actual!.clientes < 25 ? 'Primero necesitas que te conozcan' : motivoNoHacer(mundo, ENCARGO));

function cerrar(ctx: Contexto, texto: string) {
  const { mundo } = ctx, d = mundo.datos.autonomo, a = d.actual!;
  d.antes.push({ id: a.id, desde: a.desde, hasta: mundo.anio });
  d.actual = null;
  ctx.emitir('diario.anotar', { texto, importante: true });
}

export const autonomo: Sistema = {
  id: 'autonomo',
  propio: true,
  iniciar: ({ mundo }) => void (mundo.datos.autonomo = { actual: null, antes: [] }),

  anual(ctx) {
    const { mundo, azar } = ctx, a = mundo.datos.autonomo.actual, yo = protagonista(mundo);
    if (!a || yo.fallecimiento) return;
    const p = profesionPorId(a.id), real = dedicacionReal(mundo, a);
    if (edadDe(mundo, yo) > EDAD_TOPE + 2 || mundo.datos.enfermedades.incapaz >= 2) return cerrar(ctx, 'Has dejado de trabajar por tu cuenta. Has guardado las tarjetas de visita que sobraban, que eran casi todas.');
    const deRedes = a.id === CREADOR;
    a.clientes = deRedes ? Math.round(agendaCreador(mundo)) : Math.round(limitar(a.clientes + (clientelaPrevista(mundo, a) - a.clientes) * 0.34 + azar.normal(6), 2, 100) * 10) / 10;
    const { ingresos, gastos, neto } = cuentasAutonomo(mundo, a);
    if (neto && !deRedes) ctx.emitir('dinero.mueve', { concepto: 'Trabajo por tu cuenta', importe: neto });
    a.historial = [...a.historial, { anio: mundo.anio, ingresos, gastos, neto }].slice(-12);
    a.encargos = 0;
    ctx.emitir('trabajo.practica', { oficio: p.oficios[0]!, anios: DEDICACION[real].parte });
    ctx.emitir('persona.aprende', { personaId: yo.id, atributos: { disciplina: real === 'completa' ? 0.6 : 0.25 }, habilidad: [p.habilidad, real === 'completa' ? 2.6 : 1], pista: 0.4 });
    ctx.emitir('persona.aprende', { personaId: yo.id, habilidad: ['negocios', real === 'completa' ? 1.4 : 0.6], pista: 0.3 });
    if (real === 'completa') ctx.emitir('carrera.prestigio', { puntos: (a.clientes - 42) / 16 });
    ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: neto <= 0 ? -5 : (a.clientes - 40) / 16 + 1 });
    if (neto < 0) ctx.emitir('diario.anotar', { texto: `Este año trabajar por tu cuenta te ha costado dinero: ${enMoneda(mundo, -neto)}. El teléfono funciona; lo has comprobado.`, tipo: 'dinero' });
    else if (!deRedes && a.clientes >= 82 && azar.ocurre(0.3)) ctx.emitir('diario.anotar', { texto: 'Has tenido que decir que no a varios clientes porque no llegas a todo. Has practicado la frase delante del espejo.', tipo: 'dinero' });
  },

  escucha: {
    'autonomo.abrir'(ctx, { id, dedicacion, decidido }) {
      const { mundo } = ctx, p = profesionPorId(id), motivo = motivoNoEmpezar(mundo, p, decidido) ?? (dedicacion === 'completa' && soloRatos(mundo) ? 'Con tu situación actual solo puedes a ratos' : null);
      if (motivo) throw new Error(motivo);
      ctx.emitir('dinero.mueve', { concepto: 'Material para trabajar por tu cuenta', importe: -costeEmpezar(mundo, p) });
      const a: PorTuCuenta = { id, desde: mundo.anio, dedicacion, tarifa: 'normal', clientes: 0, encargos: 0, historial: [] };
      a.clientes = Math.round(clientelaPrevista(mundo, a) * 0.6);
      mundo.datos.autonomo.actual = a;
      if (dedicacion === 'completa') ctx.emitir('trabajo.sinParo', {});
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 6 });
      ctx.emitir('diario.anotar', { texto: `Has empezado a trabajar por tu cuenta: ${nombreProfesion(mundo, p).toLowerCase()}. Tu primera reunión de empresa ha sido contigo, y ha durado poco.`, importante: true });
    },
    'autonomo.ajustar'({ mundo }, { tarifa, dedicacion }) {
      const a = mundo.datos.autonomo.actual;
      if (!a) throw new Error('No trabajas por tu cuenta');
      if (dedicacion === 'completa' && soloRatos(mundo)) throw new Error('Con tu situación actual solo puedes a ratos');
      if (tarifa) a.tarifa = tarifa;
      if (dedicacion) a.dedicacion = dedicacion;
    },
    'autonomo.clientes'(ctx) {
      const { mundo, azar } = ctx, motivo = motivoNoClientes(mundo), a = mundo.datos.autonomo.actual!;
      if (motivo) throw new Error(motivo);
      const rinde = hacer(ctx, CLIENTES), c = caracterDe(mundo, mundo.protagonistaId), bien = azar.ocurre(conSuerte(mundo, limitar(0.55 + (c.atributos.carisma - 50) / 130 + (soltura(c, 'negocios') - 18) / 160, 0.15, 0.92)));
      a.clientes = Math.round(limitar(a.clientes + (bien ? azar.entero(8, 14) : 2) * rinde * (1 - a.clientes / 125)));
      ctx.emitir('persona.aprende', { personaId: mundo.protagonistaId, habilidad: ['negocios', 1.5 * rinde] });
      ctx.emitir('diario.anotar', { texto: bien ? azar.elegir(['Has buscado clientes y han salido unos cuantos. Uno ya ha preguntado si hay descuento.', 'Has repartido tu contacto por todas partes. Te ha llamado gente que ni recuerdas haber conocido.']) : 'Has pasado semanas buscando clientes. Han dicho todos que se lo pensarían, y ahí siguen, pensándoselo.', menor: true });
      ctx.emitir('actividad.hecha', { clave: 'autonomo:clientes', momentos: ['trabajo'] });
    },
    'autonomo.encargo'(ctx) {
      const { mundo, azar } = ctx, motivo = motivoNoEncargo(mundo), a = mundo.datos.autonomo.actual!, p = profesionPorId(a?.id ?? 'abogado');
      if (motivo) throw new Error(motivo);
      hacer(ctx, ENCARGO);
      const bien = azar.ocurre(conSuerte(mundo, limitar(0.5 + (soltura(caracterDe(mundo, mundo.protagonistaId), p.habilidad) - 24) / 70, 0.2, 0.93)));
      a.encargos += bien ? 1.5 : 0.6;
      a.clientes = Math.round(limitar(a.clientes + (bien ? 6 * (1 - a.clientes / 110) : -5)));
      ctx.emitir('carrera.prestigio', { puntos: bien ? 2 : -1 });
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: bien ? 4 : -3 });
      ctx.emitir('diario.anotar', { texto: bien ? azar.elegir(p.encargo) : 'Has aceptado un encargo grande y se te ha complicado. Lo has entregado tarde y has cobrado una parte.', menor: true });
      ctx.emitir('actividad.hecha', { clave: 'autonomo:encargo', momentos: ['trabajo'] });
    },
    'autonomo.agenda'({ mundo }, { puntos }) { const a = mundo.datos.autonomo.actual; if (a && a.id !== CREADOR) a.clientes = Math.round(limitar(a.clientes + puntos, 2, 100) * 10) / 10; },
    'autonomo.cerrar'(ctx) {
      if (!ctx.mundo.datos.autonomo.actual) throw new Error('No trabajas por tu cuenta');
      cerrar(ctx, ctx.mundo.datos.autonomo.actual.id === CREADOR ? 'Has dejado de vivir de las redes. Lo has anunciado en las redes.' : 'Has dejado de trabajar por tu cuenta. Has avisado a tus clientes uno por uno, y dos te han dado las gracias.');
    },
    /** En otra ciudad casi nadie te conoce. */
    'residencia.cambia'({ mundo }) { const a = mundo.datos.autonomo.actual; if (a && a.id !== CREADOR) a.clientes = Math.round(a.clientes * 0.45); },
  },
};
export { PROFESIONES };
