/** Trabajar desde casa y que tu empresa te mande a otra ciudad o a otro país. */
import { DESDE_CASA } from '../datos/condiciones';
import { oficioPorId } from '../datos/oficios';
import { ciudadPorId, PAISES, paisPorId } from '../datos/paises';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { aparte, azarDe } from './aparte';
import { motivoAusente } from './ausencia';
import { hacer, motivoNoHacer, type Requisitos } from './energia';
import { teAfecta } from './normas';
import { nombrePuesto, sueldoDe } from './ocupaciones';
import { conDestino, dominio, planMudanza, type ModoPareja } from './residencia';
import { limitar } from './salud';
import { conSuerte } from './suerte';
import type { MiEmpleo } from './trabajo';
import { conPapel, vinculoCon } from './vinculos';

declare module '../motor/tipos' {
  interface DatosSistemas { destinos?: { /** Lo que te propone tu empresa. */ propone: { ciudadId: string; sueldo: number } | null; /** Lo que no se pierde al mudarte con tu empresa. */ conserva: Pick<MiEmpleo, 'desde' | 'fijo' | 'rendimiento' | 'solidez' | 'ventajas'> | null; tregua: number } }
  interface Eventos { 'destino.casa': { cuanto: 'casa' | 'remoto' | 'oficina' }; 'destino.pedir': Record<string, never> }
}
const datos = (mundo: Mundo) => (mundo.datos.destinos ??= { propone: null, conserva: null, tregua: 0 });
const jefeDe = (mundo: Mundo) => conPapel(mundo, 'jefe')[0];
const trato = (mundo: Mundo) => { const j = jefeDe(mundo); return j ? (vinculoCon(mundo, j)!.cercania - 40) / 200 : 0; };
export const modoCasa = (e: MiEmpleo): 'oficina' | 'casa' | 'remoto' => (e.ventajas.includes('remoto') ? 'remoto' : e.ventajas.includes('casa') ? 'casa' : 'oficina');

const CASA: Requisitos = { clave: 'destino:casa', energia: 3, porAnio: 1 }, FUERA: Requisitos = { clave: 'destino:fuera', energia: 4, porAnio: 1 };
const empleoFijo = (mundo: Mundo): MiEmpleo | string => {
  const e = mundo.datos.trabajo.empleo;
  if (!e || e.jornada === 'verano') return 'No tienes trabajo';
  const o = oficioPorId(e.oficio);
  return o.aparte || o.oposicion ? 'Tu puesto lo marcan las normas' : motivoAusente(mundo) ?? (mundo.datos.sucesos.pendiente ? 'Antes tienes que tomar la decisión pendiente' : e);
};
export function motivoNoCasa(mundo: Mundo, cuanto: 'casa' | 'remoto' | 'oficina'): string | null {
  const e = empleoFijo(mundo);
  if (typeof e === 'string') return e;
  if (modoCasa(e) === cuanto) return 'Ya trabajas así';
  if (cuanto === 'oficina') return null;
  if (!DESDE_CASA.has(oficioPorId(e.oficio).sector)) return 'Tu trabajo no se puede hacer desde casa';
  if (cuanto === 'remoto' && mundo.anio - e.desde < 1) return 'Acabas de llegar: espera un año';
  return motivoNoHacer(mundo, CASA);
}
export const probabilidadCasa = (mundo: Mundo, cuanto: 'casa' | 'remoto') => { const e = mundo.datos.trabajo.empleo!; return limitar((cuanto === 'casa' ? 0.62 : 0.38) + (modoCasa(e) === 'casa' ? 0.12 : 0) + (e.rendimiento - 55) / 130 + trato(mundo), 0.06, 0.95); };

const DESDE = 2;
export function motivoNoTraslado(mundo: Mundo): string | null {
  const e = empleoFijo(mundo);
  if (typeof e === 'string') return e;
  if (edadDe(mundo, protagonista(mundo)) < 20 || e.jornada !== 'completa') return 'Solo con jornada completa';
  if (mundo.anio - e.desde < DESDE) return 'Necesitas dos años en la empresa';
  return motivoNoHacer(mundo, FUERA);
}
export const probabilidadTraslado = (mundo: Mundo) => { const e = mundo.datos.trabajo.empleo!; return limitar(0.35 + (e.rendimiento - 50) / 110 + trato(mundo) - (e.solidez < 35 ? 0.2 : 0), 0.05, 0.9); };

/** A dónde te mandarían: casi siempre dentro del país; fuera, si te entiendes con la gente. */
function sortearDestino(ctx: Contexto): { ciudadId: string; sueldo: number } | null {
  const { mundo, azar } = ctx, yo = protagonista(mundo), e = mundo.datos.trabajo.empleo!, aqui = paisPorId(yo.paisId).ciudades.filter((c) => c.id !== yo.ciudadId);
  const fuera = teAfecta(mundo, 'cerrado') ? [] : PAISES.filter((p) => p.id !== yo.paisId && dominio(mundo, p.idioma) >= 35 && p.sueldos >= paisPorId(yo.paisId).sueldos * 0.45);
  const ciudades = fuera.length && (!aqui.length || azar.ocurre(0.45)) ? azar.elegir(fuera).ciudades : aqui;
  if (!ciudades.length) return null;
  const c = azar.elegir(ciudades), pais = paisPorId(c.paisId), plan = sueldoDe(azar, oficioPorId(e.oficio), e.puesto, pais, c);
  return { ciudadId: c.id, sueldo: Math.round(Math.max(c.paisId === yo.paisId ? e.sueldo * 1.12 : 0, plan * 1.18) / 10) * 10 };
}
function proponer(ctx: Contexto): boolean {
  const { mundo } = ctx, x = sortearDestino(ctx), e = mundo.datos.trabajo.empleo!;
  if (!x) return false;
  datos(mundo).propone = x;
  datos(mundo).tregua = mundo.anio + 4;
  const c = ciudadPorId(x.ciudadId), pais = paisPorId(c.paisId), fuera = pais.id !== protagonista(mundo).paisId, plan = planMudanza(mundo, x.ciudadId, 'trabajo', true), p = plan.pareja, nombre = p && persona(mundo, p.id).nombre;
  ctx.emitir('decision.plantear', {
    origen: 'destinos', sucesoId: 'traslado', espera: true, ...(p && { personaId: p.id }),
    texto: `${e.empresa} quiere mandarte a su oficina de ${c.nombre}${fuera ? `, en ${pais.nombre}` : ''}. Seguirías como ${nombrePuesto(e.oficio, e.puesto, protagonista(mundo)).toLowerCase()}, con un sueldo de ${conDestino(pais, x.sueldo)} al año. La empresa paga la mudanza.`,
    opciones: [
      ...(p ? [{ id: 'juntos', texto: `Irte con ${nombre}`, ...(!p.acepta && { no: `${nombre} no quiere irse` }) }, { id: 'distancia', texto: `Irte y seguir a distancia con ${nombre}` }] : [{ id: 'siPuede', texto: 'Hacer las maletas' }]),
      { id: 'no', texto: 'Quedarte donde estás' },
    ],
  });
  return true;
}

export const destinos: Sistema = {
  id: 'destinos', propio: true,
  iniciar: ({ mundo }) => void delete mundo.datos.destinos,
  anual(real) {
    const { mundo } = real, e = mundo.datos.trabajo.empleo;
    if (!e || protagonista(mundo).fallecimiento) return;
    if (modoCasa(e) === 'remoto') for (const id of conPapel(mundo, 'trabajo')) real.emitir('vinculo.cambia', { personaId: id, cercania: -2 });
    if (motivoNoTraslado(mundo) !== null || mundo.anio < (mundo.datos.destinos?.tregua ?? 0) || edadDe(mundo, protagonista(mundo)) > 58) return;
    if (azarDe(mundo, 'destino:empresa').ocurre(0.045 + Math.max(0, e.rendimiento - 60) / 900)) proponer(aparte(real, 'destino:sitio'));
  },
  escucha: {
    'destino.casa'(ctx, { cuanto }) {
      const { mundo, azar } = ctx, no = motivoNoCasa(mundo, cuanto), e = mundo.datos.trabajo.empleo;
      if (no || !e) throw new Error(no ?? 'No tienes trabajo');
      const poner = () => { e.ventajas = [...e.ventajas.filter((v) => v !== 'casa' && v !== 'remoto'), ...(cuanto === 'oficina' ? [] : [cuanto])]; };
      if (cuanto === 'oficina') { poner(); return ctx.emitir('diario.anotar', { texto: 'Has vuelto a la oficina. Tu silla ya no estaba donde la dejaste.', menor: true }); }
      const p = probabilidadCasa(mundo, cuanto), jefe = jefeDe(mundo);
      hacer(ctx, CASA);
      if (!azar.ocurre(conSuerte(mundo, p))) {
        if (jefe) ctx.emitir('vinculo.cambia', { personaId: jefe, cercania: -2 });
        ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: -2 });
        return ctx.emitir('diario.anotar', { texto: cuanto === 'casa' ? 'Has pedido trabajar algunos días desde casa. «Aquí nos gusta vernos las caras», te han dicho.' : 'Has pedido trabajar siempre desde casa. De momento, no.', menor: true });
      }
      poner();
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 5 });
      ctx.emitir('estres.cambia', { puntos: -4 });
      ctx.emitir('diario.anotar', { texto: cuanto === 'casa' ? 'Puedes trabajar varios días a la semana desde casa. El primero lo has hecho en zapatillas.' : 'Desde ahora trabajas siempre desde casa. Puedes vivir donde quieras sin dejar tu empleo.', importante: cuanto === 'remoto' });
    },
    'destino.pedir'(ctx) {
      const { mundo, azar } = ctx, no = motivoNoTraslado(mundo);
      if (no) throw new Error(no);
      const p = probabilidadTraslado(mundo);
      hacer(ctx, FUERA);
      if (azar.ocurre(conSuerte(mundo, p)) && proponer(ctx)) return;
      ctx.emitir('diario.anotar', { texto: 'Has pedido un traslado a otra oficina. Ahora mismo no hay ningún sitio libre.', menor: true });
    },
    'decision.respondida'(ctx, { origen, opcionId }) {
      const { mundo } = ctx, x = mundo.datos.destinos?.propone, e = mundo.datos.trabajo.empleo;
      if (origen !== 'destinos') return;
      if (x) datos(mundo).propone = null;
      if (!x || !e) return;
      if (opcionId === 'no') { ctx.emitir('trabajo.rinde', { puntos: -2 }); return ctx.emitir('diario.anotar', { texto: `Has dicho que no a ${ciudadPorId(x.ciudadId).nombre}. Han mandado a otra persona.`, menor: true }); }
      datos(mundo).conserva = { desde: e.desde, fijo: e.fijo, rendimiento: e.rendimiento, solidez: e.solidez, ventajas: e.ventajas.filter((v) => v !== 'remoto') };
      ctx.emitir('residencia.fichar', { ciudadId: x.ciudadId, pareja: opcionId as ModoPareja, oferta: { oficio: e.oficio, puesto: e.puesto, empresa: e.empresa, sueldo: x.sueldo } });
    },
    'residencia.cambia'(ctx) { const { mundo } = ctx, c = mundo.datos.destinos?.conserva; if (!c) return; datos(mundo).conserva = null; ctx.emitir('trabajo.ficha', c); },
  },
};
