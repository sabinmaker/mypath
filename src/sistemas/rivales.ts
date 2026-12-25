/** Las enemistades que no se pasan: siguen durante años, y a veces el destino os vuelve a sentar en la misma oficina. */
import { LANCES_CALLE, LANCES_TRABAJO } from '../datos/rivales';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { aparte } from './aparte';
import { tieneRasgo } from './caracter';
import { elegirLance, plantearLance, resolverLance } from './lances';
import { colocar } from './ocupaciones';
import { apuntarHito } from './pasado';
import { lejosDeTi } from './residencia';
import { limitar } from './salud';
import { esAutoridad, esFamilia, vinculoCon } from './vinculos';

export interface Rival { desde: number; /** De 0 a 100: cuánto os la tenéis jurada. */ odio: number; /** Desde qué año coincidís en el trabajo. */ trabajo?: number }
declare module '../motor/tipos' {
  interface DatosSistemas { /** Falta en las partidas empezadas antes de existir. */ rivales?: { de: Record<string, Rival>; vistas: Record<string, number> } }
  interface Eventos { /** Has entrado en un trabajo y ya sabes con quién lo compartes. */ 'trabajo.empieza': { empresa: string } }
}
const MAXIMO = 3;
const datos = (mundo: Mundo) => (mundo.datos.rivales ??= { de: {}, vistas: {} });
export const rivalDe = (mundo: Mundo, id: string): Rival | undefined => mundo.datos.rivales?.de[id];
export const tusRivales = (mundo: Mundo): string[] => Object.keys(mundo.datos.rivales?.de ?? {}).filter((id) => mundo.personas[id] && !mundo.personas[id]!.fallecimiento && vinculoCon(mundo, id));
export const describirRivalidad = (odio: number) => (odio >= 75 ? 'Guerra abierta' : odio >= 45 ? 'No podéis ni veros' : odio >= 20 ? 'Se la tenéis guardada' : 'Se va enfriando');

const nota = (ctx: Contexto, texto: string, felicidad: number, id: string) => {
  ctx.emitir('diario.anotar', { texto, importante: true, tipo: 'amistad', personas: [id] });
  if (felicidad) ctx.emitir('persona.efecto', { personaId: ctx.mundo.protagonistaId, felicidad });
};
/** Os sientan en el mismo equipo. */
function coincidir(ctx: Contexto, id: string, empresa: string) {
  const { mundo, azar } = ctx, v = vinculoCon(mundo, id)!, r = datos(mundo).de[id]!, manda = edadDe(mundo, persona(mundo, id)) >= 30 && azar.ocurre(0.3);
  v.papel = manda ? 'jefe' : 'trabajo';
  delete v.distante;
  r.trabajo = mundo.anio;
  colocar(ctx, id, { empresa, manda });
  apuntarHito(mundo, id, `Volvisteis a coincidir en ${empresa}`);
  nota(ctx, manda ? `Primer día en ${empresa}. Se abre la puerta del despacho y sale {persona}, tu rival de siempre. Es quien manda.` : `Primer día en ${empresa}. En la mesa de enfrente está {persona}, tu rival de siempre. Ninguno de los dos ha dicho buenos días.`, manda ? -9 : -6, id);
}

export const rivales: Sistema = {
  id: 'rivales',
  propio: true,
  iniciar: ({ mundo }) => void (mundo.datos.rivales = { de: {}, vistas: {} }),
  olvida({ mundo }, id) { delete mundo.datos.rivales?.de[id]; },

  anual(real) {
    const { mundo } = real, yo = protagonista(mundo);
    if (yo.fallecimiento || edadDe(mundo, yo) < 12) return;
    const d = datos(mundo), ctx = aparte(real, 'rivales'), { azar } = ctx;
    for (const [id, r] of Object.entries(d.de)) {
      const p = mundo.personas[id], v = vinculoCon(mundo, id);
      if (!p || !v) { delete d.de[id]; continue; }
      if (p.fallecimiento) { delete d.de[id]; nota(ctx, `Ha muerto {persona}, con quien llevabas ${Math.max(1, mundo.anio - r.desde)} años de guerra. No sabes qué hacer con lo que sientes.`, -4, id); continue; }
      if (r.odio <= 0 || v.cercania >= 45) {
        delete d.de[id]; delete v.enemistad; v.cercania = Math.max(v.cercania, 34);
        apuntarHito(mundo, id, 'Hicisteis las paces');
        nota(ctx, `Después de ${Math.max(1, mundo.anio - r.desde)} años, {persona} y tú habéis hecho las paces. A ninguno os sale bien el abrazo, pero lo habéis intentado.`, 9, id);
        continue;
      }
      // Lo de verdad no se arregla con un par de charlas: sigue ahí hasta que se habla de ello.
      v.enemistad = true;
      r.odio = limitar(r.odio - (r.trabajo ? 0 : 1.5));
      if (r.trabajo && v.papel !== 'trabajo' && v.papel !== 'jefe') delete r.trabajo;
    }
    if (tusRivales(mundo).length < MAXIMO) for (const [id, v] of Object.entries(mundo.datos.vinculos.con)) {
      const p = mundo.personas[id];
      if (!v.enemistad || d.de[id] || !p || p.fallecimiento || edadDe(mundo, p) < 12 || esFamilia(mundo, id) || (esAutoridad(v) && v.papel !== 'jefe')) continue;
      if (!azar.ocurre(limitar(0.1 + v.trato.roce / 220 + (tieneRasgo(mundo, id, 'rencoroso') ? 0.2 : 0) + (tieneRasgo(mundo, id, 'competitivo') ? 0.1 : 0) + (tieneRasgo(mundo, yo.id, 'rencoroso') ? 0.12 : 0), 0.05, 0.6))) continue;
      d.de[id] = { desde: mundo.anio, odio: Math.round(limitar(38 + v.trato.roce / 3, 30, 75)), ...((v.papel === 'trabajo' || v.papel === 'jefe') && { trabajo: mundo.anio }) };
      apuntarHito(mundo, id, 'Os convertisteis en rivales');
      nota(ctx, 'Lo tuyo con {persona} ya no es un enfado. Os vigiláis, os contestáis a través de otros y contáis los puntos: tienes un rival de por vida.', -4, id);
      break;
    }
    if (mundo.datos.justicia.condena) return;
    const empleo = mundo.datos.trabajo.empleo;
    // Con los años, también pueden contratarle donde ya trabajas tú.
    if (empleo && empleo.desde < mundo.anio && azar.ocurre(0.035)) { const id = tusRivales(mundo).find((x) => candidato(mundo, x)); if (id) { coincidir(ctx, id, empleo.empresa); return; } }
    const activos = tusRivales(mundo).filter((id) => !lejosDeTi(mundo, id));
    if (!activos.length) return;
    const id = azar.elegir(activos), r = d.de[id]!, juntos = !!r.trabajo && !!empleo;
    if (!azar.ocurre(juntos ? 0.5 : 0.24)) return;
    const l = elegirLance(ctx, juntos ? LANCES_TRABAJO : LANCES_CALLE, d.vistas, (x) => (x.id !== 'paz' || mundo.anio - r.desde >= 8) && (x.id !== 'coche' || edadDe(mundo, yo) >= 18));
    if (l) plantearLance(ctx, 'rivales', l, id);
  },

  escucha: {
    'trabajo.empieza'(real, { empresa }) {
      const { mundo } = real, ctx = aparte(real, `rival-trabajo:${empresa}`), posibles = tusRivales(mundo).filter((id) => candidato(mundo, id));
      if (posibles.length && ctx.azar.ocurre(0.3)) coincidir(ctx, ctx.azar.elegir(posibles), empresa);
    },
    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) {
      if (origen !== 'rivales') return;
      const { mundo } = ctx, res = resolverLance(ctx, [...LANCES_TRABAJO, ...LANCES_CALLE], sucesoId, opcionId), r = res?.personaId && datos(mundo).de[res.personaId];
      if (!res || !r) return;
      if (res.efectos.respeto && mundo.datos.trabajo.empleo) ctx.emitir('trabajo.rinde', { puntos: res.efectos.respeto });
      r.odio = Math.round(limitar(r.odio + (res.efectos.puntos ?? 0)));
      const v = vinculoCon(mundo, res.personaId!)!;
      if ((res.efectos.puntos ?? 0) < 0) v.cercania = Math.min(34, v.cercania + 5);
    },
  },
};
const candidato = (mundo: Mundo, id: string) => { const e = edadDe(mundo, persona(mundo, id)), v = vinculoCon(mundo, id)!; return e >= 18 && e <= 64 && !v.papel && !lejosDeTi(mundo, id); };
