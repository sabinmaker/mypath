/** Familia real, subastas y concursos de televisión. Las partidas anteriores empiezan sin nada de ello. */
export function de26a27(mundo: any): any {
  mundo.datos.realeza = { casa: null, renuncias: [], fuera: false, reinas: null, popularidad: 60, boda: null, vistas: {}, ultimo: '', condena: null, abolida: null };
  mundo.datos.coleccion = { lotes: [], piezas: [], puja: null, ultima: null, siguiente: 1 };
  mundo.datos.concursos = { actual: null, historial: [], usadas: [], ultima: null };
  return mundo;
}
