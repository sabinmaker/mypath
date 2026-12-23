import { ciudadPorId, paisEnAnio } from '../datos/paises';
import { ACTIVOS } from '../datos/inversiones';
import { Azar } from '../motor/azar';
import { crearDirector } from '../sistemas/empresas';
import { loQueLlega } from '../sistemas/lugar';
import { mercadoInicial } from '../sistemas/mercado';

/**
 * Economía completa. Los sueldos guardados eran antes de impuestos: pasan a ser lo que llega al bolsillo, que es lo mismo que se cobraba.
 * Nadie pierde dinero, inversiones ni negocios.
 */
export function de17a18(mundo: any): any {
  const { datos: d, anio, personas, protagonistaId } = mundo, pais = (ciudadId: string) => paisEnAnio(ciudadPorId(ciudadId).paisId, anio);
  const aqui = pais(personas[protagonistaId].ciudadId), limpio = (n: number, p = aqui) => (n > 0 ? Math.round(loQueLlega(p, n)) : n);
  const cobra = (x: any, p = aqui) => { if (x?.sueldo) x.sueldo = limpio(x.sueldo, p); };

  const t = d.trabajo, a = d.atleta;
  [t.empleo, ...t.ofertas, t.enMano?.oferta, a.equipo, a.equipo?.vuelve, a.enMano, ...a.ofertas].forEach((x) => cobra(x));
  if (d.residencia.oferta) cobra(d.residencia.oferta, pais(d.residencia.oferta.ciudadId));
  t.bases = t.bases.map((n: number) => limpio(n));
  if (t.paro) t.paro.base = limpio(t.paro.base);
  if (t.jubilacion) t.jubilacion.pension = limpio(t.jubilacion.pension);
  for (const [id, x] of Object.entries<any>(d.ocupaciones.de)) if (personas[id]) cobra(x.empleo, pais(personas[id].ciudadId));

  const din = d.dinero;
  delete din.impuestos;
  // Los apuntes guardados ya iban en limpio: solo sobra el dato de lo que se llevaba Hacienda.
  if (din.cuentas) delete din.cuentas.impuestos;
  din.registro = [];
  din.credito = din.insolvencia ? 20 : 60;
  din.historial = din.historial.map((h: any) => ({ entra: 0, sale: 0, ...h }));
  din.prestamos = din.prestamos.map((p: any) => ({ inicial: p.pendiente, interes: p.a ? 0 : 0.07, ...p }));

  const m = d.mercado, nuevo = mercadoInicial(anio);
  d.mercado = { ...nuevo, ...m, estado: m.crisis ? 'crisis' : 'estabilidad', quedan: 2, bolsa: nuevo.bolsa, titulares: [] };
  const existe = new Set(ACTIVOS.map((x) => x.id)), inv = d.inversiones;
  delete inv.perdidas;
  Object.assign(inv, { realizado: 0, dividendos: 0 });
  for (const [id, p] of Object.entries<any>(inv.cartera)) if (!existe.has(id)) {
    const importe = Math.round(p.valor);
    din.efectivo += importe;
    din.movimientos.push({ concepto: 'Venta de inversiones', importe });
    delete inv.cartera[id];
  }

  Object.assign(d.empresas, { grupos: [], venta: [], candidatos: [] });
  d.empresas.tuyas = d.empresas.tuyas.map(({ socio, ...e }: any) => ({
    capital: e.puesto * (socio ? 2 : 1), ciudadId: personas[protagonistaId].ciudadId, director: null, delega: false, otras: [], deuda: null, grupo: null, rivales: 50, contrato: null, ...e,
    socios: socio ? [{ id: personas[socio] ? socio : null, nombre: personas[socio] ? `${personas[socio].nombre} ${personas[socio].apellidos}` : 'Tu antiguo socio', parte: 0.5 }] : [],
  }));
  d.herencias.negocio = null;
  d.propuestas.pedidos = {};
  d.oportunidades = { actual: null, enCurso: [], ultimo: 0 };
  if (anio - personas[protagonistaId].nacimiento.anio >= 18) { const azar = new Azar(mundo); d.empresas.candidatos = Array.from({ length: 4 }, () => crearDirector(mundo, azar)); }
  return mundo;
}
