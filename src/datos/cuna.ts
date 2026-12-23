import type { Atributo } from './caracter';
import type { Pais } from './lugares/tipos';

/** La situación de la familia en la que se nace. */
export type IdOrigen = 'acomodada' | 'media' | 'trabajadora' | 'dificultades' | 'endeudada' | 'desempleo';
export interface FichaOrigen {
  nombre: string;
  /** Lo que cuenta el diario al nacer. */
  texto: string;
  /** Ingresos netos de la casa, en miles, a la altura de los sueldos de España. */
  ingresos: [min: number, max: number];
}
export const ORIGENES: Record<IdOrigen, FichaOrigen> = {
  acomodada: { nombre: 'Familia acomodada', texto: 'Has llegado a una casa donde el dinero no es un problema.', ingresos: [58, 400] },
  media: { nombre: 'Familia de clase media', texto: 'En casa se llega a fin de mes, con algún capricho en verano.', ingresos: [30, 58] },
  trabajadora: { nombre: 'Familia trabajadora', texto: 'En casa se trabaja mucho y se mira el precio de las cosas.', ingresos: [18, 34] },
  dificultades: { nombre: 'Familia con dificultades', texto: 'En casa el dinero se acaba antes que el mes.', ingresos: [0, 18] },
  endeudada: { nombre: 'Familia con deudas', texto: 'Tus padres deben dinero, y una parte de lo que ganan se va en devolverlo.', ingresos: [18, 38] },
  desempleo: { nombre: 'Padres sin trabajo', texto: 'Tus padres están buscando trabajo. Has llegado en un momento difícil.', ingresos: [0, 0] },
};

/** Lo frecuente que es cada situación. Sale de la ficha del país: pobreza, desigualdad, ayudas y paro. */
export function pesosOrigen(p: Pick<Pais, 'sueldos' | 'abanico' | 'paro' | 'ayudas'>): Record<IdOrigen, number> {
  const pobreza = 1 - Math.min(1, p.sueldos), brecha = Math.max(0, p.abanico - 1);
  return {
    acomodada: 7 + Math.max(0, p.sueldos - 1) * 2.5 + brecha * 5,
    media: 42 - pobreza * 20 - brecha * 10,
    trabajadora: 31,
    dificultades: 7 + pobreza * 20 + brecha * 14 + (1 - Math.min(1, p.ayudas)) * 3,
    endeudada: 8,
    desempleo: Math.min(18, p.paro * 0.5),
  };
}

/** Cómo se vive en casa cada año, según lo que entra y cuántos sois. */
export type Holgura = 'holgada' | 'normal' | 'justa' | 'apurada';
export interface FichaHolgura {
  nombre: string;
  detalle: string;
  /** Lo que cambia cada año de infancia. */
  animo: number;
  salud: number;
  aprende: number;
  /** Lo que ayuda o estorba en los estudios, en puntos de nota. */
  nota: number;
  /** Lo que tu familia puede pagarte por una actividad, en precios de España. */
  tope: number;
}
export const HOLGURAS: Record<Holgura, FichaHolgura> = {
  holgada: { nombre: 'Con holgura', detalle: 'Pueden pagarte clases, viajes y actividades', animo: 0.5, salud: 0.1, aprende: 0.25, nota: 0.25, tope: Infinity },
  normal: { nombre: 'Sin apuros', detalle: 'Pueden pagarte casi todas las actividades', animo: 0, salud: 0, aprende: 0, nota: 0, tope: 360 },
  justa: { nombre: 'Con lo justo', detalle: 'Hay actividades que no se pueden permitir', animo: -0.4, salud: 0, aprende: 0, nota: -0.12, tope: 160 },
  apurada: { nombre: 'Con apuros', detalle: 'Solo se pueden permitir lo que apenas cuesta dinero', animo: -1.1, salud: -0.25, aprende: -0.12, nota: -0.3, tope: 40 },
};
export const CAMBIOS_HOLGURA: Record<'mejor' | 'peor', string[]> = {
  mejor: ['En casa van mejor las cosas. Se nota en la nevera.', 'Este año en casa se respira más tranquilidad con el dinero.'],
  peor: ['En casa hay que apretarse el cinturón. Nadie lo dice, pero lo notas.', 'Este año en casa se habla de dinero en voz baja.'],
};

interface Recuerdo { edad: [number, number]; texto: string; felicidad?: number; salud?: number; atributos?: Partial<Record<Atributo, number>> }
const r = (min: number, max: number, texto: string, felicidad: number, atributos?: Recuerdo['atributos'], salud?: number): Recuerdo => ({ edad: [min, max], texto, felicidad, ...(atributos && { atributos }), ...(salud && { salud }) });
/** Lo que la situación de casa trae a la infancia. */
export const RECUERDOS: Record<Holgura, Recuerdo[]> = {
  holgada: [
    r(2, 5, 'Has tenido una habitación llena de juguetes y has preferido la caja de cartón.', 3),
    r(6, 16, 'Tus padres te han apuntado a clases particulares.', 0, { inteligencia: 1.5, disciplina: 0.5 }),
    r(7, 15, 'Has pasado el verano en un campamento con piscina y caballos.', 4, { carisma: 1.2 }),
    r(5, 17, 'Habéis hecho un viaje largo en familia. Tienes cientos de fotos en las que sales con los ojos cerrados.', 4, { inteligencia: 0.6 }),
    r(12, 17, 'Te han comprado un ordenador nuevo para estudiar. Algo has estudiado.', 3, { inteligencia: 0.8 }),
  ],
  normal: [
    r(4, 12, 'Habéis pasado unos días de vacaciones en familia. Has vuelto con arena hasta en las orejas.', 3),
    r(7, 14, 'Has ido unos días de campamento con el colegio.', 3, { carisma: 0.8 }),
    r(6, 15, 'Te han regalado una bicicleta. La primera caída ha sido el mismo día.', 3, undefined, 0.5),
  ],
  justa: [
    r(4, 14, 'Has heredado la ropa de un primo. Alguna hasta te gusta.', -1),
    r(6, 15, 'El verano ha sido de calle, manguera y bocadillo. No ha estado nada mal.', 2, { carisma: 0.8 }),
    r(8, 16, 'No has podido ir a la excursión del colegio porque era cara. Has dicho que te dolía la tripa.', -3, { disciplina: 0.5 }),
    r(12, 17, 'Tus padres han hecho horas extra para pagarte los libros. No te lo han dicho, pero lo sabes.', 0, { disciplina: 1.5 }),
  ],
  apurada: [
    r(3, 12, 'Este invierno la calefacción se ha encendido poco. Dormíais todos en la misma habitación.', -3, undefined, -1.2),
    r(7, 16, 'Has compartido los libros con un compañero de clase.', -1, { disciplina: 0.8, carisma: 0.5 }),
    r(6, 17, 'Os habéis cambiado a una casa más pequeña. Tu cama es ahora el sofá.', -4),
    r(10, 17, 'Has aprendido a hacer la compra con el dinero contado.', 0, { disciplina: 1.6 }),
    r(5, 15, 'Una vecina os ha traído la cena más de una vez. Nunca ha pedido nada a cambio.', 1, { carisma: 0.6 }),
  ],
};
