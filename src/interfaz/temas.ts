/** De qué va una decisión: su tema, su título y lo que conviene tener a la vista. */
import { NOMBRE_ATRIBUTO, habilidadEnFrase, ATRIBUTOS, type Atributo, type Habilidad } from '../datos/caracter';
import { SUCESOS, type FichaSuceso } from '../datos/sucesos';
import { TITULO_SUCESO } from '../datos/sucesos/titulos';
import { edadDe, protagonista } from '../motor/consultas';
import type { Mundo } from '../motor/tipos';
import { tituloPorId } from '../datos/titulos';
import { matriculaDe } from '../sistemas/campus';
import { aparienciaDe } from '../sistemas/apariencia';
import { caracterDe, humorDe } from '../sistemas/caracter';
import { ocupacionDe } from '../sistemas/ocupaciones';
import { interesesDe, nombreInteres } from '../sistemas/preferencias';
import { parejaActual } from '../sistemas/parentesco';
import type { DecisionPendiente } from '../sistemas/sucesos';
import { enMoneda } from '../sistemas/textos';
import { esFamilia, vinculoCon } from '../sistemas/vinculos';

/** Cada tema tiene su color en la cinta. */
export const TEMAS = {
  Infancia: 70, Adolescencia: 320, 'La vida': 243, 'Los años': 200, Amor: 5, Familia: 40, Amistad: 160, Educación: 262, Trabajo: 225, Dinero: 145, Salud: 20, Deporte: 130, Ocio: 300,
  'Redes y fama': 340, Justicia: 280, Política: 255, Ejército: 115, Actualidad: 215, 'La banda': 30, Vecinos: 95, Palacio: 310, 'Un país nuevo': 185, Mascotas: 60, Arte: 330, 'De fiesta': 290,
} as const;
export type Tema = keyof typeof TEMAS;

const ficha = new Map(SUCESOS.map((s) => [s.id, s]));
const POR_ID: [RegExp, Tema][] = [
  [/^(partido|duelo|dep|deporte|cancha)-/, 'Deporte'], [/^(redes|fama|publicar|viral)/, 'Redes y fama'], [/^(ley|preso|del)-|^testigo$/, 'Justicia'], [/^(noticia|crisis)-/, 'Actualidad'], [/^pol-/, 'Política'], [/^mili?-/, 'Ejército'], [/^arte-|concurso$/, 'Arte'],
  [/^(tabaco|dejar-fumar|chequeo-empresa|copa-diaria|beber-aviso|pastillas|despertador|demasiado|donante|volver-a-entrenar|baston|deporte|m-operacion|m-gimnasio|m-donar-sangre|m-dolor-muela|p-supositorio)$|^med-/, 'Salud'], [/^n-|^fiesta-/, 'De fiesta'],
  [/^(veterinario|paseo-perdido|adoptar-perro|perro-abandonado|m-mascota-clase)$/, 'Mascotas'], [/^(ruido-vecino|m-vecina-llaves|m-apagon|a-vecina-herencia)$/, 'Vecinos'], [/^(m-ahorros|m-regalo-caro|m-multa|negocio-inversor|gordo-primos|car-estafa|carrito-lleno)$/, 'Dinero'],
];
const POR_COMPANIA: Partial<Record<NonNullable<FichaSuceso['con']>, Tema>> = {
  pareja: 'Amor', ex: 'Amor', interes: 'Amor', amigo: 'Amistad', mejorAmigo: 'Amistad', conocido: 'Amistad', enemigo: 'Amistad', companeroClase: 'Educación', profesor: 'Educación',
  companeroTrabajo: 'Trabajo', jefe: 'Trabajo', directivo: 'Trabajo', cliente: 'Trabajo', aCargo: 'Trabajo', creador: 'Redes y fama',
};
const POR_MOMENTO: Partial<Record<NonNullable<DecisionPendiente['momento']>, Tema>> = { trabajo: 'Trabajo', entrevista: 'Trabajo', deporte: 'Deporte', arte: 'Arte', redes: 'Redes y fama', mascota: 'Mascotas', compras: 'Dinero' };
const POR_ORIGEN: Record<string, Tema> = {
  escena: 'Arte', pintor: 'Arte', musico: 'Arte', modelo: 'Arte', misiones: 'Trabajo', destinos: 'Trabajo', acuerdos: 'Amor', aventuras: 'Amor', celos: 'Amor', prestamo: 'Dinero', espectaculo: 'Trabajo', armario: 'Familia', campus: 'Educación', plantilla: 'Amor',
  rivales: 'Amistad', anfitrion: 'De fiesta', podcast: 'Redes y fama', celebraciones: 'Familia', hijos: 'Familia', consulta: 'Amor',
  invitar: 'Dinero', interior: 'Familia', apellidos: 'Familia', veraneo: 'Familia', visitas: 'Familia', apuros: 'Dinero', banda: 'La banda', carrera: 'Trabajo', citas: 'Amor', romance: 'Amor', coleccion: 'Dinero', colegio: 'Educación', demandas: 'Justicia', deporte: 'Deporte', seleccion: 'Deporte', dopaje: 'Deporte', descendencia: 'Familia', despedidas: 'Familia', herencias: 'Familia', ejercito: 'Ejército', servicio: 'Ejército',
  emigracion: 'Familia', residencia: 'Un país nuevo', empresas: 'Dinero', oportunidades: 'Dinero', estudios: 'Educación', limites: 'Educación', justicia: 'Justicia', prision: 'Justicia', mascotas: 'Mascotas', obras: 'Arte', ocio: 'Trabajo', politica: 'Política', propuestas: 'Amistad', realeza: 'Palacio', gala: 'Ocio', trabajo: 'Trabajo', vecinos: 'Vecinos', vinculos: 'Amistad', salud: 'Salud', vista: 'Salud', noches: 'De fiesta',
};
/** El título de lo que plantea cada sistema. Se mira de arriba abajo. */
const TITULOS: [RegExp, string][] = [
  [/^escena/, '¿Quieres dedicarte a esto?'], [/^pintor mural/, 'Te encargan un mural'], [/^pintor idea/, '¿Qué vas a pintar?'], [/^pintor/, 'Te llama un gran museo'], [/^musico/, 'Roces en la banda'], [/^modelo/, 'Quieren que seas su imagen'],
  [/^misiones sospecha/, 'Una pregunta incómoda'], [/^misiones descubierto/, 'Preguntan por ti'], [/^misiones acceso/, 'Las pruebas de acceso'], [/^misiones astronauta/, 'En el espacio'], [/^misiones/, 'En plena misión'], [/^destinos/, 'Tu empresa te quiere en otro sitio'], [/^empresas refundar/, 'Volver a empezar'],
  [/^aventuras rollo/, 'Después de esa noche'], [/^aventuras amenaza/, 'Una amenaza'], [/^aventuras pide/, 'Te pide que elijas'], [/^aventuras/, 'Sin esconderos'],
  [/^acuerdos manana/, 'A la mañana siguiente'], [/^acuerdos discusion/, 'Una discusión de las gordas'], [/^acuerdos quien/, 'Falta una persona'], [/^acuerdos norma/, 'Vuestra regla'], [/^acuerdos propone/, 'Quiere abrir la relación'], [/^acuerdos (alguien|dudas|cuentas)/, 'Vuestra relación abierta'], [/^acuerdos/, 'Lo de aquella noche'],
  [/^invitar/, 'Se sale de presupuesto'], [/^veraneo/, 'Viaje en familia'], [/^visitas/, 'Tu gente vive aquí'], [/^celos/, 'Celos por una amistad'], [/^prestamo/, 'No te ha devuelto el dinero'], [/^espectaculo casa/, 'Lo que dicen en casa'], [/^espectaculo/, 'En la sala'],
  [/^armario luego/, 'Una conversación pendiente'], [/^armario volver/, 'Lo que quedó sin arreglar'], [/^armario/, 'Algo que contarte'], [/^campus apuro/, 'No llega para la universidad'], [/^campus/, 'Quiere ir a la universidad'], [/^plantilla salir/, 'Algo más que trabajo'],
  [/^rivales/, 'Tu rival de siempre'], [/^anfitrion/, 'Fiesta en tu casa'], [/^interior lance:(platos|ruido)/, 'Vivir con alguien'], [/^interior lance:casero/, 'Tu casero llama a la puerta'], [/^interior/, 'Cosas de casa'], [/^podcast/, 'Lío en tu pódcast'],
  [/^celebraciones despedida/, 'Tu despedida'], [/^celebraciones lance:(beso|tatuaje|anillo|dudas|video|apuesta)/, 'Noche de despedida'], [/^celebraciones secreto/, 'Lo de aquella noche'], [/^celebraciones (bienvenida|padrino)/, 'Alguien nuevo en casa'], [/^celebraciones/, 'Luna de miel'],
  [/^hijos irse/, 'Quiere independizarse'], [/^hijos sigue/, 'Un hijo mayor en casa'], [/^hijos vuelve/, 'Quiere volver a casa'], [/^hijos busca/, 'Una carta inesperada'], [/^hijos pelea/, 'Una discusión muy seria'], [/^hijos/, 'Dar en adopción'], [/^consulta no/, 'No le convence'], [/^consulta/, 'Has comprado sin preguntar'],
  [/^apuros escuela/, 'En casa no llega el dinero'], [/^banda encargo/, 'Un encargo'], [/^banda propuesta/, 'Una propuesta de la banda'], [/^banda/, 'Cosas de la banda'], [/^carrera externa/, 'Otra empresa te quiere'], [/^carrera recorte/, 'Recortes'], [/^carrera salud/, 'El cuerpo avisa'],
  [/^citas verdad/, 'Tu pareja no lo sabe'], [/^citas sitio/, 'Una cita'], [/^citas final/, 'El final de la cita'], [/^citas/, 'En plena cita'], [/^coleccion museo/, 'Un museo te escribe'], [/^coleccion/, 'Te hacen una oferta'], [/^colegio buscan/, 'Te buscan las cosquillas'], [/^colegio acoso/, 'Se meten contigo'], [/^colegio baile/, 'El baile de fin de curso'], [/^colegio momento/, 'Suena la música'], [/^colegio corona/, 'La corona del baile'], [/^colegio/, 'Acoso en clase'],
  [/^demandas/, 'Te han demandado'], [/^deporte antes/, 'Antes de competir'], [/^seleccion llamada/, 'Te llama tu país'], [/^seleccion torneo/, 'Vas convocado con tu país'], [/^seleccion jugada/, 'Con tu país'], [/^deporte durante/, 'En pleno partido'], [/^dopaje control/, 'Control antidopaje'], [/^dopaje chantaje/, 'Alguien lo sabe'], [/^dopaje oferta/, 'Una oferta peligrosa'], [/^deporte durante/, 'En pleno partido'], [/^deporte cantera/, 'Se acaba la cantera'], [/^deporte contrato/, 'Tu contrato termina'], [/^deporte mudanza/, 'Otra ciudad por el deporte'], [/^deporte retirada/, '¿Colgar las botas?'],
  [/^apellidos (nombre|apellido)/, 'Cómo se va a llamar'], [/^apellidos cambia/, 'Quiere cambiarse el nombre'], [/^apellidos/, 'Tu apellido'],
  [/^descendencia embarazo/, 'Un embarazo'], [/^descendencia custodia/, 'Con quién viven'], [/^descendencia quiere/, 'Quiere vivir contigo'], [/^despedidas disputa/, 'La familia discute'], [/^despedidas/, 'Una despedida'], [/^ejercito contrato/, '¿Seguir en filas?'], [/^ejercito destino/, 'Nuevo destino'], [/^ejercito guerra/, 'Te llaman a la guerra'], [/^ejercito paso/, 'Sobre el terreno'], [/^ejercito especialidad/, 'Tu especialidad'], [/^ejercito/, 'Una misión'],
  [/^emigracion irse/, 'Quiere irse a vivir fuera'], [/^emigracion/, 'Alguien ha llegado'], [/^empresas rescate/, 'El negocio se hunde'], [/^empresas/, 'Tu negocio'], [/^estudios acceso/, 'El examen de acceso'], [/^estudios rama/, 'Elegir rama'], [/^estudios recuperar/, 'Una asignatura pendiente'], [/^estudios fin/, '¿Y ahora qué?'], [/^estudios uni carrera/, 'Elige tu carrera'], [/^estudios uni centro/, 'Pública o privada'], [/^estudios uni/, 'A la universidad'], [/^limites/, 'No hay instituto para ti'],
  [/^herencias casa/, 'La casa de la familia'], [/^herencias deuda/, 'Una herencia con deudas'], [/^herencias negocio/, 'Heredas un negocio'], [/^herencias/, 'Repartir la casa'], [/^justicia abogado/, 'Necesitas defensa'], [/^justicia declara/, 'Te toman declaración'], [/^justicia ajeno/, 'Alguien se ha metido en líos'], [/^justicia golpe/, 'El plan se complica'], [/^prision/, 'Dentro'],
  [/^mascotas/, 'Han llegado crías'], [/^obras gala/, 'La noche de los premios'], [/^ocio/, 'Vivir de tu afición'], [/^oportunidades/, 'Una oportunidad'], [/^politica escandalo/, 'Un escándalo'], [/^politica pacto/, 'Noche electoral'], [/^politica ministerio/, 'Te ofrecen un ministerio'], [/^politica repetir/, '¿Otra legislatura?'], [/^politica/, 'Una ley sobre la mesa'],
  [/^propuestas/, 'Te proponen algo'], [/^realeza trono/, 'El trono'], [/^gala invita/, 'Una invitación'], [/^gala paso:0/, 'La gala benéfica'], [/^gala paso:1/, 'En plena gala'], [/^gala/, 'El final de la noche'], [/^realeza lance:n-/, 'El discurso de Navidad'], [/^realeza lance:g-/, 'Reunión con el gobierno'], [/^realeza lance:h-/, 'Títulos y medallas'], [/^realeza lance:v-/, 'Visita de Estado'], [/^realeza lance:(protagonismo|deudas|novios|marcharse)/, 'Asuntos de familia'], [/^realeza/, 'Asuntos de palacio'], [/^residencia/, 'La distancia'], [/^vinculos pelea/, 'Después de la pelea'], [/^vinculos golpe/, '¿Cómo le pegas?'], [/^vinculos zona/, '¿Dónde?'], [/^vinculos mejor/, 'Algo que pedirte'], [/^vinculos fin/, 'Una amistad que se acaba'], [/^romance deja/, 'Rompe contigo'], [/^romance convivir/, 'Vivir bajo el mismo techo'], [/^romance separados/, '¿Lo intentáis otra vez?'], [/^romance infiel/, 'Lo has descubierto'], [/^romance sospecha/, 'Algo no encaja'], [/^romance/, 'Hay que hablar'],
  [/^vista ofrecer/, 'La prueba de la vista'], [/^vista gafas/, 'Toca elegir gafas'], [/^vista/, 'Mira el cartel'], [/^noches (con|invitacion)/, 'Esta noche se sale'], [/^noches sitio/, 'El plan de la noche'], [/^noches entrada/, 'En la puerta'], [/^noches pillada/, 'Te han pillado'], [/^noches beber/, 'La primera ronda'], [/^noches/, 'La vuelta a casa'],
  [/^salud/, 'Un diagnóstico'], [/^servicio/, 'Te llaman a filas'], [/^trabajo jubilacion/, 'Hora de jubilarse'], [/^trabajo oferta/, 'Te ofrecen el puesto'], [/^trabajo compaginar/, 'Trabajo o estudios'], [/^vecinos/, 'Cosas de vecinos'],
];

export function tituloDecision(d: DecisionPendiente): string {
  return (d.origen ? TITULOS.find(([r]) => r.test(`${d.origen} ${d.sucesoId}`))?.[1] : TITULO_SUCESO[d.sucesoId]) ?? 'Toca decidir';
}
export function temaDecision(mundo: Mundo, d: DecisionPendiente): Tema {
  if (d.origen === 'armario' && d.personaId && !esFamilia(mundo, d.personaId)) return 'Amistad';
  if (d.origen) return POR_ORIGEN[d.origen] ?? 'La vida';
  const s = ficha.get(d.sucesoId), si = s?.si ? [s.si].flat() : [], edad = edadDe(mundo, protagonista(mundo));
  return POR_ID.find(([r]) => r.test(d.sucesoId))?.[1] ?? (s?.con ? POR_COMPANIA[s.con] ?? 'Familia' : undefined) ?? (d.momento && (POR_MOMENTO[d.momento] ?? 'Ocio'))
    ?? (si.includes('colegio') || si.includes('superior') ? 'Educación' : si.some((x) => ['trabaja', 'mandas', 'autonomo', 'paro', 'prestigioso', 'empresaPrivada'].includes(x)) ? 'Trabajo' : s?.familiar && edad >= 18 ? 'Familia' : edad < 12 ? 'Infancia' : edad < 18 ? 'Adolescencia' : edad < 65 ? 'La vida' : 'Los años');
}

export type Medida = { tipo: 'medidor'; nombre: string; valor: number } | { tipo: 'dato'; nombre: string; valor: string };
/** Lo que cuenta en esta decisión: tu relación con esa persona, lo que se te da bien y tu dinero. */
export function medidasDecision(mundo: Mundo, d: DecisionPendiente): Medida[] {
  const m: Medida[] = [], yo = mundo.protagonistaId, s = d.origen ? undefined : ficha.get(d.sucesoId), c = caracterDe(mundo, yo), edad = edadDe(mundo, protagonista(mundo));
  const v = d.personaId && mundo.personas[d.personaId] && !mundo.personas[d.personaId]!.fallecimiento ? vinculoCon(mundo, d.personaId) : null;
  // De quien acabas de conocer se enseña cómo es, no lo que se te da bien a ti.
  if (v && s?.conoce && edadDe(mundo, mundo.personas[d.personaId!]!) >= 18) {
    const id = d.personaId!, p = mundo.personas[id]!, gustos = interesesDe(mundo, id).slice(0, 2).map(nombreInteres).join(' y '), trabajo = ocupacionDe(mundo, id);
    return [
      { tipo: 'medidor', nombre: 'Su apariencia', valor: Math.round(aparienciaDe(mundo, id)) }, { tipo: 'medidor', nombre: 'Su humor', valor: Math.round(humorDe(mundo, id)) }, { tipo: 'dato', nombre: 'Edad', valor: `${edadDe(mundo, p)} años` },
      ...(s.id === 'n-negocio' && trabajo ? [{ tipo: 'dato' as const, nombre: 'Se dedica a', valor: trabajo }] : [{ tipo: 'dato' as const, nombre: 'Pareja', valor: v.vida?.pareja || parejaActual(mundo, id) ? 'Tiene' : 'No tiene' }]),
      ...(gustos ? [{ tipo: 'dato' as const, nombre: 'Le gusta', valor: gustos }] : []),
    ];
  }
  if (v) m.push({ tipo: 'medidor', nombre: 'Vuestra afinidad', valor: Math.round(v.cercania) });
  if (d.origen === 'campus' && d.personaId) { const [que, , k] = d.sucesoId.split(':'), id = que === 'apuro' ? matriculaDe(mundo, d.personaId)?.titulo : mundo.datos.ocupaciones.de[d.personaId]?.plan.titulos[Number(k)]; if (id) m.push({ tipo: 'dato', nombre: que === 'apuro' ? 'Estudia' : 'Quiere estudiar', valor: tituloPorId(id).nombre }); }
  // Con otra persona delante, lo tuyo no se enseña.
  for (const de of new Set((v ? [] : s?.opciones ?? []).filter((o) => d.opciones.some((x) => x.id === o.id)).flatMap((o) => (o.prueba ? [o.prueba.de] : [])))) {
    const propio = (ATRIBUTOS as readonly string[]).includes(de);
    m.push({ tipo: 'medidor', nombre: propio ? NOMBRE_ATRIBUTO[de as Atributo] : `Tu práctica: ${habilidadEnFrase(de as Habilidad)}`, valor: Math.round(propio ? c.atributos[de as Atributo] : c.habilidades[de as Habilidad] ?? 0) });
  }
  const tema = temaDecision(mundo, d), cuesta = tema === 'Dinero' || s?.opciones?.some((o) => o.resultados.some((r) => (r.dinero?.[1] ?? 0) < 0)) || d.opciones.some((o) => o.detalle?.includes(enMoneda(mundo, 1).replace(/[\d\s]/g, '')));
  if (edad >= 16 && cuesta) m.push({ tipo: 'dato', nombre: 'Tienes', valor: enMoneda(mundo, mundo.datos.dinero.efectivo) });
  if (tema === 'Salud') m.push({ tipo: 'medidor', nombre: 'Tu salud', valor: Math.round(mundo.datos.salud[yo]?.valor ?? 0) });
  if (!m.length) m.push({ tipo: 'medidor', nombre: 'Tu felicidad', valor: Math.round(mundo.datos.animo[yo]?.valor ?? 0) });
  return m.slice(0, 3);
}
