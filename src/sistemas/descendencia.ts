import { motivoAntecedentes, motivoPrision } from './ausencia';
import { ACCIONES } from '../datos/acciones';
import { chocan, MAX_RASGOS, RASGOS } from '../datos/caracter';
import { ADOPCION, EDADES_ADOPCION, POSO, type Cria, type Custodia, type EdadAdopcion } from '../datos/familia';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Persona, Sistema } from '../motor/tipos';
import { caracterDe, tieneRasgo } from './caracter';
import { lineasAutonomo } from './autonomo';
import { conviviente } from './dinero';
import { azarDe } from './aparte';
import { sinNombrar } from './apellidos';
import { INTENTOS } from '../datos/fertilidad';
import { vecesHecho } from './energia';
import { atrae, madreBiologica, tenerHijo } from './familias';
import { probabilidadIntento } from './fertilidad';
import { graveDe } from './enfermedades';
import { aqui, leyesDe, renta } from './lugar';
import { elOtro, gemeloDe, hijosDe, parejaActual } from './parentesco';
import { quiereMasHijos } from './preferencias';
import { encajaConHijos } from './condiciones';
import { lejosDeTi } from './residencia';
import { diceQueNo, diraQueSi } from './aventuras';
import { descubrirAventura } from './romance';
import { limitar } from './salud';
import { conSuerte } from './suerte';
import { enMoneda } from './textos';
import { ingresoPrevisto } from './trabajo';
import { tocar } from './trato';
import { conPareja, esMiPareja, probabilidad, vinculoCon } from './vinculos';
import { viveDelArte } from './vocacion';

/** Qué haréis cuando nazca. */
type PlanBebe = 'juntos' | 'aparte' | 'lejos' | 'adopcion';
declare module '../motor/tipos' {
  interface DatosSistemas {
    /** Los hijos que vienen, con quién viven y cómo los estás criando. */
    descendencia: {
      embarazo: { madre: string; /** La otra persona, que no eres tú. Sin nadie, lo tienes por tu cuenta. */ otro: string | null; desde: number; buscado: boolean; plan: PlanBebe; /** Con reproducción asistida. `donante`: de quién es la sangre. */ clinica?: { donante?: string } } | null;
      adopcion: { edad: EdadAdopcion; fase: 'evaluacion' | 'espera'; con: string | null; listo: number } | null;
      /** Año desde el que puedes volver a pedir una adopción. */
      reintento: number;
      /** Solo cuando sus padres no viven juntos. */
      custodia: Record<string, Custodia>;
      crianza: Record<string, Partial<Record<Cria, number>>>;
    };
  }
  interface Eventos {
    'descendencia.llega': { madre: string; otro: string | null; donante?: string };
    'adopcion.solicitar': { edad: EdadAdopcion };
    'adopcion.cancelar': Record<string, never>;
    /** Lo que puede traer una noche con alguien: un embarazo o una infección, según os cuidéis. */
    'intimidad.riesgo': { con: string; sin: boolean };
  }
}

const datos = (mundo: Mundo) => mundo.datos.descendencia;
const vivo = (p: Persona | undefined) => !!p && !p.fallecimiento;
/** Quien lo tuvo contigo, si vive. */
const suOtro = (mundo: Mundo, h: Persona) => { const id = h.progenitores.find((x) => x !== mundo.protagonistaId); return id && vivo(mundo.personas[id]) ? id : null; };
/** Tus hijos menores cuyo otro progenitor vive en otra casa. */
const repartidos = (mundo: Mundo) => hijosDe(mundo, mundo.protagonistaId).filter((h) => vivo(h) && edadDe(mundo, h) < 18 && suOtro(mundo, h) && suOtro(mundo, h) !== conviviente(mundo));
export const custodiaDe = (mundo: Mundo, id: string): Custodia | null => datos(mundo).custodia[id] ?? null;

export function pasosHijo(mundo: Mundo, id: string): string[] {
  return edadDe(mundo, protagonista(mundo)) >= 16 && repartidos(mundo).some((h) => h.id === id) && !mundo.datos.romance.separados ? ['custodia'] : [];
}

// ---------- Adopción ----------

export function motivoNoAdoptar(mundo: Mundo, edad: EdadAdopcion): string | null {
  const yo = protagonista(mundo), mia = edadDe(mundo, yo), d = datos(mundo), p = parejaActual(mundo, yo.id), con = p && p.tipo !== 'noviazgo' && !mundo.datos.romance.separados ? elOtro(p, yo.id) : null;
  const suya = con ? edadDe(mundo, persona(mundo, con)) : mia, { bodaIgualitaria } = leyesDe(mundo), minima = !con && !bodaIgualitaria ? 30 : ADOPCION.edadMinima;
  if (yo.fallecimiento) return 'Esta vida ha terminado';
  if (mundo.datos.sucesos.pendiente) return 'Antes tienes que tomar la decisión pendiente';
  const fuera = motivoPrision(mundo) ?? motivoAntecedentes(mundo);
  if (fuera) return fuera;
  if (d.adopcion) return 'Ya hay una adopción en marcha';
  if (d.embarazo) return 'Ya esperáis un hijo';
  if (mundo.anio < d.reintento) return `Podrás volver a pedirlo en ${d.reintento}`;
  if (Math.min(mia, suya) < minima) return `Aquí piden al menos ${minima} años`;
  if (Math.max(mia, suya) > ADOPCION.edadMaxima) return `Aquí piden tener menos de ${ADOPCION.edadMaxima + 1} años`;
  if (Math.min(mia, suya) - EDADES_ADOPCION[edad].edad[1] < 18) return 'Tiene que haber al menos 18 años de diferencia';
  if (p && con) {
    if (p.tipo !== 'matrimonio' && !bodaIgualitaria) return 'Aquí solo pueden adoptar juntas las parejas casadas';
    if (persona(mundo, con).sexo === yo.sexo && !bodaIgualitaria) return 'La ley de aquí no os lo permite';
    if (mundo.anio - p.desde < ADOPCION.anosJuntos) return `Piden que llevéis al menos ${ADOPCION.anosJuntos} años juntos`;
  }
  const entra = (ingresoPrevisto(mundo)?.neto ?? 0) + lineasAutonomo(mundo).reduce((n, l) => n + l.importe, 0) + (con ? mundo.datos.ocupaciones.de[con]?.empleo?.sueldo ?? 0 : 0);
  if (entra < renta(mundo, ADOPCION.ingresos) && mundo.datos.dinero.efectivo < renta(mundo, ADOPCION.ingresos * 3)) return 'Piden ingresos más estables';
  const tasas = aqui(mundo, ADOPCION.tasas);
  return mundo.datos.dinero.efectivo < tasas ? `Los trámites cuestan ${enMoneda(mundo, tasas)}` : null;
}
/** Lo bien que os verán al evaluaros. */
export function idoneidad(mundo: Mundo): number {
  const yo = mundo.protagonistaId, { vivienda, efectivo } = mundo.datos.dinero;
  return limitar(0.7 + (vivienda === 'propia' || vivienda === 'pareja' ? 0.12 : vivienda === 'alquiler' ? 0.05 : -0.25) + (mundo.datos.trabajo.empleo || mundo.datos.autonomo.actual || viveDelArte(mundo) ? 0.08 : -0.08) + (efectivo > renta(mundo, 15_000) ? 0.06 : 0)
    - (graveDe(mundo, yo) ? 0.35 : 0) - Object.keys(mundo.datos.habitos.adicciones).length * 0.22 - Math.max(0, 45 - (mundo.datos.animo[yo]?.valor ?? 60)) / 100, 0.05, 0.96);
}

// ---------- Custodia ----------

function pedirCustodia(ctx: Contexto, hijos: Persona[], otro: string) {
  const { mundo } = ctx, uno = hijos.length === 1, nombres = hijos.map((h) => h.nombre).join(', ').replace(/, ([^,]*)$/, ' y $1'), cerca = !lejosDeTi(mundo, otro);
  ctx.emitir('decision.plantear', {
    origen: 'descendencia', sucesoId: `custodia:${hijos.map((h) => h.id).join(',')}`, personaId: otro, espera: true,
    texto: `${persona(mundo, otro).nombre} y tú tenéis que decidir con quién ${uno ? 'vive' : 'viven'} ${nombres}.`,
    opciones: [...(cerca ? [{ id: 'compartida', texto: 'Compartir la custodia' }] : []), { id: 'tu', texto: `Pedir que ${uno ? 'viva' : 'vivan'} contigo` }, { id: 'otro', texto: `Que ${uno ? 'viva' : 'vivan'} con ${persona(mundo, otro).nombre}` }],
  });
}
/** Lo que decidiría un juez: cuenta quién los cuida, cómo estáis y, desde los doce años, lo que ellos digan. */
function juez(ctx: Contexto, h: Persona, otro: string): Custodia {
  const { mundo, azar } = ctx, v = vinculoCon(mundo, h.id)?.cercania ?? 40, edad = edadDe(mundo, h), c = datos(mundo).crianza[h.id] ?? {};
  let mio = (v - 55) / 60 + (mundo.datos.trabajo.empleo || mundo.datos.autonomo.actual || viveDelArte(mundo) ? 0.12 : -0.1) + (encajaConHijos(mundo) ?? 0) * 0.03 + (mundo.datos.dinero.vivienda === 'compartido' ? -0.25 : 0) - Object.keys(mundo.datos.habitos.adicciones).length * 0.3 - (c.ausencia ?? 0) * 0.05 - (c.disputas ?? 0) * 0.03;
  if (edad >= 12) mio += (v - 50) / 45;
  mio += azar.normal(0.22);
  if (!lejosDeTi(mundo, otro) && Math.abs(mio) < 0.42) return 'compartida';
  return mio > 0 ? 'tu' : 'otro';
}
function acordar(ctx: Contexto, hijos: Persona[], otro: string, pides: Custodia) {
  const { mundo, azar } = ctx, v = vinculoCon(mundo, otro), nota = (texto: string, personas: string[], felicidad: number) => {
    ctx.emitir('diario.anotar', { texto, tipo: 'familia', importante: true, personas });
    ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad });
  };
  const ids = hijos.map((h) => h.id), acepta = pides === 'otro' || azar.ocurre(limitar((pides === 'compartida' ? 0.72 : 0.3) + ((v?.cercania ?? 20) - 25) / 200 - (v?.trato.roce ?? 0) / 260 + (tieneRasgo(mundo, otro, 'egoista') ? 0.15 : 0), 0.08, 0.95));
  if (acepta) {
    for (const h of hijos) datos(mundo).custodia[h.id] = pides;
    if (pides === 'otro') for (const h of hijos) if (edadDe(mundo, h) >= 5) ctx.emitir('vinculo.cambia', { personaId: h.id, cercania: -7, suceso: true });
    return nota(pides === 'compartida' ? 'Habéis acordado compartir la custodia: una semana en cada casa y un calendario en las dos neveras.' : pides === 'tu' ? '{persona} está de acuerdo: vivirán contigo.' : 'Vivirán con {persona}. Los verás los fines de semana.', [otro, ...ids], pides === 'otro' ? -6 : 1);
  }
  if (v) tocar(v.trato, { roce: 12 });
  const coste = aqui(mundo, 1400);
  if (edadDe(mundo, protagonista(mundo)) >= 18) ctx.emitir('dinero.mueve', { concepto: 'Abogados', importe: -Math.min(coste, Math.max(0, mundo.datos.dinero.efectivo)) });
  const mayores = hijos.some((h) => edadDe(mundo, h) >= 12);
  // Los hermanos no se separan: manda lo que se decida para el mayor.
  const sale = juez(ctx, hijos[0]!, otro);
  for (const h of hijos) datos(mundo).custodia[h.id] = sale;
  nota(`No os habéis puesto de acuerdo y lo ha decidido un juez${mayores ? ', después de escucharles' : ''}: ${sale === 'compartida' ? 'custodia compartida' : sale === 'tu' ? 'vivirán contigo' : 'vivirán con {persona}'}.`, [otro, ...ids], sale === pides ? 4 : sale === 'otro' ? -10 : -3);
}

// ---------- Embarazo ----------

/** Seguir adelante o no se puede elegir siempre; en el cuerpo de otra persona decide ella. */
function preguntar(ctx: Contexto, otro: Persona, mia: boolean, pareja: boolean) {
  ctx.emitir('decision.plantear', {
    origen: 'descendencia', sucesoId: 'embarazo', personaId: otro.id, espera: true,
    texto: mia ? `Estás embarazada de ${otro.nombre}. ¿Qué quieres hacer?` : `${otro.nombre} va a tener un hijo tuyo. ¿Qué quieres hacer?`,
    opciones: [
      { id: 'juntos', texto: pareja ? 'Tener el bebé juntos' : `Tener el bebé y criarlo con ${otro.nombre}, cada uno en su casa` }, ...(pareja ? [{ id: 'aparte', texto: 'Tener el bebé, pero terminar la relación' }] : []),
      mia ? { id: 'adopcion', texto: 'Tenerlo y darlo en adopción' } : { id: 'lejos', texto: 'Dejar que se ocupe ella' },
      mia ? { id: 'no', texto: 'No tener el bebé', detalle: 'El embarazo termina aquí' } : { id: 'no', texto: 'Decirle que preferirías no tenerlo', detalle: 'La decisión es suya' },
    ],
  });
}

function anunciar(ctx: Contexto, madre: Persona, otro: Persona, buscado: boolean, clinica?: { donante?: string }) {
  const { mundo, azar } = ctx, yo = protagonista(mundo), mia = madre.id === yo.id, pareja = esMiPareja(mundo, otro.id), v = vinculoCon(mundo, otro.id)!;
  datos(mundo).embarazo = { madre: madre.id, otro: otro.id, desde: mundo.anio, buscado, plan: pareja ? 'juntos' : 'aparte', ...(clinica && { clinica }) };
  const nota = (texto: string, felicidad: number) => { ctx.emitir('diario.anotar', { texto, importante: true, tipo: 'familia', personas: [otro.id] }); ctx.emitir('persona.efecto', { personaId: yo.id, felicidad }); };
  if (buscado) {
    ctx.emitir('persona.efecto', { personaId: otro.id, felicidad: 12 });
    return nota(mia ? 'Estás embarazada. {persona} y tú lleváis toda la noche haciendo cuentas con los dedos.' : '{persona} está embarazada. Lleváis toda la noche haciendo cuentas con los dedos.', 12), mia && !clinica ? preguntar(ctx, otro, mia, pareja) : undefined;
  }
  const contento = azar.ocurre(quiereMasHijos(mundo, otro.id) ? 0.75 : 0.25);
  ctx.emitir('vinculo.cambia', { personaId: otro.id, cercania: contento ? 5 : -8 });
  if (!contento) tocar(v.trato, { roce: 10 });
  nota(`${mia ? 'Estás embarazada, y no estaba en los planes.' : '{persona} está embarazada, y no estaba en los planes.'} ${contento ? 'Tras el susto, {persona} ha sonreído.' : '{persona} se ha quedado sin palabras.'}`, contento ? 1 : -5);
  // En casa también opinan.
  for (const id of yo.progenitores) {
    const p = persona(mundo, id), w = vinculoCon(mundo, id);
    if (!w || p.fallecimiento || w.distante) continue;
    const bien = azar.ocurre(edadDe(mundo, yo) >= 25 ? 0.8 : 0.4);
    ctx.emitir('vinculo.cambia', { personaId: id, cercania: bien ? 4 : -5, suceso: true });
    ctx.emitir('diario.anotar', { texto: bien ? 'A {persona} se le ha escapado una lágrima con la noticia. Ya está tejiendo.' : '{persona} ha puesto cara de preocupación y ha preguntado qué piensas hacer.', tipo: 'familia', personas: [id], menor: true });
    break;
  }
  preguntar(ctx, otro, mia, pareja);
}

/** Lo que baja la felicidad cuando un embarazo se interrumpe. */
export const PERDIDA = { madre: -18, padre: -13 };
/** Puede pasarle a cualquiera; la edad y la mala salud lo hacen más probable. */
export const riesgoPerdida = (edad: number, salud: number) => (edad >= 42 ? 0.3 : edad >= 37 ? 0.18 : 0.1) + Math.max(0, 50 - salud) / 250;

/** Cuando has decidido tenerlo por tu cuenta, con un donante. */
function nacerSinPareja(ctx: Contexto, clinica: { donante?: string } | undefined) {
  const { mundo, azar } = ctx, yo = protagonista(mundo);
  if (azar.ocurre(conSuerte(mundo, riesgoPerdida(edadDe(mundo, yo), mundo.datos.salud[yo.id]?.valor ?? 70), -0.1))) {
    ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: PERDIDA.madre, salud: -3 });
    return ctx.emitir('diario.anotar', { texto: 'El embarazo se ha interrumpido de forma espontánea. Has vuelto a casa y has cerrado la puerta con cuidado.', importante: true, tipo: 'familia' });
  }
  ctx.emitir('persona.efecto', { personaId: yo.id, salud: azar.ocurre(0.07) ? -7 : -1.5 });
  tenerHijo(ctx, yo, null, false, clinica ?? { donante: yo.id });
}
function nacer(ctx: Contexto) {
  const { mundo, azar } = ctx, d = datos(mundo), e = d.embarazo!, yo = protagonista(mundo), otro = e.otro ? mundo.personas[e.otro] : undefined, madre = mundo.personas[e.madre];
  d.embarazo = null;
  if (!e.otro) return nacerSinPareja(ctx, e.clinica);
  if (!otro || !madre || madre.fallecimiento) return;
  const edad = edadDe(mundo, madre), mia = madre.id === yo.id, pareja = esMiPareja(mundo, otro.id) && vivo(otro);
  if (azar.ocurre(conSuerte(mundo, riesgoPerdida(edad, mundo.datos.salud[madre.id]?.valor ?? 70), -0.1))) {
    // Le duele a la madre siempre, y al padre si contaba con ese hijo.
    const padre = mia ? otro : yo, cuenta = vivo(padre) && (pareja || e.plan !== 'lejos');
    ctx.emitir('persona.efecto', { personaId: madre.id, felicidad: PERDIDA.madre, salud: -3 });
    if (cuenta) ctx.emitir('persona.efecto', { personaId: padre.id, felicidad: PERDIDA.padre });
    const texto = pareja ? azar.elegir(['{persona} y tú habéis guardado la ropa pequeña en una caja, sin decir nada.', '{persona} y tú habéis pasado la noche en la cocina, con la luz apagada.', 'Nadie sabe explicaros por qué. {persona} no te ha soltado la mano.'])
      : mia ? 'Has vuelto a casa y has cerrado la puerta con cuidado.' : cuenta ? '{persona} te ha llamado para contártelo. Habéis hablado poco.' : 'Te has enterado por un mensaje de {persona}, de dos líneas.';
    return ctx.emitir('diario.anotar', { texto: `El embarazo se ha interrumpido de forma espontánea. ${texto}`, importante: true, tipo: 'familia', personas: [otro.id] });
  }
  ctx.emitir('persona.efecto', { personaId: madre.id, salud: azar.ocurre(0.07) ? -7 : -1.5 });
  if (e.plan === 'adopcion') {
    ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: -7 });
    return ctx.emitir('diario.anotar', { texto: 'Has dado a luz y otra familia ha podido, por fin, estrenar la cuna. Piensas en ello más de lo que dices.', importante: true, tipo: 'familia' });
  }
  const [a, b] = !pareja && !mia ? [otro, yo] : [yo, otro], h = tenerHijo(ctx, a, b, false, e.clinica);
  if (pareja) return;
  for (const x of [h, gemeloDe(mundo, h.id)]) if (x) d.custodia[x.id] = e.plan === 'lejos' ? 'otro' : lejosDeTi(mundo, otro.id) || otro.fallecimiento ? (mia ? 'tu' : 'otro') : mia ? 'tu' : 'compartida';
  if (e.plan === 'lejos') for (const x of [h, gemeloDe(mundo, h.id)]) if (x) sinNombrar(mundo, x.id);
  if (e.plan === 'lejos') for (const x of [h, gemeloDe(mundo, h.id)]) if (x) ctx.emitir('vinculo.cambia', { personaId: x.id, cercania: -28, suceso: true });
  // Si se ocupa ella y sigue con su pareja, puede que nadie haga preguntas. De momento.
  if (!mia && e.plan === 'lejos' && conPareja(mundo, otro.id) && azar.ocurre(0.5)) {
    mundo.datos.romance.noche = { con: otro.id, desde: mundo.anio, hijo: true };
    return ctx.emitir('diario.anotar', { texto: '{persona} ha dicho en casa que el bebé es de su pareja. Solo vosotros dos sabéis la verdad.', importante: true, tipo: 'familia', personas: [otro.id] });
  }
  // Un hijo fuera de la pareja no se puede esconder.
  ctx.emitir('aventura.sabe', { con: otro.id, hijo: true });
  descubrirAventura(ctx, otro.id, `{persona} se ha enterado de que has tenido un hijo con ${otro.nombre}.`);
}

// ---------- Crianza ----------

const CUANDO = [9, 13, 17];
function dejarPoso(ctx: Contexto, h: Persona) {
  const { mundo, azar } = ctx, cuenta = datos(mundo).crianza[h.id] ?? {}, [que, n] = (Object.entries(cuenta) as [Cria, number][]).sort((x, y) => y[1] - x[1])[0] ?? [null, 0];
  if (!que || n < 3) return;
  const c = caracterDe(mundo, h.id), posibles = POSO[que].rasgos.filter((r) => RASGOS[r] && !c.rasgos.includes(r) && !c.rasgos.slice(0, 1).some((x) => chocan(x, r)));
  // Lo ya vivido pesa la mitad la próxima vez: la infancia no decide toda la vida.
  for (const k of Object.keys(cuenta) as Cria[]) cuenta[k] = Math.round(cuenta[k]! * 5) / 10;
  if (!posibles.length) return;
  const nuevo = azar.elegir(posibles);
  c.rasgos = c.rasgos.filter((x, i) => i === 0 || !chocan(x, nuevo));
  if (c.rasgos.length >= MAX_RASGOS) c.rasgos.pop();
  c.rasgos.push(nuevo);
  ctx.emitir('diario.anotar', { texto: `{persona} va siendo quien es: ahora es ${RASGOS[nuevo]![h.sexo].toLowerCase()}. ${POSO[que].texto}`, tipo: 'familia', personas: [h.id] });
}
const sumar = (mundo: Mundo, id: string, que: Cria, n: number) => { const c = (datos(mundo).crianza[id] ??= {}); c[que] = Math.round(((c[que] ?? 0) + n) * 10) / 10; };

export const descendencia: Sistema = {
  id: 'descendencia',
  propio: true,

  iniciar: ({ mundo }) => void (mundo.datos.descendencia = { embarazo: null, adopcion: null, reintento: 0, custodia: {}, crianza: {} }),
  olvida({ mundo }, id) { const d = datos(mundo); delete d.custodia[id]; delete d.crianza[id]; if (d.embarazo?.otro === id) d.embarazo = null; },

  anual(ctx) {
    const { mundo, azar } = ctx, d = datos(mundo), yo = protagonista(mundo);
    if (yo.fallecimiento) return;
    if (d.embarazo && mundo.anio > d.embarazo.desde) nacer(ctx);

    if (d.adopcion && mundo.anio >= d.adopcion.listo) {
      const x = d.adopcion, con = x.con && vivo(mundo.personas[x.con]) && conviviente(mundo) === x.con ? x.con : null, nota = (texto: string, felicidad: number) => { ctx.emitir('diario.anotar', { texto, tipo: 'familia', importante: true, ...(con && { personas: [con] }) }); ctx.emitir('persona.efecto', { personaId: yo.id, felicidad }); };
      if (x.con && !con) { d.adopcion = null; d.reintento = mundo.anio + 1; nota('El expediente de adopción se ha cerrado: vuestra situación ha cambiado y habría que empezar de nuevo.', -6); }
      else if (x.fase === 'evaluacion') {
        if (azar.ocurre(conSuerte(mundo, idoneidad(mundo)))) { d.adopcion = { ...x, fase: 'espera', listo: mundo.anio + azar.entero(EDADES_ADOPCION[x.edad].espera[0], EDADES_ADOPCION[x.edad].espera[1]) }; nota('Os han dado el visto bueno para adoptar. Ahora toca esperar una llamada.'.replace(/^Os/, con ? 'Os' : 'Te'), 7); }
        else { d.adopcion = null; d.reintento = mundo.anio + ADOPCION.reintento; nota(`Han rechazado la solicitud de adopción. Podrás volver a intentarlo en ${d.reintento}.`, -10); }
      } else {
        d.adopcion = null;
        const [min, max] = EDADES_ADOPCION[x.edad].edad;
        tenerHijo(ctx, yo, con ? persona(mundo, con) : null, { edad: azar.entero(min, max) });
      }
    }

    const juntos = conviviente(mundo);
    for (const h of hijosDe(mundo, yo.id)) {
      const edad = edadDe(mundo, h), v = vinculoCon(mundo, h.id), otro = suOtro(mundo, h);
      if (h.fallecimiento || !v) continue;
      if (edad >= 18 || !otro || otro === juntos) delete d.custodia[h.id];
      else if (!mundo.datos.romance.separados) {
        d.custodia[h.id] ??= h.ciudadId !== yo.ciudadId ? 'otro' : 'compartida';
        if (h.ciudadId !== yo.ciudadId) d.custodia[h.id] = 'otro';
        else if (d.custodia[h.id] === 'compartida' && lejosDeTi(mundo, otro)) d.custodia[h.id] = 'tu';
        // Desde los doce años también cuenta lo que quieren.
        if (edad >= 12 && h.ciudadId === yo.ciudadId && azar.ocurre(0.14)) {
          if (d.custodia[h.id] !== 'tu' && v.cercania >= 72) ctx.emitir('decision.plantear', { origen: 'descendencia', sucesoId: `quiere:${h.id}`, personaId: h.id, espera: true, texto: `${h.nombre} te ha dicho que quiere vivir contigo.`, opciones: [{ id: 'si', texto: 'Decirle que sí' }, { id: 'no', texto: 'Decirle que mejor siga como está' }] });
          else if (d.custodia[h.id] === 'tu' && v.cercania < 35 && vivo(mundo.personas[otro]) && !lejosDeTi(mundo, otro)) {
            d.custodia[h.id] = 'otro';
            ctx.emitir('diario.anotar', { texto: `{persona} ha pedido irse a vivir con ${persona(mundo, otro).nombre}. Su cuarto se ha quedado con la persiana bajada.`, importante: true, tipo: 'familia', personas: [h.id] });
            ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: -9 });
          }
        }
      }
      if (edad >= 18) { delete d.crianza[h.id]; continue; }
      // `veces` se vacía al empezar el año: lo compartido se mira por lo último que hicisteis.
      if (edad >= 2 && (v.accion === undefined || mundo.anio - v.accion > 1)) sumar(mundo, h.id, 'ausencia', d.custodia[h.id] === 'otro' ? 1 : 0.5);
      if (CUANDO.includes(edad)) dejarPoso(ctx, h);
    }
  },

  escucha: {
    'trato.vivido'({ mundo }, { personaId, accionId, salio }) {
      const h = mundo.personas[personaId];
      if (!h?.progenitores.includes(mundo.protagonistaId) || edadDe(mundo, h) >= 18) return;
      const cria = ACCIONES.find((x) => x.id === accionId)?.cria;
      if (cria) sumar(mundo, personaId, cria, salio === 'mal' && cria !== 'disputas' ? 0.3 : 1);
      if (salio === 'mal') sumar(mundo, personaId, 'disputas', 0.5);
    },

    'pareja.termina'(ctx, { a, b, motivo }) {
      const { mundo } = ctx, yo = mundo.protagonistaId, d = datos(mundo);
      if (a !== yo && b !== yo) return;
      const otro = a === yo ? b : a;
      if (d.embarazo?.otro === otro && d.embarazo.plan === 'juntos') d.embarazo.plan = 'aparte';
      if (motivo !== 'ruptura') return;
      const suyos = hijosDe(mundo, yo).filter((h) => vivo(h) && edadDe(mundo, h) < 18 && h.progenitores.includes(otro)).sort((x, y) => x.nacimiento.anio - y.nacimiento.anio);
      if (suyos.length) { for (const h of suyos) d.custodia[h.id] = lejosDeTi(mundo, h.id) ? 'otro' : 'compartida'; pedirCustodia(ctx, suyos, otro); }
    },

    'persona.fallece'({ mundo }, { personaId }) {
      const d = datos(mundo);
      if (d.embarazo?.madre === personaId) d.embarazo = null;
      for (const h of hijosDe(mundo, personaId)) delete d.custodia[h.id];
    },

    'adopcion.solicitar'(ctx, { edad }) {
      const { mundo, azar } = ctx, motivo = motivoNoAdoptar(mundo, edad), con = conviviente(mundo), d = datos(mundo);
      if (motivo) throw new Error(motivo);
      if (con && !quiereMasHijos(mundo, con) && !azar.ocurre(limitar((vinculoCon(mundo, con)!.cercania - 35) / 70, 0.1, 0.9))) {
        d.reintento = mundo.anio + 1;
        ctx.emitir('vinculo.cambia', { personaId: con, cercania: -4 });
        return ctx.emitir('diario.anotar', { texto: 'Le has propuesto a {persona} adoptar. No quiere más hijos, y te lo ha dicho sin rodeos.', tipo: 'familia', personas: [con] });
      }
      ctx.emitir('dinero.mueve', { concepto: 'Trámites de adopción', importe: -aqui(mundo, ADOPCION.tasas) });
      d.adopcion = { edad, fase: 'evaluacion', con, listo: mundo.anio + 1 };
      ctx.emitir('diario.anotar', { texto: con ? '{persona} y tú habéis presentado la solicitud para adoptar. Os visitará una trabajadora social.' : 'Has presentado la solicitud para adoptar. Te visitará una trabajadora social.', importante: true, tipo: 'familia', ...(con && { personas: [con] }) });
    },
    'adopcion.cancelar'(ctx) {
      const d = datos(ctx.mundo);
      if (!d.adopcion) throw new Error('No hay ninguna adopción en marcha');
      d.adopcion = null;
      d.reintento = ctx.mundo.anio + 1;
      ctx.emitir('diario.anotar', { texto: 'Has retirado la solicitud de adopción.', tipo: 'familia' });
    },

    'paso.dado'(ctx, { paso, personaId: id }) {
      const { mundo, azar } = ctx, yo = protagonista(mundo), otro = persona(mundo, id), v = vinculoCon(mundo, id)!, pareja = esMiPareja(mundo, id), aventura = mundo.datos.romance.tuya?.con === id;
      const nota = (texto: string, felicidad: number, menor = true) => { ctx.emitir('diario.anotar', { texto, tipo: 'amor', personas: [id], menor }); if (felicidad) ctx.emitir('persona.efecto', { personaId: yo.id, felicidad }); };
      if (paso === 'custodia') return pedirCustodia(ctx, [otro], suOtro(mundo, otro)!);
      if (paso !== 'intimidad' && paso !== 'intimidadSin' && paso !== 'hijo') return;
      const madre = madreBiologica(yo, otro);
      if (paso === 'hijo') {
        // Lo que piensa no cambia de un mes a otro: en todo el año responde lo mismo.
        if (!quiereMasHijos(mundo, id) && !azarDe(mundo, `otro-hijo:${id}`).ocurre(limitar(0.35 + (v.cercania - 50) / 120, 0.1, 0.8))) {
          mundo.datos.energia.veces[`con:${id}:hijo`] = INTENTOS;
          ctx.emitir('vinculo.cambia', { personaId: id, cercania: -3 });
          return nota('Le has propuesto a {persona} tener un hijo. No lo ve claro, y prefiere que no lo busquéis.', -4, false);
        }
        if (madre && azar.ocurre(conSuerte(mundo, probabilidadIntento(mundo, id, 'buscando')))) return anunciar(ctx, madre, otro, true);
        const quedan = INTENTOS - vecesHecho(mundo, `con:${id}:hijo`);
        return nota(`{persona} y tú habéis buscado un hijo. De momento, no ha llegado.${quedan > 0 ? ' Podéis volver a intentarlo este año.' : ' Habrá que esperar al año que viene.'}`, -1.5, false);
      }
      // Siempre es cosa de los dos: la otra persona puede decir que no.
      const quiere = pareja || aventura ? probabilidad(mundo, id, 0.8, {}) : atrae(mundo, id, yo) ? diraQueSi(mundo, id) : 0, no = pareja || aventura || azar.ocurre(quiere) ? null : diceQueNo(ctx, id);
      if (no) { ctx.emitir('vinculo.cambia', { personaId: id, cercania: no.cercania }); return nota(no.texto, -3); }
      if ((pareja || aventura) && !azar.ocurre(quiere)) {
        if (!pareja) ctx.emitir('vinculo.cambia', { personaId: id, cercania: -3 });
        return nota(pareja ? '{persona} no tenía ganas. Habéis visto una película y se ha dormido en tu hombro.' : 'Le has propuesto a {persona} pasar la noche juntos. Hoy ha preferido que no.', pareja ? 0 : -3);
      }
      ctx.emitir('vinculo.cambia', { personaId: id, cercania: pareja ? 4 : 6 });
      ctx.emitir('persona.efecto', { personaId: id, felicidad: 3 });
      nota(pareja ? azar.elegir(['{persona} y tú os habéis buscado como al principio.', 'Una noche para {persona} y para ti, con los móviles en otra habitación.']) : aventura ? 'Has pasado la noche con {persona}. Has vuelto a casa con una excusa preparada.' : 'Has pasado la noche con {persona}. Ninguno de los dos lo tenía planeado.', 4);
      ctx.emitir('intimidad.riesgo', { con: id, sin: paso === 'intimidadSin' });
      if (!pareja && !aventura) { ctx.emitir('lio.pasa', { con: id }); ctx.emitir('rollo.luego', { con: id }); }
    },

    /** Lo que puede traer una noche. */
    'intimidad.riesgo'(ctx, { con: id, sin }) {
      const { mundo, azar } = ctx, yo = protagonista(mundo), otro = persona(mundo, id), pareja = esMiPareja(mundo, id), madre = madreBiologica(yo, otro);
      const nota = (texto: string, felicidad: number) => { ctx.emitir('diario.anotar', { texto, tipo: 'amor', personas: [id], menor: false }); ctx.emitir('persona.efecto', { personaId: yo.id, felicidad }); };
      if (sin && !pareja && azar.ocurre(0.07)) { ctx.emitir('persona.efecto', { personaId: yo.id, salud: -3 }); nota('Un análisis ha confirmado una infección de transmisión sexual. Con tratamiento, se ha quedado en un susto.', -5); }
      if (madre && azar.ocurre(probabilidadIntento(mundo, id, sin ? 'sin' : 'con'))) anunciar(ctx, madre, otro, false);
    },

    /** Una clínica de fertilidad lo ha conseguido. */
    'descendencia.llega'(ctx, { madre, otro, donante }) {
      const { mundo } = ctx, clinica = donante ? { donante } : {};
      if (otro) return anunciar(ctx, persona(mundo, madre), persona(mundo, otro), true, clinica);
      datos(mundo).embarazo = { madre, otro: null, desde: mundo.anio, buscado: true, plan: 'juntos', clinica };
      ctx.emitir('persona.efecto', { personaId: madre, felicidad: 12 });
      ctx.emitir('diario.anotar', { texto: 'Estás embarazada. Lo has leído tres veces antes de llamar a nadie.', importante: true, tipo: 'familia' });
    },

    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) {
      if (origen !== 'descendencia') return;
      const { mundo } = ctx, d = datos(mundo), yo = mundo.protagonistaId, [que, resto = ''] = sucesoId.split(':');
      if (que === 'custodia') {
        const hijos = resto.split(',').map((x) => mundo.personas[x]).filter((x): x is Persona => vivo(x) && edadDe(mundo, x!) < 18), otro = hijos[0] && suOtro(mundo, hijos[0]);
        if (otro) acordar(ctx, hijos, otro, opcionId as Custodia);
        return;
      }
      if (que === 'quiere') {
        if (!vivo(mundo.personas[resto])) return;
        if (opcionId === 'si') d.custodia[resto] = 'tu';
        ctx.emitir('vinculo.cambia', { personaId: resto, cercania: opcionId === 'si' ? 10 : -13, suceso: true });
        return ctx.emitir('diario.anotar', { texto: opcionId === 'si' ? '{persona} se ha venido a vivir contigo, con la mochila y la mitad de los cables de la otra casa.' : 'Le has dicho a {persona} que mejor siga como está. No ha preguntado por qué.', importante: true, tipo: 'familia', personas: [resto] });
      }
      const e = d.embarazo as (typeof d.embarazo & { otro: string }) | null;
      if (!e?.otro) return;
      const pareja = parejaActual(mundo, yo), v = vinculoCon(mundo, e.otro);
      if (opcionId !== 'no') e.plan = opcionId as PlanBebe;
      const nota = (texto: string) => ctx.emitir('diario.anotar', { texto, importante: true, tipo: 'familia', personas: [e.otro] });
      if (opcionId === 'aparte') {
        nota('Le has dicho a {persona} que el hijo sí, pero que lo vuestro termina aquí.');
        if (pareja && elOtro(pareja, yo) === e.otro) ctx.emitir('pareja.rompe', { con: e.otro });
      } else if (opcionId === 'lejos') { if (v) tocar(v.trato, { roce: 45, respeto: -30, confianza: -30 }); ctx.emitir('vinculo.cambia', { personaId: e.otro, cercania: -22 }); ctx.emitir('persona.efecto', { personaId: yo, felicidad: -4 }); nota('Le has dicho a {persona} que no cuente contigo. Ha asentido, como si ya lo supiera.'); }
      else if (opcionId === 'no') {
        const mia = e.madre === yo, juntos = !!pareja && elOtro(pareja, yo) === e.otro, queria = quiereMasHijos(mundo, e.otro);
        // Si quien lo espera es la otra persona, puede decidir seguir adelante.
        if (!mia && ctx.azar.ocurre(queria ? 0.85 : 0.4)) {
          e.plan = juntos ? 'juntos' : 'aparte';
          if (v) tocar(v.trato, { roce: 18, confianza: -10 });
          ctx.emitir('vinculo.cambia', { personaId: e.otro, cercania: -10 });
          return nota('Le has dicho a {persona} que preferirías no tenerlo. Ha decidido seguir adelante.');
        }
        d.embarazo = null;
        if (mia && queria) { if (v) tocar(v.trato, { roce: 12 }); ctx.emitir('vinculo.cambia', { personaId: e.otro, cercania: -7 }); } else ctx.emitir('vinculo.cambia', { personaId: e.otro, cercania: 2 });
        ctx.emitir('persona.efecto', { personaId: yo, felicidad: e.buscado ? -6 : -2 });
        nota(!mia ? '{persona} y tú habéis decidido no tener el bebé. Lo habéis hablado hasta muy tarde.' : queria ? 'Has decidido no tener el bebé. A {persona} le ha costado entenderlo.' : 'Has decidido no tener el bebé. {persona} te ha acompañado y habéis vuelto a casa andando despacio.');
      }
      else if (opcionId === 'adopcion') { if (v) tocar(v.trato, { roce: 8 }); nota('Has decidido que, cuando nazca, crezca en otra familia. Lo has pensado mucho.'); }
      else { ctx.emitir('vinculo.cambia', { personaId: e.otro, cercania: 9 }); nota('{persona} y tú habéis decidido seguir adelante. Los dos tenéis miedo, y os habéis reído al decirlo.'); }
    },
  },
};
