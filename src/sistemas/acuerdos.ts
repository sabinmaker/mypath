/** Los líos de una noche y lo que una pareja adulta decide probar: un trío o una relación abierta. Todo se cuenta en una frase. */
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { aparte } from './aparte';
import { caracterDe, tieneRasgo } from './caracter';
import { atrae, emparejar, terminarPareja } from './familias';
import { afinidad, parentesco } from './parentesco';
import { abierta, bloqueado, descubrirAventura, miPareja } from './romance';
import { lejosDeTi } from './residencia';
import { limitar } from './salud';
import type { DecisionPendiente } from './sucesos';
import { tocar } from './trato';
import { conPareja, presentar, vinculoCon } from './vinculos';

/** Contárselo todo, no preguntar, o con nadie que conozcáis. */
export type NormaAbierta = 'contar' | 'callar' | 'fuera';
type Despues = 'celos' | 'sigue' | 'mensaje' | 'repetir' | 'cuentan';
export interface DatosAcuerdos {
  abierta?: { con: string; desde: number; norma: NormaAbierta };
  /** Cuándo se habló por última vez de cada cosa. */
  hablado: { trio?: number; abrir?: number };
  /** Lo que aquella noche traerá más adelante. */
  luego: { que: Despues; anio: number; con: string }[];
}
declare module '../motor/tipos' {
  interface DatosSistemas { /** Falta en las partidas empezadas antes de existir. */ acuerdos?: DatosAcuerdos }
  interface Eventos {
    /** Una fiesta acaba en casa de alguien. */
    'lio.noche': { con: string };
    /** Has pasado la noche con alguien que no es tu pareja. */
    'lio.pasa': { con: string };
  }
}
const datos = (mundo: Mundo): DatosAcuerdos => (mundo.datos.acuerdos ??= { hablado: {}, luego: [] });
export const NORMAS_ABIERTA: Record<NormaAbierta, { nombre: string; detalle: string }> = {
  contar: { nombre: 'Contárnoslo todo', detalle: 'Sin secretos, aunque a veces escueza' },
  callar: { nombre: 'No preguntar y no contar', detalle: 'Cada cual, lo suyo' },
  fuera: { nombre: 'Con nadie que conozcamos', detalle: 'Ni amistades ni gente del trabajo' },
};
const CADA = 2;
const adulta = (mundo: Mundo, id: string) => edadDe(mundo, persona(mundo, id)) >= 18;

/** Lo que se le puede proponer a tu pareja. Solo entre adultos y mientras no estéis separados. */
export function pasosAcuerdos(mundo: Mundo, id: string): string[] {
  if (mundo.datos.romance.separados || !adulta(mundo, id) || !adulta(mundo, mundo.protagonistaId)) return [];
  const h = mundo.datos.acuerdos?.hablado ?? {}, puede = (n?: number) => n === undefined || mundo.anio - n >= CADA;
  return [...(puede(h.trio) ? ['trio'] : []), ...(abierta(mundo) ? ['cerrar'] : puede(h.abrir) ? ['abrir'] : [])];
}
/** Lo dispuesta que está tu pareja a algo así: cuenta cómo es y, sobre todo, cómo estáis. */
export function disposicion(mundo: Mundo, id: string, que: 'trio' | 'abrir'): number {
  const v = vinculoCon(mundo, id)!, si = (r: Parameters<typeof tieneRasgo>[2], n: number) => (tieneRasgo(mundo, id, r) ? n : 0);
  return limitar((que === 'trio' ? 0.24 : 0.2) + (v.cercania - 60) / 260 + (v.trato.confianza - 50) / 240 - v.trato.roce / 200
    + si('curioso', 0.13) + si('impulsivo', 0.12) + si('valiente', 0.07) + si('extrovertido', 0.06) - si('leal', 0.12) - si('desconfiado', 0.16) - si('prudente', 0.09) - si('timido', 0.09), 0.03, 0.8);
}

type Opcion = DecisionPendiente['opciones'][number];
const plantear = (ctx: Contexto, sucesoId: string, personaId: string, texto: string, opciones: Opcion[]) => ctx.emitir('decision.plantear', { origen: 'acuerdos', sucesoId, personaId, texto, opciones, espera: true });
const nota = (ctx: Contexto, texto: string, con: string, felicidad = 0, importante = true) => {
  ctx.emitir('diario.anotar', { texto, tipo: 'amor', personas: [con], importante, menor: !importante });
  if (felicidad) ctx.emitir('persona.efecto', { personaId: ctx.mundo.protagonistaId, felicidad });
};
const acercar = (ctx: Contexto, personaId: string, cercania: number) => ctx.emitir('vinculo.cambia', { personaId, cercania, suceso: true });
/** Lo que más duele de una negativa es la conversación de después. */
function discutir(ctx: Contexto, id: string, que: 'trio' | 'abrir') {
  const { nombre } = persona(ctx.mundo, id);
  acercar(ctx, id, -12);
  tocar(vinculoCon(ctx.mundo, id)!.trato, { roce: 18, confianza: -10 });
  ctx.emitir('persona.efecto', { personaId: id, felicidad: -7 });
  nota(ctx, que === 'trio' ? 'Le has propuesto a {persona} hacer un trío. No quiere, y le ha dolido que lo pienses. Habéis discutido.' : 'Le has propuesto a {persona} abrir la relación. Ha dicho que no, y habéis discutido hasta tarde.', id, -6);
  plantear(ctx, `discusion:${que}`, id, `${nombre} sigue con el tema: «¿Es que conmigo no te basta?».`, [
    { id: 'perdon', texto: 'Pedirle perdón y olvidarlo' }, { id: 'broma', texto: 'Decirle que no iba en serio', detalle: 'Quizá no cuele' },
    { id: 'insistir', texto: 'Insistir en que lo piense', detalle: 'Puede acabar con todo' }, { id: 'dejarlo', texto: 'Decirle que lo mejor es dejarlo' },
  ]);
}
function trasDiscutir(ctx: Contexto, id: string, opcion: string) {
  const { mundo, azar } = ctx, mia = miPareja(mundo), v = vinculoCon(mundo, id);
  if (!mia || mia.id !== id || !v) return;
  if (opcion === 'dejarlo') { nota(ctx, 'Queríais cosas distintas. Se lo has dicho a {persona} y lo habéis dejado.', id, -8); return terminarPareja(ctx, mia.p, 'ruptura'); }
  const riesgo = limitar(0.09 + (55 - v.cercania) / 130 + v.trato.roce / 320 + (tieneRasgo(mundo, id, 'rencoroso') ? 0.1 : 0), 0.03, 0.6) * (opcion === 'perdon' ? 0.35 : opcion === 'broma' ? 0.8 : 2.4);
  if (azar.ocurre(Math.min(0.85, riesgo))) { nota(ctx, '{persona} no ha podido quitárselo de la cabeza. Te ha dicho que así no puede seguir, y te ha dejado.', id, -12); return terminarPareja(ctx, mia.p, 'ruptura'); }
  if (opcion === 'perdon') { acercar(ctx, id, 6); tocar(v.trato, { roce: -10, confianza: 4 }); return nota(ctx, 'Le has pedido perdón a {persona}. Ha costado unos días, pero volvéis a reíros de lo mismo.', id, 2, false); }
  if (opcion === 'broma') { tocar(v.trato, { roce: -3, confianza: -3 }); return nota(ctx, 'Le has dicho a {persona} que era una broma. Te ha mirado como quien no se ha reído.', id, 0, false); }
  acercar(ctx, id, -9);
  tocar(v.trato, { roce: 14, respeto: -8 });
  nota(ctx, 'Has insistido. {persona} ha dormido en el sofá, y no por falta de sitio en la cama.', id, -4, false);
}

// ---------- Un trío ----------

const RECHAZO_TRIO = 'Se lo habéis propuesto a {persona}. Ha dicho que no con mucha educación, y la cena se ha acabado pronto.';
/** Gente conocida que podría apuntarse: adulta, sin pareja, sin parentesco con nadie y a quien ves fuera del trabajo. */
export function posiblesTerceras(mundo: Mundo, pareja: string): string[] {
  const yo = protagonista(mundo);
  return Object.entries(mundo.datos.vinculos.con).filter(([id, v]) => {
    const p = mundo.personas[id];
    return p && id !== pareja && !p.fallecimiento && !v.papel && !v.enemistad && !v.distante && v.cercania >= 50 && adulta(mundo, id) && !bloqueado(mundo, id) && !lejosDeTi(mundo, id) && !conPareja(mundo, id)
      && [yo.id, pareja].every((x) => parentesco(mundo, x, id) === null && afinidad(mundo, x, id) === null) && atrae(mundo, id, yo) && atrae(mundo, yo.id, p);
  }).sort(([, a], [, b]) => b.quimica - a.quimica).map(([id]) => id).slice(0, 2);
}
function proponerTrio(ctx: Contexto, id: string) {
  const { mundo, azar } = ctx;
  datos(mundo).hablado.trio = mundo.anio;
  if (!azar.ocurre(disposicion(mundo, id, 'trio'))) return discutir(ctx, id, 'trio');
  elegirTercera(ctx, id, `${persona(mundo, id).nombre} se ha quedado callad${persona(mundo, id).sexo === 'hombre' ? 'o' : 'a'}, se ha reído y ha dicho que sí. Ahora falta con quién.`);
}
const elegirTercera = (ctx: Contexto, id: string, texto: string) => plantear(ctx, 'quien', id, texto, [
  ...posiblesTerceras(ctx.mundo, id).map((x) => ({ id: `con:${x}`, texto: `Preguntarle a ${persona(ctx.mundo, x).nombre}`, detalle: 'Os conocéis: puede cambiar vuestra amistad' })),
  { id: 'fiesta', texto: 'Alguien que conozcáis una noche' }, { id: 'atras', texto: 'Echarte atrás', detalle: 'Se queda en una idea' },
]);
function conQuien(ctx: Contexto, id: string, opcion: string) {
  const { mundo, azar } = ctx;
  if (miPareja(mundo)?.id !== id) return;
  if (opcion === 'atras') { acercar(ctx, id, 2); return nota(ctx, 'A la hora de la verdad te has echado atrás. {persona} ha suspirado de alivio, o eso te ha parecido.', id, 1, false); }
  let tercera = opcion.startsWith('con:') ? opcion.slice(4) : '';
  if (tercera) {
    const v = vinculoCon(mundo, tercera);
    if (!mundo.personas[tercera] || !v) return;
    if (!azar.ocurre(limitar(0.2 + v.quimica / 260 + (tieneRasgo(mundo, tercera, 'curioso') ? 0.12 : 0) - (tieneRasgo(mundo, tercera, 'timido') ? 0.15 : 0), 0.08, 0.7))) { acercar(ctx, tercera, -9); return nota(ctx, RECHAZO_TRIO, tercera, -3, false); }
  } else {
    const nueva = presentar(ctx, 26, true);
    // Quien se apunta, se apunta por algo.
    if (edadDe(mundo, nueva) < 18 || parentesco(mundo, id, nueva.id)) return nota(ctx, 'Habéis salido varias noches. No ha surgido nada y os habéis reído mucho los dos.', id, 3, false);
    caracterDe(mundo, nueva.id).atraccion = 'ambos';
    tercera = nueva.id;
  }
  resultado(ctx, id, tercera);
}
function resultado(ctx: Contexto, id: string, tercera: string) {
  const { mundo, azar } = ctx, v = vinculoCon(mundo, id)!, r = (x: Parameters<typeof tieneRasgo>[2], n: number) => (tieneRasgo(mundo, id, x) ? n : 1), otra = persona(mundo, tercera).nombre, d = datos(mundo);
  const luego = (que: Despues) => d.luego.push({ que, anio: mundo.anio + azar.entero(1, 3), con: tercera });
  const { que } = azar.elegirPorPeso([
    { que: 'unidos', peso: 1.6 + v.cercania / 50 }, { que: 'anecdota', peso: 2.6 }, { que: 'raro', peso: 1 },
    { que: 'celos', peso: 1.5 * r('desconfiado', 2) * r('tranquilo', 0.5) }, { que: 'sentimientos', peso: 1 * r('impulsivo', 1.5) * r('leal', 0.4) },
  ]);
  acercar(ctx, tercera, que === 'raro' ? -5 : 5);
  if (que === 'unidos') { acercar(ctx, id, 10); tocar(v.trato, { intimidad: 10, confianza: 8 }); nota(ctx, `{persona} y tú pasasteis una noche con ${otra}. Al día siguiente os reíais solos en el desayuno. Os ha unido más.`, id, 8); }
  if (que === 'anecdota') { acercar(ctx, id, 2); nota(ctx, `{persona} y tú pasasteis una noche con ${otra}. Ha quedado en una anécdota que no contaréis en Navidad.`, id, 4); }
  if (que === 'raro') { acercar(ctx, id, -3); nota(ctx, `{persona} y tú quedasteis con ${otra}. Fue más torpe que otra cosa, y habéis decidido no hablar mucho de ello.`, id, -2); }
  if (que === 'celos') { acercar(ctx, id, -7); tocar(v.trato, { roce: 12, confianza: -6 }); nota(ctx, `Pasasteis una noche con ${otra}. {persona} dijo que bien, y lleva desde entonces sin decir mucho más.`, id, -4); return void luego('celos'); }
  if (que === 'sentimientos') { nota(ctx, `Pasasteis una noche con ${otra}. {persona} habla de ${otra} más de lo que hace falta.`, id, 1); return void luego('sigue'); }
  if (azar.ocurre(0.45)) luego(azar.elegir(que === 'raro' ? ['cuentan', 'mensaje'] as const : ['repetir', 'cuentan', 'mensaje'] as const));
}

// ---------- Lo que trae el tiempo ----------

const DESPUES: Record<Despues, { texto: string; opciones: Opcion[] }> = {
  celos: { texto: '{p} no se quita de la cabeza aquella noche con {t}. Te pregunta si te acuerdas mucho de ella.', opciones: [{ id: 'calmar', texto: 'Decirle que solo piensas en vosotros dos' }, { id: 'verdad', texto: 'Decirle que a veces sí' }, { id: 'idea', texto: 'Recordarle que lo decidisteis a medias' }] },
  sigue: { texto: 'Has visto sin querer el teléfono de {p}: sigue escribiéndose con {t}, y no es de vez en cuando.', opciones: [{ id: 'hablar', texto: 'Preguntarle qué siente' }, { id: 'parar', texto: 'Pedirle que deje de hacerlo' }, { id: 'nada', texto: 'No decirle nada' }] },
  mensaje: { texto: '{t} te escribe solo a ti. Dice que se acuerda de aquella noche y que podríais quedar, esta vez sin {p}.', opciones: [{ id: 'contar', texto: 'Enseñarle el mensaje a tu pareja' }, { id: 'no', texto: 'Contestarle que no' }, { id: 'quedar', texto: 'Quedar a escondidas', detalle: 'Sería una aventura' }] },
  repetir: { texto: '{p} saca el tema de aquella noche con {t} mientras friega: «¿Y si repetimos?».', opciones: [{ id: 'si', texto: 'Decirle que sí' }, { id: 'no', texto: 'Decirle que con una vez basta' }] },
  cuentan: { texto: '{t} se ha ido de la lengua, y lo de aquella noche con {p} lo sabe ya medio grupo.', opciones: [{ id: 'reir', texto: 'Reírte y no dar explicaciones' }, { id: 'negar', texto: 'Negarlo todo' }, { id: 'reclamar', texto: 'Pedirle cuentas a quien lo ha contado' }] },
};
function trasTiempo(ctx: Contexto, que: Despues, con: string, opcion: string) {
  const { mundo, azar } = ctx, mia = miPareja(mundo), v = mia && vinculoCon(mundo, mia.id);
  if (!mia || !v) return;
  const { id } = mia, otra = mundo.personas[con]?.nombre ?? 'esa persona', d = datos(mundo);
  switch (`${que}:${opcion}`) {
    case 'celos:calmar': acercar(ctx, id, 7); tocar(v.trato, { roce: -10, confianza: 6 }); return nota(ctx, 'Le has dicho a {persona} que solo piensas en vosotros dos. Ha tardado en creérselo, y se lo ha creído.', id, 2, false);
    case 'celos:verdad': tocar(v.trato, { confianza: -8, roce: 8 }); acercar(ctx, id, -6); return nota(ctx, 'Le has dicho la verdad a {persona}. Te ha agradecido la sinceridad y se ha ido a dar un paseo de tres horas.', id, -3, false);
    case 'celos:idea': acercar(ctx, id, azar.ocurre(0.5) ? 1 : -5); return nota(ctx, 'Le has recordado a {persona} que lo decidisteis entre los dos. Es verdad, y no ha ayudado mucho.', id, -1, false);
    case 'sigue:hablar': {
      if (azar.ocurre(limitar(0.4 - v.cercania / 260, 0.05, 0.35))) { nota(ctx, `{persona} te ha dicho que se ha enamorado de ${otra}. No lo buscaba, dice.`, id, -14); return terminarPareja(ctx, mia.p, 'ruptura'); }
      acercar(ctx, id, 6); tocar(v.trato, { confianza: 6 });
      return nota(ctx, `{persona} te ha dicho que le hacía gracia gustarle a alguien, y nada más. Ha dejado de escribir a ${otra} sin que se lo pidieras.`, id, 3);
    }
    case 'sigue:parar': tocar(v.trato, { roce: 6 }); if (azar.ocurre(0.25)) mundo.datos.romance.suya ??= { desde: mundo.anio, pistas: 0 }; return nota(ctx, 'Le has pedido a {persona} que pare. Ha dicho que vale, sin levantar la vista.', id, -1, false);
    case 'sigue:nada': if (azar.ocurre(0.45)) mundo.datos.romance.suya ??= { desde: mundo.anio, pistas: 0 }; return nota(ctx, 'No le has dicho nada a {persona}. Has dejado el teléfono donde estaba.', id, -4, false);
    case 'mensaje:contar': acercar(ctx, id, 8); tocar(v.trato, { confianza: 12 }); if (mundo.personas[con]) acercar(ctx, con, -12); return nota(ctx, 'Le has enseñado el mensaje a {persona}. Habéis contestado entre los dos, y ha sido muy corto.', id, 4, false);
    case 'mensaje:no': if (mundo.personas[con]) acercar(ctx, con, -4); return nota(ctx, `Le has dicho que no a ${otra}. A {persona} no se lo has contado, por no remover.`, id, 0, false);
    case 'mensaje:quedar': {
      if (!mundo.personas[con] || mundo.datos.romance.tuya) return;
      mundo.datos.romance.tuya = { con, desde: mundo.anio }; acercar(ctx, con, 10);
      return nota(ctx, 'Has quedado con {persona} a escondidas. Lo que empezó siendo de tres ahora es un secreto de dos.', con, 3, false);
    }
    case 'repetir:si': d.hablado.trio = mundo.anio; return elegirTercera(ctx, id, 'Habéis quedado en repetir. Queda lo mismo que la otra vez: con quién.');
    case 'repetir:no': acercar(ctx, id, azar.ocurre(0.7) ? 1 : -3); return nota(ctx, 'Le has dicho a {persona} que con una vez basta. Se ha encogido de hombros y ha seguido fregando.', id, 0, false);
    case 'cuentan:reir': ctx.emitir('reputacion.cambia', { puntos: -1 }); return nota(ctx, 'Te has reído y no has dado explicaciones. En dos semanas nadie hablaba ya de {persona} y de ti.', id, 2, false);
    case 'cuentan:negar': ctx.emitir('reputacion.cambia', { puntos: -3 }); return nota(ctx, 'Lo has negado todo. {persona} también, pero con otra versión.', id, -3, false);
    case 'cuentan:reclamar': if (!mundo.personas[con]) return; acercar(ctx, con, -18); return nota(ctx, 'Le has pedido cuentas a {persona} por contarlo. Dice que solo se lo dijo a una persona.', con, -2, false);
  }
}

// ---------- La relación abierta ----------

const preguntarNorma = (ctx: Contexto, id: string, texto: string) => plantear(ctx, 'norma', id, texto, [...(Object.keys(NORMAS_ABIERTA) as NormaAbierta[]).map((n) => ({ id: n, texto: NORMAS_ABIERTA[n].nombre, detalle: NORMAS_ABIERTA[n].detalle })), { id: 'atras', texto: 'Mejor seguir como estabais' }]);
function abrir(ctx: Contexto, id: string, norma: NormaAbierta) {
  const { mundo } = ctx;
  datos(mundo).abierta = { con: id, desde: mundo.anio, norma };
  mundo.datos.romance.suya = null;
  tocar(vinculoCon(mundo, id)!.trato, { confianza: 5 });
  nota(ctx, `{persona} y tú habéis abierto la relación. Vuestra regla: ${{ contar: 'contároslo todo', callar: 'no preguntar y no contar', fuera: 'con nadie que conozcáis' }[norma]}.`, id, 4);
}
function cerrar(ctx: Contexto, id: string, texto: string, felicidad = 1) {
  delete datos(ctx.mundo).abierta;
  datos(ctx.mundo).hablado.abrir = ctx.mundo.anio;
  nota(ctx, texto, id, felicidad);
}
/** Un año cualquiera con la relación abierta. */
function anioAbierta(ctx: Contexto, id: string) {
  const { mundo, azar } = ctx, v = vinculoCon(mundo, id)!, { nombre } = persona(mundo, id), { norma } = datos(mundo).abierta!, celosa = (tieneRasgo(mundo, id, 'desconfiado') ? 2 : 1) * (tieneRasgo(mundo, id, 'tranquilo') ? 0.5 : 1);
  const { que } = azar.elegirPorPeso([{ que: 'nada', peso: 3.4 }, { que: 'bien', peso: 1.2 + v.trato.confianza / 80 }, { que: 'alguien', peso: norma === 'callar' ? 0 : 1.4 }, { que: 'dudas', peso: 0.9 * celosa }, { que: 'enamora', peso: limitar((75 - v.cercania) / 60, 0.1, 1) }]);
  if (que === 'bien') { acercar(ctx, id, 4); tocar(v.trato, { confianza: 4 }); return nota(ctx, 'A {persona} y a ti os funciona. Habláis más que cuando no había nada que hablar.', id, 3, false); }
  if (que === 'alguien') return plantear(ctx, 'alguien', id, norma === 'fuera' ? `${nombre} vuelve tarde y sonriendo. Te dice que ha conocido a alguien de fuera, tal como acordasteis.` : `${nombre} te cuenta, como acordasteis, que ha conocido a alguien.`, [{ id: 'bien', texto: 'Alegrarte de verdad' }, { id: 'escuece', texto: 'Decirle que te escuece un poco' }, { id: 'cerrar', texto: 'Pedirle volver a ser solo dos' }]);
  if (que === 'dudas') return plantear(ctx, 'dudas', id, `${nombre} lleva días dándole vueltas. Ya no tiene claro que lo de la relación abierta sea para vosotros.`, [{ id: 'cerrar', texto: 'Cerrarla y volver a ser dos' }, { id: 'hablar', texto: 'Revisar juntos la regla' }, { id: 'seguir', texto: 'Decirle que tú quieres seguir así', detalle: 'Puede acabar con todo' }]);
  if (que === 'enamora') { const mia = miPareja(mundo)!; nota(ctx, '{persona} se ha enamorado de una de las personas que ha conocido. Te lo ha contado la primera vez que lo ha sabido, y no lo hace más fácil.', id, -14); return terminarPareja(ctx, mia.p, 'ruptura'); }
}
function trasAnioAbierta(ctx: Contexto, id: string, que: string, opcion: string) {
  const { mundo, azar } = ctx, mia = miPareja(mundo), v = vinculoCon(mundo, id);
  if (!mia || mia.id !== id || !v || !abierta(mundo)) return;
  if (opcion === 'cerrar') { acercar(ctx, id, que === 'dudas' ? 8 : 1); return cerrar(ctx, id, que === 'dudas' ? 'Habéis cerrado la relación. {persona} ha dormido de un tirón por primera vez en semanas.' : 'Le has pedido a {persona} volver a ser solo dos. Ha tardado un poco en decir que sí, y ha dicho que sí.'); }
  if (opcion === 'bien') { acercar(ctx, id, 5); tocar(v.trato, { confianza: 7 }); return nota(ctx, 'Te has alegrado por {persona}, y ha sido verdad. Os habéis quedado hablando hasta las tantas.', id, 2, false); }
  if (opcion === 'escuece') { tocar(v.trato, { intimidad: 5, confianza: 4 }); return nota(ctx, 'Le has dicho a {persona} que te escuece. Te ha abrazado y te ha dicho que se lo digas siempre.', id, -1, false); }
  if (opcion === 'hablar') { acercar(ctx, id, 3); datos(mundo).abierta!.norma = azar.elegir((['contar', 'callar', 'fuera'] as const).filter((n) => n !== datos(mundo).abierta!.norma)); return nota(ctx, `{persona} y tú habéis cambiado la regla. La nueva: ${NORMAS_ABIERTA[datos(mundo).abierta!.norma].nombre.toLowerCase()}.`, id, 1, false); }
  if (azar.ocurre(limitar(0.42 - v.cercania / 300, 0.1, 0.4))) { nota(ctx, 'Le has dicho a {persona} que tú quieres seguir así. {persona} no, y lo habéis dejado.', id, -10); return terminarPareja(ctx, mia.p, 'ruptura'); }
  acercar(ctx, id, -8); tocar(v.trato, { roce: 12 });
  nota(ctx, 'Le has dicho a {persona} que quieres seguir así. Ha cedido, y se le nota.', id, -2, false);
}
/** Esta vez es tu pareja quien lo propone. */
function propuestaSuya(ctx: Contexto, id: string, opcion: string) {
  const { mundo, azar } = ctx, mia = miPareja(mundo), v = vinculoCon(mundo, id);
  if (!mia || mia.id !== id || !v) return;
  if (opcion === 'si') return preguntarNorma(ctx, id, `Le has dicho que sí a ${persona(mundo, id).nombre}. Lo primero, dice, es tener una regla.`);
  if (opcion === 'pensar') { tocar(v.trato, { confianza: 3 }); datos(mundo).hablado.abrir = mundo.anio - 1; return nota(ctx, 'Le has pedido tiempo a {persona} para pensarlo. No ha vuelto a sacar el tema, de momento.', id, -1, false); }
  if (azar.ocurre(limitar(0.12 + (55 - v.cercania) / 120, 0.04, 0.5) * (opcion === 'enfado' ? 1.7 : 1))) { nota(ctx, '{persona} te ha dicho que necesita otra cosa. No ha gritado nadie, y se ha acabado.', id, -13); return terminarPareja(ctx, mia.p, 'ruptura'); }
  acercar(ctx, id, opcion === 'enfado' ? -11 : -4);
  tocar(v.trato, { roce: opcion === 'enfado' ? 16 : 5 });
  nota(ctx, opcion === 'enfado' ? 'Le has preguntado a {persona} si ya hay alguien. Habéis discutido hasta que ha llamado la vecina.' : 'Le has dicho a {persona} que tú quieres una pareja de dos. Lo ha entendido, y se ha quedado.', id, opcion === 'enfado' ? -7 : -2);
}

// ---------- Una noche ----------

function manana(ctx: Contexto, con: string) {
  const { mundo } = ctx, mia = miPareja(mundo), libre = abierta(mundo), texto = `Te despiertas en una casa que no conoces. ${persona(mundo, con).nombre} está haciendo café y tararea algo.`;
  const opciones: Opcion[] = !mia ? [{ id: 'quedar', texto: 'Quedarte a desayunar', detalle: 'Quizá sea algo más' }, { id: 'claro', texto: 'Decirle que ha sido solo una noche' }, { id: 'irse', texto: 'Irte sin hacer ruido' }]
    : libre ? [{ id: 'cafe', texto: 'Tomarte el café' }, { id: 'claro', texto: 'Decirle que ha sido solo una noche' }]
    : [{ id: 'borrar', texto: 'Irte y borrar su número', detalle: 'Quizá nadie se entere' }, { id: 'seguir', texto: 'Quedar otro día', detalle: 'Sería una aventura' }, { id: 'confesar', texto: 'Contárselo hoy mismo a tu pareja' }];
  plantear(ctx, `manana:${con}`, con, mia && !libre ? `${texto} En casa te espera ${persona(mundo, mia.id).nombre}.` : texto, opciones);
}
export function trasNoche(ctx: Contexto, con: string, opcion: string) {
  const { mundo, azar } = ctx, v = vinculoCon(mundo, con), mia = miPareja(mundo), r = mundo.datos.romance;
  if (!mundo.personas[con] || !v) return;
  if (opcion === 'quedar') {
    if (!mia && !conPareja(mundo, con) && azar.ocurre(limitar(0.3 + v.quimica / 260 + (v.cercania - 40) / 260, 0.15, 0.8))) { acercar(ctx, con, 14); emparejar(ctx, mundo.protagonistaId, con); return nota(ctx, 'El desayuno con {persona} ha durado hasta la cena. Lo que iba a ser una noche ha acabado en algo más.', con, 10); }
    acercar(ctx, con, 4);
    return nota(ctx, 'Has desayunado con {persona}. Muy bien todo, y ninguno de los dos ha propuesto otro día.', con, 2, false);
  }
  if (opcion === 'claro') { acercar(ctx, con, azar.ocurre(0.7) ? 1 : -6); return nota(ctx, 'Le has dicho a {persona} que ha sido solo una noche. Os habéis despedido con dos besos y una risa.', con, 2, false); }
  if (opcion === 'irse') { acercar(ctx, con, -14); return nota(ctx, 'Te has ido con los zapatos en la mano. {persona} te ha oído, y ha hecho como que no.', con, -2, false); }
  if (opcion === 'cafe') { acercar(ctx, con, 5); return nota(ctx, 'Te has tomado el café con {persona}. Hace buen café.', con, 3, false); }
  if (opcion === 'seguir') { if (mia && !r.tuya) { r.tuya = { con, desde: mundo.anio }; delete r.lio; } acercar(ctx, con, 10); return nota(ctx, 'Has quedado otro día con {persona}. Ya no es cosa de una noche.', con, 3, false); }
  if (opcion === 'confesar' && mia) return descubrirAventura(ctx, con, `Le has contado a {persona} que has pasado la noche con ${persona(mundo, con).nombre}. No ha dicho nada durante un buen rato.`, 0.18);
  acercar(ctx, con, -8);
  nota(ctx, 'Has borrado el número de {persona}. En casa has dicho que se alargó la noche, y no era mentira.', con, -4, false);
}
/** Con la relación abierta solo cuenta la regla que pusisteis. */
function saltaRegla(mundo: Mundo, con: string): boolean {
  const v = vinculoCon(mundo, con);
  return datos(mundo).abierta?.norma === 'fuera' && !!v && v.desde < mundo.anio;
}

export const acuerdos: Sistema = {
  id: 'acuerdos',
  propio: true,
  iniciar: ({ mundo }) => void (mundo.datos.acuerdos = { hablado: {}, luego: [] }),
  olvida({ mundo }, id) { const d = mundo.datos.acuerdos; if (!d) return; d.luego = d.luego.filter((x) => x.con !== id); if (d.abierta?.con === id) delete d.abierta; },

  anual(real) {
    const { mundo } = real, yo = protagonista(mundo), mia = miPareja(mundo), d = mundo.datos.acuerdos;
    if (d?.abierta && d.abierta.con !== mia?.id) delete d.abierta;
    if (yo.fallecimiento || mundo.datos.justicia.condena || !mia || !vinculoCon(mundo, mia.id) || mundo.datos.romance.separados || !adulta(mundo, mia.id) || !adulta(mundo, yo.id)) return;
    const ctx = aparte(real, 'acuerdos'), { id, p } = mia, v = vinculoCon(mundo, id)!, toca = d?.luego.find((x) => x.anio <= mundo.anio);
    if (d && toca) {
      d.luego = d.luego.filter((x) => x !== toca);
      const t = mundo.personas[toca.con], f = DESPUES[toca.que];
      if (t && !t.fallecimiento) return plantear(ctx, `luego:${toca.que}:${toca.con}`, toca.que === 'mensaje' ? toca.con : id, f.texto.replaceAll('{p}', persona(mundo, id).nombre).replaceAll('{t}', t.nombre), f.opciones);
    }
    if (d?.abierta) return d.abierta.desde < mundo.anio && ctx.azar.ocurre(0.6) ? anioAbierta(ctx, id) : undefined;
    const hablado = d?.hablado.abrir, t = (r: Parameters<typeof tieneRasgo>[2], n: number) => (tieneRasgo(mundo, id, r) ? n : 1);
    if (mundo.anio - p.desde < 2 || edadDe(mundo, yo) > 75 || (hablado !== undefined && mundo.anio - hablado < 8)) return;
    if (!ctx.azar.ocurre(0.011 * t('curioso', 1.8) * t('impulsivo', 1.6) * t('leal', 0.35) * t('prudente', 0.6) * (v.quimica < 45 ? 1.5 : 1))) return;
    datos(mundo).hablado.abrir = mundo.anio;
    plantear(ctx, 'propone', id, `${persona(mundo, id).nombre} te pide que apagues la tele. Te quiere, dice, y también quiere hablar de abrir la relación.`, [{ id: 'si', texto: 'Decirle que sí' }, { id: 'pensar', texto: 'Pedirle tiempo para pensarlo' }, { id: 'no', texto: 'Decirle que no es para ti' }, { id: 'enfado', texto: 'Preguntarle si ya hay alguien', detalle: 'Va a haber discusión' }]);
  },

  escucha: {
    'paso.dado'(ctx, { paso, personaId: id }) {
      const { mundo, azar } = ctx;
      if (!['trio', 'abrir', 'cerrar'].includes(paso) || miPareja(mundo)?.id !== id) return;
      if (paso === 'trio') return proponerTrio(ctx, id);
      if (paso === 'cerrar') { acercar(ctx, id, 2); return cerrar(ctx, id, 'Le has dicho a {persona} que prefieres que volváis a ser dos. Ha dicho que de acuerdo.'); }
      datos(mundo).hablado.abrir = mundo.anio;
      if (!azar.ocurre(disposicion(mundo, id, 'abrir'))) return discutir(ctx, id, 'abrir');
      preguntarNorma(ctx, id, `${persona(mundo, id).nombre} se lo ha pensado una semana entera y te ha dicho que sí. Pero quiere que haya una regla.`);
    },
    'pareja.termina'({ mundo }, { a, b }) { const d = mundo.datos.acuerdos; if (d && [a, b].includes(mundo.protagonistaId)) { delete d.abierta; d.luego = []; } },
    'lio.pasa'(ctx, { con }) {
      const { mundo } = ctx, mia = miPareja(mundo), r = mundo.datos.romance;
      if (!mia || mia.id === con || r.separados || r.tuya?.con === con) return;
      if (!abierta(mundo)) return void (r.lio = { con, desde: mundo.anio });
      const { nombre } = persona(mundo, mia.id);
      if (saltaRegla(mundo, con)) { r.lio = { con, desde: mundo.anio }; return nota(ctx, `La regla era con nadie que conocierais, y a {persona} la conocéis de sobra. ${nombre} no lo sabe.`.replace('la conocéis', persona(mundo, con).sexo === 'hombre' ? 'lo conocéis' : 'la conocéis'), con, -2, false); }
      if (datos(mundo).abierta!.norma === 'contar') plantear(ctx, `cuentas:${con}`, mia.id, `Habíais quedado en contároslo todo. ${nombre} te pregunta qué tal la noche.`, [{ id: 'si', texto: 'Contárselo' }, { id: 'no', texto: 'Decir que no hay nada que contar', detalle: 'Es saltarse la regla' }]);
    },
    'lio.noche'(ctx, { con }) {
      const { mundo } = ctx, p = mundo.personas[con], n = mundo.datos.noches.actual;
      if (!p || !adulta(mundo, con) || !adulta(mundo, mundo.protagonistaId)) return;
      // De esa fiesta ya no se vuelve con el grupo.
      if (n) { n.quedan = 0; n.fuera = true; }
      ctx.emitir('intimidad.riesgo', { con, sin: ctx.azar.ocurre(0.2) });
      ctx.emitir('lio.pasa', { con });
      manana(ctx, con);
    },
    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) {
      if (origen !== 'acuerdos') return;
      const { mundo } = ctx, [que = '', a = '', b = ''] = sucesoId.split(':'), id = miPareja(mundo)?.id;
      if (que === 'manana') return trasNoche(ctx, a, opcionId);
      if (!id) return;
      if (que === 'discusion') return trasDiscutir(ctx, id, opcionId);
      if (que === 'quien') return conQuien(ctx, id, opcionId);
      if (que === 'luego') return trasTiempo(ctx, a as Despues, b, opcionId);
      if (que === 'norma') return opcionId === 'atras' ? nota(ctx, 'Al hablar de reglas, {persona} y tú os habéis dado cuenta de que estabais bien como estabais.', id, 1, false) : abrir(ctx, id, opcionId as NormaAbierta);
      if (que === 'propone') return propuestaSuya(ctx, id, opcionId);
      if (que === 'alguien' || que === 'dudas') return trasAnioAbierta(ctx, id, que, opcionId);
      if (que === 'cuentas') {
        const v = vinculoCon(mundo, id)!;
        if (opcionId === 'si') { tocar(v.trato, { confianza: 6 }); acercar(ctx, id, ctx.azar.ocurre(0.75) ? 3 : -3); return nota(ctx, 'Se lo has contado a {persona}, tal como acordasteis. Ha preguntado lo justo.', id, 1, false); }
        mundo.datos.romance.lio = { con: a, desde: mundo.anio };
        nota(ctx, 'Le has dicho a {persona} que no hay nada que contar. Era la única regla que teníais.', id, -3, false);
      }
    },
  },
};
