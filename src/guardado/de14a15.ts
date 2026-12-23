/** Genes, atención médica, bienestar, historial de hábitos y formación. */
export function de14a15(mundo: any): any {
  const { datos } = mundo;
  // Cada gen sale de la salud con la que ya había nacido cada persona: así dos cargas dan siempre lo mismo.
  const genes = (s: any) => { if (s) s.genes = Array.from({ length: 9 }, () => Math.round(Math.max(-2, Math.min(2, (s.constitucion ?? 0) / 5)) * 10) / 10 || 0); };
  for (const s of Object.values<any>(datos.salud)) genes(s);
  for (const r of Object.values<any>(datos.pasado.gente)) genes(r.salud);
  datos.atencion = { cobertura: 'normal', cambio: null, periodicas: false, pruebas: {}, lesiones: [], ingresos: [] };
  datos.bienestar = { cansancio: 20, cuidado: 0 };
  const h = datos.habitos;
  h.grado.higiene = 1;
  h.veces = {};
  h.historial = Object.fromEntries(Object.entries<number>(h.grado).map(([k, g]) => [k, (g - 1) * 0.6]));
  h.huella = Object.fromEntries(Object.entries<number>(h.adicciones).map(([k, n]) => [k, Math.round(n * 0.6)]));
  const e = datos.estudios;
  e.refuerzo = 0;
  e.examen = null;
  if (e.curso) e.curso.beca = e.curso.beca ? 'renta' : false;
  datos.formacion = { certificados: {} };
  return mundo;
}
