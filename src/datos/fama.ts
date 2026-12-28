import type { Atributo } from './caracter';

export type IdActo = 'autografos' | 'solidario' | 'alfombra' | 'tele' | 'revista' | 'libro' | 'documental';
export interface FichaActo {
  nombre: string; detalle: string; energia: number;
  /** Con cuánta fama te llaman para esto. */
  desde: number;
  /** Cuántos años pasan hasta que se puede repetir. Sin él, una vez cada año. */
  cada?: number;
  porAnio?: number;
  /** De qué depende que salga bien, y lo fácil que es de partida. */
  de: Atributo[]; facil: number;
  /** Lo que sube o baja tu fama. */
  sube: number; baja: number;
  /** Lo que se dice de ti. */
  fama?: [bien: number, mal: number];
  paga?: number;
  bien: string[]; mal: string[];
}

export const ACTOS_FAMA: Record<IdActo, FichaActo> = {
  autografos: {
    nombre: 'Firma de autógrafos', detalle: 'Una mesa, un rotulador y una cola que da la vuelta a la calle', energia: 7, desde: 1, porAnio: 2, de: ['carisma'], facil: 0.68, sube: 2.5, baja: 2, fama: [1, -1],
    bien: ['Has firmado hasta quedarte sin tinta. Una niña te ha pedido que le firmes la escayola.', 'La cola llegaba a la esquina. Te has quedado una hora más para no dejar a nadie sin su firma.'],
    mal: ['Han venido once personas, y dos preguntaban por el baño. Alguien ha hecho una foto de la sala vacía.', 'Te has ido antes de tiempo y quedaba gente en la cola. Se han enfadado, y lo han contado.'],
  },
  solidario: {
    nombre: 'Acto solidario', detalle: 'Prestas tu nombre para recaudar dinero. No se cobra', energia: 8, desde: 1, de: ['carisma', 'disciplina'], facil: 0.82, sube: 2, baja: 1, fama: [4, -2],
    bien: ['Habéis recaudado el doble de lo previsto para el hospital. Has servido la cena y has fregado después.', 'Has pasado el día en el comedor social. No querías cámaras, pero alguien lo ha contado.'],
    mal: ['Solo se ha hablado de tu ropa. Del comedor social, ni una palabra.'],
  },
  alfombra: {
    nombre: 'Alfombra roja', detalle: 'Un estreno de los grandes, con cien fotógrafos gritando tu nombre', energia: 6, desde: 8, de: ['carisma'], facil: 0.55, sube: 3.5, baja: 3,
    bien: ['Tu ropa sale en todas las listas de lo mejor de la noche. Pica muchísimo, pero eso no se ve en las fotos.', 'Te has parado a bromear con los fotógrafos y las imágenes han dado la vuelta al mundo.'],
    mal: ['Te has pisado el bajo delante de cien cámaras. La foto ya tiene bigotes dibujados.', 'Has salido en la lista de los peor vestidos. En el número uno.'],
  },
  tele: {
    nombre: 'Ir a la televisión', detalle: 'Una entrevista en el programa más visto de la noche', energia: 8, desde: 5, porAnio: 2, de: ['carisma', 'humor'], facil: 0.5, sube: 4, baja: 4, fama: [1, -2], paga: 3500,
    bien: ['Has contado lo de la cabra y el plató se ha venido abajo. Mañana lo repiten.', 'La entrevista iba a durar diez minutos y ha durado cuarenta. Nadie ha cambiado de canal.'],
    mal: ['Te has quedado en blanco doce segundos. Hay un vídeo de los doce segundos.', 'Has dicho una frase sin pensar y ahora sale en todos los titulares.'],
  },
  revista: {
    nombre: 'Portada de revista', detalle: 'Un día entero de fotos para sonreír una sola vez', energia: 7, desde: 12, de: ['carisma'], facil: 0.6, sube: 3, baja: 2, paga: 6000,
    bien: ['La portada está en todos los quioscos. Tu familia ha comprado nueve.', 'Se ha agotado la revista en dos días. La foto buena ha sido la última.'],
    mal: ['Te han retocado tanto que no te reconoce ni tu familia. La gente se ha dado cuenta.'],
  },
  libro: {
    nombre: 'Escribir tus memorias', detalle: 'Tu vida, contada por ti. Lo de los demás, con cuidado', energia: 24, desde: 20, cada: 8, de: ['creatividad', 'inteligencia'], facil: 0.55, sube: 5, baja: 3, paga: 45_000,
    bien: ['Tus memorias llevan meses entre los más vendidos. Media ciudad busca quién es «el del bigote» del capítulo siete.'],
    mal: ['Tus memorias han salido y casi nadie ha pasado del capítulo dos. Los ejemplares que sobran sujetan una mesa.'],
  },
  documental: {
    nombre: 'Un documental sobre ti', detalle: 'Unas cámaras te siguen un año entero, también en zapatillas', energia: 20, desde: 35, cada: 10, de: ['carisma', 'creatividad'], facil: 0.6, sube: 7, baja: 5, fama: [2, -5], paga: 150_000,
    bien: ['El documental se ha visto en cuarenta países. Lo que más gusta es verte hacer la compra.'],
    mal: ['En el documental sales gritándole a una impresora durante cuatro minutos. Es lo único que se comenta.'],
  },
};
export const ORDEN_ACTOS = Object.keys(ACTOS_FAMA) as IdActo[];

/** Marcas inventadas que buscan a alguien conocido. `riesgo` es lo fácil que es que la campaña te deje mal. */
export interface Marca { id: string; nombre: string; que: string; desde: number; paga: number; riesgo: number; aviso?: string }
export const MARCAS: Marca[] = [
  { id: 'crujilla', nombre: 'Crujilla', que: 'Patatas fritas de bolsa', desde: 1, paga: 9000, riesgo: 0.2 },
  { id: 'colchonalia', nombre: 'Colchonalia', que: 'Colchones a domicilio', desde: 1, paga: 14_000, riesgo: 0.3 },
  { id: 'apostilla', nombre: 'Apostilla', que: 'Apuestas por el móvil', desde: 1, paga: 60_000, riesgo: 0.65, aviso: 'Paga mucho, pero a la gente no le gusta ver a famosos anunciando apuestas' },
  { id: 'dentibri', nombre: 'Dentibrí', que: 'Pasta de dientes', desde: 4, paga: 18_000, riesgo: 0.18 },
  { id: 'milagrex', nombre: 'Milagrex', que: 'Unas pastillas para adelgazar', desde: 1, paga: 80_000, riesgo: 0.75, aviso: 'Paga mucho, pero nadie ha comprobado que funcione' },
  { id: 'zarpa', nombre: 'Zarpa', que: 'Ropa y zapatillas de deporte', desde: 14, paga: 95_000, riesgo: 0.2 },
  { id: 'burbux', nombre: 'Burbux', que: 'Refrescos', desde: 18, paga: 120_000, riesgo: 0.25 },
  { id: 'ondafon', nombre: 'Ondafón', que: 'Teléfonos', desde: 25, paga: 180_000, riesgo: 0.22 },
  { id: 'cronel', nombre: 'Cronel', que: 'Relojes suizos', desde: 40, paga: 420_000, riesgo: 0.15 },
  { id: 'maisonvela', nombre: 'Maison Vela', que: 'Moda de París', desde: 50, paga: 700_000, riesgo: 0.16 },
  { id: 'aurelia', nombre: 'Aurelia', que: 'Coches de lujo', desde: 60, paga: 1_100_000, riesgo: 0.14 },
];
export const marcaPorId = (id: string) => MARCAS.find((m) => m.id === id);
export const CAMPANA = { energia: 9, porAnio: 2, sube: 3, baja: 5, edad: 16 };

/** Algo que se vende con tu nombre. */
export type TipoProducto = 'perfume' | 'ropa';
export const PRODUCTOS: Record<TipoProducto, { nombre: string; detalle: string; desde: number; cuesta: number; vende: number; energia: number }> = {
  perfume: { nombre: 'Un perfume con tu nombre', detalle: 'Hueles cuarenta frascos y eliges uno', desde: 40, cuesta: 60_000, vende: 170_000, energia: 14 },
  ropa: { nombre: 'Una línea de ropa con tu nombre', detalle: 'Doce prendas, tu firma en la etiqueta', desde: 45, cuesta: 90_000, vende: 230_000, energia: 16 },
};

/** Lleva tus contratos: consigue más dinero y se queda una parte. */
export const REPRESENTANTE = { desde: 5, parte: 0.15, mejora: 1.35, ayuda: 0.09 };

export interface Rumor { id: string; texto: string; /** Si es verdad, desmentirlo es peligroso. */ cierto: number }
export const RUMORES: Rumor[] = [
  { id: 'nariz', texto: 'Una revista asegura que te has operado la nariz tres veces.', cierto: 0.2 },
  { id: 'pelea', texto: 'Dicen que echaste a un camarero de su propio restaurante.', cierto: 0.4 },
  { id: 'arruinado', texto: 'Se comenta que te has arruinado y vives en una caravana.', cierto: 0.1 },
  { id: 'romance', texto: 'Han publicado una foto borrosa tuya con alguien. Solo se distingue un codo.', cierto: 0.45 },
  { id: 'manias', texto: 'Cuentan que en los camerinos pides solo gominolas azules, y que las cuentas.', cierto: 0.5 },
  { id: 'doble', texto: 'Hay quien jura que desde hace años te sustituye un doble.', cierto: 0 },
  { id: 'copia', texto: 'Alguien asegura que tu mejor idea se la copiaste.', cierto: 0.35 },
  { id: 'hotel', texto: 'Dicen que dejaste la habitación de un hotel hecha un desastre.', cierto: 0.45 },
];
export type Respuesta = 'desmentir' | 'reirte' | 'callar' | 'demandar';
export const RESPUESTAS: Record<Respuesta, { nombre: string; detalle: string }> = {
  desmentir: { nombre: 'Desmentirlo', detalle: 'Funciona si no es verdad. Si lo es, se acaba sabiendo' },
  reirte: { nombre: 'Reírte de ello', detalle: 'Necesita sentido del humor' },
  callar: { nombre: 'No decir nada', detalle: 'Suele apagarse solo, con algún rasguño' },
  demandar: { nombre: 'Poner una demanda', detalle: 'Cara y lenta. Si ganas, te indemnizan' },
};
