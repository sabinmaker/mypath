/** Las celebraciones que marcan una familia: la despedida, la luna de miel y la bienvenida de cada hijo. */
import { BIENVENIDAS, COMO_SALE, DESPEDIDAS, DESTINOS, LANCES_DESPEDIDA, LANCES_LUNA, NIVELES_LUNA, type Bienvenida, type Despedida, type Destino, type NivelLuna, type Sale } from '../datos/celebraciones';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { aparte } from './aparte';
import { tieneRasgo } from './caracter';
import { plantearLance, resolverLance } from './lances';
import { redondo, renta } from './lugar';
import { miPareja } from './romance';
import { limitar } from './salud';
import type { DecisionPendiente } from './sucesos';
import { enMoneda } from './textos';
import { tocar } from './trato';
import { amistades, esFamilia, vinculoCon } from './vinculos';

export interface Celebraciones {
  /** Solo en partidas antiguas: ya no hay padrinos (D-316). */
  padrinos?: Record<string, string[]>;
  /** Algo de la despedida que tu pareja no sabe. `peso` va de 1 a 5. */
  secreto?: { con: string; peso: number; desde: number };
  luna?: { con: string; anio: number; destino: Destino; sale: Sale };
  /** El viaje que se está preparando. */
  viaje?: { destino: Destino; nivel?: NivelLuna; puntos: number };
}
declare module '../motor/tipos' { interface DatosSistemas { /** Falta en las partidas empezadas antes de existir. */ celebraciones?: Celebraciones } }

const datos = (mundo: Mundo): Celebraciones => (mundo.datos.celebraciones ??= {});

const coste = (mundo: Mundo, n: number) => redondo(renta(mundo, n));
type Opciones = DecisionPendiente['opciones'];
const precio = (mundo: Mundo, n: number): Pick<Opciones[number], 'no'> => (n > 0 && coste(mundo, n) > mundo.datos.dinero.efectivo ? { no: 'No puedes pagarlo' } : {});
const plantear = (ctx: Contexto, sucesoId: string, texto: string, opciones: Opciones, personaId?: string) => ctx.emitir('decision.plantear', { origen: 'celebraciones', sucesoId, texto, opciones, espera: true, ...(personaId && { personaId }) });
const nota = (ctx: Contexto, texto: string, felicidad: number, personas: string[] = [], tipo: 'amor' | 'familia' = 'amor', importante = true) => {
  ctx.emitir('diario.anotar', { texto, importante, tipo, ...(personas.length && { personas }) });
  if (felicidad) ctx.emitir('persona.efecto', { personaId: ctx.mundo.protagonistaId, felicidad });
};
const paga = (ctx: Contexto, concepto: string, n: number) => { if (n) ctx.emitir('dinero.mueve', { concepto, importe: -coste(ctx.mundo, n) }); };

// ---------- Despedida ----------

function despedida(ctx: Contexto, id: string, cual: Despedida) {
  const { mundo, azar } = ctx, f = DESPEDIDAS[cual], amigos = amistades(mundo).sort((a, b) => vinculoCon(mundo, b)!.cercania - vinculoCon(mundo, a)!.cercania).slice(0, 6), adulto = edadDe(mundo, protagonista(mundo)) >= 18;
  paga(ctx, 'Despedida', f.coste);
  for (const personaId of amigos) ctx.emitir('vinculo.cambia', { personaId, cercania: cual === 'viaje' ? 4 : 3 });
  if (cual === 'juntos') ctx.emitir('vinculo.cambia', { personaId: id, cercania: 5 });
  nota(ctx, cual === 'juntos' ? 'Has celebrado la despedida a medias con {persona}. Los dos grupos de amigos ya hacen planes por su cuenta.' : `Has celebrado tu despedida: ${cual === 'cena' ? 'una cena larga, muchas historias viejas y alguna lágrima' : cual === 'fiesta' ? 'una noche entera con una diadema ridícula' : 'un fin de semana fuera del que hay pocas fotos'}.`, f.animo, cual === 'juntos' ? [id] : [], 'amor', false);
  const posibles = LANCES_DESPEDIDA.filter((l) => adulto || !l.desde);
  if (azar.ocurre(f.lio)) plantearLance(ctx, 'celebraciones', azar.elegir(posibles), id);
}
/** Tu pareja se entera, tarde o temprano, o se lo cuentas tú. */
function saleALaLuz(ctx: Contexto, id: string, como: 'descubre' | 'cuentas', texto?: string) {
  const { mundo } = ctx, d = datos(mundo), s = d.secreto, v = vinculoCon(mundo, id);
  delete d.secreto;
  if (!s || !v) return;
  const golpe = s.peso * (como === 'cuentas' ? 3 : 6) * (tieneRasgo(mundo, id, 'rencoroso') ? 1.4 : 1);
  ctx.emitir('vinculo.cambia', { personaId: id, cercania: -golpe });
  tocar(v.trato, { confianza: -golpe, roce: golpe });
  nota(ctx, texto ?? (como === 'cuentas' ? (s.peso >= 3 ? 'Le has contado a {persona} lo que pasó en tu despedida. Ha tardado días en volver a mirarte igual, pero dice que prefiere saberlo.' : 'Le has contado a {persona} lo que callaste de tu despedida. Se ha reído. ¿Eso era todo?') : ''), como === 'cuentas' ? (s.peso >= 3 ? -3 : 4) : -6, [id]);
}

// ---------- Luna de miel ----------

function preguntarLuna(ctx: Contexto, id: string) {
  const { mundo } = ctx;
  plantear(ctx, 'luna', 'Se acabó la boda y quedan los papeles, las flores y una pregunta. ¿Os vais de luna de miel con {persona}?'.replace('{persona}', persona(mundo, id).nombre), [
    ...(Object.keys(DESTINOS) as Destino[]).map((k) => ({ id: k, texto: DESTINOS[k].nombre, detalle: `${DESTINOS[k].detalle}. Desde ${enMoneda(mundo, coste(mundo, DESTINOS[k].coste * NIVELES_LUNA.justo.factor))}`, ...precio(mundo, DESTINOS[k].coste * NIVELES_LUNA.justo.factor) })),
    { id: 'no', texto: 'No ir a ningún sitio', detalle: 'De la boda al trabajo' },
  ], id);
}
function acabarLuna(ctx: Contexto, id: string) {
  const { mundo, azar } = ctx, d = datos(mundo), viaje = d.viaje!, f = DESTINOS[viaje.destino], n = NIVELES_LUNA[viaje.nivel ?? 'normal'], v = vinculoCon(mundo, id);
  delete d.viaje;
  const x = 0.56 + ((v?.cercania ?? 60) - 65) / 130 - (v?.trato.roce ?? 0) / 160 + n.suma - f.riesgo + viaje.puntos / 100 + azar.normal(0.17);
  const sale: Sale = x > 0.72 ? 'genial' : x > 0.42 ? 'bien' : x > 0.18 ? 'regular' : 'desastre', r = COMO_SALE[sale];
  d.luna = { con: id, anio: mundo.anio, destino: viaje.destino, sale };
  ctx.emitir('vinculo.cambia', { personaId: id, cercania: r.persona });
  ctx.emitir('persona.efecto', { personaId: id, felicidad: r.felicidad });
  if (v && sale === 'desastre') tocar(v.trato, { roce: 14 });
  if (sale === 'desastre') ctx.emitir('dinero.mueve', { concepto: 'Imprevistos del viaje', importe: -coste(mundo, f.coste * 0.2) });
  nota(ctx, `Luna de miel con {persona} ${f.en}. ${azar.elegir(r.textos)}`, r.felicidad + (sale === 'genial' || sale === 'bien' ? Math.round(f.animo / 3) : 0), [id]);
}

export const celebraciones: Sistema = {
  id: 'celebraciones',
  iniciar: ({ mundo }) => void (mundo.datos.celebraciones = {}),
  // La vida sigue con otra persona: la boda y sus secretos eran de quien ya no juega.
  continua: ({ mundo }) => { const d = datos(mundo); delete d.secreto; delete d.luna; delete d.viaje; },
  olvida({ mundo }, id) {
    const d = mundo.datos.celebraciones;
    if (!d) return;
    if (d.secreto?.con === id) delete d.secreto;
  },

  anual(real) {
    const { mundo } = real, d = datos(mundo);
    if (protagonista(mundo).fallecimiento) return;
    if (d.secreto) {
      const mia = miPareja(mundo), { azar } = aparte(real, 'secreto-despedida');
      if (mia?.id !== d.secreto.con) delete d.secreto;
      else if (azar.ocurre(0.05 + d.secreto.peso * 0.03)) plantear(real, 'secreto', `${persona(mundo, mia.id).nombre} te espera en la cocina con el móvil en la mano. Alguien le ha contado algo de tu despedida que tú nunca le dijiste.`, [
        { id: 'verdad', texto: 'Contarle toda la verdad' }, { id: 'negar', texto: 'Negarlo todo', detalle: 'Si te cree, se acabó el problema' }, { id: 'quitar', texto: 'Decirle que fue hace mucho y que no tiene importancia' },
      ], mia.id);
    }
  },

  escucha: {
    'pareja.promete'(ctx, { con }) {
      const { mundo } = ctx;
      if (miPareja(mundo)?.id !== con) return;
      plantear(ctx, 'despedida', 'Se ha corrido la voz de que te casas, y tus amigos ya tienen un grupo de mensajes sin ti. ¿Cómo quieres tu despedida?', [
        ...(Object.keys(DESPEDIDAS) as Despedida[]).map((k) => ({ id: k, texto: DESPEDIDAS[k].nombre, detalle: `${DESPEDIDAS[k].detalle}. ${enMoneda(mundo, coste(mundo, DESPEDIDAS[k].coste))}`, ...precio(mundo, DESPEDIDAS[k].coste) })),
        { id: 'no', texto: 'Sin despedida', detalle: 'Mejor ahorrarlo para la boda' },
      ]);
    },
    'pareja.avanza'(ctx, { a, b, tipo }) {
      const yo = ctx.mundo.protagonistaId;
      if (tipo === 'matrimonio' && (a === yo || b === yo) && edadDe(ctx.mundo, protagonista(ctx.mundo)) >= 18) preguntarLuna(ctx, a === yo ? b : a);
    },
    'familia.nace'(ctx, { personaId }) {
      const { mundo } = ctx, h = persona(mundo, personaId);
      if (!h.progenitores.includes(mundo.protagonistaId) || mundo.datos.descendencia.custodia[personaId] === 'otro') return;
      plantear(ctx, `bienvenida:${personaId}`, `${h.nombre} ya está en casa. ¿Cómo quieres celebrar su llegada?`, (Object.keys(BIENVENIDAS) as Bienvenida[]).filter((k) => k !== 'ceremonia' || edadDe(mundo, h) < 4).map((k) => ({ id: k, texto: BIENVENIDAS[k].nombre, detalle: BIENVENIDAS[k].coste ? `${BIENVENIDAS[k].detalle}. ${enMoneda(mundo, coste(mundo, BIENVENIDAS[k].coste))}` : BIENVENIDAS[k].detalle, ...precio(mundo, BIENVENIDAS[k].coste) })), personaId);
    },
    'paso.dado'(ctx, { paso, personaId }) { if (paso === 'contarsecreto') saleALaLuz(ctx, personaId, 'cuentas'); },

    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) {
      if (origen !== 'celebraciones') return;
      const { mundo, azar } = ctx, d = datos(mundo), [que, resto = ''] = sucesoId.split(':'), mia = miPareja(mundo), id = mia?.id;
      if (que === 'lance') {
        const esLuna = LANCES_LUNA.some((l) => l.id === resto), r = resolverLance(ctx, esLuna ? LANCES_LUNA : LANCES_DESPEDIDA, sucesoId, opcionId);
        if (!id) return;
        if (esLuna && d.viaje) { d.viaje.puntos += r?.efectos.puntos ?? 0; return acabarLuna(ctx, id); }
        if (r?.efectos.secreto) d.secreto = { con: id, peso: r.efectos.secreto, desde: mundo.anio };
        return;
      }
      if (que === 'bienvenida') {
        const f = BIENVENIDAS[opcionId as Bienvenida], h = mundo.personas[resto];
        if (!h) return;
        paga(ctx, 'Celebraciones', f.coste);
        for (const [x, v] of Object.entries(mundo.datos.vinculos.con)) if (f.familia && !v.distante && v.cercania >= 45 && esFamilia(mundo, x) && x !== resto && !mundo.personas[x]?.fallecimiento) ctx.emitir('vinculo.cambia', { personaId: x, cercania: f.familia, suceso: true });
        if (opcionId === 'nada') return;
        nota(ctx, opcionId === 'ceremonia' ? 'Habéis celebrado el bautizo de {persona} con toda la familia. Ha dormido durante todo menos durante las fotos.' : opcionId === 'fiesta' ? 'Habéis dado una fiesta para presentar a {persona}. Ha pasado por veintidós brazos.' : 'Habéis dado la bienvenida a {persona} con los más cercanos y una tarta pequeña.', f.animo, [resto], 'familia', false);
        return;
      }
      // Una pregunta por los padrinos que quedó abierta en una partida antigua.
      if (que === 'padrino' || !id) return;
      if (que === 'despedida') return opcionId === 'no' ? undefined : despedida(ctx, id, opcionId as Despedida);
      if (que === 'luna') {
        if (opcionId === 'no') { ctx.emitir('vinculo.cambia', { personaId: id, cercania: tieneRasgo(mundo, id, 'curioso') || tieneRasgo(mundo, id, 'extrovertido') ? -5 : -1 }); return nota(ctx, 'No habrá luna de miel. {persona} y tú habéis dicho que ya la haréis más adelante, con ese tono de no hacerla nunca.', -1, [id], 'amor', false); }
        d.viaje = { destino: opcionId as Destino, puntos: 0 };
        const f = DESTINOS[d.viaje.destino];
        return plantear(ctx, 'presupuesto', `${f.nombre}. ¿Cuánto queréis gastaros?`, (Object.keys(NIVELES_LUNA) as NivelLuna[]).map((k) => ({ id: k, texto: NIVELES_LUNA[k].nombre, detalle: `${NIVELES_LUNA[k].detalle}. ${enMoneda(mundo, coste(mundo, f.coste * NIVELES_LUNA[k].factor))} los dos`, ...precio(mundo, f.coste * NIVELES_LUNA[k].factor) })), id);
      }
      if (que === 'presupuesto' && d.viaje) {
        d.viaje.nivel = opcionId as NivelLuna;
        paga(ctx, 'Luna de miel', DESTINOS[d.viaje.destino].coste * NIVELES_LUNA[d.viaje.nivel].factor);
        return azar.ocurre(0.72) ? plantearLance(ctx, 'celebraciones', azar.elegir(LANCES_LUNA), id) : acabarLuna(ctx, id);
      }
      if (que === 'secreto' && d.secreto) {
        const grave = d.secreto.peso >= 3;
        if (opcionId === 'verdad') return saleALaLuz(ctx, id, 'descubre', grave ? 'Le has contado a {persona} lo que pasó en tu despedida. Le duele lo que hiciste y, más todavía, los años de silencio.' : 'Le has contado a {persona} lo de tu despedida. «¿Y por qué no me lo dijiste?». No has sabido responder.');
        if (opcionId === 'negar' && azar.ocurre(limitar(0.35 + (vinculoCon(mundo, id)!.trato.confianza - 50) / 120, 0.1, 0.7))) { d.secreto.peso += 1; return nota(ctx, 'Lo has negado y {persona} te ha creído. Ahora el secreto pesa un poco más.', -3, [id]); }
        d.secreto.peso += 1;
        return saleALaLuz(ctx, id, 'descubre', opcionId === 'negar' ? 'Lo has negado, pero había una foto. {persona} ha dormido en el sofá una semana.' : 'Le has dicho a {persona} que no tenía importancia. Para {persona}, la tiene toda.');
      }
    },
  },
};
/** Todavía le ocultas algo de aquella noche. */
export const secretoCon = (mundo: Mundo, id: string) => mundo.datos.celebraciones?.secreto?.con === id;
