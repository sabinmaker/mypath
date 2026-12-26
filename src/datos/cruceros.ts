/** Los cruceros: adónde van, por dónde pasan y en qué camarote se duerme. Añadir uno es añadir una ficha. */
export type Camarote = 'interior' | 'exterior' | 'balcon' | 'suite' | 'lujo';
export const CAMAROTES: Record<Camarote, { nombre: string; en: string; detalle: string; /** Sobre el precio del interior. */ precio: number; animo: number; lios: number; descanso: number }> = {
  interior: { nombre: 'Interior', en: 'en un camarote interior', detalle: 'Sin ventana. Lo justo para dormir, y lo más barato', precio: 1, animo: 0.35, lios: 1.2, descanso: 0 },
  exterior: { nombre: 'Exterior', en: 'en un camarote con ventana al mar', detalle: 'Con ventana al mar', precio: 1.3, animo: 0.55, lios: 1, descanso: 1 },
  balcon: { nombre: 'Con balcón', en: 'en un camarote con balcón', detalle: 'Balcón propio para desayunar viendo el mar', precio: 1.75, animo: 0.85, lios: 0.8, descanso: 3 },
  suite: { nombre: 'Suite', en: 'en una suite', detalle: 'Salón aparte, embarque sin colas y restaurante reservado', precio: 3.2, animo: 1.15, lios: 0.6, descanso: 5 },
  lujo: { nombre: 'Suite de lujo', en: 'en la suite de lujo', detalle: 'Mayordomo, terraza con bañera y mesa con el capitán', precio: 6.5, animo: 1.45, lios: 0.4, descanso: 8 },
};
export interface FichaCrucero {
  id: string; nombre: string; /** «Has hecho un crucero… por el Caribe». */ por: string;
  /** Países en los que se baja a tierra. */
  paises: string[];
  dias: number;
  /** Por persona en camarote interior, en euros de España: traslado, camarote y comidas. */
  precio: number;
  lejos?: true;
  recuerdos: string[];
}
export const CRUCEROS: FichaCrucero[] = [
  { id: 'mediterraneo', nombre: 'Mediterráneo', por: 'por el Mediterráneo', paises: ['es', 'fr', 'it'], dias: 8, precio: 750, recuerdos: ['Has desayunado en un país y cenado en otro.', 'En Roma había ocho horas para verlo todo. Has visto una heladería, y con detalle.'] },
  { id: 'griegas', nombre: 'Islas griegas', por: 'por las islas griegas', paises: ['gr', 'tr'], dias: 8, precio: 880, recuerdos: ['Las casas blancas se veían desde el barco como si alguien hubiera derramado azúcar.', 'Has subido mil escalones para ver una puesta de sol. Volverías a subirlos.'] },
  { id: 'fiordos', nombre: 'Fiordos noruegos', por: 'por los fiordos noruegos', paises: ['no', 'dk'], dias: 9, precio: 1250, recuerdos: ['El barco ha pasado tan cerca de la montaña que te has apartado.', 'A medianoche seguía siendo de día y nadie quería irse a dormir.'] },
  { id: 'baltico', nombre: 'Capitales bálticas', por: 'por las capitales bálticas', paises: ['dk', 'se', 'fi', 'ee'], dias: 9, precio: 1200, recuerdos: ['Cuatro capitales en una semana. Las fotos ya no sabes de cuál son.', 'Has probado la sauna y el salto al agua helada de después.'] },
  { id: 'caribe', nombre: 'Caribe', por: 'por el Caribe', paises: ['do', 'jm', 'mx'], dias: 10, precio: 1700, lejos: true, recuerdos: ['El agua era de un color que las fotos no se creen.', 'Has bailado en cubierta con una orquesta que no se cansaba nunca.'] },
  { id: 'alaska', nombre: 'Alaska', por: 'por Alaska', paises: ['us', 'ca'], dias: 11, precio: 2300, lejos: true, recuerdos: ['Un trozo de glaciar ha caído al agua, y el ruido ha llegado después.', 'Una ballena ha salido justo cuando guardabas la cámara.'] },
  { id: 'nilo', nombre: 'Nilo', por: 'por el Nilo', paises: ['eg'], dias: 8, precio: 1150, recuerdos: ['Has visto templos de tres mil años desde una tumbona.', 'El río iba despacio, y al tercer día tú también.'] },
  { id: 'asia', nombre: 'Sudeste asiático', por: 'por el sudeste asiático', paises: ['sg', 'th', 'vn'], dias: 13, precio: 2400, lejos: true, recuerdos: ['Has cruzado una bahía llena de islas de piedra sin decir una palabra.', 'En cada puerto había un mercado, y en cada mercado algo que no sabías cómo se comía.'] },
  { id: 'antartida', nombre: 'Antártida', por: 'por la Antártida', paises: ['ar', 'cl'], dias: 14, precio: 8500, lejos: true, recuerdos: ['Un pingüino se te ha quedado mirando un buen rato. Tú a él también.', 'Nunca habías oído un silencio así.'] },
  { id: 'mundo', nombre: 'Vuelta al mundo', por: 'alrededor del mundo', paises: ['es', 'it', 'eg', 'in', 'sg', 'au', 'cl', 'br'], dias: 110, precio: 15500, lejos: true, recuerdos: ['Has cambiado la hora del reloj veinticuatro veces.', 'Al bajar del barco, la tierra se movía. Era costumbre.'] },
];
export const cruceroPorId = (id: string): FichaCrucero => {
  const c = CRUCEROS.find((x) => x.id === id);
  if (!c) throw new Error(`No existe el crucero ${id}`);
  return c;
};
export const PERCANCES_CRUCERO: { peso: number; texto: string; animo: number; salud?: number; dinero?: number; lesion?: boolean; en?: undefined; cama?: true }[] = [
  { peso: 3, texto: 'El mar ha estado revuelto dos noches y tu estómago también.', animo: -2, salud: -1 },
  { peso: 2, texto: 'Te has despistado con la hora y has visto zarpar el barco desde el muelle. Lo has alcanzado en el siguiente puerto.', animo: -3, dinero: 240 },
  { peso: 2, texto: 'El camarote estaba justo debajo de la pista de baile.', animo: -2, cama: true },
  { peso: 2, texto: 'Un virus ha recorrido el barco de proa a popa, y no se ha saltado tu puerta.', animo: -3, salud: -4 },
  { peso: 2, texto: 'El viento ha obligado a saltarse la escala que más ilusión te hacía.', animo: -2 },
];
export const HALLAZGOS_CRUCERO: { peso: number; texto: string; animo: number; aprende?: 'cocina' }[] = [
  { peso: 2, texto: 'Has ganado el concurso de karaoke de a bordo. Te saludaban por los pasillos.', animo: 3 },
  { peso: 2, texto: 'Unos delfines han acompañado al barco media mañana.', animo: 3 },
  { peso: 2, texto: 'Te han invitado a visitar el puente de mando.', animo: 2.5 },
  { peso: 1, texto: 'El jefe de cocina te ha enseñado a preparar su plato estrella.', animo: 2, aprende: 'cocina' },
];
