import { FALTAS_MAX, sortearMomentos } from '../datos/practico';
import { azarDe } from './aparte';
import { type Pregunta, PARA_APROBAR, PREGUNTAS_EXAMEN, sortear, TEORICO, TEORICO_AGUA, TEORICO_AIRE } from '../datos/examenes';
import { tiendas } from '../datos/concesionarios';
import { CUIDADOS_OBJETO, GASTO_OBJETO, GUARDADO_GASTA, TRATO_VEHICULO, tratoDe, type CuidadoObjeto, type CuidadoVehiculo } from '../datos/cuidados';
import { enPrision } from './ausencia';
import { enLaTienda, objetoPorId, OBJETOS, TIENDA, VENTA_OBJETO, type FichaObjeto } from '../datos/objetos';
import { aparecido } from '../datos/epocas';
import { haceFalta, paraPracticar, PRESUPUESTO } from '../datos/material';
import { motivoNoPrestamo } from './dinero';
import { CARNETS, elCarnet, MAXIMO_VEHICULOS, medioDe, SEGURO, unVehiculo, VEHICULOS, vehiculoPorId, type Carnet, type FichaVehiculo, type Medio, type Seguro } from '../datos/vehiculos';
import { HABILIDADES, type Habilidad } from '../datos/caracter';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { caracterDe, porRasgos } from './caracter';
import type { Linea } from './dinero';
import { interesesDe, nombreInteres } from './preferencias';
import { COSTE } from '../datos/energia';
import { hacer, motivoNoHacer, vecesHecho, type Requisitos } from './energia';
import { aqui, factorMundial, leyesDe, mundial, paisDe, redondo, renta } from './lugar';
import { limitar } from './salud';
import { enMoneda } from './textos';
import { esFamilia, esMiPareja, vinculoCon } from './vinculos';

/** Desde cuándo está en la familia, si llegó antes de ser tuyo. */
interface EnFamilia { familia?: number }
export interface Vehiculo extends EnFamilia { id: number; modelo: string; edad: number; estado: number; seguro: Seguro; desde: number; /** Revisado y usado desde el último cumpleaños: falla menos y se conserva mejor. */ revisado?: true; movido?: true }
export interface Usado { id: number; modelo: string; edad: number; estado: number; precio: number }
export interface Objeto extends EnFamilia { id: number; ficha: string; /** Lo que valdría impecable. Lo que vale de verdad lo da `valorObjeto`. */ valor: number; compra: number; desde: number; /** De 0 a 100. */ estado: number; /** Guardado en su caja: se gasta menos, pero no se luce. */ guardado?: true; /** De quién era, si lo has heredado. */ de?: string; /** Te lo compraron en casa, o ya lo usabas de antes. */ regalo?: 'casa' | 'antes' }

declare module '../motor/tipos' {
  interface DatosSistemas {
    bienes: { vehiculos: Vehiculo[]; usados: Usado[]; objetos: Objeto[]; carnets: Carnet[]; examen: Partial<Record<Carnet, number>>; siguiente: number; /** Las preguntas del último examen, para no repetirlas. */ vistas?: string[] };
  }
  interface Eventos {
    'vehiculo.comprar': { modelo: string; usado: number | null; seguro: Seguro; /** Lo que pide prestado para comprarlo, y en cuántos años lo devuelve. */ financia?: { importe: number; plazo: number } };
    'vehiculo.vender': { id: number };
    'vehiculo.asegurar': { id: number; seguro: Seguro };
    'vehiculo.revisar': { id: number };
    'vehiculo.cuidar': { id: number; que: CuidadoVehiculo };
    /** Salir con él, a solas o con alguien. */
    'vehiculo.pasear': { id: number; con: string | null };
    /** `respuestas`: lo contestado en el teórico, en el orden de `examenTeorico`. Sin ellas, solo cuenta el práctico. */
    'carnet.examen': { carnet: Carnet; respuestas?: number[]; /** Faltas al volante. Sin ellas, el práctico se decide solo. */ faltas?: number };
    'objeto.comprar': { ficha: string };
    'objeto.vender': { id: number };
    'objeto.tirar': { id: number };
    /** Te llega un recuerdo; `de`, la persona de quien era. */
    'objeto.recibir': { ficha: string; de?: string };
    'objeto.cuidar': { id: number; que: CuidadoObjeto };
    /** Meterlo en su caja o volver a sacarlo. */
    'objeto.guardar': { id: number };
    'objeto.regalar': { id: number; personaId: string };
    /** Lo compras para esa persona y se lo das. */
    'objeto.comprarregalo': { ficha: string; personaId: string };
    /** El anillo con el que has pedido matrimonio pasa a tu pareja. */
    'objeto.entregar': { id: number; personaId: string };
  }
}

/** La ficha de un vehículo o un objeto con los precios de donde vives. */
export function vehiculoEn(mundo: Mundo, id: string) {
  const f = vehiculoPorId(id);
  return { ...f, precio: mundial(mundo, f.precio), consumo: aqui(mundo, f.consumo) };
}
export const objetoEn = (mundo: Mundo, id: string): FichaObjeto => { const f = objetoPorId(id); return { ...f, precio: mundial(mundo, f.precio) }; };
/** La edad de conducir la pone cada país: motos grandes, dos años después; ciclomotor, algo antes. */
export const edadCarnet = (mundo: Mundo, c: Carnet) => { const { conducir } = leyesDe(mundo); return c === 'B' ? conducir : c === 'A' ? conducir + 2 : c === 'AM' ? Math.min(CARNETS.AM.edad, conducir) : CARNETS[c].edad; };
/** Lo que hay este año en los concesionarios de tu ciudad. */
export const tiendasDe = (mundo: Mundo) => tiendas(mundo.semilla, protagonista(mundo).ciudadId, mundo.anio);
const enVenta = (mundo: Mundo, modelo: string) => tiendasDe(mundo).some((t) => t.modelos.includes(modelo));
export const costeCarnet = (mundo: Mundo, c: Carnet) => aqui(mundo, CARNETS[c].coste);

export function valorVehiculo(mundo: Mundo, v: Pick<Vehiculo, 'modelo' | 'edad' | 'estado'>): number {
  const f = vehiculoPorId(v.modelo), precio = f.precio * factorMundial(paisDe(mundo)), uso = 0.55 + v.estado * 0.0045;
  // Un clásico no baja con los años. Lo demás pierde de golpe al salir del concesionario y luego poco a poco; los barcos y los aviones, más despacio.
  const [sale, alAnio, fondo] = f.medio === 'agua' ? [0.88, 0.93, 0.08] : f.medio === 'aire' ? [0.9, 0.955, 0.12] : [0.86, 0.865, 0.03];
  return Math.round((precio * (f.clasico ? 0.95 : Math.max(fondo, sale * alAnio ** v.edad)) * uso) / 10) * 10;
}
const VENTA_VEHICULO = 0.9;
export const alVenderVehiculo = (mundo: Mundo, v: Vehiculo) => Math.round(valorVehiculo(mundo, v) * VENTA_VEHICULO);
/** Lo cuidado vale más: en muy mal estado pierde hasta cuatro de cada diez. */
export const valorObjeto = (o: Pick<Objeto, 'valor' | 'estado'>) => Math.max(1, Math.round(o.valor * (0.6 + o.estado * 0.004)));
/** Los años que lleva algo en tu familia, contando los de quien te lo dejó. */
export const aniosEnFamilia = (mundo: Mundo, x: { desde: number; familia?: number }) => Math.max(0, mundo.anio - (x.familia ?? x.desde));
export const alVenderObjeto = (o: Objeto) => Math.round(valorObjeto(o) * VENTA_OBJETO);
export const valorBienes = (mundo: Mundo) => mundo.datos.bienes.vehiculos.reduce((n, v) => n + valorVehiculo(mundo, v), 0) + mundo.datos.bienes.objetos.reduce((n, o) => n + valorObjeto(o), 0);

export function costeSeguro(mundo: Mundo, modelo: string, seguro: Seguro): number {
  const f = vehiculoPorId(modelo), edad = edadDe(mundo, protagonista(mundo));
  return aqui(mundo, SEGURO[f.tipo][seguro === 'todo' ? 1 : 0] * (edad < 25 && f.carnet ? 1.7 : 1) * (0.8 + Math.min(4, f.precio / 60_000) * (seguro === 'todo' ? 1 : 0.3)));
}
/** Seguro y mantenimiento de un año. */
export const costeVehiculo = (mundo: Mundo, v: Pick<Vehiculo, 'modelo' | 'seguro'>) => {
  const f = vehiculoPorId(v.modelo);
  return costeSeguro(mundo, v.modelo, v.seguro) + aqui(mundo, f.consumo + (f.carnet ? 190 + f.precio * 0.004 : 20));
};
export function lineasBienes(mundo: Mundo): Linea[] {
  const total = mundo.datos.bienes.vehiculos.reduce((n, v) => n + costeVehiculo(mundo, v), 0);
  return total ? [{ concepto: 'Vehículos', importe: -total }] : [];
}
/** Con carné y motor propio se pierde menos tiempo en ir y venir. */
export const seMueveRapido = (mundo: Mundo) => mundo.datos.bienes.vehiculos.some((v) => { const { carnet: c, medio } = vehiculoPorId(v.modelo); return medio === 'tierra' && c && mundo.datos.bienes.carnets.includes(c); });

const general = (mundo: Mundo, edad = 18): string | null =>
  protagonista(mundo).fallecimiento ? 'Esta vida ha terminado' : edadDe(mundo, protagonista(mundo)) < edad ? `Podrás a los ${edad} años`
    : mundo.datos.sucesos.pendiente ? 'Antes tienes que tomar la decisión pendiente' : null;

const reqExamen = (mundo: Mundo, carnet: Carnet): Requisitos => ({ clave: `examen:${carnet}`, energia: COSTE.examenCarnet, coste: costeCarnet(mundo, carnet) });
export function motivoNoExamen(mundo: Mundo, carnet: Carnet): string | null {
  const { carnets, examen } = mundo.datos.bienes;
  if (carnets.includes(carnet)) return 'Ya lo tienes';
  const comun = general(mundo, edadCarnet(mundo, carnet));
  if (comun) return comun;
  if (examen[carnet] === mundo.anio) return 'Este año ya te has presentado';
  return motivoNoHacer(mundo, reqExamen(mundo, carnet));
}
const listaTeorico = (carnet: Carnet): Pregunta[] => (carnet === 'barco' ? TEORICO_AGUA : carnet === 'avion' || carnet === 'helicoptero' ? TEORICO_AIRE : TEORICO);
/** Las preguntas de este año para ese carné, con las respuestas barajadas. `buena` es la posición de la correcta. Nunca salen las del último examen, sea del carné que sea. */
export const examenTeorico = (mundo: Mundo, carnet: Carnet) => {
  const vistas = new Set(mundo.datos.bienes.vistas), lista = listaTeorico(carnet).filter((p) => !vistas.has(clavePregunta(p))), clave = `${mundo.protagonistaId}${mundo.datos.caracter[mundo.protagonistaId]!.huella}${mundo.anio}${carnet}`;
  // Al menos una lleva dibujo.
  const [vista] = sortear(lista.filter((p) => p.dibujo), 1, `${clave}dibujo`), resto = sortear(lista.filter((p) => p !== vista), PREGUNTAS_EXAMEN - 1, clave);
  return sortear([vista!, ...resto], PREGUNTAS_EXAMEN, `${clave}orden`).map((p) => {
    const opciones = sortear(p.opciones, p.opciones.length, `${p.texto}${p.dibujo ?? ''}${mundo.anio}`);
    return { texto: p.texto, opciones, buena: opciones.indexOf(p.opciones[0]), clave: clavePregunta(p), ...(p.dibujo && { dibujo: p.dibujo }) };
  });
};
const clavePregunta = (p: Pregunta) => p.dibujo ?? p.texto;
export const apruebaTeorico = (mundo: Mundo, carnet: Carnet, respuestas: number[]) => corregir(mundo, carnet, respuestas) >= PARA_APROBAR;
export const momentosPractico = (mundo: Mundo, carnet: Carnet) => sortearMomentos(azarDe(mundo, `practico:${carnet}`));
const corregir = (mundo: Mundo, carnet: Carnet, respuestas: number[]) => examenTeorico(mundo, carnet).filter((p, i) => respuestas[i] === p.buena).length;
export const probabilidadExamen = (mundo: Mundo) => {
  const { atributos } = caracterDe(mundo, mundo.protagonistaId);
  return limitar(0.55 + (atributos.disciplina - 50) / 220 + (atributos.inteligencia - 50) / 260, 0.25, 0.92);
};
/** Con el carné de coche o de moto también se llevan los ciclomotores. */
export const sabeLlevarlo = ({ datos: { bienes: { carnets } } }: Mundo, f: Pick<FichaVehiculo, 'carnet'>) => !f.carnet || carnets.includes(f.carnet) || (f.carnet === 'AM' && (carnets.includes('A') || carnets.includes('B')));
export function motivoNoVehiculo(mundo: Mundo, modelo: string, precio: number, financia?: { importe: number; plazo: number }): string | null {
  const f = vehiculoPorId(modelo), { vehiculos } = mundo.datos.bienes;
  const comun = general(mundo, f.carnet ? edadCarnet(mundo, f.carnet) : 14);
  if (comun) return comun;
  if (!aparecido('vehiculo', modelo, mundo.anio)) return 'Todavía no existe';
  if (vehiculos.filter((v) => medioDe(v.modelo) === f.medio).length >= MAXIMO_VEHICULOS[f.medio]) return { tierra: 'No te cabe ni uno más', agua: 'No te quedan amarres', aire: 'No te queda sitio en el hangar' }[f.medio];
  const pones = precio - (financia?.importe ?? 0);
  if (financia) { const no = !(financia.importe > 0) || financia.importe > precio * 0.9 ? 'Hay que pagar al menos una parte al recogerlo' : motivoNoPrestamo(mundo, financia.importe, financia.plazo, true); if (no) return no; }
  return mundo.datos.dinero.efectivo < pones ? `Te faltan ${enMoneda(mundo, pones - mundo.datos.dinero.efectivo)}` : null;
}
const puesta = (estado: number) => Math.min(90, estado + 25);
/** Cuesta más de lo que sube su precio: arreglar para revender no compensa. */
export const costeRevision = (mundo: Mundo, v: Vehiculo) => Math.round((aqui(mundo, 180) + (valorVehiculo(mundo, { ...v, estado: puesta(v.estado) }) - valorVehiculo(mundo, v)) * 1.15) / 10) * 10;
export const motivoNoRevisar = (mundo: Mundo, v: Vehiculo) => (v.estado > 82 ? 'Está como nuevo' : general(mundo, 14) ?? (mundo.datos.dinero.efectivo < costeRevision(mundo, v) ? `Cuesta ${enMoneda(mundo, costeRevision(mundo, v))}` : null));
/** Un lavado y la revisión de cada año. */
export const costeCuidadoVehiculo = (mundo: Mundo, v: Vehiculo, que: CuidadoVehiculo) => { const f = vehiculoPorId(v.modelo), k = f.carnet ? 1 : 0.25; return redondo(que === 'lavar' ? aqui(mundo, 18 * k + f.precio * 0.0004) : aqui(mundo, 110 * k + f.precio * 0.004)); };
const reqCuidarVehiculo = (mundo: Mundo, v: Vehiculo, que: CuidadoVehiculo): Requisitos => ({ clave: `vehiculo:${que}:${v.id}`, energia: que === 'lavar' ? 3 : 0, coste: costeCuidadoVehiculo(mundo, v, que) });
export const motivoNoCuidarVehiculo = (mundo: Mundo, v: Vehiculo, que: CuidadoVehiculo) => motivoNoHacer(mundo, reqCuidarVehiculo(mundo, v, que));

/** Ir con alguien no gasta energía; a solas, un poco. Sin decir con quién, lo que impide salir de cualquier modo. */
const reqPaseo = (mundo: Mundo, v: Vehiculo, con?: string | null): Requisitos => { const f = vehiculoPorId(v.modelo); return { clave: `paseo:${v.id}`, energia: con === null ? 4 : 0, coste: redondo(aqui(mundo, (f.carnet ? 6 : 0) + f.consumo * 0.015)), porAnio: 3 }; };
export const costePaseo = (mundo: Mundo, v: Vehiculo) => reqPaseo(mundo, v, null).coste!;
export function motivoNoPaseo(mundo: Mundo, v: Vehiculo, con?: string | null): string | null {
  const f = vehiculoPorId(v.modelo);
  return motivoNoHacer(mundo, reqPaseo(mundo, v, con)) ?? (!sabeLlevarlo(mundo, f) ? `Te falta ${elCarnet(f.carnet!)}` : v.estado < 15 ? 'Está para reparar, no para salir' : con && !conQuienPasear(mundo, v).includes(con) ? 'No puede ir contigo' : null);
}
/** Quién puede acompañarte, de más a menos cercano. */
export function conQuienPasear(mundo: Mundo, v: Vehiculo): string[] {
  const { con } = mundo.datos.vinculos, f = vehiculoPorId(v.modelo), minima = f.tipo === 'moto' || f.tipo === 'ligero' ? 12 : 3, tuCiudad = protagonista(mundo).ciudadId;
  return Object.keys(con).filter((id) => { const p = persona(mundo, id); return !p.fallecimiento && !con[id]!.distante && p.ciudadId === tuCiudad && edadDe(mundo, p) >= minima && (esMiPareja(mundo, id) || con[id]!.cercania >= (esFamilia(mundo, id) ? 20 : 35)); }).sort((a, b) => con[b]!.cercania - con[a]!.cercania);
}

const LIMPIO = 90, RESTAURADO = 96;
/** Restaurar cuesta más de lo que sube su precio: se hace por cariño, no por negocio. */
/** Los instrumentos y el material se reparan del todo, y cuesta más cuanto peor estén. Hasta los 14 años lo paga tu familia. */
const seUsa = (o: Objeto) => !!paraPracticar(objetoPorId(o.ficha));
const reparar = (mundo: Mundo, o: Objeto) => redondo(aqui(mundo, 12) + o.valor * 0.35 * (1 - o.estado / 100));
const loPagan = (mundo: Mundo, o: Objeto) => seUsa(o) && edadDe(mundo, protagonista(mundo)) < 14;
export const costeCuidadoObjeto = (mundo: Mundo, o: Objeto, que: CuidadoObjeto) => (que === 'disfrutar' || loPagan(mundo, o) ? 0 : que === 'restaurar' && seUsa(o) ? reparar(mundo, o) : que === 'limpiar' ? redondo(aqui(mundo, 3)) : redondo(aqui(mundo, 20) + (valorObjeto({ ...o, estado: Math.min(RESTAURADO, o.estado + 40) }) - valorObjeto(o)) * 1.2));
const reqCuidarObjeto = (mundo: Mundo, o: Objeto, que: CuidadoObjeto): Requisitos => ({ clave: `objeto:${que}:${o.id}`, energia: que === 'restaurar' ? 0 : 2, coste: costeCuidadoObjeto(mundo, o, que) });
export const motivoNoCuidarObjeto = (mundo: Mundo, o: Objeto, que: CuidadoObjeto) => (que === 'disfrutar' && seUsa(o) ? 'Se usa practicando' : que === 'restaurar' && o.estado < 80 && loPagan(mundo, o) && reparar(mundo, o) > aqui(mundo, PRESUPUESTO[mundo.datos.cuna.holgura]) ? 'En casa ahora no se lo pueden permitir' : que === 'disfrutar' && o.guardado ? 'Está a buen recaudo' : que === 'disfrutar' && o.estado < 15 ? 'Está demasiado estropeado' : que === 'limpiar' && o.estado >= LIMPIO ? 'Está impecable' : que === 'restaurar' && o.estado >= 80 ? 'No le hace falta' : motivoNoHacer(mundo, reqCuidarObjeto(mundo, o, que)));
export const motivoNoObjeto = (mundo: Mundo, ficha: string) => general(mundo, 14) ?? (objetoPorId(ficha).grupo === 'Recuerdos' ? 'No se vende en ninguna tienda' : !aparecido('objeto', ficha, mundo.anio) ? 'Todavía no existe' : mundo.datos.dinero.efectivo < objetoEn(mundo, ficha).precio ? `Te faltan ${enMoneda(mundo, objetoEn(mundo, ficha).precio - mundo.datos.dinero.efectivo)}` : null);
/** A quién le puedes regalar algo, de más a menos cercano. */
export const aQuienRegalar = (mundo: Mundo) => {
  if (enPrision(mundo)) return [];
  const { con } = mundo.datos.vinculos;
  return Object.keys(con).filter((id) => !persona(mundo, id).fallecimiento && !con[id]!.distante && edadDe(mundo, persona(mundo, id)) >= 1 && (esFamilia(mundo, id) || esMiPareja(mundo, id) || con[id]!.cercania >= 30) && vecesHecho(mundo, `regalo:${id}`) < 3).sort((a, b) => con[b]!.cercania - con[a]!.cercania);
};
/** Los anillos que tienes para pedir matrimonio, del más valioso al menos. */
export const tusAnillos = (mundo: Mundo) => mundo.datos.bienes.objetos.filter((o) => objetoPorId(o.ficha).clase === 'anillo').sort((a, b) => b.valor - a.valor);
/** Un anillo ayuda a que te digan que sí. No hace falta que sea caro: lo que cuenta es haberlo pensado. */
export const porAnillo = (mundo: Mundo, o: Objeto) => Math.min(0.2, 0.08 + Math.log10(1 + valorObjeto(o) / renta(mundo, 150)) * 0.06) + (o.de ? 0.04 : 0);
/** Lo bien que has elegido para esa persona. */
export function acierto(mundo: Mundo, ficha: string, id: string): number {
  const f = objetoPorId(ficha), edad = edadDe(mundo, persona(mundo, id)), pareja = esMiPareja(mundo, id);
  return (f.para === 'ninos' ? (edad <= 12 ? 3 : edad < 18 ? -1 : 0) : f.para === 'pareja' ? (pareja ? 3 : 0) : f.grupo === 'Regalos' ? 1 : 0) + (f.clase === 'anillo' && !pareja && !esFamilia(mundo, id) ? -1 : 0) + (f.aficion && practicaDe(mundo, id, f.aficion) ? 3 : 0) + (leGusta(mundo, f, id) ? 5 : f.gusta && edad >= 12 ? -2 : 0);
}
/** Coincide con alguna de sus aficiones. */
export const leGusta = (mundo: Mundo, f: FichaObjeto, id: string) => { const suyas = interesesDe(mundo, id); return !!(f.gusta ?? (f.aficion ? [f.aficion] : [])).some((x) => suyas.includes(x)); };
/** Lo que se puede comprar para regalar, de más barato a más caro. */
const DE_SIEMPRE = OBJETOS.filter((o) => o.grupo === 'Regalos');
export const regalosPara = (mundo: Mundo, id: string) => [...new Set([...DE_SIEMPRE, ...enLaTienda('Regalos', mundo.anio, mundo.semilla), ...(['Lujo', 'Instrumentos', 'Material', 'Coleccionables'] as const).flatMap((g) => enLaTienda(g, mundo.anio, mundo.semilla)), ...TIENDA.filter((o) => o.precio <= 400 && !OBJETOS.includes(o) && o.gusta && leGusta(mundo, o, id))])].filter((o) => (o.grupo === 'Regalos' || (o.precio <= 400 && leGusta(mundo, o, id))) && aparecido('objeto', o.id, mundo.anio) && (o.para !== 'pareja' || esMiPareja(mundo, id) || /flores|perfume/.test(o.id)) && (o.para !== 'ninos' || edadDe(mundo, persona(mundo, id)) < 13)).map((o) => objetoEn(mundo, o.id)).sort((a, b) => a.precio - b.precio);
export const motivoNoRegalo = (mundo: Mundo, ficha: string, id: string) => general(mundo, 14) ?? (!aQuienRegalar(mundo).includes(id) ? 'Este año ya le has hecho bastantes regalos' : mundo.datos.dinero.efectivo < objetoEn(mundo, ficha).precio ? 'No te llega' : null);
/** Lo que ocurre al abrirlo. */
function entregarRegalo(ctx: Contexto, ficha: string, valor: number, personaId: string, de?: string) {
  const { mundo } = ctx, v = vinculoCon(mundo, personaId)!, f = objetoPorId(ficha), bien = acierto(mundo, ficha, personaId), suya = leGusta(mundo, f, personaId) && interesesDe(mundo, personaId).find((x) => (f.gusta ?? [f.aficion]).includes(x));
  // El segundo regalo del año ya no sorprende igual.
  const parte = hacer(ctx, { clave: `regalo:${personaId}`, porAnio: 3 });
  ctx.emitir('vinculo.cambia', { personaId, cercania: Math.max(1, Math.round((cercaniaRegalo(mundo, valor) + bien + (de ? 3 : 0)) * parte)) });
  ctx.emitir('persona.efecto', { personaId, felicidad: Math.max(1, Math.round((5 + bien) * parte)) });
  if (f.aficion === 'musica') ctx.emitir('persona.aprende', { personaId, habilidad: ['musica', 3] });
  ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 3 });
  ctx.emitir('diario.anotar', { texto: `Le has hecho un regalo a {persona}: ${uno(f.nombre)}. ${suya ? `Has acertado de lleno: le encanta ${suya === 'huerto' ? 'cuidar plantas' : nombreInteres(suya)}.` : bien >= 3 ? 'Has acertado de lleno.' : bien < 0 ? 'Ha puesto cara de no saber muy bien qué hacer con ello.' : v.cercania > 60 ? 'Te ha abrazado antes de terminar de abrirlo.' : 'No sabía qué decir.'}`, personas: [personaId], tipo: esMiPareja(mundo, personaId) ? 'amor' : esFamilia(mundo, personaId) ? 'familia' : 'amistad', menor: valor < renta(mundo, 1500) });
}
const practicaDe = (mundo: Mundo, id: string, aficion: string) => (HABILIDADES as readonly string[]).includes(aficion) && (caracterDe(mundo, id).habilidades[aficion as Habilidad] ?? 0) >= 25;
export const cercaniaRegalo = (mundo: Mundo, valor: number) => Math.round(Math.min(16, 2 + Math.log2(1 + valor / renta(mundo, 60)) * 2));

/** Un recuerdo de familia, con más historia que precio. */
export function heredarObjeto(ctx: Contexto, de: string): FichaObjeto {
  const { mundo, azar } = ctx, d = mundo.datos.bienes;
  const f = azar.elegir(OBJETOS.filter((o) => ['Accesorios', 'Lujo', 'Coleccionables'].includes(o.grupo) && o.precio >= 60 && o.precio < 6000));
  const { precio } = objetoEn(mundo, f.id);
  d.objetos.push({ id: d.siguiente++, ficha: f.id, valor: precio, compra: precio, desde: mundo.anio, estado: azar.entero(45, 85), de, familia: mundo.anio - azar.entero(8, 45) });
  return f;
}

const suyo = <T extends { id: number }>(lista: T[], id: number): T => {
  const x = lista.find((y) => y.id === id);
  if (!x) throw new Error('Eso no es tuyo');
  return x;
};
const uno = (nombre: string) => nombre.replace(/^./, (c) => c.toLowerCase());

function rodar(ctx: Contexto, v: Vehiculo) {
  const { mundo, azar } = ctx, d = mundo.datos.bienes, yo = mundo.protagonistaId, f = vehiculoEn(mundo, v.modelo);
  const { nombre } = f, pagar = (concepto: string, importe: number) => ctx.emitir('dinero.mueve', { concepto, importe: -importe });
  const contar = (texto: string, felicidad: number, menor = true) => { ctx.emitir('diario.anotar', { texto, tipo: 'dinero', menor, importante: !menor }); ctx.emitir('persona.efecto', { personaId: yo, felicidad }); };
  v.edad += 1;
  // Lo que se queda parado también se estropea.
  v.estado = Math.max(0, v.estado - azar.entero(2, 5 + Math.round((1 - f.fiable) * 6)) - (v.movido || !f.carnet ? 0 : 1));
  const averia = v.revisado ? 0.4 : 1;
  delete v.revisado; delete v.movido;
  pagar('Vehículos', costeVehiculo(mundo, v));
  if (!f.carnet) {
    if (f.medio === 'tierra' && v.edad > 5 && azar.ocurre(0.25)) { d.vehiculos = d.vehiculos.filter((x) => x !== v); contar(`${f.nombre}: la batería ha dicho basta y no compensa cambiarla.`, -1); }
    return;
  }
  const imprudente = (1 + porRasgos(mundo, yo, 'riesgo') * 4) * ((mundo.datos.habitos.adicciones.alcohol ?? 0) >= 30 ? 1.6 : 1) * (edadDe(mundo, protagonista(mundo)) < 25 ? 1.5 : 1);
  if (azar.ocurre({ tierra: f.tipo === 'moto' ? 0.03 : 0.02, agua: 0.012, aire: 0.006 }[f.medio] * imprudente)) {
    const valor = valorVehiculo(mundo, v), total = azar.ocurre(0.22);
    if (total) {
      d.vehiculos = d.vehiculos.filter((x) => x !== v);
      if (v.seguro === 'todo') ctx.emitir('dinero.mueve', { concepto: 'Indemnización del seguro', importe: valor });
      ctx.emitir('persona.efecto', { personaId: yo, salud: f.tipo === 'moto' ? -8 : -3 });
      return contar(`${{ tierra: `Has tenido un accidente y tu ${nombre} ha ido directo al desguace.`, agua: `Has dado contra unas rocas y tu ${nombre} se ha ido a pique. Os han recogido a todos a tiempo.`, aire: `Has tenido que aterrizar de emergencia en un campo. Todo el mundo ha salido por su pie, pero tu ${nombre} no volverá a volar.` }[f.medio]} ${v.seguro === 'todo' ? `El seguro te ha pagado ${enMoneda(mundo, valor)}.` : 'Con el seguro a terceros, no has recuperado nada.'} Podía haber sido mucho peor.`, -9, false);
    }
    v.estado = Math.max(5, v.estado - 14);
    const golpe = v.seguro === 'todo' ? aqui(mundo, 250) : redondo(aqui(mundo, 500) + f.precio * (f.medio === 'tierra' ? 0.035 : 0.014) * (0.5 + azar.decimal()));
    pagar('Reparaciones', golpe);
    return contar(`${{ tierra: `Te has llevado una columna del aparcamiento con tu ${nombre}.`, agua: `Al atracar has rozado todo el pantalán con tu ${nombre}.`, aire: `Al rodar por la pista has rozado un hangar con tu ${nombre}.` }[f.medio]} ${v.seguro === 'todo' ? 'El seguro ha pagado casi todo.' : `Arreglarlo ha costado ${enMoneda(mundo, golpe)}.`}`, -3);
  }
  if (azar.ocurre(limitar((0.05 + v.edad * (f.medio === 'tierra' ? 0.014 : 0.007)) * (1.7 - f.fiable) * (1.5 - v.estado / 110), 0.02, 0.55) * averia)) {
    if (f.medio === 'tierra' && !f.clasico && v.edad > 13 && azar.ocurre(0.35)) {
      d.vehiculos = d.vehiculos.filter((x) => x !== v);
      ctx.emitir('dinero.mueve', { concepto: 'Venta de un vehículo', importe: aqui(mundo, 150) });
      return contar(`Tu ${nombre} se ha parado en mitad de la carretera y no ha vuelto a arrancar. En el desguace te han dado ${enMoneda(mundo, aqui(mundo, 150))} y las gracias.`, -4, false);
    }
    const coste = Math.round((aqui(mundo, 160) + f.precio * (0.008 + azar.decimal() * 0.03) * (f.medio === 'tierra' ? 1 : 0.4)) / 10) * 10;
    pagar('Reparaciones', coste);
    v.estado = Math.min(90, v.estado + 6);
    contar(`Tu ${nombre} ha empezado a hacer un ruido. El ruido costaba ${enMoneda(mundo, coste)}.`, -2);
  }
}

export const bienes: Sistema = {
  id: 'bienes',
  propio: true,

  iniciar: ({ mundo }) => void (mundo.datos.bienes = { vehiculos: [], usados: [], objetos: [], carnets: [], examen: {}, siguiente: 1 }),

  anual(ctx) {
    const { mundo, azar } = ctx, d = mundo.datos.bienes, yo = protagonista(mundo);
    if (yo.fallecimiento) return;
    for (const v of [...d.vehiculos]) rodar(ctx, v);
    for (const o of [...d.objetos]) {
      const f = objetoPorId(o.ficha);
      o.valor = Math.max(1, Math.round(o.valor * Math.exp(f.tendencia + azar.normal(f.oscila))));
      const estaba = o.estado;
      o.estado = Math.max(5, Math.round(o.estado - azar.entero(...GASTO_OBJETO[f.grupo]) * (1.25 - f.calidad * 0.1) * (o.guardado ? GUARDADO_GASTA : 1)));
      if (estaba >= 40 && o.estado < 40 && !f.dura) ctx.emitir('diario.anotar', { texto: `Se le notan los años a algo tuyo: ${uno(f.nombre)}. Le vendría bien un arreglo.`, menor: true });
      if (f.dura) {
        // Lo que no se regala a tiempo se pierde.
        d.objetos = d.objetos.filter((x) => x !== o);
        ctx.emitir('diario.anotar', { texto: `No llegaste a regalarlo, y ya no hay nada que hacer: ${uno(f.nombre)}.`, menor: true });
      } else if (f.grupo === 'Antiguos' && mundo.anio - o.desde > 4 && azar.ocurre(0.3)) {
        d.objetos = d.objetos.filter((x) => x !== o);
        ctx.emitir('diario.anotar', { texto: `${f.nombre}: ha dejado de funcionar justo después de acabarse la garantía.`, menor: true, tipo: 'dinero' });
      } else if (['Accesorios', 'Lujo'].includes(f.grupo) && o.valor > renta(mundo, 150) && azar.ocurre(o.guardado ? 0.002 : 0.004)) {
        d.objetos = d.objetos.filter((x) => x !== o);
        ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: o.de ? -9 : -4 });
        ctx.emitir('diario.anotar', { texto: `Han entrado a robar en tu casa y se han llevado esto: ${uno(f.nombre)}${o.de ? `, lo que te quedaba de ${o.de}` : ''}.`, importante: true, tipo: 'dinero' });
      }
    }
    if (edadDe(mundo, yo) < 14) return;
    // Ni se repite un modelo entre los anuncios ni vuelven los del año pasado.
    const vistos = new Set(d.usados.map((u) => u.modelo)), anuncios: [Medio, number][] = [...Array.from({ length: 14 }, (_, i): [Medio, number] => ['tierra', i]), ...Array.from({ length: 5 }, (_, i): [Medio, number] => ['agua', i]), ...Array.from({ length: 4 }, (_, i): [Medio, number] => ['aire', i])];
    d.usados = anuncios.map(([medio, i]) => {
      const cabe = (x: FichaVehiculo) => (medio === 'agua' ? x.precio < [30_000, 60_000, 200_000, 1_500_000, Infinity][i]! : medio === 'aire' ? x.precio < [250_000, 700_000, 6_000_000, Infinity][i]! : (i < 8 ? x.precio < 36_000 : i < 12 ? x.precio < 120_000 : true) && (i > 1 || (x.tipo === 'coche' && x.precio < 30_000)));
      const f = azar.elegir(VEHICULOS.filter((x) => x.medio === medio && x.carnet && !vistos.has(x.id) && aparecido('vehiculo', x.id, mundo.anio - 1) && cabe(x)));
      vistos.add(f.id);
      const edad = medio !== 'tierra' ? azar.entero(2, 22) : i < 3 ? azar.entero(8, 15) : azar.entero(1, 11), menos = medio === 'tierra' ? 1 : 0.5, estado = azar.entero(Math.round(Math.max(25, 78 - edad * 4 * menos)), Math.round(Math.max(45, 98 - edad * 3 * menos)));
      const v = { modelo: f.id, edad: f.clasico ? azar.entero(45, 60) : edad, estado };
      return { ...v, id: d.siguiente++, precio: Math.round((valorVehiculo(mundo, v) * (1.04 + azar.decimal() * 0.14)) / 50) * 50 };
    }).sort((a, b) => a.precio - b.precio);
  },

  escucha: {
    'carnet.examen'(ctx, { carnet, respuestas, faltas }) {
      const { mundo, azar } = ctx, d = mundo.datos.bienes, c = CARNETS[carnet];
      const motivo = motivoNoExamen(mundo, carnet);
      if (motivo) throw new Error(motivo);
      const repite = d.examen[carnet] !== undefined;
      d.examen[carnet] = mundo.anio;
      hacer(ctx, reqExamen(mundo, carnet));
      ctx.emitir('dinero.mueve', { concepto: c.escuela, importe: -Math.round(costeCarnet(mundo, carnet) * (repite ? 0.45 : 1)) });
      const aciertos = respuestas && corregir(mundo, carnet, respuestas);
      if (respuestas) d.vistas = examenTeorico(mundo, carnet).map((p) => p.clave);
      if (aciertos !== undefined && aciertos < PARA_APROBAR) {
        ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: -4 });
        return ctx.emitir('diario.anotar', { texto: `Has suspendido el teórico (${c.nombre.toLowerCase()}): ${aciertos} aciertos de ${PREGUNTAS_EXAMEN}. Hacían falta ${PARA_APROBAR}.`, menor: true });
      }
      const bien = faltas !== undefined ? faltas <= FALTAS_MAX : azar.ocurre(probabilidadExamen(mundo) + (repite ? 0.15 : 0) + (aciertos === undefined ? 0 : aciertos === PREGUNTAS_EXAMEN ? 0.16 : 0.08));
      if (bien) d.carnets.push(carnet);
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: bien ? 8 : -4 });
      ctx.emitir('diario.anotar', { texto: bien ? `Has aprobado el examen práctico. Ya tienes ${elCarnet(carnet)}.` : azar.elegir(carnet === 'barco' ? ['Has suspendido el práctico: has atracado, sí, pero contra el muelle.', 'Has suspendido. El instructor ha bajado del barco antes de que parara.'] : carnet === 'avion' || carnet === 'helicoptero' ? ['Has suspendido el práctico. Has aterrizado tres veces en el mismo intento.', 'Has suspendido. El instructor ha besado el suelo al bajar.'] : ['Has suspendido el práctico por no ver un stop. El stop, desde luego, estaba.', 'Has suspendido. El examinador ha dicho «gracias» con un tono que lo decía todo.', 'Se te ha calado tres veces y el examen ha terminado antes de salir de la calle.']), importante: bien, menor: !bien });
    },

    'vehiculo.comprar'(ctx, { modelo, usado, seguro, financia }) {
      const { mundo } = ctx, d = mundo.datos.bienes, f = vehiculoEn(mundo, modelo);
      const segunda = usado === null ? null : d.usados.find((u) => u.id === usado && u.modelo === modelo);
      if (segunda === undefined) throw new Error('Ese ya no está a la venta');
      if (!segunda && !enVenta(mundo, modelo)) throw new Error('Este año no está en los concesionarios');
      const precio = segunda?.precio ?? f.precio, motivo = motivoNoVehiculo(mundo, modelo, precio, financia);
      if (motivo) throw new Error(motivo);
      const primero = !d.vehiculos.length;
      d.vehiculos.push({ id: d.siguiente++, modelo, edad: segunda?.edad ?? (f.clasico ? 50 : 0), estado: segunda?.estado ?? (f.clasico ? 80 : 100), seguro, desde: mundo.anio });
      if (segunda) d.usados = d.usados.filter((u) => u !== segunda);
      if (financia) ctx.emitir('dinero.prestamo', { ...financia, vehiculo: d.vehiculos.at(-1)!.id });
      ctx.emitir('dinero.mueve', { concepto: 'Compra de un vehículo', importe: -precio });
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: Math.round(f.animo * (primero ? 1.3 : 0.8) * (segunda ? 0.8 : 1)) });
      ctx.emitir('diario.anotar', { texto: `Has comprado un vehículo${segunda ? ' de segunda mano' : ''}: ${unVehiculo(f)}, por ${enMoneda(mundo, precio)}. ${segunda ? (f.medio === 'tierra' ? 'Huele a pino y a otra familia.' : 'Tiene su historia, y alguna gotera.') : primero && f.medio === 'tierra' ? 'Has dado tres vueltas a la manzana sin ir a ninguna parte.' : f.medio === 'agua' ? 'Ya has mirado cuatro veces el parte del tiempo.' : f.medio === 'aire' ? 'Nadie en casa se cree la foto.' : 'Has aparcado lejos de los demás, por si acaso.'}`, importante: primero || precio > mundial(mundo, 40_000), tipo: 'dinero' });
    },

    'vehiculo.vender'(ctx, { id }) {
      const { mundo } = ctx, d = mundo.datos.bienes, v = suyo(d.vehiculos, id);
      if (general(mundo, 14)) throw new Error('Ahora no puedes venderlo');
      const cobra = alVenderVehiculo(mundo, v);
      d.vehiculos = d.vehiculos.filter((x) => x !== v);
      ctx.emitir('dinero.mueve', { concepto: 'Venta de un vehículo', importe: cobra });
      // Si aún se estaba pagando, lo primero es saldar lo que falta.
      const debe = mundo.datos.dinero.prestamos.find((p) => p.vehiculo === id);
      if (debe && mundo.datos.dinero.efectivo > 0) ctx.emitir('dinero.amortizar', { id: debe.id, importe: Math.min(debe.pendiente, mundo.datos.dinero.efectivo) });
      ctx.emitir('diario.anotar', { texto: `Has vendido un vehículo por ${enMoneda(mundo, cobra)}: ${unVehiculo(vehiculoPorId(v.modelo))}.`, menor: true, tipo: 'dinero' });
    },

    'vehiculo.asegurar'({ mundo }, { id, seguro }) {
      if (general(mundo, 14)) throw new Error('Ahora no puedes cambiarlo');
      suyo(mundo.datos.bienes.vehiculos, id).seguro = seguro;
    },

    'vehiculo.revisar'(ctx, { id }) {
      const { mundo } = ctx, v = suyo(mundo.datos.bienes.vehiculos, id), motivo = motivoNoRevisar(mundo, v);
      if (motivo) throw new Error(motivo);
      ctx.emitir('dinero.mueve', { concepto: 'Reparaciones', importe: -costeRevision(mundo, v) });
      v.estado = puesta(v.estado);
      ctx.emitir('diario.anotar', { texto: `Reparación a fondo de tu ${vehiculoPorId(v.modelo).nombre}. ${medioDe(v.modelo) === 'tierra' ? 'Ahora suena a motor y no a lavadora.' : 'Ha vuelto como si no hubiera pasado el tiempo.'}`, menor: true, tipo: 'dinero' });
    },

    'vehiculo.cuidar'(ctx, { id, que }) {
      const { mundo } = ctx, v = suyo(mundo.datos.bienes.vehiculos, id), motivo = motivoNoCuidarVehiculo(mundo, v, que), { nombre } = vehiculoPorId(v.modelo);
      if (motivo) throw new Error(motivo);
      const r = reqCuidarVehiculo(mundo, v, que);
      hacer(ctx, r);
      ctx.emitir('dinero.mueve', { concepto: 'Mantenimiento', importe: -r.coste! });
      v.estado = Math.max(v.estado, que === 'lavar' ? Math.min(92, v.estado + 4) : Math.min(95, v.estado + 9));
      if (que === 'mantener') v.revisado = true;
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: que === 'lavar' ? 1 : 0.5 });
      ctx.emitir('diario.anotar', { texto: que === 'lavar' ? `Has dejado tu ${nombre} reluciente. Lloverá mañana, seguro.` : `Tu ${nombre} ha pasado la revisión: ${medioDe(v.modelo) === 'tierra' ? 'aceite, frenos y ruedas al día' : 'motor, casco y mandos al día'}.`.replace('casco', medioDe(v.modelo) === 'aire' ? 'alas o palas' : 'casco'), menor: true, tipo: 'dinero' });
    },

    'vehiculo.pasear'(ctx, { id, con }) {
      const { mundo, azar } = ctx, v = suyo(mundo.datos.bienes.vehiculos, id), motivo = motivoNoPaseo(mundo, v, con), f = vehiculoPorId(v.modelo), t = TRATO_VEHICULO[f.tipo];
      if (motivo) throw new Error(motivo);
      const r = reqPaseo(mundo, v, con), parte = hacer(ctx, r);
      if (r.coste) ctx.emitir('dinero.mueve', { concepto: 'Vehículos', importe: -r.coste });
      v.movido = true; v.estado = Math.max(5, v.estado - 1);
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: Math.round((1.5 + f.animo * 0.2 + (con ? 1 : 0)) * parte * 10) / 10 });
      if (con) { ctx.emitir('vinculo.cambia', { personaId: con, cercania: Math.max(1, Math.round((3 + f.animo * 0.15) * parte)) }); ctx.emitir('persona.efecto', { personaId: con, felicidad: 3 * parte }); }
      const que = { tierra: 'dar una vuelta', agua: 'navegar', aire: 'volar' }[f.medio];
      ctx.emitir('diario.anotar', { texto: con ? `Has salido a ${que} con {persona} en tu ${f.nombre}. ${azar.elegir(t.con)}` : `Has salido a ${que} en tu ${f.nombre}. ${azar.elegir(t.solo)}`, ...(con && { personas: [con], tipo: esMiPareja(mundo, con) ? 'amor' as const : esFamilia(mundo, con) ? 'familia' as const : 'amistad' as const }), menor: true });
    },

    'objeto.comprar'(ctx, { ficha }) {
      const { mundo } = ctx, d = mundo.datos.bienes, f = objetoEn(mundo, ficha), motivo = motivoNoObjeto(mundo, ficha);
      if (motivo) throw new Error(motivo);
      d.objetos.push({ id: d.siguiente++, ficha, valor: f.precio, compra: f.precio, desde: mundo.anio, estado: 100 });
      // La ilusión de comprar se gasta: solo la primera compra del año sabe a algo.
      const otras = d.objetos.filter((o) => o.desde === mundo.anio && !o.de).length;
      ctx.emitir('dinero.mueve', { concepto: f.grupo === 'Regalos' ? 'Regalos' : 'Objetos de valor', importe: -f.precio });
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: Math.round((f.animo / otras) * 10) / 10 });
      ctx.emitir('actividad.hecha', { clave: `compra:${ficha}`, momentos: ['compras'] });
      ctx.emitir('diario.anotar', { texto: f.grupo === 'Regalos' ? `Has comprado algo para regalar: ${uno(f.nombre)}.` : `Te has dado un capricho: ${uno(f.nombre)}${f.marca && f.marca !== 'Sin marca' ? ` de ${f.marca}` : ''}, por ${enMoneda(mundo, f.precio)}.`, menor: f.precio < mundial(mundo, 5000), tipo: 'dinero' });
    },

    'objeto.vender'(ctx, { id }) {
      const { mundo } = ctx, d = mundo.datos.bienes, o = suyo(d.objetos, id);
      if (general(mundo, 14)) throw new Error('Ahora no puedes venderlo');
      const cobra = alVenderObjeto(o);
      d.objetos = d.objetos.filter((x) => x !== o);
      ctx.emitir('dinero.mueve', { concepto: 'Objetos de valor', importe: cobra });
      if (o.de) ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: -4 });
      ctx.emitir('diario.anotar', { texto: `Has vendido ${o.de ? `algo que era de ${o.de}` : 'un objeto'} por ${enMoneda(mundo, cobra)}: ${uno(objetoPorId(o.ficha).nombre)}.`, menor: true, tipo: 'dinero' });
    },

    'objeto.tirar'(ctx, { id }) {
      const { mundo } = ctx, d = mundo.datos.bienes, o = suyo(d.objetos, id), f = objetoPorId(o.ficha), n = aniosEnFamilia(mundo, o);
      if (general(mundo, 6)) throw new Error('Ahora no puedes tirarlo');
      d.objetos = d.objetos.filter((x) => x !== o);
      const pena = o.de || f.grupo === 'Recuerdos';
      if (pena) ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: -3 });
      ctx.emitir('diario.anotar', { texto: `Has tirado algo tuyo: ${uno(f.nombre)}.${o.de ? ` Era de ${o.de}.` : ''}${n > 9 ? ` Llevaba ${n} años en la familia.` : ''}${pena ? ' Has vuelto a mirar el cubo dos veces.' : ''}`, menor: !pena });
    },

    'objeto.recibir'({ mundo, azar }, { ficha, de }) {
      const d = mundo.datos.bienes, { precio } = objetoEn(mundo, ficha), antes = de ? azar.entero(25, 55) : 0;
      d.objetos.push({ id: d.siguiente++, ficha, valor: precio, compra: 0, desde: mundo.anio, estado: de ? azar.entero(50, 80) : 100, ...(de && { de: persona(mundo, de).nombre, familia: mundo.anio - antes }) });
    },

    'objeto.cuidar'(ctx, { id, que }) {
      const { mundo, azar } = ctx, o = suyo(mundo.datos.bienes.objetos, id), motivo = motivoNoCuidarObjeto(mundo, o, que), f = objetoPorId(o.ficha), yo = mundo.protagonistaId;
      if (motivo) throw new Error(motivo);
      const r = reqCuidarObjeto(mundo, o, que), [, ...cuenta] = CUIDADOS_OBJETO[tratoDe(f)][que];
      hacer(ctx, r);
      if (r.coste) ctx.emitir('dinero.mueve', { concepto: 'Mantenimiento', importe: -r.coste });
      o.estado = que === 'limpiar' ? Math.min(LIMPIO, o.estado + 7) : que === 'restaurar' ? Math.min(RESTAURADO, seUsa(o) ? RESTAURADO : o.estado + 40) : Math.max(5, o.estado - 1);
      ctx.emitir('persona.efecto', { personaId: yo, felicidad: que === 'disfrutar' ? 1 + f.animo * 0.15 + (o.de ? 1 : 0) : 0.5 });
      if (que === 'disfrutar' && f.aficion && (HABILIDADES as readonly string[]).includes(f.aficion)) ctx.emitir('persona.aprende', { personaId: yo, habilidad: [f.aficion as Habilidad, 0.8] });
      ctx.emitir('diario.anotar', { texto: `${f.nombre}: ${uno(azar.elegir(cuenta))}${o.de && que === 'disfrutar' ? ` Te has acordado de ${o.de}.` : ''}`, menor: true });
    },

    'objeto.guardar'({ mundo }, { id }) {
      if (general(mundo, 14)) throw new Error('Ahora no puedes');
      const o = suyo(mundo.datos.bienes.objetos, id);
      if (o.guardado) delete o.guardado; else o.guardado = true;
    },

    'objeto.regalar'(ctx, { id, personaId }) {
      const { mundo } = ctx, d = mundo.datos.bienes, o = suyo(d.objetos, id);
      if (general(mundo, 14) || !aQuienRegalar(mundo).includes(personaId)) throw new Error('No puedes regalárselo');
      d.objetos = d.objetos.filter((x) => x !== o);
      const r = mundo.datos.riqueza[personaId];
      if (r) r.ahorros += valorObjeto(o);
      entregarRegalo(ctx, o.ficha, valorObjeto(o), personaId, o.de);
    },
    'objeto.comprarregalo'(ctx, { ficha, personaId }) {
      const { mundo } = ctx, motivo = motivoNoRegalo(mundo, ficha, personaId);
      if (motivo) throw new Error(motivo);
      const { precio } = objetoEn(mundo, ficha);
      ctx.emitir('dinero.mueve', { concepto: 'Regalos', importe: -precio });
      entregarRegalo(ctx, ficha, precio, personaId);
    },

    'objeto.entregar'({ mundo }, { id, personaId }) {
      const d = mundo.datos.bienes, o = suyo(d.objetos, id), r = mundo.datos.riqueza[personaId];
      d.objetos = d.objetos.filter((x) => x !== o);
      if (r) r.ahorros += valorObjeto(o);
    },

    /** Practicar con buenas cosas cunde más. Lo de los instrumentos y el material va aparte, en `material`. */
    'ocio.aficion'(ctx, { id }) {
      const { mundo } = ctx;
      if (haceFalta(id)) return;
      const mejor = Math.max(0, ...mundo.datos.bienes.objetos.map((o) => objetoPorId(o.ficha)).filter((f) => f.aficion === id).map((f) => f.calidad));
      if (!mejor) return;
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 0.8 });
      if ((HABILIDADES as readonly string[]).includes(id)) ctx.emitir('persona.aprende', { personaId: mundo.protagonistaId, habilidad: [id as Habilidad, 0.6 + mejor * 0.25] });
    },
  },
};
