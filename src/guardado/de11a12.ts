/** Lo que hace falta para que el mundo recuerde a la gente que pasa por tu vida. Nadie de los que ya estaban cambia. */
export function de11a12(mundo: any): any {
  const { datos } = mundo, { curso } = datos.estudios, { empleo } = datos.trabajo;
  datos.pasado = { gente: {}, hitos: {} };
  datos.sociedad = { lazos: [] };
  datos.sitios = { de: [], siguiente: 1 };
  datos.propuestas = { actual: null, enCurso: [], registro: [] };
  datos.linaje = { vidas: [], traspaso: null };
  datos.estudios.centros = curso ? [{ nombre: curso.centro.nombre, etapa: curso.etapa, tipo: curso.centro.tipo, desde: mundo.anio - curso.anio + 1 }] : [];
  // De quienes tienes ahora cerca se sabe dónde os conocisteis; de los demás ya no.
  for (const v of Object.values<any>(datos.vinculos.con)) {
    const donde = v.papel === 'clase' || v.papel === 'profesor' ? curso?.centro.nombre : v.papel ? empleo?.empresa : undefined;
    if (donde) v.conoces = { donde, papel: v.papel };
  }
  return mundo;
}
