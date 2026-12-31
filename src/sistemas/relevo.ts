/** Dejas de llevar a alguien que sigue vivo: desde entonces tiene casa, dinero, trabajo y amistades como cualquier otra persona del mundo. */
import { RANGO, tituloPorId, type Nivel } from '../datos/titulos';
import { edadDe } from '../motor/consultas';
import type { Mundo, Persona } from '../motor/tipos';
import { tuProfesion } from './autonomo';
import { alVenderVehiculo } from './bienes';
import { patrimonioNeto } from './dinero';
import { mandas, ofertaEmpresa, parteEmpresa } from './empresas';
import { renta } from './lugar';
import type { Ocupacion } from './ocupaciones';
import { lazosDe } from './sociedad';
import { FRACCION } from './trabajo';
import { creceDesde, hogar, tuParte, valorCasa } from './viviendas';
import { AMIGO, vinculoCon } from './vinculos';
import { vocaciones } from './vocacion';

const AMISTADES = 6;

function loSuyo(mundo: Mundo, yo: Persona) {
  const d = mundo.datos, casa = hogar(mundo), debeAparte = d.dinero.prestamos.reduce((n, p) => n + p.pendiente, 0);
  const coche = d.bienes.vehiculos.map((v) => ({ v, valor: alVenderVehiculo(mundo, v) })).sort((a, b) => b.valor - a.valor)[0];
  const negocio = d.empresas.tuyas.filter(mandas).map((e) => ({ e, valor: Math.round(Math.max(0, ofertaEmpresa(mundo, e)) * parteEmpresa(e)) })).sort((a, b) => b.valor - a.valor)[0];
  const enCasa = casa ? (valorCasa(mundo, casa) - (casa.hipoteca?.pendiente ?? 0)) * tuParte(casa) : 0;
  // Lo que no es su casa, su coche ni su negocio se queda en ahorros.
  const resto = Math.round(patrimonioNeto(mundo) + debeAparte - enCasa - (coche?.valor ?? 0) - (negocio?.valor ?? 0)), deudas = Math.round(debeAparte + Math.max(0, -resto));
  d.riqueza[yo.id] = {
    ahorros: Math.max(0, resto), ...(deudas > 0 && { deudas }),
    casa: casa ? { tipo: casa.tipo, metros: casa.metros, zona: casa.zona, estado: casa.estado, ciudadId: casa.ciudadId, encanto: casa.encanto, construida: casa.construida, crece: creceDesde(casa), debe: casa.hipoteca?.pendiente ?? 0 } : null,
    coche: coche ? { modelo: coche.v.modelo, edad: coche.v.edad } : null,
  };
  return negocio?.e;
}

function suTrabajo(mundo: Mundo, yo: Persona, negocio: ReturnType<typeof loSuyo>): Ocupacion {
  const { estudios, trabajo: t } = mundo.datos, edad = edadDe(mundo, yo), titulos = estudios.logros.filter((l) => !['primaria', 'eso', 'bach'].includes(l.id)).map((l) => l.id), tiene = (id: string) => estudios.logros.some((l) => l.id === id);
  const nivel = [...titulos.map((id) => tituloPorId(id).nivel), ...(tiene('bach') ? ['bach' as const] : []), ...(tiene('eso') ? ['eso' as const] : [])].reduce<Nivel>((a, b) => (RANGO[b] > RANGO[a] ? b : a), 'sin');
  const ultimo = estudios.logros.at(-1), fin = estudios.curso ? edad : Math.min(edad, Math.max(16, ultimo ? ultimo.anio - yo.nacimiento.anio : 16)), plan = { nivel, titulos, fin };
  const e = t.empleo, antes = t.historial.at(-1), cuenta = tuProfesion(mundo), desde = mundo.anio;
  if (edad < 16) return { plan, empleo: null };
  if (e) return { plan, empleo: { estado: 'trabaja', oficio: e.oficio, puesto: e.puesto, empresa: e.empresa, sueldo: Math.round(e.sueldo * FRACCION[e.jornada]), desde: e.desde } };
  // Quien trabaja tiene siempre un oficio: es a lo que volverá si el negocio cierra.
  if (negocio) return { plan, empleo: { estado: 'trabaja', oficio: antes?.oficio ?? (RANGO[nivel] >= RANGO.eso ? 'comercial' : 'limpiador'), puesto: 0, sueldo: Math.max(Math.round(negocio.cobrado), renta(mundo, 16_000)), desde: negocio.desde, empresa: negocio.nombre, propio: { tipo: negocio.tipo, nombre: negocio.nombre, desde: negocio.desde } } };
  if (cuenta?.ficha.oficios[0]) return { plan, empleo: { estado: 'trabaja', oficio: cuenta.ficha.oficios[0], puesto: 0, sueldo: Math.max(cuenta.historial.at(-1)?.neto ?? 0, renta(mundo, 14_000)), desde: cuenta.desde } };
  const [arte] = vocaciones(mundo);
  if (arte) return { plan, empleo: { estado: 'trabaja', oficio: arte, puesto: 0, sueldo: renta(mundo, 17_000), desde: mundo.datos.escena.dedicado[arte]! } };
  const oficio = antes && { oficio: antes.oficio };
  if (t.jubilacion) return { plan, empleo: { estado: 'jubilado', ...oficio, puesto: antes?.puesto ?? 0, sueldo: t.jubilacion.pension, desde: t.jubilacion.desde } };
  return { plan, empleo: { estado: 'paro', ...oficio, puesto: 0, sueldo: 0, desde } };
}

/** Justo antes de cambiar de protagonista: lo que era tuyo pasa a ser suyo. */
export function seQueda(mundo: Mundo, yo: Persona) {
  const d = mundo.datos;
  d.ocupaciones.de[yo.id] = suTrabajo(mundo, yo, loSuyo(mundo, yo));
  const cercanos = Object.entries(d.vinculos.con).filter(([id, v]) => v.cercania >= AMIGO && !v.enemistad && !v.distante && mundo.personas[id] && !mundo.personas[id]!.fallecimiento && !mundo.personas[id]!.progenitores.includes(yo.id) && !yo.progenitores.includes(id));
  for (const [id, v] of cercanos.sort(([, a], [, b]) => b.cercania - a.cercania).slice(0, AMISTADES)) {
    if (!vinculoCon(mundo, id) || lazosDe(mundo, yo.id).some((l) => l.con === id)) continue;
    d.sociedad.lazos.push({ a: yo.id, b: id, tipo: 'amistad', fuerza: Math.round(v.cercania), desde: v.desde });
  }
}
