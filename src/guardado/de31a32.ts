import { anioConstruccion } from '../sistemas/viviendas';

/** Cada casa sabe en qué año se construyó. A las que ya había se les pone uno anterior a cuando aparecieron. */
export function de31a32(mundo: any): any {
  const v = mundo.datos.viviendas;
  for (const c of [...(v?.tuyas ?? []), ...(v?.ofertas ?? []), ...(v?.alquiler ? [v.alquiler] : []), ...Object.values<any>(mundo.datos.riqueza ?? {}).map((x) => x?.casa)]) if (c) c.construida ??= anioConstruccion(c, c.desde ?? mundo.anio);
  return mundo;
}
