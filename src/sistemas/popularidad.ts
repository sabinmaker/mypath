/** Cuánta gente que no te conoce sabe quién eres. No es lo mismo que la reputación (lo que se dice de ti) ni que tener seguidores. */
import type { DeporteId } from '../datos/deportes/deportes';
import { edadDe, persona } from '../motor/consultas';
import type { Mundo, Sistema } from '../motor/tipos';
import { famaReal } from './corona';
import { famaObras } from './obras';
import { audienciaDe, verificadaEn } from './redes';
import { limitar } from './salud';
import { vinculoCon } from './vinculos';

declare module '../motor/tipos' {
  interface DatosSistemas {
    /** Solo figura quien tiene algo de fama. `hito`: el nivel más alto que ya se te ha anunciado. */
    popularidad: { de: Record<string, number>; hito: number };
  }
  interface Eventos { 'popularidad.cambia': { personaId: string; puntos: number } }
}

/** A partir de aquí eres una persona famosa, y a partir de aquí te conoce casi todo el mundo. */
export const CONOCIDO = 40;
export const FAMOSO = 60;
export const popularidadDe = (mundo: Mundo, id = mundo.protagonistaId): number => Math.round(mundo.datos.popularidad.de[id] ?? 0);
/** A partir de aquí se enseña la barra de fama y se abren las citas con gente famosa. */
export const tieneFama = (mundo: Mundo, id = mundo.protagonistaId): boolean => popularidadDe(mundo, id) >= CONOCIDO;
export const describirFama = (n: number) => (n >= 85 ? 'Leyenda' : n >= 60 ? 'Celebridad' : n >= 33 ? 'Mucha fama' : n ? 'Algo de fama' : 'Sin fama');
/** Lo famosa que es una persona famosa, de 1 a 100. Quien aún no lo es tiene 0: hasta entonces no se enseña nada. */
export const famaDe = (mundo: Mundo, id = mundo.protagonistaId): number => { const n = mundo.datos.popularidad.de[id] ?? 0; return Math.round(n) < CONOCIDO ? 0 : Math.max(1, Math.min(100, Math.round(((n - CONOCIDO) / (100 - CONOCIDO)) * 100))); };
/** Lo que suma la fama a una probabilidad: hasta 0,2. */
export const porFama = (mundo: Mundo) => (mundo.datos.popularidad.de[mundo.protagonistaId] ?? 0) / 500;

/** La fama que da cada puesto en los oficios que se hacen de cara al público. */
const FAMA_OFICIO: Record<string, number[]> = {
  actor: [0, 8, 38, 78], musico: [0, 8, 34, 76], comico: [2, 16, 52], locutor: [2, 10, 16], politico: [5, 14, 18, 42, 78, 80],
  futbolista: [4, 18, 44, 76], deportista: [2, 14, 38, 68],
};
/** Lo que da una audiencia: cien mil seguidores todavía no son fama; un millón, algo; diez, mucho. */
export const famaPorAudiencia = (n: number) => limitar((Math.log10(Math.max(1, n)) - 5) * 28, 0, 78);

/** Cuánta gente sigue cada deporte, de 0 a 1. */
const PUBLICO: Record<DeporteId, number> = {
  futbol: 1, baloncesto: 0.95, tenis: 0.9, automovilismo: 0.9, boxeo: 0.82, mma: 0.8, motociclismo: 0.76, golf: 0.72, ciclismo: 0.68, atletismo: 0.64, beisbol: 0.62, natacion: 0.6, rugby: 0.6, invierno: 0.56, voleibol: 0.52,
};
/** Tu fama como deportista profesional: el deporte, dónde compites y lo bueno que eres. */
export function famaDeportiva(mundo: Mundo): number {
  const { atleta: at, deportes: d } = mundo.datos, pro = at.equipo?.tipo === 'pro', solo = at.individual;
  if (!at.deporte || !(pro || (solo && solo.circuito !== 'aficionado'))) return 0;
  let donde = 0.1;
  if (pro) {
    const club = d.clubes[at.equipo!.clubId!], liga = Object.values(d.ligas).find((l) => l.equipos.includes(at.equipo!.clubId!));
    const reps = (liga?.equipos ?? []).map((id) => d.clubes[id]?.rep ?? 40), media = reps.length ? reps.reduce((n, x) => n + x, 0) / reps.length : 40;
    // Cuenta la liga y, un poco, el club: no es lo mismo el grande que el recién ascendido.
    donde = limitar(((media * 0.7 + (club?.rep ?? media) * 0.3) - 35) / 42, 0.1, 1);
  } else if (solo!.circuito === 'mayor') {
    const lista = at.deporte === 'boxeo' || at.deporte === 'mma' ? d.divisiones[`${at.deporte}-${at.peso}`]?.lista : d.circuitos[at.deporte]?.lista;
    const puesto = [...(lista ?? [])].sort((a, b) => b.pts - a.pts).findIndex((x) => x.id === 'tu') + 1;
    donde = puesto ? limitar(1 - Math.log10(puesto) / 2.4, 0.15, 1) : 0.15;
  }
  return Math.round(98 * PUBLICO[at.deporte] * (0.35 + 0.65 * limitar((at.nivel - 40) / 48, 0, 1)) * (0.25 + 0.75 * donde));
}

/** De dónde le viene la fama a alguien. */
export function motivosFama(mundo: Mundo, id: string): [texto: string, puntos: number][] {
  const soyYo = id === mundo.protagonistaId, e = soyYo ? mundo.datos.trabajo.empleo : mundo.datos.ocupaciones.de[id]?.empleo, lista: [string, number][] = [], deporte = soyYo ? famaDeportiva(mundo) : 0;
  const tabla = e && (!('estado' in e) || e.estado === 'trabaja') && e.oficio ? FAMA_OFICIO[e.oficio] : undefined, porTrabajo = tabla?.[Math.min(tabla.length - 1, e!.puesto)] ?? 0;
  if (deporte) lista.push(['Tu carrera deportiva', deporte]);
  else if (porTrabajo) lista.push(['Tu trabajo', porTrabajo]);
  const casa = famaReal(mundo, id);
  if (casa) lista.push(['La familia real', casa]);
  const obra = id === mundo.protagonistaId ? famaObras(mundo) : 0;
  if (obra >= 1) lista.push(['Tus obras', obra]);
  const { total, anios } = audienciaDe(mundo, id), redes = famaPorAudiencia(total);
  if (redes) lista.push(['Tu audiencia en redes', Math.round(redes + (redes > 12 ? Math.min(8, anios) : 0) + (verificadaEn(mundo, id) ? 4 : 0))]);
  return lista;
}
/** Adónde tiende su fama si todo sigue igual. */
export function famaPrevista(mundo: Mundo, id: string): number {
  const [mayor = 0, ...resto] = motivosFama(mundo, id).map(([, n]) => n).sort((a, b) => b - a);
  return limitar(mayor + resto.reduce((n, x) => n + x, 0) * 0.35);
}

export const popularidad: Sistema = {
  id: 'popularidad',

  iniciar: ({ mundo }) => void (mundo.datos.popularidad = { de: {}, hito: 0 }),
  olvida: ({ mundo }, id) => void delete mundo.datos.popularidad.de[id],

  /** Llega deprisa y se va despacio, pero se va si dejas de salir. */
  anual(ctx) {
    const { mundo } = ctx, d = mundo.datos.popularidad, yo = mundo.protagonistaId;
    for (const p of Object.values(mundo.personas)) {
      if (p.fallecimiento) { delete d.de[p.id]; continue; }
      const antes = d.de[p.id] ?? 0, meta = famaPrevista(mundo, p.id);
      if (!antes && !meta) continue;
      const ahora = Math.round((antes + (meta - antes) * (meta > antes ? (p.id === yo ? 0.5 : 0.4) : 0.14)) * 10) / 10;
      if (ahora < 0.5) delete d.de[p.id]; else d.de[p.id] = ahora;
      if (p.id === yo || antes >= FAMOSO || ahora < FAMOSO || edadDe(mundo, p) < 14 || (vinculoCon(mundo, p.id)?.cercania ?? 0) < 20) continue;
      ctx.emitir('diario.anotar', { texto: 'A {persona} ya <lo|la> paran por la calle. Tú sigues sabiendo cómo era antes de todo esto.', personas: [p.id], tipo: 'amistad' });
    }
    const ahora = d.de[yo] ?? 0, nivel = ahora >= FAMOSO ? 2 : ahora >= CONOCIDO ? 1 : 0;
    if (nivel <= d.hito || persona(mundo, yo).fallecimiento) return;
    d.hito = nivel;
    ctx.emitir('persona.efecto', { personaId: yo, felicidad: nivel === 2 ? 7 : 5 });
    ctx.emitir('diario.anotar', { texto: nivel === 2 ? 'Ya te conoce casi todo el mundo. Hoy has pedido un café y te lo han traído con tu nombre bien escrito.' : 'Ya eres una persona famosa. Te miraban por la calle y no llevabas nada en la cara: es que saben quién eres.', importante: true });
  },

  /** Quien hereda la partida hereda también algo del apellido. */
  continua({ mundo }, anteriorId) {
    const d = mundo.datos.popularidad, yo = mundo.protagonistaId, suya = Math.max(d.de[yo] ?? 0, Math.round((d.de[anteriorId] ?? 0) * 0.15));
    if (suya) d.de[yo] = suya;
    d.hito = suya >= FAMOSO ? 2 : suya >= CONOCIDO ? 1 : 0;
  },

  escucha: {
    'popularidad.cambia'({ mundo }, { personaId, puntos }) {
      const { de } = mundo.datos.popularidad, antes = de[personaId] ?? 0;
      // Sin una vida pública se puede sonar de algo, pero no ser famoso (D-230).
      const publico = puntos <= 0 || personaId !== mundo.protagonistaId || motivosFama(mundo, personaId).length > 0 || mundo.datos.trabajo.empleo?.oficio === 'astronauta', tope = publico ? 100 : Math.max(antes, CONOCIDO - 6);
      // Cada escalón cuesta más que el anterior.
      const ahora = Math.round(limitar(antes + puntos * (puntos > 0 ? 1 - antes / 125 : 1), 0, tope) * 10) / 10;
      if (ahora) de[personaId] = ahora; else delete de[personaId];
    },
  },
};
