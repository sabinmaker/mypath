import { hayNorma } from './normas';
import { estaPreso } from './ausencia';
import { EMIGRAR, PORQUES, type MotivoIrse } from '../datos/emigracion';
import { parecidos } from '../datos/idiomas';
import { ciudadPorId, PAISES, paisEnAnio, paisPorId } from '../datos/paises';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Persona, Sistema } from '../motor/tipos';
import { marchaDe } from './noticias';
import { tieneRasgo } from './caracter';
import { graveDe } from './enfermedades';
import { avanzarPareja, terminarPareja } from './familias';
import { mundial, oportunidades, paisDe } from './lugar';
import { estudia, reubicar } from './ocupaciones';
import { elOtro, hijosDe, parejaActual, parentesco } from './parentesco';
import { distancia, llegarConFamilia, origenDe, trasladar } from './residencia';
import { dejarCasa } from './riqueza';
import { limitar } from './salud';
import { enMoneda } from './textos';
import { esAutoridad, esMiPareja, etiqueta, vinculoCon } from './vinculos';

interface Idea { id: string; ciudadId: string; motivo: MotivoIrse }

declare module '../motor/tipos' {
  interface Eventos {
    /** Otra persona se ha ido a vivir a otro sitio. */
    'persona.muda': { personaId: string; ciudadId: string };
  }
  interface DatosSistemas {
    /** Quién vive fuera de su país por su cuenta, y lo que alguien te ha consultado. */
    emigracion: {
      /** `casa` es la ciudad de la que salió y a la que volvería. */
      fuera: Record<string, { casa: string; desde: number }>;
      idea: Idea | null;
    };
  }
}

const vive = (p: Persona) => !p.fallecimiento;
export const nombreLugar = (ciudadId: string) => { const c = ciudadPorId(ciudadId); return [...new Set([c.nombre, paisPorId(c.paisId).nombre])].join(', '); };
/** Gente a la que aprecias y que ya vive en esa ciudad. */
export const conocidosEn = (mundo: Mundo, ciudadId: string) =>
  Object.entries(mundo.datos.vinculos.con).filter(([id, v]) => v.cercania >= 45 && !v.distante && vive(persona(mundo, id)) && persona(mundo, id).ciudadId === ciudadId).map(([id]) => id);
/** Los tuyos que viven en un país distinto al tuyo. */
export const repartidos = (mundo: Mundo) =>
  Object.entries(mundo.datos.vinculos.con).filter(([id, v]) => !v.distante && vive(persona(mundo, id)) && persona(mundo, id).paisId !== protagonista(mundo).paisId).sort((a, b) => b[1].cercania - a[1].cercania).map(([id]) => id);

/** Todos los que se irían con esa persona, o `null` si ahora no puede irse. */
function hogarDe(mundo: Mundo, id: string): string[] | null {
  const p = persona(mundo, id), yo = protagonista(mundo), v = vinculoCon(mundo, id);
  if (id === yo.id || !vive(p) || esMiPareja(mundo, id) || graveDe(mundo, id)) return null;
  // Tus profesores y jefes, la gente de clase o del trabajo con la que apenas tratas, y quien lleva un negocio contigo, se quedan mientras lo sean.
  if (esAutoridad(v) || (v?.papel && v.cercania < 45) || mundo.datos.empresas.tuyas.some((e) => e.socios.some((s) => s.id === id))) return null;
  // Quien acaba de separarse puede estar saliendo de la historia; quien espera tu respuesta sobre algo, no se va antes.
  if (mundo.datos.parejas.some((x) => x.hasta === mundo.anio && (x.a === id || x.b === id)) || mundo.datos.sucesos.pendiente?.personaId === id) return null;
  // De niño vives con tus padres, y de mayor puede que también.
  if (yo.progenitores.includes(id) && vive(yo) && (edadDe(mundo, yo) < 18 || mundo.datos.dinero.vivienda === 'familia')) return null;
  if (edadDe(mundo, p) < 18) return p.progenitores.length ? null : [id];
  const pareja = parejaActual(mundo, id), van = [id];
  // Quien acaba de entrar en la familia como novio o novia no se va sin más: saldría de la historia a medio contar.
  if (pareja?.tipo === 'noviazgo' && parentesco(mundo, yo.id, id) === null) return null;
  if (pareja && pareja.tipo !== 'noviazgo') {
    const otro = elOtro(pareja, id);
    if (persona(mundo, otro).ciudadId !== p.ciudadId || graveDe(mundo, otro)) return null;
    van.push(otro);
  }
  const menores = new Set(van.flatMap((x) => hijosDe(mundo, x)).filter((h) => vive(h) && edadDe(mundo, h) < 18 && h.ciudadId === p.ciudadId).map((h) => h.id));
  for (const h of menores) {
    // Nadie se lleva a un menor que también tiene aquí a su otro progenitor.
    if (h === yo.id || persona(mundo, h).progenitores.some((x) => !van.includes(x) && vive(persona(mundo, x)))) return null;
    van.push(h);
  }
  return van;
}

function ganas(mundo: Mundo, id: string, hogar: string[]): number {
  const edad = edadDe(mundo, persona(mundo, id)), { empleo } = mundo.datos.ocupaciones.de[id] ?? {}, x = EMIGRAR;
  return (x.porEdad.find(([hasta]) => edad <= hasta)?.[1] ?? 0)
    * (empleo?.estado === 'paro' ? x.paro : 1) * (hogar.some((h) => edadDe(mundo, persona(mundo, h)) < 18) && edad >= 18 ? x.hijos : 1)
    * (hogar.some((h) => mundo.datos.riqueza[h]?.casa) ? x.casa : 1)
    * (tieneRasgo(mundo, id, 'valiente') || tieneRasgo(mundo, id, 'curioso') || tieneRasgo(mundo, id, 'ambicioso') ? x.aventura : 1) * (tieneRasgo(mundo, id, 'prudente') ? x.prudente : 1)
    // En pareja, cualquiera de los dos puede proponerlo.
    * (hogar.some((h) => h !== id && edadDe(mundo, persona(mundo, h)) >= 18) ? 0.5 : 1);
}

/** Se va donde se gana mejor, se habla algo conocido, no piden mucho o ya hay alguien. */
function elegirPais(ctx: Contexto, p: Persona): string {
  const { mundo, azar } = ctx, suyo = paisDe(mundo, p.id), origen = origenDe(mundo, p.id), zonas = paisPorId(origen).zonas, yo = protagonista(mundo);
  const cerca = vive(yo) && (vinculoCon(mundo, p.id)?.cercania ?? 0) >= 45;
  return azar.elegirPorPeso(PAISES.filter((x) => x.id !== suyo.id).map(({ id }) => {
    const x = paisEnAnio(id, mundo.anio), libre = id === origen || x.zonas.some((z) => zonas.includes(z));
    return {
      id,
      peso: limitar(x.sueldos / suyo.sueldos, 0.15, 3) ** 1.6 * x.ciudades.reduce((n, c) => n + c.poblacion, 0) ** 0.35 * limitar(8 / x.paro, 0.4, 1.6) ** 0.5 * marchaDe(mundo, id)
        * (x.idioma === suyo.idioma ? 4 : parecidos(x.idioma, suyo.idioma) ? 1.6 : 1) * (distancia(suyo.id, id) === 'cerca' ? 1.7 : 1)
        * (libre ? 2.5 : [1, 1, 0.75, 0.5][x.leyes.visado]!) * (cerca && id === yo.paisId ? EMIGRAR.contigo : 1),
    };
  })).id;
}
function elegirCiudad(ctx: Contexto, p: Persona, paisId: string): string {
  const { mundo, azar } = ctx, yo = protagonista(mundo), cerca = (vinculoCon(mundo, p.id)?.cercania ?? 0) >= 45;
  const posibles = paisPorId(paisId).ciudades.filter((c) => c.id !== p.ciudadId).map((c) => ({ id: c.id, peso: c.poblacion ** 0.6 * oportunidades(c) ** 3 * (cerca && c.id === yo.ciudadId ? EMIGRAR.contigo : 1) }));
  return posibles.length ? azar.elegirPorPeso(posibles).id : p.ciudadId;
}

/** Cambia de sitio a varias personas a la vez, con su casa, su trabajo y de dónde vienen. */
function llevar(ctx: Contexto, hogar: string[], ciudadId: string, cruza: boolean) {
  const { mundo } = ctx, pais = paisPorId(ciudadPorId(ciudadId).paisId), { fuera } = mundo.datos.emigracion;
  for (const x of hogar) {
    dejarCasa(mundo, x, cruza);
    const v = vinculoCon(mundo, x);
    if (v) delete v.papel;
    if (!cruza) continue;
    const casa = fuera[x]?.casa ?? persona(mundo, x).ciudadId;
    if (ciudadPorId(casa).paisId === pais.id) delete fuera[x]; else fuera[x] = { casa, desde: mundo.anio };
  }
  trasladar(mundo, hogar, ciudadId);
  for (const x of hogar) reubicar(ctx, x, cruza);
  for (const personaId of hogar) ctx.emitir('persona.muda', { personaId, ciudadId });
}

/** Si muere quien criaba a un menor, el menor se va con su otro progenitor. */
function recoger(ctx: Contexto, fallecido: string) {
  const { mundo } = ctx, yo = protagonista(mundo);
  for (const h of hijosDe(mundo, fallecido)) {
    if (h.id === yo.id || !vive(h) || edadDe(mundo, h) >= 18) continue;
    const quedan = h.progenitores.map((id) => persona(mundo, id)).filter((x) => x.id !== fallecido && vive(x)), con = quedan[0];
    if (!con || quedan.some((x) => x.ciudadId === h.ciudadId)) continue;
    llevar(ctx, [h.id], con.ciudadId, con.paisId !== h.paisId);
    if (con.id === yo.id) ctx.emitir('diario.anotar', { texto: `tu ${etiqueta(mundo, h.id)} ${h.nombre} se ha venido a vivir contigo.`, tipo: 'familia', personas: [h.id], importante: true });
  }
}

/** Hace la mudanza: casa, trabajo, pareja y diario. */
function marcharse(ctx: Contexto, { id, ciudadId, motivo }: Idea, vuelve = false) {
  const { mundo, azar } = ctx, hogar = hogarDe(mundo, id), p = persona(mundo, id), antes = p.ciudadId, yo = protagonista(mundo);
  if (!hogar || antes === ciudadId) return;
  const pais = paisPorId(ciudadPorId(ciudadId).paisId), cruza = pais.id !== p.paisId, { fuera } = mundo.datos.emigracion, previas = { ...fuera };
  const noviazgo = parejaActual(mundo, id);
  if (noviazgo?.tipo === 'noviazgo') {
    const otro = elOtro(noviazgo, id);
    if (edadDe(mundo, persona(mundo, otro)) >= 18 && !graveDe(mundo, otro) && !hijosDe(mundo, otro).some((h) => vive(h) && edadDe(mundo, h) < 18) && azar.ocurre(0.45)) { avanzarPareja(ctx, noviazgo, 'convivencia'); hogar.push(otro); }
    else terminarPareja(ctx, noviazgo, 'ruptura');
  }
  llevar(ctx, hogar, ciudadId, cruza);

  // Lo cuenta quien más cerca tienes de los que se van.
  const cerca = (x: string) => vinculoCon(mundo, x)?.cercania ?? -1, quien = [...hogar].sort((a, b) => cerca(b) - cerca(a))[0]!;
  if (cerca(quien) < 0 || !vive(yo) || (vinculoCon(mundo, quien)!.distante && parentesco(mundo, yo.id, quien) === null)) return;
  const q = persona(mundo, quien), pariente = parentesco(mundo, yo.id, quien) !== null, importante = cruza && (cerca(quien) >= 50 || /^(padre|madre|hij|(medi[oa] )?herman)/.test(parentesco(mundo, yo.id, quien) ?? ''));
  const nombres = hogar.filter((x) => x !== quien && vinculoCon(mundo, x)).map((x) => persona(mundo, x).nombre).join(', ').replace(/, ([^,]*)$/, ' y $1');
  const con = nombres ? ` con ${nombres}` : hogar.length > 1 || vinculoCon(mundo, quien)?.vida?.hijos ? ' con su familia' : '';
  const sujeto = `tu ${etiqueta(mundo, quien)} ${q.nombre}`, contigo = ciudadId === yo.ciudadId;
  // Quien acompaña a otro a su tierra no vuelve: se va.
  const suya = previas[quien], regresa = vuelve && suya && ciudadPorId(suya.casa).paisId === pais.id, anios = regresa ? mundo.anio - suya.desde : 0;
  const texto = contigo ? `${sujeto} se ha venido a vivir a ${ciudadPorId(ciudadId).nombre}${con}. Ahora os tenéis cerca.`
    : regresa ? `${sujeto} ha vuelto a ${nombreLugar(ciudadId)}${con}${anios ? `, después de ${anios === 1 ? 'un año' : `${anios} años`} fuera` : ''}.`
      : cruza ? `${sujeto} se ha ido a vivir a ${nombreLugar(ciudadId)}${con}. ${azar.elegir(PORQUES[motivo])}` : `${sujeto} se ha mudado a ${ciudadPorId(ciudadId).nombre}${con}.`;
  ctx.emitir('diario.anotar', { texto, importante, menor: !importante && !contigo, tipo: pariente ? 'familia' : 'amistad', personas: [quien] });
  if (antes === yo.ciudadId || contigo) ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: (contigo ? 1 : -1) * Math.round(Math.max(0, cerca(quien) - 35) / (cruza ? 9 : 16)) });
}

/** De vez en cuando es tu familia la que se muda, y de niño vas con ella. */
function mudanzaFamiliar(ctx: Contexto, marcharse = false) {
  const { mundo, azar } = ctx, yo = protagonista(mundo), edad = edadDe(mundo, yo);
  if (!vive(yo) || edad < 4 || edad > (marcharse ? 17 : 15) || (!marcharse && !azar.ocurre(EMIGRAR.familiar))) return;
  const padres = yo.progenitores.map((id) => persona(mundo, id)).filter((p) => vive(p) && p.ciudadId === yo.ciudadId);
  if (!padres.length || (padres.length > 1 && parejaActual(mundo, padres[0]!.id) !== parejaActual(mundo, padres[1]!.id))) return;
  const pareja = parejaActual(mundo, padres[0]!.id), otro = pareja && pareja.tipo !== 'noviazgo' ? elOtro(pareja, padres[0]!.id) : null;
  const mayores = [...new Set([...padres.map((p) => p.id), ...(otro ? [otro] : [])])];
  const menores = [...new Set(mayores.flatMap((id) => hijosDe(mundo, id)).filter((h) => h.id !== yo.id && vive(h) && edadDe(mundo, h) < 18).map((h) => h.id))];
  // Nadie se separa de un padre o una madre que se queda, ni se mueve a quien está grave.
  if ([...mayores, ...menores].some((id) => graveDe(mundo, id) || persona(mundo, id).ciudadId !== yo.ciudadId || mundo.datos.sucesos.pendiente?.personaId === id)) return;
  if ([...menores, yo.id].some((id) => persona(mundo, id).progenitores.some((x) => !mayores.includes(x) && vive(persona(mundo, x))))) return;
  const quien = persona(mundo, mayores[0]!), cruza = marcharse || (azar.ocurre(0.25) && !hayNorma(mundo, quien.paisId, 'cerrado')), ciudadId = elegirCiudad(ctx, quien, cruza ? elegirPais(ctx, quien) : quien.paisId);
  if (ciudadId === yo.ciudadId) return;
  const mia = parejaActual(mundo, yo.id);
  if (mia) terminarPareja(ctx, mia, 'ruptura');
  llevar(ctx, [...mayores, ...menores], ciudadId, ciudadPorId(ciudadId).paisId !== yo.paisId);
  llegarConFamilia(ctx, ciudadId);
  ctx.emitir('diario.anotar', { texto: marcharse ? `Tu familia ha decidido empezar de nuevo en ${nombreLugar(ciudadId)}. El viaje ha sido largo, y os habéis llevado lo que cabía en dos maletas.` : `Tu familia se muda a ${nombreLugar(ciudadId)} por trabajo. Has metido tus cosas en tres cajas y has escrito tu nombre en todas.`, importante: true, tipo: 'familia', personas: mayores });
  ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: edad < 7 ? -2 : -7 });
  if (edad < 8) return;
  ctx.emitir('decision.plantear', {
    origen: 'emigracion', sucesoId: 'llegada', texto: `Primer día en ${ciudadPorId(ciudadId).nombre}. No conoces a nadie en el colegio nuevo.`,
    opciones: [{ id: 'abrirte', texto: 'Presentarte a todo el mundo' }, { id: 'observar', texto: 'Mirar primero y hablar después' }, { id: 'cerrarte', texto: 'Pasar los recreos escribiendo a tus amigos de antes' }],
  });
}

function porQue(mundo: Mundo, id: string, hogar: string[]): MotivoIrse {
  const edad = edadDe(mundo, persona(mundo, id)), { empleo } = mundo.datos.ocupaciones.de[id] ?? {};
  return edad < 18 ? 'familia' : estudia(mundo, id) ? 'estudios' : empleo?.estado === 'jubilado' ? 'jubilacion' : empleo?.estado === 'trabaja' || empleo?.estado === 'paro' ? (hogar.length === 2 && edad < 40 && empleo.estado === 'trabaja' ? 'amor' : 'trabajo') : 'cambio';
}
/** Solo piden tu opinión las personas muy cercanas. */
const teConsulta = (mundo: Mundo, id: string) => {
  const v = vinculoCon(mundo, id), yo = protagonista(mundo);
  const intimo = /^(padre|madre|hij|(medi[oa] )?herman)/.test(parentesco(mundo, mundo.protagonistaId, id) ?? '');
  return !!v && vive(yo) && !v.distante && !mundo.datos.sucesos.pendiente && !mundo.datos.emigracion.idea && v.cercania >= (intimo ? EMIGRAR.consultaFamilia : EMIGRAR.consulta) && edadDe(mundo, yo) >= 12 && edadDe(mundo, persona(mundo, id)) >= 18;
};
const costeAyuda = (mundo: Mundo) => mundial(mundo, EMIGRAR.ayuda);

export const emigracion: Sistema = {
  id: 'emigracion',

  iniciar: ({ mundo }) => void (mundo.datos.emigracion = { fuera: {}, idea: null }),

  olvida({ mundo }, id) {
    const d = mundo.datos.emigracion;
    delete d.fuera[id];
    if (d.idea?.id === id) d.idea = null;
  },

  anual(ctx) {
    const { mundo, azar } = ctx, d = mundo.datos.emigracion, movidos = new Set<string>();
    d.idea = null;
    mudanzaFamiliar(ctx);
    for (const id of Object.keys(mundo.personas)) {
      if (!mundo.personas[id] || movidos.has(id) || id === mundo.protagonistaId || !vive(persona(mundo, id))) continue;
      const p = persona(mundo, id), jubilado = mundo.datos.ocupaciones.de[id]?.empleo?.estado === 'jubilado';
      if (estaPreso(mundo, id)) continue;
      const vuelve = !!d.fuera[id] && azar.ocurre(jubilado ? EMIGRAR.volverJubilado : EMIGRAR.volver);
      // Primero el azar, que descarta casi siempre; luego, mirar con quién vive.
      const suerte = azar.decimal(), tope = Math.max(EMIGRAR.fuera, EMIGRAR.dentro) * 20;
      if (!vuelve && suerte > tope) continue;
      const hogar = hogarDe(mundo, id);
      if (!hogar) continue;
      if (vuelve) { hogar.forEach((x) => movidos.add(x)); marcharse(ctx, { id, ciudadId: d.fuera[id]!.casa, motivo: 'cambio' }, true); continue; }
      const g = ganas(mundo, id, hogar), { sueldos } = paisDe(mundo, id);
      // Donde se gana poco se va más gente.
      const sale = EMIGRAR.fuera * g * limitar(1.15 / (0.35 + sueldos * 0.8), 0.6, 2) * (hayNorma(mundo, p.paisId, 'cerrado') ? 0.04 : 1), cambia = EMIGRAR.dentro * g;
      if (suerte > sale + cambia) continue;
      hogar.forEach((x) => movidos.add(x));
      const idea: Idea = { id, ciudadId: elegirCiudad(ctx, p, suerte < sale ? elegirPais(ctx, p) : p.paisId), motivo: porQue(mundo, id, hogar) };
      if (suerte >= sale || !teConsulta(mundo, id) || idea.ciudadId === protagonista(mundo).ciudadId) { marcharse(ctx, idea); continue; }
      d.idea = idea;
      const pagar = edadDe(mundo, protagonista(mundo)) >= 18 && mundo.datos.dinero.efectivo >= costeAyuda(mundo);
      ctx.emitir('decision.plantear', {
        origen: 'emigracion', sucesoId: 'irse', personaId: id,
        texto: `Tu ${etiqueta(mundo, id)} ${p.nombre} se plantea irse a vivir a ${nombreLugar(idea.ciudadId)}. ${azar.elegir(PORQUES[idea.motivo])} Antes de decidirse, quiere saber qué piensas.`,
        opciones: [
          { id: 'animar', texto: 'Animarle a que se vaya' },
          { id: 'quedarse', texto: 'Pedirle que se quede' },
          pagar ? { id: 'ayudar', texto: `Ayudarle con ${enMoneda(mundo, costeAyuda(mundo))} para empezar` } : { id: 'fiesta', texto: 'Organizarle una despedida' },
        ],
      });
    }
  },

  escucha: {
    'familia.marcharse'(ctx) {
      const { mundo, azar } = ctx, antes = protagonista(mundo).paisId;
      if (azar.ocurre(EMIGRAR.marcharse)) mudanzaFamiliar(ctx, true);
      if (protagonista(mundo).paisId !== antes) return;
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: -3 });
      ctx.emitir('diario.anotar', { texto: 'En casa habéis hablado varias noches de iros a otro país. De momento no podéis, pero nadie ha dicho que no.', tipo: 'familia' });
    },
    'persona.fallece': (ctx, { personaId }) => recoger(ctx, personaId),

    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) {
      const { mundo, azar } = ctx, d = mundo.datos.emigracion, { idea } = d;
      if (origen === 'emigracion' && sucesoId === 'llegada') {
        const [texto, felicidad, puntos] = ({
          abrirte: ['Has dicho tu nombre veinte veces en una mañana. A la salida ya te saludaban tres personas.', 3, -1],
          observar: ['Has pasado unas semanas mirando. Al final alguien te ha preguntado qué dibujabas.', 1, 0],
          cerrarte: ['Has pasado los recreos con el teléfono. Tus amigos de antes responden cada vez más tarde.', -4, 1],
        } as Record<string, [string, number, number]>)[opcionId]!;
        ctx.emitir('estudios.adapta', { puntos });
        ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad });
        return ctx.emitir('diario.anotar', { texto, menor: true });
      }
      if (origen !== 'emigracion' || !idea) return;
      d.idea = null;
      const p = mundo.personas[idea.id], v = vinculoCon(mundo, idea.id), yo = mundo.protagonistaId;
      if (!p || !v || !vive(p)) return;
      const contar = (texto: string) => ctx.emitir('diario.anotar', { texto, tipo: parentesco(mundo, yo, idea.id) ? 'familia' : 'amistad', personas: [idea.id], importante: true });
      if (opcionId === 'quedarse') {
        if (azar.ocurre(limitar(0.2 + (v.cercania - 60) / 80, 0.2, 0.6))) {
          ctx.emitir('vinculo.cambia', { personaId: idea.id, cercania: 3 });
          ctx.emitir('persona.efecto', { personaId: idea.id, felicidad: -4 });
          ctx.emitir('persona.efecto', { personaId: yo, felicidad: 4 });
          return contar(`{persona} ha decidido no irse a ${nombreLugar(idea.ciudadId)}. Dice que no es por ti, pero se le nota que un poco sí.`);
        }
        ctx.emitir('vinculo.cambia', { personaId: idea.id, cercania: -7 });
        contar('Le has pedido a {persona} que se quedara. Lo ha pensado, te ha dado un abrazo y ha hecho la maleta igual.');
      } else {
        if (opcionId === 'ayudar') {
          ctx.emitir('dinero.mueve', { concepto: 'Ayuda a los tuyos', importe: -costeAyuda(mundo) });
          const r = mundo.datos.riqueza[idea.id];
          if (r) r.ahorros += costeAyuda(mundo);
        }
        ctx.emitir('vinculo.cambia', { personaId: idea.id, cercania: opcionId === 'ayudar' ? 12 : 7 });
        ctx.emitir('persona.efecto', { personaId: idea.id, felicidad: 5 });
        contar(opcionId === 'ayudar' ? 'Has ayudado a {persona} a empezar fuera. Ha prometido devolvértelo, y le has dicho que ni se le ocurra.' : opcionId === 'fiesta' ? 'Le has organizado una despedida a {persona}. Nadie quería ser el primero en irse a casa.' : 'Has animado a {persona} a irse. Lo has dicho en serio, aunque te ha costado.');
      }
      marcharse(ctx, idea);
    },
  },
};
