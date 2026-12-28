import { estaPreso, haceServicio } from './ausencia';
import { leAfecta, oficioVetado, sinEstudios } from './normas';
import { ciudadPorId, paisEnAnio, type Ciudad, type Pais } from '../datos/paises';
import { NEGOCIOS } from '../datos/negocios';
import { SALARIO_MINIMO } from '../datos/precios';
import { OFICIOS, oficioPorId, SECTORES, type Oficio, type Sector } from '../datos/oficios';
import { gobiernoDe, seAprendeTrabajando, tieneEjercito } from '../datos/lugares/laboral';
import { RANGO, TITULOS, tituloPorId, type Nivel } from '../datos/titulos';
import { aniosDe, edadesDe, escuelaDelPais, type Escuela } from '../datos/lugares/escuelas';
import type { Azar } from '../motor/azar';
import { edadDe, persona } from '../motor/consultas';
import type { Contexto, Mundo, Persona, Sistema } from '../motor/tipos';
import { marchaDe } from './noticias';
import { asignacionReal, fueReal, tituloReal } from './corona';
import { porLey } from './legislacion';
import { caracterDe, type Caracter, facilidadPara } from './caracter';
import { RASGOS } from '../datos/caracter';
import { nombreLocal } from './nombres';
import { ciudadDe, escuelaDe, factorSueldo, jubilacionDe, oportunidades, paisDe, renta, subsidio, sueldoEn } from './lugar';
import { grado, parejaActual } from './parentesco';
import { limitar } from './salud';
import { segunGenero } from './textos';
import { vinculoCon, tuPersona } from './vinculos';

/** Hasta dónde estudia alguien y a qué edad termina. Se decide a los 16 años. */
export interface Plan { nivel: Nivel; titulos: string[]; fin: number }
export interface Empleo {
  estado: 'trabaja' | 'paro' | 'hogar' | 'jubilado';
  oficio?: string;
  puesto: number;
  /** Sueldo anual o, tras jubilarse, pensión. */
  sueldo: number;
  desde: number;
  /** Dónde trabaja, si se sabe. */
  empresa?: string;
  /** Lleva su propio negocio. */
  propio?: { tipo: string; nombre: string; desde: number };
  /** El nombre de su puesto, si trabaja o trabajó para ti. */
  como?: string;
}
export type CambioLaboral = 'contrato' | 'cambio' | 'profesion' | 'elecciones' | 'ascenso' | 'despido' | 'jubilacion' | 'negocio' | 'quiebra';

declare module '../motor/tipos' {
  interface DatosSistemas {
    /** Estudios y trabajo de todos menos el protagonista, y la situación económica del país. */
    ocupaciones: { de: Record<string, Ocupacion>; paroPais: number };
  }
  interface Eventos {
    /** Algo ha cambiado en el trabajo de otra persona. `empresa` es la que deja. */
    'empleo.cambia': { personaId: string; que: CambioLaboral; empresa?: string };
  }
}

export interface Ocupacion { plan: Plan; empleo: Empleo | null }
/** El país y la ciudad de alguien aunque ahora no forme parte de tu vida. */
const suPais = (mundo: Mundo, p: Persona) => paisEnAnio(p.paisId, mundo.anio);
const retiroDe = (mundo: Mundo, p: Persona) => suPais(mundo, p).leyes.jubilacion + porLey(mundo, p.paisId, 'jubilacion');
const suCiudad = (p: Persona) => ciudadPorId(p.ciudadId);
const enRasgos = (c: Caracter, en: 'ascenso' | 'ahorro') => c.rasgos.reduce((n, x) => n + (RASGOS[x]!.efectos[en] ?? 0), 0);

/** Lo que se cobra al jubilarse, entre el mínimo y el máximo del país. */
export const pensionEn = (p: Pais, n: number) => Math.round(limitar(n, 13_100 * p.sueldos, 38_000 * p.sueldos) * p.pension);
/** Cuánto se parece el paro de ahora al habitual del país: 1 es lo normal. */
export const rachaParo = (mundo: Mundo, id?: string) => {
  const suyo = paisDe(mundo, id);
  return id && suyo.id !== persona(mundo, mundo.protagonistaId).paisId ? 1 : mundo.datos.ocupaciones.paroPais / suyo.paro;
};

/** ¿Sirven estos títulos para ese oficio? */
/** Con `pais`, se tiene en cuenta que en algunos los oficios de manos se aprenden trabajando. */
export function cumpleRequisitos(o: Oficio, nivel: Nivel, titulos: string[], pais?: Pais): boolean {
  if (pais && o.nivel === 'medio' && !o.oposicion && seAprendeTrabajando(pais)) return true;
  return o.titulos ? o.titulos.some((t) => titulos.includes(t)) : RANGO[nivel] >= RANGO[o.nivel];
}

/** Lo natural que resulta ese oficio para alguien con esos estudios. */
export function encaje(o: Oficio, nivel: Nivel, titulos: string[], pais?: Pais): number {
  if (!cumpleRequisitos(o, nivel, titulos, pais)) return 0;
  return o.titulos && cumpleRequisitos(o, nivel, titulos) ? o.peso * 9 : o.peso * 0.4 ** Math.max(0, RANGO[nivel] - RANGO[o.nivel]);
}

export const nombrePuesto = (oficioId: string, puesto: number, p: Persona) => segunGenero(oficioId === 'politico' && puesto === 4 && gobiernoDe(p.paisId) === 'presidencial' ? 'President[e|a] de la República' : oficioId === 'politico' && puesto === 4 && gobiernoDe(p.paisId) === 'monarquia' && p.paisId !== 'es' ? 'Primer[|a] ministr[o|a]' : oficioPorId(oficioId).puestos[puesto]!.nombre, p.sexo);

export function sueldoDe(azar: Azar, o: Oficio, puesto: number, pais: Pais, ciudad: Ciudad): number {
  const bruto = sueldoEn(pais, o.puestos[puesto]!.sueldo) * (o.oposicion ? 1 : factorSueldo(ciudad) * (0.95 + azar.decimal() * 0.14));
  return Math.round(Math.max(sueldoEn(pais, SALARIO_MINIMO), bruto) / 10) * 10;
}

/** Cuándo empieza alguien los estudios que ha elegido tras la enseñanza común. */
export const inicioPlan = (e: Escuela, nivel: Nivel) => { const { bach, fin } = edadesDe(e); return RANGO[nivel] >= 3 ? fin : Math.max(16, bach); };

function trazarPlan({ mundo, azar }: Contexto, p: Persona, { potencial }: Caracter = caracterDe(mundo, p.id)): Plan {
  const suyo = suPais(mundo, p);
  if (sinEstudios(mundo, p, edadesDe(escuelaDelPais(suyo.id, suyo.escuela)).eso)) return { nivel: 'sin', titulos: [], fin: 16 };
  const padres = p.progenitores.map((id) => mundo.datos.ocupaciones.de[id]).filter((x) => !!x);
  const casa = padres.length ? padres.reduce((n, x) => n + RANGO[x.plan.nivel], 0) / padres.length : 2.5;
  const nacido = p.nacimiento.anio;
  const epoca = nacido < 1945 ? -2 : nacido < 1960 ? -1.1 : nacido < 1975 ? -0.4 : 0;
  const n = (potencial.inteligencia * 0.6 + potencial.disciplina * 0.4 - 50) / 15 + (casa - 2.5) * 0.25 + epoca + (Math.min(1.2, suPais(mundo, p).sueldos) - 1) * 0.75 + azar.normal(0.7);
  const nivel: Nivel = n < -1.25 ? 'sin' : n < -0.85 ? 'eso' : n < -0.05 ? (azar.ocurre(0.6) ? 'medio' : 'bach') : n < 0.35 ? 'superior' : n < 1.25 ? 'grado' : n < 2.1 ? 'master' : 'doctorado';
  const uno = (nv: Nivel, desde?: string) => azar.elegir(TITULOS.filter((t) => t.nivel === nv && (!desde || !t.desde || t.desde.includes(tituloPorId(desde).campo)))).id;
  const titulos: string[] = [];
  if (nivel === 'medio' || nivel === 'superior') titulos.push(uno(nivel));
  if (RANGO[nivel] >= 4) titulos.push(uno('grado'));
  if (RANGO[nivel] >= 5) titulos.push(uno('master', titulos[0]));
  if (nivel === 'doctorado') titulos.push('doctorado');
  const pais = suPais(mundo, p), escuela = escuelaDelPais(pais.id, pais.escuela), inicio = inicioPlan(escuela, nivel);
  const fin = nivel === 'bach' ? edadesDe(escuela).fin : inicio + titulos.reduce((s, t) => s + aniosDe(escuela, tituloPorId(t)), 0) + (RANGO[nivel] >= 3 ? azar.entero(0, 1) : 0);
  return { nivel, titulos, fin };
}

/** Un nombre de empresa del sector. En el servicio público, la Administración. */
function empresaDe({ azar, mundo }: Contexto, o: Oficio, p: Persona): string {
  const nombres: string[] = o.empresas ?? SECTORES[o.sector].empresas;
  if (o.aparte && o.aparte !== 'deporte') return o.aparte === 'ejercito' ? 'las Fuerzas Armadas' : 'las instituciones';
  return nombres.length && !o.oposicion ? `${azar.elegir(nombres)} ${nombreLocal(azar, suPais(mundo, p))}` : 'la Administración';
}

/** Hasta dónde se llega sin más mérito que los años: a un gobierno solo se entra por elección, y al generalato o al estrellato, casi nunca. */
const topePuesto = (o: Oficio) => (o.aparte === 'politica' ? 2 : o.exige && o.exige >= 34 ? 1 : o.puestos.length - 1);

/** Como `contratar`, pero donde las mujeres casi no pueden trabajar, la mayoría se queda en casa. */
function emplear(ctx: Contexto, p: Persona, plan: Plan, experiencia = 0, c?: Caracter): Empleo {
  if (leAfecta(ctx.mundo, p, 'empleo') && !ctx.azar.ocurre(TRABAJAN)) return { estado: 'hogar', puesto: 0, sueldo: 0, desde: ctx.mundo.anio };
  return contratar(ctx, p, plan, experiencia, c);
}
const TRABAJAN = 0.08;
function contratar(ctx: Contexto, p: Persona, plan: Plan, experiencia = 0, c: Caracter = caracterDe(ctx.mundo, p.id), entre: Oficio[] = OFICIOS): Empleo {
  const { azar, mundo } = ctx;
  const { atributos } = c;
  const edad = p.fallecimiento?.edad ?? mundo.anio - p.nacimiento.anio;
  // El cuerpo de un deportista no dura siempre, y no en todas partes hay ejército.
  const cabe = (x: Oficio) => !oficioVetado(mundo, p, x) && (x.hasta === undefined || edad < x.hasta) && (x.aparte !== 'ejercito' || (tieneEjercito(p.paisId) && (edad <= 32 || experiencia >= edad - 32)));
  // Cada cual acaba más a menudo en lo que se le da bien.
  const vale = (x: Oficio) => 0.35 + ((x.habilidad ? facilidadPara(c, x.habilidad) : 25 + atributos[x.atributo] / 2) / 50) ** 2 * 0.65;
  const opciones = (lista: Oficio[]) => lista.map((x) => ({ x, peso: (lista.length > 1 && !cabe(x) ? 0 : 1) * encaje(x, plan.nivel, plan.titulos) * (x.oposicion ? 0.35 : 1) * vale(x) })).filter((x) => x.peso > 0);
  const suyas = opciones(entre), o = azar.elegirPorPeso(suyas.length ? suyas : opciones(OFICIOS)).x;
  const puesto = Math.min(topePuesto(o), Math.floor((experiencia / azar.entero(9, 24)) * (0.55 + atributos.disciplina / 200 + facilidadPara(c, 'liderazgo') / 330 + (o.habilidad ? (facilidadPara(c, o.habilidad) - 50) / 200 : 0) + enRasgos(c, 'ascenso'))));
  return { estado: 'trabaja', oficio: o.id, puesto, sueldo: sueldoDe(azar, o, puesto, suPais(mundo, p), suCiudad(p)), desde: mundo.anio - Math.floor(experiencia / 2), ...(p.fallecimiento ? {} : { empresa: empresaDe(ctx, o, p) }) };
}

/**
 * Da un puesto en una empresa concreta: quien trabaja contigo, tus profesores o el personal de un sitio.
 * Con `oficios` se le dan los estudios que piden; con `sector` se busca algo que encaje con los suyos.
 */
export function colocar(ctx: Contexto, id: string, { empresa, oficios, sector, manda }: { empresa: string; oficios?: string[]; sector?: Sector; manda?: boolean | 'dirige' }) {
  const { mundo, azar } = ctx, p = persona(mundo, id), edad = edadDe(mundo, p), { de } = mundo.datos.ocupaciones;
  if (edad < 16 || edad > retiroDe(mundo, p)) return;
  const suyo = (de[id] ??= { plan: trazarPlan(ctx, p), empleo: null }), antes = suyo.empleo;
  suyo.plan.fin = Math.min(suyo.plan.fin, edad);
  if (oficios) {
    const o = oficioPorId(azar.elegir(oficios));
    if (!cumpleRequisitos(o, suyo.plan.nivel, suyo.plan.titulos)) {
      const titulo = o.titulos && azar.elegir(o.titulos);
      suyo.plan = titulo ? { nivel: tituloPorId(titulo).nivel, titulos: [titulo], fin: Math.min(edad, 24) } : { ...suyo.plan, nivel: o.nivel };
    }
    if (antes?.oficio !== o.id) suyo.empleo = contratar(ctx, p, suyo.plan, Math.max(0, edad - suyo.plan.fin), undefined, [o]);
  } else if (!antes?.oficio || (sector && oficioPorId(antes.oficio).sector !== sector)) {
    const suyos = OFICIOS.filter((o) => o.sector === sector && encaje(o, suyo.plan.nivel, suyo.plan.titulos) > 0);
    suyo.empleo = contratar(ctx, p, suyo.plan, Math.max(0, edad - suyo.plan.fin), undefined, suyos.length ? suyos : OFICIOS);
  }
  const e = suyo.empleo!, o = oficioPorId(e.oficio!), puesto = manda === 'dirige' ? o.puestos.length - 1 : manda ? Math.min(o.puestos.length - 1, Math.max(1, e.puesto)) : e.puesto;
  suyo.empleo = { estado: 'trabaja', oficio: o.id, puesto, sueldo: puesto === e.puesto && e.estado === 'trabaja' ? e.sueldo : sueldoDe(azar, o, puesto, suPais(mundo, p), suCiudad(p)), desde: Math.max(mundo.anio - azar.entero(0, 6), p.nacimiento.anio + 16), empresa };
}

/** Le da a alguien un oficio concreto, en una empresa cualquiera. */
export function dedicar(ctx: Contexto, id: string, oficio: string) {
  const p = persona(ctx.mundo, id), e = ctx.mundo.datos.ocupaciones.de[id]?.empleo;
  if (e?.estado === 'jubilado') Object.assign(e, { oficio, puesto: 0 });
  else colocar(ctx, id, { empresa: empresaDe(ctx, oficioPorId(oficio), p), oficios: [oficio] });
}

/** Alguien que ha llegado a lo más alto de un oficio: una actriz conocida, un futbolista de primera. */
export function consagrar(ctx: Contexto, id: string, oficio: string) {
  dedicar(ctx, id, oficio);
  const p = persona(ctx.mundo, id), e = ctx.mundo.datos.ocupaciones.de[id]?.empleo;
  if (e?.estado !== 'trabaja' || e.oficio !== oficio) return;
  const o = oficioPorId(oficio);
  e.puesto = o.puestos.length - 1;
  e.sueldo = sueldoDe(ctx.azar, o, e.puesto, suPais(ctx.mundo, p), suCiudad(p));
}

/** Da a unos padres los estudios y el trabajo que encajan con lo que entra en su casa, en miles y en sueldos de España. */
export function ajustarHogar(ctx: Contexto, ids: string[], [min, max]: [number, number], sinTrabajo: boolean) {
  const { mundo, azar } = ctx, { de } = mundo.datos.ocupaciones, k = paisDe(mundo).sueldos * 1000;
  const probar = (floja: boolean) => ids.map((id, i) => {
    const p = persona(mundo, id), plan = trazarPlan(ctx, p), edad = edadDe(mundo, p), empleo = emplear(ctx, p, plan, Math.max(0, edad - plan.fin));
    if (empleo.estado === 'hogar') return { plan: { ...plan, fin: Math.min(plan.fin, edad) }, empleo };
    if (sinTrabajo || (floja && i === 0)) empleo.estado = 'paro';
    return { plan: { ...plan, fin: Math.min(plan.fin, edad) }, empleo };
  });
  let mejor: ReturnType<typeof probar> = [], falta = Infinity;
  for (let i = 0; i < 300 && falta > 0; i++) {
    const hogar = probar(max < 20 && azar.ocurre(0.6));
    ids.forEach((id, j) => void (de[id] = hogar[j]!));
    const n = ids.reduce((s, id) => s + netoDe(mundo, id), 0) / k, lejos = sinTrabajo ? 0 : Math.max(0, min - n, n - max);
    if (lejos < falta) { falta = lejos; mejor = hogar; }
  }
  // Una pareja joven no siempre llega con un puesto corriente: se le da el mejor que encaja, algo mejor pagado.
  if (falta > 0 && max > 50 && !sinTrabajo) for (const { empleo } of mejor) empleo.sueldo = Math.round(empleo.sueldo * Math.min(ids.length > 1 ? 1.6 : 3.2, 1 + (falta / Math.max(20, min - falta)) * 1.5));
  // Al revés, en una casa con apuros se trabaja menos horas de las que se querría.
  if (falta > 0 && max <= 50 && !sinTrabajo) for (const { empleo } of mejor) if (empleo.estado !== 'paro') empleo.sueldo = Math.round(empleo.sueldo * Math.max(0.35, 1 - (falta / (max + falta)) * 1.5));
  ids.forEach((id, j) => void (de[id] = mejor[j]!));
}

const jubilar = (ctx: Contexto, p: Persona, { propio: _, ...e }: Empleo): Empleo => ({
  ...e, estado: 'jubilado', desde: ctx.mundo.anio, sueldo: pensionEn(suPais(ctx.mundo, p), e.sueldo * (0.72 + ctx.azar.decimal() * 0.23)),
});

/** El trabajo de quien se muda. En otra ciudad del país puede conservarse; en otro país hay que empezar, casi siempre con algo ya hablado. */
export function reubicar(ctx: Contexto, id: string, cruza: boolean) {
  const { mundo, azar } = ctx, suyo = mundo.datos.ocupaciones.de[id], e = suyo?.empleo;
  if (!e || e.estado !== 'trabaja' && e.estado !== 'paro') return;
  // Hay países donde a esa edad ya nadie trabaja.
  if (edadDe(mundo, persona(mundo, id)) >= jubilacionDe(mundo, id) + 1) { suyo.empleo = e.oficio ? jubilar(ctx, persona(mundo, id), e) : { ...e, estado: 'jubilado', oficio: 'limpiador', sueldo: pensionEn(paisDe(mundo, id), 0), desde: mundo.anio }; return; }
  const o = e.oficio ? oficioPorId(e.oficio) : null, pais = paisDe(mundo, id), ciudad = ciudadDe(mundo, id);
  // El negocio propio se queda atrás, y la empresa también.
  delete e.propio;
  if (o) e.empresa = empresaDe(ctx, o, persona(mundo, id));
  if (!azar.ocurre(e.estado === 'trabaja' ? 0.8 : 0.6)) suyo.empleo = { ...e, estado: 'paro', sueldo: 0, desde: mundo.anio };
  else if (o && !(cruza && o.oposicion)) suyo.empleo = { ...e, estado: 'trabaja', sueldo: sueldoDe(azar, o, e.puesto, pais, ciudad), desde: mundo.anio };
  else suyo.empleo = { ...contratar(ctx, persona(mundo, id), suyo.plan), desde: mundo.anio };
}

/** ¿Está estudiando esta persona, que no es el protagonista? */
export function estudia(mundo: Mundo, id: string): boolean {
  const p = persona(mundo, id), edad = edadDe(mundo, p);
  if (mundo.datos.apuros?.otros[id] !== undefined || estaPreso(mundo, id)) return false;
  if (edad >= edadesDe(escuelaDe(mundo, id)).eso && sinEstudios(mundo, p, edadesDe(escuelaDe(mundo, id)).eso)) return false;
  return !p.fallecimiento && edad >= escuelaDe(mundo, id).inicio && (edad < 16 || edad < (mundo.datos.ocupaciones.de[id]?.plan.fin ?? 0));
}

/** Ingresos anuales de otra persona. */
export function netoDe(mundo: Mundo, id: string): number {
  const p = persona(mundo, id), e = mundo.datos.ocupaciones.de[id]?.empleo, casa = asignacionReal(mundo, id);
  if (casa) return estaPreso(mundo, id) ? 0 : Math.max(renta(mundo, casa, id), e?.estado === 'trabaja' ? Math.round(e.sueldo) : 0);
  if (!e || p.fallecimiento || e.estado === 'hogar' || estaPreso(mundo, id)) return 0;
  if (e.estado === 'paro') return e.sueldo ? Math.round(renta(mundo, 9000, id) * subsidio(paisDe(mundo, id))) : 0;
  return Math.round(e.sueldo);
}

/** Lo que entra al año en casa de tus padres. */
export const rentaFamiliar = (mundo: Mundo): number =>
  persona(mundo, mundo.protagonistaId).progenitores.reduce((n, id) => n + netoDe(mundo, id), 0);

/** «Enfermera», «Estudia Derecho», «Jubilado, fue panadero». */
export function ocupacionDe(mundo: Mundo, id: string): string | null {
  const p = persona(mundo, id), edad = edadDe(mundo, p), datos = mundo.datos.ocupaciones.de[id];
  if (edad < 3) return null;
  const a = p.sexo === 'hombre' ? 'o' : 'a';
  const puesto = datos?.empleo?.propio ? segunGenero(`Dueñ[o|a] de ${datos.empleo.propio.nombre}`, p.sexo) : datos?.empleo?.como ? datos.empleo.como : datos?.empleo?.oficio && nombrePuesto(datos.empleo.oficio, datos.empleo.puesto, p);
  const fue = fueReal(mundo, id);
  if (fue) return `Fue ${fue.toLowerCase()}`;
  if (p.fallecimiento) return puesto ? `Trabajó como ${puesto.toLowerCase()}` : null;
  if (estaPreso(mundo, id)) return 'Está en prisión';
  if (haceServicio(mundo, id)) return 'Hace el servicio militar';
  const real = edad >= 18 ? tituloReal(mundo, id) : null;
  if (real) return real;
  if (mundo.datos.apuros?.otros[id] !== undefined && edad < 18) return 'Dejó la escuela para ayudar en casa';
  if (estudia(mundo, id)) {
    const escuela = escuelaDe(mundo, id), etapa = edadesDe(escuela);
    if (edad < etapa.primaria) return 'Va a educación infantil';
    if (edad < etapa.eso) return 'Estudia primaria';
    if (edad < etapa.bach) return `Estudia ${escuela.basica[1]}`;
    if (edad < 16) return `Estudia ${escuela.superior}`;
    const { nivel, titulos } = datos!.plan, inicio = inicioPlan(escuela, nivel);
    if (edad < inicio || nivel === 'bach') return `Estudia ${escuela.superior}`;
    let e = inicio;
    for (const t of titulos) { e += aniosDe(escuela, tituloPorId(t)); if (edad < e) return t === 'doctorado' ? 'Hace el doctorado' : `Estudia ${tituloPorId(t).nombre}`; }
    return 'Termina sus estudios';
  }
  const e = datos?.empleo;
  if (!e) return !p.fallecimiento && edad < 18 && leAfecta(mundo, p, 'estudios') ? 'No puede seguir estudiando' : null;
  if (e.estado === 'hogar') return edad >= jubilacionDe(mundo, id) + 2 ? `Se dedicó a su casa y su familia` : 'Se ocupa de la casa';
  if (e.estado === 'paro') return puesto ? `En paro, fue ${puesto.toLowerCase()}` : 'Busca su primer trabajo';
  return e.estado === 'jubilado' ? `Jubilad${a}, fue ${puesto!.toLowerCase()}` : puesto!;
}

/** Cómo se cuenta un cambio de trabajo de alguien, detrás de su nombre. */
export function contarCambio(p: Persona, { empleo: e }: Ocupacion, que: CambioLaboral): string {
  const puesto = e?.oficio ? nombrePuesto(e.oficio, e.puesto, p).toLowerCase() : '';
  switch (que) {
    case 'jubilacion': return 'se ha jubilado después de media vida trabajando.';
    case 'despido': return 'se ha quedado sin trabajo.';
    case 'ascenso': return `ha ascendido: ahora trabaja como ${puesto}.`;
    case 'cambio': return `ha cambiado de trabajo: ${puesto} en ${e!.empresa}.`;
    case 'profesion': return `ha cambiado de profesión: ahora trabaja como ${puesto}.`;
    case 'elecciones': return 'ha dejado la política después de unas elecciones.';
    case 'contrato': return `ha encontrado trabajo: ${puesto}.`;
    case 'negocio': return `ha abierto su propio negocio: ${e!.propio!.nombre}.`;
    case 'quiebra': return 'ha tenido que cerrar su negocio.';
  }
}

function suNegocio({ mundo, azar }: Contexto, e: Empleo, base: number): Empleo {
  const tipo = azar.elegir(NEGOCIOS.filter((n) => !n.pide && n.inversion < 60_000));
  const propio = { tipo: tipo.id, nombre: azar.elegir(tipo.nombres), desde: mundo.anio };
  return { ...e, estado: 'trabaja', propio, empresa: propio.nombre, desde: mundo.anio, sueldo: Math.round(base * (0.7 + azar.decimal() * 0.4)) };
}
/** Alguien deja lo que tenía y abre su negocio. Devuelve cómo se llama. */
export function emprender(ctx: Contexto, id: string): string {
  const { mundo } = ctx, suyo = mundo.datos.ocupaciones.de[id]!, e = suyo.empleo!, antes = e.empresa;
  suyo.empleo = suNegocio(ctx, e, sueldoEn(suPais(mundo, persona(mundo, id)), oficioPorId(e.oficio!).puestos[e.puesto]!.sueldo));
  ctx.emitir('empleo.cambia', { personaId: id, que: 'negocio', ...(antes && { empresa: antes }) });
  return suyo.empleo.propio!.nombre;
}

/** El cargo más alto al que se llega en cada tipo de gobierno. */
const MAS_ALTO = { parlamentaria: 5, monarquia: 4, presidencial: 4, designada: 3 };
const EMPLEO_SEGUN = { crecimiento: 0.86, estabilidad: 1, recesion: 1.3, crisis: 1.6 };
const CAMBIAR_DE_EMPRESA = 0.04, EMPRENDER = 0.0045;

/** Un año de trabajo de alguien, esté o no cerca de ti. `avisa` recibe lo que ha cambiado y la empresa que deja. */
export function anioLaboral(ctx: Contexto, p: Persona, suyo: Ocupacion, c: Caracter, crisis: number, avisa: (que: CambioLaboral, empresa?: string) => void): void {
  const { mundo, azar } = ctx, edad = mundo.anio - p.nacimiento.anio, pais = suPais(mundo, p), retiro = retiroDe(mundo, p), e = suyo.empleo;
  if (edad < suyo.plan.fin) return;
  if (!e) return void (suyo.empleo = { estado: 'paro', puesto: 0, sueldo: 0, desde: mundo.anio });
  if (e.estado === 'paro') {
    if (edad >= retiro + 1) suyo.empleo = e.oficio ? jubilar(ctx, p, e) : { estado: 'jubilado', oficio: 'limpiador', puesto: 0, sueldo: pensionEn(pais, 0), desde: mundo.anio };
    else if (azar.ocurre(limitar((0.62 / crisis) * Math.min(1.1, (12 / pais.paro) ** 0.35) * (0.6 + oportunidades(suCiudad(p)) * 0.4), 0.2, 0.85))) {
      suyo.empleo = { ...emplear(ctx, p, suyo.plan, Math.max(0, edad - suyo.plan.fin - 3), c), desde: mundo.anio };
      if (suyo.empleo.estado === 'trabaja') avisa('contrato');
    }
    return;
  }
  if (e.estado !== 'trabaja') return;
  if (edad >= retiro + 2 || (edad >= retiro && azar.ocurre(0.4))) {
    suyo.empleo = jubilar(ctx, p, e);
    return avisa('jubilacion', e.empresa);
  }
  // Colgar las botas, o pasar a la reserva.
  const { hasta, aparte } = oficioPorId(e.oficio!);
  if (hasta && edad >= hasta && !e.propio) {
    if (aparte && edad >= 50) { suyo.empleo = jubilar(ctx, p, e); return avisa('jubilacion', e.empresa); }
    suyo.empleo = { ...contratar(ctx, p, suyo.plan, Math.max(0, edad - suyo.plan.fin - 8), c), desde: mundo.anio };
    return avisa('profesion', e.empresa);
  }
  const o = oficioPorId(e.oficio!), base = sueldoEn(pais, o.puestos[e.puesto]!.sueldo);
  if (e.propio) {
    // Los primeros años son los más difíciles; quien aguanta suele quedarse.
    const anios = mundo.anio - e.propio.desde;
    if (azar.ocurre((anios <= 3 ? 0.13 : 0.045) * crisis * (1.35 - facilidadPara(c, 'negocios') / 140))) {
      suyo.empleo = { estado: 'paro', oficio: e.oficio, puesto: e.puesto, sueldo: base, desde: mundo.anio };
      return avisa('quiebra', e.propio.nombre);
    }
    e.sueldo = Math.round(limitar(e.sueldo * (1 + azar.normal(0.12) + (facilidadPara(c, 'negocios') - 40) / 900), base * 0.5, base * 3.2));
    return;
  }
  if (!o.oposicion) {
    if (aparte !== 'ejercito' && azar.ocurre(aparte === 'politica' ? 0.07 : 0.028 * crisis)) {
      e.estado = 'paro';
      e.desde = mundo.anio;
      const { empresa } = e;
      delete e.empresa;
      return avisa(aparte === 'politica' ? 'elecciones' : 'despido', empresa);
    }
    if (edad >= 24 && edad <= 58) {
      if (azar.ocurre(EMPRENDER * (0.4 + facilidadPara(c, 'negocios') / 75) * (c.rasgos.includes('ambicioso') || c.rasgos.includes('valiente') ? 1.8 : 1))) {
        suyo.empleo = suNegocio(ctx, e, base);
        return avisa('negocio', e.empresa);
      }
      // Cambiar por gusto es más propio de los primeros años.
      if (mundo.anio - e.desde >= 2 && azar.ocurre(CAMBIAR_DE_EMPRESA * (edad < 38 ? 1.5 : 0.7) * Math.min(1.2, 1 / crisis))) {
        // Unos se van a la empresa de al lado; otros empiezan de cero en algo distinto.
        const otra = azar.ocurre(0.3);
        suyo.empleo = otra ? { ...contratar(ctx, p, suyo.plan, edad - suyo.plan.fin, c), desde: mundo.anio }
          : { ...e, empresa: empresaDe(ctx, o, p), sueldo: Math.round(Math.min(Math.max(e.sueldo, base * 1.3), e.sueldo * (1.02 + azar.decimal() * 0.09))), desde: mundo.anio };
        return avisa(otra && oficioPorId(suyo.empleo.oficio!).sector !== o.sector ? 'profesion' : 'cambio', e.empresa);
      }
    }
  }
  if (e.puesto < (o.aparte === 'politica' ? MAS_ALTO[gobiernoDe(p.paisId)] : o.puestos.length - 1) && mundo.anio - e.desde >= 3 && azar.ocurre((e.puesto >= topePuesto(o) ? 0.15 : 1) * Math.max(0.005, 0.03 + c.atributos.disciplina / 2200 + enRasgos(c, 'ascenso') / 2 + (facilidadPara(c, o.habilidad ?? 'liderazgo') - 50) / 1800))) {
    e.puesto += 1;
    e.sueldo = Math.max(e.sueldo, sueldoDe(azar, o, e.puesto, pais, suCiudad(p)));
    e.desde = mundo.anio;
    avisa('ascenso');
  } else if (e.sueldo < base * 1.25) e.sueldo = Math.round(e.sueldo * 1.004);
}
/** Los estudios que hará alguien que ha cumplido los 16 lejos de ti. */
export const planDe = trazarPlan;

const CERCANOS = new Set(['1,0', '0,1', '1,1']);

export const ocupaciones: Sistema = {
  id: 'ocupaciones',

  iniciar: ({ mundo, azar }) => void (mundo.datos.ocupaciones = { de: {}, paroPais: Math.round((11 + azar.normal(2)) * 10) / 10 }),

  nace(ctx, p) {
    const { mundo, azar } = ctx;
    // De quien ya ha muerto se calcula a qué se dedicó en vida.
    const edad = p.fallecimiento?.edad ?? mundo.anio - p.nacimiento.anio;
    if (edad < 16) return;
    const plan = trazarPlan(ctx, p);
    const datos: (typeof mundo.datos.ocupaciones.de)[string] = { plan, empleo: null };
    mundo.datos.ocupaciones.de[p.id] = datos;
    if (edad < plan.fin) return;
    const nacido = p.nacimiento.anio;
    if (p.sexo === 'mujer' && nacido < 1965 && azar.ocurre(nacido < 1945 ? 0.6 : 0.33)) {
      datos.empleo = { estado: 'hogar', puesto: 0, sueldo: 0, desde: nacido + plan.fin };
      return;
    }
    datos.empleo = emplear(ctx, p, plan, Math.max(0, Math.min(edad, 65) - plan.fin));
    if (datos.empleo.estado === 'hogar') return;
    if (edad >= retiroDe(mundo, p) + 1) datos.empleo = jubilar(ctx, p, datos.empleo);
    else if (azar.ocurre((paisDe(mundo, p.id).paro * (mundo.protagonistaId ? rachaParo(mundo, p.id) : 1)) / 110)) datos.empleo.estado = 'paro';
  },

  olvida: ({ mundo }, id) => void delete mundo.datos.ocupaciones.de[id],

  escucha: {
    /** Quien se va contigo deja su trabajo, y el país nuevo tiene su propia situación. */
    'residencia.cambia'({ mundo, azar }, { antes, acompanan }) {
      const o = mundo.datos.ocupaciones, pais = paisDe(mundo);
      if (pais.id !== antes.paisId) o.paroPais = Math.round((pais.paro * (0.9 + azar.decimal() * 0.2) * 10) / Math.sqrt(marchaDe(mundo, pais.id))) / 10;
      for (const id of acompanan) { const e = o.de[id]?.empleo; if (e?.estado === 'trabaja') o.de[id]!.empleo = { ...e, estado: 'paro', sueldo: 0, desde: mundo.anio }; }
    },
    'economia.crisis'({ mundo }) { const o = mundo.datos.ocupaciones, { paro } = paisDe(mundo); o.paroPais = Math.round(Math.min(paro * 2.25, o.paroPais + paro / 3) * 10) / 10; },
  },

  anual(ctx) {
    const { mundo, azar } = ctx;
    const datos = mundo.datos.ocupaciones;
    // La economía tiene rachas: el paro sube y baja alrededor del habitual en el país.
    const { paro } = paisDe(mundo);
    // En las épocas buenas tira hacia abajo y en las malas hacia arriba.
    const tiende = paro * EMPLEO_SEGUN[mundo.datos.mercado.estado];
    datos.paroPais = Math.round(limitar(datos.paroPais + (tiende - datos.paroPais) * 0.17 + azar.normal(paro * 0.14), paro * 0.42, paro * 2.25) * 10) / 10;

    for (const p of Object.values(mundo.personas)) {
      if (p.fallecimiento || p.id === mundo.protagonistaId) continue;
      const edad = edadDe(mundo, p);
      if (edad < 16) continue;
      const suyo = (datos.de[p.id] ??= { plan: trazarPlan(ctx, p), empleo: null });
      // Quien está en tu plantilla sigue ahí mientras tú, o esa persona, no digáis otra cosa.
      if (suyo.empleo?.como && suyo.empleo.estado === 'trabaja' && edad < 66 && mundo.datos.empresas?.tuyas.some((e) => e.equipo?.some((t) => t.id === p.id))) continue;
      const intimo = () => vinculoCon(mundo, p.id) && (CERCANOS.has(grado(mundo, mundo.protagonistaId, p.id)?.join() ?? '') || parejaActual(mundo, p.id) === parejaActual(mundo, mundo.protagonistaId) && !!parejaActual(mundo, p.id));
      anioLaboral(ctx, p, suyo, caracterDe(mundo, p.id), rachaParo(mundo, p.id), (que, empresa) => {
        ctx.emitir('empleo.cambia', { personaId: p.id, que, ...(empresa && { empresa }) });
        if (intimo()) ctx.emitir('diario.anotar', { texto: `${tuPersona(mundo, p.id)} ${contarCambio(p, suyo, que)}`, tipo: 'familia', personas: [p.id], menor: !['jubilacion', 'negocio', 'quiebra'].includes(que) });
      });
    }
  },
};
