import { pariente } from './aspecto';
import { culturaPorId, DOS_APELLIDOS } from '../datos/lugares/culturas';
import { ciudadPorId, paisPorId } from '../datos/paises';
import { FAMILIAS, type TipoFamilia } from '../datos/familia';
import { edadDe, persona } from '../motor/consultas';
import type { Contexto, Mundo, Persona, Sexo, Sistema } from '../motor/tipos';
import { completarVida } from './allegados';
import { aparienciaDe } from './apariencia';
import { caracterDe, compatibilidad, porRasgos } from './caracter';
import { ajusteVida, leyesDe } from './lugar';
import { apellidosDe, apellidosDePadres, apellidosDeUno, culturaDe, culturaPrincipal, sortearCultura } from './nombres';
import { probabilidadAnual } from './fertilidad';
import { dedicar } from './ocupaciones';
import { fuePadrastro, elOtro, grado, hijosDe, parejaActual, type Pareja, type TipoPareja } from './parentesco';
import { crearPersona, sortearSexo } from './personas';
import { edadDeMuerte, limitar } from './salud';
import { yaExisten, traer } from './pasado';
import { lazoEntre } from './sociedad';
import { AMIGO, esAutoridad, vinculoCon } from './vinculos';

declare module '../motor/tipos' {
  interface DatosSistemas {
    parejas: Pareja[];
  }
  interface OpcionesVida {
    /** Hermanos mayores al nacer. */
    hermanos?: number;
    /** Cómo es la familia en la que naces. */
    familia?: TipoFamilia;
    /** Si naces a la vez que alguien más. Sin este dato, lo decide el azar. */
    parto?: Parto;
  }
  interface Eventos {
    'familia.nace': { personaId: string };
    'pareja.empieza': { a: string; b: string };
    'pareja.avanza': { a: string; b: string; tipo: TipoPareja };
    'pareja.termina': { a: string; b: string; motivo: 'ruptura' | 'muerte'; tipo: TipoPareja };
  }
}

/** Familiares cuyos hijos se simulan. Los más lejanos no crean gente nueva, para que el mundo no crezca sin fin. */
const TIENEN_HIJOS = new Set(['0,0', '0,1', '0,2', '1,0', '1,1', '1,2', '2,1', '2,2']);

/** Tus amistades de verdad también forman familias con nombre y apellidos. */
const amigo = (mundo: Mundo, id: string) => { const v = vinculoCon(mundo, id); return !!v && v.cercania >= AMIGO && !v.vida; };
const formaFamilia = (mundo: Mundo, id: string) => TIENEN_HIJOS.has(grado(mundo, mundo.protagonistaId, id)?.join() ?? '') || amigo(mundo, id);

export function emparejar(ctx: Contexto, a: string, b: string, tipo: TipoPareja = 'noviazgo', desde = ctx.mundo.anio) {
  if (parejaActual(ctx.mundo, a) || parejaActual(ctx.mundo, b)) throw new Error('Alguien ya tiene pareja');
  ctx.mundo.datos.parejas.push({ a, b, tipo, desde, hasta: null });
}

export function avanzarPareja(ctx: Contexto, p: Pareja, tipo: TipoPareja) {
  p.tipo = tipo;
  ctx.emitir('pareja.avanza', { a: p.a, b: p.b, tipo });
}

export function terminarPareja(ctx: Contexto, p: Pareja, motivo: 'ruptura' | 'muerte') {
  p.hasta = ctx.mundo.anio;
  p.fin = motivo;
  ctx.emitir('pareja.termina', { a: p.a, b: p.b, motivo, tipo: p.tipo });
}

export function atrae(mundo: Mundo, quien: string, a: Persona): boolean {
  const { atraccion } = caracterDe(mundo, quien);
  return (atraccion === 'ambos' || atraccion === (a.sexo === 'hombre' ? 'hombres' : 'mujeres')) && !fuePadrastro(mundo, quien, a.id);
}

/** Probabilidad de embarazo en un año según la edad de la madre. */
export const fertilidad = (edad: number) =>
  edad < 18 || edad > 47 ? 0 : edad < 33 ? 0.75 : edad < 38 ? 0.6 : edad < 42 ? 0.3 : 0.08;

export const madreBiologica = (a: Persona, b: Persona): Persona | null =>
  a.sexo === b.sexo ? null : a.sexo === 'mujer' ? a : b;

/** Dos personas del mismo sexo solo pueden casarse donde la ley lo permite. */
export const puedenCasarse = (mundo: Mundo, p: Pick<Pareja, 'a' | 'b'>) =>
  persona(mundo, p.a).sexo !== persona(mundo, p.b).sexo || leyesDe(mundo, p.a).bodaIgualitaria;

export type Parto = 'solo' | 'gemelo' | 'mellizo';
/** Un parto doble de cada cuarenta, y uno de cada tres es de gemelos idénticos. Los mellizos se repiten en la familia de la madre. */
const PARTO = { doble: 0.025, iguales: 0.33, deFamilia: 2.5 };
export function sortearParto({ mundo, azar }: Contexto, madre: Persona | null): Parto {
  const deFamilia = madre && Object.values(mundo.personas).some((p) => p.gemelo && !p.gemelo.iguales && (p.id === madre.id || p.progenitores.some((x) => madre.progenitores.includes(x) || x === madre.id)));
  return !azar.ocurre(PARTO.doble * (deFamilia ? PARTO.deFamilia : 1)) ? 'solo' : azar.ocurre(deFamilia ? PARTO.iguales / 2 : PARTO.iguales) ? 'gemelo' : 'mellizo';
}
/** Quien nace en el mismo parto que `p`: el mismo día y, si son idénticos, con la misma cara. */
function nacerConOtro(ctx: Contexto, p: Persona, iguales: boolean): Persona {
  const { mundo } = ctx, sexo = iguales ? p.sexo : sortearSexo(ctx), [a, b] = p.progenitores.map((id) => persona(mundo, id)) as [Persona, Persona | undefined];
  const otro = crearPersona(ctx, {
    sexo, anio: p.nacimiento.anio, dia: { dia: p.nacimiento.dia, mes: p.nacimiento.mes }, paisId: p.paisId, ciudadId: p.ciudadId, progenitores: p.progenitores,
    ...(sexo === p.sexo ? { apellidos: p.apellidos } : b ? apellidosDe(a, b, sexo) : { apellidos: apellidosDeUno(a, sexo) }), ...(p.cultura && { cultura: p.cultura }), ...(p.donante && { donante: p.donante }),
    gemelo: { con: p.id, iguales },
  }, iguales ? { aspecto: structuredClone(mundo.datos.aspecto[p.id]!) } : undefined);
  p.gemelo = { con: otro.id, iguales };
  return otro;
}

/** Sin `b`, llega a una casa con un solo progenitor. `clinica`: con reproducción asistida. `adopcion` puede traer a alguien que ya tiene unos años. */
export function tenerHijo(ctx: Contexto, a: Persona, b: Persona | null, adopcion: false | { edad: number } = false, clinica?: { donante?: string }): Persona {
  const adoptado = !!adopcion || (!clinica && (!b || a.sexo === b.sexo || edadDe(ctx.mundo, madreBiologica(a, b)!) > 47));
  const sexo = sortearSexo(ctx);
  const hijo = crearPersona(ctx, {
    sexo, anio: ctx.mundo.anio - (adopcion ? adopcion.edad : 0), paisId: a.paisId, ciudadId: a.ciudadId,
    progenitores: b ? [a.id, b.id] : [a.id], ...(b ? apellidosDe(a, b, sexo) : { apellidos: apellidosDeUno(a, sexo), ...(a.cultura && { cultura: a.cultura }) }), ...(adoptado && { adoptado: true }), ...(clinica?.donante && { donante: clinica.donante }),
  });
  const parto = adoptado ? 'solo' : sortearParto(ctx, b && madreBiologica(a, b)), otro = parto === 'solo' ? null : nacerConOtro(ctx, hijo, parto === 'gemelo');
  ctx.emitir('familia.nace', { personaId: hijo.id });
  if (otro) ctx.emitir('familia.nace', { personaId: otro.id });
  return hijo;
}

/** Alguien de fuera de la familia que entra en la historia. */
export function crearDesconocido(ctx: Contexto, junto: Persona, edad: number, sexo: Sexo, afin = false): Persona {
  // Al buscar pareja, la mitad de las veces es alguien de una familia como la suya; el resto, cualquiera del lugar.
  const cultura = afin && ctx.azar.ocurre(0.5) ? culturaDe(junto) : undefined;
  return crearPersona(ctx, { cultura, sexo, anio: ctx.mundo.anio - edad, paisId: junto.paisId, ciudadId: junto.ciudadId });
}

/** Los padres de tu pareja, y a veces un hermano o hermana, cuando te los presenta. Devuelve a quienes viven. */
export function crearSuegros(ctx: Contexto, p: Persona): string[] {
  const { mundo, azar } = ctx, lugar = { paisId: p.paisId, ciudadId: p.ciudadId, cultura: culturaDe(p) }, nacio = p.nacimiento.anio, ap = apellidosDePadres(azar, p), ajuste = ajusteVida(paisPorId(p.paisId));
  const crear = (sexo: Sexo, anio: number, apellidos: string) => {
    const m = edadDeMuerte(azar, sexo, Math.max(40, nacio - anio + 1), ajuste);
    return crearPersona(ctx, { ...lugar, sexo, anio, apellidos, fallecimiento: anio + m.edad <= mundo.anio ? { anio: anio + m.edad, ...m } : null });
  };
  const deElla = nacio - azar.entero(21, 34), madre = crear('mujer', deElla, ap.madre), padre = crear('hombre', deElla - azar.entero(-1, 6), ap.padre);
  const fin = Math.min(madre.fallecimiento?.anio ?? Infinity, padre.fallecimiento?.anio ?? Infinity);
  mundo.datos.parejas.push({ a: madre.id, b: padre.id, tipo: 'matrimonio', desde: nacio - 1, hasta: fin === Infinity ? null : fin, ...(fin !== Infinity && { fin: 'muerte' as const }) });
  p.progenitores = [madre.id, padre.id];
  const vivos = [madre, padre].filter((x) => !x.fallecimiento).map((x) => x.id), anio = nacio + (azar.ocurre(0.5) ? 1 : -1) * azar.entero(2, 5);
  if ((!vivos.length || azar.ocurre(0.45)) && anio - deElla >= 18 && anio <= mundo.anio) { const sexo = sortearSexo(ctx); vivos.push(crearPersona(ctx, { ...lugar, sexo, anio, progenitores: p.progenitores, ...apellidosDe(madre, padre, sexo) }).id); }
  return vivos;
}

const YA_SE_CONOCIAN = 0.3;
/** Muchas parejas salen de la gente que ya anda cerca: tus amigos, los de la clase o alguien de hace años. */
function entreConocidos(ctx: Contexto, p: Persona): string | null {
  const { mundo, azar } = ctx, edad = edadDe(mundo, p);
  const posibles = yaExisten(mundo, {
    edad: [Math.max(18, edad - 7), edad + 7], ciudadId: p.ciudadId,
    peso: (id, otro, _, v) => {
      if (id === p.id || v.vida?.pareja || v.vida?.hijos || v.enemistad || esAutoridad(v) || mundo.datos.sucesos.pendiente?.personaId === id) return 0;
      const guardada = mundo.datos.pasado.gente[id];
      if (guardada ? !!guardada.pareja : !!parejaActual(mundo, id) || grado(mundo, p.id, id) !== null || !atrae(mundo, id, p)) return 0;
      return otro.sexo === p.sexo ? (caracterDe(mundo, p.id).atraccion === 'ambos' || atrae(mundo, p.id, otro) ? 1 : 0) : atrae(mundo, p.id, otro) ? 1 + (lazoEntre(mundo, p.id, id)?.tipo === 'amistad' ? 5 : 0) : 0;
    },
  });
  if (!posibles.length) return null;
  const { id } = azar.elegirPorPeso(posibles);
  traer(ctx, id);
  return !parejaActual(mundo, id) && grado(mundo, p.id, id) === null && atrae(mundo, id, p) ? id : null;
}

/** La pareja y los hijos de una amistad pasan a ser personas con vida propia. Son los mismos de los que ya sabías. */
export function conocerFamilia(ctx: Contexto, id: string) {
  const { mundo } = ctx, v = vinculoCon(mundo, id)!, p = persona(mundo, id), { vida } = v;
  if (!vida || (!vida.pareja && vida.hijos) || edadDe(mundo, p) < 20) return;
  completarVida(p, vida, mundo.anio, caracterDe(mundo, id).atraccion);
  delete v.vida;
  const { con, suyos = [] } = vida;
  if (!con || parejaActual(mundo, id)) return;
  const lugar = { paisId: p.paisId, ciudadId: p.ciudadId }, datos = ({ nombre, apellidos, sexo, anio, cultura }: typeof con | (typeof suyos)[number]) => ({ ...lugar, nombre, apellidos, sexo, anio, cultura: cultura ?? 'espanola' });
  const otro = crearPersona(ctx, datos(con)), c = caracterDe(mundo, otro.id);
  dedicar(ctx, otro.id, con.oficio);
  if (!atrae(mundo, otro.id, p)) c.atraccion = p.sexo === 'hombre' ? 'hombres' : 'mujeres';
  emparejar(ctx, id, otro.id, con.casados ? 'matrimonio' : 'convivencia', con.desde);
  const r = mundo.datos.riqueza;
  if (r[id]?.casa && r[otro.id]?.casa) r[otro.id]!.casa = null;
  const madre = madreBiologica(p, otro);
  for (const h of suyos) {
    // Los que nacieron antes de estar juntos son solo suyos.
    const deLosDos = h.anio >= con.desde;
    const hijo = crearPersona(ctx, { ...datos(h), progenitores: deLosDos ? [id, otro.id] : [id], ...(deLosDos && (!madre || h.anio - madre.nacimiento.anio > 47) && { adoptado: true as const }) });
    if (mundo.anio - h.anio >= 22) dedicar(ctx, hijo.id, h.oficio);
  }
}

function buscarPareja(ctx: Contexto, p: Persona) {
  const { mundo, azar } = ctx;
  const edad = edadDe(mundo, p);
  const { atraccion } = caracterDe(mundo, p.id);
  const sexo: Sexo = atraccion === 'ambos' ? sortearSexo(ctx) : atraccion === 'hombres' ? 'hombre' : 'mujer';
  const conocida = azar.ocurre(YA_SE_CONOCIAN) ? entreConocidos(ctx, p) : null;
  if (conocida) {
    delete vinculoCon(mundo, p.id)?.vida;
    delete vinculoCon(mundo, conocida)?.vida;
    emparejar(ctx, p.id, conocida);
    return ctx.emitir('pareja.empieza', { a: p.id, b: conocida });
  }
  const otro = crearDesconocido(ctx, p, Math.max(18, Math.round(edad + (p.sexo === 'hombre' ? -1 : 1) + azar.normal(3))), sexo, true);
  const c = caracterDe(mundo, otro.id);
  c.atraccion = c.atraccion === 'ambos' ? 'ambos' : p.sexo === 'hombre' ? 'hombres' : 'mujeres';
  emparejar(ctx, p.id, otro.id);
  ctx.emitir('pareja.empieza', { a: p.id, b: otro.id });
}

const DIFICULTAD: Record<TipoPareja, number> = { noviazgo: 0.13, convivencia: 0.045, matrimonio: 0.014 };

function vivirEnPareja(ctx: Contexto, pareja: Pareja) {
  const { mundo, azar } = ctx;
  const a = persona(mundo, pareja.a), b = persona(mundo, pareja.b);
  const roce = Math.exp(-compatibilidad(mundo, a.id, b.id) / 20) *
    Math.exp(-(porRasgos(mundo, a.id, 'pareja') + porRasgos(mundo, b.id, 'pareja')) / 26);
  if (azar.ocurre(Math.min(0.5, DIFICULTAD[pareja.tipo] * roce))) return terminarPareja(ctx, pareja, 'ruptura');
  // Con cada uno en una ciudad no se puede empezar a vivir juntos.
  if (persona(mundo, pareja.a).ciudadId !== persona(mundo, pareja.b).ciudadId) return;
  if (pareja.tipo === 'noviazgo' && azar.ocurre(0.38)) return avanzarPareja(ctx, pareja, 'convivencia');
  if (pareja.tipo === 'convivencia' && azar.ocurre(0.13) && puedenCasarse(mundo, pareja)) avanzarPareja(ctx, pareja, 'matrimonio');
  if (pareja.tipo === 'noviazgo') return;

  if (![a.id, b.id].some((id) => formaFamilia(mundo, id))) return;
  const hijos = hijosDe(mundo, a.id).filter((h) => h.progenitores.includes(b.id));
  if (hijos.some((h) => mundo.anio - h.nacimiento.anio < 2)) return;
  const ganas = [0.3, 0.22, 0.05, 0.015][hijos.length] ?? 0;
  const madre = madreBiologica(a, b);
  const edades = [edadDe(mundo, a), edadDe(mundo, b)];
  const posible = madre ? probabilidadAnual(mundo, a, b) : Math.max(...edades) < 50 && Math.min(...edades) > 25 ? 0.25 : 0;
  if (azar.ocurre(ganas * posible)) tenerHijo(ctx, a, b);
}

export const familias: Sistema = {
  id: 'familias',

  iniciar: ({ mundo }) => void (mundo.datos.parejas = []),

  /** Crea a la familia que ya existe cuando nace el protagonista. */
  poblar(ctx, opciones) {
    const { mundo, azar } = ctx;
    const pais = paisPorId(opciones.ciudadId ? ciudadPorId(opciones.ciudadId).paisId : opciones.paisId ?? 'es');
    const lugar = { paisId: pais.id, ciudadId: opciones.ciudadId ?? azar.elegirPorPeso(pais.ciudades.map((c) => ({ id: c.id, peso: c.poblacion }))).id };
    // Con un nombre escrito a mano, lo demás es lo corriente en el lugar.
    const delPadre = opciones.cultura ?? (opciones.apellido1 || opciones.apellido2 || opciones.nombre ? culturaPrincipal(pais.id, lugar.ciudadId) : sortearCultura(azar, pais.id, lugar.ciudadId));
    // Algunas familias juntan dos orígenes, más donde conviven muchos.
    const deLaMadre = opciones.cultura || opciones.apellido2 || !azar.ocurre(0.2) ? delPadre : sortearCultura(azar, pais.id, lugar.ciudadId);
    // Donde hay menos medios se empieza antes y se tienen más hijos.
    const pronto = 1 - Math.min(1, pais.sueldos), ajuste = ajusteVida(pais);
    const hoy = mundo.anio;
    mundo.datos.ocupaciones.paroPais = Math.round(pais.paro * limitar(1 + azar.normal(0.17), 0.6, 1.6) * 10) / 10;

    const familia: TipoFamilia = opciones.familia ?? azar.elegirPorPeso((Object.keys(FAMILIAS) as TipoFamilia[]).filter((id) => id !== 'reconstituida' || opciones.hermanos !== 0).map((id) => ({ id, peso: FAMILIAS[id].peso }))).id;
    const mayores = (familia === 'reconstituida' && !opciones.hermanos ? azar.entero(1, 2) : opciones.hermanos) ?? azar.elegirPorPeso([{ peso: 50 - 26 * pronto, n: 0 }, { peso: 36, n: 1 }, { peso: 11 + 15 * pronto, n: 2 }, { peso: 3 + 13 * pronto, n: 3 }]).n;
    const edadMadre = Math.round(Math.min(43, Math.max(20 + mayores * 3, 31 - pronto * 6 + mayores * 1.5 + azar.normal(4.5))));
    const edadPadre = Math.round(Math.min(58, Math.max(20 + mayores * 3, edadMadre + 2 + azar.normal(4))));

    const parecido = (directo: boolean, rama: 0 | 1) => { const aspecto = pariente(azar, opciones.aspecto && { ...opciones.aspecto, ...(opciones.sexo && { sexoAltura: opciones.sexo }) }, directo, rama); return aspecto && { aspecto }; };
    const antepasado = (sexo: Sexo, anio: number, cultura: string, rama: 0 | 1, apellidos?: string) => {
      const muerte = edadDeMuerte(azar, sexo, 48, ajuste);
      return crearPersona(ctx, {
        ...lugar, sexo, anio, apellidos, cultura,
        fallecimiento: anio + muerte.edad <= hoy ? { anio: anio + muerte.edad, ...muerte } : null,
      }, parecido(false, rama));
    };
    const casar = (a: Persona, b: Persona, desde: number) => {
      const fin = Math.min(a.fallecimiento?.anio ?? Infinity, b.fallecimiento?.anio ?? Infinity);
      mundo.datos.parejas.push({ a: a.id, b: b.id, tipo: 'matrimonio', desde, hasta: fin === Infinity ? null : fin, ...(fin !== Infinity && { fin: 'muerte' as const }) });
    };

    const rama = (sexo: Sexo, edad: number, elegido?: string): Persona => {
      // Los apellidos se separan por un espacio normal; los de varias palabras llevan dentro espacios duros.
      const cultura = sexo === 'mujer' ? deLaMadre : delPadre, dos = DOS_APELLIDOS.has(cultura), rama: 0 | 1 = sexo === 'mujer' ? 0 : 1;
      const apellido = elegido?.trim().replace(/\s+/g, '\u00a0');
      const nacido = hoy - edad;
      const anioAbuela = nacido - azar.entero(21, 34);
      const abuela = antepasado('mujer', anioAbuela, cultura, rama);
      const abuelo = antepasado('hombre', anioAbuela - azar.entero(-1, 6), cultura, rama, apellido && (dos ? `${apellido} ${azar.elegir(culturaPorId(cultura).apellidos)}` : apellido));
      casar(abuela, abuelo, Math.min(nacido - 1, anioAbuela + 24));
      const padres = { progenitores: [abuela.id, abuelo.id], cultura }, suyos = (s: Sexo) => ({ ...padres, ...apellidosDe(abuela, abuelo, s) });
      const titular = crearPersona(ctx, { ...lugar, ...suyos(sexo), sexo, anio: nacido }, parecido(true, rama));

      const ocupados = [nacido];
      for (let i = azar.elegirPorPeso([{ peso: 25, n: 0 }, { peso: 40, n: 1 }, { peso: 25, n: 2 }, { peso: 10, n: 3 }]).n; i > 0; i--) {
        const anio = anioAbuela + azar.entero(20, 42);
        if (anio > hoy - 16 || ocupados.some((x) => Math.abs(x - anio) < 2)) continue;
        ocupados.push(anio);
        const sexoTio = sortearSexo(ctx), tio = crearPersona(ctx, { ...lugar, ...suyos(sexoTio), sexo: sexoTio, anio });
        if (hoy - anio < 27 || !azar.ocurre(0.65)) continue;
        const edadTio = hoy - anio;
        const conyuge = crearDesconocido(ctx, tio, Math.max(24, edadTio + azar.entero(-4, 3)), tio.sexo === 'hombre' ? 'mujer' : 'hombre', true);
        casar(tio, conyuge, hoy - azar.entero(1, edadTio - 23));
        const madre = conyuge.sexo === 'mujer' ? conyuge : tio;
        for (let e = 25 + azar.entero(0, 7), n = 0; n < 3 && e < 42 && madre.nacimiento.anio + e < hoy; e += azar.entero(2, 5), n++) {
          if (!azar.ocurre(n === 0 ? 0.8 : 0.5)) break;
          const sexoPrimo = sortearSexo(ctx);
          crearPersona(ctx, {
            ...lugar, sexo: sexoPrimo, anio: madre.nacimiento.anio + e,
            progenitores: [tio.id, conyuge.id], ...apellidosDe(tio, conyuge, sexoPrimo),
          });
        }
      }
      return titular;
    };

    const sola = familia === 'monoparental' && (opciones.apellido1 ? true : azar.ocurre(0.8)), solo = familia === 'monoparental' && !sola;
    const madre = solo ? null : rama('mujer', edadMadre, sola ? opciones.apellido1 : opciones.apellido2);
    const padre = sola ? null : rama('hombre', edadPadre, opciones.apellido1);
    const padres = [madre, padre].filter((x) => x !== null), [uno, otro] = padres as [Persona, Persona | undefined];
    const suyos = (sexo: Sexo) => {
      if (otro) return apellidosDe(uno, otro, sexo);
      const segundo = opciones.apellido2?.trim().replace(/\s+/g, '\u00a0'), apellidos = apellidosDeUno(uno, sexo);
      return { apellidos: segundo && DOS_APELLIDOS.has(culturaDe(uno)) ? `${apellidos.split(' ')[0]} ${segundo}` : apellidos, ...(uno.cultura && { cultura: uno.cultura }) };
    };
    const hogar = (sexo: Sexo) => ({ ...lugar, sexo, progenitores: padres.map((x) => x.id), ...suyos(sexo) });
    if (familia === 'juntos') casar(madre!, padre!, hoy - 1 - mayores * 3);
    if (familia === 'reconstituida') {
      // Uno de los dos ya tenía hijos: son tus medio hermanos y su otro progenitor sigue por ahí.
      const deElla = azar.ocurre(0.5), con = deElla ? madre! : padre!, suya = edadDe(mundo, con), primero = Math.min(suya - 19, 3 + mayores * 3);
      const ex = crearDesconocido(ctx, con, Math.max(primero + 19, suya + azar.entero(-3, 3)), con.sexo === 'mujer' ? 'hombre' : 'mujer', true);
      mundo.datos.parejas.push({ a: con.id, b: ex.id, tipo: 'matrimonio', desde: hoy - primero - 1, hasta: hoy - 3, fin: 'ruptura' }, { a: madre!.id, b: padre!.id, tipo: azar.ocurre(0.5) ? 'matrimonio' : 'convivencia', desde: hoy - 2, hasta: null });
      for (let n = 0; n < mayores; n++) {
        const sexo = sortearSexo(ctx), edad = primero - n * 3;
        if (edad >= 3) crearPersona(ctx, { ...lugar, sexo, anio: hoy - edad, progenitores: [con.id, ex.id], ...apellidosDe(con, ex, sexo) });
      }
    } else for (let n = mayores; n > 0; n--) crearPersona(ctx, { ...hogar(sortearSexo(ctx)), anio: hoy - n * 3 + azar.entero(0, 1) });
    if (familia === 'separados') {
      mundo.datos.parejas.push({ a: madre!.id, b: padre!.id, tipo: azar.ocurre(0.6) ? 'matrimonio' : 'convivencia', desde: hoy - 1 - mayores * 3, hasta: hoy, fin: 'ruptura' });
      if (azar.ocurre(0.5)) {
        const con = azar.ocurre(0.6) ? padre! : madre!, nueva = crearDesconocido(ctx, con, Math.max(24, edadDe(mundo, con) + azar.entero(-5, 3)), con.sexo === 'hombre' ? 'mujer' : 'hombre', true);
        emparejar(ctx, con.id, nueva.id, 'convivencia');
        if (azar.ocurre(0.5)) { const sexo = sortearSexo(ctx); crearPersona(ctx, { ...lugar, sexo, anio: hoy - azar.entero(1, Math.min(9, edadDe(mundo, nueva) - 20)), progenitores: [nueva.id], apellidos: apellidosDeUno(nueva, sexo), ...(nueva.cultura && { cultura: nueva.cultura }) }); }
      }
    }
    const yo = crearPersona(ctx, {
      ...hogar(opciones.sexo ?? sortearSexo(ctx)), anio: hoy,
      ...(opciones.nombre && { nombre: opciones.nombre }),
    }, opciones);
    mundo.protagonistaId = yo.id;
    const parto = opciones.parto ?? sortearParto(ctx, madre);
    if (parto !== 'solo') nacerConOtro(ctx, yo, parto === 'gemelo');
  },

  anual(ctx) {
    const { mundo, azar } = ctx;
    const yo = mundo.protagonistaId;
    for (const pareja of mundo.datos.parejas.filter((x) => x.hasta === null)) {
      if (pareja.a !== yo && pareja.b !== yo) vivirEnPareja(ctx, pareja);
    }
    for (const id of Object.keys(mundo.datos.vinculos.con)) {
      const v = vinculoCon(mundo, id);
      if (v?.vida && v.cercania >= AMIGO && mundo.personas[id] && !persona(mundo, id).fallecimiento && !persona(mundo, mundo.protagonistaId).fallecimiento) conocerFamilia(ctx, id);
    }
    for (const p of Object.values(mundo.personas)) {
      if (p.fallecimiento || p.id === yo || !formaFamilia(mundo, p.id)) continue;
      const edad = edadDe(mundo, p);
      if (edad < 18 || parejaActual(mundo, p.id)) continue;
      const base = edad < 25 ? 0.08 : edad < 35 ? 0.17 : edad < 50 ? 0.08 : edad < 70 ? 0.015 : 0;
      if (azar.ocurre(base * (0.5 + caracterDe(mundo, p.id).atributos.carisma / 200 + aparienciaDe(mundo, p.id) / 200 + porRasgos(mundo, p.id, 'conocer')))) buscarPareja(ctx, p);
    }
  },

  escucha: {
    'persona.fallece'(ctx, { personaId }) {
      const pareja = parejaActual(ctx.mundo, personaId);
      if (pareja) terminarPareja(ctx, pareja, 'muerte');
    },
  },

  olvida({ mundo }, id) {
    mundo.datos.parejas = mundo.datos.parejas.filter((x) => x.a !== id && x.b !== id);
  },
};

export { elOtro };
