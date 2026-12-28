/** Cualquier cosa que haces o decides sale en su cuadro. Aquí se preparan los que no tienen uno propio: el título, el sitio y la gente salen de lo que se ha apuntado en «Este año». */
import { AFICIONES } from '../datos/aficiones';
import { varianteDe } from '../datos/variantes';
import { objetoPorId } from '../datos/objetos';
import { ACTOS } from '../datos/agenda';
import { esReal } from '../sistemas/corona';
import { accionCasa, type Cuarto } from '../datos/interior';
import type { Mundo } from '../motor/tipos';
import { escritoDesde } from '../sistemas/diario';
import { dondeSeHace, estiloDe, libresDe } from '../sistemas/interior';
import type { NombreLugar } from '../dibujos/lugares.mjs';
import { genteDeDecision, lugarDeDecision, lugarDeTexto } from './escenas/lugares';
import type { Momento } from './momentos';
import { temaDecision, tituloDecision, type Tema } from './temas';

type Sitio = [tema: Tema, lugar: NombreLugar | null, titulo: string];
/** De qué va cada clase de acción. Sin sitio propio, lo dice el texto. */
const DE: Record<string, Sitio> = {
  pintor: ['Arte', 'taller', 'Tu carrera de artista'], musico: ['Arte', 'escenario', 'Tu música'], modelo: ['Arte', 'plato', 'La moda'], certamen: ['Ocio', 'escenario', 'El concurso'],
  aficion: ['Ocio', null, 'Tu afición'], plan: ['Ocio', null, 'Un buen rato'], descanso: ['Ocio', null, 'A descansar'], partida: ['Ocio', 'bar', 'Una partida'], viaje: ['Ocio', 'aeropuerto', 'De viaje'], travesura: ['Infancia', 'parque', 'Una travesura'],
  estudio: ['Educación', 'aula', 'Tus estudios'], curso: ['Educación', 'aula', 'Un curso'], colegio: ['Educación', 'aula', 'En el colegio'], centro: ['Educación', 'despacho', 'Tu centro'], acceso: ['Educación', 'aula', 'El acceso'],
  trabajo: ['Trabajo', 'oficina', 'En el trabajo'], proyecto: ['Trabajo', 'oficina', 'Un proyecto'], entrevista: ['Trabajo', 'despacho', 'La entrevista'], candidatura: ['Trabajo', 'despacho', 'Tu candidatura'], buscarOficio: ['Trabajo', 'despacho', 'Buscas trabajo'], buscarSector: ['Trabajo', 'despacho', 'Buscas trabajo'],
  faena: ['Trabajo', null, 'Una faena'], caso: ['Trabajo', 'despacho', 'Un caso'], autonomo: ['Trabajo', 'oficina', 'Tu actividad'], negocio: ['Trabajo', 'oficina', 'Tu empresa'], espectaculo: ['Trabajo', 'escenario', 'El espectáculo'], mision: ['Trabajo', null, 'La misión'], destino: ['Trabajo', 'oficina', 'Tu destino'],
  ejercito: ['Ejército', 'cuartel', 'En el ejército'], politica: ['Política', 'atril', 'La política'], realeza: ['Palacio', 'palacio', 'En palacio'], palacio: ['Palacio', 'palacio', 'El palacio'], preparar: ['Palacio', 'palacio', 'Le enseñas el oficio'], corona: ['Palacio', 'palacio', 'En palacio'], gala: ['Ocio', 'gala', 'La gala'], atleta: ['Deporte', 'gimnasio', 'Tu deporte'],
  cuidado: ['Salud', 'hospital', 'Tu salud'], rehabilitacion: ['Salud', 'gimnasio', 'La rehabilitación'], seguimiento: ['Salud', 'hospital', 'La revisión'], operacion: ['Salud', 'hospital', 'La operación'], prueba: ['Salud', 'hospital', 'La prueba'], consulta: ['Salud', 'hospital', 'La consulta'], asilo: ['La vida', 'portal', 'Una casa nueva'],
  identidad: ['La vida', null, 'Un cambio'], examen: ['La vida', 'despacho', 'El examen'], mudanza: ['La vida', 'aeropuerto', 'La mudanza'], marcharse: ['La vida', 'portal', 'Te marchas'], fuera: ['La vida', 'aeropuerto', 'Fuera de casa'],
  vehiculo: ['Dinero', 'taller', 'Tu vehículo'], casa: ['Dinero', 'casa', 'Tu casa'], renta: ['Dinero', 'despacho', 'El alquiler'], casino: ['Ocio', 'casino', 'En el casino'], subasta: ['Dinero', 'subasta', 'La subasta'], coleccion: ['Dinero', 'subasta', 'Tu colección'], invitar: ['Dinero', null, 'Invitas tú'], objeto: ['Dinero', 'salon', 'Tus cosas'], permiso: ['Familia', 'salon', 'En casa'], compra: ['Dinero', 'tienda', 'Una compra'],
  fama: ['Redes y fama', 'gala', 'Tu fama'], redes: ['Redes y fama', 'movil', 'Tus redes'], podcast: ['Redes y fama', 'movil', 'Tu pódcast'], concurso: ['Redes y fama', 'plato', 'El concurso'], obra: ['Arte', 'taller', 'Tu obra'], fruto: ['Arte', 'taller', 'Tu obra'], citas: ['Amor', 'restaurante', 'Las citas'], cita: ['Amor', 'restaurante', 'La cita'],
  prision: ['Justicia', 'celda', 'En prisión'], fuga: ['Justicia', 'rejas', 'La fuga'], demanda: ['Justicia', 'juzgado', 'La demanda'], delito: ['Justicia', 'callenoche', 'Lo has hecho'], banda: ['La banda', 'callenoche', 'La banda'], hogar: ['La vida', 'salon', 'En casa'], decorar: ['La vida', 'salon', 'Casa nueva'], muebles: ['La vida', 'salon', 'Muebles nuevos'], cuarto: ['La vida', 'salon', 'Una habitación nueva'], acoger: ['Amistad', 'salon', 'Vivir contigo'], fiestacasa: ['De fiesta', 'fiesta', 'La fiesta'], mascota: ['Mascotas', 'parque', 'Tu mascota'],
};
const ARTE = new Set(AFICIONES.filter((x) => x.grupo === 'Arte').map((x) => x.id as string));
const RESTO: Sitio = ['La vida', null, 'Lo que has hecho'];

/** La primera frase hace de título si es corta; lo demás se cuenta debajo. */
export function partir(texto: string, titulo: string): [titulo: string, frase: string] {
  const m = /^(.{3,54}?[.!?…])(?:\s+(?=[\p{Lu}«¿¡\d])([\s\S]*))?$/u.exec(texto);
  return m ? [m[1]!.replace(/(?<!\.)\.$/, ''), m[2] ?? ''] : [titulo, texto];
}
const seVe = (m: Mundo) => (id: string) => !!m.personas[id] && !!m.datos.aspecto[id];

const EN_CASA = new Set(['hogar', 'decorar', 'muebles', 'cuarto', 'acoger']);
/** En qué habitación de tu casa ha pasado. */
function cuartoDe(que: string, cual: string, a: Mundo, m: Mundo): Cuarto {
  const c = que === 'hogar' ? dondeSeHace(m, accionCasa(cual)) : que === 'decorar' ? cual as Cuarto : que === 'acoger' ? 'invitados' : que === 'cuarto' ? libresDe(m).find((x) => !libresDe(a).includes(x)) ?? 'salon' : 'salon';
  return c === 'cosas' ? 'salon' : c;
}

/** Lo que ha cambiado el cariño del país, si eres de la familia real. */
const quererte = (a: Mundo, m: Mundo): [string, string][] => { const n = a.datos.realeza.casa && m.datos.realeza.casa ? Math.round(m.datos.realeza.popularidad) - Math.round(a.datos.realeza.popularidad) : 0; return n && esReal(m) ? [['Lo que te quieren', `${n > 0 ? '+' : '−'}${Math.abs(n)}`]] : []; };
/** Lo que se acaba de hacer, si no tiene un cuadro propio. */
export function corriente(a: Mundo, m: Mundo): Momento | null {
  if (a.anio !== m.anio) return null;
  const nuevas = escritoDesde(a, m), { pendiente } = a.datos.sucesos, sigue = m.datos.sucesos.pendiente;
  if (!nuevas.length) return null;
  const texto = nuevas.map((e) => e.texto).join(' '), gente = [m.protagonistaId, ...new Set(nuevas.flatMap((e) => e.personas ?? []))].filter((id, i, l) => l.indexOf(id) === i).filter(seVe(m)).slice(0, 4);
  if (pendiente && pendiente !== sigue && !(sigue && sigue.sucesoId === pendiente.sucesoId && sigue.texto === pendiente.texto)) {
    // Lo que va paso a paso se cuenta en el paso siguiente.
    if (sigue && sigue.origen === pendiente.origen) return null;
    const lugar = lugarDeDecision(a, pendiente), suya = genteDeDecision(a, pendiente, lugar).filter(seVe(m));
    return { corriente: true, tema: temaDecision(a, pendiente), titulo: tituloDecision(pendiente), frase: texto, lugar, gente: suya.length > 1 ? suya : gente, datos: quererte(a, m) };
  }
  const antes = a.datos.energia.veces, clave = Object.keys(m.datos.energia.veces).filter((k) => m.datos.energia.veces[k]! > (antes[k] ?? 0)).sort((x, y) => Number(x.startsWith('pagado:')) - Number(y.startsWith('pagado:')))[0] ?? '', [que = '', cual = '', x = ''] = clave.split(':');
  const llega = m.datos.mascotas.tuyas.find((y) => !a.datos.mascotas.tuyas.some((z) => z.id === y.id)), animal = llega ?? (que === 'mascota' ? m.datos.mascotas.tuyas.find((y) => String(y.id) === x || String(y.id) === cual) : undefined);
  const cosa = m.datos.bienes.objetos.find((y) => !a.datos.bienes.objetos.some((z) => z.id === y.id));
  const suCasa = cosa || animal ? undefined : m.datos.viviendas.tuyas.find((v) => { const x = a.datos.viviendas.tuyas.find((y) => y.id === v.id); return !x || v.estado > x.estado || v.mejoras !== x.mejoras && Object.keys(v.mejoras ?? {}).length > Object.keys(x.mejoras ?? {}).length || v.uso !== x.uso; });
  const [tema, sitio, nombre] = suCasa ? DE.casa! : animal ? DE.mascota! : cosa && que !== 'permiso' ? DE.compra! : DE[que] ?? RESTO, [titulo, frase] = partir(texto, llega ? `Llega ${llega.nombre}` : cosa ? objetoPorId(cosa.ficha).nombre : que === 'permiso' ? (cual === 'regalo' ? 'Lo has pedido en casa' : 'Has pedido permiso') : que === 'realeza' && ACTOS[cual] ? ACTOS[cual]!.nombre : que === 'aficion' ? varianteDe(`${cual}:${x}`)?.nombre ?? AFICIONES.find((y) => y.id === cual)?.nombre ?? nombre : nombre);
  const preso = !!m.datos.justicia.condena, cuarto = EN_CASA.has(que) ? cuartoDe(que, cual, a, m) : null;
  return {
    corriente: true, tema: que === 'aficion' && ARTE.has(cual) ? 'Arte' : tema, titulo, frase, gente, datos: quererte(a, m), lugar: preso && que !== 'prision' ? 'celda' : que === 'realeza' && ACTOS[cual] ? ACTOS[cual]!.lugar : (['estudio', 'trabajo', 'pintor', 'musico', 'modelo'].includes(que) ? sitio : lugarDeTexto(texto) ?? sitio) ?? 'salon',
    ...(cuarto && { cuarto: { cuarto, estilo: estiloDe(m, cuarto) } }),
    ...(animal && { animal: [animal.especie, animal.raza ?? ''] as [typeof animal.especie, string] }), ...(cosa && { objeto: cosa.ficha }), ...(suCasa && { casa: suCasa }),
  };
}
