/** Hipotecas: tipo medio del INE en 2026 (3 %). El precio del metro cuadrado está en la ficha de cada país. */
export type TipoCasa = 'estudio' | 'piso' | 'atico' | 'duplex' | 'adosado' | 'rural' | 'chalet' | 'mansion';
export type Zona = 'centro' | 'barrio' | 'afueras';
export const CASAS: Record<TipoCasa, { nombre: string; metros: [number, number]; factor: number; peso: number; zonas: Zona[]; animo: number; /** Años que puede llevar construida. */ anios: [number, number] }> = {
  estudio: { nombre: 'Estudio', metros: [28, 42], factor: 1.12, peso: 3, zonas: ['centro', 'barrio'], animo: 0, anios: [0, 90] },
  piso: { nombre: 'Piso', metros: [55, 110], factor: 1, peso: 12, zonas: ['centro', 'barrio', 'afueras'], animo: 0.5, anios: [0, 85] },
  atico: { nombre: 'Ático', metros: [65, 120], factor: 1.22, peso: 2, zonas: ['centro', 'barrio'], animo: 1.2, anios: [0, 75] },
  duplex: { nombre: 'Dúplex', metros: [85, 150], factor: 1.08, peso: 2, zonas: ['centro', 'barrio'], animo: 1, anios: [0, 45] },
  adosado: { nombre: 'Casa adosada', metros: [105, 170], factor: 0.84, peso: 4, zonas: ['barrio', 'afueras'], animo: 1.2, anios: [0, 60] },
  rural: { nombre: 'Casa de campo', metros: [90, 220], factor: 0.62, peso: 2, zonas: ['afueras'], animo: 1.4, anios: [12, 160] },
  chalet: { nombre: 'Chalet', metros: [160, 340], factor: 0.9, peso: 2, zonas: ['afueras'], animo: 1.8, anios: [0, 70] },
  mansion: { nombre: 'Mansión', metros: [380, 900], factor: 1.3, peso: 1, zonas: ['afueras', 'barrio'], animo: 3, anios: [5, 180] },
};
export const ZONAS: Record<Zona, { nombre: string; factor: number }> = {
  centro: { nombre: 'en el centro', factor: 1.2 }, barrio: { nombre: 'en un barrio tranquilo', factor: 0.95 }, afueras: { nombre: 'en las afueras', factor: 0.78 },
};

/** Euros por metro que resta cada punto de deterioro, y lo que cuesta recuperarlo: reformar para revender nunca sale gratis. */
export const VALOR_ESTADO = 9;
export const COSTE_ESTADO = 10.5;
export const REFORMAS = {
  repaso: { nombre: 'Pintar y arreglar', hasta: 72 },
  integral: { nombre: 'Reforma integral', hasta: 96 },
} as const;
export type Reforma = keyof typeof REFORMAS;

/** Agencia, notaría y registro al comprar; agencia y trámites al vender. */
export const GASTOS_COMPRA = 0.05;
export const GASTOS_VENTA = 0.04;
export const ENTRADAS = [0.2, 0.4, 0.6, 1];
export const PLAZOS = [15, 20, 25, 30];
export const MAXIMO_CASAS = 6;
