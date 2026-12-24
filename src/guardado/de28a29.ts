/** El testamento pasa de una sola persona a un reparto. Quien lo tenía hecho lo conserva igual. */
export function de28a29(mundo: any): any {
  const h = mundo.datos.herencias;
  if (h.testamento) h.testamento = { partes: [{ para: h.testamento.para, parte: 100 }], cosas: {}, anio: h.testamento.anio, contado: false };
  h.lectura = [];
  h.pleitos = [];
  return mundo;
}
