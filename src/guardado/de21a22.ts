/** El mundo tiene su propia vida: ámbitos, archivo, conflictos, leyes y otras economías. Lo que estaba en marcha se conserva. */
const SIGUEN = new Set(['crisis', 'recuperacion', 'recesion', 'auge', 'contrataciones', 'vuelos-baratos', 'combustible', 'volcan', 'gripe', 'epidemia', 'calor', 'nevada', 'sequia', 'apagon', 'huelga', 'cultura', 'impuesto-ocio', 'robots', 'eclipse', 'lince', 'ciberataque', 'cuadro', 'acuerdo']);
const DE_TODOS = new Set(['vuelos-baratos', 'combustible', 'volcan', 'epidemia', 'acuerdo']);
export function de21a22(mundo: any): any {
  const { activas, vistas } = mundo.datos.noticias, { paisId } = mundo.personas[mundo.protagonistaId];
  mundo.datos.noticias = {
    activas: activas.filter((x: any) => SIGUEN.has(x.id)).map((x: any) => (DE_TODOS.has(x.id) ? x : { ...x, paisId })),
    vistas: Object.fromEntries(Object.entries(vistas).filter(([id]) => SIGUEN.has(id))),
    historial: [], conflictos: [], leyes: {}, viene: [], paises: {}, marcas: {},
  };
  return mundo;
}
