import { antecedentesDe, enFilas, enPrision } from './ausencia';
import {
  costeHijo, CREDITO_INICIAL, GASTOS, IMPORTES_PRESTAMO, INGRESO_MINIMO, INTERES_DESCUBIERTO, NIVELES_VIDA, PLAZOS_PRESTAMO, PLAZOS_VEHICULO, RECARGO_IMPAGO, type NivelVida, type TipoVivienda,
} from '../datos/precios';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { costeCampus } from './campus';
import { porLey } from './legislacion';
import { estudia, netoDe, rentaFamiliar } from './ocupaciones';
import { porRasgos } from './caracter';
import { elOtro, hijosDe, parejaActual } from './parentesco';
import { devolver, malvender } from './embargo';
import { alquilerMetro, aqui, edadCuentas, paisDe, redondo, renta } from './lugar';
import { valorColeccion } from './coleccion';
import { lineasReales } from './corona';
import { lineasBienes, valorBienes } from './bienes';
import { autonomoSolido, lineasAutonomo } from './autonomo';
import { lineasEmpresas, valorEmpresas } from './empresas';
import { valorInversiones } from './inversiones';
import { limitar } from './salud';
import { enMoneda } from './textos';
import { ingresoPrevisto } from './trabajo';
import { alquilerCasa, cargas, costeCasa, desalojar, deudaHipotecas, habitar, hogar, lineasViviendas, pisoAlquilado, tuParte, valorViviendas } from './viviendas';

export interface Linea { concepto: string; importe: number }
export interface Prestamo {
  id: number;
  pendiente: number;
  cuota: number;
  /** Cuánto era al principio. */
  inicial: number;
  interes: number;
  /** A quién se lo debes, si no es al banco. Esas deudas no tienen intereses. */
  a?: string;
  /** El vehículo que se paga con él: si no pagas, se lo llevan. */
  vehiculo?: number;
  /** Años seguidos sin pagar. */
  retraso?: number;
}
export interface Movimiento extends Linea { anio: number }
/** Cierre de un año: `inicio` más todas las líneas da siempre `fin`. */
export interface Cuentas { anio: number; inicio: number; lineas: Linea[]; fin: number }

declare module '../motor/tipos' {
  interface DatosSistemas {
    /** Dinero y hogar del protagonista. */
    dinero: {
      efectivo: number;
      prestamos: Prestamo[];
      vivienda: TipoVivienda;
      nivel: NivelVida;
      /** Lo cobrado y pagado desde el último cierre. */
      movimientos: Linea[];
      cuentas: Cuentas | null;
      historial: { anio: number; saldo: number; entra: number; sale: number }[];
      /** Los movimientos importantes, uno a uno. */
      registro: Movimiento[];
      /** Lo que se fían de ti los bancos, de 0 a 100: sube al pagar y baja al fallar. */
      credito: number;
      /** Año en que un juez te perdonó las deudas. */
      insolvencia: number | null;
    };
  }
  interface Eventos {
    /** Entra (o sale, si es negativo) dinero de tu bolsillo. */
    'dinero.mueve': { concepto: string; importe: number };
    /** Ponerte en manos de un juez antes de que lo hagan otros. */
    'dinero.quiebra': Record<string, never>;
    'dinero.prestamo': { importe: number; plazo?: number; vehiculo?: number };
    'dinero.amortizar': { id: number; importe?: number };
    'dinero.historial': { puntos: number };
    'hogar.mudar': { vivienda: TipoVivienda };
    'hogar.nivel': { nivel: NivelVida };
  }
}

/** Pareja con la que compartes casa y gastos. */
export function conviviente(mundo: Mundo): string | null {
  const p = parejaActual(mundo, mundo.protagonistaId);
  // Quien se ha dado un tiempo no comparte casa ni gastos.
  // Y a distancia, tampoco.
  const otro = p && p.tipo !== 'noviazgo' && !mundo.datos.romance?.separados ? elOtro(p, mundo.protagonistaId) : null;
  return otro && mundo.personas[otro]!.ciudadId === protagonista(mundo).ciudadId ? otro : null;
}
export const padresVivos = (mundo: Mundo) => protagonista(mundo).progenitores.filter((id) => !mundo.personas[id]!.fallecimiento);

function hijosDependientes(mundo: Mundo) {
  return hijosDe(mundo, mundo.protagonistaId).filter((h) => {
    const edad = edadDe(mundo, h);
    return !h.fallecimiento && (edad < 18 || (edad < 26 && estudia(mundo, h.id)));
  });
}

/** Alquiler anual que pagarías en cada tipo de vivienda. */
export function costeVivienda(mundo: Mundo, tipo: TipoVivienda, nivel = mundo.datos.dinero.nivel): number {
  if (tipo === 'familia' || tipo === 'propia' || tipo === 'pareja') return 0;
  const piso = tipo === 'alquiler' ? pisoAlquilado(mundo) : null;
  if (piso) return alquilerCasa(mundo, piso);
  const metro = alquilerMetro(protagonista(mundo).ciudadId, mundo.anio) * (1 + porLey(mundo, paisDe(mundo).id, 'alquiler'));
  if (tipo === 'compartido') return Math.round((metro * 21 + aqui(mundo, 130)) * 12);
  return Math.round(metro * (44 + (conviviente(mundo) ? 10 : 0) + Math.min(3, hijosDependientes(mundo).length) * 8) * 12 * NIVELES_VIDA[nivel].casa);
}

/** Donde la sanidad no es pública hace falta un seguro. El trabajo suele poner la mayor parte, y quien no llega a pagarlo tiene uno público. */
export function seguroMedico(mundo: Mundo, ingresos: number): number {
  const { seguro } = paisDe(mundo).sanidad;
  if (!seguro || ingresos < renta(mundo, 9000) || mundo.datos.atencion.cobertura === 'ninguna') return 0;
  return seguro * (mundo.datos.trabajo.empleo?.ventajas.includes('seguro') || mundo.datos.ejercito.actual ? 0.1 : mundo.datos.trabajo.empleo?.jornada === 'completa' ? 0.4 : 1) * (edadDe(mundo, protagonista(mundo)) >= 65 ? 0.6 : 1);
}

/** Gastos de un año con tu casa, tu nivel de vida y tu familia actuales. */
export function gastosAnuales(mundo: Mundo, ingresos: number, vivienda = mundo.datos.dinero.vivienda, nivelVida = mundo.datos.dinero.nivel): Linea[] {
  const { prestamos, efectivo } = mundo.datos.dinero;
  const yo = protagonista(mundo), edad = edadDe(mundo, yo);
  const nivel = NIVELES_VIDA[nivelVida];
  const lineas: Linea[] = [];
  const gasto = (concepto: string, importe: number) => { if (importe >= 1) lineas.push({ concepto, importe: -Math.round(importe) }); };
  const pareja = conviviente(mundo), suyo = pareja ? netoDe(mundo, pareja) : 0;
  // Con pareja, cada uno pone según lo que hayáis acordado.
  const segunGana = ingresos + suyo > 0 ? ingresos / (ingresos + suyo) : 0.5, { gastos } = mundo.datos.romance.acuerdo;
  const parte = !pareja ? 1 : gastos === 'tuyos' ? 1 : gastos === 'mitad' ? (ingresos > 0 || efectivo > 0 ? 0.5 : segunGana) : segunGana;
  // Con muchos ahorros también se gasta más, casi sin darse cuenta.
  const desahogo = Math.min(Math.max(0, efectivo) * 0.12, Math.max(0, efectivo + valorInversiones(mundo) - renta(mundo, 40_000)) * { ajustado: 0.003, normal: 0.025, holgado: 0.045 }[nivelVida]);
  // Hay quien ahorra sin darse cuenta y a quien se le va de las manos.
  const personal = (aqui(mundo, GASTOS.personal) * nivel.personal + Math.max(0, ingresos - renta(mundo, 14_000)) * nivel.tiron + desahogo) * (1 - porRasgos(mundo, yo.id, 'ahorro') * 1.5);
  const dentro = enPrision(mundo) || !!enFilas(mundo);
  const enFamilia = vivienda === 'familia' && (edad < 18 || padresVivos(mundo).length > 0);
  // Dentro no se paga alquiler ni comida; una casa propia sigue costando.
  if (dentro) {
    const casa = vivienda === 'propia' ? hogar(mundo) : null;
    if (casa) gasto('Gastos de la casa', costeCasa(mundo, casa) * parte);
  } else if (enFamilia) {
    if (edad >= 18 && ingresos > renta(mundo, 13_000)) gasto('Ayuda en casa', aqui(mundo, GASTOS.ayudaEnCasa));
    gasto('Nivel de vida', Math.min(personal + ingresos * 0.12, ingresos * 0.6));
  } else {
    const casa = vivienda === 'propia' ? hogar(mundo) : null, suya = vivienda === 'pareja' && pareja ? mundo.datos.riqueza[pareja]?.casa : null;
    if (vivienda === 'alquiler' || vivienda === 'compartido') gasto('Alquiler', costeVivienda(mundo, vivienda, nivelVida) * parte);
    else gasto('Gastos de la casa', (casa ? costeCasa(mundo, casa) : suya ? costeCasa(mundo, suya) : aqui(mundo, 1200)) * parte * (vivienda === 'pareja' ? 1.5 : 1));
    gasto('Nivel de vida', personal);
    gasto('Seguro médico', seguroMedico(mundo, ingresos));
  }
  let hijos = 0, pension = 0;
  for (const [i, h] of hijosDependientes(mundo).entries()) {
    const otro = h.progenitores.find((id) => id !== yo.id);
    const vive = mundo.datos.descendencia.custodia[h.id] ?? 'tu', solo = otro && otro !== pareja && !mundo.personas[otro]?.fallecimiento;
    // Quien no vive con el menor pasa una pensión.
    const reparto = solo ? { tu: 0.65, compartida: 0.5, otro: 0.4 }[vive] : otro && otro === pareja ? parte : 1;
    const cuesta = aqui(mundo, costeHijo(edadDe(mundo, h))) * (nivelVida === 'ajustado' ? 0.8 : nivelVida === 'holgado' ? 1.4 : 1) * 0.8 ** i * reparto * (1 + porLey(mundo, paisDe(mundo).id, 'hijos'));
    if (solo && vive === 'otro') pension += cuesta; else hijos += cuesta;
  }
  gasto('Hijos', hijos);
  gasto('Pensión de tus hijos', pension);
  gasto('Universidad de tus hijos', costeCampus(mundo));
  gasto('Cuotas de préstamos', prestamos.reduce((n, p) => n + Math.min(p.cuota, p.pendiente * (1 + p.interes)), 0));
  if (efectivo < 0) gasto('Intereses por números rojos', -efectivo * INTERES_DESCUBIERTO);
  return lineas;
}

/** Ayudas que no dependen de ti: familia y Estado. Donde el Estado no llega, llega la familia, si la hay. */
function ayudas(mundo: Mundo, ingresos: number): Linea[] {
  const { vivienda, efectivo } = mundo.datos.dinero;
  const edad = edadDe(mundo, protagonista(mundo));
  if ((vivienda === 'familia' && padresVivos(mundo).length > 0) || enPrision(mundo) || enFilas(mundo)) return [];
  const familia = rentaFamiliar(mundo);
  if (edad < 30 && mundo.datos.estudios.curso && ingresos < renta(mundo, 9000) && familia > renta(mundo, 34_000)) return [{ concepto: 'Ayuda de tu familia', importe: Math.round(Math.min(aqui(mundo, 7500), familia * 0.14)) }];
  const pareja = conviviente(mundo);
  const pais = paisDe(mundo), propias = pais.ayudas < 0.5 && protegido(mundo) ? 0.5 : 0, estado = pais.ayudas >= propias;
  const minimo = renta(mundo, INGRESO_MINIMO + Math.min(3, hijosDependientes(mundo).length) * 2600 + (pareja ? 2600 : 0)) * Math.max(pais.ayudas * (1 + porLey(mundo, pais.id, 'ayudas')), propias);
  const entra = ingresos + (pareja ? netoDe(mundo, pareja) : 0);
  return edad >= 23 && entra < minimo && efectivo + valorInversiones(mundo) < renta(mundo, 8000) && mundo.datos.viviendas.tuyas.length < 2 ? [{ concepto: !estado ? 'Ayuda de tu familia' : pais.id === 'es' ? 'Ingreso mínimo vital' : 'Ayudas sociales', importe: Math.round(minimo - entra) }] : [];
}

/** ¿Queda alguien de tu familia que pueda echarte una mano? */
const protegido = (mundo: Mundo) => {
  const yo = mundo.protagonistaId, { progenitores } = protagonista(mundo);
  return Object.values(mundo.personas).some((p) => p.id !== yo && !p.fallecimiento && netoDe(mundo, p.id) > 0 && (progenitores.includes(p.id) || p.progenitores.includes(yo) || p.progenitores.some((x) => progenitores.includes(x))));
};

/** Cómo quedaría el año si nada cambia. */
export function prevision(mundo: Mundo, vivienda?: TipoVivienda, nivel?: NivelVida): { lineas: Linea[]; total: number } {
  const ingreso = ingresoPrevisto(mundo), otras = [...lineasViviendas(mundo), ...lineasBienes(mundo), ...lineasEmpresas(mundo), ...lineasAutonomo(mundo), ...lineasReales(mundo)];
  const neto = (ingreso?.neto ?? 0) + otras.reduce((n, l) => n + Math.max(0, l.importe), 0);
  const lineas = [...(ingreso && ingreso.neto > 0 ? [{ concepto: ingreso.concepto, importe: ingreso.neto }] : []), ...otras, ...(vivienda ? [] : ayudas(mundo, neto)), ...gastosAnuales(mundo, neto, vivienda, nivel)];
  return { lineas, total: lineas.reduce((n, l) => n + l.importe, 0) };
}

export const deudaTotal = (mundo: Mundo) => mundo.datos.dinero.prestamos.reduce((n, p) => n + p.pendiente, 0) + deudaHipotecas(mundo);
/** Todo lo que tienes, por partes. */
export const loQueTienes = (mundo: Mundo) => ({ casas: valorViviendas(mundo), bienes: valorBienes(mundo), coleccion: valorColeccion(mundo), inversiones: valorInversiones(mundo), negocios: valorEmpresas(mundo) });
/** Lo que tienes menos lo que debes. */
export const patrimonioNeto = (mundo: Mundo) => Math.round(mundo.datos.dinero.efectivo + Object.values(loQueTienes(mundo)).reduce((a, b) => a + b, 0) - deudaTotal(mundo));

const general = (mundo: Mundo): string | null =>
  protagonista(mundo).fallecimiento ? 'Esta vida ha terminado' : edadDe(mundo, protagonista(mundo)) < 18 ? 'Podrás decidirlo a los 18 años'
    : mundo.datos.sucesos.pendiente ? 'Antes tienes que tomar la decisión pendiente' : null;

export const costeMudanza = (mundo: Mundo, tipo: TipoVivienda) => (tipo === 'familia' || tipo === 'pareja' ? 0 : Math.round(costeVivienda(mundo, tipo) / 12) + aqui(mundo, 300));

/** Si alguno de tus padres vive en tu misma ciudad. */
export const padresCerca = (mundo: Mundo) => padresVivos(mundo).some((id) => persona(mundo, id).ciudadId === protagonista(mundo).ciudadId);

export function motivoNoMudar(mundo: Mundo, tipo: TipoVivienda): string | null {
  const { vivienda, efectivo } = mundo.datos.dinero;
  if (vivienda === tipo) return 'Ya vives aquí';
  const comun = general(mundo);
  if (comun) return comun;
  const pareja = conviviente(mundo);
  if (tipo === 'propia') return 'Elige en cuál de tus casas quieres vivir';
  if (tipo === 'pareja') return pareja && mundo.datos.riqueza[pareja]?.casa?.ciudadId === protagonista(mundo).ciudadId ? null : 'Tu pareja no tiene casa propia aquí';
  if (pareja && tipo !== 'alquiler') return 'Vives con tu pareja';
  if (tipo === 'familia') return !padresVivos(mundo).length ? 'Ya no tienes la casa de tus padres' : padresCerca(mundo) ? null : 'Tus padres viven en otra ciudad';
  if (efectivo < costeMudanza(mundo, tipo)) return `Necesitas ${enMoneda(mundo, costeMudanza(mundo, tipo))} para la entrada y la mudanza`;
  return motivoNoPagarAlquiler(mundo, costeVivienda(mundo, tipo), tipo);
}
/** Quien alquila quiere ver ingresos o ahorros. */
export function motivoNoPagarAlquiler(mundo: Mundo, alquiler: number, tipo: TipoVivienda = 'alquiler'): string | null {
  const pareja = conviviente(mundo), { efectivo } = mundo.datos.dinero;
  const ingresos = (ingresoPrevisto(mundo)?.neto ?? 0) + (pareja ? netoDe(mundo, pareja) : 0) + (ayudas({ ...mundo, datos: { ...mundo.datos, dinero: { ...mundo.datos.dinero, vivienda: tipo } } }, ingresoPrevisto(mundo)?.neto ?? 0)[0]?.importe ?? 0);
  return ingresos * 0.55 < alquiler && efectivo < alquiler * 1.5 ? 'Con tus ingresos y ahorros no te alquilan nada así' : null;
}

export const motivoNoNivel = (mundo: Mundo, nivel: NivelVida): string | null =>
  general(mundo) ?? (nivel !== 'ajustado' && mundo.datos.dinero.efectivo < 0 ? 'En números rojos no puedes permitírtelo' : null);

/** Quien tiene mucho más de lo que pide no necesita enseñar una nómina. */
const conRespaldo = (mundo: Mundo, importe = 0) => patrimonioNeto(mundo) > Math.max(renta(mundo, 120_000), importe * 4);
/** Lo que mira cualquier banco antes de prestar. */
export function puedePedir(mundo: Mundo): string | null {
  const { insolvencia, efectivo } = mundo.datos.dinero;
  if (insolvencia !== null && mundo.anio - insolvencia < 6) return 'El banco recuerda que no pudiste pagar';
  if (enPrision(mundo)) return 'En prisión no puedes';
  if (antecedentesDe(mundo, 1, ['economicos', 'estafas']).length) return 'El banco ha visto tus antecedentes';
  const { empleo, jubilacion } = mundo.datos.trabajo;
  const negocio = mundo.datos.empresas.tuyas.some((e) => e.historial.length >= 3 && e.cobrado > renta(mundo, 12_000));
  if (!jubilacion && !negocio && !conRespaldo(mundo) && !autonomoSolido(mundo) && !(empleo?.fijo && empleo.jornada === 'completa')) return 'Piden un contrato indefinido, una pensión o un negocio que ya funcione';
  if (mundo.datos.dinero.credito < 20) return 'Con tus impagos, nadie te presta todavía';
  return efectivo < 0 ? 'No prestan a quien está en números rojos' : null;
}
export function motivoNoPrestamo(mundo: Mundo, importe: number, plazo = 5, vehiculo = false): string | null {
  const comun = general(mundo) ?? puedePedir(mundo);
  if (comun) return comun;
  if (!(vehiculo ? PLAZOS_VEHICULO : PLAZOS_PRESTAMO).includes(plazo)) return 'Ese plazo no existe';
  if (!vehiculo && !(importe >= renta(mundo, 500))) return `Como poco, ${enMoneda(mundo, renta(mundo, 500))}`;
  if (edadDe(mundo, protagonista(mundo)) + plazo > 80) return 'A tu edad piden un plazo más corto';
  if (conRespaldo(mundo, importe)) return null;
  // El banco apura más con quien siempre ha pagado, y menos si las cosas van mal para todos.
  const { cuotas, ingresos } = cargas(mundo), { credito } = mundo.datos.dinero, parte = 0.36 * (0.75 + credito / 200) * (mundo.datos.mercado.crisis ? 0.85 : 1);
  return cuotas + cuotaDe(importe, plazo, interesPrestamo(mundo, vehiculo)) > ingresos * parte ? 'La cuota sería demasiado alta para tus ingresos' : null;
}
export const importesPrestamo = (mundo: Mundo) => IMPORTES_PRESTAMO.map((n) => redondo(renta(mundo, n)));
/** Cuanto mejor es tu historial, más barato te sale. */
export const interesPrestamo = (mundo: Mundo, vehiculo = false) => Math.round((mundo.datos.mercado.interes + 0.02 + (100 - mundo.datos.dinero.credito) * 0.0006 - (vehiculo ? 0.01 : 0)) * 1000) / 1000;
export const cuotaDe = (importe: number, plazo: number, interes: number) => Math.round((importe * interes) / (1 - (1 + interes) ** -plazo));
/** Apunta una deuda nueva. */
export function deber(mundo: Mundo, p: Omit<Prestamo, 'id' | 'inicial'>) {
  const { prestamos } = mundo.datos.dinero;
  prestamos.push({ id: Math.max(0, ...prestamos.map((x) => x.id)) + 1, inicial: p.pendiente, ...p });
}

function mover({ mundo }: Contexto, concepto: string, importe: number) {
  const d = mundo.datos.dinero;
  const cantidad = Math.round(importe);
  if (!cantidad) return;
  d.efectivo += cantidad;
  const igual = d.movimientos.find((l) => l.concepto === concepto && l.importe > 0 === cantidad > 0);
  if (igual) igual.importe += cantidad;
  else d.movimientos.push({ concepto, importe: cantidad });
  if (Math.abs(cantidad) >= renta(mundo, 600) && !RUTINA.has(concepto)) d.registro = [...d.registro, { anio: mundo.anio, concepto, importe: cantidad }].slice(-150);
}

/** Lo que se repite todos los años ya está en las cuentas: no hace falta apuntarlo uno a uno. */
const RUTINA = new Set(['Nivel de vida', 'Alquiler', 'Hijos', 'Pensión de tus hijos', 'Gastos de la casa', 'Seguro médico', 'Cuotas de préstamos', 'Sueldo', 'Pensión', 'Prestación por desempleo', 'Contrato predoctoral', 'Vehículos', 'Hipoteca', 'Ayuda en casa', 'Alquileres cobrados']);
/** Lo que cobras cada año: de ahí sale cuánto gastas. */
const LABORAL = new Set(['Tus empresas', 'Dividendos', 'Tu trabajo por cuenta propia', 'Alquileres cobrados', 'Sueldo', 'Pensión', 'Prestación por desempleo', 'Contrato predoctoral']);

/** Un año sin pagar: recargos y una carta; al segundo, un juez ordena quedarse con lo que haya. */
function impagar(ctx: Contexto) {
  const { mundo } = ctx, d = mundo.datos.dinero, yo = mundo.protagonistaId;
  for (const p of d.prestamos) if (!p.a) { p.pendiente = Math.round(p.pendiente * (1 + p.interes + RECARGO_IMPAGO)); p.retraso = (p.retraso ?? 0) + 1; }
  d.credito = limitar(d.credito - 14);
  ctx.emitir('persona.efecto', { personaId: yo, felicidad: -6 });
  const reclamados = d.prestamos.filter((p) => (p.retraso ?? 0) >= 2);
  if (!reclamados.length) return ctx.emitir('diario.anotar', { texto: 'No has podido pagar las cuotas de este año. Ha llegado una carta con recargos y otra con letra más seria.', importante: true, tipo: 'dinero' });
  const { vendido, pagado, sobra } = devolver(mundo, reclamados);
  mover(ctx, 'Ventas para pagar deudas', sobra);
  d.prestamos = d.prestamos.filter((p) => p.pendiente > 10);
  ctx.emitir('diario.anotar', { texto: vendido.length ? `Un juez te ha condenado a pagar lo que debes y te han embargado ${vendido.join(', ').replace(/, ([^,]*)$/, ' y $1')}. Con eso se han cubierto ${enMoneda(mundo, pagado)}.` : 'Un juez te ha condenado a pagar lo que debes, pero no han encontrado nada que embargarte.', importante: true, tipo: 'dinero' });
  ctx.emitir('reputacion.cambia', { puntos: -4 });
}

/** Se vende lo que hay, un juez perdona el resto y se empieza de cero. */
function declararQuiebra(ctx: Contexto, deuda: number) {
  const { mundo } = ctx, d = mundo.datos.dinero, yo = mundo.protagonistaId;
  const anotar = (texto: string, felicidad: number) => { ctx.emitir('diario.anotar', { texto, importante: true }); ctx.emitir('persona.efecto', { personaId: yo, felicidad }); };
  // Antes de perdonar nada se vende lo que quede.
  const { ingresos, embargo } = malvender(mundo, deuda), queda = Math.max(0, ingresos - deuda);
  if (ingresos) mover(ctx, 'Ventas para pagar deudas', ingresos);
  if (embargo) anotar('El juzgado ha vendido tu casa para pagar parte de lo que debías.', -14);
  const resta = Math.max(0, deuda - ingresos);
  d.prestamos = [];
  d.credito = 5;
  d.insolvencia = mundo.anio;
  ctx.emitir('reputacion.cambia', { puntos: -12 });
  mover(ctx, resta ? 'Deudas perdonadas por un juez' : 'Deudas pagadas de golpe', queda - d.efectivo);
  anotar(`No podías devolver lo que debías y ${paisDe(mundo).id === 'es' ? 'te has acogido a la ley de segunda oportunidad' : 'te has declarado en quiebra'}. ${ingresos ? `Se ha vendido lo que tenías${resta ? ' y un juez ha perdonado el resto' : ''}` : `Un juez ha cancelado ${enMoneda(mundo, deuda)} de deuda`}. Ningún banco te prestará en años, pero empiezas de cero.`, -12);
}
/** Lo que perdona un juez: las hipotecas van con su casa. */
const loPersonal = (mundo: Mundo) => mundo.datos.dinero.prestamos.reduce((n, p) => n + p.pendiente, 0) - Math.min(0, mundo.datos.dinero.efectivo);
export function motivoNoQuiebra(mundo: Mundo): string | null {
  const d = mundo.datos.dinero, deuda = loPersonal(mundo);
  if (mundo.datos.sucesos.pendiente) return 'Antes tienes que tomar la decisión pendiente';
  if (d.insolvencia !== null && mundo.anio - d.insolvencia < 10) return 'Un juez ya te perdonó deudas hace menos de diez años';
  if (deuda < renta(mundo, 6000)) return 'Debes demasiado poco para que un juez lo acepte';
  return Math.max(0, d.efectivo) + Object.values(loQueTienes(mundo)).reduce((a, b) => a + b, 0) > deuda * 1.1 ? 'Con lo que tienes puedes pagar lo que debes' : null;
}

/** Medidas que se toman solas cuando no salen las cuentas. */
function apuros(ctx: Contexto) {
  const { mundo } = ctx;
  const d = mundo.datos.dinero;
  const yo = mundo.protagonistaId;
  const anotar = (texto: string, felicidad: number) => {
    ctx.emitir('diario.anotar', { texto, importante: true });
    ctx.emitir('persona.efecto', { personaId: yo, felicidad });
  };
  const debe = (n: number) => d.efectivo < -renta(mundo, n);
  // Antes de deber dinero se vende lo que haya.
  if (debe(2500)) {
    const { ingresos, vendido, embargo } = malvender(mundo, -d.efectivo);
    if (ingresos) mover(ctx, 'Ventas para pagar deudas', ingresos);
    if (vendido.length) anotar(embargo ? 'No podías pagar lo que debías y el banco se ha quedado con tu casa. Has tenido que dejar las llaves en el juzgado.' : `Te faltaba dinero y has tenido que vender ${vendido.join(', ').replace(/, ([^,]*)$/, ' y $1')}.`, embargo ? -16 : -5);
  }
  const deuda = -Math.min(0, d.efectivo) + d.prestamos.reduce((n, p) => n + p.pendiente, 0);
  if (debe(5000) && !conviviente(mundo) && (d.vivienda === 'alquiler' || d.vivienda === 'compartido')) {
    const conPadres = padresCerca(mundo) && edadDe(mundo, protagonista(mundo)) < 55;
    if (conPadres || d.vivienda === 'alquiler') {
      d.vivienda = conPadres ? 'familia' : 'compartido';
      return anotar(conPadres ? 'No podías pagar el alquiler y has vuelto a casa de tus padres.' : 'No podías pagar el piso y te has mudado a una habitación.', -10);
    }
  }
  if (debe(12_000) || (debe(4000) && deuda > renta(mundo, 30_000))) {
    return declararQuiebra(ctx, deuda);
  }
  if (debe(1000) && d.nivel !== 'ajustado') {
    d.nivel = 'ajustado';
    anotar('Estás en números rojos y has tenido que apretarte el cinturón.', -4);
  }
}

export const dinero: Sistema = {
  id: 'dinero',
  propio: true,

  iniciar: ({ mundo }) => void (mundo.datos.dinero = {
    efectivo: 0, prestamos: [], vivienda: 'familia', nivel: 'normal', movimientos: [], cuentas: null, historial: [], registro: [], credito: CREDITO_INICIAL, insolvencia: null,
  }),

  anual(ctx) {
    const { mundo, azar } = ctx;
    const yo = protagonista(mundo), edad = edadDe(mundo, yo);
    if (yo.fallecimiento || edad < edadCuentas(mundo)) return;
    const d = mundo.datos.dinero;
    if (edad === 18) {
      const regalo = redondo(Math.max(0, rentaFamiliar(mundo) - renta(mundo, 20_000)) * 0.05 * (0.4 + azar.decimal()));
      if (regalo >= renta(mundo, 100)) {
        mover(ctx, 'Ahorros de tu familia', regalo);
        ctx.emitir('diario.anotar', { texto: `Tu familia te había ido guardando algo de dinero desde que naciste: ${enMoneda(mundo, regalo)}.`, importante: true });
      }
    }
    // La casa de tus padres deja de serlo cuando faltan los dos.
    if (edad >= 18 && d.vivienda === 'familia' && !padresVivos(mundo).length) {
      const suya = mundo.datos.viviendas.tuyas.find((v) => v.uso === 'vacia' && v.ciudadId === yo.ciudadId && tuParte(v) === 1);
      if (suya) habitar(mundo, suya);
      else {
        d.vivienda = (ingresoPrevisto(mundo)?.neto ?? 0) > renta(mundo, 15_500) ? 'alquiler' : 'compartido';
        ctx.emitir('diario.anotar', { texto: 'Has cerrado por última vez la puerta de la casa de tus padres y te has buscado otro sitio.', importante: true });
      }
    }
    const ingresos = d.movimientos.filter((l) => LABORAL.has(l.concepto)).reduce((n, l) => n + l.importe, 0);
    const lineas = [...ayudas(mundo, ingresos), ...gastosAnuales(mundo, ingresos)], cuotas = -(lineas.find((l) => l.concepto === 'Cuotas de préstamos')?.importe ?? 0);
    // Si no llega para todo, lo primero que se deja de pagar son los préstamos.
    const impago = cuotas > 0 && d.prestamos.some((p) => !p.a) && d.efectivo + lineas.reduce((n, l) => n + l.importe, 0) < -renta(mundo, 1500);
    for (const l of lineas) if (!impago || l.concepto !== 'Cuotas de préstamos') mover(ctx, l.concepto, l.importe);
    if (impago) impagar(ctx);
    else for (const p of d.prestamos) { p.pendiente = Math.max(0, Math.round(p.pendiente * (1 + p.interes)) - p.cuota); delete p.retraso; }
    if (!impago) d.credito = limitar(d.credito + (d.prestamos.some((p) => !p.a) ? 3 : d.efectivo < 0 ? -3 : d.credito < 40 ? 3 : d.credito < 60 ? 1 : 0));
    // Los céntimos de la última cuota no dejan deuda viva.
    d.prestamos = d.prestamos.filter((p) => p.pendiente > 10);
    if (edad >= 18) {
      const animo = (d.efectivo < 0 ? -4 : 0) + (d.vivienda === 'familia' && edad < 24 ? 0 : NIVELES_VIDA[d.nivel].animo) + (d.vivienda === 'familia' && edad > 28 && padresVivos(mundo).length ? -1 : 0);
      if (animo) ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: animo });
      apuros(ctx);
    }
    const inicio = d.efectivo - d.movimientos.reduce((n, l) => n + l.importe, 0);
    d.cuentas = { anio: mundo.anio, inicio, lineas: d.movimientos, fin: d.efectivo };
    d.movimientos = [];
    d.historial.push({ anio: mundo.anio, saldo: patrimonioNeto(mundo), entra: d.cuentas.lineas.reduce((n, l) => n + Math.max(0, l.importe), 0), sale: d.cuentas.lineas.reduce((n, l) => n - Math.min(0, l.importe), 0) + 0 });
  },

  escucha: {
    'dinero.historial'({ mundo: { datos: { dinero: d } } }, { puntos }) { d.credito = limitar(d.credito + puntos); },
    'dinero.mueve': (ctx, { concepto, importe }) => mover(ctx, concepto, importe),

    'estudios.cuesta'(ctx, { importe, concepto, paga }) {
      const { mundo } = ctx;
      if (paga === 'tu') return mover(ctx, concepto, -importe);
      if (paga === 'familia' && mundo.personas[mundo.protagonistaId]!.progenitores.some((id) => !mundo.personas[id]!.fallecimiento)) return;
      const familia = rentaFamiliar(mundo), edad = edadDe(mundo, protagonista(mundo));
      // Tu familia lo paga mientras seas joven y pueda permitírselo.
      if (edad <= 27 && mundo.datos.trabajo.empleo?.jornada !== 'completa' && familia > renta(mundo, 21_000) + importe * 3.2) return;
      mover(ctx, concepto, -importe);
    },

    'hogar.nivel'({ mundo }, { nivel }) {
      const motivo = motivoNoNivel(mundo, nivel);
      if (motivo) throw new Error(motivo);
      mundo.datos.dinero.nivel = nivel;
    },

    'hogar.mudar'(ctx, { vivienda }) {
      const { mundo } = ctx;
      const motivo = motivoNoMudar(mundo, vivienda);
      if (motivo) throw new Error(motivo);
      const primera = mundo.datos.dinero.vivienda === 'familia';
      desalojar(mundo);
      mover(ctx, 'Entrada y mudanza', -costeMudanza(mundo, vivienda));
      mundo.datos.dinero.vivienda = vivienda;
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: vivienda === 'familia' ? -3 : primera ? 10 : 4 });
      ctx.emitir('diario.anotar', {
        texto: vivienda === 'familia' ? 'Has vuelto a casa de tus padres. Tu habitación sigue casi igual.' : vivienda === 'pareja' ? 'Te has mudado a casa de tu pareja. Ya tienes un cajón.' : vivienda === 'compartido' ? 'Te has mudado a una habitación en un piso compartido. En la nevera, cada balda tiene dueño.' : 'Has alquilado un piso. La primera noche has cenado en el suelo, y te ha encantado.',
        importante: true,
      });
    },

    'dinero.quiebra'(ctx) { const no = motivoNoQuiebra(ctx.mundo); if (no) throw new Error(no); const d = ctx.mundo.datos.dinero, deuda = Math.max(0, loPersonal(ctx.mundo) - Math.max(0, d.efectivo)); declararQuiebra(ctx, deuda); },
    'dinero.prestamo'(ctx, { importe, plazo = 5, vehiculo }) {
      const { mundo } = ctx, interes = interesPrestamo(mundo, vehiculo !== undefined);
      const motivo = motivoNoPrestamo(mundo, importe, plazo, vehiculo !== undefined);
      if (motivo) throw new Error(motivo);
      deber(mundo, { pendiente: Math.round(importe), interes, cuota: cuotaDe(importe, plazo, interes), ...(vehiculo !== undefined && { vehiculo }) });
      mover(ctx, vehiculo === undefined ? 'Préstamo del banco' : 'Financiación de un vehículo', importe);
      ctx.emitir('diario.anotar', { texto: `Has pedido un préstamo de ${enMoneda(mundo, importe)}${vehiculo === undefined ? '' : ' para el vehículo'}. Lo devolverás en ${plazo} años.`, menor: true, tipo: 'dinero' });
    },

    /** Devolver antes de tiempo, entero o en parte. Al pagar una parte, baja la cuota y el plazo no cambia. */
    'dinero.amortizar'(ctx, { id, importe }) {
      const d = ctx.mundo.datos.dinero, p = d.prestamos.find((x) => x.id === id), pone = Math.round(Math.min(importe ?? Infinity, p?.pendiente ?? 0));
      if (!p || !(pone > 0) || d.efectivo < pone) throw new Error('No tienes dinero para cancelarlo');
      mover(ctx, pone === p.pendiente ? 'Cancelar un préstamo' : 'Adelantar un préstamo', -pone);
      if (pone === p.pendiente) { d.prestamos = d.prestamos.filter((x) => x !== p); if (!p.a) d.credito = limitar(d.credito + 4); return; }
      p.cuota = Math.round(p.cuota * (1 - pone / p.pendiente));
      p.pendiente -= pone;
    },

    'pareja.avanza'({ mundo }, { a, b }) {
      const yo = mundo.protagonistaId, d = mundo.datos.dinero;
      if ((a !== yo && b !== yo) || d.vivienda === 'propia') return;
      // Si alguno tiene casa, a esa vais.
      const libre = mundo.datos.viviendas.tuyas.find((v) => v.uso === 'vacia' && v.ciudadId === persona(mundo, yo).ciudadId);
      if (mundo.datos.riqueza[a === yo ? b : a]?.casa?.ciudadId === persona(mundo, yo).ciudadId) d.vivienda = 'pareja';
      else if (libre) habitar(mundo, libre);
      else d.vivienda = 'alquiler';
    },
  },
};
