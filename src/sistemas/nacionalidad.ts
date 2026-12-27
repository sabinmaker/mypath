import { Azar } from '../motor/azar';
import { gobiernoDe } from '../datos/lugares/laboral';
import { inversionPara, NACIONALIDAD, obligaARenunciar, valeUnAbuelo } from '../datos/nacionalidad';
import { PAISES, paisPorId, type Pais } from '../datos/paises';
import { PERMISOS } from '../datos/residencia';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo } from '../motor/tipos';
import { antecedentesDe, motivoAusente } from './ausencia';
import { elOtro } from './familias';
import { aqui, mundial, paisDe } from './lugar';
import { parejaActual } from './parentesco';
import { origenDe } from './residencia';
import { enMoneda } from './textos';

/** Por qué te la darían. */
export type ViaNacional = 'anios' | 'matrimonio' | 'familia' | 'inversion';
/** Los papeles que has presentado y cuándo contestan. */
export interface Tramite { paisId: string; via: ViaNacional; responden: number }
export interface OpcionNacional { via: ViaNacional; nombre: string; detalle: string; motivo: string | null; coste: number; examen: boolean }

const datos = (mundo: Mundo) => mundo.datos.residencia;
const cuantos = (n: number) => (n === 1 ? '1 año' : `${n} años`);
/** Años que llevas en el país en el que vives. */
export const aniosAqui = (mundo: Mundo) => mundo.anio - datos(mundo).desde;
export const aniosNacionalidad = (mundo: Mundo, pais: Pais = paisDe(mundo)) =>
  pais.id === 'es' && datos(mundo).nacionalidades.some((n) => paisPorId(n).idioma === 'español') ? PERMISOS.hispanosEnEspana : pais.leyes.nacionalidad;
export const costeNacionalidad = (mundo: Mundo) => aqui(mundo, PERMISOS.tasaNacionalidad);

/** Lo que te impide pedir cualquiera ahora mismo. */
function general(mundo: Mundo, paisId: string): string | null {
  const yo = protagonista(mundo), { nacionalidades, tramite, suspenso } = datos(mundo);
  return yo.fallecimiento ? 'Esta vida ha terminado' : nacionalidades.includes(paisId) ? 'Ya la tienes' : edadDe(mundo, yo) < 18 ? 'Podrás pedirla a los 18 años'
    : motivoAusente(mundo) ?? (mundo.datos.sucesos.pendiente ? 'Antes tienes que tomar la decisión pendiente' : tramite ? `Ya tienes unos papeles en marcha: los de ${paisPorId(tramite.paisId).nombre}`
      : suspenso?.paisId === paisId && suspenso.anio === mundo.anio ? 'Este año has suspendido el examen: vuelve el que viene' : antecedentesDe(mundo, 2).length ? 'No se la dan a quien tiene antecedentes graves' : null);
}

/** Las formas de conseguir la nacionalidad de un país y lo que falta para cada una, vivas donde vivas. */
export function viasNacionalidad(mundo: Mundo, paisId: string): OpcionNacional[] {
  const yo = protagonista(mundo), pais = paisPorId(paisId), alli = yo.paisId === paisId, tasa = costeNacionalidad(mundo), comun = general(mundo, paisId), hay = mundo.datos.dinero.efectivo;
  const pagar = (coste: number) => (hay < coste ? `Cuesta ${enMoneda(mundo, coste)}` : null);
  const piden = aniosNacionalidad(mundo, pais), faltan = piden - (alli ? aniosAqui(mundo) : 0), lista: OpcionNacional[] = [];
  lista.push({ via: 'anios', nombre: 'Viviendo allí', detalle: `Piden ${cuantos(piden)} seguidos en el país y un examen fácil`, coste: tasa, examen: true,
    motivo: comun ?? (!alli ? `Tendrías que vivir allí ${cuantos(piden)}` : datos(mundo).permiso?.via === 'estudios' ? 'El permiso de estudios no cuenta' : faltan > 0 ? `Te ${faltan === 1 ? 'falta 1 año' : `faltan ${faltan} años`} viviendo aquí` : pagar(tasa)) });
  const p = parejaActual(mundo, yo.id), con = p?.tipo === 'matrimonio' ? elOtro(p, yo.id) : null, suya = con && origenDe(mundo, con) === paisId, boda = mundo.datos.romance.boda, desde = boda && boda.con === con ? boda.anio : p?.desde ?? mundo.anio;
  const hacen = alli ? NACIONALIDAD.casados.alli : NACIONALIDAD.casados.fuera, resta = hacen - (mundo.anio - desde);
  lista.push({ via: 'matrimonio', nombre: 'Por matrimonio', detalle: `Con alguien de allí, tras ${cuantos(NACIONALIDAD.casados.alli)} de casados si vivís en el país o ${cuantos(NACIONALIDAD.casados.fuera)} si vivís fuera, y un examen fácil`, coste: tasa, examen: true,
    motivo: comun ?? (!con ? 'No tienes cónyuge' : !suya ? `${persona(mundo, con).nombre} no es de allí` : resta > 0 ? `Te ${resta === 1 ? 'falta 1 año' : `faltan ${resta} años`} de matrimonio` : pagar(tasa)) });
  const padres = yo.progenitores.filter((id) => mundo.personas[id]), abuelos = padres.flatMap((id) => persona(mundo, id).progenitores).filter((id) => mundo.personas[id]), conAbuelo = valeUnAbuelo(paisId);
  const de = [...padres, ...(conAbuelo ? abuelos : [])].find((id) => origenDe(mundo, id) === paisId);
  lista.push({ via: 'familia', nombre: conAbuelo ? 'Por tus padres o abuelos' : 'Por tus padres', detalle: conAbuelo ? 'Con un padre, una madre o un abuelo de allí' : 'Con un padre o una madre de allí', coste: tasa, examen: false,
    motivo: comun ?? (!de ? `Nadie de tu familia es de allí${conAbuelo ? '' : ', y no cuentan los abuelos'}` : pagar(tasa)) });
  const inversion = inversionPara(paisId);
  if (inversion) { const coste = mundial(mundo, inversion); lista.push({ via: 'inversion', nombre: 'Por una gran inversión', detalle: `Pones ${enMoneda(mundo, coste)} en el país y no hace falta vivir allí`, coste, examen: false, motivo: comun ?? pagar(coste) }); }
  return lista;
}
export const renunciarias = (mundo: Mundo, paisId: string) => obligaARenunciar(paisId, datos(mundo).nacionalidades);
/** Lo cerca que estás de la de cada país: primero las que ya puedes pedir. */
export function paisesNacionalidad(mundo: Mundo): { pais: Pais; puedes: boolean; tuya: boolean }[] {
  const { nacionalidades } = datos(mundo);
  return PAISES.map((pais) => ({ pais, tuya: nacionalidades.includes(pais.id), puedes: !nacionalidades.includes(pais.id) && viasNacionalidad(mundo, pais.id).some((v) => !v.motivo) }))
    .sort((a, b) => Number(b.tuya) - Number(a.tuya) || Number(b.puedes) - Number(a.puedes) || a.pais.nombre.localeCompare(b.pais.nombre, 'es'));
}

/** Tres preguntas fáciles sobre el país. Las mismas durante todo el año. */
export function examenPais(mundo: Mundo, paisId: string): { texto: string; opciones: string[]; buena: number }[] {
  const pais = paisPorId(paisId);
  let h = mundo.semilla ^ (mundo.anio * 7919);
  for (const c of paisId) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const azar = new Azar({ azar: h }), barajar = <T>(x: readonly T[]) => { const quedan = [...x], salen: T[] = []; while (quedan.length) salen.push(quedan.splice(azar.entero(0, quedan.length - 1), 1)[0]!); return salen; };
  const con = (texto: string, bien: string, resto: string[]) => { const opciones = barajar([bien, ...barajar([...new Set(resto)].filter((x) => x !== bien)).slice(0, 2)]); return { texto, opciones, buena: opciones.indexOf(bien) }; };
  const otros = PAISES.filter((p) => p.id !== paisId), rey = gobiernoDe(paisId) === 'monarquia', grandes = [...pais.ciudades].sort((a, b) => b.poblacion - a.poblacion);
  const posibles = [
    con(`¿Qué ciudad está en ${pais.nombre}?`, grandes[0]!.nombre, barajar(otros).slice(0, 12).map((p) => [...p.ciudades].sort((a, b) => b.poblacion - a.poblacion)[0]!.nombre)),
    con(`¿En qué continente está ${pais.nombre}?`, pais.continente, otros.map((p) => p.continente)),
    con(`¿Con qué moneda se paga en ${pais.nombre}?`, pais.moneda, otros.map((p) => p.moneda)),
    con(`¿Quién es el jefe del Estado en ${pais.nombre}?`, rey ? 'Un rey o una reina' : 'Un presidente o una presidenta', [rey ? 'Un presidente o una presidenta' : 'Un rey o una reina', 'Un general elegido cada año']),
    ...(grandes.length > 2 && grandes[0]!.poblacion > grandes[1]!.poblacion * 1.15 ? [con(`¿Cuál es la ciudad más grande de ${pais.nombre}?`, grandes[0]!.nombre, grandes.slice(1, 5).map((c) => c.nombre))] : []),
  ];
  return barajar(posibles).slice(0, NACIONALIDAD.preguntas);
}
export const apruebaPais = (mundo: Mundo, paisId: string, respuestas: number[]) => examenPais(mundo, paisId).filter((p, i) => respuestas[i] === p.buena).length >= NACIONALIDAD.aprueba;

export function pedir(ctx: Contexto, paisId: string, via: ViaNacional, respuestas: number[] = []) {
  const { mundo, azar } = ctx, v = viasNacionalidad(mundo, paisId).find((x) => x.via === via), pais = paisPorId(paisId), d = datos(mundo);
  if (!v || v.motivo) throw new Error(v?.motivo ?? 'No es posible');
  if (v.examen && !apruebaPais(mundo, paisId, respuestas)) {
    d.suspenso = { paisId, anio: mundo.anio };
    ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: -3 });
    return ctx.emitir('diario.anotar', { texto: `Has suspendido el examen para la nacionalidad de ${pais.nombre}. El funcionario te ha dado un folleto. Puedes volver el año que viene.`, importante: true });
  }
  delete d.suspenso;
  ctx.emitir('dinero.mueve', { concepto: via === 'inversion' ? `Inversión en ${pais.nombre}` : 'Papeles de nacionalidad', importe: -v.coste });
  d.tramite = { paisId, via, responden: mundo.anio + (azar.ocurre(0.3) ? 2 : 1) };
  ctx.emitir('diario.anotar', { texto: `${v.examen ? 'Has aprobado el examen y has' : 'Has'} pedido la nacionalidad de ${pais.nombre}. Ahora toca esperar: tu carpeta es la de abajo.`, importante: true });
}

/** Contestan a los papeles que presentaste. */
export function responder(ctx: Contexto) {
  const { mundo } = ctx, d = datos(mundo), t = d.tramite;
  if (!t || t.responden > mundo.anio || mundo.datos.sucesos.pendiente) return;
  const pais = paisPorId(t.paisId);
  if (antecedentesDe(mundo, 2).length) {
    delete d.tramite;
    ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: -6 });
    return ctx.emitir('diario.anotar', { texto: `${pais.nombre} no te da la nacionalidad: han visto tus antecedentes.`, importante: true });
  }
  if (!obligaARenunciar(t.paisId, d.nacionalidades)) return conceder(ctx, t.paisId, false);
  const otras = d.nacionalidades.map((x) => paisPorId(x).nombre).join(' y ');
  ctx.emitir('decision.plantear', { origen: 'residencia', sucesoId: 'renuncia', espera: true, texto: `Te conceden la nacionalidad de ${pais.nombre}, pero no dejan tener otra: tendrías que renunciar a la de ${otras}.`,
    opciones: [{ id: 'renunciar', texto: `Renunciar y ser de ${pais.nombre}` }, { id: 'quedarte', texto: `Quedarte con la de ${otras}`, detalle: 'Se pierden los papeles' }] });
}
export function trasRenuncia(ctx: Contexto, opcion: string) {
  const d = datos(ctx.mundo), t = d.tramite;
  if (!t) return;
  if (opcion === 'renunciar') return conceder(ctx, t.paisId, true);
  delete d.tramite;
  ctx.emitir('diario.anotar', { texto: `Has dicho que no a la nacionalidad de ${paisPorId(t.paisId).nombre}. No querías dejar de ser de donde eres.` });
}
function conceder(ctx: Contexto, paisId: string, sola: boolean) {
  const { mundo } = ctx, d = datos(mundo), aquiVives = protagonista(mundo).paisId;
  delete d.tramite;
  d.nacionalidades = sola ? [paisId] : [...d.nacionalidades, paisId];
  if (paisId === aquiVives) { d.permiso = null; d.irregular = 0; }
  // Quien renuncia a la del país en el que vive se queda como residente.
  else if (!d.nacionalidades.includes(aquiVives) && !d.permiso) d.permiso = { via: 'permanente', desde: mundo.anio };
  ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 10 });
  ctx.emitir('diario.anotar', { texto: `Ya tienes la nacionalidad de ${paisPorId(paisId).nombre}. Has jurado, has firmado y habéis salido todos en la foto con los ojos cerrados.`, importante: true });
}
