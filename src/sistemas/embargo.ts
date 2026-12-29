import { objetoPorId } from '../datos/objetos';
import { activoPorId } from '../datos/inversiones';
import { protagonista, edadDe } from '../motor/consultas';
import type { Mundo } from '../motor/tipos';
import type { Prestamo } from './dinero';
import { parteEmpresa, precioParte } from './empresas';
import { alVenderObjeto, alVenderVehiculo, valorObjeto } from './bienes';
import { precioReal } from './coleccion';
import { edadPensiones, venderInversion } from './inversiones';
import { renta } from './lugar';
import { entregarCasa } from './viviendas';

/** Vende deprisa hasta reunir lo que falta: primero lo que menos duele y, al final, tu propia casa. */
export function malvender(mundo: Mundo, falta: number): { ingresos: number; vendido: string[]; embargo: boolean } {
  const { inversiones, bienes, viviendas, trabajo } = mundo.datos;
  let ingresos = 0, embargo = false;
  const vendido = new Set<string>();
  const queda = () => ingresos < falta;
  for (const id of Object.keys(inversiones.cartera)) {
    if (!queda()) break;
    if (activoPorId(id).tipo === 'pensiones' && !trabajo.jubilacion && edadDe(mundo, protagonista(mundo)) < edadPensiones(mundo)) continue;
    ingresos += venderInversion(mundo, id, 1).neto; vendido.add('inversiones');
  }
  for (const o of [...bienes.objetos].sort((a, b) => valorObjeto(b) - valorObjeto(a))) {
    if (!queda()) break;
    if (valorObjeto(o) < renta(mundo, 400) || ['Antiguos', 'Recuerdos'].includes(objetoPorId(o.ficha).grupo)) continue;
    bienes.objetos = bienes.objetos.filter((x) => x !== o);
    ingresos += alVenderObjeto(o); vendido.add('objetos de valor');
  }
  const { coleccion, empresas } = mundo.datos;
  for (const p of [...coleccion.piezas].sort((a, b) => precioReal(b) - precioReal(a))) {
    if (!queda()) break;
    if (precioReal(p) < renta(mundo, 200)) continue;
    coleccion.piezas = coleccion.piezas.filter((x) => x !== p);
    ingresos += precioReal(p); vendido.add('tu colección');
  }
  for (const e of [...empresas.tuyas]) {
    if (!queda()) break;
    const paga = precioParte(mundo, e, parteEmpresa(e), 0.8);
    if (paga < renta(mundo, 1000)) continue;
    empresas.tuyas = empresas.tuyas.filter((x) => x !== e);
    empresas.pasadas.push({ nombre: e.nombre, tipo: e.tipo, desde: e.desde, hasta: mundo.anio, fin: 'venta' });
    ingresos += paga; vendido.add(e.nombre);
  }
  for (const v of [...viviendas.tuyas].filter((x) => x.uso !== 'hogar')) {
    if (!queda()) break;
    const venta = entregarCasa(mundo, v, 0.88);
    ingresos += venta.tuyo; vendido.add('una casa');
  }
  if (falta > renta(mundo, 6000)) for (const v of [...bienes.vehiculos].sort((a, b) => alVenderVehiculo(mundo, b) - alVenderVehiculo(mundo, a))) {
    if (!queda()) break;
    if (alVenderVehiculo(mundo, v) < renta(mundo, 1500)) continue;
    bienes.vehiculos = bienes.vehiculos.filter((x) => x !== v);
    ingresos += alVenderVehiculo(mundo, v); vendido.add('un vehículo');
  }
  const casa = viviendas.tuyas.find((v) => v.uso === 'hogar');
  if (casa && falta - ingresos > renta(mundo, 9000)) {
    const venta = entregarCasa(mundo, casa, 0.78);
    ingresos += venta.tuyo; vendido.add('tu casa'); embargo = true;
  }
  return { ingresos, vendido: [...vendido], embargo };
}

/** Lo que se lleva un juzgado para pagar préstamos: antes que nada, el vehículo que se estaba pagando. */
export function devolver(mundo: Mundo, prestamos: Prestamo[]): { vendido: string[]; pagado: number; sobra: number } {
  const { bienes } = mundo.datos, vendido: string[] = [];
  let pagado = 0;
  const abonar = (p: Prestamo, importe: number) => { const paga = Math.min(p.pendiente, importe); p.pendiente -= paga; pagado += paga; return importe - paga; };
  let sobra = 0;
  for (const p of prestamos) {
    const v = bienes.vehiculos.find((x) => x.id === p.vehiculo);
    if (!v) continue;
    bienes.vehiculos = bienes.vehiculos.filter((x) => x !== v);
    sobra += abonar(p, alVenderVehiculo(mundo, v));
    vendido.push('el vehículo que estabas pagando');
  }
  const falta = prestamos.reduce((n, p) => n + p.pendiente, 0) - sobra;
  if (falta > 0) { const venta = malvender(mundo, falta); sobra += venta.ingresos; vendido.push(...venta.vendido); }
  for (const p of prestamos) sobra = abonar(p, sobra);
  return { vendido, pagado: Math.round(pagado), sobra: Math.round(sobra) };
}
