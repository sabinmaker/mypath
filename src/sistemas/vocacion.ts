/** Dedicarse al arte o al espectáculo por decisión propia. Aquí está lo que comparten; cada camino tiene su archivo. */
import { VOCACIONES, type Vocacion } from '../datos/escena';
import type { Arte } from '../datos/obras';
import { edadDe, protagonista } from '../motor/consultas';
import type { Mundo } from '../motor/tipos';
import { motivoAusente } from './ausencia';
import { caracterDe, soltura } from './caracter';
import { mejorInstrumento } from './instrumentos';
import { motivoProfesion } from './normas';
import { segunGenero } from './textos';
import type { Modelo } from './modelo';
import type { Musico } from './musico';
import type { Pintor } from './pintor';

declare module '../motor/tipos' {
  interface DatosSistemas {
    escena: { /** Desde qué año vive de cada cosa. */ dedicado: Partial<Record<Vocacion, number>>; preguntado: Vocacion[]; pintor: Pintor; musico: Musico; modelo: Modelo };
  }
  interface Eventos {
    'escena.dedicar': { a: Vocacion };
    'escena.dejar': { a: Vocacion };
    /** Una obra nueva ya está en la calle, o acaba de ganar un premio. */
    'obra.estrenada': { id: number };
    'obra.premiada': { id: number };
  }
}
export const escenaInicial = (): Mundo['datos']['escena'] => ({
  dedicado: {}, preguntado: [],
  pintor: { nombre: 0, escalon: 0, desde: {}, cuadros: [], siguiente: 1, exposiciones: 0, museos: 0, vendidos: 0, ultimo: null },
  musico: { actual: null, antes: [], exitos: [] },
  modelo: { agencia: null, cache: 0, trabajos: [], imagen: null, propia: null },
});
export const seDedica = (mundo: Mundo, a: Vocacion) => mundo.datos.escena.dedicado[a] !== undefined;
/** A qué se dedica, de lo más antiguo a lo más nuevo. */
export const vocaciones = (mundo: Mundo): Vocacion[] => (Object.keys(mundo.datos.escena.dedicado) as Vocacion[]).sort((a, b) => mundo.datos.escena.dedicado[a]! - mundo.datos.escena.dedicado[b]!);
export const viveDelArte = (mundo: Mundo) => vocaciones(mundo).length > 0;
export const nombreVocacion = (mundo: Mundo, a: Vocacion) => segunGenero(VOCACIONES[a].nombre, protagonista(mundo).sexo);

/** El nivel con el que se cuenta en cada arte: el mismo que se ve en Aficiones. */
export function nivelArte(mundo: Mundo, a: Arte): number {
  const c = caracterDe(mundo, mundo.protagonistaId), { niveles } = mundo.datos.ocio, h = c.habilidades;
  switch (a) {
    case 'musico': return Math.max(mejorInstrumento(mundo)?.nivel ?? 0, h.musica ?? 0);
    case 'actor': return h.teatro ?? 0;
    case 'escritor': return h.escritura ?? 0;
    case 'artista': return h.dibujo ?? 0;
    case 'comico': return Math.max(niveles['teatro:monologos'] ?? 0, (h.teatro ?? 0) * 0.6 + c.atributos.humor * 0.4);
    case 'bailarin': return Math.max(niveles.baile ?? 0, Math.min(100, (mundo.datos.trabajo.experiencia.bailarin ?? 0) * 8));
    case 'cineasta': return soltura(c, 'ingenio');
  }
}
export function motivoNoDedicar(mundo: Mundo, a: Vocacion, decidido = false): string | null {
  const yo = protagonista(mundo), f = VOCACIONES[a], edad = edadDe(mundo, yo);
  return (yo.fallecimiento ? 'Esta vida ha terminado' : seDedica(mundo, a) ? 'Ya te dedicas a esto' : edad < f.edad ? `Podrás a los ${f.edad} años` : null) ?? motivoAusente(mundo)
    ?? (!decidido && mundo.datos.sucesos.pendiente ? 'Antes tienes que tomar la decisión pendiente' : null)
    ?? motivoProfesion(mundo, a)
    ?? (a === 'modelo' ? (mundo.datos.escena.modelo.agencia ? null : 'Antes tiene que cogerte una agencia') : a === 'cineasta' && !(mundo.datos.trabajo.experiencia.cineasta! >= 1) ? 'Hace falta un año de oficio en el cine' : Math.round(nivelArte(mundo, a)) < f.pide ? 'Te falta nivel' : null);
}
