/**
 * Mundo. Las vidas anteriores siguen en España y nadie pierde nada: se apunta dónde vivían, qué idiomas hablan y su nacionalidad.
 * De la familia en la que nacieron no se sabe nada, así que queda sin decir.
 * Es independiente del resto del juego a propósito: debe seguir igual aunque los sistemas cambien.
 */
export function de7a8(mundo: any): any {
  const { datos, anio, personas, protagonistaId } = mundo;
  const yo = personas[protagonistaId], edad = (yo.fallecimiento?.anio ?? anio) - yo.nacimiento.anio;
  // El inglés del colegio, más lo que se haya practicado la afición.
  const ingles = Math.round(Math.min(90, Math.max(0, Math.min(edad, 18) - 5) * 3 + (datos.ocio.niveles?.idiomas ?? 0) * 0.5));
  datos.epoca = 'contemporanea';
  datos.cuna = { origen: null, holgura: 'normal', recuerdos: [] };
  datos.residencia = {
    nacionalidades: [yo.paisId], permiso: null, desde: yo.nacimiento.anio, idiomas: { español: 100, inglés: ingles },
    historial: [{ ciudadId: yo.ciudadId, desde: yo.nacimiento.anio }], propias: [], oferta: null, irregular: 0,
  };
  return mundo;
}
