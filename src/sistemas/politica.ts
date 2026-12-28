/** Tu vida política: afiliarte, hacerte un sitio, pedir el voto y aguantar lo que viene después. */
import { motivoAntecedentes, motivoAusente } from './ausencia';
import { motivoReinar } from './corona';
import { teAfecta } from './normas';
import { porFama } from './popularidad';
import { ACCIONES_POLITICAS, CARGOS, DIETAS, ESCANDALOS, MEDIDAS, politicaPorId, type AccionPolitica } from '../datos/politica';
import { ATRIBUTOS, type Atributo, type Habilidad } from '../datos/caracter';
import { gobiernoDe } from '../datos/lugares/laboral';
import { RANGO } from '../datos/titulos';
import { edadDe, nombreCompleto, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { caracterDe, porRasgos, soltura, tieneRasgo } from './caracter';
import { contarVotos, empezarPrimaria, hayPrimaria, hayQuePactar, nuevaCandidatura, pasaGobierno, plantearPacto, repasarPromesas, resolverPacto, ventajaMedidas, votarPrimaria, type Candidatura, type LaPolitica } from './campana';
import { servicioDe } from './ejercito';
import { hacer, motivoNoHacer, type Requisitos } from './energia';
import { tusTitulos } from './estudios';
import { ciudadDe, paisDe, renta } from './lugar';
import { nombrePuesto } from './ocupaciones';
import { partidoPorId, seVota } from './partidos';
import { limitar } from './salud';
import { conSuerte } from './suerte';

declare module '../motor/tipos' {
  interface DatosSistemas {
    politica: LaPolitica & {
      partidoId: string | null;
      desde: number;
      /** Lo que cuentas dentro del partido y lo que te apoya la gente, de 0 a 100. */
      peso: number;
      apoyo: number;
      /** Puesto del oficio `politico` que ocupas. */
      cargo: { puesto: number; desde: number } | null;
      /** Te presentas a las próximas elecciones. `campana`: lo que llevas ganado pidiendo el voto. */
      candidatura: Candidatura | null;
      /** El año en que propusiste la última ley. */
      leyPedida?: number;
      /** Lo que prometiste en la última campaña. */
      prometido?: string[];
      escandalo: { id: string; investigado: boolean } | null;
      /** Todos los cargos que has tenido. */
      cargos: { puesto: number; desde: number; hasta: number | null }[];
    };
  }
  interface Eventos {
    /** `invitado`: viene de una decisión, aunque haya otra esperando. */
    'politica.afiliarse': { partidoId: string; invitado?: true };
    'politica.dejarPartido': Record<string, never>;
    'politica.accion': { id: AccionPolitica };
    'politica.presentarse': { puesto: number };
    'politica.retirarse': Record<string, never>;
    /** `aLaFuerza`: por entrar en prisión o ser llamado a filas; no espera a nada. */
    'politica.dimitir': { aLaFuerza?: true };
    'politica.apoyo': { puntos: number };
  }
}

const datos = (mundo: Mundo) => mundo.datos.politica;
const dec = (n: number) => Math.round(n * 10) / 10;
export const tuPartido = (mundo: Mundo) => partidoPorId(mundo, datos(mundo).partidoId);
const enPuesto = (mundo: Mundo, puesto: number) => nombrePuesto('politico', puesto, protagonista(mundo));
/** Cargos que existen en este país. En una monarquía o donde la presidencia es una sola, la jefatura del Estado no se vota aparte. */
export const cargosDe = (mundo: Mundo): number[] => { const g = gobiernoDe(paisDe(mundo).id); return g === 'parlamentaria' ? [0, 1, 2, 3, 4, 5] : g === 'designada' ? [0, 1, 2, 3] : [0, 1, 2, 3, 4]; };
/** El cargo que ocupas de verdad: si has cambiado de trabajo, ya no es tuyo. */
export const tuCargo = (mundo: Mundo) => { const { cargo } = datos(mundo); return cargo && (cargo.puesto === 0 || mundo.datos.trabajo.empleo?.oficio === 'politico') ? cargo : null; };
const tuvo = (mundo: Mundo, puestos: number[]) => datos(mundo).cargos.some((c) => puestos.includes(c.puesto));

export const generalPolitica = (mundo: Mundo): string | null => {
  const yo = protagonista(mundo), edad = edadDe(mundo, yo);
  return yo.fallecimiento ? 'Esta vida ha terminado' : edad < 16 ? 'Podrás a los 16 años' : teAfecta(mundo, 'partidos') ? 'Aquí no hay partidos políticos legales' : motivoAusente(mundo) ?? motivoReinar(mundo) ?? (mundo.datos.sucesos.pendiente ? 'Antes tienes que tomar la decisión pendiente' : null);
};
export const motivoNoAfiliarse = (mundo: Mundo): string | null => generalPolitica(mundo) ?? (datos(mundo).cargo ? 'Antes tienes que dejar tu cargo' : servicioDe(mundo) ? 'Estando en el ejército no puedes' : null);
const requisito = (id: AccionPolitica): Requisitos => { const a = politicaPorId(id); return { clave: `politica:${id}`, energia: a.energia, porAnio: a.porAnio }; };
export function motivoNoPolitica(mundo: Mundo, id: AccionPolitica): string | null {
  const d = datos(mundo);
  return generalPolitica(mundo) ?? (!d.partidoId ? 'Antes tienes que entrar en un partido' : politicaPorId(id).campana && !d.candidatura ? 'Solo durante una campaña' : motivoNoHacer(mundo, requisito(id)));
}
const nivel = (mundo: Mundo, de: Atributo | Habilidad) => { const c = caracterDe(mundo, mundo.protagonistaId); return (ATRIBUTOS as readonly string[]).includes(de) ? c.atributos[de as Atributo] : soltura(c, de as Habilidad); };
export const probabilidadPolitica = (mundo: Mundo, id: AccionPolitica) => { const { prueba } = politicaPorId(id); return limitar(0.52 + (nivel(mundo, prueba.de) - prueba.dificultad) / 70 + (soltura(caracterDe(mundo, mundo.protagonistaId), 'social') - 20) / 400, 0.08, 0.95); };

export function motivoNoPresentarse(mundo: Mundo, puesto: number): string | null {
  const d = datos(mundo), c = CARGOS[puesto]!, edad = edadDe(mundo, protagonista(mundo)), pais = paisDe(mundo);
  const comun = generalPolitica(mundo);
  if (comun) return comun;
  const antes = motivoAntecedentes(mundo);
  if (antes) return antes;
  if (!c.urnas) return 'A este cargo te tienen que llamar';
  if (!d.partidoId) return 'Antes tienes que entrar en un partido';
  if (edad < c.edad) return `Desde los ${c.edad} años`;
  if (!mundo.datos.residencia.nacionalidades.includes(pais.id)) return 'Necesitas la nacionalidad del país';
  if (puesto >= 2 && RANGO[tusTitulos(mundo).nivel] < RANGO.eso) return 'Te piden al menos la enseñanza obligatoria';
  if (puesto && mundo.datos.trabajo.jubilacion?.incapacidad) return 'Con tu incapacidad no puedes ocupar un cargo a tiempo completo';
  if (d.primaria) return d.primaria.puesto === puesto ? 'Tu partido está decidiendo' : 'Ya te disputas otro puesto';
  if (d.candidatura) return d.candidatura.puesto === puesto ? 'Ya te presentas' : 'Ya te presentas a otra cosa';
  if (d.escandalo?.investigado) return 'Mientras te investigan, tu partido no te presenta';
  if (mundo.datos.partidos.proximas[c.urnas] - mundo.anio > 1) return `Podrás en ${mundo.datos.partidos.proximas[c.urnas] - 1}: aún falta para las elecciones`;
  if (d.peso < c.peso && !(puesto === 1 && tuvo(mundo, [0, 1]) && d.peso >= 24)) return `Te falta peso en tu partido (${Math.round(d.peso)} de ${c.peso})`;
  return c.antes.length && puesto !== 1 && !tuvo(mundo, c.antes) && d.peso < 85 ? c.pide : null;
}
/** Las opciones que tendrías hoy, contando el tirón del partido, el tuyo y la campaña. */
export function probabilidadGanar(mundo: Mundo, puesto: number, campana = datos(mundo).candidatura?.campana ?? 0): number {
  const d = datos(mundo), p = tuPartido(mundo);
  if (!p) return 0;
  const sigue = d.cargo?.puesto === puesto ? 0.12 : 0, fama = (mundo.datos.reputacion.valor - 50) / 400 + porFama(mundo) * 0.4;
  // Donde los cargos se nombran, cuenta el peso y no las urnas.
  if (!seVota(mundo)) return limitar([0.4, 0.2, 0.25, 0, 0, 0][puesto]! + (d.peso - CARGOS[puesto]!.peso) / 80 + fama + sigue, 0.03, 0.9);
  const [base, partido, mio] = [[0.2, 0.9, 170], [-0.14, 0.9, 150], [-0.02, 1, 190], [0, 0, 1], [-0.42, 1.1, 170], [-0.3, 0.7, 170]][puesto]!;
  return limitar(base! + (p.popularidad / 100) * partido! + (d.apoyo - 25) / mio! + campana / 170 + fama + sigue - (d.escandalo ? 0.12 : 0), 0.02, 0.94);
}
export const describirApoyo = (n: number) => (n >= 70 ? 'Muy querido' : n >= 48 ? 'Bien visto' : n >= 28 ? 'Conocido' : n >= 12 ? 'Poco conocido' : 'Nadie te conoce');

export function tomar(ctx: Contexto, puesto: number) {
  const { mundo } = ctx, d = datos(mundo), sigue = d.cargo?.puesto === puesto;
  if (sigue) return;
  soltar(mundo);
  d.gobierno = null;
  d.cargo = { puesto, desde: mundo.anio };
  d.cargos.push({ puesto, desde: mundo.anio, hasta: null });
  if (puesto > 0) {
    ctx.emitir('trabajo.entra', { entrada: { oficio: 'politico', puesto, empresa: puesto === 1 ? `Ayuntamiento de ${ciudadDe(mundo).nombre}` : puesto === 2 ? 'Parlamento' : puesto === 5 ? 'Jefatura del Estado' : 'Gobierno', jornada: 'completa' }, fijo: true, rendimiento: 55 });
    if (mundo.datos.autonomo.actual?.dedicacion === 'completa') ctx.emitir('autonomo.ajustar', { dedicacion: 'ratos' });
  }
  if (puesto === 4) ctx.emitir('partido.lider', { id: d.partidoId!, nombre: nombreCompleto(protagonista(mundo)) });
  ctx.emitir('reputacion.cambia', { puntos: 3 + puesto });
  ctx.emitir('carrera.prestigio', { puntos: 4 + puesto * 3 });
  ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 9 + puesto });
}
/** Deja constancia de que el cargo ha terminado. */
function soltar(mundo: Mundo) {
  const d = datos(mundo), ultimo = d.cargos.findLast((c) => c.hasta === null);
  if (ultimo) ultimo.hasta = mundo.anio;
  d.cargo = null;
}
/** Te quedas sin cargo y, si vivías de él, sin trabajo. */
function salir(ctx: Contexto, texto: string, felicidad: number) {
  const { mundo } = ctx, c = datos(mundo).cargo;
  if (!c) return;
  soltar(mundo);
  ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad });
  if (c.puesto > 0 && mundo.datos.trabajo.empleo?.oficio === 'politico') ctx.emitir('trabajo.deja', { despido: texto });
  else ctx.emitir('diario.anotar', { texto, importante: true });
}

/** En unas generales a la presidencia, el parlamento sale de esos mismos votos. */
function alGobierno(ctx: Contexto, tuyo: boolean) {
  const { mundo } = ctx, d = datos(mundo), n = d.noche!, otro = n.filas.find((f) => f.id !== d.partidoId)!;
  ctx.emitir('partido.recuento', { votos: Object.fromEntries(n.filas.map((f) => [f.id, f.voto])), gobierno: tuyo ? d.partidoId! : otro.id });
}
function ganar(ctx: Contexto, puesto: number) {
  const { mundo } = ctx, d = datos(mundo), sigue = d.cargo?.puesto === puesto, cargo = enPuesto(mundo, puesto).toLowerCase();
  tomar(ctx, puesto);
  d.promesas = (d.prometido ?? []).map((id) => ({ id, desde: mundo.anio }));
  d.apoyo = dec(limitar(d.apoyo + 4));
  ctx.emitir('diario.anotar', { texto: !seVota(mundo) ? `Te han nombrado ${cargo}. Has dado las gracias a gente cuyo nombre no recordabas.` : sigue ? `Has ganado otra vez: sigues como ${cargo}.` : `Has ganado las elecciones: eres ${cargo}. Has dado un discurso corto y se te ha quebrado la voz en la tercera palabra.`, importante: true });
}
function perder(ctx: Contexto, puesto: number) {
  const { mundo } = ctx, d = datos(mundo), urnas = CARGOS[puesto]!.urnas;
  d.apoyo = dec(limitar(d.apoyo - 3));
  ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: -8 });
  if (d.cargo && CARGOS[d.cargo.puesto]!.urnas === urnas) return salir(ctx, `Has perdido las elecciones y dejas de ser ${enPuesto(mundo, d.cargo.puesto).toLowerCase()}. Has llamado para felicitar a quien ha ganado. Comunicaba.`, -2);
  ctx.emitir('diario.anotar', { texto: `No has conseguido ser ${enPuesto(mundo, puesto).toLowerCase()}. ${seVota(mundo) ? 'Por la noche has recogido tú los carteles que quedaban.' : 'Han nombrado a otra persona.'}`, importante: true });
}

function recuento(ctx: Contexto, tipo: 'local' | 'general') {
  const { mundo, azar } = ctx, d = datos(mundo), yo = protagonista(mundo), p = tuPartido(mundo);
  if (yo.fallecimiento || !p) return;
  if (d.cargo && CARGOS[d.cargo.puesto]!.urnas === tipo) repasarPromesas(ctx);
  const x = d.candidatura;
  // Con una incapacidad reconocida este mismo año, la candidatura se retira.
  if (x && mundo.datos.trabajo.jubilacion?.incapacidad) { d.candidatura = null; return; }
  if (x && CARGOS[x.puesto]!.urnas === tipo) {
    d.candidatura = null;
    const gana = azar.ocurre(conSuerte(mundo, probabilidadGanar(mundo, x.puesto, x.campana), 0.05)) && !(x.puesto === 2 && seVota(mundo) && !p.escanos);
    d.prometido = x.promesas ?? [];
    if (seVota(mundo)) {
      d.noche = contarVotos(ctx, x.puesto, gana);
      if (x.puesto === 4) alGobierno(ctx, gana);
      if (hayQuePactar(mundo, d.noche)) return plantearPacto(ctx, enPuesto(mundo, x.puesto).toLowerCase());
    }
    return gana ? ganar(ctx, x.puesto) : perder(ctx, x.puesto);
  }
  // No presentarse también es una decisión.
  if (d.cargo && CARGOS[d.cargo.puesto]!.urnas === tipo) salir(ctx, `Ha terminado tu mandato como ${enPuesto(mundo, d.cargo.puesto).toLowerCase()}. Has dejado la mesa ordenada por primera vez.`, -1);
  else if (d.cargo?.puesto === 3 && tipo === 'general' && mundo.datos.partidos.gobierno !== p.id) salir(ctx, 'Tu partido ha perdido el gobierno y dejas el ministerio.', -5);
}

function escandalo(ctx: Contexto) {
  const { mundo, azar } = ctx, x = azar.elegir(ESCANDALOS);
  datos(mundo).escandalo = { id: x.id, investigado: false };
  ctx.emitir('decision.plantear', { origen: 'politica', sucesoId: 'escandalo', espera: true, texto: x.texto, opciones: [{ id: 'explicar', texto: 'Dar explicaciones cuanto antes' }, { id: 'negar', texto: 'Negarlo todo' }, { id: 'perdon', texto: 'Pedir perdón en público' }, { id: 'dimitir', texto: datos(mundo).cargo ? 'Dimitir' : 'Dejar la política' }] });
}
const gravedad = (id: string) => ESCANDALOS.find((x) => x.id === id)!.gravedad;
/** Cuanto más arriba, más cuesta seguir subiendo. */
const subir = (v: number, puntos: number) => dec(limitar(v + (puntos > 0 ? puntos * Math.max(0.12, 1 - v / 92) : puntos)));
export const moverPolitica = (mundo: Mundo, apoyo: number, peso = 0) => mover(mundo, apoyo, peso);
const mover = (mundo: Mundo, apoyo: number, peso = 0) => { const d = datos(mundo); d.apoyo = subir(d.apoyo, apoyo); d.peso = subir(d.peso, peso); };

export const politica: Sistema = {
  id: 'politica',
  propio: true,
  iniciar: ({ mundo }) => void (mundo.datos.politica = { partidoId: null, desde: mundo.anio, peso: 0, apoyo: 0, cargo: null, candidatura: null, escandalo: null, cargos: [] }),

  anual(ctx) {
    const { mundo, azar } = ctx, d = datos(mundo), yo = protagonista(mundo), { empleo } = mundo.datos.trabajo;
    if (yo.fallecimiento || !d.partidoId) return;
    // Quien deja el puesto por otra vía (jubilarse, cambiar de trabajo) deja también el cargo.
    if (d.cargo && d.cargo.puesto > 0 && empleo?.oficio !== 'politico') soltar(mundo);
    if (d.cargo?.puesto === 0) {
      ctx.emitir('dinero.mueve', { concepto: 'Dietas de concejal', importe: renta(mundo, DIETAS * 0.8) });
    }
    mover(mundo, (d.cargo ? 1.5 + d.cargo.puesto * 0.6 : -d.apoyo * 0.07) + (mundo.datos.reputacion.valor - 50) / 30, d.cargo ? 2.5 : -d.peso * 0.05 + 0.6);
    if (d.primaria) votarPrimaria(ctx);
    pasaGobierno(ctx);
    if (d.cargo) ctx.emitir('persona.aprende', { personaId: yo.id, habilidad: ['liderazgo', 1.5], atributos: { carisma: 0.4 } });

    if (d.escandalo?.investigado) {
      const { id } = d.escandalo;
      d.escandalo = null;
      if (azar.ocurre(0.25 + gravedad(id) * 0.13)) {
        mover(mundo, -22, -20);
        ctx.emitir('reputacion.cambia', { puntos: -14 });
        ctx.emitir('dinero.mueve', { concepto: 'Multa', importe: -renta(mundo, gravedad(id) * 1800) });
        if (d.cargo) return salir(ctx, 'La investigación te ha dado la espalda y has tenido que dejar el cargo.', -12);
        ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: -10 });
        return ctx.emitir('diario.anotar', { texto: 'La investigación ha concluido que hiciste mal las cosas. Hay una multa y muchos titulares.', importante: true });
      }
      mover(mundo, 7, 4);
      ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: 7 });
      return ctx.emitir('diario.anotar', { texto: 'La investigación se ha cerrado: no hiciste nada malo. La noticia ha salido en la página veintitrés.', importante: true });
    }
    d.escandalo = null;

    const proxima = d.cargo && CARGOS[d.cargo.puesto]!.urnas;
    if (d.cargo && proxima && !d.candidatura && mundo.datos.partidos.proximas[proxima] - mundo.anio === 1) return ctx.emitir('decision.plantear', { origen: 'politica', sucesoId: 'repetir', espera: true, texto: `Hay ${seVota(mundo) ? 'elecciones' : 'renovación de cargos'} el año que viene. ¿Quieres seguir como ${enPuesto(mundo, d.cargo.puesto).toLowerCase()}?`, opciones: [{ id: 'si', texto: 'Presentarte otra vez' }, { id: 'no', texto: 'Terminar tu mandato y dejarlo' }] });
    const riesgo = (d.cargo ? 0.035 + d.cargo.puesto * 0.012 : 0.004) * (tieneRasgo(mundo, yo.id, 'egoista') ? 1.7 : 1) * (mundo.datos.reputacion.valor < 40 ? 1.5 : 1) * (tieneRasgo(mundo, yo.id, 'responsable') ? 0.6 : 1) * (Object.values(d.gobierno?.equipo ?? {}).some((x) => x.honrado < 40) ? 1.6 : 1);
    if (azar.ocurre(riesgo)) return escandalo(ctx);
    if (mundo.datos.partidos.gobierno === d.partidoId && cargosDe(mundo).includes(3) && !mundo.datos.trabajo.jubilacion?.incapacidad && (d.cargo?.puesto ?? 0) < 3 && d.peso >= CARGOS[3]!.peso && edadDe(mundo, yo) >= CARGOS[3]!.edad && azar.ocurre(0.16 + (d.peso - 50) / 250))
      return ctx.emitir('decision.plantear', { origen: 'politica', sucesoId: 'ministerio', espera: true, texto: 'Te llaman del gobierno: quieren que lleves un ministerio.', opciones: [{ id: 'si', texto: 'Aceptar' }, { id: 'no', texto: 'Dar las gracias y quedarte donde estás' }] });
    if (d.cargo && azar.ocurre(0.32)) { const i = azar.entero(0, MEDIDAS.length - 1); ctx.emitir('decision.plantear', { origen: 'politica', sucesoId: `medida:${i}`, espera: true, texto: MEDIDAS[i]!.texto, opciones: MEDIDAS[i]!.opciones.map(([id, texto]) => ({ id, texto })) }); }
  },

  escucha: {
    'elecciones.celebradas': (ctx, { tipo }) => recuento(ctx, tipo),
    'politica.apoyo': ({ mundo }, { puntos }) => { if (datos(mundo).partidoId) mover(mundo, puntos); },

    'politica.afiliarse'(ctx, { partidoId, invitado }) {
      const { mundo } = ctx, d = datos(mundo), motivo = invitado ? null : motivoNoAfiliarse(mundo), p = partidoPorId(mundo, partidoId);
      if (motivo || !p) throw new Error(motivo ?? 'Ese partido no existe');
      if (d.partidoId === partidoId) throw new Error('Ya estás en ese partido');
      const cambia = !!d.partidoId;
      // Cambiar de chaqueta se paga en los dos sitios.
      Object.assign(d, { partidoId, desde: mundo.anio, peso: cambia ? dec(d.peso * 0.35) : 4, apoyo: cambia ? dec(d.apoyo * 0.7) : Math.max(d.apoyo, 4), candidatura: null, primaria: null });
      p.miembros += 1;
      if (cambia) ctx.emitir('reputacion.cambia', { puntos: -3 });
      ctx.emitir('diario.anotar', { texto: cambia ? `Te has pasado a ${p.nombre}. En tu partido de antes han borrado tu cara de la foto, pero no muy bien.` : `Te has afiliado: ${p.nombre}. Te han dado un carné, un calendario y una silla plegable.`, importante: true });
    },
    'politica.dejarPartido'(ctx) {
      const { mundo } = ctx, d = datos(mundo), motivo = generalPolitica(mundo), p = tuPartido(mundo);
      if (motivo || !p) throw new Error(motivo ?? 'No estás en ningún partido');
      if (d.cargo) salir(ctx, 'Has dejado tu partido y, con él, tu cargo.', -3);
      Object.assign(d, { partidoId: null, candidatura: null, primaria: null, escandalo: null, peso: 0, apoyo: dec(d.apoyo * 0.6) });
      ctx.emitir('diario.anotar', { texto: `Has dejado ${p.nombre}. Has devuelto la silla plegable.` });
    },

    'politica.accion'(ctx, { id }) {
      const { mundo, azar } = ctx, motivo = motivoNoPolitica(mundo, id), d = datos(mundo), a = politicaPorId(id);
      if (motivo) throw new Error(motivo);
      const rinde = hacer(ctx, requisito(id)), bien = azar.ocurre(conSuerte(mundo, probabilidadPolitica(mundo, id))), [apoyo, peso] = bien ? a.bien : a.mal;
      mover(mundo, apoyo * rinde, peso * rinde);
      if (d.candidatura) d.candidatura.campana = dec(limitar(d.candidatura.campana + apoyo * rinde * 1.1 + peso * rinde * 0.2, -20, 45));
      ctx.emitir('persona.aprende', { personaId: mundo.protagonistaId, habilidad: ['social', 1.4 * rinde], ...(a.prueba.de === 'carisma' && { atributos: { carisma: 0.6 * rinde } }) });
      if (id === 'propuesta' && bien) ctx.emitir('carrera.prestigio', { puntos: 2 });
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: bien ? 2 : -2 });
      ctx.emitir('diario.anotar', { texto: azar.elegir(bien ? a.textos.bien : a.textos.mal), menor: true });
    },

    'politica.presentarse'(ctx, { puesto }) {
      const { mundo } = ctx, motivo = cargosDe(mundo).includes(puesto) ? motivoNoPresentarse(mundo, puesto) : 'Ese cargo no existe aquí', d = datos(mundo);
      if (motivo) throw new Error(motivo);
      if (hayPrimaria(mundo, puesto)) { empezarPrimaria(ctx, puesto); return ctx.emitir('diario.anotar', { texto: `Quieres presentarte a ${enPuesto(mundo, puesto).toLowerCase()}, y en tu partido no eres la única persona: ${d.primaria!.rivales.map((r) => r.nombre).join(' y ')} también. Decidirán los afiliados.`, importante: true }); }
      d.candidatura = nuevaCandidatura(mundo, puesto);
      ctx.emitir('diario.anotar', { texto: seVota(mundo) ? `Te presentas a ${enPuesto(mundo, puesto).toLowerCase()}. En la foto del cartel sales con cara de haber dormido.` : `Has pedido que cuenten contigo como ${enPuesto(mundo, puesto).toLowerCase()}.`, importante: true });
    },
    'politica.retirarse'(ctx) {
      const { mundo } = ctx, d = datos(mundo);
      if (!d.candidatura && !d.primaria) throw new Error('No te presentas a nada');
      d.candidatura = null; d.primaria = null;
      mover(mundo, -4, -5);
      ctx.emitir('diario.anotar', { texto: 'Has retirado tu candidatura. Quedan cuatro mil folletos con tu cara.' });
    },
    'politica.dimitir'(ctx, { aLaFuerza }) {
      const { mundo } = ctx;
      if (!datos(mundo).cargo) throw new Error('No tienes ningún cargo');
      if (mundo.datos.sucesos.pendiente && !aLaFuerza) throw new Error('Antes tienes que tomar la decisión pendiente');
      mover(mundo, -5, -8);
      salir(ctx, `Has dimitido como ${enPuesto(mundo, datos(mundo).cargo!.puesto).toLowerCase()}. Los periodistas ya tenían escrita la noticia.`, -3);
    },

    /** Lo local se queda en su ciudad y los partidos, en su país. */
    'residencia.cambia'(ctx, { antes }) {
      const { mundo } = ctx, d = datos(mundo), yo = protagonista(mundo);
      if (!d.partidoId) return;
      if (d.cargo) soltar(mundo);
      if (antes.paisId !== yo.paisId) Object.assign(d, { partidoId: null, peso: 0, apoyo: 0, candidatura: null, primaria: null, escandalo: null });
      else { d.apoyo = dec(d.apoyo * 0.6); if (d.candidatura && d.candidatura.puesto < 2) d.candidatura = null; }
    },

    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) {
      const { mundo, azar } = ctx, d = datos(mundo), yo = mundo.protagonistaId;
      if (origen !== 'politica' || !d.partidoId) return;
      if (sucesoId === 'repetir') {
        if (opcionId !== 'si' || !d.cargo) return ctx.emitir('diario.anotar', { texto: 'Has anunciado que no te presentarás otra vez. De pronto todo el mundo habla bien de ti.' });
        d.candidatura = nuevaCandidatura(mundo, d.cargo.puesto);
        return ctx.emitir('diario.anotar', { texto: 'Te presentas otra vez. Han reciclado el cartel y te han quitado años.' });
      }
      if (sucesoId === 'pacto' && d.noche?.pacto === 'pendiente') {
        const n = d.noche, r = resolverPacto(ctx, opcionId), socio = partidoPorId(mundo, d.socio ?? null);
        if (r === 'otra') { ctx.emitir('diario.anotar', { texto: opcionId === 'minoria' ? 'Los demás no te dejan gobernar en solitario. Queda una conversación más.' : 'No ha habido acuerdo. Han pedido más de lo que tenías. Queda una conversación más.', menor: true }); return plantearPacto(ctx, enPuesto(mundo, n.puesto).toLowerCase()); }
        if (n.puesto === 4) alGobierno(ctx, r === 'si');
        if (r === 'no') return perder(ctx, n.puesto);
        if (socio) ctx.emitir('diario.anotar', { texto: `Hay pacto con ${socio.nombre}. Lo habéis firmado en una servilleta, y luego en papel.`, menor: true });
        return ganar(ctx, n.puesto);
      }
      if (sucesoId === 'ministerio') {
        if (opcionId === 'no') return mover(mundo, 0, -4);
        d.candidatura = null;
        tomar(ctx, 3);
        return ctx.emitir('diario.anotar', { texto: `Has jurado el cargo: ${enPuesto(mundo, 3).toLowerCase()}. La cartera estaba vacía; lo has comprobado.`, importante: true });
      }
      if (sucesoId === 'escandalo' && d.escandalo) {
        const g = gravedad(d.escandalo.id);
        if (opcionId === 'dimitir') {
          d.escandalo = null;
          mover(mundo, -8, -12);
          if (d.cargo) return salir(ctx, 'Has dimitido para que se deje de hablar del asunto. Se ha hablado del asunto.', -8);
          Object.assign(d, { partidoId: null, candidatura: null });
          return ctx.emitir('diario.anotar', { texto: 'Has dejado la política para que se deje de hablar del asunto.', importante: true });
        }
        const bien = azar.ocurre(conSuerte(mundo, limitar({ explicar: 0.62, negar: 0.42, perdon: 0.7 }[opcionId as 'explicar']! + (nivel(mundo, 'carisma') - 50) / 130 + porRasgos(mundo, yo, 'trabajo') / 200 - g * 0.06, 0.08, 0.92)));
        const coste = { explicar: [-3, -11], negar: [-1, -18], perdon: [-7, -12] }[opcionId as 'explicar']!;
        mover(mundo, coste[bien ? 0 : 1]!, bien ? -1 : -8);
        ctx.emitir('reputacion.cambia', { puntos: bien ? -1 : -6 });
        ctx.emitir('persona.efecto', { personaId: yo, felicidad: bien ? -2 : -7 });
        // Negarlo y que no te crean abre una investigación.
        const investigan = !bien && azar.ocurre(opcionId === 'negar' ? 0.8 : 0.35);
        d.escandalo = investigan ? { ...d.escandalo, investigado: true } : null;
        return ctx.emitir('diario.anotar', { texto: bien ? { explicar: 'Has dado explicaciones con papeles en la mano. Mañana hablarán de otra cosa.', negar: 'Lo has negado y no ha aparecido nada más. Has dormido regular.', perdon: 'Has pedido perdón sin leer. Mucha gente lo ha agradecido.' }[opcionId as 'explicar']! : `Nadie se ha quedado convencido, y tu apoyo se resiente.${investigan ? ' Han abierto una investigación.' : ''}`, importante: true });
      }
      if (sucesoId.startsWith('medida:')) {
        const popular = azar.ocurre(conSuerte(mundo, limitar((MEDIDAS[Number(sucesoId.slice(7))]?.opciones.find(([o]) => o === opcionId)?.[2] ?? { preguntar: 0.72, negociar: 0.66, cambiar: 0.62, escuelas: 0.68, calles: 0.6, parque: 0.6 }[opcionId as 'preguntar'] ?? 0.45) + ventajaMedidas(mundo) - (d.noche?.pacto === 'si' && !d.socio && d.cargo?.puesto === d.noche.puesto ? 0.12 : 0), 0, 1)));
        mover(mundo, popular ? 6 : -6, popular ? 3 : -2);
        ctx.emitir('partido.cambia', { id: d.partidoId, puntos: popular ? 1 : -1 });
        ctx.emitir('trabajo.rinde', { puntos: popular ? 5 : -5 });
        ctx.emitir('persona.efecto', { personaId: yo, felicidad: popular ? 3 : -3 });
        ctx.emitir('diario.anotar', { texto: popular ? azar.elegir(['Tu decisión ha gustado. Te han parado por la calle para decírtelo, y no era para otra cosa.', 'Ha salido bien. Tres personas dicen que la idea fue suya.']) : azar.elegir(['Tu decisión no ha gustado. Hay una pancarta con tu nombre, y está bien escrito.', 'Ha salido mal, y a la gente se le ha olvidado que las otras opciones eran peores.']) });
      }
    },
  },
};
export { ACCIONES_POLITICAS };
