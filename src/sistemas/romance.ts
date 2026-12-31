import { motivoCasarse } from './normas';
import { ESTILOS_BODA, LUGARES_BODA, TIPOS_BODA, type GastosPareja, type PlanBoda, type Regimen, type TareasPareja } from '../datos/familia';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { tieneRasgo } from './caracter';
import { avanzarPareja, crearSuegros, madreBiologica, puedenCasarse, terminarPareja } from './familias';
import { paisPorId } from '../datos/paises';
import { aqui } from './lugar';
import { netoDe, rentaFamiliar } from './ocupaciones';
import { elOtro, esEx, fuePadrastro, hijosDe, parejaActual } from './parentesco';
import { encaje } from './preferencias';
import { lejosDeTi } from './residencia';
import { limitar } from './salud';
import { conSuerte } from './suerte';
import { enMoneda } from './textos';
import { ingresoPrevisto } from './trabajo';
import { tocar } from './trato';
import { conPareja, esAutoridad, probabilidad, unir, vinculoCon } from './vinculos';

declare module '../motor/tipos' {
  interface DatosSistemas {
    /** Lo que pasa en pareja y con quienes lo fueron. */
    romance: {
      /** Os habéis prometido y falta organizar la boda. */
      prometidos: { con: string; desde: number } | null;
      boda: (PlanBoda & { con: string; anio: number; coste: number }) | null;
      acuerdo: { gastos: GastosPareja; tareas: TareasPareja };
      /** Seguís siendo pareja, pero cada uno en su casa. */
      separados: { con: string; desde: number } | null;
      /** Una aventura tuya. */
      tuya: { con: string; desde: number; /** Cuándo le pediste tiempo. */ pidio?: number } | null;
      /** Una noche con alguien que tiene pareja, y esa pareja no lo sabe. */
      noche?: { con: string; desde: number; hijo?: true };
      /** Un lío de una noche, o una regla que te has saltado, que tu pareja no sabe. */
      lio?: { con: string; desde: number };
      /** Una aventura de tu pareja. No se te cuenta: solo se nota. */
      suya: { desde: number; pistas: number } | null;
      bloqueados: string[];
    };
  }
  interface Eventos {
    'pareja.promete': { con: string };
    /** Dejáis de vivir juntos sin romper. */
    'pareja.separa': { con: string };
    /** La relación termina por algo que has decidido. */
    'pareja.rompe': { con: string };
    'boda.celebrar': PlanBoda;
    'convivencia.acordar': { gastos?: GastosPareja; tareas?: TareasPareja };
  }
}

const libre = (mundo: Mundo) => ({ prometidos: null, boda: null, acuerdo: { gastos: 'proporcional' as const, tareas: 'mitad' as const }, separados: null, tuya: null, suya: null, bloqueados: mundo.datos.romance?.bloqueados ?? [] });
export const bloqueado = (mundo: Mundo, id: string) => !!mundo.datos.romance?.bloqueados.includes(id);
export const miPareja = (mundo: Mundo) => { const p = parejaActual(mundo, mundo.protagonistaId); return p && { p, id: elOtro(p, mundo.protagonistaId) }; };
/** Si vuestra relación es abierta y con quien estás ahora. */
export const abierta = (mundo: Mundo): boolean => { const a = mundo.datos.acuerdos?.abierta; return !!a && miPareja(mundo)?.id === a.con; };
const adultos = (mundo: Mundo, id: string) => Math.min(edadDe(mundo, protagonista(mundo)), edadDe(mundo, persona(mundo, id))) >= 18;

// ---------- Lo que se puede hacer ----------

/** Pasos con tu pareja, según en qué punto estéis. */
export function pasosPareja(mundo: Mundo, id: string): string[] {
  const { p } = miPareja(mundo)!, r = mundo.datos.romance, yo = protagonista(mundo), otro = persona(mundo, id), pasos: string[] = [];
  if (r.separados) return ['volverjuntos', 'romper'];
  if (adultos(mundo, id)) {
    if (p.tipo === 'noviazgo') pasos.push('convivir');
    if (p.tipo !== 'matrimonio' && !r.prometidos && puedenCasarse(mundo, p)) pasos.push('casarse');
    if (!otro.progenitores.length && edadDe(mundo, otro) <= 60) pasos.push('suegros');
    pasos.push('intimidad');
    if (!mundo.datos.descendencia.embarazo && madreBiologica(yo, otro) && edadDe(mundo, madreBiologica(yo, otro)!) <= 46) { pasos.push('intimidadSin'); if (p.tipo !== 'noviazgo') pasos.push('hijo'); }
    if (r.tuya || r.lio) pasos.push('confesar');
    if (p.tipo !== 'noviazgo') pasos.push('separarse');
  }
  return [...pasos, 'romper'];
}

/** Pasos con quien no es tu pareja ni tu familia. */
export function pasosRomance(mundo: Mundo, id: string): string[] {
  const v = vinculoCon(mundo, id)!, r = mundo.datos.romance, mia = miPareja(mundo), ex = esEx(mundo, id), pasos: string[] = [];
  const respeta = !esAutoridad(v) && !v.enemistad && !fuePadrastro(mundo, id, mundo.protagonistaId);
  if (r.tuya?.con === id) pasos.push('intimidad', ...(mundo.datos.descendencia.embarazo || !madreBiologica(protagonista(mundo), persona(mundo, id)) ? [] : ['intimidadSin']), 'dejaraventura');
  else if (adultos(mundo, id) && respeta && v.cercania >= (ex ? 30 : 45)) {
    pasos.push('intimidad');
  }
  if (ex && !mia && !conPareja(mundo, id) && v.cercania >= 25 && !v.enemistad) pasos.push('volver');
  if (ex || v.enemistad) pasos.push('bloquear');
  return pasos;
}

// ---------- Boda ----------

export interface Presupuesto { total: number; pareja: number; familia: number; regalos: number; tuyo: number }
/** Lo que cuesta y quién lo paga. */
export function presupuestoBoda(mundo: Mundo, plan: PlanBoda): Presupuesto {
  const e = ESTILOS_BODA[plan.estilo], con = mundo.datos.romance.prometidos?.con ?? null;
  const total = aqui(mundo, LUGARES_BODA[plan.lugar].precio * e.lugar + TIPOS_BODA[plan.tipo].precio + plan.invitados * e.cubierto + e.extra);
  // En las bodas enormes vienen muchos compromisos, que regalan menos.
  const regalos = aqui(mundo, Math.min(plan.invitados, 180) * 48 + Math.max(0, plan.invitados - 180) * 25), suyo = con ? mundo.datos.riqueza[con]?.ahorros ?? 0 : 0;
  const familia = Math.round(Math.min(total * 0.2, rentaFamiliar(mundo) * 0.06)), resto = Math.max(0, total - familia);
  const pareja = Math.round(Math.min(resto / 2, suyo * 0.6));
  return { total, pareja, familia, regalos, tuyo: Math.max(0, resto - pareja) };
}
export function motivoNoBoda(mundo: Mundo, plan: PlanBoda): string | null {
  const { prometidos } = mundo.datos.romance, mia = miPareja(mundo);
  if (protagonista(mundo).fallecimiento) return 'Esta vida ha terminado';
  if (!prometidos || mia?.id !== prometidos.con) return 'Primero tenéis que prometeros';
  if (mundo.datos.sucesos.pendiente) return 'Antes tienes que tomar la decisión pendiente';
  if (lejosDeTi(mundo, prometidos.con)) return 'Tenéis que estar en la misma ciudad';
  if (!puedenCasarse(mundo, mia.p)) return 'Aquí la ley no os permite casaros';
  const norma = motivoCasarse(mundo);
  if (norma) return norma;
  const { tuyo } = presupuestoBoda(mundo, plan);
  return mundo.datos.dinero.efectivo < tuyo ? `Te faltan ${enMoneda(mundo, tuyo - mundo.datos.dinero.efectivo)}` : null;
}

// ---------- Infidelidades ----------

export const celos = (mundo: Mundo, id: string) => (tieneRasgo(mundo, id, 'desconfiado') ? 1.8 : 1) * (tieneRasgo(mundo, id, 'tranquilo') ? 0.6 : 1);
/** Lo tentador que es para tu pareja mirar a otro lado este año. */
export function tentacion(mundo: Mundo, id: string): number {
  const v = vinculoCon(mundo, id)!, x = (r: string, n: number) => (tieneRasgo(mundo, id, r) ? n : 1);
  return 0.011 * (1 + Math.max(0, 58 - v.cercania) / 11 + v.trato.roce / 45) * x('impulsivo', 1.7) * x('leal', 0.25) * x('egoista', 1.5) * x('responsable', 0.7);
}
/** Si te perdonaría algo así. */
function perdona(mundo: Mundo, id: string, extra: number): number {
  const v = vinculoCon(mundo, id)!, x = (r: string, n: number) => (tieneRasgo(mundo, id, r) ? n : 0);
  return limitar(0.12 + extra + v.cercania / 260 + v.trato.confianza / 380 - v.trato.roce / 200 + x('paciente', 0.12) + x('generoso', 0.08) + x('rencoroso', -0.22) + x('impulsivo', -0.1), 0.04, 0.85);
}

function teDescubre(ctx: Contexto, id: string, extra: number, texto: string) {
  const { mundo, azar } = ctx, mia = miPareja(mundo), v = vinculoCon(mundo, id);
  mundo.datos.romance.tuya = null;
  delete mundo.datos.romance.lio;
  if (!mia || mia.id !== id || !v) return;
  ctx.emitir('persona.efecto', { personaId: id, felicidad: -16 });
  ctx.emitir('diario.anotar', { texto, importante: true, tipo: 'amor', personas: [id] });
  const sigue = azar.ocurre(perdona(mundo, id, extra));
  seEnfadanTusHijos(ctx, id, sigue);
  tocar(v.trato, { confianza: -38, respeto: -18, roce: sigue ? 38 : 60 });
  ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: sigue ? -9 : -15 });
  if (sigue) return ctx.emitir('diario.anotar', { texto: '{persona} ha decidido seguir contigo. Dice que perdonar no es olvidar, y que lo segundo va a tardar.', tipo: 'amor', personas: [id] });
  if (mia.p.tipo === 'noviazgo' || azar.ocurre(0.6)) return terminarPareja(ctx, mia.p, 'ruptura');
  separarse(ctx, id, '{persona} ha hecho una maleta. Necesita tiempo para saber si puede volver a mirarte igual.');
}
/** Los hijos que ya se enteran de las cosas se ponen de parte de quien ha sufrido. */
export function seEnfadanTusHijos(ctx: Contexto, conId: string, perdonado: boolean) {
  const { mundo } = ctx, hijos = hijosDe(mundo, mundo.protagonistaId).filter((h) => !h.fallecimiento && h.progenitores.includes(conId) && edadDe(mundo, h) >= 12 && vinculoCon(mundo, h.id));
  if (!hijos.length) return;
  for (const h of hijos) { ctx.emitir('vinculo.cambia', { personaId: h.id, cercania: perdonado ? -7 : -14, suceso: true }); tocar(vinculoCon(mundo, h.id)!.trato, { roce: perdonado ? 10 : 20, confianza: -10 }); }
  const varios = hijos.length > 1, nombres = hijos.map((h) => h.nombre).join(', ').replace(/, ([^,]*)$/, ' y $1');
  ctx.emitir('diario.anotar', { texto: `${nombres} ${varios ? 'saben' : 'sabe'} lo que le has hecho a ${persona(mundo, conId).nombre}. ${varios ? 'Llevan' : 'Lleva'} días sin dirigirte la palabra.`, tipo: 'familia', personas: hijos.map((h) => h.id), importante: true });
}
/** Tu pareja se entera de lo tuyo con esa persona. Si no la tienes, o es la misma, no pasa nada. */
export function descubrirAventura(ctx: Contexto, con: string, texto: string, extra = -0.05) {
  const mia = miPareja(ctx.mundo);
  if (mia && mia.id !== con) teDescubre(ctx, mia.id, extra, texto);
}
function separarse(ctx: Contexto, id: string, texto: string) {
  ctx.mundo.datos.romance.separados = { con: id, desde: ctx.mundo.anio };
  ctx.mundo.datos.romance.prometidos = null;
  ctx.emitir('pareja.separa', { con: id });
  ctx.emitir('diario.anotar', { texto, importante: true, tipo: 'amor', personas: [id] });
}
const preguntar = (ctx: Contexto, sucesoId: string, personaId: string, texto: string, opciones: [id: string, texto: string][]) =>
  ctx.emitir('decision.plantear', { origen: 'romance', sucesoId, personaId, texto, opciones: opciones.map(([id, t]) => ({ id, texto: t })), espera: true });

/** Sabes que te ha sido infiel. */
const loSabes = (ctx: Contexto, id: string, como: string) => preguntar(ctx, 'infiel', id, `${como} ${persona(ctx.mundo, id).nombre} ha estado viéndose con otra persona.`, [['perdonar', 'Intentar superarlo'], ['tiempo', 'Pedir un tiempo separados'], ['romper', 'Terminar la relación']]);

const PISTAS = ['{persona} deja últimamente el móvil boca abajo. No le has dado importancia, o eso te has dicho.', '{persona} vuelve cada vez más tarde y cuenta cada vez menos.', '{persona} ha empezado a cuidarse mucho. Se ríe a solas cuando mira el teléfono.', 'Una factura de un restaurante para dos, un martes en que {persona} trabajaba hasta tarde.'];

export const romance: Sistema = {
  id: 'romance',
  propio: true,

  iniciar: ({ mundo }) => void (mundo.datos.romance = { ...libre(mundo), bloqueados: [] }),
  olvida({ mundo: { datos: { romance: r } } }, id) {
    r.bloqueados = r.bloqueados.filter((x) => x !== id);
    if (r.tuya?.con === id) r.tuya = null;
    if (r.lio?.con === id) delete r.lio;
  },

  anual(ctx) {
    const { mundo, azar } = ctx, r = mundo.datos.romance, yo = protagonista(mundo), mia = miPareja(mundo);
    if (!yo.fallecimiento && mia && teDeja(ctx, mia.id)) return;
    if (yo.fallecimiento || !mia || !adultos(mundo, mia.id)) return;
    const { id, p } = mia, v = vinculoCon(mundo, id), otro = persona(mundo, id);
    if (!v) return;
    const nota = (texto: string, menor = false) => ctx.emitir('diario.anotar', { texto, tipo: 'amor', personas: [id], ...(menor && { menor: true }) });

    if (r.separados) {
      if (mundo.anio > r.separados.desde && !lejosDeTi(mundo, id) && azar.ocurre(0.55)) preguntar(ctx, 'separados', id, `Lleváis un tiempo cada uno en su casa. ${otro.nombre} quiere saber qué vais a hacer.`, [['volver', 'Volver a intentarlo'], ['esperar', 'Seguir así un poco más'], ['romper', p.tipo === 'matrimonio' ? 'Divorciaros' : 'Dejarlo']]);
      return;
    }

    if (r.prometidos && mundo.anio - r.prometidos.desde >= 3) {
      r.prometidos = null;
      ctx.emitir('vinculo.cambia', { personaId: id, cercania: -8 });
      nota('{persona} y tú habéis dejado de hablar de la boda. Ninguno de los dos ha preguntado por qué.');
    }
    // Vivir juntos: cuentas, tareas y manías.
    if (p.tipo !== 'noviazgo') {
      const gano = ingresoPrevisto(mundo)?.neto ?? 0, gana = netoDe(mundo, id), { gastos, tareas } = r.acuerdo, suave = tieneRasgo(mundo, id, 'generoso') ? 0.5 : 1;
      let roce = 0, cercania = 0;
      if (gastos === 'mitad' && gana < gano * 0.6) roce += 5 * suave;
      if (gastos === 'tuyos') { cercania += 1; tocar(v.trato, { respeto: -1 }); }
      if (tareas === 'suyas') { roce += 7 * suave; cercania -= 1.5; }
      if (tareas === 'tuyas') { roce -= 2; cercania += 1; }
      const desorden = (x: string) => tieneRasgo(mundo, x, 'desordenado') || tieneRasgo(mundo, x, 'perezoso'), orden = (x: string) => tieneRasgo(mundo, x, 'responsable') || tieneRasgo(mundo, x, 'trabajador');
      if ((desorden(id) && orden(yo.id)) || (desorden(yo.id) && orden(id))) roce += 4;
      if (mundo.datos.dinero.efectivo < 0) roce += 5;
      tocar(v.trato, { roce });
      if (cercania) v.cercania = limitar(v.cercania + cercania);
      if (roce >= 8 && azar.ocurre(0.3)) nota(gastos === 'mitad' && gana < gano * 0.6 ? '{persona} gana bastante menos que tú y pagáis a medias. Ha hecho números en voz alta.' : '{persona} ha contado cuántas veces ha fregado este mes. Ha llevado la cuenta en la nevera.', true);
    } else if (mundo.anio - p.desde >= 1 && v.cercania >= 62 && !lejosDeTi(mundo, id) && azar.ocurre(0.2)) {
      preguntar(ctx, 'convivir', id, `${otro.nombre} ha dejado ya medio armario en tu casa. Te propone que viváis juntos de una vez.`, [['si', 'Decir que sí'], ['pronto', 'Decirle que es pronto'], ['no', 'Decirle que no quieres vivir en pareja']]);
    }

    // Lo tuyo puede saberse; lo suyo, a veces, solo se intuye.
    if (r.tuya) {
      if (!mundo.personas[r.tuya.con] || persona(mundo, r.tuya.con).fallecimiento) r.tuya = null;
      else if (azar.ocurre(conSuerte(mundo, limitar(0.2 * celos(mundo, id) + (mundo.anio - r.tuya.desde) * 0.05, 0.05, 0.6) * (lejosDeTi(mundo, r.tuya.con) ? 0.5 : 1), -0.15))) {
        const { con } = r.tuya;
        ctx.emitir('aventura.sabe', { con });
        return teDescubre(ctx, id, 0, `{persona} lo ha descubierto: sabe lo tuyo con ${persona(mundo, con).nombre}.`);
      }
    }
    // Lo de una noche se olvida con los años, si antes no lo cuenta nadie.
    if (r.lio && mundo.anio > r.lio.desde) {
      const otra = mundo.personas[r.lio.con]?.nombre ?? 'otra persona';
      if (azar.ocurre(conSuerte(mundo, limitar(0.14 * celos(mundo, id), 0.04, 0.4), -0.15))) { ctx.emitir('aventura.sabe', { con: r.lio.con }); return teDescubre(ctx, id, 0.06, `{persona} se ha enterado de lo tuyo de una noche con ${otra}. Se lo ha contado alguien que os vio.`); }
      if (mundo.anio - r.lio.desde >= 5) delete r.lio;
    }
    if (r.suya) {
      const s = azar.decimal();
      if (s < 0.12) { r.suya = null; nota('{persona} se ha enamorado de otra persona. Te lo ha dicho en la cocina, sin sentarse.'); return terminarPareja(ctx, p, 'ruptura'); }
      if (s < 0.3) return void (r.suya = null);
      r.suya.pistas += 1;
      if (s < 0.68) { ctx.emitir('vinculo.cambia', { personaId: id, cercania: -2, suceso: true }); return nota(azar.elegir(PISTAS)); }
      return sospechar(ctx, id);
    }
    if (!abierta(mundo) && azar.ocurre(tentacion(mundo, id))) r.suya = { desde: mundo.anio, pistas: 0 };
    else if (v.trato.confianza < 70 && azar.ocurre(0.018 * celos(mundo, yo.id))) sospechar(ctx, id);
  },

  escucha: {
    'pareja.promete'({ mundo, emitir }, { con }) {
      if (miPareja(mundo)?.id !== con) return;
      mundo.datos.romance.prometidos = { con, desde: mundo.anio };
      emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 10 });
      emitir('diario.anotar', { texto: '{persona} y tú os habéis prometido. Falta organizar la boda, que no es poco.', importante: true, tipo: 'amor', personas: [con] });
    },

    'boda.celebrar'(ctx, plan) {
      const { mundo, azar } = ctx, motivo = motivoNoBoda(mundo, plan), r = mundo.datos.romance, mia = miPareja(mundo)!;
      if (motivo) throw new Error(motivo);
      const { total, pareja, regalos, tuyo } = presupuestoBoda(mundo, plan), { id } = mia, suya = mundo.datos.riqueza[id];
      if (suya) suya.ahorros = Math.max(0, suya.ahorros - pareja);
      ctx.emitir('dinero.mueve', { concepto: 'Boda', importe: -tuyo });
      if (regalos) ctx.emitir('dinero.mueve', { concepto: 'Regalos de boda', importe: Math.round(regalos / 2) });
      r.prometidos = null;
      r.boda = { ...plan, con: id, anio: mundo.anio, coste: total };
      const gente = plan.invitados <= 2 ? 'solo con dos testigos' : `con ${plan.invitados} invitados`;
      ctx.emitir('diario.anotar', { texto: `Te has casado con {persona} ${LUGARES_BODA[plan.lugar].en}: ${TIPOS_BODA[plan.tipo].como}, ${gente}. ${azar.elegir(['Ha llorado hasta quien juró que no lo haría.', 'El discurso se ha hecho largo y el baile, corto.', 'Alguien ha perdido un zapato y nadie ha preguntado cómo.'])}`, importante: true, tipo: 'amor', personas: [id] });
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 18 });
      ctx.emitir('persona.efecto', { personaId: id, felicidad: 14 });
      ctx.emitir('vinculo.cambia', { personaId: id, cercania: 12 });
      // Quien celebra con los suyos los tiene un poco más cerca.
      if (plan.invitados >= 40) for (const [x, v] of Object.entries(mundo.datos.vinculos.con)) if (x !== id && v.cercania >= 50 && !v.distante && !persona(mundo, x).fallecimiento) ctx.emitir('vinculo.cambia', { personaId: x, cercania: 2, suceso: true });
      avanzarPareja(ctx, mia.p, 'matrimonio');
      if (plan.apellidos && plan.apellidos !== 'cada') ctx.emitir('apellidos.boda', { con: id, que: plan.apellidos });
    },

    'convivencia.acordar'({ mundo }, cambios) {
      if (!miPareja(mundo) || miPareja(mundo)!.p.tipo === 'noviazgo') throw new Error('No vives con tu pareja');
      Object.assign(mundo.datos.romance.acuerdo, cambios);
    },

    'pareja.rompe'(ctx, { con }) { const mia = miPareja(ctx.mundo); if (mia?.id === con) terminarPareja(ctx, mia.p, 'ruptura'); },
    'pareja.termina'({ mundo }, { a, b }) {
      const yo = mundo.protagonistaId, d = mundo.datos;
      if (a !== yo && b !== yo) return;
      const { noche } = d.romance;
      d.romance = { ...libre(mundo), ...(noche && { noche }) };
    },
    'persona.fallece'({ mundo: { datos: { romance: r } } }, { personaId }) { if (r.tuya?.con === personaId) r.tuya = null; },

    'paso.dado'(ctx, { paso, personaId: id }) {
      const { mundo, azar } = ctx, r = mundo.datos.romance, yo = protagonista(mundo), otro = persona(mundo, id), v = vinculoCon(mundo, id)!;
      const nota = (texto: string, felicidad = 0, importante = false) => {
        ctx.emitir('diario.anotar', { texto, tipo: 'amor', personas: [id], importante, menor: !importante });
        if (felicidad) ctx.emitir('persona.efecto', { personaId: yo.id, felicidad });
      };
      switch (paso) {
        case 'suegros': {
          const nuevos = crearSuegros(ctx, otro);
          const bien = azar.ocurre(probabilidad(mundo, id, 0.62, { atributo: 'carisma', ayuda: ['sociable', 'alegre', 'responsable'] }));
          for (const x of nuevos) unir(ctx, x, bien ? 40 : 22);
          ctx.emitir('vinculo.cambia', { personaId: id, cercania: bien ? 8 : -3 });
          return nota(bien ? 'Has conocido a la familia de {persona}. Te han puesto tres platos y han sacado las fotos de cuando era pequeñ<o|a>.' : 'Has conocido a la familia de {persona}. El silencio después del postre ha durado mucho.', bien ? 4 : -3, true);
        }
        case 'separarse':
          ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: -7 });
          return separarse(ctx, id, '{persona} y tú habéis decidido vivir separados un tiempo, para pensar.');
        case 'volverjuntos': return reunirse(ctx, id);
        case 'dejaraventura':
          r.tuya = null;
          ctx.emitir('vinculo.cambia', { personaId: id, cercania: -14 });
          return nota('Has terminado lo tuyo con {persona} antes de que se supiera. O eso esperas.', -3, true);
        case 'confesar':
          return teDescubre(ctx, id, 0.18, 'Le has contado a {persona} que has estado con otra persona. No ha dicho nada durante un buen rato.');
        case 'bloquear':
          r.bloqueados.push(id);
          v.distante = true;
          v.cercania = Math.min(v.cercania, 12);
          return nota('Has bloqueado a {persona}. Ya no puede escribirte.', 1);
        case 'desbloquear':
          r.bloqueados = r.bloqueados.filter((x) => x !== id);
          return nota('Has desbloqueado a {persona}. No ha pasado nada, de momento.');
      }

    },

    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) {
      if (origen !== 'romance') return;
      const { mundo, azar } = ctx, r = mundo.datos.romance, mia = miPareja(mundo), yo = mundo.protagonistaId;
      if (!mia) return;
      const { id, p } = mia, v = vinculoCon(mundo, id)!;
      const nota = (texto: string, felicidad = 0, importante = false) => {
        ctx.emitir('diario.anotar', { texto, tipo: 'amor', personas: [id], importante });
        if (felicidad) ctx.emitir('persona.efecto', { personaId: yo, felicidad });
      };
      if (sucesoId === 'deja') {
        if (opcionId === 'oportunidad' && azar.ocurre(limitar(0.14 + (v.trato.confianza - 40) / 220 + encaje(mundo, yo, id) / 150 - v.trato.roce / 220, 0.04, 0.45))) {
          tocar(v.trato, { roce: -18, confianza: 4 });
          v.accion = mundo.anio;
          ctx.emitir('vinculo.cambia', { personaId: id, cercania: 16 });
          return nota('Le has pedido otra oportunidad a {persona}, y se ha quedado. Ha dicho que es la última.', 3, true);
        }
        if (opcionId === 'reprochar') tocar(v.trato, { roce: 30, respeto: -12 });
        nota(opcionId === 'oportunidad' ? 'Le has pedido otra oportunidad a {persona}. Ya lo tenía decidido.' : opcionId === 'reprochar' ? 'Le has echado en cara a {persona} todo lo que te habías callado. No ha servido para nada.' : '{persona} te ha dejado. Se ha llevado sus cosas en dos viajes.', opcionId === 'aceptar' ? -6 : -8);
        return terminarPareja(ctx, p, 'ruptura');
      }
      if (sucesoId === 'convivir') {
        // Entre que lo propuso y contestas, uno de los dos puede haberse mudado.
        if (opcionId === 'si' && persona(mundo, id).ciudadId !== persona(mundo, yo).ciudadId) return nota('Le has dicho que sí a {persona}. Ahora vivís en ciudades distintas, así que tendrá que esperar.', 3);
        if (opcionId === 'si') { if (p.tipo === 'noviazgo') avanzarPareja(ctx, p, 'convivencia'); ctx.emitir('vinculo.cambia', { personaId: id, cercania: 9 }); return ctx.emitir('persona.efecto', { personaId: yo, felicidad: 9 }); }
        ctx.emitir('vinculo.cambia', { personaId: id, cercania: opcionId === 'pronto' ? -3 : -12 });
        return nota(opcionId === 'pronto' ? 'Le has dicho a {persona} que es pronto. Ha dejado el cepillo de dientes, por si acaso.' : 'Le has dicho a {persona} que no quieres vivir en pareja. Se ha llevado el cepillo de dientes.', -2);
      }
      if (sucesoId === 'separados') {
        if (opcionId === 'volver') return reunirse(ctx, id);
        if (opcionId === 'romper') return terminarPareja(ctx, p, 'ruptura');
        ctx.emitir('vinculo.cambia', { personaId: id, cercania: -5 });
        return nota('{persona} y tú seguís cada uno en vuestra casa. Los domingos se hacen largos.', -3);
      }
      if (sucesoId === 'infiel') {
        r.suya = null;
        tocar(v.trato, { confianza: -34, respeto: -14, roce: 34 });
        ctx.emitir('persona.efecto', { personaId: yo, felicidad: -13 });
        if (opcionId === 'romper') return terminarPareja(ctx, p, 'ruptura');
        if (opcionId === 'tiempo') return separarse(ctx, id, 'Le has pedido a {persona} que se vaya una temporada. Se ha dejado la chaqueta, y ahí sigue.');
        ctx.emitir('vinculo.cambia', { personaId: id, cercania: -8 });
        return nota('Has decidido intentarlo con {persona} a pesar de todo. Hay días en que cuesta menos.', 0, true);
      }
      if (sucesoId !== 'sospecha') return;
      const culpable = !!r.suya;
      if (opcionId === 'confiar') { tocar(v.trato, { confianza: 2 }); return nota('Has preferido confiar en {persona} y no preguntar.'); }
      if (opcionId === 'preguntar') {
        if (culpable && azar.ocurre(0.55)) return loSabes(ctx, id, 'Se lo has preguntado de frente, y ha bajado la mirada.');
        const mal = culpable || azar.ocurre(0.35);
        tocar(v.trato, mal ? { roce: 9, confianza: -5 } : { confianza: 5, roce: -3 });
        return nota(culpable ? 'Le has preguntado a {persona} si hay alguien más. Lo ha negado todo, muy deprisa.' : mal ? 'Le has preguntado a {persona} si hay alguien más. No lo había, y le ha dolido que lo pensaras.' : 'Le has preguntado a {persona} si hay alguien más. Te estaba preparando una sorpresa, y ya no lo es.', mal ? -4 : 3);
      }
      if (culpable && azar.ocurre(0.72)) return loSabes(ctx, id, 'Has mirado donde no debías y has encontrado lo que no querías.');
      if (azar.ocurre(0.4)) { tocar(v.trato, { roce: 18, respeto: -10, confianza: -8 }); return nota('{persona} te ha pillado mirándole el móvil. La discusión ha durado hasta la madrugada.', -6); }
      return nota('Has mirado el móvil de {persona}. No había nada, y ahora el secreto lo tienes tú.', -2);
    },
  },
};

/** Una relación descuidada, o con demasiadas cosas sin perdonar, acaba con tu pareja rompiendo contigo. */
function teDeja(ctx: Contexto, id: string): boolean {
  const { mundo, azar } = ctx, v = vinculoCon(mundo, id);
  if (!v || !(v.cercania < 34 || v.trato.roce > 70) || !azar.ocurre(limitar(0.3 + (34 - v.cercania) / 40, 0.3, 0.8))) return false;
  const { nombre } = persona(mundo, id), sin = mundo.anio - (v.accion ?? v.desde), p = miPareja(mundo)!.p;
  preguntar(ctx, 'deja', id, v.trato.roce > 45
    ? azar.elegir([`${nombre} dice que ya no puede más. Cada conversación acaba en discusión, y quiere dejarlo.`, `${nombre} te ha pedido que te sientes. Está ${persona(mundo, id).sexo === 'mujer' ? 'harta' : 'harto'} de reproches y rompe contigo.`])
    : azar.elegir([
      `${nombre} te ha pedido que apagues la tele. Dice que hace tiempo que sois dos desconocidos, y quiere ${p.tipo === 'matrimonio' ? 'el divorcio' : 'dejarlo'}.`,
      `${nombre} rompe contigo. Dice que lleva mucho tiempo sintiéndose sol${persona(mundo, id).sexo === 'mujer' ? 'a' : 'o'} a tu lado.`,
      ...(sin >= 2 ? [`Hace ${sin} años que no hacéis nada juntos. ${nombre} los ha contado, y no quiere que haya otro.`] : []),
    ]), [['aceptar', 'Aceptarlo'], ['oportunidad', 'Pedirle otra oportunidad'], ['reprochar', 'Echárselo en cara']]);
  return true;
}
function sospechar(ctx: Contexto, id: string) {
  preguntar(ctx, 'sospecha', id, `Algo no encaja con ${persona(ctx.mundo, id).nombre}: cambia de tema, sale más, contesta tarde. Puede que no sea nada.`, [['preguntar', 'Preguntárselo a la cara'], ['mirar', 'Mirar su móvil'], ['confiar', 'Confiar y no decir nada']]);
}
function reunirse(ctx: Contexto, id: string) {
  const { mundo, azar } = ctx, v = vinculoCon(mundo, id)!;
  if (!azar.ocurre(limitar(0.42 + v.cercania / 200 + encaje(mundo, mundo.protagonistaId, id) / 120 - v.trato.roce / 180, 0.12, 0.92))) {
    ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: -6 });
    return ctx.emitir('diario.anotar', { texto: 'Le has propuesto a {persona} volver a casa. Todavía no se ve capaz.', tipo: 'amor', personas: [id] });
  }
  mundo.datos.romance.separados = null;
  tocar(v.trato, { roce: -22, confianza: 7 });
  ctx.emitir('vinculo.cambia', { personaId: id, cercania: 14 });
  ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 10 });
  ctx.emitir('diario.anotar', { texto: '{persona} y tú volvéis a vivir juntos. Habéis empezado por cambiar los muebles de sitio.', importante: true, tipo: 'amor', personas: [id] });
}
/** El régimen con el que os casasteis. */
export const regimenDe = (mundo: Mundo, con: string): Regimen => (mundo.datos.romance.boda?.con === con ? mundo.datos.romance.boda.regimen : 'compartidos');
/** Vivís juntos ahora mismo. */
export const separadosDe = (mundo: Mundo, con: string) => mundo.datos.romance?.separados?.con === con;
/** El régimen más corriente donde vives, solo como sugerencia. */
export const regimenHabitual = (mundo: Mundo): Regimen => { const { idioma } = paisPorId(protagonista(mundo).paisId); return ['inglés', 'árabe'].includes(idioma) ? 'separacion' : idioma === 'alemán' ? 'mixto' : 'compartidos'; };
