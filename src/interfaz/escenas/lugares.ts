/** Dónde ocurre cada cosa: de una decisión o una línea del diario a su decorado. */
import type { Momento } from '../../datos/sucesos';
import { edadDe, protagonista } from '../../motor/consultas';
import type { Mundo } from '../../motor/tipos';
import type { EntradaDiario } from '../../sistemas/diario';
import type { DecisionPendiente } from '../../sistemas/sucesos';
import type { NombreLugar } from '../../dibujos/lugares.mjs';
import { destinoDe, type Destino } from './destino';
import { convivientes } from '../../sistemas/interior';
import { genteEn } from '../../sistemas/visitas';

const POR_MOMENTO: Record<Momento, NombreLugar> = {
  viaje: 'ciudad', vacaciones: 'playa', restaurante: 'restaurante', deporte: 'estadio', fiesta: 'fiesta', trabajo: 'oficina', entrevista: 'despacho', cultura: 'escenario', arte: 'taller',
  estudio: 'aula', naturaleza: 'campo', casa: 'salon', solidario: 'parque', juego: 'casino', descanso: 'salon', mascota: 'parque', compras: 'tienda', redes: 'movil',
};
type Regla = [RegExp, NombreLugar];
/** Quien plantea la decisión ya dice casi siempre dónde estás. */
const POR_ORIGEN: Regla[] = [
  [/^escena artista|^pintor/, 'taller'], [/^escena escritor/, 'despacho'], [/^(escena|musico) /, 'escenario'], [/^modelo /, 'plato'],
  [/^invitar viaje.*crucero/, 'crucero'], [/^invitar viaje/, 'aeropuerto'], [/^invitar plan.*restaurante/, 'restaurante'], [/^invitar/, 'movil'], [/^misiones sospecha/, 'cocina'], [/^misiones descubierto/, 'portal'], [/^misiones acceso:a/, 'nave'], [/^misiones acceso/, 'despacho'], [/^misiones espia:(barco|paraguas)/, 'crucero'], [/^misiones espia:golondrina3/, 'restaurante'], [/^misiones espia:(feria|idioma)/, 'atril'], [/^misiones espia:gala/, 'fiesta'], [/^misiones espia:topo/, 'oficina'], [/^misiones espia/, 'ciudad'], [/^misiones/, 'nave'], [/^destinos/, 'oficina'], [/^empresas refundar/, 'despacho'],
  [/^celebraciones (despedida|lance:(beso|tatuaje|anillo|dudas|video|apuesta))/, 'fiesta'], [/^celebraciones secreto/, 'cocina'], [/^celebraciones (bienvenida|padrino)/, 'bebe'], [/^celebraciones lance:maletas/, 'aeropuerto'], [/^celebraciones lance:cuenta/, 'restaurante'], [/^celebraciones lance:aventura/, 'campo'], [/^celebraciones/, 'hotel'],
  [/^rivales lance:(merito|ascenso|queja|proyecto|cafe)/, 'oficina'], [/^rivales lance:boda-ajena/, 'boda'], [/^rivales lance:(rumor|triunfo)/, 'movil'], [/^rivales/, 'calle'], [/^anfitrion lance:comida/, 'cocina'], [/^anfitrion lance:vecino/, 'portal'], [/^anfitrion/, 'fiesta'], [/^podcast lance:gira/, 'escenario'], [/^podcast/, 'movil'],
  [/^aventuras rollo/, 'dormitorio'], [/^aventuras amenaza/, 'movil'], [/^aventuras/, 'bar'],
  [/^acuerdos manana/, 'cocina'], [/^acuerdos (discusion|norma)/, 'dormitorio'], [/^acuerdos quien/, 'restaurante'], [/^acuerdos luego:(mensaje|sigue|cuentan)/, 'movil'], [/^acuerdos luego:repetir/, 'cocina'], [/^acuerdos/, 'salon'], [/^celos/, 'comedor'], [/^veraneo/, 'salon'], [/^visitas/, 'aeropuerto'], [/^vinculos (pelea|golpe|zona)clase|^colegio buscan/, 'aula'], [/^vinculos (pelea|golpe|zona)/, 'dormitorio'], [/^prestamo/, 'bar'],
  [/^espectaculo (casa|pareja)/, 'cocina'], [/^espectaculo video/, 'movil'], [/^espectaculo encargado/, 'oficina'], [/^espectaculo/, 'escenario'],
  [/^armario hijo.*(coche)/, 'coche'], [/^armario hijo.*(platos)/, 'cocina'], [/^armario amigo.*(vaso)/, 'cocina'], [/^armario amigo.*(acera)/, 'calle'], [/^armario amigo/, 'movil'], [/^armario padre.*comer/, 'restaurante'], [/^armario hermano/, 'dormitorio'], [/^armario volver.*calle/, 'calle'], [/^armario volver/, 'movil'], [/^armario/, 'salon'], [/^campus/, 'cocina'], [/^plantilla salir/, 'oficina'],
  [/^hijos adopcion/, 'despacho'], [/^hijos/, 'salon'], [/^consulta/, 'cocina'],
  [/^\S* ?med-/, 'hospital'], [/^\S* ?n-(escenario)/, 'escenario'], [/^\S* ?n-(conductor|amanecer)/, 'calle'],
  [/^\S* ?del-(agentes|venganza|testigo|familia-venganza)/, 'portal'], [/^\S* ?del-(amigos|arreglo|cartel)/, 'calle'], [/^\S* ?del-(insomnio)/, 'dormitorio'], [/^\S* ?del-familia-suya/, 'tienda'], [/^\S* ?del-sillita/, 'coche'], [/^\S* ?del-(imagen|estafados)/, 'movil'], [/^\S* ?del-ingreso/, 'despacho'], [/^\S* ?del-(orgullo|propuesta|chantaje)/, 'bar'],
  [/^prision |^\S+ preso-/, 'celda'], [/^ejercito paso/, 'campo'], [/^(ejercito|servicio) /, 'cuartel'], [/^politica /, 'atril'], [/^gala invita/, 'portal'], [/^gala /, 'gala'], [/^realeza lance:(colegio|uniforme)/, 'aula'], [/^realeza lance:(fotografo|multa|indulto|vecinas|audio)/, 'calle'], [/^realeza lance:(pueblo)/, 'barro'], [/^realeza lance:(cuentafalsa|mote|serie|libro)/, 'movil'], [/^realeza lance:(amistad|gastos|trabajo|g-|h-retirar)/, 'despacho'], [/^realeza lance:(v-cena)/, 'restaurante'], [/^realeza lance:n-/, 'plato'], [/^realeza lance:(saludo)/, 'manifestacion'], [/^realeza /, 'palacio'],
  [/^justicia (declara|juicio|recurso)|^demandas |testigo\b.*juicio/, 'juzgado'], [/^justicia /, 'rejas'], [/^despedidas (entierro|palabras|organizar)/, 'despedida'], [/^(despedidas|herencias|apuros|oportunidades inversion) /, 'despacho'],
  [/^noches (con|invitacion)/, 'dormitorio'], [/^noches (sitio|entrada|pillada) /, 'calle'], [/^noches beber/, 'bar'], [/^noches vuelta/, 'coche'], [/^vista /, 'hospital'], [/^seleccion /, 'estadio'], [/^dopaje control/, 'hospital'], [/^dopaje /, 'bar'], [/^salud /, 'hospital'], [/^colegio (baile|momento)/, 'fiesta'], [/^colegio /, 'aula'], [/^estudios fin-/, 'graduacion'], [/^estudios /, 'aula'], [/^(trabajo|empresas) /, 'oficina'], [/^emigracion irse/, 'aeropuerto'], [/^residencia /, 'aeropuerto'],
];
const POR_TEXTO: Regla[] = [
  [/puerta estaba abierta/i, 'salon'], [/Una noche, alguien empuja/i, 'bar'], [/dirección por algo|se burla cada día/i, 'aula'], [/tu antigua clase/i, 'fiesta'], [/\bboda\b|cas(ar|arse|aros)\b|prometid/i, 'boda'], [/embaraz|vacuna|supositorio|bastón|riñón|médico insiste|pastillas para dormir|ambulancia/i, 'hospital'],
  [/sale humo|incendio/i, 'incendio'], [/el agua ha entrado|inunda|palas y botas/i, 'barro'], [/manifestación|protesta|van a cerrar/i, 'manifestacion'],
  [/hoguera|acampa|campamento/i, 'hoguera'], [/en la playa|una ola|rocas muy altas|cubo/i, 'playa'], [/vuelo|aeropuerto|viaje de una semana|aurora/i, 'aeropuerto'],
  [/conduce|vuelta en un coche/i, 'coche'], [/comedor|come solo/i, 'comedor'], [/restaurante|cenabas fuera/i, 'restaurante'], [/cena|comida con toda|comida familiar|plato|sopa|cumple \d+/i, 'comedor'], [/nevera|galletas|cocina|limonada/i, 'cocina'],
  [/baile|suena tu canción/i, 'fiesta'], [/te sirves una copa|la copa|cañas|\bbar\b/i, 'bar'], [/fiesta|cigarrillo/i, 'fiesta'],
  [/ascensor|vecin|portal|escalera|gotera|mancha de agua|a través de la pared|paquete|llaves|buzón/i, 'portal'],
  [/columpio|tobogán|charco|ruedines|cometa|camión con el que/i, 'columpios'], [/juicio/i, 'juzgado'],
  [/copiar tu|copiar en/i, 'aula'], [/examen|en clase|tu clase|la clase|recreo|profe|copiar|colegio|notas?\b|curso|trabajo en grupo/i, 'aula'],
  [/huerto|parcela/i, 'huerto'], [/mural|pintar|relatos|guitarra|instrumento|cuaderno en blanco|cuadro|memorias|cuentes tu vida/i, 'taller'],
  [/protectora|adoptar|sin collar/i, 'veterinario'], [/partido|equipo|carrera de|salir a correr|has perdido contra|derrota/i, 'estadio'],
  [/teléfono|vídeo|móvil|aplicación|rumor|te ha escrito|en las noticias|lees que|llamar de tu banco/i, 'movil'],
  [/cajero|cartera|tienda|has comprado/i, 'tienda'], [/debajo de la cama|apagar la luz|tres de la mañana|sueño|tu habitación|compartir cuarto|insomnio/i, 'dormitorio'],
  [/dinero|banco|invert|negocio|papeles|poner \d|contrato|fabricante|asociación|premio|presid/i, 'despacho'], [/trabajar|trabajo|empresa|jefe|jefa|sueldo/i, 'oficina'],
  [/hablar delante de mucha gente|teatro|escenario|concierto/i, 'escenario'], [/abeja|hormigas|pajarillo|ganso|perro/i, 'parque'], [/calle|barrio|plaza|atraco|te has cruzado|suelo/i, 'calle'],
];

export const lugarDeTexto = (texto: string) => POR_TEXTO.find(([r]) => r.test(texto))?.[1];
export function lugarDeDecision(mundo: Mundo, d: DecisionPendiente): NombreLugar {
  const clave = `${d.origen ?? 'suceso'} ${d.sucesoId} ${d.texto}`, busca = (reglas: Regla[], texto: string) => reglas.find(([r]) => r.test(texto))?.[1];
  if (d.momento === 'viaje' && /alojamiento|hotel|reserva/i.test(d.texto)) return 'hotel';
  const lugar = busca(POR_ORIGEN, clave) ?? (d.momento && POR_MOMENTO[d.momento]) ?? busca(POR_TEXTO, d.texto);
  const edad = edadDe(mundo, protagonista(mundo));
  // En la cárcel no hay salón al que volver.
  if (mundo.datos.justicia.condena && (!lugar || lugar === 'salon' || lugar === 'dormitorio')) return 'celda';
  return lugar ?? (edad < 9 ? 'juegos' : 'salon');
}

/** Quién sale: tú, la persona de la que se habla y, en una comida de familia, los de casa. */
export function genteDeDecision(mundo: Mundo, d: DecisionPendiente, lugar: NombreLugar): string[] {
  const gente = [mundo.protagonistaId, ...(d.personaId && mundo.personas[d.personaId] ? [d.personaId] : [])];
  if (lugar === 'comedor' && /famili|tu madre|tu padre/i.test(d.texto) && !mundo.datos.justicia.condena) for (const id of convivientes(mundo).mayores) if (gente.length < 4 && !gente.includes(id)) gente.push(id);
  // Al llegar de viaje, quienes viven allí.
  if (d.origen === 'visitas') for (const id of genteEn(mundo, d.sucesoId.split(':')[1]!, mundo.datos.ocio.viajes.at(-1)?.con ?? [])) if (gente.length < 4 && !gente.includes(id)) gente.push(id);
  return gente;
}

export interface Recuerdo { anio: number; edad: number; titulo: string; lugar: NombreLugar; destino?: Destino | undefined; gente: string[] }
type ReglaFoto = [prueba: RegExp, lugar: NombreLugar, titulo: string | ((m: RegExpMatchArray) => string), /** Cuanto más, antes entra si hay varias el mismo año. */ peso: number];
const corta = (s: string) => (s.length > 42 ? `${s.slice(0, 40).trimEnd()}…` : s);
const FOTOS: ReglaFoto[] = [
  [/^Has nacido/, 'bebe', 'Llegas a casa', 99], [/^Te has casado con (\S+)/, 'boda', (m) => `Te casas con ${m[1]}`, 95], [/os habéis prometido/, 'restaurante', 'Os prometéis', 70],
  [/^(?:Ha nacido|Han nacido) (.+?)[.:,]/, 'bebe', (m) => corta(`Nace ${m[1]}`), 90], [/adopta(?:do|da) a|Ya sois familia/, 'bebe', 'La familia crece', 88],
  [/primeros pasos/, 'juegos', 'Tus primeros pasos', 60], [/primera palabra/, 'salon', 'Tu primera palabra', 58], [/^Has empezado (?:el colegio|primaria)/, 'aula', 'Primer día de clase', 62], [/mar por primera vez/, 'playa', 'Ves el mar por primera vez', 66],
  [/montando en bici/, 'parque', 'Aprendes a montar en bici', 50], [/baile de fin de curso/, 'fiesta', 'El baile de fin de curso', 72], [/primer concierto/, 'escenario', 'Tu primer concierto', 60],
  [/^Has terminado (.+?) (?:\(|con un)/, 'graduacion', (m) => corta(`Terminas ${m[1]}`), 64], [/mejor expediente|matrícula de honor/, 'graduacion', 'El mejor expediente', 63],
  [/^Has empezado (.+?) en la Universidad/, 'aula', (m) => corta(`Empiezas ${m[1]}`), 48],
  [/^Has viajado (?:a|al|a la) ([^,:.]+)/, 'ciudad', (m) => corta(`Viaje a ${m[1]}`.replace(/ con \S+$/, '')), 68], [/^Te has mudado a (?:una?|tu|la) /, 'salon', 'Estrenas casa', 61], [/^(?:Te has mudado|Te has ido a vivir|Tu familia se muda) a ([^,.]+)/, 'aeropuerto', (m) => corta(`Te vas a vivir a ${m[1]}`), 74],
  [/te ofrece el puesto|empiezas como|^Has empezado a trabajar|primer trabajo/, 'oficina', 'Un trabajo nuevo', 55], [/^Te han ascendido a (.+?)\./, 'oficina', (m) => corta(`Asciendes a ${m[1]}`), 57], [/jubil(?:ado|ada)|para siempre\. Te han regalado un reloj/, 'huerto', 'La jubilación', 73],
  [/puerta de la casa de tus padres|vivir juntos|vivís juntos|Te has mudado/, 'salon', 'Estrenas casa', 61], [/última cuota de la hipoteca/, 'salon', 'La casa ya es tuya', 65], [/^Has comprado (?:tu|una|la) (?:primera )?(?:casa|piso|vivienda)/, 'salon', 'Tu casa nueva', 66],
  [/La última respuesta|Fuego lento|La casa de al lado/, 'plato', 'Tu noche en la televisión', 60],
  [/campe(?:ón|ona|ones|onas)|medalla|título|ganado la liga|Mundial/i, 'estadio', 'La gran victoria', 80], [/carrera de diez kilómetros|maratón/i, 'estadio', 'Cruzas la meta', 56], [/primer premio|te ha tocado|gordo/i, 'despacho', 'Te toca la lotería', 82],
  [/elegido (?:alcalde|president|diputad)|elegida (?:alcaldesa|president|diputad)|has ganado las elecciones/i, 'atril', 'Ganas las elecciones', 84], [/coron(?:ado|ada|ación)|reinas\b/i, 'palacio', 'La corona', 90], [/ganado una subasta: «(.+?)»/, 'subasta', (m) => corta(m[1]!), 54],
  [/^Has terminado la instrucción|servicio militar/, 'cuartel', 'En el ejército', 56], [/el perro se queda|se ha venido a casa contigo|^Has adoptado/, 'veterinario', 'Llega una mascota', 59], [/primera exposición|publicado|tu libro|tu disco|mural/i, 'taller', 'Una obra tuya', 58],
  [/aurora/, 'campo', 'La aurora boreal', 64], [/te ríes? de las mismas tonterías|que se ríe de las mismas/, 'parque', 'Os hacéis inseparables', 53], [/a los cinco minutos era como si nada/i, 'bar', 'Un reencuentro', 45], [/se ha casado con/, 'boda', 'Una boda en la familia', 47],
  [/ha fallecido|^Ha muerto/, 'despedida', 'Una despedida', 67], [/condenado a \d+ años? de prisión/, 'celda', 'Entras en prisión', 71], [/^Has salido de prisión/, 'calle', 'Vuelves a estar libre', 75], [/Has sobrevivido\.|has superado|te han dado el alta/i, 'hospital', 'Lo superas', 62], [/ha superado (?:el|la)|ha sobrevivido a/, 'hospital', 'Un susto en la familia', 40],
  [/^Has cumplido 18/, 'fiesta', 'Dieciocho años', 63], [/^Has cumplido (\d+)/, 'comedor', (m) => `${m[1]} velas`, 69], [/placa con tu nombre/, 'atril', 'Una placa con tu nombre', 66],
];
/** Una foto por año como mucho, y nunca dos seguidas con el mismo título. */
const viajeDe = (mundo: Mundo, e: EntradaDiario) => { const v = mundo.datos.ocio.viajes.find((x) => x.anio === e.anio && !x.crucero && e.texto.includes(x.lugar)) ?? mundo.datos.ocio.viajes.find((x) => x.anio === e.anio && !x.crucero); return v && destinoDe(v); };
export function recuerdosDe(mundo: Mundo): Recuerdo[] {
  const yo = protagonista(mundo), porAnio = new Map<number, { r: Recuerdo; peso: number }>(), vistos = new Map<string, number>();
  for (const e of mundo.datos.diario) {
    if (!e.importante) continue;
    const x = foto(e);
    if (!x) continue;
    if (e.anio - (vistos.get(x.titulo) ?? -99) < 8 && !['Una despedida'].includes(x.titulo)) continue;
    const antes = porAnio.get(e.anio);
    if (antes && antes.peso >= x.peso) continue;
    vistos.set(x.titulo, e.anio);
    const gente = (e.personas ?? []).filter((id) => id !== yo.id && mundo.personas[id] && mundo.datos.aspecto[id]).slice(0, 2);
    porAnio.set(e.anio, { peso: x.peso, r: { anio: e.anio, edad: e.edad, titulo: x.titulo, lugar: x.lugar, destino: x.titulo.startsWith('Viaje a ') ? viajeDe(mundo, e) : undefined, gente: [yo.id, ...gente] } });
  }
  return [...porAnio.values()].map((x) => x.r).sort((a, b) => a.anio - b.anio);
}
function foto(e: EntradaDiario): { lugar: NombreLugar; titulo: string; peso: number } | null {
  for (const [prueba, lugar, titulo, peso] of FOTOS) { const m = e.texto.match(prueba); if (m) return { lugar, titulo: typeof titulo === 'string' ? titulo : titulo(m), peso }; }
  return null;
}
