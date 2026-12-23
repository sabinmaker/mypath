import { tratoInicial } from '../sistemas/trato';

/** Cada relación guarda ahora confianza, respeto y lo pendiente, y la pareja y los hijos tienen sus propios datos. */
export function de13a14(mundo: any): any {
  const { datos } = mundo;
  for (const v of Object.values<any>(datos.vinculos.con)) v.trato = tratoInicial(v.cercania);
  for (const { v } of Object.values<any>(datos.pasado.gente)) if (v) v.trato = tratoInicial(v.cercania);
  datos.romance = { prometidos: null, boda: null, acuerdo: { gastos: 'proporcional', tareas: 'mitad' }, separados: null, tuya: null, suya: null, bloqueados: [] };
  datos.descendencia = { embarazo: null, adopcion: null, reintento: 0, custodia: {}, crianza: {} };
  const m = datos.herencias.matrimonio;
  if (m) { m.regimen = m.separacion ? 'separacion' : 'compartidos'; delete m.separacion; }
  datos.sucesos.cola = [];
  // Esa pregunta ya no se hace después de la boda.
  if (datos.sucesos.pendiente?.sucesoId === 'regimen') datos.sucesos.pendiente = null;
  return mundo;
}
