export type TipoDemanda = 'despido' | 'impago' | 'medico' | 'vecino' | 'ruido' | 'accidente' | 'cliente' | 'empleado' | 'danos';
/** Pedir dinero ante un juez cuando alguien te perjudica, o que te lo pidan a ti. No son delitos. */
export const TIPOS_DEMANDA: Record<TipoDemanda, { nombre: string; texto: string; pide: [number, number]; pruebas: [number, number] }> = {
  despido: { nombre: 'Despido injusto', texto: 'Crees que no había motivo para despedirte.', pide: [5000, 26_000], pruebas: [25, 80] },
  impago: { nombre: 'Trabajo sin pagar', texto: 'Has trabajado horas que nadie te ha pagado.', pide: [1200, 8000], pruebas: [40, 90] },
  medico: { nombre: 'Error en una operación', texto: 'La operación salió mal y nadie te ha dado una explicación.', pide: [8000, 60_000], pruebas: [15, 75] },
  vecino: { nombre: 'Daños en tu casa', texto: 'El agua de su casa ha estropeado la tuya y no quiere pagarlo.', pide: [900, 7000], pruebas: [40, 85] },
  ruido: { nombre: 'Ruidos', texto: 'No te deja dormir y hablar no ha servido de nada.', pide: [400, 3000], pruebas: [20, 70] },
  accidente: { nombre: 'Accidente en un local', texto: 'Te caíste en un sitio mal cuidado y nadie se hizo cargo.', pide: [1500, 16_000], pruebas: [25, 80] },
  cliente: { nombre: 'Un cliente descontento', texto: 'Dice que lo que compró en tu negocio le ha causado un perjuicio.', pide: [1500, 18_000], pruebas: [20, 75] },
  empleado: { nombre: 'Alguien de tu empresa', texto: 'Dice que hizo horas que tu empresa no le pagó.', pide: [2000, 15_000], pruebas: [25, 85] },
  danos: { nombre: 'Daños a un vecino', texto: 'Dice que el agua de tu casa ha estropeado la suya.', pide: [700, 6000], pruebas: [30, 85] },
};
/** De menos a más: lo que pesa y lo que cuesta, en euros de España. */
export const DEFENSAS = [
  { nombre: 'Ir por tu cuenta', peso: 0, coste: 0 },
  { nombre: 'Contratar un buen abogado', peso: 0.16, coste: 1200 },
  { nombre: 'Contratar al mejor de la ciudad', peso: 0.3, coste: 4500 },
] as const;
export const DEMANDAS = { caduca: 2, gastos: 0.14, acuerdo: 0.55 };
