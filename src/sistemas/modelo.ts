/** Trabajar de modelo: una agencia, castings, marcas que pagan más o menos y, con el tiempo, un nombre propio. */
import { AGENCIAS, agenciaPorId, CIUDADES_MODA, MARCAS_MODA, TRABAJOS_MODELO, type Agencia, type TrabajoModelo } from '../datos/escena';
import { edadDe, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { aparienciaDe } from './apariencia';
import { caracterDe } from './caracter';
import { hacer, motivoNoHacer, type Requisitos } from './energia';
import { aqui, redondo, renta } from './lugar';
import { fijo, limpiarTitulo } from './obras';
import { limitar } from './salud';
import { conSuerte } from './suerte';
import { enMoneda } from './textos';
import { motivoAusente } from './ausencia';
import { motivoProfesion } from './normas';
import { seDedica } from './vocacion';

export interface Modelo {
  agencia: string | null;
  /** Lo que te buscan las marcas, de 0 a 100. */
  cache: number;
  trabajos: { anio: number; tipo: TrabajoModelo; marca: string; paga: number }[];
  imagen: { marca: string; hasta: number; paga: number } | null;
  propia: { nombre: string; desde: number; exito: number } | null;
}
declare module '../motor/tipos' {
  interface Eventos {
    'modelo.agencia': { id: string };
    'modelo.casting': { tipo: TrabajoModelo };
    'modelo.marca': { nombre: string };
  }
}
const datos = (mundo: Mundo) => mundo.datos.escena.modelo;
export const cuerpoDe = (mundo: Mundo) => ({ apariencia: aparienciaDe(mundo, mundo.protagonistaId), fisico: Math.round(caracterDe(mundo, mundo.protagonistaId).atributos.fisico) });
/** A partir de los 40 llaman menos, salvo las campañas para gente de tu edad. */
const porEdad = (mundo: Mundo) => limitar(1 - Math.max(0, edadDe(mundo, protagonista(mundo)) - 38) * 0.05, 0.25, 1);

const REQ_AGENCIA = (id: string): Requisitos => ({ clave: `modelo:agencia:${id}`, energia: 4, edad: [18, 90] });
export function motivoNoAgencia(mundo: Mundo, a: Agencia): string | null {
  const { apariencia, fisico } = cuerpoDe(mundo);
  return (datos(mundo).agencia === a.id ? 'Es tu agencia' : null) ?? motivoAusente(mundo) ?? motivoProfesion(mundo, 'modelo') ?? (edadDe(mundo, protagonista(mundo)) < 18 ? 'A partir de los 18 años' : apariencia < a.apariencia - 8 ? `Piden ${a.apariencia} de apariencia` : fisico < a.fisico - 10 ? `Piden ${a.fisico} de forma física` : null) ?? motivoNoHacer(mundo, REQ_AGENCIA(a.id));
}
export function probabilidadAgencia(mundo: Mundo, a: Agencia): number {
  const { apariencia, fisico } = cuerpoDe(mundo);
  return limitar((0.5 + (apariencia - a.apariencia) / 26 + (fisico - a.fisico) / 90 + datos(mundo).cache / 260) * (0.35 + porEdad(mundo) * 0.65), 0.03, 0.94);
}
export const reqCasting = (tipo: TrabajoModelo): Requisitos => ({ clave: `modelo:${tipo}`, energia: TRABAJOS_MODELO[tipo].energia, porAnio: tipo === 'catalogo' ? 3 : tipo === 'pasarela' ? 2 : 1, edad: [18, 95] });
/** La marca que busca a alguien este año para cada trabajo. */
export function marcaDe(mundo: Mundo, tipo: TrabajoModelo) {
  const n = datos(mundo).cache, hay = MARCAS_MODA.filter((m) => m[2] <= n + 6), i = Math.max(0, hay.length - 1 - fijo(mundo, `moda:${tipo}:${mundo.anio}`).entero(0, 3));
  return hay[i]!;
}
export const pagaCasting = (mundo: Mundo, tipo: TrabajoModelo) => { const a = datos(mundo).agencia; return redondo(renta(mundo, TRABAJOS_MODELO[tipo].paga) * (0.6 + marcaDe(mundo, tipo)[3] * 0.4) * (0.7 + datos(mundo).cache / 90) * (a ? 1 - agenciaPorId(a).parte : 1)); };
export function probabilidadCasting(mundo: Mundo, tipo: TrabajoModelo): number {
  const { apariencia, fisico } = cuerpoDe(mundo), t = TRABAJOS_MODELO[tipo], a = datos(mundo).agencia;
  return limitar((t.base + (apariencia - 62) / 95 + (fisico - 50) / 260 + (datos(mundo).cache - t.cache) / 190 + (a ? (agenciaPorId(a).mano - 1) * 0.06 : 0)) * (tipo === 'madurez' ? 1 : porEdad(mundo)), 0.04, 0.93);
}
export function motivoNoCasting(mundo: Mundo, tipo: TrabajoModelo): string | null {
  const t = TRABAJOS_MODELO[tipo], edad = edadDe(mundo, protagonista(mundo));
  return (!datos(mundo).agencia ? 'Necesitas una agencia' : tipo === 'madurez' && edad < 42 ? 'A partir de los 42 años' : datos(mundo).cache < t.cache ? 'Todavía te conocen pocas marcas' : null) ?? motivoAusente(mundo) ?? motivoNoHacer(mundo, reqCasting(tipo));
}
export const costeMarca = (mundo: Mundo) => aqui(mundo, 32_000);
const REQ_MARCA = (mundo: Mundo): Requisitos => ({ clave: 'modelo:marca', energia: 12, edad: [21, 90], coste: costeMarca(mundo) });
export const motivoNoMarca = (mundo: Mundo) => (datos(mundo).propia ? 'Ya tienes tu marca' : datos(mundo).cache < 50 ? 'Antes tiene que conocerte más gente en la moda' : null) ?? motivoNoHacer(mundo, REQ_MARCA(mundo));

const nota = (ctx: Contexto, texto: string, importante = false) => ctx.emitir('diario.anotar', { texto, importante });
const sube = (mundo: Mundo, n: number) => { const d = datos(mundo); d.cache = Math.round(limitar(d.cache + (n > 0 ? n * (1.1 - d.cache / 130) : n)) * 10) / 10; };

export const modelo: Sistema = {
  id: 'modelo',
  anual(ctx) {
    const { mundo, azar } = ctx, d = mundo.datos.escena?.modelo, yo = protagonista(mundo);
    if (!d || yo.fallecimiento) return;
    if (d.propia) {
      const gana = redondo(renta(mundo, 30_000) * d.propia.exito * (0.4 + d.cache / 70) * 0.9 ** Math.max(0, mundo.anio - d.propia.desde - 4));
      if (gana < renta(mundo, 4000)) { nota(ctx, `${d.propia.nombre} cierra. Quedan tres cajas de camisetas en el pasillo.`, true); d.propia = null; }
      else ctx.emitir('dinero.mueve', { concepto: 'Tu marca de moda', importe: gana });
    }
    if (d.imagen) {
      ctx.emitir('dinero.mueve', { concepto: `Imagen de ${d.imagen.marca}`, importe: d.imagen.paga });
      if (mundo.anio >= d.imagen.hasta) { nota(ctx, `Ha terminado tu contrato como imagen de ${d.imagen.marca}. Te han dejado quedarte la ropa.`); d.imagen = null; }
    }
    if (!d.agencia) return;
    if (!d.trabajos.some((t) => mundo.anio - t.anio <= 1)) sube(mundo, -5);
    if (edadDe(mundo, yo) >= 40) sube(mundo, -1.5);
    if (d.cache >= 55 && !d.imagen && !mundo.datos.sucesos.pendiente && azar.ocurre(0.3)) {
      const [marca, , , vale] = marcaDe(mundo, 'campana'), paga = redondo(renta(mundo, 22_000) * vale * (0.5 + d.cache / 120));
      ctx.emitir('decision.plantear', {
        origen: 'modelo', sucesoId: `imagen:${marca}:${paga}`, texto: `${marca} quiere que seas su imagen durante tres años. Pagan ${enMoneda(mundo, paga)} cada año.`,
        opciones: [{ id: 'si', texto: 'Firmar los tres años' }, { id: 'no', texto: 'Decir que no' }],
      });
    }
  },
  escucha: {
    'modelo.agencia'(ctx, { id }) {
      const { mundo, azar } = ctx, a = agenciaPorId(id), motivo = motivoNoAgencia(mundo, a);
      if (motivo) throw new Error(motivo);
      const puede = probabilidadAgencia(mundo, a), d = datos(mundo);
      hacer(ctx, REQ_AGENCIA(id));
      if (!azar.ocurre(conSuerte(mundo, puede))) { ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: -3 }); return nota(ctx, `Has ido a ${a.nombre}. Te han hecho cuatro fotos y te han dado las gracias en cuatro idiomas.`); }
      d.agencia = id;
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 7 });
      nota(ctx, `Te ha fichado ${a.nombre}. Se queda ${Math.round(a.parte * 100)} de cada 100 y te consigue los castings.`, true);
      if (!seDedica(mundo, 'modelo')) ctx.emitir('escena.dedicar', { a: 'modelo' });
    },
    'modelo.casting'(ctx, { tipo }) {
      const { mundo, azar } = ctx, motivo = motivoNoCasting(mundo, tipo), t = TRABAJOS_MODELO[tipo], d = datos(mundo), yo = mundo.protagonistaId;
      if (motivo) throw new Error(motivo);
      const [marca] = marcaDe(mundo, tipo), paga = pagaCasting(mundo, tipo), puede = probabilidadCasting(mundo, tipo), rinde = hacer(ctx, reqCasting(tipo));
      if (!azar.ocurre(conSuerte(mundo, puede))) { ctx.emitir('persona.efecto', { personaId: yo, felicidad: -2 }); return nota(ctx, azar.elegir(t.mal).replace('{marca}', marca)); }
      d.trabajos = [...d.trabajos, { anio: mundo.anio, tipo, marca, paga }].slice(-40);
      sube(mundo, t.sube * rinde);
      ctx.emitir('dinero.mueve', { concepto: 'Trabajos de modelo', importe: paga });
      if (t.fama) ctx.emitir('popularidad.cambia', { personaId: yo, puntos: t.fama * rinde });
      ctx.emitir('persona.aprende', { personaId: yo, atributos: { carisma: 0.4 } });
      ctx.emitir('persona.efecto', { personaId: yo, felicidad: 4 });
      nota(ctx, `${azar.elegir(t.bien).replace('{marca}', marca).replace(/París|Milán/, (x) => (tipo === 'extranjero' ? azar.elegir(CIUDADES_MODA) : x))} Has cobrado ${enMoneda(mundo, paga)}.`);
      ctx.emitir('actividad.hecha', { clave: `modelo:${tipo}`, momentos: ['trabajo'] });
    },
    'modelo.marca'(ctx, { nombre }) {
      const { mundo, azar } = ctx, motivo = motivoNoMarca(mundo), n = limpiarTitulo(nombre).slice(0, 28);
      if (motivo) throw new Error(motivo);
      if (!n) throw new Error('Ponle un nombre a tu marca');
      const coste = costeMarca(mundo);
      hacer(ctx, REQ_MARCA(mundo));
      ctx.emitir('dinero.mueve', { concepto: 'Tu marca de moda', importe: -coste });
      const c = caracterDe(mundo, mundo.protagonistaId).atributos;
      datos(mundo).propia = { nombre: n, desde: mundo.anio, exito: Math.round(limitar(0.7 + (c.creatividad - 50) / 100 + azar.normal(0.35), 0.15, 2) * 100) / 100 };
      nota(ctx, `Has lanzado tu propia marca de moda: ${n}. La primera etiqueta la has cosido tú, y se nota.`, true);
    },
    'escena.dejar'(ctx, { a }) { if (a === 'modelo') { const d = datos(ctx.mundo); d.agencia = null; d.imagen = null; } },
    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) {
      if (origen !== 'modelo') return;
      const [, marca, paga] = sucesoId.split(':') as [string, string, string], d = datos(ctx.mundo);
      if (opcionId !== 'si') return nota(ctx, `Le has dicho que no a ${marca}. Tu agencia ha tenido que sentarse.`);
      d.imagen = { marca, hasta: ctx.mundo.anio + 3, paga: Number(paga) };
      sube(ctx.mundo, 6);
      ctx.emitir('popularidad.cambia', { personaId: ctx.mundo.protagonistaId, puntos: 5 });
      nota(ctx, `Eres la nueva imagen de ${marca}. Tu cara ocupa un edificio entero y desde abajo te ves la barbilla.`, true);
    },
  },
};
export { AGENCIAS, TRABAJOS_MODELO };
