/** Doparse: lo que da, lo que cuesta y lo que pasa si te pillan. Nunca se dice qué es ni cómo se hace. */
import { deportePorId, FISICO } from '../datos/deportes/deportes';
import { edadDe, nombreCompleto, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { esProfesional, recalcular, sancionado, sinCompetir } from './atleta';
import { hacer, motivoNoHacer, type Requisitos } from './energia';
import { equipoEscolar } from './escolares';
import { paisDe, renta } from './lugar';
import { limitar } from './salud';
import { abandonar } from './seleccion';
import { enMoneda, segunGenero } from './textos';

export interface Dopaje {
  /** Los años en que has competido dopado o te has dopado. */
  anios: number[]; seguidos: number;
  /** Lo que te está dando ahora mismo cada habilidad. */
  dosis?: { anio: number; fisico: Record<string, number>; tecnica: Record<string, number>; deporte: string };
  /** `hasta` vacío es para siempre. */
  sancion?: { desde: number; hasta: number | null };
  positivos: number;
  /** Años en que colaste una prueba falsa: es lo que más puede salir a la luz. */
  falsos: number[];
  /** Te tienen vigilado: el año que viene hay control seguro. */
  vigilado?: number;
  /** Alguien lo sabe y pide dinero. */
  chantaje?: number;
  controles: number;
}
declare module '../motor/tipos' { interface Eventos {
    'dopaje.doparse': Record<string, never>;
    /** Al cerrar la temporada, cuando ya se sabe lo que has ganado. */
    'dopaje.revisa': Record<string, never>;
  } }

/** Todo lo que se puede ajustar. */
export const DOPAJE = {
  fisico: 8, tecnica: 4, queda: 0.15,
  control: { aficionado: 0.05, profesional: 0.3, elite: 0.6 }, elite: 80,
  positivo: 0.7, porAnio: 0.1, sancion: 4, despues: 0.006, oferta: 0.05,
} as const;

const datos = (mundo: Mundo) => mundo.datos.atleta;
const dec = (n: number) => Math.round(n * 10) / 10 + 0;
const suyo = (mundo: Mundo): Dopaje => (datos(mundo).dopaje ??= { anios: [], seguidos: 0, positivos: 0, falsos: [], controles: 0 });
const requisitos = (mundo: Mundo): Requisitos => ({ clave: 'atleta:dopaje', coste: renta(mundo, esProfesional(mundo) ? 6000 : 1200), porAnio: 1, edad: [18, 70] });
export const costeDopaje = (mundo: Mundo) => requisitos(mundo).coste!;
export const seOfreceDopaje = (mundo: Mundo) => { const at = datos(mundo); return !!at.deporte && (!!at.equipo || !!at.individual) && !equipoEscolar(mundo) && edadDe(mundo, protagonista(mundo)) >= 18; };
export function motivoNoDoparse(mundo: Mundo): string | null {
  return sinCompetir(mundo) ?? (seOfreceDopaje(mundo) ? null : 'Solo si compites y tienes 18 años') ?? (mundo.datos.atleta.dopaje?.dosis?.anio === mundo.anio ? 'Ya lo has hecho este año' : null) ?? motivoNoHacer(mundo, requisitos(mundo));
}
/** El riesgo de que te hagan un control este año, y de dar positivo si te lo hacen. */
export const riesgoControl = (mundo: Mundo) => { const at = datos(mundo); return at.dopaje?.vigilado === mundo.anio ? 1 : !esProfesional(mundo) ? DOPAJE.control.aficionado : at.nivel >= DOPAJE.elite || at.palmares.some((x) => x.anio === mundo.anio) ? DOPAJE.control.elite : DOPAJE.control.profesional; };
export const riesgoPositivo = (seguidos: number) => Math.min(0.95, DOPAJE.positivo + DOPAJE.porAnio * Math.max(0, seguidos - 1));

/** Se va casi todo lo que daba. */
function perder(mundo: Mundo) {
  const at = datos(mundo), d = at.dopaje?.dosis;
  if (!d) return;
  const quita = (en: Record<string, number> | undefined, de: Record<string, number>) => { if (en) for (const [k, n] of Object.entries(de)) if (k in en) en[k] = dec(Math.max(2, en[k]! - n * (1 - DOPAJE.queda))); };
  quita(at.fisico, d.fisico); quita(at.tecnica[d.deporte as keyof typeof at.tecnica], d.tecnica);
  delete at.dopaje!.dosis;
  if (at.deporte) recalcular(mundo);
}
function doparse(ctx: Contexto) {
  const { mundo, azar } = ctx, at = datos(mundo), d = suyo(mundo), f = deportePorId(at.deporte!);
  const sigue = d.anios.includes(mundo.anio - 1), r = requisitos(mundo);
  hacer(ctx, r);
  ctx.emitir('dinero.mueve', { concepto: 'Dopaje', importe: -r.coste! });
  perder(mundo);
  d.seguidos = sigue ? d.seguidos + 1 : 1;
  d.anios = [...d.anios.filter((x) => x !== mundo.anio), mundo.anio].slice(-30);
  const da = (en: Record<string, number>, ids: readonly (readonly [string, ...unknown[]])[], n: number) => Object.fromEntries(ids.map(([id]) => { const antes = en[id] ?? 0; en[id] = dec(Math.min(100, antes + n + azar.normal(0.8))); return [id, dec(Math.max(0, en[id]! - antes))]; }));
  d.dosis = { anio: mundo.anio, deporte: f.id, fisico: da(at.fisico, FISICO, DOPAJE.fisico), tecnica: da((at.tecnica[f.id] ??= {}), f.tecnica, DOPAJE.tecnica) };
  recalcular(mundo);
  ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, salud: -2 - d.seguidos * 1.5 });
  ctx.emitir('estres.cambia', { puntos: 6 });
  ctx.emitir('diario.anotar', { texto: `Te has dopado. ${d.seguidos === 1 ? 'Rindes más de lo que has rendido nunca, y miras dos veces cada vez que llaman a la puerta.' : 'Otro año más. Ya no te acuerdas de cuánto corrías sin ayuda.'}`, importante: true });
}

/** Lo ganado con trampas se devuelve. */
function quitarTitulos(mundo: Mundo, anios: number[]): string[] {
  const at = datos(mundo), fuera = at.palmares.filter((x) => anios.includes(x.anio)).map((x) => x.texto), d = mundo.datos.deportes;
  at.palmares = at.palmares.filter((x) => !anios.includes(x.anio));
  for (const h of at.historia) if (anios.includes(h.anio)) h.titulos = [];
  if (at.seleccion) at.seleccion.torneos = at.seleccion.torneos.map((x) => { if (!anios.includes(x.anio) || !x.medalla) return x; const { gana: _g, medalla: _m, ...resto } = x; return { ...resto, puesto: 'Descalificación' }; });
  d.premios = d.premios.filter((p) => !(p.tu && anios.includes(p.anio)));
  return fuera;
}
const enTexto = (hasta: number | null, n: number | null) => (hasta === null ? 'No podrás volver a competir nunca' : `No podrás competir en ${n} ${n === 1 ? 'año' : 'años'}, hasta ${hasta}`);
function sancionar(ctx: Contexto, anios: number | null, texto: string, dolor = 1, temporadas = [ctx.mundo.anio]) {
  const { mundo } = ctx, at = datos(mundo), d = suyo(mundo), yo = protagonista(mundo), compite = !!at.equipo || !!at.individual, pro = esProfesional(mundo), s = mundo.datos.sucesos, hasta = anios === null ? null : mundo.anio + anios;
  const fuera = quitarTitulos(mundo, temporadas);
  d.positivos += 1;
  d.sancion = { desde: mundo.anio, hasta };
  delete d.vigilado; delete d.chantaje;
  perder(mundo);
  d.seguidos = 0;
  // Ya no hay contrato que renovar ni torneo al que ir.
  const sobra = (o?: string) => o === 'seleccion' || o === 'deporte';
  s.cola = s.cola.filter((x) => !sobra(x.origen));
  d.anios = d.anios.filter((x) => !temporadas.includes(x + 1) && x < mundo.anio - 1);
  if (sobra(s.pendiente?.origen)) { s.pendiente = null; ctx.emitir('decision.sigue', {}); }
  abandonar(ctx);
  if (compite) ctx.emitir('atleta.dejar', { que: 'equipo', aLaFuerza: true });
  ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: -18 * dolor });
  ctx.emitir('estres.cambia', { puntos: 18 * dolor });
  ctx.emitir('reputacion.cambia', { puntos: Math.round((pro ? -26 : -14) * dolor) });
  ctx.emitir('diario.anotar', { texto: `${texto} ${enTexto(hasta, anios)}.${pro ? ' Tu contrato se ha roto esa misma tarde.' : ''}${fuera.length ? ` Te han quitado ${fuera.length === 1 ? 'un título' : `${fuera.length} títulos`}.` : ''}`, importante: true });
  if (pro) ctx.emitir('noticia.publicar', { ambito: at.mejor >= DOPAJE.elite ? 'internacional' : 'nacional', categoria: 'deportes', nivel: 2, titulo: `${nombreCompleto(yo)}, ${segunGenero('sancionad[o|a]', yo.sexo)} por dopaje`, texto: hasta === null ? 'La sanción es de por vida.' : `No podrá competir hasta ${hasta}.`, donde: paisDe(mundo).nombre, tuya: true });
}
/** La primera vez son años; la segunda puede ser para siempre. */
const cuanto = ({ mundo, azar }: Contexto, primera: number, segunda = 8, siempre = 0.6): number | null => (suyo(mundo).positivos ? (azar.ocurre(siempre) ? null : segunda) : primera);

function pasarControl(ctx: Contexto) {
  const { mundo, azar } = ctx, d = suyo(mundo), nota = (texto: string) => ctx.emitir('diario.anotar', { texto, importante: true });
  if (azar.ocurre(riesgoPositivo(d.seguidos))) return sancionar(ctx, cuanto(ctx, DOPAJE.sancion), 'Has dado positivo en el control antidopaje.');
  if (azar.ocurre(0.4)) { d.vigilado = mundo.anio + 1; ctx.emitir('estres.cambia', { puntos: 8 }); return nota('El resultado del control es dudoso. No pueden sancionarte, pero te han dicho que el año que viene volverán. Lo han dicho sonriendo.'); }
  nota('El control ha salido limpio. Has tardado un rato largo en levantarte de la silla.');
}
function controlar(ctx: Contexto) {
  const { mundo } = ctx, d = suyo(mundo);
  d.controles += 1;
  delete d.vigilado;
  ctx.emitir('decision.plantear', {
    origen: 'dopaje', sucesoId: 'control', ya: true,
    texto: `Control antidopaje. Dos personas con acreditación te esperan y tienes que acompañarlas ahora. Este año te has dopado.${d.positivos ? ' Ya te sancionaron una vez.' : ''}`,
    opciones: [
      { id: 'pasar', texto: 'Pasar el control', detalle: 'Puede dar positivo, o no' },
      { id: 'negarse', texto: 'Negarte', detalle: 'Casi siempre cuenta como un positivo' },
      { id: 'confesar', texto: 'Confesar', detalle: 'La sanción suele ser más corta' },
      { id: 'falsificar', texto: 'Falsificar la prueba', detalle: 'Si cuela, te libras. Si te pillan, la sanción es mayor' },
    ],
  });
}
/** Los desenlaces de cada respuesta. */
function responder(ctx: Contexto, id: string) {
  const { mundo, azar } = ctx, d = suyo(mundo), nota = (texto: string) => ctx.emitir('diario.anotar', { texto, importante: true }), r = azar.decimal();
  if (id === 'pasar') return pasarControl(ctx);
  if (id === 'negarse') {
    if (r < 0.75) return sancionar(ctx, cuanto(ctx, DOPAJE.sancion), 'Te has negado a pasar el control, y para el reglamento eso es un positivo.');
    if (r < 0.93) return sancionar(ctx, cuanto(ctx, 2, 6, 0.35), 'Te has negado a pasar el control. Tu abogado ha encontrado un fallo en cómo te avisaron y han rebajado la sanción.', 0.8);
    d.vigilado = mundo.anio + 1;
    ctx.emitir('reputacion.cambia', { puntos: -8 });
    return nota('Te has negado a pasar el control. No te avisaron como es debido y han tenido que archivarlo. Nadie se cree que fuera por eso, y el año que viene vuelven.');
  }
  if (id === 'confesar') {
    if (r < 0.6) return sancionar(ctx, cuanto(ctx, 3, 8, 0.3), 'Has confesado antes de que saliera el resultado, y lo han tenido en cuenta.', 0.7);
    if (r < 0.85) return sancionar(ctx, cuanto(ctx, 2, 6, 0.15), 'Has confesado y has contado quién te ayudó. Han detenido a una persona y te han rebajado la sanción a cambio.', 0.55);
    return sancionar(ctx, cuanto(ctx, DOPAJE.sancion), 'Has confesado, pero ya tenían el resultado en la mano. No te ha servido para rebajar nada.', 0.9);
  }
  if (r < 0.32) { d.falsos.push(mundo.anio); ctx.emitir('estres.cambia', { puntos: 10 }); return nota('Has falsificado la prueba y ha colado. Has firmado el papel con la mano temblando.'); }
  if (r < 0.46) {
    d.falsos.push(mundo.anio);
    d.chantaje = Math.round(renta(mundo, esProfesional(mundo) ? 30_000 : 4000) / 100) * 100;
    nota('Has falsificado la prueba y ha colado. Pero alguien del laboratorio se ha dado cuenta.');
    return ctx.emitir('decision.plantear', { origen: 'dopaje', sucesoId: 'chantaje', ya: true, texto: `Quien sabe lo de tu prueba falsa te pide ${enMoneda(mundo, d.chantaje)} por no contarlo.`, opciones: [{ id: 'pagar', texto: 'Pagar', ...(mundo.datos.dinero.efectivo < d.chantaje && { no: `Necesitas ${enMoneda(mundo, d.chantaje)}` }) }, { id: 'nada', texto: 'No pagar' }, { id: 'contarlo', texto: 'Contarlo tú primero' }] });
  }
  if (r < 0.58) { nota('La prueba que has entregado no cuadraba y te han hecho repetirla delante de ellos.'); return pasarControl(ctx); }
  sancionar(ctx, cuanto(ctx, 6, 10, 0.75), 'Te han pillado falsificando la prueba, que es peor que dar positivo.', 1.2);
}
function chantaje(ctx: Contexto, id: string) {
  const { mundo, azar } = ctx, d = suyo(mundo), pide = d.chantaje ?? 0, nota = (texto: string) => ctx.emitir('diario.anotar', { texto, importante: true });
  delete d.chantaje;
  if (id === 'contarlo') return sancionar(ctx, cuanto(ctx, 4, 8, 0.4), 'Has contado lo de la prueba falsa antes de que lo hiciera otra persona.', 0.8);
  if (id === 'pagar') {
    ctx.emitir('dinero.mueve', { concepto: 'Pagos por callar', importe: -pide });
    if (azar.ocurre(0.8)) return nota(`Has pagado ${enMoneda(mundo, pide)} y no has vuelto a saber nada. De momento.`);
    return sancionar(ctx, cuanto(ctx, 6, 10, 0.75), 'Has pagado para que no lo contara, y lo ha contado igual.', 1.2);
  }
  if (azar.ocurre(0.55)) return sancionar(ctx, cuanto(ctx, 6, 10, 0.75), 'No has pagado, y tu prueba falsa ha acabado en un sobre encima de la mesa correcta.', 1.2);
  nota('No has pagado y no ha pasado nada. Era un farol, o eso quieres creer.');
}

export const dopaje: Sistema = {
  id: 'dopaje',

  anual(ctx) {
    const { mundo, azar } = ctx, d = datos(mundo).dopaje, yo = protagonista(mundo);
    if (!d || yo.fallecimiento) return;
    // Hace efecto en la temporada que viene justo después; luego se pierde.
    if (d.dosis && d.dosis.anio < mundo.anio - 1) perder(mundo);
    if (d.sancion?.hasta && mundo.anio >= d.sancion.hasta) { delete d.sancion; ctx.emitir('diario.anotar', { texto: 'Se ha cumplido tu sanción por dopaje. Puedes volver a competir, si alguien te quiere.', importante: true }); }
    if (!d.anios.includes(mundo.anio - 1)) { d.seguidos = 0; return; }
    if (azar.ocurre(0.05 * d.seguidos)) ctx.emitir('salud.accidente', { lugar: 'deporte' });
    if (d.seguidos >= 2 && azar.ocurre(0.02 * d.seguidos)) ctx.emitir('salud.aparece', { enfermedad: 'arritmia' });
  },

  escucha: {
    'dopaje.doparse'(ctx) {
      const motivo = motivoNoDoparse(ctx.mundo);
      if (motivo) throw new Error(motivo);
      doparse(ctx);
    },

    'deportes.cerrado': (ctx) => ctx.emitir('dopaje.revisa', {}),
    'dopaje.revisa'(ctx) {
      const { mundo, azar } = ctx, at = datos(mundo), d = at.dopaje, yo = protagonista(mundo);
      if (yo.fallecimiento || sancionado(mundo)) return;
      const compite = !!at.equipo || !!at.individual, dopado = !!d?.dosis;
      if (compite && !equipoEscolar(mundo) && edadDe(mundo, yo) >= 18 && azar.ocurre(riesgoControl(mundo))) {
        if (dopado) return controlar(ctx);
        if (d) { d.controles += 1; delete d.vigilado; }
        return ctx.emitir('diario.anotar', { texto: azar.elegir(['Te han hecho un control antidopaje y ha salido limpio. Lo peor ha sido la espera.', 'Control antidopaje por sorpresa a las siete de la mañana. Todo limpio, menos la cocina.']), menor: true });
      }
      // Lo que no se descubrió entonces puede salir después.
      const anios = [...new Set([...(d?.anios ?? []).map((x) => x + 1), ...(d?.falsos ?? [])])].filter((x) => x < mundo.anio && mundo.anio - x <= 10);
      if (anios.length && azar.ocurre(DOPAJE.despues * (d!.falsos.length ? 3 : 1))) {
        d!.anios = d!.anios.filter((x) => !anios.includes(x + 1)); d!.falsos = [];
        if (compite) return sancionar(ctx, cuanto(ctx, DOPAJE.sancion), 'Una investigación ha descubierto que te dopaste hace años.', 1, anios);
        const fuera = quitarTitulos(mundo, anios);
        d!.positivos += 1;
        ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: -12 });
        ctx.emitir('reputacion.cambia', { puntos: -20 });
        return ctx.emitir('diario.anotar', { texto: `Una investigación ha descubierto que te dopaste cuando competías.${fuera.length ? ` Te han quitado ${fuera.length === 1 ? 'un título' : `${fuera.length} títulos`}. El hueco en la estantería se ve desde la puerta.` : ''}`, importante: true });
      }
      if (compite && !dopado && !motivoOferta(mundo) && azar.ocurre(DOPAJE.oferta)) ctx.emitir('decision.plantear', {
        origen: 'dopaje', sucesoId: 'oferta', espera: true,
        texto: `Alguien de tu entorno te ofrece doparte. Dice que lo hace más gente de la que crees y que nadie se entera. Cuesta ${enMoneda(mundo, costeDopaje(mundo))}.`,
        opciones: [{ id: 'si', texto: 'Aceptar', detalle: 'Mejoras en todo un año. Te juegas la carrera y la salud', ...(mundo.datos.dinero.efectivo < costeDopaje(mundo) && { no: `Necesitas ${enMoneda(mundo, costeDopaje(mundo))}` }) }, { id: 'no', texto: 'Decir que no' }, { id: 'denunciar', texto: 'Denunciarlo' }],
      });
    },

    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) {
      if (origen !== 'dopaje') return;
      const { mundo, azar } = ctx, nota = (texto: string) => ctx.emitir('diario.anotar', { texto, importante: true });
      if (sucesoId === 'control') return responder(ctx, opcionId);
      if (sucesoId === 'chantaje') return chantaje(ctx, opcionId);
      if (opcionId === 'si') { if (!motivoNoDoparse(mundo)) doparse(ctx); return; }
      if (opcionId === 'no') return ctx.emitir('diario.anotar', { texto: 'Te han ofrecido doparte y has dicho que no. No ha insistido, que es lo que más te ha preocupado.' });
      if (azar.ocurre(0.7)) { ctx.emitir('reputacion.cambia', { puntos: 6 }); ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 3 }); return nota('Has denunciado a quien te ofreció doparte. Han abierto una investigación y te han dado las gracias en voz baja.'); }
      const e = datos(mundo).equipo;
      if (e) e.confianza = limitar(e.confianza - 10);
      ctx.emitir('estres.cambia', { puntos: 6 });
      nota('Has denunciado a quien te ofreció doparte. No han podido probar nada, y en el vestuario hay quien ha dejado de saludarte.');
    },
  },
};
const motivoOferta = (mundo: Mundo) => sinCompetir(mundo, true) ?? (seOfreceDopaje(mundo) ? null : 'No compites');
