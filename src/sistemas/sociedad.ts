import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { compatibilidad } from './caracter';
import { gemeloDe, segundoDelParto, grado, parentesco } from './parentesco';
import { apuntarHito } from './pasado';
import { limitar } from './salud';
import { AMIGO, conPapel, etiqueta, vinculoCon } from './vinculos';

/** Lo que hay entre dos personas sin contar contigo. Las parejas y el parentesco ya tienen su sitio. */
export interface Lazo {
  a: string;
  b: string;
  tipo: 'amistad' | 'rivalidad' | 'distancia';
  /** De 0 a 100. */
  fuerza: number;
  desde: number;
}
declare module '../motor/tipos' {
  interface DatosSistemas {
    sociedad: { lazos: Lazo[] };
  }
  interface Eventos {
    /** Ha cambiado la relación entre dos personas que no eres tú; `tipo` es `null` si se ha acabado. */
    'lazo.cambia': { a: string; b: string; antes: Lazo['tipo'] | null; tipo: Lazo['tipo'] | null };
    /** Una pelea por una herencia: dejan de hablarse. */
    'lazo.romper': { a: string; b: string };
  }
}

export const lazoEntre = (mundo: Mundo, a: string, b: string): Lazo | undefined => mundo.datos.sociedad.lazos.find((l) => (l.a === a && l.b === b) || (l.a === b && l.b === a));
export const lazosDe = (mundo: Mundo, id: string): { con: string; lazo: Lazo }[] => mundo.datos.sociedad.lazos.filter((l) => l.a === id || l.b === id).map((lazo) => ({ con: lazo.a === id ? lazo.b : lazo.a, lazo })).sort((x, y) => y.lazo.fuerza - x.lazo.fuerza);

const RITMO = { nace: 0.4, seTuerce: 0.012, familia: 0.018, reconcilia: 0.12, enemigos: -9, maximo: 90 };
const vive = (mundo: Mundo, id: string) => !!mundo.personas[id] && !persona(mundo, id).fallecimiento;

function cambiar(ctx: Contexto, l: Lazo, tipo: Lazo['tipo'] | null, antes: Lazo['tipo'] | null = l.tipo) {
  const d = ctx.mundo.datos.sociedad;
  if (tipo === null) d.lazos = d.lazos.filter((x) => x !== l);
  else if (!d.lazos.includes(l)) d.lazos.push(l);
  else { l.tipo = tipo; l.desde = ctx.mundo.anio; }
  ctx.emitir('lazo.cambia', { a: l.a, b: l.b, antes, tipo });
}

/** Quienes se ven a menudo acaban llevándose bien, mal o de ninguna manera. */
function conocerse(ctx: Contexto, grupo: string[]) {
  const { mundo, azar } = ctx, d = mundo.datos.sociedad;
  if (grupo.length < 2) return;
  for (let i = Math.min(3, Math.ceil(grupo.length / 6)); i > 0 && d.lazos.length < RITMO.maximo; i--) {
    const a = azar.elegir(grupo), b = azar.elegir(grupo);
    if (a === b || !azar.ocurre(RITMO.nace) || lazoEntre(mundo, a, b) || grado(mundo, a, b) || persona(mundo, a).ciudadId !== persona(mundo, b).ciudadId) continue;
    const tipo = compatibilidad(mundo, a, b) + azar.normal(9) < RITMO.enemigos ? 'rivalidad' as const : 'amistad' as const;
    cambiar(ctx, { a, b, tipo, fuerza: azar.entero(30, 52), desde: mundo.anio }, tipo, null);
  }
}

export const sociedad: Sistema = {
  id: 'sociedad',

  iniciar: ({ mundo }) => void (mundo.datos.sociedad = { lazos: [] }),
  olvida: ({ mundo: { datos: { sociedad: d } } }, id) => void (d.lazos = d.lazos.filter((l) => l.a !== id && l.b !== id)),

  anual(ctx) {
    const { mundo, azar } = ctx, d = mundo.datos.sociedad;
    for (const l of [...d.lazos]) {
      if (!vive(mundo, l.a) || !vive(mundo, l.b)) { d.lazos = d.lazos.filter((x) => x !== l); continue; }
      const encaje = compatibilidad(mundo, l.a, l.b), juntos = persona(mundo, l.a).ciudadId === persona(mundo, l.b).ciudadId;
      if (l.tipo === 'distancia') { if (azar.ocurre(RITMO.reconcilia)) cambiar(ctx, l, null); continue; }
      // Al vivir lejos se pierde el trato, para bien y para mal.
      l.fuerza = Math.round(limitar(l.fuerza + (l.tipo === 'amistad' ? encaje * 0.12 : -encaje * 0.1 - 1.5) + azar.normal(4) + (juntos ? 0.8 : -8)));
      if (l.fuerza < 12) cambiar(ctx, l, null);
      else if (l.tipo === 'amistad' && azar.ocurre(RITMO.seTuerce)) cambiar(ctx, l, 'rivalidad');
    }
    if (protagonista(mundo).fallecimiento) return;
    const amigos = Object.entries(mundo.datos.vinculos.con).filter(([id, v]) => v.cercania >= 40 && !v.distante && vive(mundo, id) && parentesco(mundo, mundo.protagonistaId, id) === null).map(([id]) => id);
    for (const grupo of [conPapel(mundo, 'clase'), conPapel(mundo, 'trabajo', 'jefe'), amigos]) conocerse(ctx, grupo);
    distanciar(ctx);
  },

  escucha: {
    'lazo.romper'({ mundo }, { a, b }) {
      const d = mundo.datos.sociedad, l = lazoEntre(mundo, a, b), [p, q] = [persona(mundo, a), persona(mundo, b)];
      if (l) { l.tipo = 'distancia'; l.desde = mundo.anio; } else d.lazos.push({ a, b, tipo: 'distancia', fuerza: 50, desde: mundo.anio });
      apuntarHito(mundo, a, `Se peleó con ${q.nombre} por una herencia`);
      apuntarHito(mundo, b, `Se peleó con ${p.nombre} por una herencia`);
    },

    'lazo.cambia'(ctx, { a, b, antes, tipo }) {
      const { mundo } = ctx, [p, q] = [persona(mundo, a), persona(mundo, b)], familia = grado(mundo, a, b) !== null;
      const [va, vb] = [vinculoCon(mundo, a), vinculoCon(mundo, b)];
      const contar = (texto: string, importante = false) => { if (va && vb) ctx.emitir('diario.anotar', { texto, tipo: familia ? 'familia' : 'amistad', personas: [a, b], menor: !importante }); };
      if (tipo === 'distancia' || antes === 'distancia') {
        const texto = tipo ? 'Se distanció de' : 'Hizo las paces con';
        apuntarHito(mundo, a, `${texto} ${q.nombre}`);
        apuntarHito(mundo, b, `${texto} ${p.nombre}`);
        return contar(`${p.nombre} y ${q.nombre} ${tipo ? 'han dejado de hablarse. En la familia nadie sabe muy bien cómo empezó' : 'han vuelto a hablarse. Nadie ha pedido perdón, pero ha bastado'}.`, true);
      }
      // De la clase o del trabajo solo te fijas en quien ya te importa.
      if (Math.max(va?.cercania ?? 0, vb?.cercania ?? 0) < AMIGO) return;
      if (tipo === 'amistad') contar(`${p.nombre} y ${q.nombre} se han hecho ${p.sexo === 'mujer' && q.sexo === 'mujer' ? 'amigas' : 'amigos'}.`);
      else if (tipo === 'rivalidad') contar(antes ? `${p.nombre} y ${q.nombre} han acabado mal y ya no se hablan.` : `${p.nombre} y ${q.nombre} no se soportan, y te toca estar en medio.`);
      else if (antes === 'rivalidad') contar(`${p.nombre} y ${q.nombre} han enterrado el hacha de guerra.`);
    },

    /** Lo que les pasa a tus amistades también te llega. */
    'pareja.avanza'(ctx, { a, b, tipo }) {
      const { mundo } = ctx, amiga = [a, b].find((id) => cercana(mundo, id));
      if (tipo !== 'matrimonio' || !amiga || mundo.protagonistaId === a || mundo.protagonistaId === b || [a, b].some((id) => parentesco(mundo, mundo.protagonistaId, id))) return;
      const otro = amiga === a ? b : a;
      ctx.emitir('diario.anotar', { texto: `tu ${etiqueta(mundo, amiga)} ${persona(mundo, amiga).nombre} se ha casado con ${persona(mundo, otro).nombre}${vinculoCon(mundo, otro) ? ', a quien también conoces' : ''}.`, tipo: 'amistad', personas: [amiga] });
    },
    'familia.nace'(ctx, { personaId }) {
      const { mundo } = ctx, p = persona(mundo, personaId), amiga = p.progenitores.find((id) => cercana(mundo, id));
      if (!amiga || vinculoCon(mundo, personaId) || segundoDelParto(p)) return;
      const otro = gemeloDe(mundo, personaId), dos = otro && `${p.sexo === 'mujer' && otro.sexo === 'mujer' ? (p.gemelo!.iguales ? 'gemelas' : 'mellizas') : p.gemelo!.iguales ? 'gemelos' : 'mellizos'}: ${p.nombre} y ${otro.nombre}`;
      ctx.emitir('diario.anotar', { texto: `tu ${etiqueta(mundo, amiga)} ${persona(mundo, amiga).nombre} ha tenido ${dos ?? `${p.sexo === 'hombre' ? 'un hijo' : 'una hija'}: ${p.nombre}`}.`, tipo: 'amistad', personas: [amiga], menor: true });
    },
    'pareja.termina'(ctx, { a, b, motivo, tipo }) {
      const { mundo } = ctx, amiga = [a, b].find((id) => mundo.personas[id] && cercana(mundo, id));
      if (motivo !== 'ruptura' || a === mundo.protagonistaId || b === mundo.protagonistaId) return;
      for (const [x, y] of [[a, b], [b, a]] as const) if (mundo.personas[x] && mundo.personas[y] && vinculoCon(mundo, x)) apuntarHito(mundo, x, `Se separó de ${persona(mundo, y).nombre}`);
      if (amiga && tipo !== 'noviazgo' && parentesco(mundo, mundo.protagonistaId, amiga) === null) ctx.emitir('diario.anotar', { texto: `tu ${etiqueta(mundo, amiga)} ${persona(mundo, amiga).nombre} se ha separado.`, tipo: 'amistad', personas: [amiga], menor: true });
    },
  },
};
const cercana = (mundo: Mundo, id: string) => { const v = vinculoCon(mundo, id); return !!v && v.cercania >= AMIGO && parentesco(mundo, mundo.protagonistaId, id) === null; };

/** De vez en cuando dos hermanos, o un padre y un hijo adulto, dejan de hablarse. */
function distanciar(ctx: Contexto) {
  const { mundo, azar } = ctx;
  if (!azar.ocurre(RITMO.familia * 2)) return;
  const adultos = Object.keys(mundo.datos.vinculos.con).filter((id) => vive(mundo, id) && edadDe(mundo, persona(mundo, id)) >= 20 && parentesco(mundo, mundo.protagonistaId, id));
  if (adultos.length < 2) return;
  const a = azar.elegir(adultos), b = adultos.find((x) => x !== a && ['1,1', '1,0', '0,1'].includes(grado(mundo, a, x)?.join() ?? '') && compatibilidad(mundo, a, x) < 2 && !lazoEntre(mundo, a, x));
  if (b) cambiar(ctx, { a, b, tipo: 'distancia', fuerza: 60, desde: mundo.anio }, 'distancia', null);
}
