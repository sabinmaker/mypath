/**
 * El servicio militar obligatorio de cada país a finales de 2026, simplificado. Fuentes y lo que no está confirmado, en
 * docs/DECISIONES.md (D-70). Donde existe en la ley pero no se llama a nadie, no aparece.
 */
export interface ServicioObligatorio {
  meses: number;
  /** Meses para las mujeres. Sin este dato, solo se llama a los hombres. */
  ellas?: number;
  /** A qué edad llaman. Sin dato, 18. */
  edad?: number;
  /** Parte de los jóvenes a la que se llama de verdad, de 0 a 1. */
  sorteo?: number;
  sorteoEllas?: number;
  /** Se puede hacer un servicio civil en su lugar. */
  civil?: true;
  /** Dura lo que decida el Gobierno, no lo que dice la ley. */
  indefinido?: true;
}
const s = (meses: number, extra: Omit<ServicioObligatorio, 'meses'> = {}): ServicioObligatorio => ({ meses, ...extra });

export const SERVICIO_DE: Record<string, ServicioObligatorio> = {
  // Europa y Cáucaso
  at: s(6, { civil: true }), ch: s(8, { civil: true, sorteo: 0.65 }), cy: s(14, { civil: true }), dk: s(11, { ellas: 11, sorteo: 0.12, sorteoEllas: 0.06, civil: true }), ee: s(10, { civil: true, sorteo: 0.6 }),
  fi: s(8, { civil: true, sorteo: 0.8 }), gr: s(12, { civil: true, sorteo: 0.9 }), hr: s(2), lt: s(9, { civil: true, sorteo: 0.25 }), lv: s(11, { civil: true, sorteo: 0.25 }),
  no: s(15, { ellas: 15, sorteo: 0.18, sorteoEllas: 0.09, civil: true }), se: s(10, { ellas: 10, sorteo: 0.1, sorteoEllas: 0.04, civil: true }),
  by: s(18, { civil: true, sorteo: 0.6 }), ru: s(12, { civil: true, sorteo: 0.5 }), ua: s(3), am: s(24, { civil: true }), az: s(18), ge: s(9, { sorteo: 0.4 }),
  // Asia
  tr: s(6, { edad: 20 }), il: s(32, { ellas: 24, sorteo: 0.8, sorteoEllas: 0.6 }), ir: s(22), kw: s(12), qa: s(12), ae: s(16), kp: s(120, { ellas: 84, edad: 17, sorteo: 0.85, sorteoEllas: 0.2 }),
  kr: s(18, { edad: 19, civil: true, sorteo: 0.9 }), sg: s(24), tw: s(12), th: s(24, { edad: 21, sorteo: 0.25 }), vn: s(24, { sorteo: 0.15 }), kh: s(18, { sorteo: 0.2 }), la: s(18, { sorteo: 0.3 }), mm: s(24, { sorteo: 0.25 }),
  mn: s(12, { sorteo: 0.4 }), kz: s(12, { sorteo: 0.25 }), kg: s(12, { sorteo: 0.4 }), tj: s(24, { sorteo: 0.4 }), tm: s(24), uz: s(12, { sorteo: 0.3 }), my: s(2, { sorteo: 0.3 }),
  // África
  dz: s(12, { edad: 19 }), eg: s(14, { sorteo: 0.6 }), ma: s(12, { edad: 19, sorteo: 0.05 }), tn: s(12, { edad: 20, sorteo: 0.3 }), er: s(18, { ellas: 18, indefinido: true }), ao: s(24, { edad: 20, sorteo: 0.3 }), cv: s(14, { sorteo: 0.3 }),
  td: s(36, { ellas: 12, edad: 20, sorteo: 0.05, sorteoEllas: 0.02 }), gq: s(24, { sorteo: 0.1 }), gw: s(24, { sorteo: 0.1 }), ml: s(24, { sorteo: 0.08 }), ne: s(24, { sorteo: 0.05 }), sn: s(24, { edad: 20, sorteo: 0.05 }), mz: s(24, { ellas: 24, sorteo: 0.1, sorteoEllas: 0.03 }),
  st: s(24, { sorteo: 0.1 }), sd: s(12, { sorteo: 0.3 }),
  // América
  br: s(12, { sorteo: 0.05 }), bo: s(12, { sorteo: 0.5 }), co: s(18, { sorteo: 0.25 }), cu: s(24), gt: s(12, { sorteo: 0.05 }), sv: s(12, { sorteo: 0.05 }), mx: s(2, { sorteo: 0.5 }), py: s(12, { civil: true, sorteo: 0.3 }),
};
/** Hasta qué edad se puede retrasar por estar estudiando, y a partir de cuál ya no llaman. */
export const EDAD_APLAZAR = 27;
/** Lo que dura en el juego el servicio que no tiene final fijado. */
export const INDEFINIDO: [number, number] = [4, 9];

/** Lo que puede contarse de un año de servicio. */
export const ANIOS_SERVICIO = [
  'Te levantas a las seis con una corneta. A mitad de año ya abres los ojos un minuto antes.',
  'Has hecho la cama ciento ochenta veces. Ninguna ha quedado como quería el sargento.',
  'Guardias, marchas y mucha espera. Has aprendido a dormir de pie.',
  'En tu habitación sois doce, de doce sitios distintos. Os prestáis los calcetines secos.',
  'Llamas a casa los domingos. Siempre preguntan si comes bien y siempre dices que sí.',
];
