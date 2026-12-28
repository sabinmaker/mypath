import { AFICIONES } from '../datos/aficiones';
import { claveDeporte, clavePermiso } from '../sistemas/permisos';
import { TIENDA } from '../datos/objetos';
import { haceFalta, sirvePara } from '../datos/material';
import { objetoPorId } from '../datos/objetos';
import { VARIANTES } from '../datos/variantes';
import { mundial } from '../sistemas/lugar';

/**
 * Llegan el permiso de casa y el tener que tener lo que se usa. Lo que ya se practicaba se conserva: el permiso queda dado,
 * y quien tocaba un instrumento o iba en bici sin tenerlo recibe el más sencillo.
 */
export function de34a35(mundo: any): any {
  const { ocio, atleta, bienes, caracter } = mundo.datos, suyas = caracter[mundo.protagonistaId]?.habilidades ?? {}, de: Record<string, any> = {};
  const dar = (clave: string | null) => { if (clave) de[clave] = { anio: mundo.anio, dado: true }; };
  const falta = (aficion: string, estilo?: string) => {
    if (bienes.objetos.some((o: any) => sirvePara(objetoPorId(o.ficha), aficion, estilo))) return;
    const f = TIENDA.filter((o) => sirvePara(o, aficion, estilo)).sort((a, b) => a.precio - b.precio)[0]!, precio = mundial(mundo, f.precio);
    bienes.objetos.push({ id: bienes.siguiente++, ficha: f.id, valor: precio, compra: precio, desde: mundo.anio, estado: 100, regalo: 'antes' });
  };
  for (const { id } of AFICIONES) {
    if (id === 'musica' || !ocio.anios[id] || Math.max(ocio.niveles[id] ?? 0, suyas[id] ?? 0) < 1) continue;
    dar(clavePermiso(id, 'clases'));
    if (haceFalta(id)) falta(id);
  }
  for (const v of VARIANTES.musica!) if ((ocio.niveles[`musica:${v.id}`] ?? 0) >= 1) { dar(clavePermiso('musica', 'clases', v.id)); falta('musica', v.id); }
  if (atleta?.deporte) dar(claveDeporte(atleta.deporte));
  mundo.datos.permisos = { de, regalo: null };
  return mundo;
}
