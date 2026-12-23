/** Azar reproducible: su estado se guarda en la partida. */
export class Azar {
  constructor(private readonly estado: { azar: number }) {}

  /** Número entre 0 (incluido) y 1 (excluido). Algoritmo mulberry32. */
  decimal(): number {
    this.estado.azar = (this.estado.azar + 0x6d2b79f5) | 0;
    let t = this.estado.azar;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  entero(min: number, max: number): number {
    return min + Math.floor(this.decimal() * (max - min + 1));
  }

  ocurre(probabilidad: number): boolean {
    return this.decimal() < probabilidad;
  }

  /** Valor alrededor de 0; casi siempre entre -2 y 2 desviaciones. */
  normal(desviacion: number): number {
    const u = 1 - this.decimal();
    const v = this.decimal();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v) * desviacion;
  }

  elegir<T>(lista: readonly T[]): T {
    if (lista.length === 0) throw new Error('No se puede elegir de una lista vacía');
    return lista[Math.floor(this.decimal() * lista.length)]!;
  }

  elegirPorPeso<T extends { peso: number }>(lista: readonly T[]): T {
    if (lista.length === 0) throw new Error('No se puede elegir de una lista vacía');
    let resto = this.decimal() * lista.reduce((suma, x) => suma + x.peso, 0);
    for (const x of lista) {
      resto -= x.peso;
      if (resto < 0) return x;
    }
    return lista[lista.length - 1]!;
  }
}
