/** Cuando una amistad muy cercana levanta celos en la pareja. Pasa de vez en cuando, y a muchas parejas nunca. */
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { aparte } from './aparte';
import { tieneRasgo } from './caracter';
import { atrae, terminarPareja } from './familias';
import { abierta, miPareja } from './romance';
import { limitar } from './salud';
import { segunGenero } from './textos';
import { tocar } from './trato';
import { amistades, vinculoCon } from './vinculos';

declare module '../motor/tipos' {
  interface DatosSistemas { /** El último año en que hubo celos. Falta en las partidas empezadas antes de existir. */ celos?: { ultimo: number } }
}
/** Lo cercana que tiene que ser una amistad, y los años que pasan hasta que el tema puede volver. */
const MUY_CERCANA = 74, DESCANSO = 6, DESDE = 16;

/** La amistad que da que pensar: muy cercana, adulta si tú lo eres y de alguien que podría gustarte. */
export function amistadQueInquieta(mundo: Mundo): string | null {
  const yo = protagonista(mundo), mayor = edadDe(mundo, yo) >= 18, pareja = miPareja(mundo)?.id;
  return amistades(mundo).filter((id) => { const p = persona(mundo, id), edad = edadDe(mundo, p); return id !== pareja && vinculoCon(mundo, id)!.cercania >= MUY_CERCANA && (mayor ? edad >= 18 : edad >= DESDE) && atrae(mundo, yo.id, p); })
    .sort((a, b) => vinculoCon(mundo, b)!.cercania - vinculoCon(mundo, a)!.cercania)[0] ?? null;
}
export function probabilidadCelos(mundo: Mundo): number {
  const mia = miPareja(mundo), v = mia && vinculoCon(mundo, mia.id), amigo = amistadQueInquieta(mundo);
  if (!mia || !v || !amigo || abierta(mundo) || mundo.datos.romance.separados || edadDe(mundo, protagonista(mundo)) < DESDE || edadDe(mundo, persona(mundo, mia.id)) < DESDE) return 0;
  if (mundo.anio - (mundo.datos.celos?.ultimo ?? -99) < DESCANSO) return 0;
  const si = (r: Parameters<typeof tieneRasgo>[2], n: number) => (tieneRasgo(mundo, mia.id, r) ? n : 1);
  return limitar(0.055 * si('desconfiado', 2.4) * si('impulsivo', 1.25) * si('tranquilo', 0.35) * si('optimista', 0.7) * (v.trato.confianza < 45 ? 1.6 : v.trato.confianza > 70 ? 0.5 : 1) * (vinculoCon(mundo, amigo)!.cercania > v.cercania ? 1.6 : 1), 0, 0.3);
}
function plantear(ctx: Contexto, con: string) {
  const { mundo, azar } = ctx, { id } = miPareja(mundo)!, p = persona(mundo, id), a = persona(mundo, con);
  mundo.datos.celos = { ultimo: mundo.anio };
  ctx.emitir('decision.plantear', {
    origen: 'celos', sucesoId: `amistad:${con}`, personaId: id, espera: true,
    texto: segunGenero(azar.elegir([
      `${p.nombre} ha visto que ${a.nombre} te ha escrito tres veces durante la cena. «¿Y a mí cuándo me cuentas esas cosas?», te pregunta.`,
      `Le has contado una buena noticia a ${a.nombre} antes que a ${p.nombre}. Se ha enterado, y está dolid[o|a].`,
      `${p.nombre} dice que con ${a.nombre} te ríes de una forma que en casa no se oye.`,
      `Este año has pasado más tardes con ${a.nombre} que con ${p.nombre}. Lo sabes porque ${p.nombre} las ha contado.`,
    ]), p.sexo),
    opciones: [
      { id: 'escuchar', texto: 'Escuchar qué le pasa de verdad' }, { id: 'presentar', texto: `Proponer un plan con ${a.nombre} los tres` },
      { id: 'distancia', texto: `Ver menos a ${a.nombre}`, detalle: 'Lo notará' }, { id: 'amistad', texto: 'Decirle que no vas a renunciar a tus amistades' }, { id: 'gritos', texto: 'Enfadarte por la desconfianza', detalle: 'Acabará en discusión' },
    ],
  });
}
function responder(ctx: Contexto, con: string, opcion: string) {
  const { mundo, azar } = ctx, mia = miPareja(mundo), v = mia && vinculoCon(mundo, mia.id), w = mundo.personas[con] && vinculoCon(mundo, con);
  if (!mia || !v) return;
  const { id } = mia, amigo = mundo.personas[con]?.nombre ?? 'esa amistad', cerca = (personaId: string, cercania: number) => ctx.emitir('vinculo.cambia', { personaId, cercania, suceso: true });
  const nota = (texto: string, felicidad: number, importante = false) => { ctx.emitir('diario.anotar', { texto, tipo: 'amor', personas: [id], importante, menor: !importante }); ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad }); };
  if (opcion === 'escuchar') { cerca(id, 6); tocar(v.trato, { confianza: 8, roce: -6 }); return nota('Has escuchado a {persona}. No iba de celos: echaba de menos que le contaras tu día.', 2); }
  if (opcion === 'presentar') {
    if (azar.ocurre(limitar(0.62 + (v.trato.confianza - 50) / 200, 0.3, 0.9))) { cerca(id, 7); if (w) cerca(con, 3); tocar(v.trato, { confianza: 10, roce: -8 }); return nota(`Habéis cenado {persona}, ${amigo} y tú. Han acabado hablando de ti, y a favor.`, 4); }
    cerca(id, -4); tocar(v.trato, { roce: 7 }); return nota(`Habéis cenado {persona}, ${amigo} y tú. A los postres solo se oían los cubiertos.`, -3);
  }
  if (opcion === 'distancia') { cerca(id, 4); if (w) { cerca(con, -16); tocar(w.trato, { confianza: -6 }); } tocar(v.trato, { roce: -5 }); return nota(`Has empezado a ver menos a ${amigo}. {persona} está más tranquil<o|a>; a ti te falta algo.`, -4); }
  if (opcion === 'amistad') { const bien = azar.ocurre(limitar(0.45 + (v.trato.respeto - 50) / 150, 0.2, 0.8)); cerca(id, bien ? 1 : -6); tocar(v.trato, bien ? { respeto: 6 } : { roce: 8 }); return nota(bien ? 'Le has dicho a {persona} que no vas a dejar a tus amistades. Lo ha pensado y ha dicho que tampoco te querría sin ellas.' : 'Le has dicho a {persona} que no vas a dejar a tus amistades. Dice que no te ha pedido eso.', bien ? 1 : -3); }
  cerca(id, -11); tocar(v.trato, { roce: 16, confianza: -5 });
  if (v.cercania < 38 && azar.ocurre(0.35)) { nota(`Habéis discutido por ${amigo}, y ya no era por ${amigo}. {persona} se ha ido.`, -12, true); return terminarPareja(ctx, mia.p, 'ruptura'); }
  nota(`Habéis discutido por ${amigo}. {persona} ha dormido de espaldas, y tú tampoco has dormido.`, -6);
}

export const celos: Sistema = {
  id: 'celos',
  propio: true,
  iniciar: ({ mundo }) => void delete mundo.datos.celos,
  anual(real) {
    const { mundo } = real;
    if (protagonista(mundo).fallecimiento || mundo.datos.justicia.condena) return;
    const ctx = aparte(real, 'celos');
    if (ctx.azar.ocurre(probabilidadCelos(mundo))) plantear(ctx, amistadQueInquieta(mundo)!);
  },
  escucha: { 'decision.respondida': (ctx, { origen, sucesoId, opcionId }) => { if (origen === 'celos') responder(ctx, sucesoId.split(':')[1]!, opcionId); } },
};
