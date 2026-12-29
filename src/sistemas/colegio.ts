import { ACOSO, BAILE, CASTIGO_TEXTO, CASTIGOS, EDAD_GRUPO, GRUPOS_CLASE, RESPUESTAS, TRAVESURAS, TRAVESURAS_POR_CURSO, type Grupo, type Respuesta, type Travesura } from '../datos/colegio';
import { BUSCAN, MOTIVOS_PELEA } from '../datos/pelea';
import type { Atributo } from '../datos/caracter';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { aparienciaDe } from './apariencia';
import { enPrision } from './ausencia';
import { caracterDe, compatibilidad, porRasgos, tieneRasgo } from './caracter';
import { hacer, motivoNoHacer, vecesHecho, type Requisitos } from './energia';
import { atrae } from './familias';
import { hayNorma } from './normas';
import { parejaActual } from './parentesco';
import { lejosDeTi } from './residencia';
import { limitar } from './salud';
import { conSuerte } from './suerte';
import { tocar } from './trato';
import { AMIGO, amistades, conPapel, conPareja, edadesParaSalir, esMiPareja, plantearGolpe, puedenPegarse, vinculoCon } from './vinculos';

declare module '../motor/tipos' {
  interface DatosSistemas {
    colegio: {
      grupo: { id: Grupo; desde: number; gente: string[] } | null;
      /** Alguien se mete contigo, año tras año, hasta que se para. */
      acoso: { quien: string; desde: number } | null;
      /** A quién le haces la vida imposible tú. */
      haces: { a: string; desde: number } | null;
      /** Lo que llevas acumulado este curso. */
      faltas: number;
      expulsiones: number;
      /** El baile de fin de curso. */
      baile: { anio: number; con: string | null } | null;
    };
  }
  interface Eventos {
    'colegio.grupo': { grupo: Grupo };
    'colegio.travesura': { id: string };
    'colegio.responder': { como: Respuesta };
    'colegio.molestar': { personaId: string };
    'colegio.perdon': Record<string, never>;
    /** Te has pegado con alguien de clase. */
    'colegio.pelea': { personaId: string; fuerte?: true };
  }
}

export const colegioInicial = (): Mundo['datos']['colegio'] => ({ grupo: null, acoso: null, haces: null, faltas: 0, expulsiones: 0, baile: null });

/** Si estás en el colegio o en el instituto, con tu edad. */
export const enElColegio = (mundo: Mundo): boolean => {
  const c = mundo.datos.estudios.curso;
  return !!c && !c.adulto && ['primaria', 'eso', 'bach'].includes(c.etapa) && !protagonista(mundo).fallecimiento && !enPrision(mundo);
};
const FUERA = 'No estás en el colegio';

const GRUPO: Requisitos = { clave: 'colegio:grupo', edad: [EDAD_GRUPO, 20], porAnio: 2 };
export const motivoNoGrupo = (mundo: Mundo, id: Grupo): string | null => (!enElColegio(mundo) ? FUERA : mundo.datos.colegio.grupo?.id === id ? 'Ya vas con ellos' : motivoNoHacer(mundo, GRUPO));
/** Lo probable que es que te dejen entrar. */
export function encajarEn(mundo: Mundo, id: Grupo): number {
  const f = GRUPOS_CLASE[id], yo = mundo.protagonistaId;
  return f.pide === 0 ? 1 : limitar(0.5 + (caracterDe(mundo, yo).atributos[f.mira] - f.pide) / 45 + porRasgos(mundo, yo, 'conocer') / 2 - (mundo.datos.colegio.acoso ? 0.15 : 0), 0.06, 0.96);
}
const TRAVESURA = (t: Travesura): Requisitos => ({ clave: `travesura:${t.id}`, energia: 3, edad: t.edad, porAnio: 1 });
const hechas = (mundo: Mundo) => TRAVESURAS.reduce((n, t) => n + vecesHecho(mundo, `travesura:${t.id}`), 0);
export const travesurasPosibles = (mundo: Mundo) => { const edad = edadDe(mundo, protagonista(mundo)); return TRAVESURAS.filter((t) => edad >= t.edad[0] && edad <= t.edad[1]); };
export const motivoNoTravesura = (mundo: Mundo, t: Travesura): string | null => (!enElColegio(mundo) ? FUERA : hechas(mundo) >= TRAVESURAS_POR_CURSO && !vecesHecho(mundo, `travesura:${t.id}`) ? 'Este curso ya te tienen fichado' : motivoNoHacer(mundo, TRAVESURA(t)));

const RESPONDER: Requisitos = { clave: 'colegio:acoso', porAnio: 2 };
export const motivoNoResponder = (mundo: Mundo, como: Respuesta): string | null =>
  !mundo.datos.colegio.acoso ? 'No hace falta' : como === 'amigos' && !amistades(mundo).some((id) => vinculoCon(mundo, id)!.cercania >= AMIGO) ? 'Te hace falta alguien de confianza' : motivoNoHacer(mundo, RESPONDER);
const MOLESTAR: Requisitos = { clave: 'colegio:molestar', edad: [8, 18] };
export const victimasClase = (mundo: Mundo) => conPapel(mundo, 'clase').filter((id) => !esMiPareja(mundo, id) && vinculoCon(mundo, id)!.cercania < AMIGO);
export const motivoNoMolestar = (mundo: Mundo): string | null => (!enElColegio(mundo) ? FUERA : !victimasClase(mundo).length ? 'No hay nadie' : motivoNoHacer(mundo, MOLESTAR));
const PERDON: Requisitos = { clave: 'colegio:perdon' };
export const motivoNoPerdon = (mundo: Mundo): string | null => (mundo.datos.colegio.haces ? motivoNoHacer(mundo, PERDON) : 'No hace falta');

const padres = (mundo: Mundo) => protagonista(mundo).progenitores.filter((id) => mundo.personas[id] && !persona(mundo, id).fallecimiento && vinculoCon(mundo, id));

/** Apunta la falta en el expediente. Con muchas, te mandan a casa unos días; con demasiadas, a otro centro. */
function castigar(ctx: Contexto, peso: 1 | 2 | 3, antes: string, personas?: string[]) {
  const { mundo, azar } = ctx, d = mundo.datos.colegio, previo = d.faltas;
  d.faltas += peso;
  const notas = (puntos: number) => ctx.emitir('estudios.refuerza', { puntos });
  for (const x of padres(mundo)) tocar(vinculoCon(mundo, x)!.trato, { confianza: -peso * 1.5, roce: peso * 2 });
  if (d.faltas >= CASTIGOS.fuera) {
    d.faltas = 0; d.expulsiones += 1; d.grupo = null; d.acoso = null; d.haces = null;
    notas(-0.5);
    ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: -12 });
    ctx.emitir('diario.anotar', { texto: `${antes} Era la última que te pasaban: no puedes seguir en este centro.`, importante: true, ...(personas && { personas }) });
    return ctx.emitir('estudios.expulsa', {});
  }
  if (previo < CASTIGOS.expulsion && d.faltas >= CASTIGOS.expulsion) {
    d.expulsiones += 1; notas(-0.3);
    ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: -6 });
    return ctx.emitir('diario.anotar', { texto: `${antes} Te han expulsado una semana. En casa te esperaba una lista de tareas escrita por las dos caras.`, importante: true, ...(personas && { personas }) });
  }
  ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: -1.5 * peso });
  ctx.emitir('diario.anotar', { texto: `${antes} ${azar.elegir(CASTIGO_TEXTO[peso])}`, menor: true, ...(personas && { personas }) });
}

/** Alguien de clase que podría meterse contigo: con quien peor encajas. */
function quienMolesta(ctx: Contexto, sirve: (id: string) => boolean = () => true): string | null {
  const { mundo, azar } = ctx, yo = mundo.protagonistaId;
  const posibles = conPapel(mundo, 'clase').filter((id) => vinculoCon(mundo, id)!.cercania < 40 && !esMiPareja(mundo, id) && sirve(id));
  return posibles.length ? azar.elegirPorPeso(posibles.map((id) => ({ id, peso: 1 + Math.max(0, -compatibilidad(mundo, yo, id)) / 6 + (tieneRasgo(mundo, id, 'impulsivo') || tieneRasgo(mundo, id, 'egoista') ? 3 : 0) }))).id : null;
}

/** De vez en cuando, alguien de clase te busca. Siempre se puede evitar. */
function provocar(ctx: Contexto) {
  const { mundo, azar } = ctx, cole = enElColegio(mundo), yo = protagonista(mundo);
  if (!mundo.datos.estudios.curso || yo.fallecimiento || enPrision(mundo) || edadDe(mundo, yo) < BUSCAN.desde || !azar.ocurre(cole ? BUSCAN.colegio : BUSCAN.superior)) return;
  const id = quienMolesta(ctx, (x) => puedenPegarse(mundo, x) && !lejosDeTi(mundo, x) && !persona(mundo, x).fallecimiento);
  if (!id) return;
  const n = persona(mundo, id).nombre;
  ctx.emitir('decision.plantear', {
    origen: 'colegio', sucesoId: `buscan:${id}`, personaId: id, espera: true, texto: `${azar.elegir(cole ? MOTIVOS_PELEA.colegio : MOTIVOS_PELEA.superior).replace('{n}', n)} ¿Qué haces?`,
    opciones: [{ id: 'irte', texto: 'Darte la vuelta e irte' }, { id: 'hablar', texto: 'Intentar arreglarlo hablando' }, { id: 'avisar', texto: cole ? 'Avisar a un profesor' : 'Avisar a alguien del centro' }, { id: 'pegar', texto: 'Pegarle', detalle: 'Elegirás cómo. Habrá consecuencias' }],
  });
}
function ante(ctx: Contexto, id: string, que: string) {
  const { mundo, azar } = ctx, v = vinculoCon(mundo, id), yo = mundo.protagonistaId;
  if (!v || persona(mundo, id).fallecimiento) return;
  const nota = (texto: string, felicidad: number, cercania: number) => { ctx.emitir('diario.anotar', { texto, tipo: 'amistad', personas: [id] }); ctx.emitir('persona.efecto', { personaId: yo, felicidad }); if (cercania) ctx.emitir('vinculo.cambia', { personaId: id, cercania, suceso: true }); };
  if (que === 'pegar') return plantearGolpe(ctx, id);
  if (que === 'irte') {
    if (azar.ocurre(0.75)) return nota('Te has dado la vuelta y te has ido. {persona} se ha quedado con las ganas, y en dos días nadie se acordaba.', 0, 0);
    ctx.emitir('persona.efecto', { personaId: yo, salud: -1 });
    return nota('Te has ido, y {persona} te ha dado un empujón por detrás. Has seguido andando.', -4, -5);
  }
  if (que === 'avisar') { ctx.emitir('persona.efecto', { personaId: id, felicidad: -4 }); return nota('Lo has contado y lo han parado a tiempo. A {persona} le han llamado la atención, y sabe quién ha sido.', 1, -6); }
  if (azar.ocurre(conSuerte(mundo, limitar(0.55 + (caracterDe(mundo, yo).atributos.carisma - 45) / 120 + (tieneRasgo(mundo, id, 'tranquilo') ? 0.15 : 0) - (tieneRasgo(mundo, id, 'impulsivo') ? 0.15 : 0), 0.15, 0.9)))) {
    tocar(v.trato, { roce: -15, respeto: 6 });
    ctx.emitir('persona.aprende', { personaId: yo, atributos: { carisma: 0.5 } });
    return nota('Has hablado con {persona} sin levantar la voz. Era un malentendido, y habéis acabado hasta riéndoos.', 4, 10);
  }
  // A veces hablar no basta, y toca decidir otra vez.
  if (azar.ocurre(0.4)) return plantearGolpe(ctx, id, `Lo has intentado, pero ${persona(mundo, id).nombre} no quiere hablar y te ha empujado.`);
  nota('Has intentado hablar con {persona}, y no ha querido escucharte. Al menos no ha ido a más.', -2, -3);
}

/** Con quién podrías ir: tu pareja, quien te gusta y tus amistades. */
export function parejasDeBaile(mundo: Mundo): string[] {
  const yo = protagonista(mundo), edad = edadDe(mundo, yo), pareja = parejaActual(mundo, yo.id);
  if (pareja) { const x = pareja.a === yo.id ? pareja.b : pareja.a; return lejosDeTi(mundo, x) ? [] : [x]; }
  return [...new Set([...conPapel(mundo, 'clase'), ...amistades(mundo)])]
    .filter((id) => { const v = vinculoCon(mundo, id)!; return !v.enemistad && !lejosDeTi(mundo, id) && !conPareja(mundo, id) && atrae(mundo, yo.id, persona(mundo, id)) && edadesParaSalir(edad, edadDe(mundo, persona(mundo, id))) && v.cercania >= 18; })
    .sort((a, b) => vinculoCon(mundo, b)!.quimica + vinculoCon(mundo, b)!.cercania - vinculoCon(mundo, a)!.quimica - vinculoCon(mundo, a)!.cercania).slice(0, 3);
}
function plantearBaile(ctx: Contexto) {
  const { mundo } = ctx, candidatos = parejasDeBaile(mundo);
  mundo.datos.colegio.baile = { anio: mundo.anio, con: null };
  ctx.emitir('decision.plantear', {
    origen: 'colegio', sucesoId: 'baile', espera: true, texto: 'Llega el baile de fin de curso. Es la última noche con toda la clase. ¿Con quién vas?',
    opciones: [...candidatos.map((id) => ({ id: `con:${id}`, texto: esMiPareja(mundo, id) ? `Con ${persona(mundo, id).nombre}, claro` : `Pedírselo a ${persona(mundo, id).nombre}` })), { id: 'grupo', texto: 'Con la gente de clase' }, { id: 'no', texto: 'No ir' }],
  });
}
/** Lo fácil que es que te elijan, de 0 a 1. */
export function opcionesCorona(mundo: Mundo, de: Atributo): number {
  const yo = mundo.protagonistaId, clase = conPapel(mundo, 'clase').map((id) => vinculoCon(mundo, id)!.cercania), trato = clase.length ? clase.reduce((n, x) => n + x, 0) / clase.length : 25;
  return limitar(0.2 + (aparienciaDe(mundo, yo) - 55) / 90 + (caracterDe(mundo, yo).atributos[de] - 50) / 150 + (trato - 30) / 180, 0.02, 0.88);
}
const plantearCorona = (ctx: Contexto) => ctx.emitir('decision.plantear', { origen: 'colegio', sucesoId: 'corona', espera: true, texto: `La clase va a elegir al rey y a la reina del baile, y tu nombre está en la lista para ser ${protagonista(ctx.mundo).sexo === 'hombre' ? 'rey' : 'reina'}. Quedan diez minutos de votación.`, opciones: BAILE.corona.map((x) => ({ id: x.id, texto: x.texto })) });
const momentoBaile = (ctx: Contexto) => ctx.emitir('decision.plantear', { origen: 'colegio', sucesoId: 'momento', espera: true, texto: 'Ya estás en el baile. Suena la música y nadie se decide.', opciones: BAILE.momentos.map((m) => ({ id: m.id, texto: m.texto })) });

export const colegio: Sistema = {
  id: 'colegio',
  propio: true,

  iniciar: ({ mundo }) => void (mundo.datos.colegio = colegioInicial()),
  olvida({ mundo }, id) {
    const d = mundo.datos.colegio;
    if (d.acoso?.quien === id) d.acoso = null;
    if (d.haces?.a === id) d.haces = null;
    if (d.grupo) d.grupo.gente = d.grupo.gente.filter((x) => x !== id);
    if (d.baile?.con === id) d.baile.con = null;
  },

  anual(ctx) {
    const { mundo, azar } = ctx, d = mundo.datos.colegio, yo = protagonista(mundo), edad = edadDe(mundo, yo);
    d.faltas = 0;
    provocar(ctx);
    if (!enElColegio(mundo)) { d.grupo = null; d.acoso = null; d.haces = null; return; }
    const clase = new Set(conPapel(mundo, 'clase'));
    if (d.grupo) {
      const f = GRUPOS_CLASE[d.grupo.id];
      d.grupo.gente = d.grupo.gente.filter((id) => clase.has(id));
      // Al cambiar de clase, el grupo se deshace.
      if (!d.grupo.gente.length) d.grupo = null;
      else {
        ctx.emitir('persona.aprende', { personaId: yo.id, atributos: f.cada });
        ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: f.animo });
        ctx.emitir('estudios.refuerza', { puntos: f.notas });
        for (const id of d.grupo.gente) ctx.emitir('vinculo.cambia', { personaId: id, cercania: 2, suceso: true });
      }
    }
    // Si ya no está en tu clase, se acaba.
    if (d.acoso && !clase.has(d.acoso.quien)) { d.acoso = null; ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: 6 }); ctx.emitir('diario.anotar', { texto: 'Quien se metía contigo ya no está en tu clase. Has tardado unos días en creértelo.' }); }
    if (d.haces && !clase.has(d.haces.a)) d.haces = null;
    if (d.acoso) {
      ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: ACOSO.porAnio.felicidad });
      ctx.emitir('estudios.refuerza', { puntos: ACOSO.porAnio.notas });
      ctx.emitir('diario.anotar', { texto: '{persona} sigue metiéndose contigo. No tienes por qué aguantarlo: en «El patio» puedes pedir ayuda.', personas: [d.acoso.quien], tipo: 'salud' });
    } else if (edad >= ACOSO.edades[0] && edad <= ACOSO.edades[1]) {
      const { atributos } = caracterDe(mundo, yo.id), protege = (d.grupo ? GRUPOS_CLASE[d.grupo.id].protege : 0) * 0.6 + Math.min(0.3, amistades(mundo).filter((id) => clase.has(id) && vinculoCon(mundo, id)!.cercania >= AMIGO).length * 0.15);
      if (azar.ocurre(conSuerte(mundo, ACOSO.base * (1.5 - atributos.carisma / 100) * (1 - Math.min(0.9, protege)), -0.015))) {
        const quien = quienMolesta(ctx);
        if (quien) {
          d.acoso = { quien, desde: mundo.anio };
          vinculoCon(mundo, quien)!.enemistad = true;
          ctx.emitir('vinculo.cambia', { personaId: quien, cercania: -20, suceso: true });
          ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: -7 });
          ctx.emitir('decision.plantear', { origen: 'colegio', sucesoId: 'acoso', personaId: quien, espera: true, texto: `${persona(mundo, quien).nombre} ha empezado a meterse contigo todos los días, y algunos se ríen. ¿Qué haces?`, opciones: (Object.keys(RESPUESTAS) as Respuesta[]).filter((r) => r !== 'amigos' || amistades(mundo).some((id) => vinculoCon(mundo, id)!.cercania >= AMIGO)).map((r) => ({ id: r, texto: RESPUESTAS[r].nombre })) });
        }
      } else if (!d.haces && azar.ocurre(ACOSO.testigo)) {
        const pobre = victimasClase(mundo).filter((id) => tieneRasgo(mundo, id, 'timido') || tieneRasgo(mundo, id, 'introvertido'));
        if (pobre.length) {
          const id = azar.elegir(pobre), p = persona(mundo, id);
          ctx.emitir('decision.plantear', { origen: 'colegio', sucesoId: `testigo:${id}`, personaId: id, espera: true, texto: `En clase le hacen la vida imposible a ${p.nombre}. Hoy ha sido delante de ti.`, opciones: [{ id: 'defender', texto: 'Ponerte de su parte' }, { id: 'avisar', texto: 'Contárselo a un profesor' }, { id: 'nada', texto: 'No meterte' }, { id: 'sumarte', texto: 'Reírte con los demás' }] });
        }
      }
    }
    if (d.haces) {
      ctx.emitir('persona.efecto', { personaId: d.haces.a, felicidad: -8 });
      if (azar.ocurre(0.45)) castigar(ctx, 3, 'La familia de {persona} ha hablado con el centro. Lo han contado todo, y era verdad.', [d.haces.a]);
    }
    // El último curso del instituto acaba con una fiesta, donde se permite.
    const c = mundo.datos.estudios.curso!;
    if (c.etapa === 'bach' && c.anio === c.de && edad >= 16 && (d.baile?.anio ?? 0) < mundo.anio - 3 && !hayNorma(mundo, yo.paisId, 'musica') && !hayNorma(mundo, yo.paisId, 'aulas') && azar.ocurre(BAILE.probable)) plantearBaile(ctx);
  },

  escucha: {
    'residencia.cambia'({ mundo }) { const d = mundo.datos.colegio; d.grupo = null; d.acoso = null; d.haces = null; },

    'colegio.grupo'(ctx, { grupo }) {
      const { mundo, azar } = ctx, d = mundo.datos.colegio, motivo = motivoNoGrupo(mundo, grupo), f = GRUPOS_CLASE[grupo], yo = mundo.protagonistaId;
      if (motivo) throw new Error(motivo);
      hacer(ctx, GRUPO);
      if (!azar.ocurre(conSuerte(mundo, encajarEn(mundo, grupo)))) {
        ctx.emitir('persona.efecto', { personaId: yo, felicidad: -4 });
        return ctx.emitir('diario.anotar', { texto: f.fuera, tipo: 'amistad', menor: true });
      }
      const gente = conPapel(mundo, 'clase').filter((id) => !vinculoCon(mundo, id)!.enemistad && id !== d.haces?.a).sort((a, b) => caracterDe(mundo, b).atributos[f.mira] - caracterDe(mundo, a).atributos[f.mira]).slice(0, 4);
      if (!gente.length) throw new Error('No hay nadie');
      const dejas = d.grupo?.gente.filter((id) => !gente.includes(id)) ?? [];
      d.grupo = { id: grupo, desde: mundo.anio, gente };
      for (const id of dejas) ctx.emitir('vinculo.cambia', { personaId: id, cercania: -4, suceso: true });
      for (const id of gente) ctx.emitir('vinculo.cambia', { personaId: id, cercania: 10, suceso: true });
      ctx.emitir('persona.efecto', { personaId: yo, felicidad: 5 });
      ctx.emitir('diario.anotar', { texto: `${f.entra} Ahora vas con ${f.con}.`, tipo: 'amistad', personas: gente });
    },

    'colegio.travesura'(ctx, { id }) {
      const { mundo, azar } = ctx, t = TRAVESURAS.find((x) => x.id === id), motivo = t ? motivoNoTravesura(mundo, t) : 'Eso no existe';
      if (motivo || !t) throw new Error(motivo ?? '');
      hacer(ctx, TRAVESURA(t));
      const g = mundo.datos.colegio.grupo;
      if (azar.ocurre(conSuerte(mundo, t.pilla - (caracterDe(mundo, mundo.protagonistaId).atributos.carisma - 50) / 300 + mundo.datos.colegio.faltas * 0.02, -0.06))) return castigar(ctx, t.peso, t.mal);
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: t.animo });
      if (t.id === 'copiar') ctx.emitir('estudios.refuerza', { puntos: 0.4 });
      if (t.id === 'saltarse') ctx.emitir('estudios.refuerza', { puntos: -0.1 });
      for (const x of g?.gente ?? conPapel(mundo, 'clase').slice(0, 3)) ctx.emitir('vinculo.cambia', { personaId: x, cercania: g?.id === 'rebeldes' ? 5 : 3, suceso: true });
      ctx.emitir('diario.anotar', { texto: t.bien, menor: true });
    },

    'colegio.responder'(ctx, { como }) {
      const motivo = motivoNoResponder(ctx.mundo, como);
      if (motivo) throw new Error(motivo);
      hacer(ctx, RESPONDER);
      responder(ctx, como);
    },

    'colegio.molestar'(ctx, { personaId }) {
      const { mundo, azar } = ctx, motivo = motivoNoMolestar(mundo) ?? (victimasClase(mundo).includes(personaId) ? null : 'No es posible'), v = vinculoCon(mundo, personaId), d = mundo.datos.colegio;
      if (motivo || !v) throw new Error(motivo ?? '');
      hacer(ctx, MOLESTAR);
      meterse(ctx, personaId);
      if (azar.ocurre(0.45)) return castigar(ctx, 3, 'Te han visto meterte con {persona} y no ha hecho gracia a nadie.', [personaId]);
      ctx.emitir('diario.anotar', { texto: azar.elegir(['Te has metido con {persona} delante de todos. Algunos se han reído. {persona}, no.', 'Has puesto un mote a {persona}. Se le ha quedado, y a ti se te ha quedado su cara.']), personas: [personaId] });
      if (d.grupo && d.grupo.id !== 'rebeldes' && d.grupo.id !== 'populares') { ctx.emitir('diario.anotar', { texto: `A ${GRUPOS_CLASE[d.grupo.id].con} no les ha gustado nada. Hoy no te han guardado sitio.`, menor: true }); d.grupo = null; }
    },

    'colegio.pelea'(ctx, { personaId, fuerte }) {
      const { mundo, azar } = ctx;
      // Casi siempre os ve alguien.
      if (!azar.ocurre(0.8)) return ctx.emitir('diario.anotar', { texto: 'No os ha visto ningún profesor. De momento.', menor: true });
      if (enElColegio(mundo)) return castigar(ctx, edadDe(mundo, protagonista(mundo)) < 10 ? 1 : fuerte ? 3 : 2, 'El centro se ha enterado de la pelea y ha llamado a tu casa.', [personaId]);
      ctx.emitir('reputacion.cambia', { puntos: -4 });
      ctx.emitir('estudios.refuerza', { puntos: -0.3 });
      ctx.emitir('diario.anotar', { texto: 'Te han abierto un expediente por la pelea. Has perdido clases y bastante buena fama.', importante: true });
    },

    'colegio.perdon'(ctx) {
      const { mundo, azar } = ctx, d = mundo.datos.colegio, motivo = motivoNoPerdon(mundo), a = d.haces?.a;
      if (motivo || !a) throw new Error(motivo ?? '');
      hacer(ctx, PERDON);
      d.haces = null;
      const acepta = azar.ocurre(conSuerte(mundo, 0.55 - (tieneRasgo(mundo, a, 'rencoroso') ? 0.3 : 0)));
      ctx.emitir('vinculo.cambia', { personaId: a, cercania: acepta ? 22 : 6, suceso: true });
      ctx.emitir('persona.efecto', { personaId: a, felicidad: 7 });
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: acepta ? 5 : 1 });
      ctx.emitir('caracter.vive', { rasgo: 'generoso', puntos: 0.5 });
      ctx.emitir('diario.anotar', { texto: acepta ? 'Le has pedido perdón a {persona}, sin excusas. Ha tardado en contestar. Ha dicho que vale.' : 'Le has pedido perdón a {persona}. Te ha dicho que gracias, y que prefiere que no os habléis.', tipo: 'amistad', personas: [a] });
    },

    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) {
      if (origen !== 'colegio') return;
      const { mundo, azar } = ctx, d = mundo.datos.colegio, [que, id] = sucesoId.split(':') as [string, string], yo = mundo.protagonistaId;
      if (que === 'buscan') return ante(ctx, id, opcionId);
      if (que === 'acoso') return responder(ctx, opcionId as Respuesta);
      if (que === 'testigo') {
        if (!vinculoCon(mundo, id)) return;
        const nota = (texto: string, felicidad: number, cercania: number) => { ctx.emitir('diario.anotar', { texto, tipo: 'amistad', personas: [id] }); ctx.emitir('persona.efecto', { personaId: yo, felicidad }); ctx.emitir('vinculo.cambia', { personaId: id, cercania, suceso: true }); };
        if (opcionId === 'defender') { ctx.emitir('persona.efecto', { personaId: id, felicidad: 10 }); ctx.emitir('caracter.vive', { rasgo: 'valiente', puntos: 0.8 }); return nota(azar.elegir(['Te has puesto al lado de {persona} y ya está. A veces basta con que alguien se mueva primero.', 'Has dicho «ya vale» y se ha hecho un silencio enorme. {persona} te ha guardado sitio en el comedor.']), 6, 24); }
        if (opcionId === 'avisar') { ctx.emitir('persona.efecto', { personaId: id, felicidad: 8 }); return nota('Se lo has contado a un profesor y lo han parado. {persona} sabe que has sido tú, aunque no lo hayas dicho.', 4, 14); }
        if (opcionId === 'nada') return nota('No has dicho nada. {persona} te ha mirado un segundo, y ese segundo se te ha hecho largo.', -4, -4);
        meterse(ctx, id);
        return nota('Te has reído con los demás. {persona} ha bajado la cabeza, y lo has visto.', -2, 0);
      }
      if (que === 'momento') {
        const m = BAILE.momentos.find((x) => x.id === opcionId)!, bien = azar.ocurre(conSuerte(mundo, limitar(0.6 + (caracterDe(mundo, yo).atributos[m.de] - 50) / 120, 0.2, 0.95))), con = d.baile?.con && vinculoCon(mundo, d.baile.con) ? d.baile.con : null;
        ctx.emitir('persona.efecto', { personaId: yo, felicidad: m.animo[bien ? 0 : 1]! });
        if (con) { const v = vinculoCon(mundo, con)!; v.quimica = limitar(v.quimica + (bien ? 22 : 6)); ctx.emitir('vinculo.cambia', { personaId: con, cercania: bien ? 12 : 4, suceso: true }); }
        else for (const x of conPapel(mundo, 'clase').slice(0, 8)) ctx.emitir('vinculo.cambia', { personaId: x, cercania: bien ? 5 : 2, suceso: true });
        ctx.emitir('diario.anotar', { texto: `${bien ? m.bien : m.mal}${con && bien ? ' {persona} te ha dado la mano al salir.' : ''}`, importante: true, tipo: con ? 'amor' : 'amistad', ...(con && { personas: [con] }) });
        return plantearCorona(ctx);
      }
      if (que === 'corona') {
        const x = BAILE.corona.find((y) => y.id === opcionId)!, titulo = protagonista(mundo).sexo === 'hombre' ? 'rey' : 'reina';
        if (!x.de) {
          for (const y of conPapel(mundo, 'clase').slice(0, 8)) ctx.emitir('vinculo.cambia', { personaId: y, cercania: 4, suceso: true });
          ctx.emitir('persona.efecto', { personaId: yo, felicidad: 4 });
          return ctx.emitir('diario.anotar', { texto: 'Has pedido que voten a alguien que nunca sale en estas listas, y ha ganado. No se le va a olvidar quién fue.', importante: true, tipo: 'amistad' });
        }
        if (azar.ocurre(conSuerte(mundo, opcionesCorona(mundo, x.de)))) {
          ctx.emitir('objeto.recibir', { ficha: 'r-corona' });
          ctx.emitir('popularidad.cambia', { personaId: yo, puntos: 4 });
          ctx.emitir('persona.efecto', { personaId: yo, felicidad: 12 });
          return ctx.emitir('diario.anotar', { texto: `Han dicho tu nombre: ${titulo} del baile. Te han puesto la corona, que te quedaba grande, y te la has llevado a casa.`, importante: true });
        }
        ctx.emitir('persona.efecto', { personaId: yo, felicidad: -3 });
        return ctx.emitir('diario.anotar', { texto: x.de === 'humor' ? 'Se han reído con todos tus chistes y han votado a otra persona. Has aplaudido la primera vez y la segunda te ha costado.' : 'Has saludado a todas las mesas, y la corona se la ha llevado otra persona. Le quedaba bien, que es lo peor.', importante: true });
      }
      if (que !== 'baile' || !d.baile) return;
      if (opcionId === 'no') { ctx.emitir('persona.efecto', { personaId: yo, felicidad: -1 }); return ctx.emitir('diario.anotar', { texto: 'La noche del baile te has quedado en casa viendo una película. Era bastante buena.', importante: true }); }
      if (opcionId === 'grupo') { ctx.emitir('diario.anotar', { texto: `Has ido al baile de fin de curso con media clase. ${azar.elegir(BAILE.llegar)}`, tipo: 'amistad' }); return momentoBaile(ctx); }
      const con = opcionId.split(':')[1]!, v = vinculoCon(mundo, con);
      if (!v) return momentoBaile(ctx);
      const si = esMiPareja(mundo, con) || azar.ocurre(conSuerte(mundo, limitar(0.3 + v.cercania / 160 + v.quimica / 260 + (atrae(mundo, con, protagonista(mundo)) ? 0.15 : -0.1), 0.1, 0.95)));
      if (si) { d.baile.con = con; ctx.emitir('persona.efecto', { personaId: yo, felicidad: 6 }); ctx.emitir('diario.anotar', { texto: `Vas al baile de fin de curso con {persona}. ${azar.elegir(BAILE.llegar)}`, importante: true, tipo: 'amor', personas: [con] }); }
      else { ctx.emitir('persona.efecto', { personaId: yo, felicidad: -4 }); ctx.emitir('diario.anotar', { texto: 'Le has pedido a {persona} ir juntos al baile. Ya iba con alguien. Has ido con los de clase y te has reído igual.', tipo: 'amor', personas: [con] }); }
      momentoBaile(ctx);
    },
  },
};

/** Empiezas a hacerle la vida imposible a alguien. No sale gratis para nadie. */
function meterse(ctx: Contexto, id: string) {
  const { mundo } = ctx, v = vinculoCon(mundo, id)!;
  mundo.datos.colegio.haces = { a: id, desde: mundo.anio };
  ctx.emitir('vinculo.cambia', { personaId: id, cercania: -26, suceso: true });
  tocar(v.trato, { roce: 30, confianza: -15 });
  ctx.emitir('persona.efecto', { personaId: id, felicidad: -10 });
  ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: -2 });
  ctx.emitir('reputacion.cambia', { puntos: -4 });
  ctx.emitir('caracter.vive', { rasgo: 'egoista', puntos: 0.6 });
}

function responder(ctx: Contexto, como: Respuesta) {
  const { mundo, azar } = ctx, d = mundo.datos.colegio, a = d.acoso, f = RESPUESTAS[como], yo = mundo.protagonistaId;
  if (!a) return;
  const { atributos } = caracterDe(mundo, yo), ayuda = como === 'cara' ? (atributos.carisma + atributos.fisico - 100) / 260 : como === 'casa' ? Math.max(0, ...padres(mundo).map((x) => vinculoCon(mundo, x)!.trato.confianza - 50)) / 250 : 0;
  // Cada vez que se pide ayuda es más fácil que se acabe.
  const acaba = azar.ocurre(conSuerte(mundo, limitar(f.acaba + ayuda + Math.min(0.2, (mundo.anio - a.desde) * 0.1), 0.05, 0.95)));
  if (como !== 'callar') ctx.emitir('caracter.vive', { rasgo: 'valiente', puntos: 0.4 });
  ctx.emitir('persona.efecto', { personaId: yo, felicidad: acaba ? 10 : como === 'callar' ? -4 : 1 });
  if (como === 'casa') for (const x of padres(mundo)) ctx.emitir('vinculo.cambia', { personaId: x, cercania: 4, suceso: true });
  if (como === 'amigos') for (const x of amistades(mundo).filter((x) => vinculoCon(mundo, x)!.cercania >= AMIGO).slice(0, 3)) ctx.emitir('vinculo.cambia', { personaId: x, cercania: 5, suceso: true });
  ctx.emitir('diario.anotar', { texto: acaba ? f.bien : f.mal, importante: acaba, tipo: 'salud', personas: [a.quien] });
  if (acaba) d.acoso = null;
}
