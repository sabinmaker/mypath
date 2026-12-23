import { Azar } from '../motor/azar';

/**
 * Patrimonio. Nadie pierde nada: se añade lo que faltaba, y quien vivía en la casa de unos padres que ya murieron pasa a tenerla.
 * Es independiente del resto del juego a propósito: debe seguir igual aunque los sistemas cambien.
 */
export function de5a6(mundo: any): any {
  const azar = new Azar(mundo);
  const { datos, anio, personas, protagonistaId } = mundo;
  const yo = personas[protagonistaId];
  const edadDe = (p: any) => anio - p.nacimiento.anio;
  const edificio = (ciudadId: string) => ({ tipo: 'piso', metros: azar.entero(60, 105), zona: azar.elegir(['centro', 'barrio', 'afueras']), estado: azar.entero(40, 75), ciudadId, encanto: 1 });

  datos.mercado = { vivienda: 1, inercia: 0, interes: 0.03, crisis: false, cambio: {}, pasado: {} };
  datos.inversiones = { cartera: {}, perdidas: 0, aportado: { anio: 0, importe: 0 } };
  datos.bienes = { vehiculos: [], usados: [], objetos: [], carnets: [], examen: {}, siguiente: 1 };
  datos.empresas = { tuyas: [], siguiente: 1, pasadas: [] };
  datos.herencias = { matrimonio: null, testamento: null, espera: null, recibido: [], dejado: null };
  datos.viviendas = { tuyas: [], ofertas: [], siguiente: 1 };

  if (!yo.fallecimiento && edadDe(yo) >= 18 && datos.dinero.vivienda === 'familia' && !yo.progenitores.some((id: string) => personas[id] && !personas[id].fallecimiento)) {
    datos.viviendas.tuyas.push({ ...edificio(yo.ciudadId), id: datos.viviendas.siguiente++, compra: 150_000, reformas: 0, desde: anio, con: null, hipoteca: null, uso: 'hogar', vivida: 3, heredada: true });
    datos.dinero.vivienda = 'propia';
  }

  datos.riqueza = {};
  for (const p of Object.values<any>(personas)) {
    if (p.id === protagonistaId || p.fallecimiento) continue;
    const edad = edadDe(p), sueldo = datos.ocupaciones.de[p.id]?.empleo?.sueldo ?? 0;
    const adulto = edad >= 18, casa = adulto && edad >= 28 && azar.ocurre(Math.min(0.6, (edad - 24) * 0.022));
    datos.riqueza[p.id] = {
      ahorros: adulto ? Math.round(((sueldo || 7000) * 0.045 * Math.min(45, edad - 18) * (0.3 + azar.decimal() * 1.3)) / 100) * 100 : 0,
      casa: casa ? { ...edificio(p.ciudadId), debe: Math.max(0, 62 - edad) * 3000 } : null,
      coche: null,
    };
  }
  // Una pareja comparte casa.
  for (const x of datos.parejas) if (x.hasta === null && datos.riqueza[x.a]?.casa && datos.riqueza[x.b]?.casa) datos.riqueza[x.b].casa = null;
  const boda = datos.parejas.find((x: any) => x.hasta === null && x.tipo === 'matrimonio' && (x.a === protagonistaId || x.b === protagonistaId));
  // De los matrimonios anteriores no se sabe con cuánto empezó cada uno: se cuenta desde ahora.
  if (boda) {
    const con = boda.a === protagonistaId ? boda.b : boda.a;
    datos.herencias.matrimonio = { con, separacion: false, tuyo: Math.max(0, datos.dinero.efectivo), suyo: datos.riqueza[con]?.ahorros ?? 0 };
  }
  return mundo;
}
