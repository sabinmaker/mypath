import type { Atributo } from './caracter';

/** Lo que cambia al decidir. `persona` es la cercanía con quien sale en la escena; el resto lo aplica el sistema que la plantea. */
export type Efectos = Partial<Record<'felicidad' | 'salud' | 'dinero' | 'reputacion' | 'persona' | 'conducta' | 'respeto' | 'pena' | 'puntos' | 'lealtad' | 'amenaza' | 'riesgo' | 'demanda' | 'enemista' | 'popular' | 'secreto', number>>;
export type Fin = [texto: string, efectos: Efectos];
export interface OpcionLance {
  texto: string;
  /** Lo que cuesta, en euros de España. */
  coste?: number;
  /** Sale bien o mal según ese atributo; sin prueba, siempre pasa lo primero. */
  prueba?: [Atributo, dificultad: number];
  bien: Fin;
  mal?: Fin;
}
/** Una escena con decisión. Los textos no llevan género: valen para cualquiera. */
export interface Lance { id: string; texto: string; opciones: OpcionLance[]; /** Con quién pasa. */ con?: string; desde?: number }

export const op = (texto: string, bien: Fin, extra: Partial<Omit<OpcionLance, 'texto' | 'bien'>> = {}): OpcionLance => ({ texto, bien, ...extra });
