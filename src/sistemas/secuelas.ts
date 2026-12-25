/** Lo que trae un delito, de vez en cuando: unas veces en el momento y otras, años después. */
import { SECUELAS, type Delito } from '../datos/justicia';
import { SUCESOS_DELITO } from '../datos/sucesos/delitos';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo } from '../motor/tipos';
import type { Caso } from './justicia';
import { esMiPareja, vinculoCon } from './vinculos';
import { puedeOcurrir } from './sucesos';

type Encaja = (c: Caso, d: Delito, mundo: Mundo) => number;
const VICTIMA = new Set(['del-sospecha', 'del-venganza', 'del-amigos', 'del-desahogo', 'del-carta', 'del-familia-suya']);
const CERCANO = new Set(['del-chantaje', 'del-cartel', 'del-orgullo']);
const es = (d: Delito, ...que: Delito['categoria'][]) => que.includes(d.categoria);
/** Lo que daña a una persona no admite bromas. */
const serio = (d: Delito) => !!d.personal && d.gravedad > 1;
const ENCAJA: Record<string, Encaja> = {
  // Quien ya sabe que fuiste tú no pregunta: responde.
  'del-sospecha': (c) => (c.sabe ? 0 : 4), 'del-desahogo': (c) => (c.sabe ? 0 : 3),
  'del-venganza': (c, _, m) => (c.sabe ? (vinculoCon(m, c.victimaId!)?.enemistad ? 5 : 2) : 0), 'del-amigos': (c, d) => (c.sabe && d.gravedad > 1 ? 3 : 0), 'del-carta': (c) => (c.sabe ? 3 : 0), 'del-familia-suya': (c, d) => (c.sabe && serio(d) ? 3 : 0),
  'del-chantaje': (_, d) => (d.id === 'homicidio' ? 2.5 : d.gravedad > 1 ? 1 : 0), 'del-cartel': (_, d) => (d.gravedad > 1 ? 0.8 : 0), 'del-orgullo': (_, d) => (serio(d) ? 0 : 0.6),
  'del-agentes': (c) => c.pruebas / 45, 'del-imagen': (_, d) => (es(d, 'robos', 'atracos') ? 1.4 : 0), 'del-inocente': (_, d) => (d.gravedad > 1 && !es(d, 'empresas', 'sustancias') ? 0.7 : 0),
  'del-ingreso': (c, d) => (c.ganado > 0 && d.gravedad > 1 ? 1.4 : 0), 'del-testigo': (_, d) => (es(d, 'economicos', 'estafas', 'empresas') ? 0 : 0.9),
  'del-familia-venganza': (_, d) => (d.id === 'homicidio' ? 3 : 0), 'del-fotos': (_, d) => (['casa', 'cartera', 'paquetes'].includes(d.id) ? 2 : 0), 'del-sillita': (_, d) => (d.id === 'coche' ? 3 : 0),
  'del-imitador': (_, d) => (es(d, 'robos', 'atracos', 'estafas') ? 0.7 : 0), 'del-propuesta': (_, d) => (es(d, 'robos', 'atracos', 'sustancias', 'economicos') ? 0.8 : 0),
  'del-arreglo': (_, d) => (es(d, 'propiedad') ? 3 : 0), 'del-estafados': (_, d) => (es(d, 'estafas') ? 2 : 0), 'del-documental': (_, d) => (['atraco', 'museo', 'furgon', 'casino', 'joyeria'].includes(d.id) ? 1.4 : 0),
};

/** Alguien de tu entorno que podría haberse enterado y que no es la víctima. */
const cercanos = (mundo: Mundo, c: Caso) => Object.entries(mundo.datos.vinculos.con)
  .filter(([id, v]) => id !== c.victimaId && !v.distante && !v.enemistad && v.cercania >= 25 && !esMiPareja(mundo, id) && !persona(mundo, id).fallecimiento && edadDe(mundo, persona(mundo, id)) >= 18).map(([id]) => id);

/** Lo que podría pasar por ese delito, con su peso. */
export function secuelasPosibles(mundo: Mundo, c: Caso, d: Delito) {
  const victima = c.victimaId && mundo.personas[c.victimaId] && !persona(mundo, c.victimaId).fallecimiento ? c.victimaId : null, gente = cercanos(mundo, c);
  return SUCESOS_DELITO.filter((s) => (VICTIMA.has(s.id) ? !!victima : !CERCANO.has(s.id) || gente.length > 0) && puedeOcurrir(mundo, { ...s, con: undefined }))
    .map((s) => ({ s, quienes: VICTIMA.has(s.id) ? [victima!] : CERCANO.has(s.id) ? gente : [], peso: ENCAJA[s.id]!(c, d, mundo) })).filter((x) => x.peso > 0);
}

const ultima = (mundo: Mundo) => Math.max(-Infinity, ...SUCESOS_DELITO.map((s) => mundo.datos.sucesos.vistos[s.id] ?? -Infinity));

/** No siempre pasa algo: de vez en cuando, y nunca dos seguidas. */
export function traerSecuela(ctx: Contexto, c: Caso, d: Delito, cuando: 'ya' | 'despues') {
  const { mundo, azar } = ctx;
  if (d.oculto || protagonista(mundo).fallecimiento || mundo.anio - ultima(mundo) < SECUELAS.descanso) return;
  if (!azar.ocurre(cuando === 'ya' ? (c.victimaId ? SECUELAS.conocida : SECUELAS.ya) : SECUELAS.despues)) return;
  const posibles = secuelasPosibles(mundo, c, d);
  if (!posibles.length) return;
  const { s, quienes } = azar.elegirPorPeso(posibles);
  mundo.datos.justicia.secuela = c.id;
  ctx.emitir('suceso.ahora', { suceso: s.id, ...(quienes.length && { personaId: azar.elegir(quienes) }) });
}
