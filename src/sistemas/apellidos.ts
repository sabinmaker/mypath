/** Cómo se llaman los tuyos: el nombre de un hijo al nacer, los apellidos al casarse y lo que cada uno decide después. */
import { apellidoSegunSexo, culturaPorId, DOS_APELLIDOS, nombresDe } from '../datos/lugares/culturas';
import { Azar } from '../motor/azar';
import { edadDe, nombreCompleto, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Persona, Sistema, Sexo } from '../motor/tipos';
import { aparte, azarDe } from './aparte';
import { apellidosComunes, culturaDe, culturaPrincipal, sortearNombre } from './nombres';
import { limpiarNombre } from './identidad';
import { limitar } from './salud';
import { gemeloDe, hijosDe } from './parentesco';
import { esMiPareja, vinculoCon } from './vinculos';

/** Qué hacéis con los apellidos al casaros. */
export type ApellidosBoda = 'cada' | 'tomas' | 'toma' | 'dos';

declare module '../motor/tipos' {
  interface DatosSistemas {
    apellidos?: {
      /** Los recién nacidos que todavía no tienen nombre elegido. */
      porNombrar: string[];
      /** Lo que cambió al casaros, para poder volver atrás. */
      boda: { con: string; tuyo: string | null; suyo: string | null } | null;
      /** Hijos que ya se han pensado si cambiárselo. */
      pensado: string[];
    };
  }
  interface Eventos {
    'hijo.nombrar': { id: string; nombre: string; apellidos: string };
    'apellidos.boda': { con: string; que: ApellidosBoda };
  }
}

const datos = (mundo: Mundo) => (mundo.datos.apellidos ??= { porNombrar: [], boda: null, pensado: [] });
const vivo = (mundo: Mundo, id: string | undefined) => !!id && !!mundo.personas[id] && !persona(mundo, id).fallecimiento;

// ---------- El de un hijo ----------

export const porNombrar = (mundo: Mundo, id: string) => !!mundo.datos.apellidos?.porNombrar.includes(id);
/** Lo criará otra persona, que ya le ha puesto nombre. */
export const sinNombrar = (mundo: Mundo, id: string) => { const d = mundo.datos.apellidos; if (d) d.porNombrar = d.porNombrar.filter((x) => x !== id); };
/** Un apellido suelto, en la forma con la que se hereda. */
const suelto = (p: Persona): string => {
  const uno = p.apellidos.split(' ')[0]!, cultura = culturaDe(p);
  return culturaPorId(cultura).apellidos.find((x) => x === uno || apellidoSegunSexo(x, cultura, 'mujer') === uno) ?? uno;
};
const conSexo = (p: Persona, sexo: Sexo) => apellidoSegunSexo(suelto(p), culturaDe(p), sexo);

export interface OpcionApellidos { valor: string; de: 'tu' | 'otro' | 'dos'; habitual: boolean }
/** Los que puede llevar un hijo tuyo. Va marcado lo que es costumbre en el país donde vives: uno o dos. */
export function apellidosPosibles(mundo: Mundo, id: string): OpcionApellidos[] {
  const h = persona(mundo, id), yo = protagonista(mundo), suyo = h.progenitores.find((x) => x !== yo.id), otro = suyo ? mundo.personas[suyo] : undefined;
  if (!otro) return [{ valor: h.apellidos, de: 'tu', habitual: true }];
  // Si al casaros os quedasteis con los mismos, el primero es el tuyo y el segundo el suyo.
  const comunes = apellidosComunes(yo, otro, h.sexo), boda = mundo.datos.apellidos?.boda, tomado = comunes?.length === 1 || (boda?.con === otro.id && (!boda.tuyo || !boda.suyo));
  if (comunes && tomado) return [{ valor: comunes.join(' '), de: 'dos', habitual: true }];
  const [a, b] = comunes?.length === 2 ? comunes as [string, string] : [conSexo(yo, h.sexo), conSexo(otro, h.sexo)];
  // Primero el del padre; si no hay uno solo, el tuyo.
  const dos = DOS_APELLIDOS.has(culturaPrincipal(yo.paisId, yo.ciudadId)), [uno, segundo] = yo.sexo === 'mujer' && otro.sexo === 'hombre' ? [b, a] : [a, b], habitual = dos ? `${uno} ${segundo}` : uno;
  const lista: [string, OpcionApellidos['de']][] = [[`${a} ${b}`, 'dos'], [`${b} ${a}`, 'dos'], [a, 'tu'], [b, 'otro']];
  if (!dos) lista.reverse();
  const vistos = new Set<string>(), sale = lista.filter(([v]) => !vistos.has(v) && vistos.add(v)).map(([valor, de]) => ({ valor, de, habitual: valor === habitual }));
  return sale.sort((x, y) => Number(y.habitual) - Number(x.habitual));
}
/** Otro nombre de los que se ponen en su familia, distinto de los que ya se han visto. */
export function otroNombre(mundo: Mundo, id: string, vez: number, menos: string[] = []): string {
  const h = persona(mundo, id), azar = new Azar({ azar: (mundo.semilla ^ (Number(id.slice(1)) * 7919 + vez * 104729)) | 0 });
  const hermanos = new Set([...hijosDe(mundo, mundo.protagonistaId).map((x) => x.nombre), ...menos]), todos = nombresDe(culturaDe(h), h.sexo, h.nacimiento.anio), libres = todos.filter((n) => !hermanos.has(n));
  return sortearNombre(azar, libres.length ? libres : todos);
}
/** Le cambia el nombre también donde ya se había escrito al nacer. */
function llamar(mundo: Mundo, h: Persona, nombre: string, apellidos: string) {
  const antes = h.nombre, junto = `${h.nombre} ${h.apellidos}`;
  if (nombre !== antes) for (const e of mundo.datos.diario.slice(-12)) if (e.anio === mundo.anio && e.personas?.includes(h.id)) e.texto = e.texto.replaceAll(junto, `${nombre} ${apellidos}`).replaceAll(antes, nombre);
  h.nombre = nombre;
  h.apellidos = apellidos;
}
const conQuien = (mundo: Mundo, h: Persona) => h.progenitores.find((x) => x !== mundo.protagonistaId && vivo(mundo, x) && esMiPareja(mundo, x));

function nombrar(ctx: Contexto, { id, nombre, apellidos }: { id: string; nombre: string; apellidos: string }) {
  const { mundo } = ctx, d = datos(mundo), n = limpiarNombre(nombre), h = mundo.personas[id];
  if (!h || !d.porNombrar.includes(id)) throw new Error('Ya tiene nombre');
  if (!n) throw new Error('Escribe un nombre');
  const posibles = apellidosPosibles(mundo, id), elegido = posibles.find((x) => x.valor === apellidos);
  if (!elegido) throw new Error('Elige los apellidos');
  d.porNombrar = d.porNombrar.filter((x) => x !== id);
  const propuesto = h.nombre, otro = conQuien(mundo, h), azar = azarDe(mundo, `nombre:${id}`), mellizo = gemeloDe(mundo, id);
  llamar(mundo, h, n, apellidos);
  // Quien nace en el mismo parto lleva los mismos.
  if (mellizo && d.porNombrar.includes(mellizo.id)) mellizo.apellidos = apellidosPosibles(mundo, mellizo.id).find((x) => x.de === elegido.de && x.habitual === elegido.habitual)?.valor ?? mellizo.apellidos;
  if (!otro) return;
  const quien = persona(mundo, otro).nombre, fuera = elegido.de === 'tu' && !elegido.habitual;
  if (fuera && azar.ocurre(0.6)) {
    return ctx.emitir('decision.plantear', {
      origen: 'apellidos', sucesoId: `apellido:${id}`, personaId: otro, espera: true, texto: `${quien} no entiende por qué ${n} no va a llevar su apellido. Te lo dice bajito, para no despertar a nadie.`,
      opciones: [{ id: 'insistir', texto: `Que se quede en ${apellidos}`, detalle: 'Le dolerá' }, { id: 'ceder', texto: `Ponerle ${posibles.find((x) => x.habitual)!.valor}` }, ...(posibles.some((x) => x.de === 'dos') ? [{ id: 'dos', texto: `Los dos: ${posibles.find((x) => x.de === 'dos')!.valor}` }] : [])],
    });
  }
  if (n === propuesto || !azar.ocurre(0.3)) return;
  const prefiere = propuesto !== n ? propuesto : otroNombre(mundo, id, 3, [n]);
  ctx.emitir('decision.plantear', {
    origen: 'apellidos', sucesoId: `nombre:${id}:${prefiere}`, personaId: otro, espera: true, texto: `A ${quien} no le convence ${n}. Llevaba meses pensando en ${prefiere}.`,
    opciones: [{ id: 'insistir', texto: `Insistir en ${n}`, detalle: 'No le hará gracia' }, { id: 'ceder', texto: `Ponerle ${prefiere}` }, { id: 'dos', texto: `Los dos: ${n} ${prefiere}` }],
  });
}

// ---------- Los vuestros, al casaros ----------

/** Donde lo corriente es que ella tome el de él. En el resto, cada uno conserva el suyo. */
const LO_TOMA = new Set(['inglesa', 'irlandesa', 'afroamericana', 'alemana', 'francesa', 'nordica', 'finesa', 'polaca', 'checa', 'hungara', 'balcanica', 'bulgara', 'rusa', 'ucraniana', 'baltica', 'turca', 'hebrea', 'india', 'japonesa', 'tailandesa', 'filipina', 'nigeriana', 'haitiana', 'suajili', 'surafricana', 'congolesa', 'pacifica', 'antillana', 'africanaInglesa', 'bantuAustral', 'armenia', 'georgiana', 'azeri', 'polinesia', 'micronesia']);
export function habitualBoda(mundo: Mundo, con: string): ApellidosBoda {
  const yo = protagonista(mundo), otro = persona(mundo, con);
  if (yo.sexo === otro.sexo || !LO_TOMA.has(culturaPrincipal(yo.paisId, yo.ciudadId))) return 'cada';
  return yo.sexo === 'mujer' ? 'tomas' : 'toma';
}
const casado = (de: Persona, sexo: Sexo) => (DOS_APELLIDOS.has(culturaDe(de)) ? de.apellidos : conSexo(de, sexo));
export function apellidosBoda(mundo: Mundo, con: string, que: ApellidosBoda): { tu: string; otro: string } {
  const yo = protagonista(mundo), p = persona(mundo, con), a = suelto(yo), b = suelto(p);
  if (que === 'tomas') return { tu: casado(p, yo.sexo), otro: p.apellidos };
  if (que === 'toma') return { tu: yo.apellidos, otro: casado(yo, p.sexo) };
  if (que === 'dos') return { tu: `${conSexo(yo, yo.sexo)} ${apellidoSegunSexo(b, culturaDe(p), yo.sexo)}`, otro: `${apellidoSegunSexo(a, culturaDe(yo), p.sexo)} ${conSexo(p, p.sexo)}` };
  return { tu: yo.apellidos, otro: p.apellidos };
}
/** Lo que preferiría tu pareja. No cambia de un día para otro. */
export function prefiereBoda(mundo: Mundo, con: string): ApellidosBoda {
  const azar = new Azar({ azar: (mundo.semilla ^ (Number(con.slice(1)) * 15485863)) | 0 }), x = azar.decimal(), habitual = habitualBoda(mundo, con);
  return x < 0.62 ? habitual : x < 0.82 ? 'cada' : 'dos';
}
/** Si le parece bien lo que propones. Cada uno puede quedarse con el suyo: nadie le obliga a cambiárselo. */
export function opinaBoda(mundo: Mundo, con: string, que: ApellidosBoda): 'gusta' | 'vale' | 'no' {
  const suyo = prefiereBoda(mundo, con);
  if (que === suyo) return 'gusta';
  return que === 'cada' || que === 'tomas' ? 'vale' : que === 'dos' && suyo !== 'cada' ? 'vale' : (vinculoCon(mundo, con)?.cercania ?? 0) >= 88 ? 'vale' : 'no';
}

/** En qué se queda quien se divorcia o decide cambiárselo. */
function guardarNombre(mundo: Mundo, antes: string) { mundo.datos.identidad.nombres.push({ hasta: mundo.anio, nombre: antes }); }

export const apellidos: Sistema = {
  id: 'apellidos',
  propio: true,
  iniciar: ({ mundo }) => { delete mundo.datos.apellidos; },
  olvida({ mundo }, id) { const d = mundo.datos.apellidos; if (d) { d.porNombrar = d.porNombrar.filter((x) => x !== id); d.pensado = d.pensado.filter((x) => x !== id); if (d.boda?.con === id) d.boda = null; } },

  anual(real) {
    const { mundo } = real, d = mundo.datos.apellidos, yo = protagonista(mundo);
    if (yo.fallecimiento) return;
    // Quien no elige se queda con el nombre que le habían puesto.
    if (d?.porNombrar.length) d.porNombrar = d.porNombrar.filter((id) => mundo.personas[id]?.nacimiento.anio === mundo.anio);
    for (const h of hijosDe(mundo, yo.id)) {
      const edad = edadDe(mundo, h), v = vinculoCon(mundo, h.id);
      if (edad < 18 || edad > 30 || h.fallecimiento || !v || d?.pensado.includes(h.id)) continue;
      const ctx = aparte(real, `llamarse:${h.id}`), { azar } = ctx, otro = h.progenitores.map((x) => mundo.personas[x]).find((x) => x && x.id !== yo.id);
      if (!azar.ocurre(v.cercania < 30 ? 0.05 : 0.006)) continue;
      const apellido = v.cercania < 30 && otro && suelto(otro) !== suelto(yo) ? conSexo(otro, h.sexo) : null, nombre = apellido ? null : otroNombre(mundo, h.id, edad, [h.nombre]);
      datos(mundo).pensado.push(h.id);
      ctx.emitir('decision.plantear', {
        origen: 'apellidos', sucesoId: `cambia:${h.id}:${apellido ? 'a' : 'n'}:${apellido ?? nombre}`, personaId: h.id, espera: true,
        texto: apellido ? `${h.nombre} ha ido al ayuntamiento a quitarse tu apellido. Quiere llamarse ${h.nombre} ${apellido}.` : `${h.nombre} dice que nunca se ha sentido ${h.nombre}. Ha pedido cambiarse el nombre: quiere que le llaméis ${nombre}.`,
        opciones: [{ id: 'si', texto: apellido ? 'Decirle que lo entiendes' : 'Llamarle así desde hoy' }, { id: 'no', texto: 'Decirle que te duele', detalle: 'La decisión es suya' }],
      });
      break;
    }
  },

  escucha: {
    /** Tus hijos recién nacidos esperan a que les pongas nombre. */
    'familia.nace'({ mundo }, { personaId }) {
      const h = persona(mundo, personaId);
      if (!h.progenitores.includes(mundo.protagonistaId) || h.nacimiento.anio !== mundo.anio) return;
      const hermano = hijosDe(mundo, mundo.protagonistaId).find((x) => x.id !== h.id && x.nacimiento.anio < h.nacimiento.anio && x.progenitores.join() === h.progenitores.join());
      // Los hermanos suelen llevar los mismos apellidos.
      if (hermano) { const antes = apellidosPosibles(mundo, hermano.id).find((x) => x.valor === hermano.apellidos), mismo = antes && apellidosPosibles(mundo, h.id).find((x) => x.de === antes.de && x.habitual === antes.habitual); if (mismo) h.apellidos = mismo.valor; }
      datos(mundo).porNombrar.push(personaId);
    },
    'hijo.nombrar': nombrar,

    'apellidos.boda'(ctx, { con, que }) {
      const { mundo } = ctx, yo = protagonista(mundo), p = persona(mundo, con), opina = opinaBoda(mundo, con, que), final = opina === 'no' && que !== 'cada' ? (que === 'toma' ? 'cada' : 'dos') : que;
      const queda = apellidosBoda(mundo, con, final), d = datos(mundo), nota = (texto: string) => ctx.emitir('diario.anotar', { texto, tipo: 'amor', personas: [con] });
      d.boda = { con, tuyo: queda.tu !== yo.apellidos ? yo.apellidos : null, suyo: queda.otro !== p.apellidos ? p.apellidos : null };
      if (opina === 'no') ctx.emitir('vinculo.cambia', { personaId: con, cercania: -3 });
      else if (opina === 'gusta') ctx.emitir('vinculo.cambia', { personaId: con, cercania: 1 });
      if (d.boda.tuyo) { const antes = nombreCompleto(yo); yo.apellidos = queda.tu; guardarNombre(mundo, antes); }
      if (d.boda.suyo) p.apellidos = queda.otro;
      if (que === 'toma' && final === 'cada') nota('Le has propuesto a {persona} que llevara tu apellido. Te ha dicho que el suyo le gusta mucho.');
      else if (d.boda.tuyo || d.boda.suyo) nota(final === 'dos' ? `Desde la boda lleváis los dos apellidos: eres ${nombreCompleto(yo)}.` : d.boda.tuyo ? `Desde la boda llevas el apellido de {persona}: eres ${nombreCompleto(yo)}.` : `Desde la boda, {persona} lleva tu apellido: es ${nombreCompleto(p)}.`);
      if (!d.boda.tuyo && !d.boda.suyo) d.boda = null;
    },

    'pareja.termina'(ctx, { a, b, motivo }) {
      const { mundo } = ctx, yo = mundo.protagonistaId, d = mundo.datos.apellidos;
      if (!d?.boda || (a !== yo && b !== yo) || (a !== d.boda.con && b !== d.boda.con)) return;
      const { con, tuyo, suyo } = d.boda, p = mundo.personas[con];
      if (motivo !== 'ruptura' || !p) { d.boda = null; return; }
      if (suyo && azarDe(mundo, `recupera:${con}`).ocurre(0.7)) { p.apellidos = suyo; ctx.emitir('diario.anotar', { texto: `{persona} vuelve a llamarse ${nombreCompleto(p)}.`, tipo: 'amor', personas: [con], menor: true }); }
      if (!tuyo) { d.boda = null; return; }
      ctx.emitir('decision.plantear', {
        origen: 'apellidos', sucesoId: `divorcio:${con}`, personaId: con, espera: true, texto: `Con los papeles del divorcio viene una casilla más: puedes recuperar tu apellido de antes, ${tuyo}, o quedarte con el que llevas.`,
        opciones: [{ id: 'volver', texto: `Volver a ser ${protagonista(mundo).nombre} ${tuyo}` }, { id: 'quedar', texto: 'Quedarte con el que llevas' }],
      });
    },

    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) {
      if (origen !== 'apellidos') return;
      const { mundo } = ctx, [que, id = '', x = '', valor = ''] = sucesoId.split(':'), yo = protagonista(mundo), nota = (texto: string, personas: string[]) => ctx.emitir('diario.anotar', { texto, tipo: 'familia', personas });
      if (que === 'divorcio') {
        const d = datos(mundo), antes = nombreCompleto(yo);
        if (opcionId === 'volver' && d.boda?.tuyo) { yo.apellidos = d.boda.tuyo; guardarNombre(mundo, antes); ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: 2 }); }
        d.boda = null;
        return ctx.emitir('diario.anotar', { texto: opcionId === 'volver' ? `Vuelves a llamarte ${nombreCompleto(yo)}.` : `Te quedas con el apellido: sigues siendo ${nombreCompleto(yo)}.`, importante: true });
      }
      const h = mundo.personas[id];
      if (!h) return;
      if (que === 'cambia') {
        const antes = nombreCompleto(h);
        if (x === 'a') h.apellidos = valor; else h.nombre = valor;
        ctx.emitir('vinculo.cambia', { personaId: id, cercania: opcionId === 'si' ? 8 : -9, suceso: true });
        ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: opcionId === 'si' ? -1 : -4 });
        return nota(`${antes} se llama ahora ${nombreCompleto(h)}. ${opcionId === 'si' ? 'Le has dicho que lo entiendes, y te lo ha agradecido.' : 'Le has dicho que te duele. Lo ha hecho igual.'}`, [id]);
      }
      const otro = conQuien(mundo, h), posibles = apellidosPosibles(mundo, id);
      if (!otro) return;
      if (opcionId === 'insistir') { ctx.emitir('vinculo.cambia', { personaId: otro, cercania: limitar(4, 0, 9) * -1 }); return nota(`Se queda en ${nombreCompleto(h)}. {persona} lo ha aceptado, pero lo sacará en alguna cena.`, [otro, id]); }
      if (que === 'nombre') llamar(mundo, h, opcionId === 'ceder' ? x : `${h.nombre} ${x}`, h.apellidos);
      else llamar(mundo, h, h.nombre, (opcionId === 'ceder' ? posibles.find((y) => y.habitual) : posibles.find((y) => y.de === 'dos'))!.valor);
      ctx.emitir('vinculo.cambia', { personaId: otro, cercania: opcionId === 'ceder' ? 5 : 3 });
      nota(`Al final será ${nombreCompleto(h)}. A {persona} le ha gustado cómo suena.`, [otro, id]);
    },
  },
};
