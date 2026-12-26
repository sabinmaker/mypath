/** Las peleas: cómo y dónde se pega. Se cuentan en una frase y siempre salen caras. */
export type Zona = 'cara' | 'hombro' | 'pecho' | 'barriga' | 'brazo' | 'espalda' | 'trasero' | 'pierna';
export interface Golpe { nombre: string; zonas: Zona[]; dano: number; /** Lo que ayuda a no salir perdiendo. */ ventaja: number; edad?: number; cuenta: string }

export const GOLPES = {
  punetazo: { nombre: 'Un puñetazo', zonas: ['cara', 'barriga', 'brazo', 'hombro'], dano: 2, ventaja: 0.05, cuenta: 'Le has dado un puñetazo' },
  patada: { nombre: 'Una patada', zonas: ['pierna', 'barriga', 'trasero'], dano: 2, ventaja: 0.03, cuenta: 'Le has dado una patada' },
  rodillazo: { nombre: 'Un rodillazo', zonas: ['barriga', 'pierna'], dano: 3, ventaja: 0.06, edad: 10, cuenta: 'Le has dado un rodillazo' },
  codazo: { nombre: 'Un codazo', zonas: ['cara', 'barriga', 'brazo'], dano: 3, ventaja: 0.04, edad: 10, cuenta: 'Le has dado un codazo' },
  bofetada: { nombre: 'Una bofetada', zonas: ['cara', 'brazo'], dano: 1, ventaja: -0.02, cuenta: 'Le has dado una bofetada' },
  empujon: { nombre: 'Un empujón', zonas: ['pecho', 'espalda'], dano: 0, ventaja: 0, cuenta: 'Le has dado un empujón' },
} satisfies Record<string, Golpe>;
export type GolpeId = keyof typeof GOLPES;
export const golpe = (id: string): Golpe => GOLPES[id as GolpeId];

export const ZONAS: Record<Zona, { nombre: string; en: string; dano: number; detalle?: string }> = {
  cara: { nombre: 'En la cara', en: 'en la cara', dano: 2, detalle: 'Se notará, y el castigo será mayor' },
  hombro: { nombre: 'En el hombro', en: 'en el hombro', dano: 0 },
  pecho: { nombre: 'En el pecho', en: 'en el pecho', dano: 0 },
  barriga: { nombre: 'En la barriga', en: 'en la barriga', dano: 1 },
  brazo: { nombre: 'En el brazo', en: 'en el brazo', dano: 0 },
  espalda: { nombre: 'Por la espalda', en: 'por la espalda', dano: 0, detalle: 'Nadie te lo va a aplaudir' },
  trasero: { nombre: 'En el trasero', en: 'en el trasero', dano: 0 },
  pierna: { nombre: 'En la pierna', en: 'en la pierna', dano: 1 },
};

/** Cada año, lo probable que es que alguien de clase te busque. Más en el colegio y el instituto, sin ser cosa de todos los años. */
export const BUSCAN = { desde: 6, colegio: 0.09, superior: 0.025 };
/** `{n}` es su nombre. */
export const MOTIVOS_PELEA = {
  colegio: [
    '{n} te ha empujado en la fila del comedor y se ha quedado mirándote.', '{n} dice que has ido contando cosas suyas, y te espera a la salida.', 'En pleno partido de recreo, {n} te ha tirado al suelo y se ha reído.',
    '{n} te ha escondido la mochila y, cuando se la has pedido, se te ha encarado.', '{n} se ha metido con tu familia delante de toda la clase.',
  ],
  superior: [
    '{n} dice que le has dejado todo el trabajo de grupo, y ha subido la voz en mitad del pasillo.', 'En una fiesta de la facultad, {n} te ha tirado la bebida encima y se te ha encarado.', '{n} cree que te has reído de su exposición, y te espera fuera del aula.',
  ],
};
