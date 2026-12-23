/** Vida en prisión, banda, vecinos y demandas. Los vecinos llegan solos al pasar el primer año. */
export function de25a26(mundo: any): any {
  mundo.datos.prision = { respeto: 25, companero: null, enemigo: null, plan: 0, recurrida: false, vistas: {}, fuga: null };
  mundo.datos.banda = { actual: null, encargo: null, vistas: {}, antes: [], intento: null };
  mundo.datos.vecinos = { casa: null, de: {}, vistas: {} };
  mundo.datos.demandas = { tuyas: [], contraTi: null, historial: [], siguiente: 1 };
  return mundo;
}
