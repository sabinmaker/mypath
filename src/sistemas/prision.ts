/** El día a día en prisión: con quién la compartes, quién va a por ti, las visitas, el recurso y la fuga. La condena la lleva `justicia`. */
import { ACCIONES_PRISION, LANCES_PRISION, PRISION, type AccionPrision } from '../datos/prision';
import type { Efectos } from '../datos/lances';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { condenaDe, enPrision, estaPreso } from './ausencia';
import { caracterDe, tieneRasgo } from './caracter';
import { hacer, motivoNoHacer, type Requisitos } from './energia';
import { elegirLance, plantearLance, resolverLance } from './lances';
import { redondo, renta } from './lugar';
import { limitar } from './salud';
import { soltarOcupaciones } from './soltar';
import { conSuerte } from './suerte';
import { enMoneda } from './textos';
import { dejarDeCoincidir, esFamilia, esMiPareja, llegar, vinculoCon } from './vinculos';

declare module '../motor/tipos' {
  interface DatosSistemas {
    prision: {
      /** De 0 a 100: lo que te respetan dentro. */
      respeto: number;
      companero: string | null;
      /** Quien va a por ti. */
      enemigo: string | null;
      /** De 0 a 100: lo pensada que está la fuga. */
      plan: number;
      recurrida: boolean;
      vistas: Record<string, number>;
      /** Te has fugado y te buscan. */
      fuga: { desde: number; delito: string; quedaban: number } | null;
    };
  }
  interface Eventos {
    /** Acabas de entrar a cumplir condena. */
    'prision.entra': Record<string, never>;
    'prision.hacer': { que: AccionPrision };
    'prision.visita': { personaId: string };
    'prision.escondite': Record<string, never>;
    'prision.volver': Record<string, never>;
  }
}

export const prisionInicial = (): Mundo['datos']['prision'] => ({ respeto: 25, companero: null, enemigo: null, plan: 0, recurrida: false, vistas: {}, fuga: null });
const datos = (mundo: Mundo) => mundo.datos.prision;
const REQ = (que: AccionPrision): Requisitos => ({ clave: `prision:${que}`, energia: ACCIONES_PRISION[que].energia, porAnio: ACCIONES_PRISION[que].porAnio });
export const costeRecurso = (mundo: Mundo) => redondo(renta(mundo, ACCIONES_PRISION.recurso.coste!));

export function motivoNoPrision(mundo: Mundo, que: AccionPrision): string | null {
  const c = condenaDe(mundo), d = datos(mundo);
  if (!c) return 'No estás en prisión';
  if (ACCIONES_PRISION[que].adultos && c.centro === 'menores') return 'Aquí no';
  if ((que === 'enfrentarse' || que === 'paces') && !d.enemigo) return 'Nadie va a por ti';
  if (que === 'recurso' && d.recurrida) return 'Ya la has recurrido';
  if (que === 'recurso' && c.hasta - mundo.anio < 2) return 'Te queda muy poco';
  if (que === 'recurso' && mundo.datos.dinero.efectivo < costeRecurso(mundo)) return 'No puedes pagarlo';
  if (que === 'fuga' && d.plan < 20) return 'Antes tienes que pensarla bien';
  if (que === 'plan' && d.plan >= 100) return 'Ya no puedes prepararla más';
  return motivoNoHacer(mundo, REQ(que));
}
const VISITA = (id: string): Requisitos => ({ clave: `prision:visita:${id}`, energia: 2, porAnio: 1 });
/** Quien podría venir a verte. */
export const visitasPosibles = (mundo: Mundo): string[] => {
  const yo = protagonista(mundo);
  return Object.entries(mundo.datos.vinculos.con).filter(([id, v]) => { const p = persona(mundo, id); return !p.fallecimiento && p.paisId === yo.paisId && v.papel !== 'celda' && !v.enemistad && !estaPreso(mundo, id) && edadDe(mundo, p) >= 6 && (v.cercania >= 45 || (esFamilia(mundo, id) && v.cercania >= 28)); })
    .sort((a, b) => b[1].cercania - a[1].cercania).slice(0, 8).map(([id]) => id);
};
export const motivoNoVisita = (mundo: Mundo, id: string): string | null => (!condenaDe(mundo) ? 'No estás en prisión' : !visitasPosibles(mundo).includes(id) ? 'No puede venir' : motivoNoHacer(mundo, VISITA(id)));
export const probabilidadFuga = (mundo: Mundo): number => { const d = datos(mundo), con = d.companero && vinculoCon(mundo, d.companero); return limitar(0.03 + d.plan / 260 + d.respeto / 900 + (con && con.cercania >= 45 ? 0.05 : 0), 0.03, 0.5); };
export const costeEscondite = (mundo: Mundo) => redondo(renta(mundo, PRISION.escondite));
const ESCONDITE: Requisitos = { clave: 'fuga:escondite', energia: 12, porAnio: 1 };
export const motivoNoEscondite = (mundo: Mundo): string | null => (!datos(mundo).fuga ? 'No te busca nadie' : mundo.datos.dinero.efectivo < costeEscondite(mundo) ? 'No puedes pagarlo' : motivoNoHacer(mundo, ESCONDITE));

function entrar(ctx: Contexto) {
  const { mundo, azar } = ctx, joven = condenaDe(mundo)?.centro === 'menores', yo = protagonista(mundo), edad = edadDe(mundo, yo);
  const suya = () => (joven ? limitar(edad + azar.entero(-1, 1), 14, 17) : Math.max(18, Math.min(74, edad + azar.entero(-12, 14))));
  const { vistas } = datos(mundo), d = (mundo.datos.prision = { ...prisionInicial(), vistas });
  d.respeto = Math.round(limitar(18 + (caracterDe(mundo, yo.id).atributos.fisico - 40) / 3 + (mundo.datos.banda?.actual ? 8 + mundo.datos.banda.actual.rango * 8 : 0), 8, 75));
  const donde = joven ? 'el centro de menores' : 'prisión', c = llegar(ctx, { papel: 'celda', edad: suya(), sexo: yo.sexo }, donde);
  d.companero = c.id;
  ctx.emitir('diario.anotar', { texto: azar.elegir(['Compartes habitación con {persona}. Ronca, pero avisa.', 'Te ha tocado con {persona}. Lo primero que ha hecho es enseñarte qué días hay postre.', '{persona} ya estaba dentro cuando has llegado. Te ha dejado la cama de abajo sin que se lo pidas.']), personas: [c.id], tipo: 'amistad' });
}
/** Fuera se pierde el contacto, salvo con quien de verdad te llevas. */
function salir(ctx: Contexto) {
  const { mundo } = ctx, d = datos(mundo);
  for (const [id, v] of Object.entries(mundo.datos.vinculos.con)) if (v.papel === 'celda') dejarDeCoincidir(ctx, id);
  Object.assign(d, { companero: null, enemigo: null, plan: 0, recurrida: false });
}
function enemistarse(ctx: Contexto) {
  const { mundo, azar } = ctx, d = datos(mundo), joven = condenaDe(mundo)?.centro === 'menores', yo = protagonista(mundo), edad = edadDe(mundo, yo);
  const p = llegar(ctx, { papel: 'celda', edad: joven ? limitar(edad + azar.entero(-1, 1), 14, 17) : Math.max(18, Math.min(70, edad + azar.entero(-10, 10))), sexo: yo.sexo }, joven ? 'el centro de menores' : 'prisión');
  const v = vinculoCon(mundo, p.id)!;
  v.cercania = Math.min(v.cercania, 8); v.enemistad = true;
  d.enemigo = p.id;
  ctx.emitir('diario.anotar', { texto: `${azar.elegir(['{persona} te ha tomado manía desde el primer día. Nadie sabe por qué, y menos tú.', 'Has mirado a {persona} dos segundos de más. Ahora te mira a ti todo el rato.'])}`, personas: [p.id], tipo: 'amistad' });
}
function sumarPena(ctx: Contexto, anios: number) {
  const c = condenaDe(ctx.mundo);
  if (!c || !anios) return;
  c.hasta += anios;
  ctx.emitir('diario.anotar', { texto: `Te han añadido ${anios === 1 ? 'un año' : `${anios} años`} de condena.`, importante: true });
}
function aplicar(ctx: Contexto, e: Efectos) {
  const d = datos(ctx.mundo), c = condenaDe(ctx.mundo);
  d.respeto = Math.round(limitar(d.respeto + (e.respeto ?? 0)));
  if (c) c.conducta = Math.round(limitar(c.conducta + (e.conducta ?? 0)));
  if (e.pena) sumarPena(ctx, e.pena);
}
/** De vuelta a la celda después de una fuga. */
function capturar(ctx: Contexto, solo = false) {
  const { mundo, azar } = ctx, d = datos(mundo), f = d.fuga;
  if (!f) return;
  d.fuga = null;
  const extra = solo ? 1 : azar.entero(2, 3);
  soltarOcupaciones(ctx, 'Has tenido que dejar los estudios.');
  mundo.datos.justicia.condena = { delito: f.delito, desde: mundo.anio, hasta: mundo.anio + f.quedaban + extra, centro: 'prision', rutina: 'discreto', conducta: solo ? 35 : 10, estudiado: 0 };
  ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: solo ? -4 : -14 });
  ctx.emitir('diario.anotar', { texto: `${solo ? 'Has vuelto a prisión por tu propio pie. El de la puerta ha tenido que mirar dos veces la lista.' : 'Te han encontrado. Vuelves a prisión.'} Te quedan ${f.quedaban + extra} años.`, importante: true });
  entrar(ctx);
}

export const prision: Sistema = {
  id: 'prision',
  propio: true,
  iniciar: ({ mundo }) => void (mundo.datos.prision = prisionInicial()),
  olvida({ mundo }, id) { const d = datos(mundo); if (d.companero === id) d.companero = null; if (d.enemigo === id) d.enemigo = null; },
  continua: ({ mundo }) => void (mundo.datos.prision = prisionInicial()),

  anual(ctx) {
    const { mundo, azar } = ctx, d = datos(mundo), yo = mundo.protagonistaId;
    if (protagonista(mundo).fallecimiento) return;
    if (d.fuga) {
      if (mundo.anio - d.fuga.desde >= PRISION.busca) { d.fuga = null; ctx.emitir('persona.efecto', { personaId: yo, felicidad: 12 }); return ctx.emitir('diario.anotar', { texto: 'Han archivado tu búsqueda. Después de tantos años, has dejado de sentarte de cara a la puerta.', importante: true }); }
      if (azar.ocurre(conSuerte(mundo, PRISION.captura, -0.05))) return capturar(ctx);
      ctx.emitir('persona.efecto', { personaId: yo, felicidad: -5 });
      return ctx.emitir('diario.anotar', { texto: azar.elegir(['Otro año sin que te encuentren. Cambias de acera cada vez que ves un uniforme, aunque sea de cartero.', 'Llevas otro nombre y otro peinado. A veces tardas en darte la vuelta cuando te llaman.']), menor: true });
    }
    if (!enPrision(mundo)) { if (d.companero || d.enemigo) salir(ctx); return; }
    if (!d.companero || persona(mundo, d.companero).fallecimiento) { const { enemigo, respeto, plan, recurrida } = d; entrar(ctx); Object.assign(datos(mundo), { enemigo, plan, recurrida, respeto: Math.max(respeto, 15) }); }
    const hoy = datos(mundo);
    if (hoy.enemigo) {
      const golpe = azar.ocurre(limitar(0.5 - hoy.respeto / 160, 0.08, 0.5));
      ctx.emitir('persona.efecto', { personaId: yo, felicidad: golpe ? -7 : -3, salud: golpe ? -5 : 0 });
      if (golpe) ctx.emitir('diario.anotar', { texto: '{persona} ha ido a por ti otra vez y has pasado unos días en la enfermería. Puedes plantarle cara o buscar la paz.', personas: [hoy.enemigo], tipo: 'salud' });
    } else if (azar.ocurre(limitar(0.34 - hoy.respeto / 260, 0.05, 0.34))) enemistarse(ctx);
    if (azar.ocurre(PRISION.escena)) {
      const l = elegirLance(ctx, LANCES_PRISION, hoy.vistas, (x) => !x.con || !!(x.con === 'compa' ? hoy.companero : hoy.enemigo));
      if (l) plantearLance(ctx, 'prision', l, l.con === 'compa' ? hoy.companero! : l.con === 'enemigo' ? hoy.enemigo! : undefined);
    }
  },

  escucha: {
    'prision.entra'(ctx) { datos(ctx.mundo).fuga = null; entrar(ctx); },

    'prision.visita'(ctx, { personaId }) {
      const { mundo, azar } = ctx, motivo = motivoNoVisita(mundo, personaId), v = vinculoCon(mundo, personaId);
      if (motivo || !v) throw new Error(motivo ?? '');
      hacer(ctx, VISITA(personaId));
      const viene = azar.ocurre(conSuerte(mundo, limitar(0.25 + v.cercania / 120 + (esMiPareja(mundo, personaId) ? 0.15 : 0) + (tieneRasgo(mundo, personaId, 'leal') ? 0.15 : 0), 0.2, 0.97)));
      ctx.emitir('vinculo.cambia', { personaId, cercania: viene ? 7 : -3, suceso: true });
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: viene ? 5 : -3 });
      ctx.emitir('diario.anotar', { texto: viene ? azar.elegir(['Ha venido a verte {persona}. Os han dado cuarenta minutos y habéis hablado de todo menos de esto.', '{persona} te ha visitado. La sala parecía otra.', 'Ha venido {persona}. Al irse ha apoyado la mano en el cristal un segundo más de lo normal.']) : 'Le has pedido a {persona} que viniera. Te has peinado, te has sentado y no ha venido.', personas: [personaId], tipo: esFamilia(mundo, personaId) ? 'familia' : 'amistad' });
    },

    'prision.escondite'(ctx) {
      const { mundo } = ctx, motivo = motivoNoEscondite(mundo), f = datos(mundo).fuga;
      if (motivo || !f) throw new Error(motivo ?? '');
      hacer(ctx, ESCONDITE);
      ctx.emitir('dinero.mueve', { concepto: 'Esconderte', importe: -costeEscondite(mundo) });
      f.desde -= 2;
      ctx.emitir('diario.anotar', { texto: 'Has cambiado de escondite. Los vecinos nuevos creen que te dedicas a los seguros y nadie pregunta más.' });
    },
    'prision.volver'(ctx) { if (!datos(ctx.mundo).fuga) throw new Error('No te busca nadie'); capturar(ctx, true); },

    'prision.hacer'(ctx, { que }) {
      const { mundo, azar } = ctx, motivo = motivoNoPrision(mundo, que), d = datos(mundo), c = condenaDe(mundo), yo = mundo.protagonistaId;
      if (motivo || !c) throw new Error(motivo ?? '');
      const { atributos } = caracterDe(mundo, yo);
      hacer(ctx, REQ(que));
      const nota = (texto: string, efectos: Efectos = {}, personas?: string[]) => {
        ctx.emitir('diario.anotar', { texto, ...(personas && { personas }) });
        if (efectos.felicidad || efectos.salud) ctx.emitir('persona.efecto', { personaId: yo, felicidad: efectos.felicidad ?? 0, salud: efectos.salud ?? 0 });
        aplicar(ctx, efectos);
      };
      const sale = (p: number) => azar.ocurre(conSuerte(mundo, limitar(p, 0.05, 0.95)));
      if (que === 'ayudar') return nota('Has pasado la semana enseñándole a alguien nuevo dónde está cada cosa. Te ha guardado el pan toda la semana siguiente.', { conducta: 7, respeto: 3, felicidad: 3 });
      if (que === 'respeto') return sale(0.55 + (atributos.fisico + atributos.carisma - 100) / 220) ? nota('No has tenido que levantar la voz. En el patio ya te saludan por tu nombre.', { respeto: 14, felicidad: 2 }) : nota('Has querido parecer más de lo que eres y se ha notado. Dos días de aislamiento.', { respeto: -2, conducta: -10, salud: -3, felicidad: -3 });
      if (que === 'trapicheo') {
        if (!sale(0.52 + (atributos.inteligencia - 50) / 160 + d.respeto / 400)) { nota('Un registro a destiempo. Se han quedado con todo y te han abierto expediente.', { conducta: -22, felicidad: -5 }); return azar.ocurre(0.35) ? sumarPena(ctx, 1) : undefined; }
        const n = redondo(renta(mundo, azar.entero(600, 3800)));
        ctx.emitir('dinero.mueve', { concepto: 'Dinero de origen ilegal', importe: n });
        return nota(`Dentro también hay negocios. Este año has sacado ${enMoneda(mundo, n)}.`, { respeto: 6 });
      }
      if (que === 'recurso') {
        d.recurrida = true;
        ctx.emitir('dinero.mueve', { concepto: 'Abogado', importe: -costeRecurso(mundo) });
        if (!sale(0.3 + (c.conducta - 50) / 250)) return nota('Han rechazado tu recurso. La carta tenía una sola página y sobraba la mitad.', { felicidad: -6 });
        const menos = Math.max(1, Math.round((c.hasta - mundo.anio) * 0.35));
        c.hasta = Math.max(mundo.anio + 1, c.hasta - menos);
        return nota(`Han aceptado tu recurso: ${menos === 1 ? 'un año' : `${menos} años`} menos. Has leído la carta sin sentarte.`, { felicidad: 14 });
      }
      if (que === 'plan') { d.plan = Math.min(100, d.plan + azar.entero(...PRISION.plan)); return nota(d.plan >= 70 ? 'Lo has repasado tantas veces que sueñas con ello. Si hay un momento, está cerca.' : 'Miras los horarios, las caras y las puertas. De momento, solo miras.'); }
      if (que === 'fuga') {
        const p = probabilidadFuga(mundo);
        d.plan = 0;
        if (!azar.ocurre(conSuerte(mundo, p, 0.02))) { nota('Lo has intentado y te han parado antes de llegar a la calle.', { conducta: -40, respeto: 10, felicidad: -10, salud: -3 }); return sumarPena(ctx, azar.entero(1, 3)); }
        const quedaban = Math.max(1, c.hasta - mundo.anio);
        mundo.datos.justicia.condena = null;
        salir(ctx);
        datos(mundo).fuga = { desde: mundo.anio, delito: c.delito, quedaban };
        ctx.emitir('persona.efecto', { personaId: yo, felicidad: 12 });
        ctx.emitir('noticia.publicar', { ambito: 'nacional', categoria: 'sociedad', nivel: 2, titulo: `${protagonista(mundo).nombre} ${protagonista(mundo).apellidos} se fuga de prisión`, texto: 'La dirección ha abierto una investigación y ha pedido que nadie haga bromas.', donde: 'La prisión', tuya: true });
        return ctx.emitir('diario.anotar', { texto: 'Te has fugado. Has corrido hasta que ha dejado de haber farolas. Ahora te buscan.', importante: true });
      }
      const e = d.enemigo!, fuera = () => { d.enemigo = null; };
      if (que === 'paces') {
        const ok = sale(0.42 + (atributos.carisma - 50) / 130 + d.respeto / 350 - (tieneRasgo(mundo, e, 'rencoroso') ? 0.2 : 0));
        if (ok) { delete vinculoCon(mundo, e)!.enemistad; fuera(); ctx.emitir('vinculo.cambia', { personaId: e, cercania: 18, suceso: true }); }
        return nota(ok ? 'Has hablado con {persona} en el patio. Todo venía de un malentendido con una manta.' : 'Has intentado hablar con {persona}. Se ha levantado a mitad de frase.', { felicidad: ok ? 7 : -2, conducta: ok ? 5 : 1 }, [e]);
      }
      const ganas = sale(0.45 + (atributos.fisico - caracterDe(mundo, e).atributos.fisico) / 130 + d.respeto / 400);
      if (ganas) fuera();
      nota(ganas ? 'Le has plantado cara a {persona} delante de todos. Ha terminado en un minuto y no se ha repetido.' : 'Te has enfrentado a {persona} y has salido perdiendo. En la enfermería ya saben cómo te gusta el café.', { respeto: ganas ? 20 : -4, conducta: -14, salud: ganas ? -3 : -9, felicidad: ganas ? 3 : -5 }, [e]);
      if (azar.ocurre(0.2)) sumarPena(ctx, 1);
    },

    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) {
      if (origen !== 'prision') return;
      const r = resolverLance(ctx, LANCES_PRISION, sucesoId, opcionId);
      if (r) aplicar(ctx, r.efectos);
    },
  },
};
