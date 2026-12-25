/** Comprar una casa estando casado es cosa de dos: se pregunta, o se compra sin preguntar y se asume lo que venga. */
import { ZONAS } from '../datos/viviendas';
import { persona } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { tieneRasgo } from './caracter';
import { renta } from './lugar';
import { hijosDe } from './parentesco';
import { miPareja } from './romance';
import { limitar } from './salud';
import { tocar } from './trato';
import { vinculoCon } from './vinculos';
import { alVenderCasa, cargas, entregarCasa, motivoNoComprar, presupuesto, type Compra } from './viviendas';

declare module '../motor/tipos' {
  interface DatosSistemas { /** La casa que tu pareja no quiere, mientras decides, o la que has comprado sin decirle nada. */ consulta?: { compra?: Compra; casa?: number } }
  interface Eventos { 'vivienda.consultar': Compra }
}

/** Con quién hay que hablarlo: solo si estáis casados y seguís juntos. */
export function conQuienConsultar(mundo: Mundo): string | null {
  const mia = miPareja(mundo);
  return mia && mia.p.tipo === 'matrimonio' && !mundo.datos.romance.separados && !persona(mundo, mia.id).fallecimiento ? mia.id : null;
}
export interface Opinion { /** De 0 a 100: cuanto más, mejor le parece. */ gusta: number; pegas: string[]; aFavor: string[] }
/** Lo que pensaría tu pareja de esa compra, y por qué. */
export function opinionCompra(mundo: Mundo, id: string, compra: Omit<Compra, 'consulta'>): Opinion {
  const oferta = mundo.datos.viviendas.ofertas.find((o) => o.id === compra.ofertaId)!, p = presupuesto(mundo, oferta.precio, compra.entrada, compra.plazo, compra.aMedias), pegas: string[] = [], aFavor: string[] = [];
  const queda = mundo.datos.dinero.efectivo - p.alFirmar, { cuotas, ingresos } = cargas(mundo), v = vinculoCon(mundo, id), somos = 2 + hijosDe(mundo, mundo.protagonistaId).filter((h) => !h.fallecimiento && mundo.anio - h.nacimiento.anio < 18).length;
  let gusta = 58;
  const pega = (n: number, texto: string) => { gusta -= n; pegas.push(texto); }, gana = (n: number, texto: string) => { gusta += n; aFavor.push(texto); };
  if (queda < renta(mundo, 2500)) pega(38, 'os deja casi sin dinero'); else if (queda < renta(mundo, 7000)) pega(18, 'os deja con muy pocos ahorros'); else if (queda > renta(mundo, 40_000)) gana(10, 'os lo podéis permitir de sobra');
  if (p.cuota && cuotas + p.cuota > ingresos * 0.3) pega(14, 'la hipoteca se come buena parte de lo que ganáis');
  if (oferta.estado < 35) pega(28, 'la casa se cae a trozos'); else if (oferta.estado < 55) pega(13, 'la casa necesita una reforma'); else if (oferta.estado >= 80) gana(10, 'está para entrar a vivir');
  if (compra.uso === 'hogar') {
    if (oferta.metros < somos * 17) pega(16, 'no cabéis todos'); else if (oferta.metros > somos * 35) gana(6, 'hay sitio para todos');
    if (mundo.datos.dinero.vivienda !== 'propia') gana(12, 'dejaríais de pagar alquiler');
    if (ZONAS[oferta.zona].factor >= 1.2) gana(5, 'está en una zona estupenda');
  } else if (mundo.datos.dinero.vivienda !== 'propia') pega(12, 'ni siquiera tenéis casa propia para vivir');
  if (mundo.datos.dinero.prestamos.length) pega(8, 'todavía debéis otro préstamo');
  gusta += ((v?.cercania ?? 60) - 60) / 4 - (v?.trato.roce ?? 0) / 5 + ((v?.trato.confianza ?? 50) - 50) / 8;
  gusta += tieneRasgo(mundo, id, 'prudente') ? -7 : tieneRasgo(mundo, id, 'impulsivo') ? 8 : 0;
  return { gusta: Math.round(limitar(gusta)), pegas, aFavor };
}
const unir = (l: string[]) => l.join(', ').replace(/, ([^,]*)$/, ' y $1');
const nota = (ctx: Contexto, texto: string, felicidad: number, id: string, importante = false) => {
  ctx.emitir('diario.anotar', { texto, tipo: 'amor', personas: [id], importante });
  if (felicidad) ctx.emitir('persona.efecto', { personaId: ctx.mundo.protagonistaId, felicidad });
};

export const consulta: Sistema = {
  id: 'consulta',
  propio: true,
  iniciar: ({ mundo }) => void delete mundo.datos.consulta,

  escucha: {
    'vivienda.consultar'(ctx, compra) {
      const { mundo, azar } = ctx, id = conQuienConsultar(mundo), motivo = motivoNoComprar(mundo, compra);
      if (motivo) throw new Error(motivo);
      if (!id) return ctx.emitir('vivienda.comprar', compra);
      const o = opinionCompra(mundo, id, compra), { nombre } = persona(mundo, id);
      // Preguntar siempre sienta bien, diga lo que diga.
      ctx.emitir('vinculo.cambia', { personaId: id, cercania: 2 });
      if (azar.ocurre(limitar((o.gusta - 22) / 50, 0.03, 0.97))) {
        nota(ctx, `Le has enseñado la casa a {persona} antes de decidir. Le gusta${o.aFavor.length ? `: ${unir(o.aFavor.slice(0, 2))}` : ''}. Vais a por ella.`, 3, id);
        const v = vinculoCon(mundo, id);
        if (v) tocar(v.trato, { confianza: 5, respeto: 4 });
        return ctx.emitir('vivienda.comprar', compra);
      }
      mundo.datos.consulta = { compra };
      ctx.emitir('decision.plantear', {
        origen: 'consulta', sucesoId: 'no', personaId: id, espera: true, texto: `${nombre} no quiere comprar esa casa${o.pegas.length ? `. Dice que ${unir(o.pegas.slice(0, 3))}` : ': no se ve viviendo ahí'}. ¿Qué haces?`,
        opciones: [{ id: 'dejarlo', texto: 'Hacerle caso y seguir buscando' }, { id: 'convencer', texto: 'Intentar convencerle'.replace('le', persona(mundo, id).sexo === 'mujer' ? 'la' : 'le'), detalle: 'Puede que cambie de idea' }, { id: 'comprar', texto: 'Comprarla igualmente', detalle: 'Sabiendo que no quiere' }],
      });
    },

    'vivienda.comprar'(ctx, compra) {
      if (!compra.consulta) return;
      const { mundo, azar } = ctx, id = conQuienConsultar(mundo);
      if (!id) return;
      const casa = mundo.datos.viviendas.tuyas.at(-1)!, { gusta, pegas } = compra.consulta, aPesar = compra.consulta.como === 'aPesar', { nombre } = persona(mundo, id);
      // Cuanto peor es la compra, más fácil es que haya bronca. Si es buena, muchas veces ni se discute.
      const discute = azar.ocurre(limitar((aPesar ? 0.85 : 0.72) - (gusta - 25) / 75, 0.06, 0.97));
      if (!discute) {
        if (!aPesar) ctx.emitir('vinculo.cambia', { personaId: id, cercania: gusta >= 60 ? 3 : -2 });
        return nota(ctx, gusta >= 60 ? 'Has comprado la casa sin decírselo a {persona}. Al darle las llaves se ha quedado sin palabras, y esta vez para bien.' : '{persona} se ha enterado de la compra cuando ya estaba hecha. Ha suspirado, ha mirado los planos y ha dicho que la próxima vez avises.', gusta >= 60 ? 3 : -1, id);
      }
      const golpe = Math.round((aPesar ? 15 : 10) + (60 - Math.min(60, gusta)) / 4), v = vinculoCon(mundo, id);
      ctx.emitir('vinculo.cambia', { personaId: id, cercania: -golpe });
      ctx.emitir('persona.efecto', { personaId: id, felicidad: -8 });
      if (v) tocar(v.trato, { roce: golpe * 1.4, confianza: -golpe, respeto: -6 });
      mundo.datos.consulta = { casa: casa.id };
      ctx.emitir('decision.plantear', {
        origen: 'consulta', sucesoId: 'bronca', personaId: id, espera: true, texto: `${nombre} acaba de ver los papeles de la casa. «¿${aPesar ? 'Te dije que no y la has comprado' : 'Has comprado una casa y no me has dicho nada'}?»${pegas.length ? ` Y encima, dice, ${unir(pegas.slice(0, 3))}` : ''}.`,
        opciones: [{ id: 'perdon', texto: 'Pedirle perdón' }, { id: 'defender', texto: 'Defender la compra', detalle: 'Era una oportunidad' }, { id: 'vender', texto: 'Venderla otra vez', detalle: 'Se pierde dinero, pero se arregla' }, { id: 'mio', texto: 'Decirle que el dinero es tuyo' }],
      });
    },

    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) {
      if (origen !== 'consulta') return;
      const { mundo, azar } = ctx, d = mundo.datos.consulta, id = conQuienConsultar(mundo), v = id && vinculoCon(mundo, id);
      delete mundo.datos.consulta;
      if (!id || !v || !d) return;
      if (sucesoId === 'no' && d.compra) {
        const { compra } = d;
        if (opcionId === 'dejarlo') { ctx.emitir('vinculo.cambia', { personaId: id, cercania: 5 }); tocar(v.trato, { confianza: 5 }); return nota(ctx, 'Le has hecho caso a {persona}: seguiréis buscando. Ya habrá otra casa.', 0, id); }
        if (motivoNoComprar(mundo, compra)) return;
        const o = opinionCompra(mundo, id, compra);
        if (opcionId === 'convencer') {
          if (azar.ocurre(limitar(0.25 + (o.gusta - 30) / 80 + ((mundo.datos.caracter[mundo.protagonistaId]?.atributos.carisma ?? 50) - 50) / 160, 0.08, 0.8))) { nota(ctx, 'Has vuelto con {persona} a ver la casa, de día y con café. Ha dicho que bueno, que venga, que sí.', 3, id); return ctx.emitir('vivienda.comprar', compra); }
          ctx.emitir('vinculo.cambia', { personaId: id, cercania: -2 });
          return nota(ctx, 'Has intentado convencer a {persona} toda la semana. Sigue pensando que no, y la casa se ha quedado en el anuncio.', -2, id);
        }
        return ctx.emitir('vivienda.comprar', { ...compra, consulta: { como: 'aPesar', gusta: o.gusta, pegas: o.pegas } });
      }
      if (sucesoId !== 'bronca') return;
      if (opcionId === 'perdon') { ctx.emitir('vinculo.cambia', { personaId: id, cercania: 6 }); tocar(v.trato, { roce: -12 }); return nota(ctx, 'Le has pedido perdón a {persona}. Las decisiones grandes, a partir de ahora, a dos voces.', -2, id, true); }
      if (opcionId === 'defender') {
        const bien = azar.ocurre(limitar(0.4 + ((mundo.datos.caracter[mundo.protagonistaId]?.atributos.carisma ?? 50) - 50) / 120, 0.15, 0.75));
        ctx.emitir('vinculo.cambia', { personaId: id, cercania: bien ? 4 : -6 });
        return nota(ctx, bien ? 'Le has explicado a {persona} por qué la compraste. No lo comparte, pero lo entiende.' : 'Has defendido la compra delante de {persona} con números y todo. Los números no eran el problema.', bien ? -1 : -4, id, true);
      }
      if (opcionId === 'vender') {
        const casa = mundo.datos.viviendas.tuyas.find((x) => x.id === d.casa);
        if (!casa) return;
        if (alVenderCasa(mundo, casa, 0.96).tuyo < -mundo.datos.dinero.efectivo) return nota(ctx, 'Has intentado vender la casa, pero la venta no cubría la hipoteca. {persona} y tú tendréis que hacerle hueco.', -4, id, true);
        const { tuyo } = entregarCasa(mundo, casa, 0.96);
        ctx.emitir('dinero.mueve', { concepto: 'Venta de una casa', importe: tuyo });
        ctx.emitir('vinculo.cambia', { personaId: id, cercania: 9 });
        tocar(v.trato, { roce: -16 });
        return nota(ctx, 'Has vendido la casa a las pocas semanas de comprarla. Habéis perdido dinero, pero {persona} ha vuelto a hablarte en frases enteras.', -3, id, true);
      }
      ctx.emitir('vinculo.cambia', { personaId: id, cercania: -11 });
      tocar(v.trato, { roce: 18, respeto: -10 });
      if (v.cercania < 30 && azar.ocurre(0.3)) { ctx.emitir('pareja.rompe', { con: id }); return nota(ctx, 'Le has dicho a {persona} que el dinero es tuyo. «Pues la casa también», ha contestado, y se ha ido.', -12, id, true); }
      nota(ctx, 'Le has dicho a {persona} que el dinero es tuyo y haces con él lo que quieres. No ha contestado, y eso es peor.', -6, id, true);
    },
  },
};
