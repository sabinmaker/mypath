/** Quién le gusta a la gente de tu vida, cuándo te lo cuenta y qué le contestas. */
import { DETALLE_ORIENTACION, HISTORIAS, type QuienLoCuenta } from '../datos/armario';
import type { Orientacion } from '../datos/identidad';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Persona, Sexo, Sistema } from '../motor/tipos';
import { familiaDe } from './allegados';
import { aparte } from './aparte';
import { caracterDe } from './caracter';
import { terminarPareja } from './familias';
import { adultoEnCasa } from './hijos';
import { teGustan } from './identidad';
import { leyesDe } from './lugar';
import { hijosDe, parejaActual } from './parentesco';
import { apuntarHito } from './pasado';
import { bloqueado, miPareja } from './romance';
import { limitar } from './salud';
import type { DecisionPendiente } from './sucesos';
import { segunGenero } from './textos';
import { tocar, type Trato } from './trato';
import { AMIGO, esFamilia, esMiPareja, vinculoCon } from './vinculos';

export interface DatosArmario {
  /** Quién te lo ha contado, y cómo os quedasteis. `otra` es la última vez que intentasteis arreglarlo. */
  de: Record<string, { anio: number; como: 'bien' | 'tiempo' | 'mal'; otra?: number; /** Cuántas veces lo ha intentado. */ veces?: number }>;
}
declare module '../motor/tipos' {
  interface DatosSistemas { /** Falta en las partidas empezadas antes de existir. */ armario?: DatosArmario }
}
const datos = (mundo: Mundo): DatosArmario => (mundo.datos.armario ??= { de: {} });

// ---------- Lo que se sabe de cada cual ----------

export const EDAD_ORIENTACION = 13;
export type NombreOrientacion = 'Heterosexual' | 'Gay' | 'Lesbiana' | 'Bisexual';
export const nombreOrientacion = (sexo: Sexo, a: Orientacion): NombreOrientacion => (a === 'ambos' ? 'Bisexual' : (a === 'hombres') !== (sexo === 'hombre') ? 'Heterosexual' : sexo === 'hombre' ? 'Gay' : 'Lesbiana');
const suya = (mundo: Mundo, p: Persona) => nombreOrientacion(p.sexo, caracterDe(mundo, p.id).atraccion);
export const detalleOrientacion = (n: NombreOrientacion): string => DETALLE_ORIENTACION[n];
const hash = (t: string) => { let n = 2166136261; for (const c of t) n = Math.imul(n ^ c.charCodeAt(0), 16777619); n ^= n >>> 15; return ((Math.imul(n, 2246822507) ^ (n >>> 13)) >>> 0) / 4294967296; };
const suerte = (mundo: Mundo, id: string, que: string) => hash(`${mundo.semilla}:${que}:${id}`);
const deCasa = (mundo: Mundo, id: string) => { const yo = protagonista(mundo), p = persona(mundo, id); return p.progenitores.includes(yo.id) || yo.progenitores.includes(id) || p.progenitores.some((x) => yo.progenitores.includes(x)); };

/** Ya lo sabes: porque te lo contó, porque salta a la vista o porque nunca lo ha escondido. */
function loSabes(mundo: Mundo, p: Persona): boolean {
  if (p.id === mundo.protagonistaId || mundo.datos.armario?.de[p.id] || esMiPareja(mundo, p.id)) return true;
  const { pareja } = familiaDe(mundo, p.id);
  if (pareja && pareja.sexo === p.sexo) return true;
  if (suya(mundo, p) === 'Heterosexual') return !!pareja || edadDe(mundo, p) >= 30 || suerte(mundo, p.id, 'callado') >= 0.12;
  return !deCasa(mundo, p.id) && suerte(mundo, p.id, 'abierto') < 0.5;
}
/** Lo que pone en su ficha. `null` en los niños. A quien aún no te lo ha contado no se le delata. */
export function orientacionDe(mundo: Mundo, id: string): string | null {
  const p = persona(mundo, id), edad = p.fallecimiento?.edad ?? edadDe(mundo, p);
  if (edad < EDAD_ORIENTACION) return null;
  if (loSabes(mundo, p)) return suya(mundo, p);
  const { pareja } = familiaDe(mundo, id);
  return pareja && pareja.sexo !== p.sexo ? 'Heterosexual' : 'No habla de quién le gusta';
}

// ---------- El día que te lo cuentan ----------

const quienEs = (mundo: Mundo, p: Persona): QuienLoCuenta | null => { const yo = protagonista(mundo); return p.progenitores.includes(yo.id) ? 'hijo' : yo.progenitores.includes(p.id) ? 'padre' : p.progenitores.some((x) => yo.progenitores.includes(x)) ? 'hermano' : !esFamilia(mundo, p.id) && !esMiPareja(mundo, p.id) ? 'amigo' : null; };
/** Lo probable que es que te lo cuente este año. */
export function probabilidadContar(mundo: Mundo, id: string): number {
  const p = persona(mundo, id), v = vinculoCon(mundo, id), quien = quienEs(mundo, p), edad = edadDe(mundo, p), mia = edadDe(mundo, protagonista(mundo));
  if (!v || !quien || p.fallecimiento || mundo.datos.armario?.de[id] || suya(mundo, p) === 'Heterosexual' || edad < EDAD_ORIENTACION || v.enemistad || bloqueado(mundo, id)) return 0;
  const confia = v.cercania >= 65 ? 1.3 : v.cercania >= 40 ? 1 : 0.45, { pareja } = familiaDe(mundo, id), seVe = pareja && pareja.sexo === p.sexo;
  // Quien ha visto cómo trataste a otro se lo piensa más.
  const visto = Object.entries(mundo.datos.armario?.de ?? {}).some(([x, d]) => d.como === 'mal' && x !== id && mundo.personas[x]) ? 0.4 : 1;
  if (quien === 'amigo') return loSabes(mundo, p) || v.cercania < AMIGO || mia < 12 ? 0 : 0.2 * visto;
  if (quien === 'padre') return mia < 8 ? 0 : 0.08 * confia * visto;
  if (quien === 'hermano' && mia < 8) return 0;
  return limitar((seVe ? 0.65 : edad < 15 ? 0.12 : edad < 26 ? 0.24 : 0.14) * confia * visto, 0, 0.8);
}
const hostil = (mundo: Mundo) => !leyesDe(mundo).bodaIgualitaria;
const plantear = (ctx: Contexto, sucesoId: string, p: Persona, texto: string, opciones: DecisionPendiente['opciones']) => ctx.emitir('decision.plantear', { origen: 'armario', sucesoId, personaId: p.id, texto, opciones, espera: true });
/** «es gay», «le gustan los hombres y las mujeres». */
const loQueEs = (mundo: Mundo, p: Persona) => { const n = suya(mundo, p); return n === 'Bisexual' ? 'es bisexual' : `es ${n.toLowerCase()}`; };
const tuTambien = (mundo: Mundo) => edadDe(mundo, protagonista(mundo)) >= 16 && nombreOrientacion(protagonista(mundo).sexo, teGustan(mundo)) !== 'Heterosexual';
const elOtroPadre = (mundo: Mundo, h: Persona) => { const id = h.progenitores.find((x) => x !== mundo.protagonistaId), p = id ? mundo.personas[id] : undefined; return p && !p.fallecimiento ? p : null; };

export function contarlo(ctx: Contexto, id: string) {
  const { mundo, azar } = ctx, p = persona(mundo, id), quien = quienEs(mundo, p)!, edad = edadDe(mundo, p), mia = edadDe(mundo, protagonista(mundo)), aqui = hostil(mundo), { pareja } = familiaDe(mundo, id);
  const texto = segunGenero(azar.elegir(HISTORIAS[quien === 'padre' && !pareja ? 'padreSolo' : quien]), p.sexo).replaceAll('{n}', p.nombre).replaceAll('{es}', loQueEs(mundo, p)).replaceAll('{tu}', mundo.personas[id]!.sexo === 'hombre' ? 'padre' : 'madre').replaceAll('{otro}', pareja?.nombre ?? '')
    + (aqui && mia >= 12 ? ' Aquí, además, no es algo que se pueda decir en cualquier sitio.' : '');
  const yo = tuTambien(mundo) && (quien !== 'hijo' || edad >= 14) ? [{ id: 'yotambien', texto: 'Contarle tu propia historia', detalle: 'Sabes lo que se siente' }] : [];
  const cuidado = aqui ? [{ id: 'cuidado', texto: 'Apoyar y pensar juntos con quién hablarlo', detalle: 'Donde vivís puede traerle problemas' }] : [];
  if (quien === 'hijo') {
    const enCasa = adultoEnCasa(mundo, id), menor = edad < 18;
    return plantear(ctx, `hijo:${id}`, p, texto, [
      { id: 'apoyar', texto: 'Abrazarle y decirle que le quieres igual' }, { id: 'preguntar', texto: 'Preguntarle cómo está y qué necesita' }, ...yo, ...cuidado,
      { id: 'tiempo', texto: 'Pedirle tiempo para asimilarlo' }, { id: 'cambiar', texto: 'Rechazarlo e intentar que cambie', detalle: 'Eso no se puede cambiar, y le hará daño' },
      menor || enCasa ? { id: 'echar', texto: 'Echarle de casa', detalle: menor ? 'Es menor de edad' : 'Puede que no vuelva' } : { id: 'echar', texto: 'Decirle que no vuelva por casa', detalle: 'Puede que te haga caso' },
    ]);
  }
  if (quien === 'padre') return plantear(ctx, `padre:${id}`, p, texto, [
    { id: 'apoyar', texto: mia < 13 ? 'Darle un abrazo' : 'Decirle que te alegras de que por fin lo diga' }, { id: 'preguntar', texto: pareja ? `Preguntarle qué va a pasar con ${pareja.nombre}` : 'Preguntarle desde cuándo lo sabe' }, ...yo,
    ...(mia >= 13 ? [{ id: 'callar', texto: 'Pedirle que no lo cuente fuera de casa' }] : []), { id: 'enfado', texto: mia < 13 ? 'Encerrarte en tu cuarto' : 'Enfadarte por no haberlo dicho antes' }, ...(mia >= 18 ? [{ id: 'distancia', texto: 'Dejar de hablarle' }] : []),
  ]);
  if (quien === 'hermano') {
    const padres = p.progenitores.some((x) => mundo.personas[x] && !persona(mundo, x).fallecimiento) && edad < 35;
    return plantear(ctx, `hermano:${id}`, p, texto, [
      { id: 'apoyar', texto: 'Decirle que para ti nada cambia' }, ...(padres ? [{ id: 'acompanar', texto: 'Acompañarle a contarlo en casa', detalle: 'Puede salir bien o mal' }] : []), { id: 'secreto', texto: 'Prometerle que no se lo dirás a nadie' }, ...yo,
      { id: 'burla', texto: 'Reírte' }, ...(padres ? [{ id: 'chivar', texto: 'Contarlo tú en casa', detalle: 'Sin que lo sepa' }] : []),
    ]);
  }
  plantear(ctx, `amigo:${id}`, p, texto, [
    { id: 'apoyar', texto: 'Decirle que nada cambia entre vosotros' }, { id: 'broma', texto: 'Quitarle hierro con una broma', detalle: 'Depende de cómo le pille' }, ...yo, ...cuidado,
    { id: 'chivar', texto: 'Contárselo a los demás', detalle: 'Te lo ha dicho en confianza' }, { id: 'distancia', texto: 'Alejarte poco a poco' },
  ]);
}

function responder(ctx: Contexto, que: string, id: string, opcion: string) {
  const { mundo, azar } = ctx, p = mundo.personas[id], v = p && vinculoCon(mundo, id), d = datos(mundo), yo = protagonista(mundo);
  if (!p || !v || p.fallecimiento) return;
  const edad = edadDe(mundo, p), g = (t: string) => segunGenero(t, p.sexo);
  /** Lo que cambia entre vosotros y cómo se cuenta. */
  const queda = (como: 'bien' | 'tiempo' | 'mal', cercania: number, trato: Partial<Trato>, suyo: number, tuyo: number, texto: string, otros: string[] = []) => {
    d.de[id] = { ...d.de[id], anio: d.de[id]?.anio ?? mundo.anio, como, ...(como !== 'bien' && { otra: mundo.anio }) };
    ctx.emitir('vinculo.cambia', { personaId: id, cercania, suceso: true });
    tocar(v.trato, trato);
    ctx.emitir('persona.efecto', { personaId: id, felicidad: suyo });
    ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: tuyo });
    ctx.emitir('diario.anotar', { texto: g(texto), importante: true, tipo: que === 'amigo' ? 'amistad' : 'familia', personas: [id, ...otros] });
  };
  if (!d.de[id]) apuntarHito(mundo, id, `Te contó que ${loQueEs(mundo, p)}`);

  if (que === 'luego') {
    if (opcion === 'apoyar') return queda('bien', 13, { confianza: 15, roce: -20 }, 9, 5, 'Le has dicho a {persona} que ya no necesitas más tiempo. Que perdone por la espera. «Has tardado menos que yo», ha contestado.');
    if (opcion === 'hablar') return queda('bien', 7, { confianza: 10, roce: -10 }, 5, 2, '{persona} y tú habéis hablado toda la tarde. Has preguntado cosas torpes y las ha contestado todas.');
    return queda('mal', -12, { confianza: -14, roce: 18 }, -8, -3, 'Le has dicho a {persona} que sigues sin verlo bien. Ha asentido despacio y ha cambiado de tema para siempre.');
  }
  if (que === 'volver') {
    d.de[id] = { ...d.de[id]!, veces: (d.de[id]?.veces ?? 0) + 1 };
    if (opcion === 'perdon') { delete v.distante; return queda('bien', 20, { confianza: 16, roce: -45 }, 12, 9, 'Le has pedido perdón a {persona}, sin peros. Ha tardado en contestar. Luego ha dicho: «Llevaba años esperando esa frase».'); }
    if (opcion === 'ir') { delete v.distante; return queda('mal', 8, { roce: -12 }, 3, 1, 'Has visto a {persona}. Habéis hablado del tiempo, del trabajo y de la comida. De lo otro, no.'); }
    return queda('mal', -6, { roce: 6 }, -4, -3, 'No le has contestado a {persona}. Ha dejado de intentarlo por un tiempo.');
  }
  if (opcion === 'yotambien') return queda('bien', 18, { confianza: 26, intimidad: 20 }, 13, 9, que === 'padre' ? 'Le has contado a {persona} que a ti te pasó lo mismo. Os habéis quedado mirándoos y os ha dado la risa.' : 'Le has contado a {persona} tu propia historia, con las partes malas. Nunca os habíais entendido tan bien.');
  if (opcion === 'cuidado') return queda('bien', 13, { confianza: 22 }, 8, 2, 'Le has dicho a {persona} que cuenta contigo, y habéis hablado de con quién se puede ser sincer[o|a] y con quién no. No es justo, pero ya no va [solo|sola].');

  if (que === 'hijo') {
    const otro = elOtroPadre(mundo, p), juntos = !!otro && miPareja(mundo)?.id === otro.id;
    if (opcion === 'apoyar') return queda('bien', 16, { confianza: 22, roce: -15 }, 12, 7, azar.elegir(['Has abrazado a {persona} antes de que acabara la frase. Ha llorado un poco, y luego ha preguntado qué había de cenar.', 'Le has dicho a {persona} que le quieres igual que ayer. Ha soltado el aire como si llevara meses sin respirar.', 'Le has dicho a {persona} que gracias por contártelo. Llevaba tres semanas ensayando y le ha sobrado casi todo el discurso.']));
    if (opcion === 'preguntar') return queda('bien', 13, { confianza: 28, intimidad: 15 }, 10, 5, 'Le has preguntado a {persona} cómo está y qué necesita. Habéis hablado hasta las tantas. Hay cosas que llevaba años guardando.');
    if (opcion === 'tiempo') return queda('tiempo', -6, { confianza: -6 }, -5, -2, 'Le has pedido tiempo a {persona}. Ha dicho que lo entiende. Desde entonces te mira antes de hablar.');
    if (opcion === 'cambiar') {
      queda('mal', -30, { confianza: -40, roce: 40 }, -22, -7, 'Le has dicho a {persona} que eso no puede ser y has intentado que cambie. No ha cambiado, porque eso no se cambia. Lo que sí ha cambiado es que ya no te cuenta nada.');
      ctx.emitir('reputacion.cambia', { puntos: -2 });
      if (juntos && azar.ocurre(0.7)) { ctx.emitir('vinculo.cambia', { personaId: otro!.id, cercania: -14 }); ctx.emitir('diario.anotar', { texto: `{persona} se ha puesto del lado de ${p.nombre}. En casa se cena en dos turnos.`, tipo: 'familia', personas: [otro!.id, id] }); }
      return;
    }
    if (opcion !== 'echar') return;
    if (edad >= 18) {
      const estaba = adultoEnCasa(mundo, id);
      if (estaba && mundo.datos.hijos) { mundo.datos.hijos.fuera[id] = mundo.anio; delete mundo.datos.hijos.espera[id]; apuntarHito(mundo, id, 'Se fue de casa'); }
      queda('mal', -42, { confianza: -50, roce: 55 }, -20, -10, estaba ? 'Has echado de casa a {persona}. Se ha llevado una mochila y el cargador. Alguien le ha dejado un sofá.' : 'Le has dicho a {persona} que no vuelva por casa. Ha dejado las llaves en la mesa, con cuidado, sin hacer ruido.');
      v.distante = true;
    } else if (juntos) {
      queda('mal', -36, { confianza: -45, roce: 50 }, -24, -10, `Has intentado echar de casa a {persona}, con ${edad} años. ${otro!.nombre} se ha puesto delante de la puerta: «Antes te vas tú». Se queda, pero ya no te habla.`, [otro!.id]);
      ctx.emitir('vinculo.cambia', { personaId: otro!.id, cercania: -26 });
    } else if (otro) {
      mundo.datos.descendencia.custodia[id] = 'otro';
      queda('mal', -40, { confianza: -50, roce: 55 }, -20, -11, `Has echado de casa a {persona}, con ${edad} años. Ha llamado a ${otro.nombre}, que ha venido a buscarle en veinte minutos. A partir de ahora vivirá allí.`, [otro.id]);
    } else queda('mal', -38, { confianza: -48, roce: 52 }, -26, -11, `Has echado de casa a {persona}, con ${edad} años. Ha pasado unas semanas en casa de una amiga, hasta que los servicios sociales te han obligado a ir a buscarle. No habéis hablado en todo el camino.`);
    return ctx.emitir('reputacion.cambia', { puntos: edad < 18 ? -8 : -4 });
  }

  if (que === 'padre') {
    if (opcion === 'apoyar') queda('bien', 14, { confianza: 18, intimidad: 14 }, 12, 4, 'Has abrazado a {persona}. Dice que tenía más miedo de decírtelo a ti que a nadie.');
    else if (opcion === 'preguntar') queda('bien', 8, { confianza: 16, intimidad: 12 }, 6, 0, '{persona} te ha contestado a todo, hasta a lo que no sabía contestar. Sales con menos preguntas de las que traías.');
    else if (opcion === 'callar') queda('tiempo', -11, { confianza: -10, roce: 14 }, -9, -3, 'Le has pedido a {persona} que no lo cuente fuera de casa. Ha dicho que para eso ya ha tenido toda la vida.');
    else if (opcion === 'enfado') queda('tiempo', -10, { roce: 18 }, -8, -6, 'Te has enfadado con {persona}. No por lo que es, dices, sino por no haberlo dicho. Lleva dos días dejándote notas en la nevera.');
    else { queda('mal', -32, { confianza: -35, roce: 40 }, -18, -6, 'Has dejado de hablarle a {persona}. Sigue mandándote un mensaje cada domingo.'); v.distante = true; }
    const pareja = parejaActual(mundo, id), con = pareja && mundo.personas[pareja.a === id ? pareja.b : pareja.a];
    if (!pareja || !con || con.sexo === p.sexo) return;
    if (azar.ocurre(caracterDe(mundo, id).atraccion === 'ambos' ? 0.25 : 0.75)) terminarPareja(ctx, pareja, 'ruptura');
    else ctx.emitir('diario.anotar', { texto: `${con.nombre} ya lo sabía. {persona} y ${con.nombre} han decidido seguir juntos, a su manera.`, tipo: 'familia', personas: [id, con.id] });
    return;
  }

  if (que === 'hermano') {
    if (opcion === 'apoyar') return queda('bien', 14, { confianza: 18 }, 10, 5, 'Le has dicho a {persona} que para ti nada cambia, y que siga sin tocar tus cosas.');
    if (opcion === 'secreto') return queda('bien', 11, { confianza: 26, intimidad: 12 }, 7, 2, 'Le has prometido a {persona} que de tu boca no sale. Os habéis dado la mano, muy en serio, como de pequeños.');
    if (opcion === 'acompanar') {
      const padre = p.progenitores.filter((x) => mundo.personas[x] && !persona(mundo, x).fallecimiento), bien = azar.ocurre(limitar(hostil(mundo) ? 0.4 : 0.78, 0, 1));
      queda('bien', 19, { confianza: 26, intimidad: 14 }, bien ? 14 : 1, bien ? 7 : 1, bien ? 'Te has sentado al lado de {persona} mientras lo contaba en casa. Ha habido un silencio, un abrazo y luego postre.' : 'Has acompañado a {persona} a contarlo en casa. No ha ido bien. Os habéis ido a dar una vuelta, y no le has soltado la mano.', padre);
      return;
    }
    if (opcion === 'burla') return queda('tiempo', -16, { confianza: -20, roce: 18 }, -12, -2, 'Te has reído de {persona}. Ha intentado reírse también, y no le ha salido.');
    return queda('mal', -30, { confianza: -45, roce: 40 }, -18, -4, 'Has contado en casa lo de {persona} sin decírselo. Se ha enterado en mitad de la cena.');
  }

  if (opcion === 'apoyar') return queda('bien', 12, { confianza: 18, intimidad: 10 }, 9, 4, azar.elegir(['Le has dicho a {persona} que nada cambia. «Menos mal, porque te toca pagar a ti», ha contestado.', 'Le has dado las gracias a {persona} por contártelo. Os habéis quedado un rato más, sin prisa.']));
  if (opcion === 'broma') return azar.ocurre(limitar(0.4 + caracterDe(mundo, yo.id).atributos.carisma / 200 + v.cercania / 400, 0.2, 0.9)) ? queda('bien', 11, { intimidad: 14 }, 9, 6, 'Le has dicho a {persona} que ya era hora, que lo sabía hasta el del bar. Ha llorado de la risa.') : queda('tiempo', -7, { roce: 10 }, -6, -3, 'Has hecho una broma y a {persona} no le ha hecho gracia. Se había pasado la noche sin dormir para decírtelo.');
  if (opcion === 'chivar') { queda('mal', -34, { confianza: -50, roce: 42 }, -18, -4, 'Has contado lo de {persona} por ahí. En dos días lo sabía todo el mundo, y también quién lo había dicho.'); return ctx.emitir('reputacion.cambia', { puntos: -4 }); }
  queda('mal', -26, { confianza: -25, roce: 20 }, -13, -3, 'Has empezado a contestar tarde a {persona}, y luego a no contestar. Sabe perfectamente por qué.');
}

export const armario: Sistema = {
  id: 'armario',
  iniciar: ({ mundo }) => void (mundo.datos.armario = { de: {} }),
  olvida: ({ mundo }, id) => void delete mundo.datos.armario?.de[id],
  // Si ya lo había contado en casa, no tiene que volver a hacerlo.
  continua({ mundo }) { const ya = mundo.datos.armario?.de[mundo.protagonistaId]; if (ya) mundo.datos.identidad.contado ??= ya.anio; mundo.datos.armario = { de: {} }; },

  anual(real) {
    const { mundo } = real, yo = protagonista(mundo);
    if (yo.fallecimiento || mundo.datos.justicia.condena) return;
    const d = datos(mundo);
    // Hay quien tarda media vida en decírselo a sí mismo.
    for (const id of yo.progenitores) {
      const p = mundo.personas[id], edad = p ? edadDe(mundo, p) : 0;
      if (!p || p.fallecimiento || edad < 36 || edad > 66 || d.de[id] || suya(mundo, p) !== 'Heterosexual' || suerte(mundo, id, 'tarde') >= 0.05) continue;
      if (aparte(real, `tarde:${id}`).azar.ocurre(0.12)) caracterDe(mundo, id).atraccion = suerte(mundo, id, 'cual') < 0.4 ? 'ambos' : p.sexo === 'hombre' ? 'hombres' : 'mujeres';
    }
    for (const [id, x] of Object.entries(d.de)) {
      const p = mundo.personas[id], v = p && vinculoCon(mundo, id), ultima = x.otra ?? x.anio;
      if (!p || !v || p.fallecimiento || x.como === 'bien') continue;
      const ctx = aparte(real, `arreglo:${id}`), n = p.nombre;
      if (x.como === 'tiempo') { if (mundo.anio > ultima) return plantear(ctx, `luego:${id}`, p, segunGenero(`Ha pasado un tiempo desde que ${n} te contó que ${loQueEs(mundo, p)}. Hoy te ha preguntado, sin mirarte del todo: «¿Y ahora? ¿Cómo lo llevas?».`, p.sexo), [{ id: 'apoyar', texto: 'Decirle que ya está, y pedir perdón por tardar' }, { id: 'hablar', texto: 'Hacerle todas tus preguntas' }, { id: 'no', texto: 'Decirle que sigues sin verlo bien' }]); continue; }
      if ((x.veces ?? 0) < 3 && mundo.anio - ultima >= 2 + (x.veces ?? 0) * 4 && ctx.azar.ocurre(0.3)) return plantear(ctx, `volver:${id}`, p, segunGenero(ctx.azar.elegir([`${n} te ha escrito. Dice que va a hacer una cena en su casa y que le gustaría que fueras. Es la primera vez en mucho tiempo.`, `Has encontrado a ${n} en la calle, de la mano de alguien. Te ha saludado con la cabeza y se ha quedado [quieto|quieta], esperando.`, `${n} te ha llamado y no ha dicho nada durante unos segundos. Luego: «Solo quería saber si estabas bien».`]), p.sexo), [{ id: 'perdon', texto: 'Pedirle perdón por cómo te portaste' }, { id: 'ir', texto: 'Verle, sin sacar el tema' }, { id: 'no', texto: 'No contestar' }]);
    }
    const hijos = new Set(hijosDe(mundo, yo.id).map((h) => h.id)), gente = Object.keys(mundo.datos.vinculos.con).filter((id) => mundo.personas[id]).sort((a, b) => Number(hijos.has(b)) - Number(hijos.has(a)));
    for (const id of gente) {
      const n = probabilidadContar(mundo, id);
      if (!n) continue;
      const ctx = aparte(real, `armario:${id}`);
      // Como mucho, una conversación así al año.
      if (ctx.azar.ocurre(n)) return contarlo(ctx, id);
    }
  },

  escucha: {
    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) {
      if (origen !== 'armario') return;
      const [que = '', id = ''] = sucesoId.split(':');
      responder(ctx, que, id, opcionId);
    },
  },
};
/** Cómo os quedasteis, para su ficha. */
export function trasContarlo(mundo: Mundo, id: string): string | null {
  const x = mundo.datos.armario?.de[id];
  return !x || persona(mundo, id).fallecimiento ? null : x.como === 'mal' ? `Te contó en ${x.anio} que ${loQueEs(mundo, persona(mundo, id))}, y no te portaste bien` : x.como === 'tiempo' ? 'Está esperando a que le digas cómo llevas lo que te contó' : null;
}
