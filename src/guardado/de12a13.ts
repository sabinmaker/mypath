import { completarVida } from '../sistemas/allegados';
import { caracterRecordado } from '../sistemas/pasado';

/** De la pareja y los hijos de tus conocidos solo se guardaba cuántos eran: ahora se sabe quiénes son. */
export function de12a13(mundo: any): any {
  const { datos, personas } = mundo, { gente, hitos } = datos.pasado;
  const poner = (id: string, p: any, v: any, atraccion: any) => {
    if (!v?.vida) return;
    const anio = p.fallecimiento?.anio ?? mundo.anio, nacidos = (hitos[id] ?? []).filter((h: any) => /^Tuvo su \S+ hijo$/.test(h.texto)).map((h: any) => h.anio);
    completarVida(p, v.vida, anio, atraccion ?? (p.sexo === 'hombre' ? 'mujeres' : 'hombres'), nacidos.length === v.vida.hijos && nacidos.length ? { nacidos } : {});
  };
  for (const [id, v] of Object.entries(datos.vinculos.con)) poner(id, personas[id], v, datos.caracter[id]?.atraccion);
  for (const [id, r] of Object.entries<any>(gente)) poner(id, r.p, r.v, r.detalle ? caracterRecordado(r).atraccion : null);
  return mundo;
}
