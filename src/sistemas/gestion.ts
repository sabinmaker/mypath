/** Lo que decides de cada empresa: tamaño del local, precios, calidad y anuncios. Y lo que hay enfrente: la competencia, con nombre. */
import { CALIDADES, CON_RIVAL, CORRIENTE, encaja, MEDIOS, NORMAL, TAMANOS, type ConRival, type FichaMedio, type Medio } from '../datos/gestion';
import { nombresDe } from '../datos/lugares/culturas';
import { negocioPorId } from '../datos/negocios';
import { articulosDe, PROPIO } from '../datos/propio';
import { ciudadPorId } from '../datos/paises';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { azarDe } from './aparte';
import { caracterDe, soltura } from './caracter';
import { cambioEnEmpresa, cuentasEmpresa, mandar, mandas, negocioEn, plantillaIdeal, rentaEn, tuEmpresa, type CuentasEmpresa, type Empresa } from './empresas';
import { redondo } from './lugar';
import { demandaGeneral } from './mercado';
import { efectoMundo } from './noticias';
import { sortearApellidos, sortearCultura, sortearNombre } from './nombres';
import { CON_NOMBRE, efectoOferta, equipoDe, ofertaDe, tarifaDe, type Trabajador } from './plantilla';
import { limitar } from './salud';
import { conSuerte } from './suerte';
import { enMoneda, segunGenero } from './textos';

export interface Competidor { nombre: string; /** Quien lo lleva. */ quien: string; mujer: boolean; desde: number; /** De 0 a 100: la clientela que se lleva. */ fuerza: number; precio: -1 | 0 | 1; /** Cuándo fuiste a mirar. */ mirado?: number; hecho?: { anio: number; que: ConRival[] } }
export interface Informe { anio: number; ventas: number; beneficio: number; /** Lo que esperabas, de menos a más. */ esperaba: [number, number]; bien: string[]; mal: string[] }
export interface LoQueDecides {
  tamano?: number; calidad?: number; medios?: Medio[];
  /** Tus precios, por cosa: 1 es lo que se cobra normalmente. */
  tarifas?: Record<string, number>;
  reformada?: number;
  competidores?: Competidor[];
  informe?: Informe;
}
declare module '../motor/tipos' {
  interface Eventos {
    'empresa.gestionar': { id: number; tarifas?: Record<string, number>; medios?: Medio[]; calidad?: number };
    /** Al mismo tamaño es un lavado de cara. */
    'empresa.reformar': { id: number; tamano: number };
    'empresa.rival': { id: number; cual: number; que: ConRival };
  }
}
export const TARIFA_MIN = 0.6, TARIFA_MAX = 1.8;
export const tamanoDe = (e: Empresa) => TAMANOS[e.tamano ?? NORMAL]!;
export const calidadDe = (e: Empresa) => CALIDADES[e.calidad ?? CORRIENTE]!;
/** Quien marcaba «anunciarse» antes de poder elegir dónde, lo hacía por la radio. */
export const mediosDe = (e: Empresa): Medio[] => e.medios ?? (e.publicidad ? ['radio'] : []);
const sectorDe = (e: Empresa) => negocioPorId(e.tipo).sector;
/** Cada anuncio más se nota algo menos: llega a la misma gente. */
export function efectoMedios(e: Empresa): { clientes: number; coste: number; fama: number } {
  const van = mediosDe(e).map((m) => ({ ...(MEDIOS[m] as FichaMedio), trae: MEDIOS[m].clientes * encaja(m, sectorDe(e)) })).sort((a, b) => b.trae - a.trae);
  return { clientes: 1 + van.reduce((n, x, i) => n + x.trae * 0.8 ** i, 0), coste: van.reduce((n, x) => n + x.coste, 0), fama: van.reduce((n, x) => n + x.fama, 0) };
}
export const costeMedio = (mundo: Mundo, e: Empresa, m: Medio) => redondo(rentaEn(mundo, e.ciudadId, negocioPorId(e.tipo).mercado * tamanoDe(e).mercado * e.locales * MEDIOS[m].coste));
export const motivoNoMedio = (e: Empresa, m: Medio) => ((MEDIOS[m] as FichaMedio).grande && e.locales < 3 && (e.tamano ?? NORMAL) < 2 ? 'Hace falta un local grande o tener tres' : null);

/** Cuánto se fía la previsión: quien entiende de negocios acierta más. */
export function previsionDe(mundo: Mundo, e: Empresa): { ventas: [number, number]; beneficio: [number, number] } {
  const sabe = e.director ? e.director.gestion : soltura(caracterDe(mundo, mundo.protagonistaId), 'negocios'), margen = 0.25 - sabe * 0.0012, bajo = cuentasEmpresa(mundo, e, 1 - margen), alto = cuentasEmpresa(mundo, e, 1 + margen);
  const de = (n: number) => { const paso = 10 ** Math.max(2, Math.floor(Math.log10(Math.max(1, Math.abs(n)))) - 1); return Math.round(n / paso) * paso + 0; };
  return { ventas: [de(bajo.ventas), de(alto.ventas)], beneficio: [de(Math.min(bajo.beneficio, alto.beneficio)), de(Math.max(bajo.beneficio, alto.beneficio))] };
}

// ---------- El local ----------

const obra = (mundo: Mundo, e: Empresa, tamano: number) => negocioEn(mundo, e.tipo, e.ciudadId, tamano).inversion;
export const costeReforma = (mundo: Mundo, e: Empresa, tamano: number) => redondo(e.locales * (tamano === (e.tamano ?? NORMAL) ? obra(mundo, e, tamano) * 0.12 : (obra(mundo, e, tamano) - obra(mundo, e, e.tamano ?? NORMAL)) * 0.75));
export function motivoNoReforma(mundo: Mundo, e: Empresa, tamano: number): string | null {
  const igual = tamano === (e.tamano ?? NORMAL);
  return mandar(mundo, e) ?? (!TAMANOS[tamano] || tamano < (e.tamano ?? NORMAL) ? 'Solo se puede ir a más' : !e.historial.length ? 'Acabas de abrir: espera un año' : igual && e.reformada !== undefined && mundo.anio - e.reformada < 5 ? `Se renovó hace poco. Podrás en ${e.reformada + 5}`
    : e.caja < costeReforma(mundo, e, tamano) ? `La empresa necesita ${enMoneda(mundo, costeReforma(mundo, e, tamano))} en caja` : null);
}

// ---------- La competencia ----------

const CUANTOS = 3;
function crearCompetidor(mundo: Mundo, e: Empresa, clave: string, desde: number, usados: string[]): Competidor {
  const azar = azarDe(mundo, clave), f = negocioPorId(e.tipo), { paisId } = ciudadPorId(e.ciudadId), cultura = sortearCultura(azar, paisId, e.ciudadId), mujer = azar.ocurre(0.5), sexo = mujer ? 'mujer' : 'hombre';
  const apellido = sortearApellidos(azar, cultura, sexo).split(' ')[0]!, quien = `${sortearNombre(azar, nombresDe(cultura, sexo, desde - 40))} ${apellido}`, libre = f.nombres.filter((n) => n !== e.nombre && !usados.includes(n));
  return { nombre: libre.length && azar.ocurre(0.6) ? azar.elegir(libre) : azar.ocurre(0.5) ? `Casa ${apellido}` : `${f.nombre.split(' ')[0]} ${apellido}`, quien, mujer, desde, fuerza: Math.round(limitar(e.rivales + azar.normal(14), 15, 90)), precio: azar.elegir([-1, 0, 0, 1] as const) };
}
export function competidoresDe(mundo: Mundo, e: Empresa): Competidor[] {
  if (e.competidores) return e.competidores;
  const lista: Competidor[] = [], fijo = { ...mundo, anio: e.desde };
  for (let i = 0; i < CUANTOS; i++) lista.push(crearCompetidor(fijo, e, `rival:${e.id}:${i}`, e.desde - 2 - i * 5, lista.map((x) => x.nombre)));
  return lista;
}
export const costeRival = (mundo: Mundo, e: Empresa, c: Competidor, que: ConRival) => redondo(que === 'comprar' ? obra(mundo, e, NORMAL) * (0.4 + c.fuerza * 0.007) : rentaEn(mundo, e.ciudadId, negocioPorId(e.tipo).mercado * CON_RIVAL[que].coste * e.locales));
export const probabilidadRival = (mundo: Mundo, e: Empresa, c: Competidor, que: ConRival) => { const { carisma } = caracterDe(mundo, mundo.protagonistaId).atributos; return que === 'mirar' || que === 'comprar' ? 1 : conSuerte(mundo, limitar(0.5 + (que === 'fichar' ? (carisma - 50) / 120 : (e.fama - c.fuerza) / 150), 0.12, 0.9)); };
export function motivoNoRival(mundo: Mundo, e: Empresa, c: Competidor, que: ConRival): string | null {
  const coste = costeRival(mundo, e, c, que);
  return mandar(mundo, e) ?? (c.hecho?.anio === mundo.anio && c.hecho.que.includes(que) ? 'Ya lo has hecho este año' : que === 'comprar' && e.historial.length < 2 ? 'Espera a llevar dos años abierto' : coste && e.caja < coste ? `La empresa necesita ${enMoneda(mundo, coste)} en caja` : null);
}
export const comoEsRival = (c: Competidor) => `${c.fuerza >= 66 ? 'Se lleva a media clientela' : c.fuerza >= 40 ? 'Le va bien' : 'Le cuesta llegar a fin de mes'} y cobra ${c.precio > 0 ? 'más caro que tú' : c.precio < 0 ? 'más barato que tú' : 'más o menos como tú'}`;

/** Un año más para los de enfrente. Usa su propio azar. */
export function pasaCompetencia(ctx: Contexto, e: Empresa) {
  const { mundo } = ctx, azar = azarDe(mundo, `competencia:${e.id}`), cuenta = (texto: string) => { if (mandas(e) && !(e.director && e.delega)) ctx.emitir('diario.anotar', { texto, menor: true, tipo: 'dinero' }); };
  let lista = competidoresDe(mundo, e).map((c) => ({ ...c, fuerza: Math.round(limitar(c.fuerza + (e.rivales - c.fuerza) * 0.12 + azar.normal(7), 4, 96)) }));
  const cierra = lista.find((c) => c.fuerza < 14);
  if (cierra) { lista = lista.filter((c) => c !== cierra); e.rivales = Math.round(limitar(e.rivales - 5, 5, 95)); cuenta(`Ha cerrado ${cierra.nombre}, de la competencia de ${e.nombre}. Hay un cartel de «se traspasa» y otro de «gracias a todos».`); }
  else if (lista.length < CUANTOS && azar.ocurre(0.4)) { const nuevo = crearCompetidor(mundo, e, `rival:${e.id}:${mundo.anio}`, mundo.anio, lista.map((x) => x.nombre)); lista.push(nuevo); e.rivales = Math.round(limitar(e.rivales + 5, 5, 95)); cuenta(`Ha abierto ${nuevo.nombre}, cerca de ${e.nombre}. ${nuevo.quien} ha venido a presentarse y se ha llevado un folleto.`); }
  e.competidores = lista;
}

// ---------- El porqué de cada año ----------

/** Compara cada cosa con lo corriente y se queda con lo que más ha pesado. */
export function informar(mundo: Mundo, e: Empresa, c: CuentasEmpresa, suerte: number, esperaba: [number, number]): Informe {
  const vende = efectoOferta(mundo, e), medios = efectoMedios(e), van = mediosDe(e), edad = mundo.anio - e.desde, eco = demandaGeneral(mundo) * (1 + efectoMundo(mundo, 'demanda')), rival = [...competidoresDe(mundo, e)].sort((a, b) => b.fuerza - a.fuerza)[0];
  const mejor = [...van].sort((a, b) => encaja(b, sectorDe(e)) * MEDIOS[b].clientes - encaja(a, sectorDe(e)) * MEDIOS[a].clientes)[0], ideal = plantillaIdeal(mundo, e), de = (m: Medio) => MEDIOS[m].nombre.toLowerCase();
  const pesos: [number, string, string][] = [
    [Math.log(0.45 + e.fama * 0.011), 'Se habla bien de vosotros y eso trae gente.', 'No se habla bien de vosotros, y se nota en la puerta.'],
    [Math.log(1.12 - e.rivales * 0.003) * 1.4, 'Este año la competencia ha apretado poco.', rival ? `${rival.nombre} os ha quitado clientela.` : 'Hay mucha competencia.'],
    [Math.log(vende.clientes), 'Lo que ofrecéis gusta más que lo de los demás.', 'Parte de lo que ofrecéis no lo pide casi nadie.'],
    [Math.log(vende.tarifa), 'Con esos precios ha entrado más gente.', 'Con esos precios ha entrado menos gente.'],
    [vende.tarifaMargen, 'Con vuestros precios, cada venta deja más.', 'A esos precios, cada venta deja muy poco.'],
    [Math.log(calidadDe(e).clientes) * 1.5, 'La calidad se ha notado: la gente vuelve.', 'Se quejan de la calidad.'],
    [(medios.clientes - 1) * 0.8, mejor ? `Anunciaros ha funcionado, sobre todo ${{ redes: 'en redes', buzones: 'con los folletos', carteles: 'con los carteles', radio: 'en la radio', prensa: 'en las revistas', equipo: 'con el equipo del barrio', television: 'en la tele' }[mejor]}.` : '', ''],
    [Math.log(e.tiron), 'La idea ha caído bien donde estáis.', 'Por donde estáis no pasa tanta gente como creías.'],
    [edad <= 1 ? Math.log(0.68) * 0.6 : edad === 2 ? Math.log(0.88) * 0.6 : 0, '', 'Casi nadie sabía todavía que existíais.'],
    [Math.log(eco) * 1.5, 'Ha sido un buen año para todo el mundo: la gente gastaba.', 'Con la economía así, la gente ha gastado menos.'],
    [Math.log(suerte), 'Ha habido más movimiento del normal, sin que nadie sepa explicarlo.', 'Ha sido un año raro, con semanas enteras sin nadie.'],
    [c.faltanManos ? -Math.log(c.demanda / Math.max(1, c.ventas)) : 0, '', `Se ha quedado gente sin atender: con ${e.empleados === 1 ? 'una persona' : e.empleados ? `${e.empleados} personas` : 'nadie contratado'} no llegáis.`],
    [e.empleados > ideal + 1 ? -0.05 * (e.empleados - ideal) : 0, '', 'Sobra plantilla para lo que se vende.'],
    [c.intereses > c.ventas * 0.04 ? -c.intereses / Math.max(1, c.ventas) : 0, '', 'Los intereses del préstamo se han comido una parte.'],
    [e.contrato ? 0.12 : 0, 'El contrato grande ha dado mucho trabajo.', ''],
  ];
  const mal = van.filter((m) => encaja(m, sectorDe(e)) < 1);
  if (mal.length) pesos.push([-0.07, '', `Lo gastado en ${de(mal[0]!)} casi no se ha notado.`]);
  const orden = pesos.filter(([n]) => Math.abs(n) > 0.03).sort((a, b) => Math.abs(b[0]) - Math.abs(a[0]));
  return { anio: mundo.anio, ventas: c.ventas, beneficio: c.beneficio, esperaba, bien: orden.filter(([n, si]) => n > 0 && si).slice(0, 2).map((x) => x[1]), mal: orden.filter(([n, , no]) => n < 0 && no).slice(0, 2).map((x) => x[2]) };
}

export const gestion: Sistema = {
  id: 'gestion',
  propio: true,
  iniciar() {},
  escucha: {
    'empresa.gestionar'({ mundo }, { id, tarifas, medios, calidad }) {
      const e = tuEmpresa(mundo, id), motivo = mandar(mundo, e);
      if (motivo) throw new Error(motivo);
      if (tarifas) {
        const valen = articulosDe(e.tipo, e.cocina).map((a) => a.id);
        const nuevas = Object.fromEntries(valen.map((x) => [x, tarifas[x] ?? tarifaDe(e, x)]));
        for (const n of Object.values(nuevas)) if (!(n >= TARIFA_MIN - 0.001 && n <= TARIFA_MAX + 0.001)) throw new Error('Ese precio no es posible');
        e.tarifas = Object.fromEntries(Object.entries(nuevas).map(([x, n]) => [x, Math.round(n * 100) / 100]));
        e.precios = 'normales';
      }
      if (medios) {
        const van = [...new Set(medios)];
        for (const m of van) { const no = !MEDIOS[m] ? 'Ahí no puedes anunciarte' : motivoNoMedio(e, m); if (no) throw new Error(no); }
        e.medios = van; e.publicidad = false;
      }
      if (calidad !== undefined) { if (!CALIDADES[calidad]) throw new Error('Esa calidad no existe'); e.calidad = calidad; }
    },
    'empresa.reformar'(ctx, { id, tamano }) {
      const { mundo } = ctx, e = tuEmpresa(mundo, id), motivo = motivoNoReforma(mundo, e, tamano), igual = tamano === (e.tamano ?? NORMAL), ideal = plantillaIdeal(mundo, e);
      if (motivo) throw new Error(motivo);
      e.caja -= costeReforma(mundo, e, tamano);
      e.reformada = mundo.anio;
      if (igual) cambioEnEmpresa(e, { fama: 9, clientes: 1.04 });
      else { e.tamano = tamano; cambioEnEmpresa(e, { fama: 4 }); e.empleados += Math.max(0, plantillaIdeal(mundo, e) - ideal); }
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 4 });
      ctx.emitir('diario.anotar', { texto: igual ? `${e.nombre} ha cerrado diez días y ha vuelto con pintura nueva, buena luz y sillas que no cojean.` : `${e.nombre} ha tirado un tabique y ahora es un local ${TAMANOS[tamano]!.nombre.toLowerCase()}. Todavía suena a eco.`, importante: !igual, tipo: 'dinero' });
    },
    'empresa.rival'(ctx, { id, cual, que }) {
      const { mundo, azar } = ctx, e = tuEmpresa(mundo, id), lista = competidoresDe(mundo, e).map((c) => ({ ...c })), c = lista[cual];
      if (!c || !CON_RIVAL[que]) throw new Error('Ese negocio ya no está');
      const motivo = motivoNoRival(mundo, e, c, que);
      if (motivo) throw new Error(motivo);
      const coste = costeRival(mundo, e, c, que), bien = azar.ocurre(probabilidadRival(mundo, e, c, que)), di = (texto: string, importante = false) => ctx.emitir('diario.anotar', { texto: segunGenero(texto, c.mujer ? 'mujer' : 'hombre'), decision: `${CON_RIVAL[que].nombre}: ${c.nombre}`, importante, tipo: 'dinero' });
      e.caja -= coste;
      c.hecho = { anio: mundo.anio, que: [...(c.hecho?.anio === mundo.anio ? c.hecho.que : []), que] };
      e.competidores = lista;
      if (que === 'mirar') { c.mirado = mundo.anio; return di(`Has ido a ${c.nombre} con gafas de sol. ${comoEsRival(c)}. ${c.quien} te ha reconocido y te ha invitado a un café.`); }
      if (que === 'campana') {
        c.fuerza = Math.round(limitar(c.fuerza - (bien ? 14 : 2), 4)); e.rivales = Math.round(limitar(e.rivales - (bien ? 7 : 1), 5, 95)); cambioEnEmpresa(e, { fama: bien ? 3 : -2 });
        return di(bien ? `Habéis abierto los domingos y ${c.nombre} no lo ha visto venir. Una parte de su clientela ya es vuestra.` : `Habéis sacado ofertas, y ${c.nombre} ha sacado las mismas con mejor letra.`);
      }
      if (que === 'fichar') {
        if (!bien) return di(`La mejor persona de ${c.nombre} te ha escuchado, te ha dado las gracias y se lo ha contado todo a ${c.quien}.`);
        const { paisId } = ciudadPorId(e.ciudadId), sexo = azar.ocurre(0.5) ? 'mujer' as const : 'hombre' as const, cultura = sortearCultura(azar, paisId, e.ciudadId), equipo = equipoDe(mundo, e), edad = azar.entero(26, 52);
        const suya: Trabajador = { nombre: `${sortearNombre(azar, nombresDe(cultura, sexo, mundo.anio - edad))} ${sortearApellidos(azar, cultura, sexo).split(' ')[0]}`, sexo, nacido: mundo.anio - edad, puesto: equipo[0]?.puesto ?? (sexo === 'mujer' ? 'Empleada' : 'Empleado'), desde: mundo.anio, rinde: azar.entero(78, 91), animo: 74, sueldo: 1.15 };
        // Con la plantilla llena, quien se conoce por su nombre es quien llega nuevo.
        e.equipo = [suya, ...equipo].slice(0, CON_NOMBRE); e.empleados += 1;
        c.fuerza = Math.round(limitar(c.fuerza - 9, 4)); e.rivales = Math.round(limitar(e.rivales - 3, 5, 95));
        return di(`${suya.nombre} deja ${c.nombre} y se viene con vosotros. Se ha traído hasta su taza.`);
      }
      e.competidores = lista.filter((x) => x !== c);
      e.locales += 1; e.empleados += Math.max(1, Math.round((negocioPorId(e.tipo).mercado * 0.4 * (0.6 + c.fuerza / 100)) / negocioPorId(e.tipo).porPersona));
      e.rivales = Math.round(limitar(e.rivales - 13, 5, 95));
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 6 });
      di(`${e.nombre} ha comprado ${c.nombre} por ${enMoneda(mundo, coste)}. ${c.quien} ha dejado las llaves, una libreta y un aviso sobre la nevera. Ya son ${e.locales} locales.`, true);
    },
  },
};
export const tieneTarifas = (e: Empresa) => !!PROPIO[e.tipo] && ofertaDe(e).some((x) => tarifaDe(e, x) !== 1);
