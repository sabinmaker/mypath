/** Las noches de fiesta y la vista. Quien ya llevaba gafas las sigue necesitando. */
export function de29a30(mundo: any): any {
  const yo = mundo.protagonistaId, a = mundo.datos.aspecto[yo], gafas = [...(a?.looks ?? [])].reverse().find((l: any) => l.gafas !== undefined)?.gafas ?? a?.gafas ?? 0;
  mundo.datos.noches = { actual: null, salidas: 0 };
  mundo.datos.vista = { sin: gafas ? 45 : 95, con: gafas ? 95 : null, lentillas: false, ultima: null, prueba: null };
  return mundo;
}
