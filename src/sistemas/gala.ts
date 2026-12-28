/** La gala benéfica, momento a momento: a quién conoces y qué piensa de ti. La de la familia real la organiza la familia. */
import { A_LO_TUYO, CAUSAS, CIERRE, ENCUENTRO, GALA, LLEGADA, PROPIA, type MomentoGala, type OpcionGala } from '../datos/gala';
import { NOMBRE_ATRIBUTO } from '../datos/caracter';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sexo, Sistema } from '../motor/tipos';
import { azarDe } from './aparte';
import { enFilas, enFuga } from './ausencia';
import { caracterDe } from './caracter';
import { esReal } from './corona';
import { hacer, motivoNoHacer, type Requisitos } from './energia';
import { crearDesconocido } from './familias';
import { redondo, renta } from './lugar';
import { ocupacionDe } from './ocupaciones';
import { entrarEnRealeza, hayRealeza } from './realeza';
import { popularidadDe } from './popularidad';
import { limitar } from './salud';
import { conSuerte } from './suerte';
import { enMoneda } from './textos';
import { amistades, unir } from './vinculos';

export type FinGala = 'realeza' | 'amistad' | 'escapa' | 'solo' | 'ridiculo' | 'casa' | 'propia';
/** Cómo acabó la última: se enseña en su cuadro. */
export interface UltimaGala { anio: number; fin: FinGala; titulo: string; frase: string; personaId?: string; datos: [string, string][] }
declare module '../motor/tipos' {
  interface DatosSistemas {
    gala?: {
      actual: { causa: string; con: string | null; real: boolean; chispa: number; propia: boolean; gratis: boolean; dado: number } | null;
      ultima: UltimaGala | null;
      /** La última vez que llegó una invitación. */
      invitada: number | null;
    };
  }
  interface Eventos { 'gala.ir': Record<string, never>; /** Una vez dada la entrada, con lo que ya se haya hecho. */ 'gala.empieza': { gratis: boolean } }
}

const datos = (mundo: Mundo) => (mundo.datos.gala ??= { actual: null, ultima: null, invitada: null });
export const organizas = (mundo: Mundo) => esReal(mundo) && mundo.datos.realeza.casa!.paisId === protagonista(mundo).paisId;
const reqGala = (mundo: Mundo, gratis = false): Requisitos => ({ clave: 'gala:ir', energia: GALA.energia, porAnio: 1, edad: GALA.edad, ...(!gratis && !organizas(mundo) && { coste: costeGala(mundo) }) });
export const costeGala = (mundo: Mundo) => redondo(renta(mundo, GALA.coste));
export const motivoNoGala = (mundo: Mundo, gratis = false): string | null => (enFuga(mundo) ? 'Te están buscando' : enFilas(mundo) ? 'Estás haciendo el servicio militar' : motivoNoHacer(mundo, reqGala(mundo, gratis)));

const segun = (texto: string, mujer: boolean) => texto.replace(/\[([^|\]]*)\|([^\]]*)\]/g, (_, a: string, b: string) => (mujer ? a : b));
const variante = (mundo: Mundo, paso: number, lista: readonly MomentoGala[]) => azarDe(mundo, `gala:${paso}`).entero(0, lista.length - 1);
const momentoDe = (propia: boolean, paso: number, cual: number): MomentoGala | undefined => (propia ? PROPIA[paso] : [LLEGADA, ENCUENTRO, CIERRE][paso])?.[cual];
const opcionesDe = (propia: boolean, paso: number, m: MomentoGala): OpcionGala[] => (!propia && paso === 1 ? [...m.opciones, A_LO_TUYO] : m.opciones);

function acercar(ctx: Contexto) {
  const { mundo, azar } = ctx, g = datos(mundo).actual!, yo = protagonista(mundo), mio = caracterDe(mundo, yo.id).atraccion;
  if (g.con && mundo.personas[g.con]) ctx.olvidar(g.con);
  const sexo: Sexo = mio === 'ambos' ? (azar.ocurre(0.5) ? 'hombre' : 'mujer') : mio === 'hombres' ? 'hombre' : 'mujer';
  g.real = !mundo.datos.realeza.casa && !mundo.datos.realeza.fuera && hayRealeza(mundo) && azar.ocurre(conSuerte(mundo, limitar(GALA.realeza + popularidadDe(mundo) / 400, 0.1, 0.5)));
  const p = crearDesconocido(ctx, yo, Math.max(19, edadDe(mundo, yo) + azar.entero(-5, 5)), sexo);
  g.con = p.id;
}
function plantear(ctx: Contexto, paso: number, cambia = false) {
  const { mundo } = ctx, g = datos(mundo).actual!, mujer = g.con ? persona(mundo, g.con).sexo === 'mujer' : true;
  const lista = g.propia ? PROPIA[paso]! : [LLEGADA, ENCUENTRO, CIERRE][paso]!, cual = variante(mundo, paso, lista), m = lista[cual]!, pon = (t: string) => segun(t, mujer).replaceAll('{causa}', g.causa);
  ctx.emitir('decision.plantear', {
    origen: 'gala', sucesoId: `paso:${paso}:${cual}`, ya: true, ...(g.con && paso > 0 && { personaId: g.con }),
    texto: `${cambia ? segun('Te has puesto a hablar con [otra mujer|otro hombre]. ', mujer) : ''}${pon(m.texto)}`,
    opciones: [...opcionesDe(g.propia, paso, m).map((o, i) => {
      const coste = o.coste ? redondo(renta(mundo, o.coste)) : 0;
      return { id: String(i), texto: pon(o.texto), detalle: `${pon(o.detalle)}. ${coste ? `Cuesta ${enMoneda(mundo, coste)}` : o.cuenta ? `Cuenta: ${NOMBRE_ATRIBUTO[o.cuenta[0]].toLowerCase()}` : ''}`.replace(/\. $/, ''), ...(coste > mundo.datos.dinero.efectivo && { no: 'No puedes pagarlo' }) };
    }), ...(g.propia ? [] : [{ id: 'casa', texto: 'Irte a casa', detalle: `Vas por el momento ${paso + 1} de 3` }])],
  });
}
function empezar(ctx: Contexto, gratis: boolean) {
  const { mundo, azar } = ctx, d = datos(mundo), propia = organizas(mundo);
  hacer(ctx, reqGala(mundo, gratis));
  if (!gratis && !propia) ctx.emitir('dinero.mueve', { concepto: 'Gala benéfica', importe: -costeGala(mundo) });
  d.actual = { causa: azar.elegir(CAUSAS), con: null, real: false, chispa: 0, propia, gratis, dado: 0 };
  if (!propia) acercar(ctx);
  plantear(ctx, 0);
}

function terminar(ctx: Contexto, antes: string, fuera = false) {
  const { mundo, azar } = ctx, d = datos(mundo), g = d.actual!, yo = protagonista(mundo), con = g.con ? mundo.personas[g.con] : undefined, dado: [string, string][] = g.dado ? [['Has donado', enMoneda(mundo, g.dado)]] : [];
  const acaba = (fin: FinGala, titulo: string, frase: string, lista: [string, string][] = [], personaId?: string) => {
    d.ultima = { anio: mundo.anio, fin, titulo, frase, ...(personaId && { personaId }), datos: [...lista, ...dado] };
    ctx.emitir('diario.anotar', { texto: `${titulo}. ${frase}`, importante: fin === 'realeza' || fin === 'propia', ...(personaId ? { personas: [personaId], tipo: 'amistad' as const } : fin === 'propia' ? {} : { menor: true }) });
  };
  const animo = (felicidad: number, reputacion = 0) => { ctx.emitir('persona.efecto', { personaId: yo.id, felicidad }); if (reputacion) ctx.emitir('reputacion.cambia', { puntos: reputacion }); };
  const unido = !fuera && con && g.chispa >= 2;
  d.actual = null;
  if (con && !unido) ctx.olvidar(con.id);
  if (g.propia) {
    const reunido = redondo(renta(mundo, 24_000 + Math.max(0, g.chispa) * 21_000 + azar.entero(0, 9) * 1000)), puntos = Math.round(g.chispa * 2.2 - 2);
    ctx.emitir('realeza.quiere', { puntos });
    animo(g.chispa >= 3 ? 5 : 1, g.chispa >= 3 ? 2 : 0);
    return acaba('propia', g.chispa >= 5 ? 'La gala del año' : g.chispa >= 2 ? 'La gala ha salido bien' : 'Una gala muy larga', `${antes} Se ha recaudado dinero para ${g.causa}.`, [['Recaudado', enMoneda(mundo, reunido)], ['Lo que te quieren', `${puntos >= 0 ? '+' : '−'}${Math.abs(puntos)}`]]);
  }
  if (fuera) { animo(1); return acaba('casa', 'A casa pronto', 'Has cenado otra vez al llegar. En pijama sabía mejor.'); }
  if (unido && g.real) {
    const casa = entrarEnRealeza(ctx, con);
    animo(6);
    return acaba('realeza', 'No sabías quién era', `${antes} Al salir te han dicho que es ${con.nombre}, ${con.sexo === 'mujer' ? 'princesa' : 'príncipe'} de la Casa de ${casa}.`, [['Os conocéis', 'Nueva amistad'], ['Su familia', `Casa de ${casa}`]], con.id);
  }
  if (unido) {
    const hace = ocupacionDe(mundo, con.id);
    unir(ctx, con.id, 26 + g.chispa * 3);
    animo(4, 3);
    return acaba('amistad', `Has conocido a ${con.nombre}`, `${antes} Os habéis dado el teléfono.`, [['Os conocéis', 'Nueva amistad'], ...(hace ? [['Ahora mismo', hace] as [string, string]] : []), ['Tu reputación', '+3']], con.id);
  }
  if (g.chispa <= -2) { animo(-3, -2); return acaba('ridiculo', 'Mejor no contarlo', `${antes} Mañana lo contará alguien por ti.`, [['Tu reputación', '−2']]); }
  if (g.real) { animo(2); return acaba('escapa', 'Era de la familia real', `${antes} Te lo han dicho en el guardarropa, cuando ya se había ido.`); }
  animo(3, g.dado ? 2 : 1);
  return acaba('solo', 'Una noche elegante', `${antes} Los canapés eran diminutos y la causa, buena.`, [['Tu reputación', g.dado ? '+2' : '+1']]);
}

export const gala: Sistema = {
  id: 'gala',
  continua({ mundo }) { delete mundo.datos.gala; },
  despide({ mundo }) { if (mundo.datos.gala) mundo.datos.gala.actual = null; },
  anual(ctx) {
    const { mundo } = ctx, yo = protagonista(mundo), edad = edadDe(mundo, yo), azar = azarDe(mundo, 'gala:invita');
    if (yo.fallecimiento || edad < GALA.edad[0] || edad > 74 || esReal(mundo) || enFuga(mundo) || enFilas(mundo) || mundo.datos.justicia.condena) return;
    if ((mundo.datos.gala?.invitada ?? -99) > mundo.anio - 5) return;
    const fama = popularidadDe(mundo) >= 40, dinero = mundo.datos.dinero.efectivo > renta(mundo, 300_000), amigo = amistades(mundo)[0];
    if (!azar.ocurre(fama ? 0.3 : dinero ? 0.2 : amigo ? 0.03 : 0)) return;
    datos(mundo).invitada = mundo.anio;
    const quien = fama ? 'Te conoce mucha gente y quieren verte allí.' : dinero ? 'Saben que podrías ayudar.' : `Va ${persona(mundo, amigo!).nombre} y le sobra un sitio.`;
    ctx.emitir('decision.plantear', { origen: 'gala', sucesoId: 'invita', espera: true, cede: true, texto: `Te ha llegado una invitación con un sello rojo: gala benéfica, traje de noche. ${quien}`, opciones: [
      { id: 'ir', texto: 'Ir a la gala', detalle: 'La entrada es gratis' },
      { id: 'donar', texto: 'Mandar un donativo', detalle: `Cuesta ${enMoneda(mundo, costeGala(mundo))}`, ...(mundo.datos.dinero.efectivo < costeGala(mundo) && { no: 'No puedes pagarlo' }) },
      { id: 'no', texto: 'Este año no' },
    ] });
  },
  escucha: {
    'gala.ir'(ctx) {
      const motivo = motivoNoGala(ctx.mundo);
      if (motivo) throw new Error(motivo);
      empezar(ctx, false);
    },
    'gala.empieza'(ctx, { gratis }) { if (!motivoNoGala(ctx.mundo, gratis)) empezar(ctx, gratis); else ctx.emitir('diario.anotar', { texto: 'Al final no has podido ir a la gala.', menor: true }); },
    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) {
      if (origen !== 'gala') return;
      const { mundo, azar } = ctx;
      if (sucesoId === 'invita') {
        if (opcionId === 'ir') return ctx.emitir('gala.empieza', { gratis: true });
        if (opcionId === 'no') return ctx.emitir('diario.anotar', { texto: 'Has dejado la invitación de la gala en la nevera, con un imán.', menor: true });
        ctx.emitir('dinero.mueve', { concepto: 'Donativos', importe: -costeGala(mundo) });
        ctx.emitir('reputacion.cambia', { puntos: 1 });
        return ctx.emitir('diario.anotar', { texto: 'Has mandado un donativo a la gala. Te han contestado con una postal.', menor: true });
      }
      const g = mundo.datos.gala?.actual, [, p, cual] = sucesoId.split(':'), paso = Number(p), m = g && momentoDe(g.propia, paso, Number(cual));
      if (!g || !m) return;
      if (opcionId === 'casa') return terminar(ctx, '', true);
      const o = opcionesDe(g.propia, paso, m)[Number(opcionId)]!, sale = !o.cuenta || !o.mal || azar.ocurre(conSuerte(mundo, limitar(0.58 + (caracterDe(mundo, mundo.protagonistaId).atributos[o.cuenta[0]] - o.cuenta[1]) / 90, 0.1, 0.94)));
      if (o.coste) { const n = redondo(renta(mundo, o.coste)); g.dado += n; ctx.emitir('dinero.mueve', { concepto: 'Donativos', importe: -n }); }
      if (o.cuenta) ctx.emitir('persona.aprende', { personaId: mundo.protagonistaId, atributos: { [o.cuenta[0]]: 0.3 } });
      const mujer = g.con ? persona(mundo, g.con).sexo === 'mujer' : true, texto = segun(sale ? o.bien : o.mal!, mujer);
      g.chispa += sale ? o.gusta ?? 0 : -1;
      if (paso === 2) return terminar(ctx, texto);
      ctx.emitir('diario.anotar', { texto, menor: true });
      if (o.otra) acercar(ctx);
      plantear(ctx, paso + 1, !!o.otra);
    },
  },
};
