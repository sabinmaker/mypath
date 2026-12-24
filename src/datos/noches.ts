/** Salir de fiesta: a qué sitio, cómo se entra, cuánto se bebe y qué puede pasar. */
export type TipoNoche = 'discoteca' | 'casa' | 'verbena' | 'sala' | 'azotea' | 'universitaria' | 'gala' | 'instituto';
export interface FichaNoche {
  nombre: string;
  detalle: string;
  edad: [number, number];
  /** Entrada normal y VIP, desde los 18 años. Sin precio, se entra gratis. */
  entrada?: number;
  vip?: number;
  /** Se puede intentar entrar sin pagar o sin invitación. */
  colarse?: true;
  animo: number;
  /** Cómo se cuenta al volver. */
  donde: string;
}
export const NOCHES: Record<TipoNoche, FichaNoche> = {
  casa: { nombre: 'Fiesta en casa de alguien', detalle: 'Música baja, cocina llena', edad: [16, 60], colarse: true, animo: 3, donde: 'en una fiesta en casa de alguien' },
  verbena: { nombre: 'Fiestas del barrio', detalle: 'Orquesta y luces de colores', edad: [16, 90], animo: 2.8, donde: 'en las fiestas del barrio' },
  instituto: { nombre: 'Fiesta del instituto', detalle: 'En el gimnasio, con globos', edad: [16, 17], animo: 3.2, donde: 'en la fiesta del instituto' },
  discoteca: { nombre: 'Discoteca', detalle: 'Hasta que enciendan las luces', edad: [18, 50], entrada: 20, vip: 130, colarse: true, animo: 3.6, donde: 'en una discoteca' },
  universitaria: { nombre: 'Fiesta universitaria', detalle: 'Barata y sin sitio para sentarse', edad: [18, 28], entrada: 9, colarse: true, animo: 3.7, donde: 'en una fiesta universitaria' },
  sala: { nombre: 'Sala con música en directo', detalle: 'Un grupo que aún no conoce nadie', edad: [18, 75], entrada: 24, vip: 90, colarse: true, animo: 3.4, donde: 'en una sala con música en directo' },
  azotea: { nombre: 'Fiesta en una azotea', detalle: 'Vistas y gente muy arreglada', edad: [21, 65], entrada: 35, vip: 180, colarse: true, animo: 3.5, donde: 'en una azotea' },
  gala: { nombre: 'Fiesta de gala', detalle: 'Hay que ir de etiqueta', edad: [25, 80], entrada: 90, vip: 380, colarse: true, animo: 3.8, donde: 'en una fiesta de gala' },
};

export type Copas = 0 | 1 | 2 | 3;
export const COPAS: { nombre: string; detalle: string; coste: number; salud: number; energia: number; adiccion: number }[] = [
  { nombre: 'No beber', detalle: 'Mañana te acordarás de todo', coste: 6, salud: 0, energia: 0, adiccion: 0 },
  { nombre: 'Una o dos copas', detalle: 'Y parar ahí', coste: 16, salud: 0, energia: -1, adiccion: 0.01 },
  { nombre: 'Beber bastante', detalle: 'La mañana será larga', coste: 42, salud: -1.5, energia: -5, adiccion: 0.06 },
  { nombre: 'Beber sin freno', detalle: 'Puede acabar muy mal', coste: 75, salud: -4, energia: -11, adiccion: 0.17 },
];
/** Desde qué edad se puede beber. En los demás países, desde los 18. */
export const EDAD_BEBER: Record<string, number> = { us: 21, jp: 20, is: 20, th: 20, kr: 19, id: 21 };

/** Cómo ha ido la noche, según lo que has bebido. */
export const CIERRE: string[][] = [
  ['Has bailado sin una gota de alcohol y te has reído más que nadie.', 'Has vuelto con la cabeza clara y los pies destrozados.'],
  ['Una copa larga y muchas conversaciones cortas.', 'Has sabido parar, que también es un arte.'],
  ['De la última hora tienes una versión aproximada.', 'La cabeza te ha recordado la noche durante todo el domingo.'],
  ['Te faltan tres horas de noche y un zapato.', 'Has pasado dos días en la cama prometiendo que nunca más.'],
];
