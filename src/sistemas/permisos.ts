/** Siendo menor, para apuntarse a algo hay que pedir permiso en casa. También se puede pedir un instrumento, una bici o lo que haga falta para practicar. */
import { AFICIONES, aficionPorId } from '../datos/aficiones';
import { HOLGURAS } from '../datos/cuna';
import type { DeporteId } from '../datos/deportes/deportes';
import { deportePorId } from '../datos/deportes/deportes';
import { haceFalta, hayClases, paraPracticar, PELIGRO, pidePermiso, PRESUPUESTO, unMaterial } from '../datos/material';
import { enLaTiendaDe, TIENDA, type FichaObjeto } from '../datos/objetos';
import { VARIANTES } from '../datos/variantes';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { estaPreso } from './ausencia';
import { hacer } from './energia';
import { limitar } from './salud';
import { enMoneda } from './textos';
import { mundial } from './lugar';
import { tuMaterial } from './material';
import { vinculoCon } from './vinculos';

export interface Permiso { anio: number; dado: boolean; /** Te dejan si apruebas el curso. */ siAprueba?: true }
declare module '../motor/tipos' {
  interface DatosSistemas {
    permisos: {
      /** Por afición, o `clases:…` si solo hacía falta para las clases. */
      de: Record<string, Permiso>;
      /** Lo último que has pedido que te compren. `ficha`: te lo darán por tu cumpleaños o en Navidad. */
      regalo: { anio: number; aficion: string; estilo?: string; sale: 'si' | 'luego' | 'no'; ficha?: string; siAprueba?: true } | null;
    };
  }
  interface Eventos {
    'permiso.pedir': { clave: string };
    'permiso.regalo': { aficion: string; estilo?: string };
  }
}

const EDAD_PEDIR = 5;
const esMenor = (mundo: Mundo) => edadDe(mundo, protagonista(mundo)) < 18;
/** Quién decide en casa. */
const deciden = (mundo: Mundo) => protagonista(mundo).progenitores.filter((id) => !persona(mundo, id).fallecimiento);
const aficionDe = (clave: string) => clave.replace(/^clases:/, '').split(':')[0]!;

/** Con qué nombre se guarda el permiso que pide algo, o nada si no hace falta ninguno. */
export function clavePermiso(aficion: string, como?: string, estilo?: string): string | null {
  return pidePermiso(aficion) ? aficion : como === 'clases' && hayClases(aficion) ? `clases:${aficion}${aficion === 'musica' && estilo ? `:${estilo}` : ''}` : null;
}
/** Apuntarse a un club pide lo mismo que su afición, o que sus clases. */
export const claveDeporte = (id: DeporteId) => clavePermiso(deportePorId(id).aficiones[0]!, 'clases')!;
export const permisoDe = (mundo: Mundo, clave: string): Permiso | undefined => mundo.datos.permisos.de[clave] ?? mundo.datos.permisos.de[aficionDe(clave)];
export const tienePermiso = (mundo: Mundo, clave: string) => !!permisoDe(mundo, clave)?.dado;

/** Por qué todavía no puedes, si depende de tu familia. */
export function faltaPermiso(mundo: Mundo, clave: string | null): string | null {
  if (!clave || !esMenor(mundo) || estaPreso(mundo, mundo.protagonistaId)) return null;
  const p = permisoDe(mundo, clave);
  return p?.dado ? null : p?.siAprueba ? 'Te dejan si apruebas el curso' : p?.anio === mundo.anio ? 'En casa te han dicho que no. Podrás volver a pedirlo el año que viene' : 'Tienes que pedir permiso en casa';
}

/** Lo que le cuesta a tu familia en un año, en precios de España. */
const cuesta = (clave: string) => Math.max(clave.startsWith('clases:') ? 60 : 0, aficionPorId(aficionDe(clave)).coste);
/** Lo que ya pagan por ti. */
const pagan = (mundo: Mundo) => Object.entries(mundo.datos.permisos.de).filter(([, p]) => p.dado).reduce((n, [k]) => n + cuesta(k), 0);
export const cabeEnCasa = (mundo: Mundo, clave: string) => { const { tope } = HOLGURAS[mundo.datos.cuna.holgura], c = cuesta(clave); return c <= tope * 1.25 && pagan(mundo) + c <= tope * 2.6; };

/** La nota del último curso. */
export const ultimaNota = (mundo: Mundo): number | null => mundo.datos.estudios.curso?.ultima ?? mundo.datos.estudios.curso?.notas.at(-1) ?? mundo.datos.estudios.logros.at(-1)?.nota ?? null;
/** Lo que pesa cómo os lleváis y cómo vas en los estudios. */
function animoEnCasa(mundo: Mundo): number {
  const v = deciden(mundo).map((id) => vinculoCon(mundo, id)).filter((x) => x !== undefined), nota = ultimaNota(mundo);
  const bien = v.length ? v.reduce((n, x) => n + x.trato.confianza * 0.4 + x.cercania * 0.6 - x.trato.roce * 0.5, 0) / v.length : 55;
  return (bien - 58) / 95 + (nota === null ? 0 : limitar((nota - 6) * 0.07, -0.25, 0.18));
}
/** Cuenta el dinero que hay en casa, cómo os lleváis, tus notas y lo peligroso que sea. */
export function probabilidadPermiso(mundo: Mundo, clave: string): number {
  if (!cabeEnCasa(mundo, clave)) return 0;
  const { tope } = HOLGURAS[mundo.datos.cuna.holgura], c = cuesta(clave), edad = edadDe(mundo, protagonista(mundo)), peligro = PELIGRO[aficionDe(clave)] ?? 0;
  const muchas = Object.values(mundo.datos.permisos.de).filter((p) => p.dado).length;
  return limitar(0.7 + animoEnCasa(mundo) + (c <= tope * 0.45 ? 0.1 : c <= tope ? 0 : -0.2) - peligro * (edad < 14 ? 1.6 : 1.3) - Math.max(0, muchas - 2) * 0.12, 0.05, 0.95);
}
const sinPedir = (mundo: Mundo): string | null => {
  const yo = protagonista(mundo), edad = edadDe(mundo, yo);
  return yo.fallecimiento ? 'Esta vida ha terminado' : edad >= 18 ? 'Ya decides tú' : edad < EDAD_PEDIR ? `Podrás pedirlo a los ${EDAD_PEDIR} años` : estaPreso(mundo, yo.id) ? 'En el centro no puedes' : mundo.datos.sucesos.pendiente ? 'Antes tienes que tomar la decisión pendiente' : null;
};
export function motivoNoPedir(mundo: Mundo, clave: string): string | null {
  const p = permisoDe(mundo, clave), [desde] = aficionPorId(aficionDe(clave)).edad;
  return sinPedir(mundo) ?? (edadDe(mundo, protagonista(mundo)) < desde ? `A partir de los ${desde} años` : p?.dado ? 'Ya te dejan' : p?.siAprueba || p?.anio === mundo.anio ? faltaPermiso(mundo, clave) : null);
}

// ---------- Que te lo compren ----------

/** Los modelos que valen, del más barato al más caro. */
const modelos = (mundo: Mundo, aficion: string, estilo?: string): FichaObjeto[] =>
  enLaTiendaDe([...new Set(TIENDA.filter((o) => { const p = paraPracticar(o); return p?.aficion === aficion && (!estilo || p.estilo === estilo); }).map((o) => o.pinta![0]))], mundo.anio, mundo.semilla);
/** El mejor que pueden pagar sin pasarse: uno para empezar, salvo que haya dinero de sobra. */
export function loQuePueden(mundo: Mundo, aficion: string, estilo?: string): FichaObjeto | null {
  const { holgura } = mundo.datos.cuna, hay = modelos(mundo, aficion, estilo).filter((o) => o.precio <= PRESUPUESTO[holgura]);
  return (holgura === 'holgada' ? hay.at(Math.min(1, hay.length - 1)) : hay[0]) ?? null;
}
export function probabilidadRegalo(mundo: Mundo, aficion: string, estilo?: string): number {
  const f = loQuePueden(mundo, aficion, estilo);
  return f ? limitar(0.72 + animoEnCasa(mundo) - (f.precio / PRESUPUESTO[mundo.datos.cuna.holgura]) * 0.25, 0.08, 0.95) : 0;
}
export function motivoNoPedirRegalo(mundo: Mundo, aficion: string, estilo?: string): string | null {
  const r = mundo.datos.permisos.regalo;
  return sinPedir(mundo) ?? (edadDe(mundo, protagonista(mundo)) < aficionPorId(aficion).edad[0] ? `A partir de los ${aficionPorId(aficion).edad[0]} años` : tuMaterial(mundo, aficion, estilo).length ? 'Ya lo tienes'
    : r?.ficha && r.anio <= mundo.anio ? (r.siAprueba ? 'Te lo darán si apruebas el curso' : r.aficion === aficion && r.estilo === estilo ? 'Te lo han prometido para tu cumpleaños' : 'Ya te han prometido otra cosa') : r?.anio === mundo.anio ? 'Este año ya has pedido algo así en casa' : null);
}
function entregar(ctx: Contexto, f: FichaObjeto) {
  const d = ctx.mundo.datos.bienes, precio = mundial(ctx.mundo, f.precio);
  d.objetos.push({ id: d.siguiente++, ficha: f.id, valor: precio, compra: precio, desde: ctx.mundo.anio, estado: 100, regalo: 'casa' });
}

const enTexto = (clave: string) => { const a = aficionDe(clave), v = clave.split(':')[2], f = aficionPorId(a); return clave.startsWith('clases:') ? `clases de ${(v ? VARIANTES.musica!.find((x) => x.id === v)!.nombre : a === 'musica' ? 'música' : f.nombre).toLowerCase()}` : f.hacer; };
const SI = ['Te han dicho que sí antes de que terminaras la frase.', 'Se han mirado, han hecho cuentas y te han dicho que sí.', 'Te dejan, con una condición: si lo empiezas, no lo dejas a los dos días.'];
const NO_DINERO = ['Este año no se lo pueden permitir. Te lo han dicho con pena.', 'Han hecho cuentas en un papel y no salen. No es por ti.'];
const NO_PELIGRO = ['Ni hablar: les parece demasiado peligroso.', 'Han buscado vídeos de accidentes antes de contestarte. Es que no.'];
const NO = ['Te han dicho que no, y que ya lo hablaréis el año que viene.', 'La respuesta ha sido «ya veremos», que en tu casa quiere decir que no.'];
const SI_APRUEBAS = ['Te dejan, pero solo si apruebas todo este curso.', 'Han puesto una condición: primero, las notas.'];

/** Va detrás de `cuna` y de los estudios: necesita saber qué dinero hay y qué notas has sacado. */
export const permisos: Sistema = {
  id: 'permisos',
  propio: true,
  iniciar: ({ mundo }) => void (mundo.datos.permisos = { de: {}, regalo: null }),

  anual(ctx) {
    const { mundo, azar } = ctx, d = mundo.datos.permisos, yo = protagonista(mundo), personas = deciden(mundo);
    if (yo.fallecimiento) return;
    const edad = edadDe(mundo, yo), nota = ultimaNota(mundo), enElAire = mundo.datos.estudios.curso?.recupera !== undefined, contar = (texto: string) => ctx.emitir('diario.anotar', { texto, personas, tipo: 'familia' });
    if (edad >= 18) { d.de = {}; if (!d.regalo?.ficha) d.regalo = null; }
    // Lo prometido: por el cumpleaños o en Navidad.
    const r = d.regalo;
    if (r?.ficha && r.anio < mundo.anio && !(r.siAprueba && enElAire)) {
      const f = TIENDA.find((o) => o.id === r.ficha)!;
      if (r.siAprueba && nota !== null && nota < 5) contar(`Te habían prometido ${unMaterial(r.aficion, r.estilo)} si aprobabas. Con esas notas, tendrá que esperar.`);
      else { entregar(ctx, f); ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: 7 }); contar(`${azar.elegir(['Por tu cumpleaños te han regalado', 'En Navidad había un paquete enorme con tu nombre:'])} ${unMaterial(r.aficion, r.estilo)}. Lo tienes en «Patrimonio».`); }
      d.regalo = null;
    }
    if (edad >= 18) return;
    // Lo que antes pedía permiso y ya no, o solo para las clases.
    for (const [k, p] of Object.entries(d.de)) {
      const a = aficionDe(k);
      if (k === a ? pidePermiso(a) : hayClases(a)) continue;
      delete d.de[k];
      if (k === a && hayClases(a)) d.de[`clases:${a}`] ??= p;
    }
    for (const [clave, p] of Object.entries(d.de)) if (p.siAprueba && p.anio < mundo.anio && !enElAire) {
      if (nota === null || nota >= 5) { d.de[clave] = { anio: mundo.anio, dado: true }; ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: 4 }); contar(`Has aprobado, y en casa cumplen lo que dijeron: ya puedes ir a ${enTexto(clave).replace(/^clases/, 'las clases')}.`); }
      else { delete d.de[clave]; contar(`No has aprobado, así que en casa no te dejan ir a ${enTexto(clave).replace(/^clases/, 'las clases')}. Podrás volver a pedirlo.`); }
    }
    // Un permiso se puede perder: por las notas o porque en casa ya no llega.
    const suelto = Object.entries(d.de).filter(([k, p]) => p.dado && p.anio < mundo.anio && !(mundo.datos.atleta.deporte && claveDeporte(mundo.datos.atleta.deporte) === k)).map(([k]) => k), { tope } = HOLGURAS[mundo.datos.cuna.holgura];
    const caro = suelto.filter((k) => cuesta(k) > tope * 1.6).sort((a, b) => cuesta(b) - cuesta(a))[0], quita = caro && azar.ocurre(0.5) ? caro : nota !== null && nota < 5 && !enElAire && suelto.length && azar.ocurre(0.4) ? azar.elegir(suelto) : null;
    if (quita) {
      d.de[quita] = { anio: mundo.anio, dado: false };
      ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: -4 });
      contar(quita === caro ? `En casa hay que recortar, y este año no pueden pagarte ${enTexto(quita).startsWith('clases') ? `las ${enTexto(quita)}` : `lo de ${enTexto(quita)}`}.` : `Con esas notas, en casa te han quitado ${enTexto(quita).startsWith('clases') ? `las ${enTexto(quita)}` : `lo de ${enTexto(quita)}`}. El año que viene podrás volver a pedirlo.`);
    }
    // Sin pedir nada, a veces aciertan: el instrumento que tocas con uno prestado, o la primera bici.
    if (d.regalo || edad < 6) return;
    const toca = VARIANTES.musica!.find((v) => (mundo.datos.ocio.niveles[`musica:${v.id}`] ?? 0) >= 10 && !tuMaterial(mundo, 'musica', v.id).length), bici = edad >= 8 && edad <= 11 && !tuMaterial(mundo, 'ciclismo').length;
    const quiere = toca && azar.ocurre(0.3) ? ({ aficion: 'musica', estilo: toca.id } as const) : bici && azar.ocurre(0.14) ? { aficion: 'ciclismo', estilo: undefined } : null, f = quiere && loQuePueden(mundo, quiere.aficion, quiere.estilo);
    if (quiere && f) { entregar(ctx, f); ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: 7 }); contar(`${azar.elegir(['Por tu cumpleaños te han regalado', 'En Navidad te han sorprendido con'])} ${unMaterial(quiere.aficion, quiere.estilo)}. No lo habías pedido.`); }
  },

  escucha: {
    'permiso.pedir'(ctx, { clave }) {
      const { mundo, azar } = ctx, motivo = motivoNoPedir(mundo, clave), a = aficionDe(clave), nota = ultimaNota(mundo);
      if (motivo || !AFICIONES.some((x) => x.id === a)) throw new Error(motivo ?? 'Eso no se puede pedir');
      const p = probabilidadPermiso(mundo, clave), dado = azar.ocurre(p), condicion = !dado && p > 0 && nota !== null && nota < 7 && azar.ocurre(0.5);
      hacer(ctx, { clave: `permiso:${clave}` });
      mundo.datos.permisos.de[clave] = { anio: mundo.anio, dado, ...(condicion && { siAprueba: true as const }) };
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: dado ? 4 : condicion ? 0 : -2 });
      ctx.emitir('diario.anotar', { personas: deciden(mundo), tipo: 'familia', texto: `Has pedido en casa que te dejen ir a ${enTexto(clave)}. ${azar.elegir(dado ? SI : condicion ? SI_APRUEBAS : !p ? NO_DINERO : (PELIGRO[a] ?? 0) >= 0.2 ? NO_PELIGRO : NO)}` });
    },

    'permiso.regalo'(ctx, { aficion, estilo }) {
      const { mundo, azar } = ctx, motivo = haceFalta(aficion) ? motivoNoPedirRegalo(mundo, aficion, estilo) : 'Para eso no hace falta nada', nota = ultimaNota(mundo);
      if (motivo) throw new Error(motivo);
      const f = loQuePueden(mundo, aficion, estilo), p = probabilidadRegalo(mundo, aficion, estilo), dado = azar.ocurre(p), condicion = !dado && !!f && nota !== null && nota < 7 && azar.ocurre(0.45), ahora = dado && azar.ocurre(0.5), que = unMaterial(aficion, estilo);
      hacer(ctx, { clave: `permiso:regalo:${aficion}` });
      mundo.datos.permisos.regalo = { anio: mundo.anio, aficion, ...(estilo && { estilo }), sale: ahora ? 'si' : dado || condicion ? 'luego' : 'no', ...((condicion || (dado && !ahora)) && { ficha: f!.id }), ...(condicion && { siAprueba: true as const }) };
      if (ahora) entregar(ctx, f!);
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: ahora ? 6 : dado ? 3 : condicion ? 0 : -2 });
      ctx.emitir('diario.anotar', { personas: deciden(mundo), tipo: 'familia', texto: `Has pedido en casa ${que}. ${ahora ? `¡Te han dicho que sí! ${f!.nombre}, de ${enMoneda(mundo, mundial(mundo, f!.precio))}. Lo tienes en «Patrimonio».` : dado ? 'Te han dicho que sí, pero para tu cumpleaños.' : condicion ? 'Te lo compran si apruebas todo este curso.' : f ? azar.elegir(NO) : 'Cuesta más de lo que se pueden permitir.'}` });
    },
  },
};
