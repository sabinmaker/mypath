/** La carrera militar. El sueldo, el rango y los compañeros los lleva `trabajo`; aquí va lo que solo pasa en un cuartel. */
import { motivoAntecedentes, motivoAusente } from './ausencia';
import { motivoReinar } from './corona';
import { teAfecta } from './normas';
import { ACCIONES_MILITARES, ANIOS_CONTRATO, CUERPOS, ESCALAS, ESPECIALIDADES_MILITARES, especialidadMilitar, MEDALLAS, MISIONES, misionPorId, PERMANENTE, REQUISITOS_ASCENSO, type AccionMilitar, type Cuerpo, type Escala } from '../datos/ejercito';
import { SIN_MAR, tieneEjercito } from '../datos/lugares/laboral';
import { oficioPorId } from '../datos/oficios';
import { ciudadPorId } from '../datos/paises';
import { RANGO } from '../datos/titulos';
import { edadDe, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { guerraAbierta } from './noticias';
import type { ComoVuelves, Guerra, Soldado } from './guerra';
import { caracterDe, facilidadPara } from './caracter';
import { azarDe } from './aparte';
import { hacer, motivoNoHacer, type Requisitos } from './energia';
import { tusTitulos } from './estudios';
import { elOtro } from './familias';
import { ciudadDe, paisDe, renta } from './lugar';
import { nombreLocal } from './nombres';
import { hijosDe, parejaActual } from './parentesco';
import { limitar, saludDe } from './salud';
import { conSuerte } from './suerte';
import { nombrePuesto } from './ocupaciones';
import { conPapel, vinculoCon } from './vinculos';

export interface Servicio {
  cuerpo: Cuerpo; escala: Escala; especialidad: string | null;
  fase: 'instruccion' | 'servicio';
  /** De 0 a 100. */
  formacion: number;
  destino: string;
  /** Tu destino está lejos de casa. */
  lejos: boolean;
  desde: number;
  /** `null` cuando ya eres militar de carrera. */
  contratoHasta: number | null;
  mision: string | null;
  misiones: { anio: number; id: string }[];
  medallas: { anio: number; nombre: string }[];
  /** Lo que decidiste en la misión: 2 acertaste, 0 no. */
  va?: 0 | 1 | 2;
  /** Quienes están a tus órdenes. */
  unidad?: Soldado[];
  guerra?: Guerra | null;
  guerras?: { anio: number; a: string; b: string; como: ComoVuelves; dureza: number }[];
}
declare module '../motor/tipos' {
  interface DatosSistemas { ejercito: { actual: Servicio | null; antes: (Pick<Servicio, 'cuerpo' | 'escala' | 'desde' | 'medallas'> & { hasta: number; puesto: number })[]; intento: number | null } }
  interface Eventos {
    'ejercito.alistar': { cuerpo: Cuerpo; escala: Escala };
    'ejercito.accion': { id: AccionMilitar };
    'ejercito.ascenso': Record<string, never>;
    'ejercito.destino': Record<string, never>;
    'ejercito.dejar': { aLaFuerza?: true };
    'ejercito.sale': { id: string };
    'ejercito.expulsa': { motivo: string };
  }
}

const datos = (mundo: Mundo) => mundo.datos.ejercito;
/** Tu expediente, si sigues en activo. */
export const servicioDe = (mundo: Mundo): Servicio | null => { const { empleo } = mundo.datos.trabajo; return empleo && oficioPorId(empleo.oficio).aparte === 'ejercito' ? datos(mundo).actual : null; };
export const cuerposDe = (mundo: Mundo): Cuerpo[] => (Object.keys(CUERPOS) as Cuerpo[]).filter((c) => c !== 'mar' || !SIN_MAR.has(paisDe(mundo).id));
/** Años de uniforme, contando otras veces. */
export const aniosServicio = (mundo: Mundo) => datos(mundo).antes.reduce((n, a) => n + a.hasta - a.desde, 0) + (servicioDe(mundo) ? mundo.anio - servicioDe(mundo)!.desde : 0);

export function motivoNoAlistarse(mundo: Mundo, escala: Escala): string | null {
  const yo = protagonista(mundo), edad = edadDe(mundo, yo), e = ESCALAS[escala], pais = paisDe(mundo), { nivel } = tusTitulos(mundo);
  if (yo.fallecimiento) return 'Esta vida ha terminado';
  if (!tieneEjercito(pais.id)) return `${pais.nombre} no tiene ejército`;
  if (servicioDe(mundo)) return 'Ya estás dentro';
  const fuera = motivoAusente(mundo) ?? motivoReinar(mundo) ?? motivoAntecedentes(mundo);
  if (fuera) return fuera;
  if (teAfecta(mundo, 'empleo')) return 'Aquí las mujeres no pueden alistarse';
  if (edad < e.edad[0]) return `Desde los ${e.edad[0]} años`;
  if (edad > e.edad[1]) return `Hasta los ${e.edad[1]} años`;
  if (!mundo.datos.residencia.nacionalidades.includes(pais.id)) return 'Necesitas la nacionalidad del país';
  if (RANGO[nivel] < (escala === 'oficial' ? RANGO.grado : RANGO.eso)) return `Piden ${e.pide.toLowerCase()}`;
  if (saludDe(mundo, yo.id) < 55 || mundo.datos.enfermedades.baja > 0.1) return 'No pasarías el reconocimiento médico';
  if (Object.values(mundo.datos.habitos.adicciones).some((x) => x! >= 40)) return 'No pasarías el reconocimiento médico';
  if (caracterDe(mundo, yo.id).atributos.fisico < e.fisico) return 'Te falta forma física';
  if (mundo.datos.politica.partidoId) return 'Antes tienes que dejar tu partido';
  if (mundo.datos.sucesos.pendiente) return 'Antes tienes que tomar la decisión pendiente';
  return datos(mundo).intento === mundo.anio ? 'Este año ya te has presentado' : null;
}
export function probabilidadAlistarse(mundo: Mundo, escala: Escala): number {
  const { atributos } = caracterDe(mundo, mundo.protagonistaId);
  return limitar((escala === 'oficial' ? 0.34 : 0.6) + (atributos.fisico - 52) / 120 + (atributos.disciplina - 50) / 140 + (escala === 'oficial' ? (atributos.inteligencia - 55) / 120 : 0), 0.08, 0.95);
}

const requisito = (id: AccionMilitar): Requisitos => { const a = ACCIONES_MILITARES.find((x) => x.id === id)!; return { clave: `ejercito:${id}`, energia: a.energia, fisica: a.fisica, porAnio: a.porAnio }; };
export const motivoNoAccionMilitar = (mundo: Mundo, id: AccionMilitar): string | null => {
  const s = servicioDe(mundo);
  return !s ? 'No estás en el ejército' : s.guerra ? 'Estás en zona de guerra' : s.mision ? 'Estás en una misión' : id === 'companeros' && !conPapel(mundo, 'trabajo').length ? 'No tienes compañeros' : motivoNoHacer(mundo, requisito(id));
};

/** Lo que falta para el siguiente rango. */
export function motivoNoRango(mundo: Mundo): string | null {
  const s = servicioDe(mundo), e = mundo.datos.trabajo.empleo;
  if (!s || !e) return 'No estás en el ejército';
  const r = REQUISITOS_ASCENSO[s.escala][e.puesto];
  if (e.puesto >= oficioPorId(e.oficio).puestos.length - 1 || !r) return 'Has llegado a lo más alto';
  if (s.fase === 'instruccion') return 'Antes tienes que terminar la instrucción';
  const faltan = r.anios - (mundo.anio - e.puestoDesde);
  return faltan > 0 ? `${faltan === 1 ? 'Falta 1 año' : `Faltan ${faltan} años`} en tu rango` : s.formacion < r.formacion ? 'Te falta formación' : e.rendimiento < 45 ? 'Tu rendimiento no da para un ascenso' : null;
}
export function probabilidadRango(mundo: Mundo): number {
  const e = mundo.datos.trabajo.empleo!, s = servicioDe(mundo)!, c = caracterDe(mundo, mundo.protagonistaId), jefe = conPapel(mundo, 'jefe')[0], r = REQUISITOS_ASCENSO[s.escala][e.puesto]!;
  return limitar(0.46 - e.puesto * 0.07 + (e.rendimiento - 55) / 110 + (s.formacion - r.formacion) / 120 + (c.atributos.disciplina - 50) / 200 + ((c.habilidades.liderazgo ?? 0) - 20) / 220 + (jefe ? (vinculoCon(mundo, jefe)!.cercania - 40) / 300 : 0) + s.medallas.length * 0.03, 0.04, 0.92);
}
const ASCENSO: Requisitos = { clave: 'ejercito:ascenso', energia: 5 };
export const motivoNoAscenso = (mundo: Mundo) => motivoNoRango(mundo) ?? motivoNoHacer(mundo, ASCENSO);
const DESTINO: Requisitos = { clave: 'ejercito:destino', energia: 3 };
export const motivoNoDestino = (mundo: Mundo) => { const s = servicioDe(mundo); return !s ? 'No estás en el ejército' : !s.lejos ? 'Ya estás cerca de casa' : s.mision ? 'Estás en una misión' : motivoNoHacer(mundo, DESTINO); };

const base = (ctx: Contexto, cuerpo: Cuerpo) => `${CUERPOS[cuerpo].base} ${nombreLocal(ctx.azar, paisDe(ctx.mundo))}`;
export function condecorar(ctx: Contexto, s: Servicio, nombre: string) {
  s.medallas.push({ anio: ctx.mundo.anio, nombre });
  ctx.emitir('persona.efecto', { personaId: ctx.mundo.protagonistaId, felicidad: 7 });
  ctx.emitir('reputacion.cambia', { puntos: 4 });
  ctx.emitir('carrera.prestigio', { puntos: 4 });
  ctx.emitir('diario.anotar', { texto: `Te han dado la ${nombre[0]!.toLowerCase()}${nombre.slice(1)}. Pesa menos de lo que parece y te has puesto más [recto|recta] de lo normal.`.replace(/\[([^|]*)\|([^\]]*)\]/, protagonista(ctx.mundo).sexo === 'hombre' ? '$1' : '$2'), importante: true });
}
export function losTuyos(ctx: Contexto, puntos: number) {
  const { mundo } = ctx, yo = mundo.protagonistaId, p = parejaActual(mundo, yo);
  if (p) ctx.emitir('vinculo.cambia', { personaId: elOtro(p, yo), cercania: puntos, suceso: true });
  for (const h of hijosDe(mundo, yo)) if (!h.fallecimiento && vinculoCon(mundo, h.id)) ctx.emitir('vinculo.cambia', { personaId: h.id, cercania: puntos * 0.8, suceso: true });
}
/** Se acaba el uniforme: el expediente queda guardado. */
function archivar(mundo: Mundo) {
  const d = datos(mundo), s = d.actual;
  if (!s) return;
  const puesto = mundo.datos.trabajo.empleo && servicioDe(mundo) ? mundo.datos.trabajo.empleo.puesto : (mundo.datos.trabajo.historial.findLast((h) => h.oficio === ESCALAS[s.escala].oficio)?.puesto ?? 0);
  d.antes.push({ cuerpo: s.cuerpo, escala: s.escala, desde: s.desde, medallas: s.medallas, hasta: mundo.anio, puesto });
  d.actual = null;
}

function volver(ctx: Contexto, s: Servicio) {
  const { mundo, azar } = ctx, m = misionPorId(s.mision!), yo = mundo.protagonistaId;
  const va = s.va ?? 1;
  s.mision = null;
  delete s.va;
  s.misiones.push({ anio: mundo.anio, id: m.id });
  s.formacion = limitar(s.formacion + 4 + m.dureza);
  ctx.emitir('dinero.mueve', { concepto: 'Plus de misión', importe: renta(mundo, 2200 + m.dureza * 1500) });
  ctx.emitir('trabajo.rinde', { puntos: 2 + m.dureza + va * 2 });
  ctx.emitir('estres.cambia', { puntos: m.dureza * 6 });
  losTuyos(ctx, -1.5 - m.dureza);
  ctx.emitir('diario.anotar', { texto: azar.elegir(m.vuelta), importante: true });
  const mal = azar.ocurre([0, 0.03, 0.07, 0.15][m.dureza]! * [1.9, 1, 0.5][va]!);
  ctx.emitir('persona.efecto', { personaId: yo, felicidad: mal ? -12 : m.dureza === 3 ? -3 : 3, salud: mal ? -9 : -m.dureza });
  if (mal) ctx.emitir('diario.anotar', { texto: 'La misión se complicó y has vuelto con una lesión. Te han dado unos meses para recuperarte, y los médicos preguntan también por cómo duermes.', tipo: 'salud', importante: true });
  if (azar.ocurre(0.1 + m.dureza * 0.1 + va * 0.13)) condecorar(ctx, s, m.id === 'paz' ? MEDALLAS.paz : azar.ocurre(0.2) ? MEDALLAS.merito : MEDALLAS.solidaria);
}

export const ejercito: Sistema = {
  id: 'ejercito',
  propio: true,
  iniciar: ({ mundo }) => void (mundo.datos.ejercito = { actual: null, antes: [], intento: null }),

  anual(ctx) {
    const { mundo, azar } = ctx, d = datos(mundo), yo = protagonista(mundo);
    if (!d.actual || yo.fallecimiento) return;
    const s = servicioDe(mundo);
    if (!s) return archivar(mundo);
    const e = mundo.datos.trabajo.empleo!, o = oficioPorId(e.oficio), edad = edadDe(mundo, yo), anios = mundo.anio - s.desde, c = caracterDe(mundo, yo.id);
    if (edad >= o.hasta!) {
      ctx.emitir('diario.anotar', { texto: `Has cumplido la edad y pasas a la reserva después de ${anios} años de uniforme. Has entregado la taquilla y te has quedado la foto que había dentro.`, importante: true });
      archivar(mundo);
      return ctx.emitir('trabajo.retira', {});
    }
    s.formacion = Math.round(limitar(s.formacion + 2.2 + (c.atributos.disciplina - 50) / 40 + (e.rendimiento - 50) / 50) * 10) / 10;
    ctx.emitir('persona.aprende', { personaId: yo.id, atributos: { fisico: 0.5, disciplina: 0.5 }, ...(s.especialidad && { habilidad: [especialidadMilitar(s.especialidad).habilidad, 1.6] }) });
    if (s.mision) volver(ctx, s);
    if (s.lejos) losTuyos(ctx, -1.5);
    if (s.fase === 'instruccion') {
      s.fase = 'servicio';
      s.formacion = limitar(s.formacion + 12);
      const posibles = ESPECIALIDADES_MILITARES.filter((x) => x.cuerpos.includes(s.cuerpo)).map((x) => ({ x, n: (c.habilidades[x.habilidad] ?? 0) * 0.65 + facilidadPara(c, x.habilidad) * 0.35 + azar.entero(0, 12) })).sort((a, b) => b.n - a.n).slice(0, 4);
      return ctx.emitir('decision.plantear', { origen: 'ejercito', sucesoId: 'especialidad', espera: true, texto: 'Has terminado la instrucción. Con tus notas puedes elegir especialidad.', opciones: posibles.map(({ x }) => ({ id: x.id, texto: x.nombre })) });
    }
    if (anios > 0 && anios % 10 === 0) condecorar(ctx, s, MEDALLAS.servicio);
    if (s.contratoHasta !== null && mundo.anio >= s.contratoHasta) {
      if (e.rendimiento < 32) { archivar(mundo); return ctx.emitir('trabajo.deja', { despido: 'Ha terminado tu contrato con el ejército y no te lo han renovado.' }); }
      if (anios >= PERMANENTE) { s.contratoHasta = null; ctx.emitir('diario.anotar', { texto: 'Ya eres militar de carrera: tu contrato no caduca. Tus botas, sí.', importante: true }); }
      else return ctx.emitir('decision.plantear', { origen: 'ejercito', sucesoId: 'contrato', espera: true, texto: 'Se acaba tu contrato con el ejército.', opciones: [{ id: 'renovar', texto: `Renovar ${ANIOS_CONTRATO} años` }, { id: 'salir', texto: 'Volver a la vida civil' }] });
    }
    // Los ascensos llegan también sin pedirlos.
    if (!motivoNoRango(mundo) && azar.ocurre(probabilidadRango(mundo) * 0.35)) ctx.emitir('trabajo.sube', {});
    // Con un conflicto abierto en el mundo, llaman más.
    if (azar.ocurre(guerraAbierta(mundo) ? 0.32 : 0.24) && edad < 54 && !s.guerra) {
      const hechas = new Set(s.misiones.slice(-6).map((x) => x.id)), van = MISIONES.filter((x) => x.cuerpos.includes(s.cuerpo) && (x.dureza < 3 || azar.ocurre(0.5)) || x.id === 'humanitaria'), m = azar.elegir(van.filter((x) => !hechas.has(x.id)).length ? van.filter((x) => !hechas.has(x.id)) : van);
      return ctx.emitir('decision.plantear', { origen: 'ejercito', sucesoId: `mision:${m.id}`, espera: true, texto: m.propuesta, opciones: [{ id: 'ir', texto: 'Ir con tu unidad' }, { id: 'pedir', texto: 'Pedir quedarte por motivos familiares' }, { id: 'apoyo', texto: 'Ofrecerte para el apoyo desde aquí' }] });
    }
    if (azar.ocurre(0.09)) ctx.emitir('decision.plantear', { origen: 'ejercito', sucesoId: 'destino', espera: true, texto: `Te cambian de destino: a partir de ahora servirás en ${base(ctx, s.cuerpo)}, a varias horas de aquí.`, opciones: [{ id: 'ir', texto: 'Ir y venir los fines de semana' }, ...(paisDe(mundo).ciudades.length > 1 && !mundo.datos.residencia.oferta ? [{ id: 'mudar', texto: 'Pedir un destino en otra ciudad y mudarte' }] : []), { id: 'recurrir', texto: 'Pedir quedarte donde estás' }] });
  },

  escucha: {
    'ejercito.alistar'(ctx, { cuerpo, escala }) {
      const { mundo, azar } = ctx, motivo = motivoNoAlistarse(mundo, escala), d = datos(mundo), yo = protagonista(mundo);
      if (motivo) throw new Error(motivo);
      if (!cuerposDe(mundo).includes(cuerpo)) throw new Error('Aquí no hay marina');
      d.intento = mundo.anio;
      if (!azar.ocurre(conSuerte(mundo, probabilidadAlistarse(mundo, escala)))) {
        ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: -4 });
        return ctx.emitir('diario.anotar', { texto: 'Te has presentado a las pruebas del ejército y no las has pasado. Puedes volver a intentarlo el año que viene.', importante: true });
      }
      if (d.actual) archivar(mundo);
      const academia = `Academia ${nombreLocal(azar, paisDe(mundo))}`;
      const antes = d.antes.findLast((a) => a.escala === escala);
      d.actual = { cuerpo, escala, especialidad: null, fase: 'instruccion', formacion: antes ? 30 : 12, destino: academia, lejos: true, desde: mundo.anio, contratoHasta: escala === 'tropa' ? mundo.anio + ANIOS_CONTRATO : null, mision: null, misiones: [], medallas: [] };
      ctx.emitir('trabajo.entra', { entrada: { oficio: ESCALAS[escala].oficio, puesto: Math.min(antes?.puesto ?? 0, 1), empresa: academia, jornada: 'completa' }, fijo: escala === 'oficial', rendimiento: 50 });
      ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: 5 });
      ctx.emitir('diario.anotar', { texto: `Has entrado en ${cuerpo === 'tierra' ? 'el Ejército de Tierra' : cuerpo === 'mar' ? 'la Marina' : 'la Fuerza Aérea'}. El primer día has aprendido a hacer la cama y, el segundo, a rehacerla.`, importante: true });
    },

    'ejercito.accion'(ctx, { id }) {
      const { mundo, azar } = ctx, motivo = motivoNoAccionMilitar(mundo, id), s = servicioDe(mundo)!, yo = mundo.protagonistaId;
      if (motivo) throw new Error(motivo);
      const a = ACCIONES_MILITARES.find((x) => x.id === id)!, rinde = hacer(ctx, requisito(id));
      let con: string | undefined;
      if (id === 'entrenar') { ctx.emitir('persona.aprende', { personaId: yo, atributos: { fisico: 1.8 * rinde, disciplina: 0.6 * rinde }, habilidad: ['deporte', 2 * rinde] }); ctx.emitir('trabajo.rinde', { puntos: 4 * rinde }); s.formacion = limitar(s.formacion + 2 * rinde); }
      if (id === 'curso') { s.formacion = Math.round(limitar(s.formacion + 7 * rinde) * 10) / 10; ctx.emitir('trabajo.rinde', { puntos: 2 }); if (s.especialidad) ctx.emitir('persona.aprende', { personaId: yo, habilidad: [especialidadMilitar(s.especialidad).habilidad, 3 * rinde] }); }
      if (id === 'permiso') { ctx.emitir('energia.cambia', { puntos: 14 }); ctx.emitir('estres.cambia', { puntos: -9 }); losTuyos(ctx, 4); ctx.emitir('persona.efecto', { personaId: yo, felicidad: 4 }); }
      if (id === 'companeros') { con = azar.elegir(conPapel(mundo, 'trabajo')); ctx.emitir('vinculo.cambia', { personaId: con, cercania: 7 * rinde }); const jefe = conPapel(mundo, 'jefe')[0]; if (jefe) ctx.emitir('vinculo.cambia', { personaId: jefe, cercania: 3 * rinde }); }
      ctx.emitir('diario.anotar', { texto: azar.elegir(a.textos), menor: true, ...(con && { personas: [con] }) });
    },

    'ejercito.ascenso'(ctx) {
      const { mundo, azar } = ctx, motivo = motivoNoAscenso(mundo);
      if (motivo) throw new Error(motivo);
      hacer(ctx, ASCENSO);
      if (azar.ocurre(conSuerte(mundo, probabilidadRango(mundo)))) return ctx.emitir('trabajo.sube', {});
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: -4 });
      ctx.emitir('diario.anotar', { texto: 'Te has presentado al ascenso y esta vez no ha sido. Había tres plazas y nueve buenos expedientes.', menor: true });
    },

    'ejercito.destino'(ctx) {
      const { mundo, azar } = ctx, motivo = motivoNoDestino(mundo), s = servicioDe(mundo)!;
      if (motivo) throw new Error(motivo);
      hacer(ctx, DESTINO);
      const e = mundo.datos.trabajo.empleo!;
      if (!azar.ocurre(conSuerte(mundo, limitar(0.3 + (e.rendimiento - 50) / 120 + e.puesto * 0.06, 0.08, 0.85)))) return ctx.emitir('diario.anotar', { texto: 'Has pedido un destino cerca de casa. Hay lista de espera, y la lista también espera.', menor: true });
      s.lejos = false;
      s.destino = `${CUERPOS[s.cuerpo].base} de ${ciudadDe(mundo).nombre}`;
      ctx.emitir('trabajo.sede', { empresa: s.destino });
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 6 });
      ctx.emitir('diario.anotar', { texto: 'Te han concedido un destino cerca de casa. Vuelves a dormir en tu cama entre semana.' });
    },

    'ejercito.sale'(ctx, { id }) {
      const { mundo } = ctx, s = servicioDe(mundo), { caso, nombre } = misionPorId(id), azar = azarDe(mundo, `paso:${id}`), orden = [0, 1, 2];
      if (!s) return;
      for (let i = 2; i > 0; i--) { const j = azar.entero(0, i); [orden[i], orden[j]] = [orden[j]!, orden[i]!]; }
      s.mision = id;
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: -2 });
      ctx.emitir('diario.anotar', { texto: `Sales de misión: ${nombre.toLowerCase()}. En casa te han hecho la maleta entre todos, y no cabía nada más.`, importante: true });
      ctx.emitir('decision.plantear', { origen: 'ejercito', sucesoId: `paso:${id}`, ya: true, texto: `${caso.historia} ${caso.pistas.map((x) => `${x}.`).join(' ')}`, opciones: orden.map((i) => ({ id: String(i), texto: caso.opciones[i]!.texto })) });
    },
    'ejercito.expulsa'(ctx, { motivo }) { if (!servicioDe(ctx.mundo)) return; archivar(ctx.mundo); ctx.emitir('trabajo.deja', { despido: motivo }); },

    'ejercito.dejar'(ctx, { aLaFuerza }) {
      const { mundo } = ctx, s = servicioDe(mundo);
      if (!s) throw new Error('No estás en el ejército');
      if (s.guerra && !aLaFuerza) throw new Error('Estás en zona de guerra');
      if (mundo.datos.sucesos.pendiente && !aLaFuerza) throw new Error('Antes tienes que tomar la decisión pendiente');
      archivar(mundo);
      ctx.emitir('trabajo.deja', {});
      ctx.emitir('diario.anotar', { texto: 'Has dejado el ejército. Los primeros días te sigues despertando a la hora del toque.', importante: true });
    },

    'residencia.cambia'(ctx, { oferta }) {
      const { mundo, azar } = ctx, d = datos(mundo);
      if (!d.actual) return;
      if (oferta?.oficio !== ESCALAS[d.actual.escala].oficio) return archivar(mundo);
      // Un traslado dentro del ejército: sigues con tu expediente.
      Object.assign(d.actual, { destino: oferta.empresa, lejos: false, mision: null });
      ctx.emitir('trabajo.rinde', { puntos: azar.entero(0, 4) });
    },

    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) {
      const { mundo, azar } = ctx, s = servicioDe(mundo);
      if (origen !== 'ejercito' || !s || sucesoId === 'guerra') return;
      const yo = mundo.protagonistaId, e = mundo.datos.trabajo.empleo!;
      if (sucesoId === 'especialidad') {
        s.especialidad = opcionId;
        s.destino = base(ctx, s.cuerpo);
        s.lejos = azar.ocurre(0.5);
        ctx.emitir('trabajo.sede', { empresa: s.destino });
        return ctx.emitir('diario.anotar', { texto: `Has terminado la instrucción. Tu especialidad: ${especialidadMilitar(opcionId).nombre.toLowerCase()}. Tu primer destino: ${s.destino}${s.lejos ? ', lejos de casa' : ', cerca de casa'}.`, importante: true });
      }
      if (sucesoId === 'contrato') {
        if (opcionId === 'renovar') { s.contratoHasta = mundo.anio + ANIOS_CONTRATO; return ctx.emitir('diario.anotar', { texto: `Has renovado con el ejército hasta ${s.contratoHasta}.` }); }
        const puesto = nombrePuesto(e.oficio, e.puesto, protagonista(mundo)).toLowerCase();
        archivar(mundo);
        return ctx.emitir('trabajo.deja', { despido: `Has terminado tu contrato y vuelves a la vida civil. Te vas como ${puesto}.` });
      }
      if (sucesoId === 'destino') {
        if (opcionId === 'mudar') {
          const ciudad = azar.elegir(paisDe(mundo).ciudades.filter((c) => c.id !== protagonista(mundo).ciudadId)), empresa = `${CUERPOS[s.cuerpo].base} de ${ciudadPorId(ciudad.id).nombre}`;
          ctx.emitir('residencia.ofrecen', { ciudadId: ciudad.id, oficio: e.oficio, puesto: e.puesto, empresa, sueldo: e.sueldo });
          return ctx.emitir('diario.anotar', { texto: `Te esperan en ${empresa} hasta el año que viene. Mientras no te mudes, sigues donde estabas.`, importante: true });
        }
        if (opcionId === 'recurrir' && azar.ocurre(conSuerte(mundo, limitar(0.35 + (e.rendimiento - 50) / 130, 0.1, 0.8)))) return ctx.emitir('diario.anotar', { texto: 'Has pedido quedarte y te han dejado. No preguntes cuánto durará.' });
        s.lejos = true;
        s.destino = base(ctx, s.cuerpo);
        ctx.emitir('trabajo.sede', { empresa: s.destino });
        ctx.emitir('persona.efecto', { personaId: yo, felicidad: -4 });
        return ctx.emitir('diario.anotar', { texto: `Nuevo destino: ${s.destino}. Los viernes conoces a todo el autobús por su nombre.` });
      }
      const id = sucesoId.split(':')[1]!;
      if (sucesoId.startsWith('paso:')) { const o = misionPorId(id).caso.opciones[Number(opcionId)]!; s.va = o.vale; return ctx.emitir('diario.anotar', { texto: o.pasa, menor: true }); }
      if (opcionId === 'pedir' && azar.ocurre(conSuerte(mundo, limitar(0.4 + (e.rendimiento - 50) / 130 + (hijosDe(mundo, yo).some((h) => edadDe(mundo, h) < 6) ? 0.25 : 0), 0.1, 0.9)))) { ctx.emitir('trabajo.rinde', { puntos: -3 }); return ctx.emitir('diario.anotar', { texto: 'Has pedido quedarte y lo han entendido. Has despedido a tu unidad en el andén.' }); }
      if (opcionId === 'apoyo') { ctx.emitir('trabajo.rinde', { puntos: 1 }); s.formacion = limitar(s.formacion + 2); return ctx.emitir('diario.anotar', { texto: 'Has ayudado desde aquí a que todo saliera a tiempo. Alguien tenía que contar las mantas.' }); }
      ctx.emitir('ejercito.sale', { id });
    },
  },
};
