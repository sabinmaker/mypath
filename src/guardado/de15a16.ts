import { turnoDe } from '../datos/condiciones';
import { laboralDe } from '../datos/lugares/laboral';
import { oficioPorId } from '../datos/oficios';
import { paisPorId } from '../datos/paises';

/** Condiciones de cada puesto, carrera, trabajo por cuenta propia, ejército y política. */
export function de15a16(mundo: any): any {
  const { datos } = mundo, t = datos.trabajo, pais = paisPorId(mundo.personas[mundo.protagonistaId].paisId);
  const condiciones = (x: any) => { const o = oficioPorId(x.oficio); Object.assign(x, { horas: Math.round((o.horas ?? 40) * (laboralDe(pais).horas / 40) * 2) / 2, turno: turnoDe(o), ventajas: [] }); };
  for (const o of t.ofertas) { condiciones(o); Object.assign(o, { indefinido: false, aspirantes: 12 }); }
  if (t.empleo) { condiciones(t.empleo); Object.assign(t.empleo, { solidez: 70, avisos: 0 }); }
  Object.assign(t, { solicitudes: 0, enMano: null });
  // Quien llega con media vida trabajada ya tiene un nombre.
  const alto = Math.max(0, t.empleo?.puesto ?? 0, ...t.historial.map((h: any) => h.puesto));
  datos.carrera = { prestigio: Math.min(60, Math.round(t.cotizados * 0.7 + alto * 9)), externa: null, premios: [], aviso: null };
  datos.autonomo = { actual: null, antes: [] };
  datos.ejercito = { actual: null, antes: [], intento: null };
  // Los partidos del país se forman al pasar el primer año.
  datos.partidos = { paisId: '', lista: [], escanos: 0, gobierno: '', proximas: { local: 0, general: 0 } };
  datos.politica = { partidoId: null, desde: mundo.anio, peso: 0, apoyo: 0, cargo: null, candidatura: null, escandalo: null, cargos: [] };
  return mundo;
}
