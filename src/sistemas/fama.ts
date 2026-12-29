/** Lo que se puede hacer cuando ya eres una persona famosa: actos, campañas, productos con tu nombre y rumores. */
import { ACTOS_FAMA, CAMPANA, marcaPorId, MARCAS, PRODUCTOS, REPRESENTANTE, RUMORES, type IdActo, type Marca, type Respuesta, type TipoProducto } from '../datos/fama';
import { nombresDe } from '../datos/lugares/culturas';
import { Azar } from '../motor/azar';
import { edadDe, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { aparienciaDe } from './apariencia';
import { caracterDe } from './caracter';
import { hacer, motivoNoHacer, type Requisitos } from './energia';
import { aqui, redondo, renta } from './lugar';
import { sortearCultura, sortearNombre } from './nombres';
import { famaDe, tieneFama } from './popularidad';
import { porReputacion } from './reputacion';
import { limitar } from './salud';
import { conSuerte } from './suerte';
import { enMoneda } from './textos';

export interface Producto { que: TipoProducto; desde: number; exito: number; ganado: number }
declare module '../motor/tipos' {
  interface DatosSistemas {
    fama: {
      representante: string | null;
      productos: Producto[];
      rumor: { id: string; anio: number; cierto: boolean } | null;
      /** El último año de lo que solo se hace de vez en cuando. */
      hechos: Record<string, number>;
    };
  }
  interface Eventos {
    'fama.acto': { id: IdActo };
    'fama.campana': { marca: string };
    'fama.producto': { que: TipoProducto };
    'fama.representante': { si: boolean };
    'fama.rumor': { como: Respuesta };
  }
}

export const famaInicial = (): Mundo['datos']['fama'] => ({ representante: null, productos: [], rumor: null, hechos: {} });
const CERRADO = 'Se abre cuando seas famos@';
/** El edificio está cerrado hasta que la gente te conoce. */
export const motivoNoFama = (mundo: Mundo): string | null => (tieneFama(mundo) ? null : CERRADO.replace('@', protagonista(mundo).sexo === 'hombre' ? 'o' : 'a'));
const lista = (mundo: Mundo, desde: number) => (famaDe(mundo) < desde ? `Necesitas ${desde} de fama` : null);

export const reqActo = (id: IdActo): Requisitos => ({ clave: `fama:${id}`, energia: ACTOS_FAMA[id].energia, edad: [14, 110], porAnio: ACTOS_FAMA[id].porAnio ?? 1 });
export function motivoNoActo(mundo: Mundo, id: IdActo): string | null {
  const f = ACTOS_FAMA[id], ultimo = mundo.datos.fama.hechos[id];
  return motivoNoFama(mundo) ?? lista(mundo, f.desde) ?? (f.cada && ultimo !== undefined && mundo.anio - ultimo < f.cada ? `Podrás repetir en ${ultimo + f.cada}` : null) ?? motivoNoHacer(mundo, reqActo(id));
}
const conAgente = (mundo: Mundo) => (mundo.datos.fama.representante ? REPRESENTANTE.mejora : 1);
/** Lo que se paga por contar contigo: crece mucho con la fama. */
const cache = (mundo: Mundo, base: number) => Math.round((renta(mundo, base) * (0.5 + (famaDe(mundo) / 100) ** 1.4 * 7) * conAgente(mundo) * (1 - (mundo.datos.fama.representante ? REPRESENTANTE.parte : 0))) / 100) * 100;
export const pagaActo = (mundo: Mundo, id: IdActo) => (ACTOS_FAMA[id].paga ? cache(mundo, ACTOS_FAMA[id].paga!) : 0);
/** Lo que se cobra no se sabe hasta el final: entre un poco menos y un poco más de lo normal. */
const VARIA = [0.7, 1.35] as const;
/** Un libro que no se vende deja poco; lo demás se cobra igual salga como salga. */
const LIBRO = [0.25, 1.8] as const;
const entre = (n: number, [a, b]: readonly [number, number] = [1, 1]): [number, number] => [redondo(n * a * VARIA[0]), redondo(n * b * VARIA[1])];
export const cobroActo = (mundo: Mundo, id: IdActo) => entre(pagaActo(mundo, id), id === 'libro' ? LIBRO : undefined);
export const cobroCampana = (mundo: Mundo, m: Marca) => entre(pagaCampana(mundo, m));
const sacar = (azar: Contexto['azar'], [a, b]: [number, number]) => redondo(a + (b - a) * azar.decimal());
export function probabilidadActo(mundo: Mundo, id: IdActo): number {
  const f = ACTOS_FAMA[id], { atributos } = caracterDe(mundo, mundo.protagonistaId), vista = id === 'alfombra' || id === 'revista' ? (aparienciaDe(mundo, mundo.protagonistaId) - 50) / 160 : 0;
  const suyo = f.de.reduce((n, a) => n + atributos[a], 0) / f.de.length;
  return limitar(f.facil + (suyo - 50) / 130 + vista + porReputacion(mundo) + (mundo.datos.fama.representante ? REPRESENTANTE.ayuda : 0), 0.08, 0.86);
}

/** Las tres marcas que te buscan este año: no cambian por mucho que se mire. */
export function marcasDelAnio(mundo: Mundo): Marca[] {
  const f = famaDe(mundo), azar = new Azar({ azar: (mundo.semilla * 31 + mundo.anio * 7919) | 0 }), posibles = MARCAS.filter((m) => m.desde <= f).sort((a, b) => b.desde - a.desde).slice(0, 6);
  const salen: Marca[] = [];
  while (posibles.length && salen.length < 3) salen.push(posibles.splice(Math.floor(azar.decimal() * posibles.length), 1)[0]!);
  return salen.sort((a, b) => b.paga - a.paga);
}
/** Lo que paga la marca, según lo conocida que es la persona. */
export const pagaCampana = (mundo: Mundo, m: Marca) => Math.round((renta(mundo, m.paga) * (0.7 + famaDe(mundo) / 90) * conAgente(mundo) * (1 - (mundo.datos.fama.representante ? REPRESENTANTE.parte : 0))) / 100) * 100;
export const REQ_CAMPANA: Requisitos = { clave: 'fama:campana', energia: CAMPANA.energia, edad: [CAMPANA.edad, 110], porAnio: CAMPANA.porAnio };
export const motivoNoCampana = (mundo: Mundo): string | null => motivoNoFama(mundo) ?? motivoNoHacer(mundo, REQ_CAMPANA);

const dinero = (mundo: Mundo) => mundo.datos.dinero.efectivo;
export const costeProducto = (mundo: Mundo, que: TipoProducto) => aqui(mundo, PRODUCTOS[que].cuesta);
export const reqProducto = (que: TipoProducto): Requisitos => ({ clave: `fama:${que}`, energia: PRODUCTOS[que].energia, edad: [18, 110] });
export function motivoNoProducto(mundo: Mundo, que: TipoProducto): string | null {
  const f = PRODUCTOS[que];
  return motivoNoFama(mundo) ?? lista(mundo, f.desde) ?? (mundo.datos.fama.productos.some((p) => p.que === que) ? 'Ya está a la venta' : dinero(mundo) < costeProducto(mundo, que) ? `Necesitas ${enMoneda(mundo, costeProducto(mundo, que))}` : null) ?? motivoNoHacer(mundo, reqProducto(que));
}
export const motivoNoRepresentante = (mundo: Mundo): string | null => motivoNoFama(mundo) ?? lista(mundo, REPRESENTANTE.desde) ?? (mundo.datos.sucesos.pendiente ? 'Antes tienes que tomar la decisión pendiente' : null);
export const costeDemanda = (mundo: Mundo) => aqui(mundo, 9000);
export function motivoNoResponder(mundo: Mundo, como: Respuesta): string | null {
  const { rumor } = mundo.datos.fama;
  return !rumor ? 'No hay ningún rumor' : mundo.datos.sucesos.pendiente ? 'Antes tienes que tomar la decisión pendiente' : como === 'demandar' && dinero(mundo) < costeDemanda(mundo) ? `Necesitas ${enMoneda(mundo, costeDemanda(mundo))}` : null;
}

const cuenta = (ctx: Contexto, texto: string, importante = false) => ctx.emitir('diario.anotar', { texto, importante });
/** `puntos` va en la escala que se ve, de 0 a 100. */
const mover = (ctx: Contexto, puntos: number, dicen = 0) => {
  ctx.emitir('popularidad.cambia', { personaId: ctx.mundo.protagonistaId, puntos: puntos * 0.6 });
  if (dicen) ctx.emitir('reputacion.cambia', { puntos: dicen });
  ctx.emitir('persona.efecto', { personaId: ctx.mundo.protagonistaId, felicidad: puntos > 0 ? 3 : -4 });
};

export const fama: Sistema = {
  id: 'fama',
  propio: true,
  iniciar: ({ mundo }) => void (mundo.datos.fama = famaInicial()),

  anual(ctx) {
    const { mundo, azar } = ctx, d = mundo.datos.fama, yo = protagonista(mundo);
    if (yo.fallecimiento) return;
    // Lo que no se contesta deja algo de poso.
    if (d.rumor) { if (d.rumor.cierto) mover(ctx, -1.5, -1); d.rumor = null; }
    for (const p of [...d.productos]) {
      const ventas = Math.round((renta(mundo, PRODUCTOS[p.que].vende) * p.exito * (0.15 + famaDe(mundo) / 100) * 0.82 ** (mundo.anio - p.desde - 1)) / 100) * 100;
      if (ventas < renta(mundo, 9000)) { d.productos = d.productos.filter((x) => x !== p); cuenta(ctx, `${p.que === 'perfume' ? 'Tu perfume ha dejado de venderse. Quedan cajas en el garaje' : 'Tu línea de ropa se retira de las tiendas'}. En total te ha dado ${enMoneda(mundo, p.ganado)}.`); continue; }
      p.ganado += ventas;
      ctx.emitir('dinero.mueve', { concepto: PRODUCTOS[p.que].nombre, importe: ventas });
    }
    if (d.representante && !tieneFama(mundo)) { cuenta(ctx, `${d.representante} ha dejado de coger el teléfono. Ya no te lleva los contratos.`); d.representante = null; }
    if (tieneFama(mundo) && edadDe(mundo, yo) >= 14 && azar.ocurre(0.2 + famaDe(mundo) / 260)) {
      const r = azar.elegir(RUMORES);
      d.rumor = { id: r.id, anio: mundo.anio, cierto: azar.ocurre(r.cierto) };
    }
  },

  escucha: {
    'fama.acto'(ctx, { id }) {
      const { mundo, azar } = ctx, motivo = motivoNoActo(mundo, id), f = ACTOS_FAMA[id];
      if (motivo) throw new Error(motivo);
      const paga = pagaActo(mundo, id), rinde = hacer(ctx, reqActo(id)), bien = azar.ocurre(conSuerte(mundo, probabilidadActo(mundo, id)));
      if (f.cada) mundo.datos.fama.hechos[id] = mundo.anio;
      mover(ctx, bien ? f.sube * rinde : -f.baja, f.fama?.[bien ? 0 : 1]);
      const cobra = paga ? sacar(azar, entre(paga * (id === 'libro' ? LIBRO[bien ? 1 : 0] : 1))) : 0;
      if (cobra) ctx.emitir('dinero.mueve', { concepto: f.nombre, importe: cobra });
      ctx.emitir('persona.aprende', { personaId: mundo.protagonistaId, atributos: { [f.de[0]!]: 0.6 } });
      cuenta(ctx, `${azar.elegir(bien ? f.bien : f.mal)}${cobra ? ` Te han pagado ${enMoneda(mundo, cobra)}.` : ''}`, !!f.cada);
    },
    'fama.campana'(ctx, { marca }) {
      const { mundo, azar } = ctx, motivo = motivoNoCampana(mundo), m = marcaPorId(marca);
      if (motivo) throw new Error(motivo);
      if (!m || !marcasDelAnio(mundo).includes(m)) throw new Error('Esa marca no te ha llamado');
      const paga = sacar(azar, cobroCampana(mundo, m)), rinde = hacer(ctx, REQ_CAMPANA), mal = azar.ocurre(limitar(m.riesgo - porReputacion(mundo) - (mundo.datos.fama.representante ? 0.06 : 0), 0.05, 0.85));
      ctx.emitir('dinero.mueve', { concepto: `Campaña de ${m.nombre}`, importe: paga });
      mover(ctx, mal ? -CAMPANA.baja : CAMPANA.sube * rinde, mal ? -3 : 0.5);
      cuenta(ctx, `${mal ? `Tu campaña para ${m.nombre} ha sentado fatal. Te lo recuerdan cada vez que publicas algo.` : azar.elegir([`Tu cara está en las marquesinas de toda la ciudad, anunciando ${m.nombre}. En una te han pintado un diente.`, `El anuncio de ${m.nombre} se ha visto muchísimo. Te cantan la melodía por la calle.`])} Te han pagado ${enMoneda(mundo, paga)}.`);
    },
    'fama.producto'(ctx, { que }) {
      const { mundo, azar } = ctx, motivo = motivoNoProducto(mundo, que);
      if (motivo) throw new Error(motivo);
      const coste = costeProducto(mundo, que);
      hacer(ctx, reqProducto(que));
      ctx.emitir('dinero.mueve', { concepto: PRODUCTOS[que].nombre, importe: -coste });
      const { atributos } = caracterDe(mundo, mundo.protagonistaId), bien = azar.ocurre(conSuerte(mundo, limitar(0.4 + (atributos.creatividad - 50) / 150 + famaDe(mundo) / 300 + (mundo.datos.fama.representante ? REPRESENTANTE.ayuda : 0), 0.15, 0.85)));
      mundo.datos.fama.productos.push({ que, desde: mundo.anio, exito: bien ? 0.8 + azar.decimal() * 0.7 : 0.12 + azar.decimal() * 0.2, ganado: 0 });
      mover(ctx, bien ? 4 : -3);
      cuenta(ctx, que === 'perfume' ? (bien ? 'Tu perfume se ha agotado la primera semana. Huele a lluvia y a caro.' : 'Tu perfume ya está a la venta. Un crítico dice que huele a coche nuevo, y no como elogio.') : bien ? 'Tu línea de ropa ha volado de las tiendas. Has visto tu firma en la espalda de una desconocida.' : 'Tu línea de ropa ya está a la venta. Encoge al lavarla, y la gente lo está contando.', true);
    },
    'fama.representante'(ctx, { si }) {
      const { mundo, azar } = ctx, d = mundo.datos.fama;
      if (!si) { if (!d.representante) throw new Error('No tienes representante'); cuenta(ctx, `Has dejado de trabajar con ${d.representante}. Se ha quedado con tu agenda, pero la buena la tenías tú.`); d.representante = null; return; }
      const motivo = motivoNoRepresentante(mundo) ?? (d.representante ? 'Ya tienes representante' : null);
      if (motivo) throw new Error(motivo);
      const sexo = azar.ocurre(0.5) ? 'mujer' as const : 'hombre' as const;
      d.representante = sortearNombre(azar, nombresDe(sortearCultura(azar, protagonista(mundo).paisId), sexo, mundo.anio - 40));
      cuenta(ctx, `${d.representante} te lleva los contratos desde hoy. Habla por dos teléfonos a la vez y se queda ${Math.round(REPRESENTANTE.parte * 100)} de cada 100.`);
    },
    'fama.rumor'(ctx, { como }) {
      const { mundo, azar } = ctx, d = mundo.datos.fama, motivo = motivoNoResponder(mundo, como), yo = mundo.protagonistaId;
      if (motivo) throw new Error(motivo);
      const { cierto } = d.rumor!, { carisma, humor } = caracterDe(mundo, yo).atributos;
      d.rumor = null;
      if (como === 'callar') { const pasa = azar.ocurre(cierto ? 0.5 : 0.8); mover(ctx, pasa ? 0.5 : -2); return cuenta(ctx, pasa ? 'No has dicho nada y en una semana ya hablaban de otra persona.' : 'No has dicho nada, y el silencio lo han tomado por un sí.'); }
      if (como === 'reirte') { const bien = azar.ocurre(conSuerte(mundo, limitar(0.5 + (humor - 50) / 90, 0.1, 0.92))); mover(ctx, bien ? 3 : -3, bien ? 1 : -1); return cuenta(ctx, bien ? 'Has contado el rumor tú, mejor que ellos, y con un dibujo. Lo han compartido más que el original.' : 'Has hecho un chiste sobre el rumor. No se ha reído nadie, y ahora hay dos noticias.'); }
      if (como === 'desmentir') { const bien = azar.ocurre(conSuerte(mundo, cierto ? 0.22 : limitar(0.72 + (carisma - 50) / 200, 0.4, 0.95))); mover(ctx, bien ? 2 : -4, bien ? 1 : -4); return cuenta(ctx, bien ? 'Lo has desmentido mirando a la cámara, sin adornos, y te han creído.' : cierto ? 'Lo has desmentido, y al día siguiente ha aparecido el vídeo.' : 'Lo has desmentido tantas veces que ahora lo cree todavía más gente.'); }
      const coste = costeDemanda(mundo), gana = azar.ocurre(conSuerte(mundo, cierto ? 0.12 : 0.62)), cobra = gana ? Math.round((coste * (2.5 + famaDe(mundo) / 12)) / 100) * 100 : 0;
      ctx.emitir('dinero.mueve', { concepto: 'Demanda por un rumor', importe: cobra - coste });
      mover(ctx, gana ? 1.5 : -3, gana ? 2 : -2);
      cuenta(ctx, gana ? `Has ganado la demanda. Han publicado la rectificación en la última página, muy pequeña, y te pagan ${enMoneda(mundo, cobra)}.` : 'Has perdido la demanda. Lo que era un rumor ahora consta en un juzgado.');
    },
  },
};
