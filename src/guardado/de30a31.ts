/** Las cosas de valor se gastan con los años. A lo que ya tenías se le calcula por el tiempo que lleva contigo. */
export function de30a31(mundo: any): any {
  for (const o of mundo.datos.bienes?.objetos ?? []) o.estado ??= Math.max(45, Math.round(100 - Math.max(0, mundo.anio - o.desde) * 2.5));
  // A quien dejaste de llevar teniendo un negocio le faltaba el oficio, y su vida no podía seguir.
  for (const t of Object.values<any>(mundo.datos.ocupaciones?.de ?? {})) if (t.empleo?.estado === 'trabaja') t.empleo.oficio ??= t.plan?.nivel === 'sin' ? 'limpiador' : 'comercial';
  return mundo;
}
