import { comparar, descartes, leerMano } from '../datos/poker';
import { ENERGIA_JUGADA, FICHAS_CASINO, natural, RULETA, SONADO, sumar, type ApuestaRuleta } from '../datos/casino';
import { edadDe, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { enPrision } from './ausencia';
import { hacer, motivoNoHacer, type Requisitos } from './energia';
import { aqui } from './lugar';
import { planVetado } from './normas';
import { enMoneda } from './textos';

export type FinPoker = 'ganas' | 'pierdes' | 'empate' | 'teRetiras' | 'seRetira';
export interface ManoDePoker { apuesta: number; /** Lo que has puesto tú. */ pones: number; tuyas: number[]; rival: number[]; /** Cartas que ha cambiado la otra persona. */ cambia: number; paso: 'cambio' | 'apuesta' | 'fin'; fin?: FinPoker; cobras?: number }
export type FinMano = 'natural' | 'ganas' | 'empate' | 'pierdes' | 'pasas';
declare module '../motor/tipos' {
  interface DatosSistemas {
    casino: {
      /** La mano que está sobre la mesa. `fin` cuando ya se ha resuelto. */
      mano: { apuesta: number; tuyas: number[]; banca: number[]; fin?: FinMano; cobras?: number } | null;
      poker?: ManoDePoker | null;
      tirada: { numero: number; apuesta: number; a: ApuestaRuleta; cobras: number; ultimos: number[] } | null;
      /** Lo que llevas ganado y perdido en toda tu vida, y las jugadas de este año. */
      saldo: number;
      jugadas: number;
    };
  }
  interface Eventos {
    'casino.repartir': { apuesta: number };
    'casino.jugar': { que: 'pedir' | 'plantarse' | 'doblar' };
    'casino.poker': { apuesta: number };
    'casino.pokerCambia': { cartas: number[] };
    'casino.pokerApuesta': { que: 'ver' | 'subir' | 'retirarte' };
    'casino.ruleta': { apuesta: number; a: ApuestaRuleta; numero: number };
  }
}
export const casinoInicial = (): Mundo['datos']['casino'] => ({ mano: null, tirada: null, saldo: 0, jugadas: 0 });

const JUGADA: Requisitos = { clave: 'casino:mesa', energia: ENERGIA_JUGADA, porAnio: Infinity };
/** Las fichas valen lo que toca en cada país, en cantidades redondas. */
export const fichas = (mundo: Mundo) => [...new Set(FICHAS_CASINO.map((n) => { const x = aqui(mundo, n), m = 10 ** Math.max(0, Math.floor(Math.log10(Math.max(1, x)))); return Math.max(1, Math.round(x / m) * m); }))];
export function motivoNoCasino(mundo: Mundo, apuesta = 0): string | null {
  const yo = protagonista(mundo);
  return yo.fallecimiento ? 'Esta vida ha terminado' : edadDe(mundo, yo) < 18 ? 'Podrás entrar a los 18 años' : enPrision(mundo) ? 'En prisión no puedes' : planVetado(mundo, 'casino') ? 'Aquí no hay casinos'
    : apuesta > mundo.datos.dinero.efectivo ? 'No tienes tanto dinero' : motivoNoHacer(mundo, JUGADA);
}
export const motivoNoRepartir = (mundo: Mundo, apuesta: number) => (mundo.datos.casino.mano && !mundo.datos.casino.mano.fin ? 'Termina primero esta mano' : motivoNoCasino(mundo, apuesta));
export function motivoNoMano(mundo: Mundo, que: 'pedir' | 'plantarse' | 'doblar'): string | null {
  const m = mundo.datos.casino.mano;
  return !m || m.fin ? 'No hay ninguna mano' : protagonista(mundo).fallecimiento ? 'Esta vida ha terminado' : que !== 'doblar' ? null : m.tuyas.length !== 2 ? 'Solo se dobla con dos cartas' : m.apuesta > mundo.datos.dinero.efectivo ? 'No tienes tanto dinero' : null;
}

/** Cartas que no están en la mesa. Se baraja en cada mano. */
function robar({ azar }: Contexto, fuera: number[]): number {
  return azar.elegir(Array.from({ length: 52 }, (_, i) => i).filter((c) => !fuera.includes(c)));
}
function apostar(ctx: Contexto, apuesta: number) {
  const { mundo } = ctx, d = mundo.datos.casino;
  ctx.emitir('dinero.mueve', { concepto: 'Casino', importe: -apuesta });
  d.saldo -= apuesta; d.jugadas += 1;
  // Jugar mucho engancha, se gane o se pierda.
  if (d.jugadas > 6) ctx.emitir('adiccion.crece', { adiccion: 'apuestas', puntos: 1.2 });
}
function cobrar(ctx: Contexto, cobras: number, apuesta: number, juego: string) {
  const { mundo, azar } = ctx, neto = cobras - apuesta, yo = mundo.protagonistaId;
  mundo.datos.casino.saldo += cobras;
  if (cobras) ctx.emitir('dinero.mueve', { concepto: 'Casino', importe: cobras });
  ctx.emitir('persona.efecto', { personaId: yo, felicidad: neto > 0 ? 0.8 : neto < 0 ? -0.6 : 0 });
  if (Math.abs(neto) < aqui(mundo, SONADO)) return;
  ctx.emitir('persona.efecto', { personaId: yo, felicidad: neto > 0 ? 6 : -7 });
  ctx.emitir('diario.anotar', { texto: neto > 0 ? `${azar.elegir(['Se han girado tres mesas para mirarte', 'El de al lado te ha pedido que le tocaras las fichas'])}: has ganado ${enMoneda(mundo, neto)} ${juego}.` : `Has perdido ${enMoneda(mundo, -neto)} ${juego}. ${azar.elegir(['Fuera ya era de día.', 'Has contado las monedas del bolsillo, por si acaso.'])}`, tipo: 'dinero' });
}
export const motivoNoPoker = (mundo: Mundo, apuesta: number) => (mundo.datos.casino.poker && mundo.datos.casino.poker.paso !== 'fin' ? 'Termina primero esta mano' : motivoNoCasino(mundo, apuesta));
function acabarPoker(ctx: Contexto, m: ManoDePoker, fin: FinPoker) {
  m.paso = 'fin'; m.fin = fin;
  // La casa se queda una pequeña parte de lo que se gana.
  m.cobras = Math.round(fin === 'empate' ? m.pones : fin === 'ganas' || fin === 'seRetira' ? m.pones * 1.95 : 0);
  cobrar(ctx, m.cobras, m.pones, 'al póker');
}
function resolver(ctx: Contexto) {
  const m = ctx.mundo.datos.casino.mano!, tu = sumar(m.tuyas).total;
  if (tu <= 21 && !natural(m.tuyas)) while (sumar(m.banca).total < 17) m.banca.push(robar(ctx, [...m.tuyas, ...m.banca]));
  const el = sumar(m.banca).total, suNatural = natural(m.banca);
  m.fin = tu > 21 ? 'pasas' : natural(m.tuyas) ? (suNatural ? 'empate' : 'natural') : suNatural ? 'pierdes' : el > 21 || tu > el ? 'ganas' : tu === el ? 'empate' : 'pierdes';
  m.cobras = Math.round(m.apuesta * { natural: 2.5, ganas: 2, empate: 1, pierdes: 0, pasas: 0 }[m.fin]);
  cobrar(ctx, m.cobras, m.apuesta, 'al blackjack');
}

export const casino: Sistema = {
  id: 'casino',
  propio: true,

  iniciar: ({ mundo }) => void (mundo.datos.casino = casinoInicial()),

  anual(ctx) {
    const d = ctx.mundo.datos.casino;
    // Una mano sin terminar no se la queda la banca.
    if (d.mano && !d.mano.fin) { d.saldo += d.mano.apuesta; ctx.emitir('dinero.mueve', { concepto: 'Casino', importe: d.mano.apuesta }); }
    if (d.poker && d.poker.paso !== 'fin') { d.saldo += d.poker.pones; ctx.emitir('dinero.mueve', { concepto: 'Casino', importe: d.poker.pones }); }
    delete d.poker;
    d.mano = null; d.tirada = null; d.jugadas = 0;
  },

  escucha: {
    'casino.repartir'(ctx, { apuesta }) {
      const { mundo } = ctx, motivo = fichas(mundo).includes(apuesta) ? motivoNoRepartir(mundo, apuesta) : 'Elige una de las fichas';
      if (motivo) throw new Error(motivo);
      hacer(ctx, JUGADA);
      apostar(ctx, apuesta);
      const c: number[] = [];
      for (let i = 0; i < 4; i++) c.push(robar(ctx, c));
      mundo.datos.casino.mano = { apuesta, tuyas: [c[0]!, c[2]!], banca: [c[1]!, c[3]!] };
      if (natural(mundo.datos.casino.mano.tuyas) || natural(mundo.datos.casino.mano.banca)) resolver(ctx);
    },

    'casino.jugar'(ctx, { que }) {
      const { mundo } = ctx, motivo = motivoNoMano(mundo, que), m = mundo.datos.casino.mano;
      if (motivo || !m) throw new Error(motivo ?? '');
      if (que === 'plantarse') return resolver(ctx);
      if (que === 'doblar') { ctx.emitir('dinero.mueve', { concepto: 'Casino', importe: -m.apuesta }); mundo.datos.casino.saldo -= m.apuesta; m.apuesta *= 2; }
      m.tuyas.push(robar(ctx, [...m.tuyas, ...m.banca]));
      if (que === 'doblar' || sumar(m.tuyas).total >= 21) resolver(ctx);
    },

    'casino.poker'(ctx, { apuesta }) {
      const { mundo } = ctx, motivo = fichas(mundo).includes(apuesta) ? motivoNoPoker(mundo, apuesta) : 'Elige una de las fichas';
      if (motivo) throw new Error(motivo);
      hacer(ctx, JUGADA);
      apostar(ctx, apuesta);
      const c: number[] = [];
      for (let i = 0; i < 10; i++) c.push(robar(ctx, c));
      mundo.datos.casino.poker = { apuesta, pones: apuesta, tuyas: c.slice(0, 5), rival: c.slice(5), cambia: 0, paso: 'cambio' };
    },
    'casino.pokerCambia'(ctx, { cartas }) {
      const m = ctx.mundo.datos.casino.poker;
      if (!m || m.paso !== 'cambio' || new Set(cartas).size !== cartas.length || cartas.some((c) => !m.tuyas.includes(c))) throw new Error('Ahora no se cambian cartas');
      const fuera = [...m.tuyas, ...m.rival], otra = () => { const c = robar(ctx, fuera); fuera.push(c); return c; }, suyas = descartes(m.rival);
      m.tuyas = m.tuyas.map((c) => (cartas.includes(c) ? otra() : c));
      m.rival = m.rival.map((c) => (suyas.includes(c) ? otra() : c));
      m.cambia = suyas.length;
      m.paso = 'apuesta';
    },
    'casino.pokerApuesta'(ctx, { que }) {
      const { mundo, azar } = ctx, m = mundo.datos.casino.poker;
      if (!m || m.paso !== 'apuesta') throw new Error('Ahora no se apuesta');
      if (que === 'retirarte') return acabarPoker(ctx, m, 'teRetiras');
      const suya = leerMano(m.rival);
      if (que === 'subir') {
        if (m.apuesta > mundo.datos.dinero.efectivo) throw new Error('No tienes tanto dinero');
        // Con poca mano se lo piensa: a veces tu farol cuela.
        if (azar.ocurre([0.62, 0.24, 0.07][suya.tipo] ?? 0)) return acabarPoker(ctx, m, 'seRetira');
        ctx.emitir('dinero.mueve', { concepto: 'Casino', importe: -m.apuesta });
        mundo.datos.casino.saldo -= m.apuesta;
        m.pones += m.apuesta;
      }
      const n = comparar(leerMano(m.tuyas), suya);
      acabarPoker(ctx, m, n > 0 ? 'ganas' : n < 0 ? 'pierdes' : 'empate');
    },

    'casino.ruleta'(ctx, { apuesta, a, numero }) {
      const { mundo, azar } = ctx, d = mundo.datos.casino, r = RULETA[a], motivo = !fichas(mundo).includes(apuesta) || !r || (a === 'pleno' && !(Number.isInteger(numero) && numero >= 0 && numero <= 36)) ? 'Elige una apuesta' : motivoNoCasino(mundo, apuesta);
      if (motivo) throw new Error(motivo);
      hacer(ctx, JUGADA);
      apostar(ctx, apuesta);
      const sale = azar.entero(0, 36), cobras = r.gana(sale, numero) ? apuesta * (r.paga + 1) : 0;
      d.tirada = { numero: sale, apuesta, a, cobras, ultimos: [sale, ...(d.tirada?.ultimos ?? [])].slice(0, 8) };
      cobrar(ctx, cobras, apuesta, 'a la ruleta');
    },
  },
};
