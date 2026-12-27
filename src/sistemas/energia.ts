import { motivoDondeEstas } from './ausencia';
import { DEDICACION } from '../datos/autonomo';
import { TURNOS } from '../datos/condiciones';
import { oficioPorId } from '../datos/oficios';
import { soloRatos } from './autonomo';
import { deGestion } from '../datos/crecimiento';
import { ENERGIA, REPETIDO, VECES } from '../datos/energia';
import type { Momento } from '../datos/sucesos/fichas';
import { edadDe, protagonista } from '../motor/consultas';
import { aTuCargo } from './empresas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { enfermedadPorId } from '../datos/enfermedades';
import { lesionQueLimita } from './atencion';
import { seMueveRapido } from './bienes';
import { caracterDe } from './caracter';
import { conviviente } from './dinero';
import { exposicion } from './habitos';
import { efectoMundo } from './noticias';
import { hijosDe } from './parentesco';
import { genDe, limitar, saludDe } from './salud';
import { enMoneda } from './textos';

declare module '../motor/tipos' {
  interface DatosSistemas {
    /** La energía del protagonista y lo que ya ha hecho este año. */
    energia: {
      valor: number;
      /** Lo que ha contado para empezar el año con esa energía. */
      motivos: [texto: string, puntos: number][];
      /** Cuántas veces has hecho cada cosa este año. */
      veces: Record<string, number>;
    };
  }
  interface Eventos {
    'energia.cambia': { puntos: number };
    /** Has hecho algo por tu cuenta. `momentos` dice qué clase de imprevistos pueden surgir ahí. */
    'actividad.hecha': { clave: string; momentos: Momento[]; personaId?: string };
  }
}

/** Lo que exige una acción. Cualquier sistema nuevo puede usarlo sin tocar el motor. */
export interface Requisitos {
  /** La identifica dentro del año: «aficion:yoga», «viaje:paris». */
  clave: string;
  energia?: number;
  /** Requiere esfuerzo del cuerpo: cansa más con mala salud y hay situaciones en que no se puede. */
  fisica?: boolean;
  coste?: number;
  edad?: [min: number, max: number];
  porAnio?: number;
}

export const energiaDe = (mundo: Mundo) => Math.round(mundo.datos.energia.valor);
export const vecesHecho = (mundo: Mundo, clave: string) => mundo.datos.energia.veces[clave] ?? 0;
/** Cuántas veces se puede hacer algo en un año: su propio límite o el de su grupo. */
const limite = (r: Requisitos) => r.porAnio ?? VECES[r.clave] ?? VECES[r.clave.split(':')[0]!] ?? 1;

/** Energía que cuesta de verdad, contando el estado del cuerpo. */
export function costeEnergia(mundo: Mundo, { energia = 0, fisica }: Pick<Requisitos, 'energia' | 'fisica'>): number {
  if (!fisica || energia <= 0) return energia;
  const yo = protagonista(mundo);
  const flojo = limitar((70 - saludDe(mundo, yo.id)) / 70, 0, 1) + limitar((edadDe(mundo, yo) - 60) / 60, 0, 0.5);
  return Math.round(energia * (1 + Math.min(1, flojo) * ENERGIA.extraFisico));
}

/** Por qué no se puede hacer algo ahora, o `null` si se puede. */
export function motivoNoHacer(mundo: Mundo, r: Requisitos): string | null {
  const yo = protagonista(mundo), edad = edadDe(mundo, yo);
  if (yo.fallecimiento) return 'Esta vida ha terminado';
  if (r.edad && edad < r.edad[0]) return `A partir de los ${r.edad[0]} años`;
  if (r.edad && edad > r.edad[1]) return 'Tu cuerpo ya no está para esto';
  const donde = motivoDondeEstas(mundo, r.clave);
  if (donde) return donde;
  const veces = limite(r);
  if (vecesHecho(mundo, r.clave) >= veces) return veces === 1 ? 'Ya lo has hecho este año' : `Este año ya lo has hecho ${veces} veces`;
  if (mundo.datos.sucesos.pendiente) return 'Antes tienes que tomar la decisión pendiente';
  if (r.fisica && (mundo.datos.enfermedades.baja >= ENERGIA.bajaSinEsfuerzo || saludDe(mundo, yo.id) < ENERGIA.saludSinEsfuerzo)) return 'Tu salud no te lo permite';
  const lesion = r.fisica && lesionQueLimita(mundo);
  if (lesion) return `Te estás recuperando: ${enfermedadPorId(lesion.id).nombre}`;
  const cansa = costeEnergia(mundo, r);
  if (cansa > 0 && mundo.datos.energia.valor < cansa) return `Te falta energía: necesitas ${cansa}`;
  return r.coste && mundo.datos.dinero.efectivo < r.coste ? `Necesitas ${enMoneda(mundo, r.coste)}` : null;
}

/** Hace algo: comprueba que se puede, gasta la energía y lo cuenta. Devuelve lo que rinde repetirlo. */
export function hacer(ctx: Contexto, r: Requisitos): number {
  const { mundo } = ctx;
  const motivo = motivoNoHacer(mundo, r);
  if (motivo) throw new Error(motivo);
  const e = mundo.datos.energia, veces = vecesHecho(mundo, r.clave);
  e.valor = limitar(e.valor - costeEnergia(mundo, r));
  e.veces[r.clave] = veces + 1;
  const rinde = REPETIDO[Math.min(veces, REPETIDO.length - 1)]!, suben = deGestion(r.clave);
  if (suben) ctx.emitir('persona.aprende', { personaId: mundo.protagonistaId, atributos: Object.fromEntries(Object.entries(suben).map(([a, n]) => [a, n * rinde])) });
  return rinde;
}

function porEdad(edad: number): number {
  const t = ENERGIA.porEdad;
  const i = t.findIndex(([e]) => e >= edad);
  if (i < 0) return t.at(-1)![1];
  if (i === 0) return t[0]![1];
  const [e0, v0] = t[i - 1]!, [e1, v1] = t[i]!;
  return v0 + ((v1 - v0) * (edad - e0)) / (e1 - e0);
}

/** Con cuánta energía se empieza el año, y por qué. */
export function recuperacion(mundo: Mundo): { valor: number; motivos: [string, number][] } {
  const yo = protagonista(mundo), edad = edadDe(mundo, yo);
  const { trabajo: { empleo, esfuerzo }, estudios, habitos: { grado, adicciones }, enfermedades: { baja }, autonomo: { actual: porCuenta } } = mundo.datos;
  const motivos: [string, number][] = [['A tu edad', Math.round(porEdad(edad))]];
  const lesion = lesionQueLimita(mundo), enganchado = edad >= 14 && Object.values(adicciones).some((x) => x! >= 40);
  const sano = baja < ENERGIA.bajaQueSeNota && !lesion && !enganchado, [desde, hasta] = ENERGIA.empiezaANotarse;
  /** Cuánto se nota lo cotidiano, de 0 a 1: nada si eres joven y estás sano. */
  const seNota = sano ? limitar((edad - desde) / (hasta - desde), 0, 1) : 1;
  let total = motivos[0]![1];
  const cuenta = (texto: string, puntos: number) => { total += puntos; if (Math.round(puntos)) motivos.push([texto, Math.round(puntos)]); };
  const dia: [string, number][] = [];
  const suma = (texto: string, puntos: number) => void (puntos && dia.push([texto, puntos]));
  if (empleo?.jornada === 'completa') suma('Trabajas a jornada completa', ENERGIA.jornadaCompleta);
  else if (empleo) suma('Trabajas unas horas', ENERGIA.mediaJornada);
  if (empleo?.jornada === 'completa' && seMueveRapido(mundo)) suma('Vas y vienes en tu vehículo', ENERGIA.vehiculoPropio);
  if (empleo?.jornada === 'completa') {
    suma(empleo.horas > 40 ? 'Trabajas muchas horas' : 'Tu jornada es corta', -(empleo.horas - 40) * 0.8);
    suma(`Horario: ${TURNOS[empleo.turno].nombre.toLowerCase()}`, TURNOS[empleo.turno].energia);
    if (empleo.ventajas.includes('casa')) suma('Trabajas días desde casa', 3);
    if (empleo.ventajas.includes('remoto')) suma('Trabajas siempre desde casa', 5);
    if (oficioPorId(empleo.oficio).viaja) suma('Viajas por trabajo', -3);
  }
  if (porCuenta) suma('Trabajas por tu cuenta', DEDICACION[soloRatos(mundo) ? 'ratos' : porCuenta.dedicacion].energia);
  if (empleo && esfuerzo === 'mucho') suma('Te esfuerzas a fondo en el trabajo', ENERGIA.aFondo);
  const tuyas = aTuCargo(mundo);
  if (tuyas.length) suma(tuyas.length > 1 ? 'Llevas varios negocios' : 'Llevas un negocio', tuyas.length > 1 ? ENERGIA.variosNegocios : ENERGIA.negocio);
  if (estudios.curso && edad >= 12) suma('Estudias', ENERGIA.estudios);
  if (estudios.curso && empleo?.jornada === 'completa') suma('Estudias y trabajas a la vez', -8);
  if (estudios.curso && edad >= 12 && estudios.esfuerzo === 'mucho') suma('Estudias a fondo', ENERGIA.estudiarAFondo);
  const pequenos = hijosDe(mundo, yo.id).filter((h) => !h.fallecimiento && edadDe(mundo, h) < 10).map((h) => mundo.datos.descendencia.custodia[h.id] ?? 'tu').filter((c) => c !== 'otro');
  if (pequenos.length) suma('Tienes hijos pequeños', ENERGIA.hijosPequenos * (pequenos.includes('tu') ? 1 : 0.5));
  if (mundo.datos.descendencia.embarazo?.madre === yo.id) suma('Estás embarazada', ENERGIA.embarazo);
  if (conviviente(mundo)) { const { tareas } = mundo.datos.romance.acuerdo; suma(tareas === 'tuyas' ? 'Llevas tú la casa' : 'Tu pareja lleva la casa', tareas === 'tuyas' ? ENERGIA.casaTuya : tareas === 'suyas' ? ENERGIA.casaSuya : 0); }
  const ocupa = dia.reduce((n, [, x]) => n + x, 0) * ENERGIA.parteDelDia, ajuste = ENERGIA.parteDelDia * seNota * Math.min(1, ENERGIA.topeDelDia / Math.max(1, -ocupa));
  for (const [texto, x] of dia) cuenta(texto, x * ajuste);
  if (edad >= 14) {
    cuenta(grado.sueno === 0 ? 'Duermes poco' : 'Duermes bien', ENERGIA.sueno[grado.sueno]);
    cuenta(grado.ejercicio === 0 ? 'No te mueves' : 'Haces ejercicio', ENERGIA.ejercicio[grado.ejercicio] * (grado.ejercicio ? 1 : seNota));
    if (enganchado) cuenta('Una adicción te agota', ENERGIA.adiccionFuerte);
    cuenta('Vives con estrés', exposicion(mundo, yo.id, 'estres') * ENERGIA.estres);
  }
  if (edad >= 14) { const { fisico } = caracterDe(mundo, yo.id).atributos; cuenta(fisico >= 50 ? 'Estás en forma' : 'Estás en baja forma', limitar((fisico - 50) * 0.08, -3 * seNota, 2)); }
  cuenta('Tu salud pide reposo', baja * ENERGIA.enfermedad);
  cuenta('Te recuperas de una lesión', -Math.min(10, (lesion?.falta ?? 0) * 0.14));
  cuenta('Cansancio emocional', -Math.max(0, mundo.datos.bienestar.cansancio - 50) * 0.1);
  cuenta(genDe(mundo.datos.salud[yo.id], 'resistencia') > 0 ? 'Tienes aguante de familia' : 'Te cansas con facilidad', genDe(mundo.datos.salud[yo.id], 'resistencia') * 1.5 * seNota);
  cuenta('Lo que pasa en el mundo', efectoMundo(mundo, 'energia') * seNota);
  if (mundo.datos.energia.valor < ENERGIA.agotado) cuenta('Terminaste el año sin fuerzas', ENERGIA.arrastre);
  const grave = baja >= ENERGIA.bajaGrave || saludDe(mundo, yo.id) < ENERGIA.saludSinEsfuerzo;
  return { valor: Math.round(limitar(total, grave ? ENERGIA.minimoGrave : ENERGIA.minimo, 100)), motivos };
}

export const energia: Sistema = {
  id: 'energia',
  propio: true,

  iniciar: ({ mundo }) => void (mundo.datos.energia = { valor: 100, motivos: [], veces: {} }),

  anual({ mundo }) {
    if (protagonista(mundo).fallecimiento) return;
    mundo.datos.energia = { ...recuperacion(mundo), veces: {} };
  },

  escucha: {
    'energia.cambia': ({ mundo: { datos: { energia: e } } }, { puntos }) => void (e.valor = limitar(e.valor + puntos)),
  },
};
