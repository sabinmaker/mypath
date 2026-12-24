import { PARA_APROBAR, PREGUNTAS_EXAMEN, sortear, TEORICO } from '../datos/examenes';
import { enPrision } from './ausencia';
import { objetoPorId, OBJETOS, VENTA_OBJETO, type FichaObjeto } from '../datos/objetos';
import { aparecido } from '../datos/epocas';
import { motivoNoPrestamo } from './dinero';
import { CARNETS, MAXIMO_VEHICULOS, SEGURO, unVehiculo, VEHICULOS, vehiculoPorId, type Carnet, type Seguro } from '../datos/vehiculos';
import { HABILIDADES, type Habilidad } from '../datos/caracter';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { caracterDe, porRasgos } from './caracter';
import type { Linea } from './dinero';
import { COSTE } from '../datos/energia';
import { hacer, motivoNoHacer, vecesHecho, type Requisitos } from './energia';
import { aqui, factorMundial, leyesDe, mundial, paisDe, redondo, renta } from './lugar';
import { limitar } from './salud';
import { enMoneda } from './textos';
import { esFamilia, esMiPareja, vinculoCon } from './vinculos';

export interface Vehiculo { id: number; modelo: string; edad: number; estado: number; seguro: Seguro; desde: number }
export interface Usado { id: number; modelo: string; edad: number; estado: number; precio: number }
export interface Objeto { id: number; ficha: string; valor: number; compra: number; desde: number; /** De quién era, si lo has heredado. */ de?: string }

declare module '../motor/tipos' {
  interface DatosSistemas {
    bienes: { vehiculos: Vehiculo[]; usados: Usado[]; objetos: Objeto[]; carnets: Carnet[]; examen: Partial<Record<Carnet, number>>; siguiente: number };
  }
  interface Eventos {
    'vehiculo.comprar': { modelo: string; usado: number | null; seguro: Seguro; /** Lo que pide prestado para comprarlo, y en cuántos años lo devuelve. */ financia?: { importe: number; plazo: number } };
    'vehiculo.vender': { id: number };
    'vehiculo.asegurar': { id: number; seguro: Seguro };
    'vehiculo.revisar': { id: number };
    /** `respuestas`: lo contestado en el teórico, en el orden de `examenTeorico`. Sin ellas, solo cuenta el práctico. */
    'carnet.examen': { carnet: Carnet; respuestas?: number[] };
    'objeto.comprar': { ficha: string };
    'objeto.vender': { id: number };
    'objeto.regalar': { id: number; personaId: string };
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
export const edadCarnet = (mundo: Mundo, c: Carnet) => { const { conducir } = leyesDe(mundo); return c === 'B' ? conducir : c === 'A' ? conducir + 2 : Math.min(CARNETS.AM.edad, conducir); };
export const costeCarnet = (mundo: Mundo, c: Carnet) => aqui(mundo, CARNETS[c].coste);

export function valorVehiculo(mundo: Mundo, v: Pick<Vehiculo, 'modelo' | 'edad' | 'estado'>): number {
  const f = vehiculoPorId(v.modelo), precio = f.precio * factorMundial(paisDe(mundo)), uso = 0.55 + v.estado * 0.0045;
  // Un clásico no baja con los años. Lo demás pierde de golpe al salir del concesionario y luego poco a poco.
  return Math.round((precio * (f.clasico ? 0.95 : Math.max(0.03, 0.86 * 0.865 ** v.edad)) * uso) / 10) * 10;
}
const VENTA_VEHICULO = 0.9;
export const alVenderVehiculo = (mundo: Mundo, v: Vehiculo) => Math.round(valorVehiculo(mundo, v) * VENTA_VEHICULO);
export const alVenderObjeto = (o: Objeto) => Math.round(o.valor * VENTA_OBJETO);
export const valorBienes = (mundo: Mundo) => mundo.datos.bienes.vehiculos.reduce((n, v) => n + valorVehiculo(mundo, v), 0) + mundo.datos.bienes.objetos.reduce((n, o) => n + o.valor, 0);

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
export const seMueveRapido = (mundo: Mundo) => mundo.datos.bienes.vehiculos.some((v) => { const c = vehiculoPorId(v.modelo).carnet; return c && mundo.datos.bienes.carnets.includes(c); });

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
/** Las preguntas de este año para ese carné, con las respuestas barajadas. `buena` es la posición de la correcta. */
export const examenTeorico = (mundo: Mundo, carnet: Carnet) => sortear(TEORICO, PREGUNTAS_EXAMEN, `${mundo.protagonistaId}${mundo.datos.caracter[mundo.protagonistaId]!.huella}${mundo.anio}${carnet}`).map((p) => {
  const opciones = sortear(p.opciones, p.opciones.length, `${p.texto}${mundo.anio}`);
  return { texto: p.texto, opciones, buena: opciones.indexOf(p.opciones[0]) };
});
const corregir = (mundo: Mundo, carnet: Carnet, respuestas: number[]) => examenTeorico(mundo, carnet).filter((p, i) => respuestas[i] === p.buena).length;
export const probabilidadExamen = (mundo: Mundo) => {
  const { atributos } = caracterDe(mundo, mundo.protagonistaId);
  return limitar(0.55 + (atributos.disciplina - 50) / 220 + (atributos.inteligencia - 50) / 260, 0.25, 0.92);
};
export function motivoNoVehiculo(mundo: Mundo, modelo: string, precio: number, financia?: { importe: number; plazo: number }): string | null {
  const f = vehiculoPorId(modelo), { carnets, vehiculos } = mundo.datos.bienes;
  const comun = general(mundo, f.carnet ? edadCarnet(mundo, f.carnet) : 14);
  if (comun) return comun;
  if (f.carnet && !carnets.includes(f.carnet) && !(f.carnet === 'AM' && carnets.length)) return `Te falta el ${CARNETS[f.carnet].nombre.toLowerCase()}`;
  if (!aparecido('vehiculo', modelo, mundo.anio)) return 'Todavía no existe';
  if (vehiculos.length >= MAXIMO_VEHICULOS) return 'No te cabe ni uno más';
  const pones = precio - (financia?.importe ?? 0);
  if (financia) { const no = !(financia.importe > 0) || financia.importe > precio * 0.9 ? 'Hay que pagar al menos una parte al recogerlo' : motivoNoPrestamo(mundo, financia.importe, financia.plazo, true); if (no) return no; }
  return mundo.datos.dinero.efectivo < pones ? `Te faltan ${enMoneda(mundo, pones - mundo.datos.dinero.efectivo)}` : null;
}
const puesta = (estado: number) => Math.min(90, estado + 25);
/** Cuesta más de lo que sube su precio: arreglar para revender no compensa. */
export const costeRevision = (mundo: Mundo, v: Vehiculo) => Math.round((aqui(mundo, 180) + (valorVehiculo(mundo, { ...v, estado: puesta(v.estado) }) - valorVehiculo(mundo, v)) * 1.15) / 10) * 10;
export const motivoNoRevisar = (mundo: Mundo, v: Vehiculo) => (v.estado > 82 ? 'Está como nuevo' : general(mundo, 14) ?? (mundo.datos.dinero.efectivo < costeRevision(mundo, v) ? `Cuesta ${enMoneda(mundo, costeRevision(mundo, v))}` : null));
export const motivoNoObjeto = (mundo: Mundo, ficha: string) => general(mundo, 14) ?? (!aparecido('objeto', ficha, mundo.anio) ? 'Todavía no existe' : mundo.datos.bienes.objetos.some((o) => o.ficha === ficha) ? 'Ya tienes uno' : mundo.datos.dinero.efectivo < objetoEn(mundo, ficha).precio ? `Te faltan ${enMoneda(mundo, objetoEn(mundo, ficha).precio - mundo.datos.dinero.efectivo)}` : null);
/** A quién le puedes regalar algo, de más a menos cercano. */
export const aQuienRegalar = (mundo: Mundo) => {
  if (enPrision(mundo)) return [];
  const { con } = mundo.datos.vinculos;
  return Object.keys(con).filter((id) => !persona(mundo, id).fallecimiento && !con[id]!.distante && edadDe(mundo, persona(mundo, id)) >= 1 && (esFamilia(mundo, id) || esMiPareja(mundo, id) || con[id]!.cercania >= 30) && vecesHecho(mundo, `regalo:${id}`) < 3).sort((a, b) => con[b]!.cercania - con[a]!.cercania);
};
/** Los anillos que tienes para pedir matrimonio, del más valioso al menos. */
export const tusAnillos = (mundo: Mundo) => mundo.datos.bienes.objetos.filter((o) => objetoPorId(o.ficha).clase === 'anillo').sort((a, b) => b.valor - a.valor);
/** Un anillo ayuda a que te digan que sí. No hace falta que sea caro: lo que cuenta es haberlo pensado. */
export const porAnillo = (mundo: Mundo, o: Objeto) => Math.min(0.2, 0.08 + Math.log10(1 + o.valor / renta(mundo, 150)) * 0.06) + (o.de ? 0.04 : 0);
/** Lo bien que has elegido para esa persona. */
export function acierto(mundo: Mundo, ficha: string, id: string): number {
  const f = objetoPorId(ficha), edad = edadDe(mundo, persona(mundo, id)), pareja = esMiPareja(mundo, id);
  return (f.para === 'ninos' ? (edad <= 12 ? 3 : edad < 18 ? -1 : 0) : f.para === 'pareja' ? (pareja ? 3 : 0) : f.grupo === 'Regalos' ? 1 : 0) + (f.clase === 'anillo' && !pareja && !esFamilia(mundo, id) ? -1 : 0) + (f.aficion && practicaDe(mundo, id, f.aficion) ? 3 : 0);
}
const practicaDe = (mundo: Mundo, id: string, aficion: string) => (HABILIDADES as readonly string[]).includes(aficion) && (caracterDe(mundo, id).habilidades[aficion as Habilidad] ?? 0) >= 25;
export const cercaniaRegalo = (mundo: Mundo, valor: number) => Math.round(Math.min(16, 2 + Math.log2(1 + valor / renta(mundo, 60)) * 2));

/** Un recuerdo de familia, con más historia que precio. */
export function heredarObjeto(ctx: Contexto, de: string): FichaObjeto {
  const { mundo, azar } = ctx, d = mundo.datos.bienes;
  const f = azar.elegir(OBJETOS.filter((o) => ['Accesorios', 'Lujo', 'Coleccionables'].includes(o.grupo) && o.precio >= 60 && o.precio < 6000));
  const { precio } = objetoEn(mundo, f.id);
  d.objetos.push({ id: d.siguiente++, ficha: f.id, valor: precio, compra: precio, desde: mundo.anio, de });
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
  v.estado = Math.max(0, v.estado - azar.entero(2, 5 + Math.round((1 - f.fiable) * 6)));
  pagar('Vehículos', costeVehiculo(mundo, v));
  if (!f.carnet) {
    if (v.edad > 5 && azar.ocurre(0.25)) { d.vehiculos = d.vehiculos.filter((x) => x !== v); contar(`${f.nombre}: la batería ha dicho basta y no compensa cambiarla.`, -1); }
    return;
  }
  const imprudente = (1 + porRasgos(mundo, yo, 'riesgo') * 4) * ((mundo.datos.habitos.adicciones.alcohol ?? 0) >= 30 ? 1.6 : 1) * (edadDe(mundo, protagonista(mundo)) < 25 ? 1.5 : 1);
  if (azar.ocurre((f.tipo === 'moto' ? 0.03 : 0.02) * imprudente)) {
    const valor = valorVehiculo(mundo, v), total = azar.ocurre(0.22);
    if (total) {
      d.vehiculos = d.vehiculos.filter((x) => x !== v);
      if (v.seguro === 'todo') ctx.emitir('dinero.mueve', { concepto: 'Indemnización del seguro', importe: valor });
      ctx.emitir('persona.efecto', { personaId: yo, salud: f.tipo === 'moto' ? -8 : -3 });
      return contar(`Has tenido un accidente y tu ${nombre} ha ido directo al desguace. ${v.seguro === 'todo' ? `El seguro te ha pagado ${enMoneda(mundo, valor)}.` : 'Con el seguro a terceros, no has recuperado nada.'} Podía haber sido mucho peor.`, -9, false);
    }
    v.estado = Math.max(5, v.estado - 14);
    const golpe = v.seguro === 'todo' ? aqui(mundo, 250) : redondo(aqui(mundo, 500) + f.precio * 0.035 * (0.5 + azar.decimal()));
    pagar('Reparaciones del coche', golpe);
    return contar(`Te has llevado una columna del aparcamiento con tu ${nombre}. ${v.seguro === 'todo' ? 'El seguro ha pagado casi todo.' : `Arreglarlo ha costado ${enMoneda(mundo, golpe)}.`}`, -3);
  }
  if (azar.ocurre(limitar((0.05 + v.edad * 0.014) * (1.7 - f.fiable) * (1.5 - v.estado / 110), 0.02, 0.55))) {
    if (!f.clasico && v.edad > 13 && azar.ocurre(0.35)) {
      d.vehiculos = d.vehiculos.filter((x) => x !== v);
      ctx.emitir('dinero.mueve', { concepto: 'Venta de un vehículo', importe: aqui(mundo, 150) });
      return contar(`Tu ${nombre} se ha parado en mitad de la carretera y no ha vuelto a arrancar. En el desguace te han dado ${enMoneda(mundo, aqui(mundo, 150))} y las gracias.`, -4, false);
    }
    const coste = Math.round((aqui(mundo, 160) + f.precio * (0.008 + azar.decimal() * 0.03)) / 10) * 10;
    pagar('Reparaciones del coche', coste);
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
    if (yo.fallecimiento || edadDe(mundo, yo) < 14) return;
    for (const v of [...d.vehiculos]) rodar(ctx, v);
    for (const o of [...d.objetos]) {
      const f = objetoPorId(o.ficha);
      o.valor = Math.max(1, Math.round(o.valor * Math.exp(f.tendencia + azar.normal(f.oscila))));
      if (f.dura) {
        // Lo que no se regala a tiempo se pierde.
        d.objetos = d.objetos.filter((x) => x !== o);
        ctx.emitir('diario.anotar', { texto: `No llegaste a regalarlo, y ya no hay nada que hacer: ${uno(f.nombre)}.`, menor: true });
      } else if (f.grupo === 'Antiguos' && mundo.anio - o.desde > 4 && azar.ocurre(0.3)) {
        d.objetos = d.objetos.filter((x) => x !== o);
        ctx.emitir('diario.anotar', { texto: `${f.nombre}: ha dejado de funcionar justo después de acabarse la garantía.`, menor: true, tipo: 'dinero' });
      } else if (['Accesorios', 'Lujo'].includes(f.grupo) && o.valor > renta(mundo, 150) && azar.ocurre(0.004)) {
        d.objetos = d.objetos.filter((x) => x !== o);
        ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: o.de ? -9 : -4 });
        ctx.emitir('diario.anotar', { texto: `Han entrado a robar en tu casa y se han llevado esto: ${uno(f.nombre)}${o.de ? `, lo que te quedaba de ${o.de}` : ''}.`, importante: true, tipo: 'dinero' });
      }
    }
    d.usados = Array.from({ length: 14 }, (_, i) => {
      const f = azar.elegir(VEHICULOS.filter((x) => aparecido('vehiculo', x.id, mundo.anio - 1) && x.carnet && (i < 8 ? x.precio < 36_000 : i < 12 ? x.precio < 120_000 : true) && (i > 1 || (x.tipo === 'coche' && x.precio < 30_000))));
      const edad = i < 3 ? azar.entero(8, 15) : azar.entero(1, 11), estado = azar.entero(Math.max(25, 78 - edad * 4), Math.max(45, 98 - edad * 3));
      const v = { modelo: f.id, edad: f.clasico ? azar.entero(45, 60) : edad, estado };
      return { ...v, id: d.siguiente++, precio: Math.round((valorVehiculo(mundo, v) * (1.04 + azar.decimal() * 0.14)) / 50) * 50 };
    }).sort((a, b) => a.precio - b.precio);
  },

  escucha: {
    'carnet.examen'(ctx, { carnet, respuestas }) {
      const { mundo, azar } = ctx, d = mundo.datos.bienes, c = CARNETS[carnet];
      const motivo = motivoNoExamen(mundo, carnet);
      if (motivo) throw new Error(motivo);
      const repite = d.examen[carnet] !== undefined;
      d.examen[carnet] = mundo.anio;
      hacer(ctx, reqExamen(mundo, carnet));
      ctx.emitir('dinero.mueve', { concepto: 'Autoescuela', importe: -Math.round(costeCarnet(mundo, carnet) * (repite ? 0.45 : 1)) });
      const aciertos = respuestas && corregir(mundo, carnet, respuestas);
      if (aciertos !== undefined && aciertos < PARA_APROBAR) {
        ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: -4 });
        return ctx.emitir('diario.anotar', { texto: `Has suspendido el teórico del ${c.nombre.toLowerCase()}: ${aciertos} aciertos de ${PREGUNTAS_EXAMEN}. Hacían falta ${PARA_APROBAR}.`, menor: true });
      }
      const bien = azar.ocurre(probabilidadExamen(mundo) + (repite ? 0.15 : 0) + (aciertos === undefined ? 0 : aciertos === PREGUNTAS_EXAMEN ? 0.16 : 0.08));
      if (bien) d.carnets.push(carnet);
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: bien ? 8 : -4 });
      ctx.emitir('diario.anotar', { texto: bien ? `Has aprobado el examen práctico. Ya tienes el ${c.nombre.toLowerCase()}.` : azar.elegir(['Has suspendido el práctico por no ver un stop. El stop, desde luego, estaba.', 'Has suspendido. El examinador ha dicho «gracias» con un tono que lo decía todo.', 'Se te ha calado tres veces y el examen ha terminado antes de salir de la calle.']), importante: bien, menor: !bien });
    },

    'vehiculo.comprar'(ctx, { modelo, usado, seguro, financia }) {
      const { mundo } = ctx, d = mundo.datos.bienes, f = vehiculoEn(mundo, modelo);
      const segunda = usado === null ? null : d.usados.find((u) => u.id === usado && u.modelo === modelo);
      if (segunda === undefined) throw new Error('Ese ya no está a la venta');
      const precio = segunda?.precio ?? f.precio, motivo = motivoNoVehiculo(mundo, modelo, precio, financia);
      if (motivo) throw new Error(motivo);
      const primero = !d.vehiculos.length;
      d.vehiculos.push({ id: d.siguiente++, modelo, edad: segunda?.edad ?? (f.clasico ? 50 : 0), estado: segunda?.estado ?? (f.clasico ? 80 : 100), seguro, desde: mundo.anio });
      if (segunda) d.usados = d.usados.filter((u) => u !== segunda);
      if (financia) ctx.emitir('dinero.prestamo', { ...financia, vehiculo: d.vehiculos.at(-1)!.id });
      ctx.emitir('dinero.mueve', { concepto: 'Compra de un vehículo', importe: -precio });
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: Math.round(f.animo * (primero ? 1.3 : 0.8) * (segunda ? 0.8 : 1)) });
      ctx.emitir('diario.anotar', { texto: `Has comprado un vehículo${segunda ? ' de segunda mano' : ''}: ${unVehiculo(f)}, por ${enMoneda(mundo, precio)}. ${segunda ? 'Huele a pino y a otra familia.' : primero ? 'Has dado tres vueltas a la manzana sin ir a ninguna parte.' : 'Has aparcado lejos de los demás, por si acaso.'}`, importante: primero || precio > mundial(mundo, 40_000), tipo: 'dinero' });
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
      ctx.emitir('dinero.mueve', { concepto: 'Reparaciones del coche', importe: -costeRevision(mundo, v) });
      v.estado = puesta(v.estado);
      ctx.emitir('diario.anotar', { texto: 'Has llevado el vehículo al taller para una puesta a punto. Ahora suena a motor y no a lavadora.', menor: true, tipo: 'dinero' });
    },

    'objeto.comprar'(ctx, { ficha }) {
      const { mundo } = ctx, d = mundo.datos.bienes, f = objetoEn(mundo, ficha), motivo = motivoNoObjeto(mundo, ficha);
      if (motivo) throw new Error(motivo);
      d.objetos.push({ id: d.siguiente++, ficha, valor: f.precio, compra: f.precio, desde: mundo.anio });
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

    'objeto.regalar'(ctx, { id, personaId }) {
      const { mundo } = ctx, d = mundo.datos.bienes, o = suyo(d.objetos, id);
      if (general(mundo, 14) || !aQuienRegalar(mundo).includes(personaId)) throw new Error('No puedes regalárselo');
      d.objetos = d.objetos.filter((x) => x !== o);
      const r = mundo.datos.riqueza[personaId];
      if (r) r.ahorros += o.valor;
      const v = vinculoCon(mundo, personaId)!, f = objetoPorId(o.ficha), bien = acierto(mundo, o.ficha, personaId);
      // El segundo regalo del año ya no sorprende igual.
      const parte = hacer(ctx, { clave: `regalo:${personaId}`, porAnio: 3 });
      ctx.emitir('vinculo.cambia', { personaId, cercania: Math.max(1, Math.round((cercaniaRegalo(mundo, o.valor) + bien + (o.de ? 3 : 0)) * parte)) });
      ctx.emitir('persona.efecto', { personaId, felicidad: Math.max(1, Math.round((5 + bien) * parte)) });
      if (f.aficion === 'musica') ctx.emitir('persona.aprende', { personaId, habilidad: ['musica', 3] });
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 3 });
      ctx.emitir('diario.anotar', { texto: `Le has hecho un regalo a {persona}: ${uno(f.nombre)}. ${bien >= 3 ? 'Has acertado de lleno.' : bien < 0 ? 'Ha puesto cara de no saber muy bien qué hacer con ello.' : v.cercania > 60 ? 'Te ha abrazado antes de terminar de abrirlo.' : 'No sabía qué decir.'}`, personas: [personaId], tipo: esMiPareja(mundo, personaId) ? 'amor' : esFamilia(mundo, personaId) ? 'familia' : 'amistad', menor: o.valor < renta(mundo, 1500) });
    },

    'objeto.entregar'({ mundo }, { id, personaId }) {
      const d = mundo.datos.bienes, o = suyo(d.objetos, id), r = mundo.datos.riqueza[personaId];
      d.objetos = d.objetos.filter((x) => x !== o);
      if (r) r.ahorros += o.valor;
    },

    /** Practicar con un buen instrumento o una buena cámara cunde más. */
    'ocio.aficion'(ctx, { id }) {
      const { mundo } = ctx;
      const mejor = Math.max(0, ...mundo.datos.bienes.objetos.map((o) => objetoPorId(o.ficha)).filter((f) => f.aficion === id).map((f) => f.calidad));
      if (!mejor) return;
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 0.8 });
      if ((HABILIDADES as readonly string[]).includes(id)) ctx.emitir('persona.aprende', { personaId: mundo.protagonistaId, habilidad: [id as Habilidad, 0.6 + mejor * 0.25] });
    },
  },
};
