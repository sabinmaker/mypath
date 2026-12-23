/** Las piezas que salen a subasta. Todo es inventado: ni autores ni marcas reales. */
export type TipoPieza = 'cuadro' | 'moneda' | 'reloj' | 'libro' | 'juguete' | 'instrumento' | 'cromo' | 'mueble';
export interface FichaPieza { nombre: string; precio: [number, number]; /** Cuánto se mueve su precio cada año. */ baila: number; falsa: number; piezas: string[] }
export const PIEZAS: Record<TipoPieza, FichaPieza> = {
  cuadro: { nombre: 'Cuadro', precio: [900, 90_000], baila: 0.13, falsa: 0.2, piezas: ['Marina con tormenta', 'Mujer que mira un reloj', 'Bodegón con tres limones', 'Retrato de un notario', 'La calle vacía', 'Gato sobre una silla azul', 'Paisaje sin título', 'La siesta del panadero'] },
  moneda: { nombre: 'Moneda antigua', precio: [120, 14_000], baila: 0.06, falsa: 0.16, piezas: ['Moneda de oro con un barco', 'Moneda acuñada del revés', 'Moneda de plata con dos lunas', 'Moneda de un año que no existió', 'Moneda encontrada en un pozo'] },
  reloj: { nombre: 'Reloj', precio: [400, 38_000], baila: 0.08, falsa: 0.18, piezas: ['Reloj de bolsillo de un maquinista', 'Reloj de pared con un pájaro', 'Reloj de aviador', 'Reloj que atrasa seis minutos', 'Reloj de arena de una farmacia'] },
  libro: { nombre: 'Libro raro', precio: [150, 22_000], baila: 0.06, falsa: 0.09, piezas: ['Primera edición con una errata en la portada', 'Atlas con un país de más', 'Recetario escrito a mano', 'Novela dedicada a una tal Clara', 'Tratado sobre las nubes'] },
  juguete: { nombre: 'Juguete antiguo', precio: [80, 6000], baila: 0.11, falsa: 0.08, piezas: ['Tren de hojalata', 'Oso con un solo ojo', 'Casa de muñecas con ascensor', 'Robot de cuerda sin estrenar', 'Tiovivo de madera'] },
  instrumento: { nombre: 'Instrumento', precio: [600, 75_000], baila: 0.07, falsa: 0.14, piezas: ['Violín de un taller cerrado', 'Guitarra de una gira famosa', 'Piano de barco', 'Trompeta con una abolladura célebre', 'Acordeón de nácar'] },
  cromo: { nombre: 'Cromo o cómic', precio: [60, 9000], baila: 0.17, falsa: 0.12, piezas: ['Primer número de un cómic olvidado', 'Cromo retirado por un error', 'Álbum completo sin pegar', 'Cromo que nadie conseguía', 'Tebeo con el final cambiado'] },
  mueble: { nombre: 'Mueble antiguo', precio: [350, 16_000], baila: 0.05, falsa: 0.1, piezas: ['Escritorio con un cajón secreto', 'Silla de un teatro', 'Armario de una botica', 'Biombo pintado a mano', 'Baúl que cruzó un océano'] },
};
export const EPOCAS_PIEZA = ['de hace cien años', 'de hace dos siglos', 'de los años cincuenta', 'de los años setenta', 'de fecha desconocida'];

export const SUBASTAS = {
  lotes: 5, porAnio: 4, energia: 8,
  /** Parte del valor por la que empieza la puja. */
  salida: 0.42,
  /** Cuánto sube cada puja: la normal y la que intenta espantar a los demás. */
  paso: 0.09, fuerte: 0.28,
  experto: { minimo: 70, parte: 0.03, acierta: 0.92 },
  /** Lo que cobra la casa de subastas al vender y lo que paga un marchante. */
  comision: 0.12, marchante: 0.7,
  /** Lo que vale una pieza cuando se sabe que es una copia. */
  copia: 0.04,
  exposicion: { energia: 14, piezas: 3, coste: 500 },
};
/** Lo que le puede pasar a una pieza que ya tienes. */
export const SUSTOS: Record<TipoPieza, string> = {
  cuadro: 'Una gotera ha elegido justo ese rincón de la pared: «{pieza}» ha perdido parte de su valor.',
  moneda: 'Alguien ha limpiado «{pieza}» con buena intención y pasta de dientes. Ahora brilla más y vale menos.',
  reloj: '«{pieza}» se ha parado y en la relojería han puesto una cara que ya conoces. Vale menos.',
  libro: 'La humedad se ha leído tres capítulos de «{pieza}». Vale menos.',
  juguete: 'Un niño de visita ha jugado con «{pieza}». Para eso se hizo, pero vale menos.',
  instrumento: 'A «{pieza}» le ha salido una grieta con la calefacción. Vale menos.',
  cromo: 'El sol se ha comido los colores de «{pieza}». Vale menos.',
  mueble: 'La carcoma ha encontrado «{pieza}». Vale menos.',
};
