/** Demandas: cuando alguien te perjudica puedes dejarlo, pactar o ir a juicio. También pueden demandarte a ti. */
import { DEFENSAS, DEMANDAS, TIPOS_DEMANDA, type TipoDemanda } from '../datos/demandas';
import { edadDe, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { enFuga, enPrision } from './ausencia';
import { mandas } from './empresas';
import { hacer, motivoNoHacer, type Requisitos } from './energia';
import { redondo, renta } from './lugar';
import { limitar } from './salud';
import { conSuerte } from './suerte';
import { enMoneda } from './textos';
import { conPapel, vinculoCon } from './vinculos';

export interface Demanda { id: number; tipo: TipoDemanda; contra: string; personaId?: string; anio: number; pide: number; pruebas: number; /** No ha querido pactar. */ rechazado?: true }
export type ResultadoDemanda = 'ganada' | 'perdida' | 'pactada';

declare module '../motor/tipos' {
  interface DatosSistemas {
    demandas: {
      /** Lo que podrías reclamar todavía. */
      tuyas: Demanda[];
      /** La que te han puesto y espera respuesta. */
      contraTi: Demanda | null;
      historial: { tipo: TipoDemanda; contra: string; anio: number; resultado: ResultadoDemanda; /** Lo que cobraste, o pagaste si es negativo. */ importe: number; aTi: boolean }[];
      siguiente: number;
    };
  }
  interface Eventos {
    /** Ha pasado algo por lo que se puede reclamar. `peso`: más o menos daño de lo normal. */
    'demanda.motivo': { tipo: TipoDemanda; contra: string; personaId?: string; peso?: number };
    'demanda.resolver': { id: number; que: 'dejar' | 'pactar' | 'juicio'; defensa?: number };
  }
}

export const demandasInicial = (): Mundo['datos']['demandas'] => ({ tuyas: [], contraTi: null, historial: [], siguiente: 1 });
const datos = (mundo: Mundo) => mundo.datos.demandas;
const REQ = (id: number, que: string): Requisitos => ({ clave: `demanda:${que}:${id}`, energia: que === 'juicio' ? 12 : 4, porAnio: 1 });
export const costeDefensa = (mundo: Mundo, i: number) => redondo(renta(mundo, DEFENSAS[i]!.coste));
export const motivoNoDemanda = (mundo: Mundo, d: Demanda, que: 'pactar' | 'juicio'): string | null => (que === 'pactar' && d.rechazado ? 'No quiere pactar' : enFuga(mundo) ? 'Te están buscando' : motivoNoHacer(mundo, REQ(d.id, que)));
export const probabilidadGanar = (d: Pick<Demanda, 'pruebas'>, defensa: number) => limitar(0.06 + d.pruebas / 145 + DEFENSAS[defensa]!.peso, 0.05, 0.93);
export const acuerdoPor = (mundo: Mundo, d: Demanda) => redondo(d.pide * DEMANDAS.acuerdo) || renta(mundo, 1);

const crear = ({ mundo, azar }: Contexto, tipo: TipoDemanda, contra: string, personaId?: string, peso = 1): Demanda => {
  const t = TIPOS_DEMANDA[tipo];
  return { id: datos(mundo).siguiente++, tipo, contra, ...(personaId && { personaId }), anio: mundo.anio, pide: redondo(renta(mundo, azar.entero(...t.pide)) * Math.sqrt(peso)), pruebas: Math.round(limitar(azar.entero(...t.pruebas) + (peso - 1) * 40, 5, 95)) };
};
function cerrar(ctx: Contexto, d: Demanda, resultado: ResultadoDemanda, importe: number, aTi: boolean) {
  const { mundo } = ctx;
  if (importe) ctx.emitir('dinero.mueve', { concepto: 'Demandas', importe });
  datos(mundo).tuyas = datos(mundo).tuyas.filter((x) => x.id !== d.id);
  datos(mundo).historial.push({ tipo: d.tipo, contra: d.contra, anio: mundo.anio, resultado, importe, aTi });
}
/** Llevar a alguien a juicio no se olvida en el ascensor. */
function enfadar(ctx: Contexto, d: Demanda, cuanto: number) {
  const v = d.personaId ? vinculoCon(ctx.mundo, d.personaId) : undefined;
  if (!v || !d.personaId) return;
  ctx.emitir('vinculo.cambia', { personaId: d.personaId, cercania: -cuanto, suceso: true });
  if (cuanto >= 25) v.enemistad = true;
}
function demandarte(ctx: Contexto, d: Demanda) {
  const { mundo } = ctx, { efectivo } = mundo.datos.dinero, t = TIPOS_DEMANDA[d.tipo];
  datos(mundo).contraTi = d;
  const paga = (n: number) => (efectivo < n ? { no: 'No puedes pagarlo' } : {});
  ctx.emitir('decision.plantear', {
    origen: 'demandas', sucesoId: 'contra', espera: true, texto: `Te han demandado: ${d.contra} te pide ${enMoneda(mundo, d.pide)}. ${t.texto}`,
    opciones: [
      { id: 'pagar', texto: 'Pagar lo que pide', detalle: enMoneda(mundo, d.pide), ...paga(d.pide) },
      { id: 'acuerdo', texto: 'Ofrecer un acuerdo', detalle: `${enMoneda(mundo, acuerdoPor(mundo, d))}, si acepta`, ...paga(acuerdoPor(mundo, d)) },
      { id: 'juicio0', texto: 'Ir a juicio por tu cuenta', detalle: 'Si pierdes, pagas también los gastos' },
      { id: 'juicio1', texto: 'Ir a juicio con un buen abogado', detalle: `Cuesta ${enMoneda(mundo, costeDefensa(mundo, 1))}`, ...paga(costeDefensa(mundo, 1)) },
    ],
  });
}
function responder(ctx: Contexto, que: string) {
  const { mundo, azar } = ctx, d = datos(mundo).contraTi, yo = mundo.protagonistaId;
  datos(mundo).contraTi = null;
  if (!d) return;
  const nota = (texto: string, felicidad: number) => { ctx.emitir('diario.anotar', { texto, importante: true }); ctx.emitir('persona.efecto', { personaId: yo, felicidad }); };
  if (que === 'pagar') { cerrar(ctx, d, 'pactada', -d.pide, true); if (d.personaId) ctx.emitir('vinculo.cambia', { personaId: d.personaId, cercania: 6, suceso: true }); return nota(`Has pagado a ${d.contra} los ${enMoneda(mundo, d.pide)} y se acabó. El silencio también tiene precio.`, -3); }
  if (que === 'acuerdo' && azar.ocurre(conSuerte(mundo, limitar(0.8 - d.pruebas / 200, 0.35, 0.8)))) { const n = acuerdoPor(mundo, d); cerrar(ctx, d, 'pactada', -n, true); return nota(`${d.contra} ha aceptado el acuerdo: ${enMoneda(mundo, n)}. Os habéis dado la mano sin apretar.`, -1); }
  const i = que === 'juicio1' ? 1 : 0, coste = costeDefensa(mundo, i), pierdes = azar.ocurre(conSuerte(mundo, limitar(0.12 + d.pruebas / 125 - DEFENSAS[i]!.peso, 0.06, 0.9), -0.05)), antes = que === 'acuerdo' ? `${d.contra} no ha querido pactar y habéis ido a juicio. ` : '';
  if (coste) ctx.emitir('dinero.mueve', { concepto: 'Abogado', importe: -coste });
  enfadar(ctx, d, 15);
  if (!pierdes) { cerrar(ctx, d, 'ganada', 0, true); return nota(`${antes}Has ganado: no tienes que pagar nada a ${d.contra}. El juez ha tardado menos que el aparcamiento.`, 6); }
  const total = redondo(d.pide * (1 + DEMANDAS.gastos));
  cerrar(ctx, d, 'perdida', -total, true);
  nota(`${antes}Has perdido. Pagas ${enMoneda(mundo, total)} a ${d.contra}, con los gastos del juicio incluidos.`, -8);
}

export const demandas: Sistema = {
  id: 'demandas',
  propio: true,
  iniciar: ({ mundo }) => void (mundo.datos.demandas = demandasInicial()),
  olvida({ mundo }, id) { const d = datos(mundo); for (const x of [...d.tuyas, ...(d.contraTi ? [d.contraTi] : [])]) if (x.personaId === id) delete x.personaId; },
  continua: ({ mundo }) => void (mundo.datos.demandas = demandasInicial()),

  anual(ctx) {
    const { mundo, azar } = ctx, d = datos(mundo), yo = protagonista(mundo);
    if (yo.fallecimiento) return;
    d.tuyas = d.tuyas.filter((x) => mundo.anio - x.anio < DEMANDAS.caduca);
    if (edadDe(mundo, yo) < 18 || enPrision(mundo) || enFuga(mundo)) return;
    const { empleo } = mundo.datos.trabajo;
    if (empleo && azar.ocurre(empleo.solidez < 40 ? 0.05 : 0.008)) {
      ctx.emitir('diario.anotar', { texto: `${empleo.empresa} no te ha pagado parte de lo que has trabajado este año. Puedes reclamarlo en Justicia.` });
      ctx.emitir('demanda.motivo', { tipo: 'impago', contra: empleo.empresa });
    } else if (azar.ocurre(0.007)) {
      ctx.emitir('persona.efecto', { personaId: yo.id, salud: -4, felicidad: -3 });
      ctx.emitir('diario.anotar', { texto: 'Te has caído en un centro comercial con el suelo recién fregado. El cartel de aviso estaba en el almacén. Puedes reclamar en Justicia.', tipo: 'salud' });
      ctx.emitir('demanda.motivo', { tipo: 'accidente', contra: 'El centro comercial' });
    }
    if (d.contraTi) return;
    const suya = mundo.datos.empresas.tuyas.find((e) => mandas(e)), molesto = conPapel(mundo, 'vecino').find((id) => edadDe(mundo, mundo.personas[id]!) >= 18 && vinculoCon(mundo, id)!.enemistad);
    if (suya && azar.ocurre(0.035)) demandarte(ctx, crear(ctx, azar.ocurre(0.5) ? 'cliente' : 'empleado', azar.elegir(['Una clienta', 'Un cliente de siempre', 'Alguien de la plantilla']), undefined));
    else if (molesto && azar.ocurre(0.08)) demandarte(ctx, crear(ctx, 'danos', mundo.personas[molesto]!.nombre, molesto));
  },

  escucha: {
    'demanda.motivo'(ctx, { tipo, contra, personaId, peso }) {
      const d = datos(ctx.mundo);
      if (edadDe(ctx.mundo, protagonista(ctx.mundo)) < 18 || d.tuyas.some((x) => x.tipo === tipo && x.contra === contra)) return;
      d.tuyas.push(crear(ctx, tipo, contra, personaId, peso));
    },
    'demanda.resolver'(ctx, { id, que, defensa = 0 }) {
      const { mundo, azar } = ctx, d = datos(mundo).tuyas.find((x) => x.id === id), yo = mundo.protagonistaId;
      if (!d) throw new Error('Ya no puedes reclamarlo');
      if (que === 'dejar') { datos(mundo).tuyas = datos(mundo).tuyas.filter((x) => x !== d); ctx.emitir('persona.efecto', { personaId: yo, felicidad: 1 }); return ctx.emitir('diario.anotar', { texto: `Has decidido no reclamar nada a ${d.contra}. Dormir también vale dinero.`, menor: true }); }
      const motivo = motivoNoDemanda(mundo, d, que);
      if (motivo) throw new Error(motivo);
      if (que === 'pactar') {
        hacer(ctx, REQ(id, que));
        if (!azar.ocurre(conSuerte(mundo, limitar(0.22 + d.pruebas / 140, 0.2, 0.88)))) { d.rechazado = true; return ctx.emitir('diario.anotar', { texto: `${d.contra} no quiere pactar. Ha contestado con una carta de una línea.` }); }
        const n = acuerdoPor(mundo, d);
        cerrar(ctx, d, 'pactada', n, false); enfadar(ctx, d, 5);
        ctx.emitir('persona.efecto', { personaId: yo, felicidad: 4 });
        return ctx.emitir('diario.anotar', { texto: `Has llegado a un acuerdo con ${d.contra}: te paga ${enMoneda(mundo, n)}.`, importante: true });
      }
      const coste = DEFENSAS[defensa] ? costeDefensa(mundo, defensa) : 0;
      if (!DEFENSAS[defensa]) throw new Error('Elige cómo ir a juicio');
      if (coste && mundo.datos.dinero.efectivo < coste) throw new Error('No puedes pagarlo');
      hacer(ctx, REQ(id, que));
      if (coste) ctx.emitir('dinero.mueve', { concepto: 'Abogado', importe: -coste });
      enfadar(ctx, d, 30);
      if (d.tipo === 'impago') for (const j of conPapel(mundo, 'jefe', 'directivo')) ctx.emitir('vinculo.cambia', { personaId: j, cercania: -15, suceso: true });
      if (azar.ocurre(conSuerte(mundo, probabilidadGanar(d, defensa)))) {
        const n = redondo(d.pide * (0.75 + azar.decimal() * 0.4));
        cerrar(ctx, d, 'ganada', n, false);
        ctx.emitir('persona.efecto', { personaId: yo, felicidad: 9 });
        return ctx.emitir('diario.anotar', { texto: `Has ganado el juicio contra ${d.contra}. Cobras ${enMoneda(mundo, n)}.`, importante: true });
      }
      const gastos = redondo(d.pide * DEMANDAS.gastos);
      cerrar(ctx, d, 'perdida', -gastos, false);
      ctx.emitir('persona.efecto', { personaId: yo, felicidad: -7 });
      ctx.emitir('diario.anotar', { texto: `Has perdido el juicio contra ${d.contra}. No cobras nada y pagas ${enMoneda(mundo, gastos)} de gastos.`, importante: true });
    },
    'decision.respondida'(ctx, { origen, opcionId }) { if (origen === 'demandas') responder(ctx, opcionId); },
  },
};
