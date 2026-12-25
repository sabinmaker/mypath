/** La universidad de tus hijos: qué quieren estudiar, quién la paga y qué pasa si les dices que no. */
import { aniosDe } from '../datos/lugares/escuelas';
import { RANGO, TITULOS, tituloPorId, type Titulo } from '../datos/titulos';
import { edadDe, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Persona, Sistema } from '../motor/tipos';
import { aparte } from './aparte';
import { caracterDe } from './caracter';
import { costeEstudio, fueraDeCasa } from './estudios';
import { aqui, escuelaDe } from './lugar';
import { estudia, inicioPlan, type Ocupacion } from './ocupaciones';
import { hijosDe } from './parentesco';
import { apuntarHito } from './pasado';
import { limitar } from './salud';
import type { DecisionPendiente } from './sucesos';
import { enMoneda, segunGenero } from './textos';
import { tocar } from './trato';
import { vinculoCon } from './vinculos';

/** Lo que pagas cada año por los estudios de un hijo, hasta que acabe. */
export interface Matricula { titulo: string; coste: number; hasta: number; como: 'publica' | 'privada' | 'mitad' | 'gastos' }
declare module '../motor/tipos' {
  interface DatosSistemas { /** Falta en las partidas empezadas antes de existir. */ campus?: { de: Record<string, Matricula> } }
}
const datos = (mundo: Mundo) => (mundo.datos.campus ??= { de: {} });
const planDe = (mundo: Mundo, id: string): Ocupacion['plan'] | undefined => mundo.datos.ocupaciones.de[id]?.plan;
export const matriculaDe = (mundo: Mundo, id: string): Matricula | null => mundo.datos.campus?.de[id] ?? null;
/** Lo que toca pagar este año entre todos. */
export const costeCampus = (mundo: Mundo): number => Object.entries(mundo.datos.campus?.de ?? {}).reduce((n, [id, x]) => n + (x.hasta > mundo.anio && mundo.personas[id] && !mundo.personas[id]!.fallecimiento && estudia(mundo, id) ? x.coste : 0), 0);

/** Qué estudios empieza este año, si es que empieza alguno de universidad. */
export function empiezaAhora(mundo: Mundo, h: Persona): number | null {
  const plan = planDe(mundo, h.id);
  if (!plan || RANGO[plan.nivel] < 4) return null;
  const escuela = escuelaDe(mundo, h.id), edad = edadDe(mundo, h);
  let e = inicioPlan(escuela, plan.nivel);
  for (const [k, id] of plan.titulos.entries()) {
    const t = tituloPorId(id);
    // El doctorado se cobra, no se paga.
    if (e === edad) return t.nivel === 'grado' || t.nivel === 'master' ? k : null;
    e += aniosDe(escuela, t);
  }
  return null;
}

type Vuelta = 'primera' | 'firme' | 'otra';
function preguntar(ctx: Contexto, h: Persona, k: number, vuelta: Vuelta = 'primera') {
  const { mundo, azar } = ctx, t = tituloPorId(planDe(mundo, h.id)!.titulos[k]!), dura = aniosDe(escuelaDe(mundo, h.id), t), master = t.nivel === 'master', { efectivo } = mundo.datos.dinero;
  const lista = caracterDe(mundo, h.id).atributos.inteligencia >= 74 && azar.ocurre(0.4), publica = lista ? 0 : costeEstudio(mundo, t.id, false), privada = costeEstudio(mundo, t.id, true), gratis = publica <= aqui(mundo, 90), gastos = aqui(mundo, 900);
  const al = (n: number) => `${enMoneda(mundo, n)} al año, ${dura} ${dura === 1 ? 'año' : 'años'}`, no = (n: number) => (efectivo < n ? { no: 'No puedes pagarlo' } : {});
  const g = (x: string) => segunGenero(x, h.sexo), lejos = fueraDeCasa(mundo, t.id) ? ' Tendría que irse a una residencia, y eso ya está contado.' : '';
  const texto = vuelta === 'firme' ? `${h.nombre} lo ha pensado una semana entera. Sigue queriendo estudiar ${t.nombre}.` : vuelta === 'otra' ? `${h.nombre} te ha hecho caso y ha estado mirando. Ahora lo que quiere estudiar es ${t.nombre}.`
    : master ? `${h.nombre} acaba la carrera y quiere seguir con un máster: ${t.nombre}.` : azar.elegir([`${h.nombre} ha terminado el instituto y tiene claro lo que quiere: ir a la universidad a estudiar ${t.nombre}.`, `${h.nombre} ha puesto un folleto encima de la mesa, junto al pan. Quiere ir a la universidad y estudiar ${t.nombre}.`, g(`${h.nombre} lleva días [callado|callada]. Al final lo ha soltado: quiere ir a la universidad y estudiar ${t.nombre}.`)]);
  const cuesta = lista ? ' Ha conseguido una beca por sus notas: la pública le sale gratis.' : gratis ? ' En la pública, la matrícula no cuesta casi nada.' : ` La pública cuesta ${enMoneda(mundo, publica)} al año. ${master ? '¿Se lo pagas?' : 'Te pregunta si se la puedes pagar.'}`;
  const opciones: DecisionPendiente['opciones'] = [
    ...(gratis ? [{ id: 'animar', texto: 'Decirle que adelante', detalle: 'No tienes que pagar nada' }, { id: 'gastos', texto: 'Pagarle los libros y los gastos', detalle: al(gastos), ...no(gastos) }] : [{ id: 'publica', texto: 'Pagársela entera', detalle: al(publica), ...no(publica) }, { id: 'mitad', texto: 'Pagar la mitad', detalle: `${al(Math.round(publica / 2))}. El resto, trabajando`, ...no(publica / 2) }]),
    { id: 'privada', texto: 'Pagarle una privada', detalle: al(privada), ...no(privada) },
    ...(gratis ? [] : [{ id: 'solo', texto: 'Que se la pague trabajando', detalle: 'Puede que no aguante' }]),
    ...(vuelta === 'primera' && !master ? [{ id: 'otra', texto: 'Convencerle de estudiar otra cosa', detalle: 'Puede que no quiera' }] : []),
    { id: 'no', texto: master ? 'Decirle que ya ha estudiado bastante' : 'Decirle que se ponga a trabajar', detalle: 'Le va a doler' },
  ];
  ctx.emitir('decision.plantear', { origen: 'campus', sucesoId: `quiere:${h.id}:${k}`, personaId: h.id, texto: `${texto}${cuesta}${lejos}`, opciones, espera: true });
}

/** Deja de estudiar: se queda con lo que ya tiene. */
function abandona(mundo: Mundo, h: Persona, k: number) {
  const suyo = mundo.datos.ocupaciones.de[h.id]!, ya = suyo.plan.titulos.slice(0, k), ultimo = ya.at(-1);
  suyo.plan = { nivel: ultimo ? tituloPorId(ultimo).nivel : 'bach', titulos: ya, fin: edadDe(mundo, h) };
}
/** Cambia de carrera, y lo que viniera después si ya no encaja. */
function cambia(ctx: Contexto, h: Persona, k: number) {
  const { mundo, azar } = ctx, plan = planDe(mundo, h.id)!, viejo = tituloPorId(plan.titulos[k]!), escuela = escuelaDe(mundo, h.id);
  const nuevo: Titulo = azar.elegir(TITULOS.filter((t) => t.nivel === viejo.nivel && t.campo !== viejo.campo && !t.desde));
  const dura = (ids: string[]) => ids.reduce((n, id) => n + aniosDe(escuela, tituloPorId(id)), 0), antes = dura(plan.titulos);
  plan.titulos = plan.titulos.map((id, i) => {
    if (i === k) return nuevo.id;
    const t = tituloPorId(id);
    if (i < k || !t.desde || t.desde.includes(nuevo.campo)) return id;
    return TITULOS.find((x) => x.nivel === t.nivel && (!x.desde || x.desde.includes(nuevo.campo)))?.id ?? id;
  });
  plan.fin += dura(plan.titulos) - antes;
}

export const campus: Sistema = {
  id: 'campus',
  propio: true,
  iniciar: ({ mundo }) => void (mundo.datos.campus = { de: {} }),
  olvida: ({ mundo }, id) => void delete mundo.datos.campus?.de[id],

  anual(real) {
    const { mundo } = real, yo = protagonista(mundo), d = datos(mundo);
    if (yo.fallecimiento) return;
    for (const [id, x] of Object.entries(d.de)) {
      const h = mundo.personas[id];
      if (!h || h.fallecimiento) { delete d.de[id]; continue; }
      if (x.hasta <= mundo.anio) {
        delete d.de[id];
        real.emitir('vinculo.cambia', { personaId: id, cercania: 5, suceso: true });
        real.emitir('persona.efecto', { personaId: yo.id, felicidad: 5 });
        real.emitir('diario.anotar', { texto: `{persona} ha terminado ${tituloPorId(x.titulo).nombre}. En la foto de la graduación sales tú, con los ojos cerrados.`, tipo: 'familia', personas: [id], importante: true });
      } else if (mundo.datos.dinero.efectivo < -x.coste && !mundo.datos.justicia.condena) {
        real.emitir('decision.plantear', { origen: 'campus', sucesoId: `apuro:${id}`, personaId: id, espera: true, texto: `Este año no llegas a fin de mes, y la universidad de ${h.nombre} cuesta ${enMoneda(mundo, x.coste)} al año. ¿Qué haces?`, opciones: [{ id: 'seguir', texto: 'Seguir pagándola como sea' }, ...(x.como === 'mitad' || x.como === 'gastos' ? [] : [{ id: 'mitad', texto: 'Pagar solo la mitad a partir de ahora' }]), { id: 'dejar', texto: 'Decirle que no puedes más' }] });
      }
    }
    if (mundo.datos.justicia.condena) return;
    for (const h of hijosDe(mundo, yo.id)) {
      const v = vinculoCon(mundo, h.id);
      if (h.fallecimiento || !v || v.cercania < 12 || h.paisId !== yo.paisId || !estudia(mundo, h.id)) continue;
      const k = empiezaAhora(mundo, h);
      if (k !== null) preguntar(aparte(real, `campus:${h.id}`), h, k);
    }
  },

  escucha: {
    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) {
      if (origen !== 'campus') return;
      const { mundo, azar } = ctx, [que, id = '', n = '0'] = sucesoId.split(':'), h = mundo.personas[id], v = h && vinculoCon(mundo, id), d = datos(mundo), plan = planDe(mundo, id);
      if (!h || h.fallecimiento || !v || !plan) return;
      const nota = (texto: string, cercania: number, suyo: number, tuyo: number) => {
        ctx.emitir('vinculo.cambia', { personaId: id, cercania, suceso: true });
        ctx.emitir('persona.efecto', { personaId: id, felicidad: suyo });
        ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: tuyo });
        ctx.emitir('diario.anotar', { texto: segunGenero(texto, h.sexo), tipo: 'familia', personas: [id], importante: true });
      };
      if (que === 'apuro') {
        const x = d.de[id];
        if (!x || opcionId === 'seguir') return nota(`Sigues pagando los estudios de {persona}. No se lo has contado, pero ha encontrado los recibos y te ha dejado una nota: «Gracias».`, 5, 2, -2);
        if (opcionId === 'mitad') { x.coste = Math.round(x.coste / 2); x.como = 'mitad'; return nota('Le has dicho a {persona} que solo puedes pagar la mitad. Ha encontrado trabajo los fines de semana en una cafetería.', -2, -3, -1); }
        delete d.de[id];
        const k = plan.titulos.indexOf(x.titulo);
        if (azar.ocurre(0.5)) { abandona(mundo, h, Math.max(0, k)); return nota('Le has dicho a {persona} que no puedes seguir pagando. Ha dejado la universidad. Dice que lo entiende, y seguramente es verdad.', -9, -12, -7); }
        return nota('Le has dicho a {persona} que no puedes seguir pagando. Ha pedido un préstamo para acabar.', -6, -6, -4);
      }
      const k = Number(n), t = plan.titulos[k] && tituloPorId(plan.titulos[k]!);
      if (que !== 'quiere' || !t) return;
      const dura = aniosDe(escuelaDe(mundo, id), t), publica = costeEstudio(mundo, t.id, false), nombre = t.nombre;
      const paga = (como: Matricula['como'], coste: number) => {
        d.de[id] = { titulo: t.id, coste: Math.round(coste), hasta: mundo.anio + dura, como };
        ctx.emitir('dinero.mueve', { concepto: 'Universidad de tus hijos', importe: -Math.round(coste) });
      };
      const empieza = () => apuntarHito(mundo, id, `Empezó ${nombre}`);
      if (opcionId === 'publica') { empieza(); paga('publica', publica); tocar(v.trato, { confianza: 10 }); return nota(`Le pagas la universidad a {persona}, que empieza ${nombre}. Te ha abrazado tan fuerte que te ha descolocado la espalda.`, 13, 12, 6); }
      if (opcionId === 'privada') { empieza(); paga('privada', costeEstudio(mundo, t.id, true)); tocar(v.trato, { confianza: 10 }); return nota(`Le pagas a {persona} una universidad privada para estudiar ${nombre}. El campus tiene cisnes. Los cisnes también los pagas tú.`, 15, 13, 5); }
      if (opcionId === 'mitad') { empieza(); paga('mitad', publica / 2); return nota(`Pagas la mitad de la universidad de {persona}, que empieza ${nombre}. La otra mitad saldrá de servir cafés los sábados.`, 7, 6, 3); }
      if (opcionId === 'gastos') { empieza(); paga('gastos', aqui(mundo, 900)); return nota(`{persona} empieza ${nombre}, y tú le pagas los libros y los gastos. Ha comprado tres subrayadores del mismo color.`, 11, 10, 5); }
      if (opcionId === 'animar') { empieza(); return nota(`Le has dicho a {persona} que adelante. Empieza ${nombre} con una mochila nueva y muchas ganas.`, 8, 8, 5); }
      if (opcionId === 'solo') {
        const aguanta = azar.ocurre(limitar(0.45 + (caracterDe(mundo, id).atributos.disciplina - 45) / 120, 0.2, 0.9));
        if (aguanta) { empieza(); return nota(`{persona} empieza ${nombre} y se la paga trabajando por las tardes. Se duerme en el autobús, pero va.`, -3, 1, 1); }
        abandona(mundo, h, k);
        return nota(`{persona} ha hecho cuentas para pagarse ${nombre} y no le salen. Se ha puesto a buscar trabajo. Ha guardado el folleto en un cajón.`, -8, -9, -4);
      }
      if (opcionId === 'otra') {
        if (azar.ocurre(limitar(0.38 + (v.cercania - 50) / 160, 0.1, 0.75))) { cambia(ctx, h, k); return preguntar(ctx, h, k, 'otra'); }
        ctx.emitir('vinculo.cambia', { personaId: id, cercania: -5 });
        return preguntar(ctx, h, k, 'firme');
      }
      tocar(v.trato, { roce: 14, confianza: -8 });
      const gratis = publica <= aqui(mundo, 90);
      if (azar.ocurre(gratis ? 0.7 : limitar(0.25 + (caracterDe(mundo, id).atributos.disciplina - 45) / 130, 0.1, 0.7))) { empieza(); return nota(`Le has dicho que no a {persona}. Ha empezado ${nombre} de todas formas, ${gratis ? 'sin pedirte permiso' : 'con un préstamo a su nombre'}. No te ha contado qué tal el primer día.`, -13, -3, -3); }
      abandona(mundo, h, k);
      nota(`Le has dicho que no a {persona}. No va a estudiar ${nombre}. Ha empezado a mirar ofertas de trabajo con la puerta cerrada.`, -16, -13, -5);
    },
  },
};
