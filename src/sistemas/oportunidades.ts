import { enPrision } from './ausencia';
import { activoPorId, COMISION } from '../datos/inversiones';
import { ciudadPorId } from '../datos/paises';
import { edadDe, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { caracterDe } from './caracter';
import { participacionesGrandes, venderInversion } from './inversiones';
import { redondo, renta } from './lugar';
import { nombreActivo, vacasFlacas } from './mercado';
import { limitar } from './salud';
import { enMoneda } from './textos';
import { alVenderCasa, costeReforma, describirCasa, entregarCasa, type Vivienda } from './viviendas';

type Tipo = 'casa' | 'acciones' | 'inversion' | 'reparacion' | 'herencia';
interface Oportunidad { tipo: Tipo; id?: string | number; importe: number; dice: string; prob?: number }
declare module '../motor/tipos' {
  interface DatosSistemas {
    /** Asuntos de dinero que surgen de lo que tienes. */
    oportunidades: { actual: Oportunidad | null; /** Dinero puesto en un proyecto que aún no se sabe cómo acabará. */ enCurso: { dice: string; importe: number; hasta: number; prob: number }[]; ultimo: number };
  }
}

const RITMO = 0.16;
const PROYECTOS: [string, number][] = [['unos apartamentos en la costa', 0.62], ['una cerveza artesana', 0.48], ['unos patinetes de alquiler', 0.4], ['un invento para no perder las llaves', 0.34], ['una bodega pequeña', 0.55], ['una serie de televisión', 0.3], ['un huerto solar', 0.66], ['una cadena de lavanderías', 0.6]];
const anotar = (ctx: Contexto, texto: string, importante = false) => ctx.emitir('diario.anotar', { texto, importante, tipo: 'dinero' });
const casaDe = (mundo: Mundo, id: unknown): Vivienda | undefined => mundo.datos.viviendas.tuyas.find((v) => v.id === id);
const nombrar = (v: Vivienda) => `${describirCasa(v).toLowerCase()} en ${ciudadPorId(v.ciudadId).nombre}`;

function posibles({ mundo, azar }: Contexto): (Oportunidad & { peso: number })[] {
  const { viviendas, dinero } = mundo.datos, lista: (Oportunidad & { peso: number })[] = [];
  for (const v of viviendas.tuyas) {
    if (!v.con && v.uso !== 'hogar') lista.push({ tipo: 'casa', id: v.id, importe: 1.1 + azar.decimal() * 0.14, dice: nombrar(v), peso: vacasFlacas(mundo) ? 0.6 : 2 });
    if (v.estado < 60 && dinero.efectivo > 0) lista.push({ tipo: 'reparacion', id: v.id, importe: redondo(costeReforma(mundo, v, 'repaso') * (0.7 + azar.decimal() * 0.6)), dice: nombrar(v), peso: 2 });
  }
  for (const id of participacionesGrandes(mundo)) lista.push({ tipo: 'acciones', id, importe: 1.18, dice: nombreActivo(mundo, id), peso: 4 });
  if (dinero.efectivo > renta(mundo, 12_000)) { const [dice, prob] = azar.elegir(PROYECTOS); lista.push({ tipo: 'inversion', importe: redondo(dinero.efectivo * (0.1 + azar.decimal() * 0.2)), dice, prob, peso: 2.5 }); }
  lista.push({ tipo: 'herencia', importe: redondo(renta(mundo, azar.entero(10, 160) * 100)), dice: azar.elegir(['un primo de tu abuelo', 'una tía abuela a la que viste una vez', 'un pariente del que nadie hablaba']), peso: 0.12 });
  return lista;
}

function plantear(ctx: Contexto, x: Oportunidad) {
  const { mundo } = ctx, d = mundo.datos.oportunidades, dinero = (n: number) => enMoneda(mundo, n);
  if (x.tipo === 'herencia') {
    ctx.emitir('dinero.mueve', { concepto: 'Herencias', importe: x.importe });
    return anotar(ctx, `Ha llamado un notario: ${x.dice} te ha dejado ${dinero(x.importe)}. Has tenido que preguntar en casa quién era.`, true);
  }
  d.actual = x;
  const v = casaDe(mundo, x.id);
  const [texto, opciones]: [string, [string, string][]] = x.tipo === 'casa' ? [`Una pareja se ha enamorado de tu casa (${x.dice}) y ofrece ${dinero(alVenderCasa(mundo, v!, x.importe).precio)}, más de lo que vale.`, [['si', 'Vendérsela'], ['no', 'No vender']]]
    : x.tipo === 'acciones' ? [`Un grupo grande quiere tu paquete de acciones de ${x.dice} y paga un 18 % más de lo que marca la bolsa.`, [['si', 'Vendérselo'], ['no', 'Quedártelo']]]
      : x.tipo === 'reparacion' ? [`Se ha roto algo serio en una de tus casas (${x.dice}). Arreglarlo bien cuesta ${dinero(x.importe)}.`, [['bien', `Arreglarlo bien: ${dinero(x.importe)}`], ['parche', `Un apaño: ${dinero(x.importe * 0.2)}`]]]
        : [`Te proponen poner ${dinero(x.importe)} en ${x.dice}. Prometen el doble en unos años. ${x.prob! > 0.55 ? 'Los números parecen serios.' : x.prob! > 0.42 ? 'Los números tienen buena letra y alguna laguna.' : 'Cuando preguntas por los números, cambian de tema.'}`, [['si', 'Entrar'], ['no', 'Dejarlo pasar']]];
  ctx.emitir('decision.plantear', { origen: 'oportunidades', sucesoId: x.tipo, texto, opciones: opciones.map(([id, t]) => ({ id, texto: t })) });
}

export const oportunidades: Sistema = {
  id: 'oportunidades',
  propio: true,

  iniciar: ({ mundo }) => void (mundo.datos.oportunidades = { actual: null, enCurso: [], ultimo: 0 }),

  anual(ctx) {
    const { mundo, azar } = ctx, d = mundo.datos.oportunidades, yo = protagonista(mundo);
    if (yo.fallecimiento) return;
    for (const x of d.enCurso.filter((y) => y.hasta <= mundo.anio)) {
      const bien = azar.ocurre(limitar(x.prob + (caracterDe(mundo, yo.id).habilidades.negocios ?? 0) / 900 - (vacasFlacas(mundo) ? 0.12 : 0), 0.05, 0.9)), vuelve = Math.round(x.importe * (bien ? 1.4 + azar.decimal() * 0.9 : azar.decimal() * 0.35));
      ctx.emitir('dinero.mueve', { concepto: 'Inversiones en proyectos', importe: vuelve });
      ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: bien ? 5 : -5 });
      anotar(ctx, bien ? `Ha salido bien lo de ${x.dice}: pusiste ${enMoneda(mundo, x.importe)} y te han vuelto ${enMoneda(mundo, vuelve)}.` : `Lo de ${x.dice} no ha funcionado. De los ${enMoneda(mundo, x.importe)} que pusiste has recuperado ${enMoneda(mundo, vuelve)}.`, true);
    }
    d.enCurso = d.enCurso.filter((x) => x.hasta > mundo.anio);
    if (edadDe(mundo, yo) < 21 || enPrision(mundo) || mundo.datos.sucesos.pendiente || mundo.anio - d.ultimo < 2 || !azar.ocurre(RITMO)) return;
    d.ultimo = mundo.anio;
    const { peso: _, ...x } = azar.elegirPorPeso(posibles(ctx));
    plantear(ctx, x);
  },

  escucha: {
    'decision.respondida'(ctx, { origen, opcionId }) {
      const { mundo } = ctx, d = mundo.datos.oportunidades, x = d.actual;
      if (origen !== 'oportunidades' || !x) return;
      d.actual = null;
      const v = casaDe(mundo, x.id);
      if (x.tipo === 'casa') {
        if (opcionId === 'no' || !v) return anotar(ctx, 'Has dicho que no a la oferta por tu casa. Se han quedado un rato mirándola desde la acera.');
        const { precio, tuyo } = entregarCasa(mundo, v, x.importe);
        ctx.emitir('dinero.mueve', { concepto: 'Venta de una casa', importe: tuyo });
        return anotar(ctx, `Has vendido una casa (${x.dice}) por ${enMoneda(mundo, precio)}, más de lo que valía.`, true);
      }
      if (x.tipo === 'reparacion') {
        const paga = Math.round(opcionId === 'bien' ? x.importe : x.importe * 0.2);
        ctx.emitir('dinero.mueve', { concepto: 'Reparaciones', importe: -paga });
        if (v) v.estado = limitar(v.estado + (opcionId === 'bien' ? 12 : -8), 20, 100);
        return anotar(ctx, opcionId === 'bien' ? `Has arreglado la avería de tu casa por ${enMoneda(mundo, paga)}. No se nota, que es de lo que se trataba.` : 'Le has puesto un parche a la avería. Aguanta si nadie respira cerca.');
      }
      if (x.tipo === 'acciones') {
        const id = String(x.id);
        if (opcionId === 'no' || !mundo.datos.inversiones.cartera[id]) return anotar(ctx, `Te has quedado con tus acciones de ${x.dice}.`);
        const { neto } = venderInversion(mundo, id, 1), cobra = Math.round((neto / (1 - COMISION[activoPorId(id).tipo])) * x.importe);
        mundo.datos.inversiones.realizado += cobra - neto;
        ctx.emitir('dinero.mueve', { concepto: 'Venta de inversiones', importe: cobra });
        return anotar(ctx, `Has vendido tu paquete de ${x.dice} por ${enMoneda(mundo, cobra)}.`, true);
      }
      if (opcionId === 'no') return anotar(ctx, `Has dejado pasar lo de ${x.dice}.`);
      if (mundo.datos.dinero.efectivo < x.importe) return anotar(ctx, `Al final no tenías dinero para entrar en lo de ${x.dice}.`);
      ctx.emitir('dinero.mueve', { concepto: 'Inversiones en proyectos', importe: -x.importe });
      d.enCurso.push({ dice: x.dice, importe: x.importe, hasta: mundo.anio + ctx.azar.entero(2, 5), prob: x.prob ?? 0.5 });
      anotar(ctx, `Has puesto ${enMoneda(mundo, x.importe)} en ${x.dice}. Ahora toca esperar.`);
    },
  },
};
