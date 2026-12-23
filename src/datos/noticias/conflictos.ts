import type { EfectoMundo, Nivel } from './tipos';

/** Los países que se enfrentan no existen: ninguno real protagoniza un conflicto inventado (D-65). */
export type Zona = 'Europa' | 'América' | 'Asia' | 'África';
export const PAISES_INVENTADOS: Record<Zona, string[]> = {
  Europa: ['Valdoria', 'Brenia', 'Karstovia', 'Lutemia'], América: ['Costa Bermeja', 'Montesal', 'Tierra Parda'], Asia: ['Tamirán', 'Sunjara', 'Belukán'], África: ['Orembe', 'Tilawi', 'Nubara'],
};
export type Fase = 'tension' | 'sanciones' | 'ruptura' | 'guerra' | 'negociacion' | 'paz' | 'calma';
export interface FichaFase {
  nivel: Nivel;
  textos: [titulo: string, texto: string][];
  /** Lo que se nota en todas partes. Cerca de tu país se nota el triple. */
  efecto: EfectoMundo;
  /** Hacia dónde puede ir cada año. Sin nada, la historia ha terminado. */
  sigue: Partial<Record<Fase, number>>;
}
export const FASES: Record<Fase, FichaFase> = {
  tension: { nivel: 1, efecto: {}, sigue: { calma: 45, sanciones: 35, ruptura: 20 }, textos: [
    ['Crece la tensión entre {a} y {b}', 'Los dos se acusan de haber movido la frontera. El río, de momento, sigue en su sitio.'], ['{a} y {b} discuten por unas aguas ricas en pesca', 'Los pescadores de los dos lados llevan años saludándose. Sus gobiernos, no.']] },
  sanciones: { nivel: 2, efecto: { demanda: -0.004, viajes: 0.02 }, sigue: { ruptura: 28, negociacion: 47, sanciones: 25 }, textos: [
    ['Sanciones económicas entre {a} y {b}', 'Dejan de comprarse y venderse cosas. Algunas ya se echan de menos.'], ['{b} cierra su comercio con {a}', 'Las empresas de los dos lados buscan otros clientes con poca fe.']] },
  ruptura: { nivel: 2, efecto: { viajes: 0.04, demanda: -0.006, felicidad: -0.1 }, sigue: { guerra: 24, negociacion: 48, ruptura: 28 }, textos: [
    ['{a} y {b} rompen relaciones', 'Han cerrado las embajadas. Otros países se ofrecen a mediar.'], ['Los embajadores de {a} y {b} hacen las maletas', 'Se han despedido entre ellos con mucha educación. Los demás, no tanto.']] },
  guerra: { nivel: 3, efecto: { viajes: 0.09, demanda: -0.02, empleo: -0.01, felicidad: -0.8 }, sigue: { negociacion: 45, guerra: 55 }, textos: [
    ['Estalla un conflicto armado entre {a} y {b}', 'Miles de familias dejan sus casas. Medio mundo pide un alto el fuego.']] },
  negociacion: { nivel: 2, efecto: { viajes: 0.02 }, sigue: { paz: 62, sanciones: 13, negociacion: 25 }, textos: [
    ['{a} y {b} se sientan a negociar', 'La primera reunión duró once horas. Ocho fueron para decidir la forma de la mesa.'], ['Primer encuentro entre {a} y {b} en mucho tiempo', 'No se han dado la mano, pero han compartido el agua.']] },
  paz: { nivel: 3, efecto: { felicidad: 0.4 }, sigue: {}, textos: [
    ['{a} y {b} firman la paz', 'Han reabierto el puente que los unía. Las primeras en cruzarlo han sido dos hermanas.'], ['Acuerdo histórico entre {a} y {b}', 'Los que se fueron empiezan a volver. Alguno ha encontrado su bicicleta donde la dejó.']] },
  calma: { nivel: 1, efecto: {}, sigue: {}, textos: [['Baja la tensión entre {a} y {b}', 'Han firmado algo y han prometido leerlo.']] },
};
export const SIGUE_IGUAL: Partial<Record<Fase, [titulo: string, texto: string]>> = {
  guerra: ['El conflicto entre {a} y {b} cumple {n} años', 'Las ayudas siguen llegando y las conversaciones, no.'],
  ruptura: ['{a} y {b} siguen sin hablarse', 'Los partidos de fútbol entre los dos se juegan en un tercer país.'],
  sanciones: ['Las sanciones entre {a} y {b} se alargan', 'El contrabando de queso vive su mejor momento.'],
  negociacion: ['Las conversaciones entre {a} y {b} se atascan', 'Todos dicen que falta poco. Lo dicen desde el año pasado.'],
};
