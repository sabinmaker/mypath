
import { protagonista } from '../motor/consultas';
import type { Contexto, Mundo } from '../motor/tipos';
import {
  aTuCargo, ampliarCapital, comprarASocio, costeAmpliar, costeDespido, crearInversor, crecer, encoger, mandas, negocioEn, nombrarDirector, ofertaEmpresa, parteEmpresa, plantillaIdeal, precioParte, rentaEn, terminar, traspasarParte, type CuentasEmpresa, type Empresa,
} from './empresas';
import { paisDe, redondo } from './lugar';
import { vacasFlacas } from './mercado';
import { limitar } from './salud';
import { enMoneda } from './textos';

/** Lo que hace por su cuenta quien dirige una empresa en la que delegas, o en la que no mandas. */
export function autogestion(ctx: Contexto, e: Empresa, c: CuentasEmpresa) {
  const { mundo, azar } = ctx, d = e.director!, f = negocioEn(mundo, e.tipo, e.ciudadId);
  // Cuanto peor gestiona, más se equivoca al calcular la plantilla.
  const ideal = Math.max(0, Math.round(plantillaIdeal(mundo, e) * (1 + azar.normal((100 - d.gestion) / 900))));
  if (ideal < e.empleados) e.caja -= (e.empleados - ideal) * costeDespido(mundo, e);
  e.empleados = ideal;
  const dos = e.historial.slice(-2), gana = dos.length === 2 && dos.every((h) => h.beneficio > f.inversion * 0.1 * e.locales);
  if (gana && !vacasFlacas(mundo) && e.caja > costeAmpliar(mundo, e) * 1.15 && azar.ocurre(0.2 + d.gestion / 250)) return crecer(ctx, e, azar.ocurre(0.3) ? azar.elegir(paisDe(mundo).ciudades).id : e.ciudadId, true);
  if (e.locales > 1 && dos.length === 2 && dos.every((h) => h.beneficio < 0)) return encoger(ctx, e, true);
  // Sin estar encima, también pasan cosas que nadie cuenta.
  if (azar.ocurre((100 - d.fiabilidad) / 900)) {
    const roba = Math.round(Math.max(0, c.ventas) * 0.06);
    e.caja -= roba;
    e.fama = limitar(e.fama - 6);
    ctx.emitir('diario.anotar', { texto: `En ${e.nombre} faltan ${enMoneda(mundo, roba)} y ${d.nombre} no sabe explicarlo.`, importante: true, tipo: 'dinero' });
  } else if (azar.ocurre((100 - d.gestion) / 700)) {
    e.tiron = Math.round(limitar(e.tiron * 0.88, 0.25, 3) * 1000) / 1000;
    ctx.emitir('diario.anotar', { texto: `Una mala decisión de ${d.nombre} le ha costado clientes a ${e.nombre}.`, tipo: 'dinero' });
  } else if (azar.ocurre(0.04 + d.gestion / 1200)) firmarContrato(ctx, e);
}

function firmarContrato(ctx: Contexto, e: Empresa) {
  const { mundo, azar } = ctx, anios = azar.entero(2, 4);
  e.contrato = { hasta: mundo.anio + anios, extra: Math.round((0.12 + azar.decimal() * 0.25) * Math.sqrt(e.locales) * 100) / 100 };
  ctx.emitir('diario.anotar', { texto: `${e.nombre} ha firmado un contrato grande para ${anios} años.`, tipo: 'dinero' });
}

interface Asunto {
  id: string;
  peso: number;
  vale: (mundo: Mundo, e: Empresa) => boolean;
  plantea: (ctx: Contexto, e: Empresa) => { texto: string; opciones: [string, string][] };
  resuelve: (ctx: Contexto, e: Empresa, opcion: string) => void;
}
const anotar = (ctx: Contexto, texto: string, importante = false) => ctx.emitir('diario.anotar', { texto, importante, tipo: 'dinero' });
const socioInquieto = (e: Empresa) => [...e.socios].sort((a, b) => b.parte - a.parte)[0]!;
const ultimo = (e: Empresa) => e.historial.at(-1)?.beneficio ?? 0;
/** El precio se vuelve a calcular al responder: en el mismo año no cambia. */
const oferta = (mundo: Mundo, e: Empresa) => redondo(ofertaEmpresa(mundo, e) * 1.25);
const aumento = (e: Empresa) => redondo(e.director!.sueldo * 0.18);

const ASUNTOS: Asunto[] = [
  {
    id: 'sueldoDirector', peso: 3, vale: (_m, e) => mandas(e) && !!e.director && ultimo(e) > 0,
    plantea: ({ mundo }, e) => ({ texto: `${e.director!.nombre}, al frente de ${e.nombre}, pide ${enMoneda(mundo, aumento(e))} más al año.`, opciones: [['si', 'Concedérselo'], ['no', 'Decirle que ahora no']] }),
    resuelve(ctx, e, opcion) {
      const d = e.director!;
      if (opcion === 'si') { d.sueldo += aumento(e); d.fiabilidad = Math.min(98, d.fiabilidad + 6); return anotar(ctx, `${d.nombre} tiene su aumento y trabaja con más ganas.`); }
      if (!ctx.azar.ocurre(0.35)) { d.fiabilidad = Math.max(5, d.fiabilidad - 8); return anotar(ctx, `${d.nombre} se queda sin aumento y con mala cara.`); }
      irse(ctx, e, `${d.nombre} no ha aceptado el no y se ha ido de ${e.nombre}.`);
    },
  },
  {
    id: 'fichaje', peso: 2, vale: (_m, e) => mandas(e) && !!e.director && e.director.gestion >= 58,
    plantea: ({ mundo }, e) => ({ texto: `Otra empresa quiere llevarse a ${e.director!.nombre}, que dirige ${e.nombre}.`, opciones: [['igualar', `Igualar la oferta: ${enMoneda(mundo, aumento(e) * 2)} más al año`], ['dejar', 'Desearle suerte']] }),
    resuelve(ctx, e, opcion) {
      if (opcion === 'igualar') { e.director!.sueldo += aumento(e) * 2; return anotar(ctx, `${e.director!.nombre} se queda en ${e.nombre}.`); }
      irse(ctx, e, `${e.director!.nombre} se ha ido de ${e.nombre} a otra empresa.`);
    },
  },
  {
    id: 'expansion', peso: 3, vale: (mundo, e) => mandas(e) && !!e.director && e.historial.length >= 2 && ultimo(e) > 0 && e.caja > costeAmpliar(mundo, e) * 0.5,
    plantea: ({ mundo }, e) => ({ texto: `${e.director!.nombre} propone abrir otro local de ${e.nombre}. Costaría ${enMoneda(mundo, costeAmpliar(mundo, e))} de la caja de la empresa${e.caja < costeAmpliar(mundo, e) ? ', y habría que pedir prestado lo que falta' : ''}.`, opciones: [['si', 'Adelante'], ['no', 'Mejor no arriesgar']] }),
    resuelve(ctx, e, opcion) {
      if (opcion === 'no') return anotar(ctx, `${e.nombre} se queda como está.`);
      const falta = costeAmpliar(ctx.mundo, e) - e.caja;
      if (falta > 0) { const pendiente = (e.deuda?.pendiente ?? 0) + Math.round(falta); e.deuda = { pendiente, interes: 0.07, cuota: Math.round(pendiente * 0.19) }; e.caja += Math.round(falta); }
      crecer(ctx, e);
    },
  },
  {
    id: 'contrato', peso: 3, vale: (_m, e) => mandas(e) && !e.contrato,
    plantea: (_c, e) => ({ texto: `Un cliente importante quiere trabajar con ${e.nombre} durante años, pero exige que dejéis de lado a otros.`, opciones: [['si', 'Firmar'], ['no', 'No depender de uno solo']] }),
    resuelve(ctx, e, opcion) {
      if (opcion === 'no') { e.fama = limitar(e.fama + 3); return anotar(ctx, `${e.nombre} sigue con los clientes de siempre, que lo agradecen.`); }
      e.tiron = Math.round(e.tiron * 960) / 1000;
      firmarContrato(ctx, e);
    },
  },
  {
    id: 'comprador', peso: 2, vale: (mundo, e) => mandas(e) && e.historial.length >= 3 && ultimo(e) > 0 && ofertaEmpresa(mundo, e) > e.puesto * 0.5,
    plantea: ({ mundo }, e) => ({ texto: `Quieren comprar ${e.nombre} entera por ${enMoneda(mundo, oferta(mundo, e))}.${e.socios.length ? ` A ti te tocarían ${enMoneda(mundo, oferta(mundo, e) * parteEmpresa(e))}.` : ''} Es más de lo que vale.`, opciones: [['vender', 'Vender'], ['no', 'No está en venta']] }),
    resuelve(ctx, e, opcion) { if (opcion === 'vender') terminar(ctx, e, 'venta', oferta(ctx.mundo, e)); else anotar(ctx, `Has dicho que ${e.nombre} no está en venta. Has dormido regular.`); },
  },
  {
    id: 'inversor', peso: 2, vale: (mundo, e) => mandas(e) && parteEmpresa(e) > 0.65 && e.historial.length >= 1 && ofertaEmpresa(mundo, e) > rentaEn(mundo, e.ciudadId, 20_000),
    plantea: ({ mundo }, e) => ({ texto: `Un inversor quiere entrar en ${e.nombre}: pondría ${enMoneda(mundo, precioParte(mundo, e, 0.25, 1.1))} en la empresa a cambio de una quinta parte.`, opciones: [['si', 'Dejarle entrar'], ['no', 'Seguir sin él']] }),
    resuelve(ctx, e, opcion) {
      if (opcion === 'no') return anotar(ctx, `${e.nombre} no quiere más dueños.`);
      const quien = crearInversor(ctx.mundo, ctx.azar, e.ciudadId), pone = precioParte(ctx.mundo, e, 0.25, 1.1);
      ampliarCapital(e, pone, 0.2, quien);
      e.fama = limitar(e.fama + 3);
      anotar(ctx, `${quien.nombre} entra en ${e.nombre} con ${enMoneda(ctx.mundo, pone)} y una agenda llena de contactos.`, true);
    },
  },
  {
    id: 'socioVende', peso: 3, vale: (_m, e) => e.socios.length > 0 && e.historial.length >= 2,
    plantea: ({ mundo }, e) => { const s = socioInquieto(e), precio = precioParte(mundo, e, s.parte, 1); return { texto: `${s.nombre} quiere dejar ${e.nombre} y vender su ${Math.round(s.parte * 100)} %.`, opciones: [...(mundo.datos.dinero.efectivo >= precio ? [['comprar', `Comprárselo por ${enMoneda(mundo, precio)}`] as [string, string]] : []), ['otro', 'Que lo venda a quien quiera']] }; },
    resuelve(ctx, e, opcion) {
      const { mundo } = ctx, s = socioInquieto(e), precio = precioParte(mundo, e, s.parte, 1);
      if (opcion === 'comprar') return comprarASocio(ctx, e, s, precio);
      const nuevo = crearInversor(mundo, ctx.azar, e.ciudadId), r = s.id && mundo.datos.riqueza[s.id];
      if (r) r.ahorros += precio;
      traspasarParte(e, s.parte, s, nuevo);
      anotar(ctx, `${s.nombre} ha vendido su parte de ${e.nombre} a ${nuevo.nombre}.`);
    },
  },
  {
    id: 'socioQuiere', peso: 2, vale: (mundo, e) => e.socios.length > 0 && parteEmpresa(e) < 0.95 && precioParte(mundo, e, parteEmpresa(e)) > 1000,
    plantea: ({ mundo }, e) => ({ texto: `${socioInquieto(e).nombre} te ofrece ${enMoneda(mundo, precioParte(mundo, e, parteEmpresa(e), 1.1))} por tu parte de ${e.nombre}.`, opciones: [['vender', 'Vendérsela'], ['no', 'Quedarte']] }),
    resuelve(ctx, e, opcion) {
      if (opcion === 'no') return anotar(ctx, `Sigues en ${e.nombre}. Las reuniones son más cortas desde entonces.`);
      const { mundo } = ctx, s = socioInquieto(e), cobra = precioParte(mundo, e, parteEmpresa(e), 1.1), d = mundo.datos.empresas, r = s.id && mundo.datos.riqueza[s.id];
      if (r) r.ahorros = Math.max(0, r.ahorros - cobra);
      d.tuyas = d.tuyas.filter((x) => x !== e);
      d.pasadas.push({ nombre: e.nombre, tipo: e.tipo, desde: e.desde, hasta: mundo.anio, fin: 'venta' });
      ctx.emitir('dinero.mueve', { concepto: 'Venta de participaciones', importe: cobra });
      anotar(ctx, `Has vendido a ${s.nombre} tu parte de ${e.nombre} por ${enMoneda(mundo, cobra)}.`, true);
    },
  },
  {
    id: 'socioFalla', peso: 2, vale: (_m, e) => e.socios.length > 0 && mandas(e),
    plantea: (_c, e) => ({ texto: `${socioInquieto(e).nombre} no cumple con lo acordado en ${e.nombre}: ni aparece ni contesta.`, opciones: [['hablar', 'Hablarlo con calma'], ['juicio', 'Reclamárselo ante un juez'], ['nada', 'Dejarlo pasar']] }),
    resuelve(ctx, e, opcion) {
      const { azar } = ctx, s = socioInquieto(e), roce = (n: number) => { if (s.id) ctx.emitir('vinculo.cambia', { personaId: s.id, cercania: n }); };
      if (opcion === 'juicio') {
        roce(-25);
        const gana = azar.ocurre(0.6);
        e.caja -= rentaEn(ctx.mundo, e.ciudadId, 3000);
        if (!gana) return anotar(ctx, `El juez no te ha dado la razón frente a ${s.nombre}. ${e.nombre} paga los abogados.`);
        traspasarParte(e, s.parte * 0.4, s, null);
        return anotar(ctx, `El juez te ha dado la razón: parte de lo que ${s.nombre} tenía en ${e.nombre} ahora es tuyo.`, true);
      }
      if (opcion === 'hablar' && azar.ocurre(0.55)) { roce(3); return anotar(ctx, `${s.nombre} pide perdón y vuelve a arrimar el hombro en ${e.nombre}.`); }
      roce(-6);
      e.fama = limitar(e.fama - 4);
      anotar(ctx, `Todo sigue igual en ${e.nombre}: ${s.nombre} cobra y tú trabajas.`);
    },
  },
];

/** Quien dirigía se va. Si no puedes o no quieres llevarla tú, llega otra persona. */
function irse(ctx: Contexto, e: Empresa, texto: string) {
  const { mundo } = ctx, sigue = e.delega || !mandas(e) || e.ciudadId !== protagonista(mundo).ciudadId || aTuCargo(mundo).length > 0;
  e.director = null;
  if (sigue) nombrarDirector(ctx, e);
  anotar(ctx, `${texto} ${sigue ? `La sustituye en el puesto ${e.director!.nombre}.` : 'De momento te toca llevarla a ti.'}`.replace('La sustituye en el puesto', 'Ocupa su puesto'));
}

/** Plantea como mucho un asunto al año. Devuelve si había alguno. */
export function asuntoDelAnio(ctx: Contexto): boolean {
  const { mundo, azar } = ctx;
  const posibles = mundo.datos.empresas.tuyas.flatMap((e) => ASUNTOS.filter((a) => a.vale(mundo, e)).map((a) => ({ a, e, peso: a.peso })));
  if (!posibles.length) return false;
  const { a, e } = azar.elegirPorPeso(posibles), { texto, opciones } = a.plantea(ctx, e);
  ctx.emitir('decision.plantear', { origen: 'empresas', sucesoId: `${a.id}:${e.id}`, texto, opciones: opciones.map(([id, t]) => ({ id, texto: t })) });
  return true;
}
/** Devuelve si la decisión era de las suyas. */
export function responderAsunto(ctx: Contexto, e: Empresa, id: string, opcion: string): boolean {
  const a = ASUNTOS.find((x) => x.id === id);
  if (!a) return false;
  // Entre la pregunta y la respuesta pueden haber cambiado los dueños o quien dirige.
  if (a.vale(ctx.mundo, e)) a.resuelve(ctx, e, opcion);
  return true;
}

