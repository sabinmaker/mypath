import type { SectorBolsa } from '../bolsa';
import type { Fechado } from '../epocas';
import type { Entorno } from '../lugares/tipos';
import type { Sector } from '../oficios';

export type Ambito = 'local' | 'nacional' | 'internacional' | 'mundial';
export const AMBITOS: Record<Ambito, string> = { local: 'Local', nacional: 'Nacional', internacional: 'Internacional', mundial: 'Mundial' };
export type CategoriaNoticia = 'politica' | 'economia' | 'sociedad' | 'deportes' | 'ciencia' | 'educacion' | 'salud' | 'conflictos' | 'ambiente';
export const CATEGORIAS_NOTICIA: Record<CategoriaNoticia, string> = {
  politica: 'Política', economia: 'Economía', sociedad: 'Sociedad', deportes: 'Deportes', ciencia: 'Ciencia y tecnología', educacion: 'Educación', salud: 'Salud', conflictos: 'Conflictos', ambiente: 'Medioambiente y sucesos',
};
/** 1, corriente; 2, importante; 3, de las que se recuerdan. */
export type Nivel = 1 | 2 | 3;

/** En qué se nota lo que pasa. Los efectos de varias noticias se suman; cada sistema pregunta por el suyo. */
export interface EfectoMundo {
  /** Suma a la probabilidad de que te contraten. */
  empleo?: number;
  /** Tanto por uno que encarece o abarata. */
  viajes?: number;
  ocio?: number;
  /** Tanto por uno de más o de menos en lo que venden las empresas. */
  demanda?: number;
  /** Tanto por uno de más en los contagios. */
  contagio?: number;
  /** Puntos cada año. */
  felicidad?: number;
  salud?: number;
  energia?: number;
}
/** Una noticia puede llevar fechas y países: así entrarán los acontecimientos históricos cuando haya épocas antiguas. */
export interface FichaNoticia extends EfectoMundo, Fechado {
  id: string;
  ambito: Ambito;
  categoria: CategoriaNoticia;
  nivel: Nivel;
  /** Admiten {ciudad} y {pais}: donde ocurre, que no siempre es donde vives. */
  titulo: string;
  texto: string;
  peso: number;
  /** Años que duran sus efectos, contando el de la noticia. */
  dura: number;
  /** Años que tardan en repetirse. */
  repetirTras: number;
  /** Solo la provoca otra noticia u otro sistema, no sale por azar. */
  aviso?: true;
  /** Dos del mismo tema no coinciden ni se contradicen en poco tiempo. */
  tema?: string;
  /** Solo si la economía va bien, o si va mal. */
  si?: 'buena' | 'mala';
  entorno?: Entorno;
  /** Cómo sigue la historia: una de estas, al cabo de unos años. Lo que falta hasta 1 es que no siga. */
  luego?: { id: string; prob: number; tras: [number, number] }[];
  /** Empujón a la economía: tipos de interés, un sector de la bolsa o una recesión. */
  golpe?: { interes?: number; sector?: SectorBolsa; fuerza?: number; recesion?: number };
  /** Hay más trabajo, o menos, en esa profesión. */
  sector?: [Sector, number];
  /** Suceso que te puede tocar por vivir allí, con su probabilidad. */
  decide?: [suceso: string, prob: number];
  /** Nadie viaja allí mientras dura. */
  cerrado?: true;
  /** No abren discotecas, conciertos ni fiestas mientras dura. */
  sinFiestas?: true;
  /** Ocurre en un país que no existe: la política delicada de otros países nunca es la de uno real. */
  inventado?: true;
  /** Los tuyos que viven allí lo pasan mal o bien. */
  vecinos?: number;
}
