import { COSTE_MAL, CUIDADOS, ESPECIES, IDS_ESPECIE, MALES, natural, NOMBRES_MASCOTA, PERSONALIDADES, TRAVESURAS, type Cuidado, type Especie, type Personalidad } from '../datos/mascotas';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { enVenta, type AnimalVenta } from './criadero';
import { conviviente } from './dinero';
import { hacer, motivoNoHacer, type Requisitos } from './energia';
import { aqui } from './lugar';
import { refugioDe, type AnimalRefugio } from './refugio';
import { hijosDe, comoLlamas } from './parentesco';
import { limitar } from './salud';
import { enMoneda, mayuscula } from './textos';
import { vinculoCon } from './vinculos';

export type Origen = 'adoptada' | 'comprada' | 'cria' | 'encontrada';
export interface Mascota {
  id: number;
  especie: Especie;
  raza: string;
  /** Es una mezcla; `raza` es a la que más se parece. */
  mezcla?: true;
  nombre: string;
  sexo: 'macho' | 'hembra';
  edad: number;
  personalidad: Personalidad;
  /** De 0 a 100. */
  salud: number;
  bienestar: number;
  carino: number;
  /** De 0 a 100: lo que aprende y lo que lía. Las de partidas de antes no lo llevan. */
  inteligencia?: number;
  locura?: number;
  /** Los años que se espera que viva. Los cuidados lo cambian. */
  vida: number;
  origen: Origen;
  /** Lo que tiene ahora mismo, si está enferma. */
  mal?: { nombre: string; grave: 1 | 2 | 3; desde: number };
  /** Con quién de casa ha hecho mejores migas, si no es contigo. */
  favorita?: string;
}

declare module '../motor/tipos' {
  interface DatosSistemas {
    mascotas: { tuyas: Mascota[]; recordadas: { especie: Especie; nombre: string; hasta: number; edad?: number; /** Cuánta felicidad te quitó. */ pena?: number; /** Quién más la echa de menos. */ nota?: string }[]; siguiente: number; permiso: number | null; /** Los animales a los que este año han dicho que no en casa. `permiso` es el año en que ya no se habla más del tema. */ noes?: { anio: number; especies: Especie[] }; /** Los de la protectora que te has llevado este año. */ acogidos?: string[] };
  }
  interface Eventos {
    'mascota.llega': { especie: Especie; adulta?: boolean; origen?: Origen; raza?: string };
    'mascota.adoptar': { especie: Especie; via: Via; raza?: string; /** Si no lo eliges, se le pone uno al azar. */ nombre?: string; /** Uno concreto de la protectora. */ animal?: string };
    'mascota.nombrar': { id: number; nombre: string };
    'mascota.cuidar': { id: number; cuidado: Cuidado };
    'mascota.ceder': { id: number };
  }
}
export type Via = 'adopcion' | 'compra';

export const MAXIMO_MASCOTAS = 5;
export const EDAD_MASCOTA = 7;
const especieDe = (m: Mascota) => ESPECIES[m.especie];
const menor = (mundo: Mundo) => edadDe(mundo, protagonista(mundo)) < 18;

/** Lo difícil de encontrar aparece unos años sí y otros no. */
export function hayEsteAnio(mundo: Mundo, especie: Especie, via: Via): boolean {
  const f = ESPECIES[especie], rara = via === 'adopcion' ? Math.min(0.92, f.rara * 1.4 + (f.categoria === 'Exóticas' ? 0.15 : 0)) : f.rara;
  const n = Math.sin((mundo.anio * 12.9898 + IDS_ESPECIE.indexOf(especie) * 78.233 + (via === 'compra' ? 37 : 0)) * 1.7) * 43758.5453;
  return n - Math.floor(n) >= rara;
}
export function costeMascota(mundo: Mundo, especie: Especie, via: Via = 'adopcion', raza?: string, animal?: AnimalVenta): number {
  const f = ESPECIES[especie];
  if (menor(mundo)) return 0;
  return aqui(mundo, via === 'adopcion' ? (f.adoptar ?? 0) : f.comprar * (f.razas.find((r) => r.nombre === raza) ?? f.razas[0]!).precio * (animal?.precio ?? 1));
}
const noesDe = (mundo: Mundo): Especie[] => { const n = mundo.datos.mascotas.noes; return n?.anio === mundo.anio ? n.especies : []; };
export function motivoNoAdoptar(mundo: Mundo, especie: Especie, via: Via = 'adopcion', raza?: string, animal?: AnimalVenta): string | null {
  const yo = protagonista(mundo), edad = edadDe(mundo, yo), f = ESPECIES[especie], { tuyas, permiso } = mundo.datos.mascotas, { vivienda } = mundo.datos.dinero;
  if (yo.fallecimiento) return 'Esta vida ha terminado';
  if (edad < EDAD_MASCOTA) return `Podrás pedir una mascota a partir de los ${EDAD_MASCOTA} años`;
  if (edad < 18 && permiso === mundo.anio) return 'En casa no quieren más animales este año';
  if (edad < f.edad) return `A partir de los ${f.edad} años`;
  if (mundo.datos.sucesos.pendiente) return 'Antes tienes que tomar la decisión pendiente';
  if (via === 'adopcion' && f.adoptar === null) return 'No suele haber en adopción';
  if (tuyas.length >= MAXIMO_MASCOTAS) return 'En casa ya no cabe nadie más';
  if (edad < 18 && noesDe(mundo).includes(especie)) return `En casa han dicho que no a ${f.uno}. Quizá otro animal sí`;
  if (f.espacio === 'terreno' && vivienda !== 'propia') return 'Necesitas una casa tuya con sitio para ella';
  if (via === 'adopcion' && edad >= 18 && vivienda === 'compartido') return 'La protectora no la deja en un piso compartido';
  if (!hayEsteAnio(mundo, especie, via)) return via === 'adopcion' ? 'Este año no hay ninguna en adopción' : 'Este año no hay ninguna a la venta';
  const coste = costeMascota(mundo, especie, via, raza, animal);
  return mundo.datos.dinero.efectivo < coste ? `Necesitas ${enMoneda(mundo, coste)}` : null;
}

export const costeCuidado = (mundo: Mundo, m: Mascota, cuidado: Cuidado): number => {
  if (menor(mundo)) return 0;
  const tamano = Math.min(4, Math.max(0.45, especieDe(m).coste / 600));
  return aqui(mundo, cuidado === 'tratar' ? COSTE_MAL[m.mal?.grave ?? 1]! * Math.max(0.6, Math.min(2, tamano)) : CUIDADOS[cuidado].coste * tamano);
};
const reqCuidar = (mundo: Mundo, m: Mascota, cuidado: Cuidado): Requisitos => ({ clave: `mascota:${cuidado}:${m.id}`, coste: costeCuidado(mundo, m, cuidado), porAnio: 1 });
/** Lo que se le puede hacer a cada una: no todas pasean, y solo se trata a la que está enferma. */
export const cuidadosDe = (m: Mascota): Cuidado[] => (['jugar', 'pasear', 'alimentar', 'higiene', 'revision', 'tratar'] as Cuidado[]).filter((c) => (c === 'pasear' ? !!especieDe(m).pasea : c === 'tratar' ? !!m.mal : c !== 'jugar' || especieDe(m).trato > 0));
export const motivoNoCuidar = (mundo: Mundo, m: Mascota, cuidado: Cuidado) => (cuidadosDe(m).includes(cuidado) ? motivoNoHacer(mundo, reqCuidar(mundo, m, cuidado)) : 'No le hace falta');

/** Quien vive contigo: tu pareja y tus hijos o, de pequeño, tus padres. */
function enCasa(mundo: Mundo): string[] {
  const yo = protagonista(mundo), pareja = conviviente(mundo);
  const hijos = hijosDe(mundo, yo.id).filter((h) => edadDe(mundo, h) < 24), padres = mundo.datos.dinero.vivienda === 'familia' || edadDe(mundo, yo) < 18 ? yo.progenitores : [];
  return [...new Set([...(pareja ? [pareja] : []), ...hijos.map((h) => h.id), ...padres])].filter((id) => mundo.personas[id] && !persona(mundo, id).fallecimiento && persona(mundo, id).ciudadId === yo.ciudadId && vinculoCon(mundo, id));
}
export const favoritaDe = (mundo: Mundo, m: Mascota): string | null => (m.favorita && m.favorita !== mundo.protagonistaId && mundo.personas[m.favorita] && !persona(mundo, m.favorita).fallecimiento ? m.favorita : null);
/** El nombre que has escrito, sin espacios de más ni letras de sobra. */
export const LARGO_NOMBRE_MASCOTA = 20;
export const limpiarNombre = (texto: string) => texto.replace(/[<>{}]/g, '').replace(/\s+/g, ' ').trim().slice(0, LARGO_NOMBRE_MASCOTA).trim();
const conNombre = (texto: string, m: Mascota) => texto.replace(/\{mascota\}/g, m.nombre);
export const describirMascota = (m: Mascota) => `${especieDe(m).nombre}${especieDe(m).razas.length > 1 ? `, ${m.mezcla ? 'mezcla de ' : ''}${m.raza.toLowerCase()}` : ''}`;

function crear({ mundo, azar }: Contexto, { especie, adulta, origen = 'encontrada', raza, nombre, animal }: { animal?: AnimalRefugio | AnimalVenta; especie: Especie; adulta?: boolean; origen?: Origen; raza?: string; nombre?: string }): Mascota {
  const d = mundo.datos.mascotas, f = ESPECIES[especie], libres = NOMBRES_MASCOTA.filter((n) => !d.tuyas.some((m) => m.nombre === n) && !d.recordadas.some((m) => m.nombre === n));
  const r = f.razas.find((x) => x.nombre === raza) ?? (origen === 'comprada' ? f.razas[0]! : azar.ocurre(0.6) ? f.razas[0]! : azar.elegir(f.razas)), vida = f.vida + (r.vida ?? 0);
  // Quien llega de una protectora suele haber vivido ya algo; en una tienda o un criador, son crías.
  const edad = adulta ? Math.round(vida * 0.5) : origen === 'adoptada' ? Math.floor(vida * azar.decimal() * 0.4) : azar.entero(0, 1);
  const m: Mascota = {
    id: d.siguiente++, especie, raza: r.nombre, nombre: limpiarNombre(nombre ?? '') || azar.elegir(libres.length ? libres : NOMBRES_MASCOTA), sexo: azar.ocurre(0.5) ? 'hembra' : 'macho', edad: Math.min(edad, Math.max(0, vida - 1)),
    personalidad: azar.elegir(Object.keys(PERSONALIDADES) as Personalidad[]), salud: azar.entero(origen === 'adoptada' || origen === 'encontrada' ? 62 : 78, 95), bienestar: origen === 'adoptada' || origen === 'encontrada' ? 58 : 70, carino: origen === 'adoptada' ? 58 : 52,
    vida: Math.max(1, Math.round(vida * (0.88 + azar.decimal() * 0.24))), origen,
  };
  const { listo, loco } = natural(especie, r.nombre), cerca = (n: number) => Math.round(limitar(n + azar.entero(-12, 12), 4, 99));
  Object.assign(m, animal && 'locura' in animal ? { inteligencia: animal.inteligencia, locura: animal.locura, bienestar: animal.felicidad } : { inteligencia: cerca(listo), locura: cerca(loco + PERSONALIDADES[m.personalidad].lio * 60) });
  if (animal) Object.assign(m, { sexo: animal.sexo, edad: Math.floor(animal.meses / 12), personalidad: animal.personalidad, salud: animal.salud, ...('mezcla' in animal && { mezcla: true }), vida: Math.max(m.vida, Math.floor(animal.meses / 12) + 1) });
  d.tuyas.push(m);
  return m;
}

/** Su primera reacción y la de las que ya estaban en casa. */
function presentarEnCasa(ctx: Contexto, nueva: Mascota) {
  const { mundo, azar } = ctx, otra = mundo.datos.mascotas.tuyas.find((m) => m !== nueva && especieDe(m).trato >= 0.45 && azar.ocurre(PERSONALIDADES[m.personalidad].cambio < 0 ? 0.6 : 0.2));
  if (!otra || especieDe(nueva).trato < 0.3) return;
  otra.bienestar = limitar(otra.bienestar - 12);
  otra.carino = limitar(otra.carino - 4);
  ctx.emitir('diario.anotar', { texto: `A ${otra.nombre} no le ha hecho ninguna gracia que llegue ${nueva.nombre}. Se te ha sentado encima y no se ha movido en toda la tarde.`, menor: true });
}

function morir(ctx: Contexto, m: Mascota) {
  const { mundo, azar } = ctx, d = mundo.datos.mascotas, e = especieDe(m), larga = m.edad >= m.vida * 0.8, fav = favoritaDe(mundo, m), casa = enCasa(mundo), pena = Math.round(1.5 + (m.carino / 100) * e.trato * 14);
  d.tuyas = d.tuyas.filter((x) => x !== m);
  d.recordadas = [...d.recordadas, { especie: m.especie, nombre: m.nombre, hasta: mundo.anio, edad: m.edad, pena, ...(fav && e.trato >= 0.4 && { nota: mayuscula(comoLlamas(mundo, fav, true)) }) }].slice(-30);
  ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: -pena });
  if (e.trato >= 0.4) for (const id of casa) ctx.emitir('persona.efecto', { personaId: id, felicidad: id === fav ? -9 : -3 });
  const quien = m.especie === 'peces' ? `La pecera se ha quedado vacía. Adiós a ${m.nombre} y compañía.` : `Ha muerto ${m.nombre}, tu ${e.nombre.toLowerCase()}, con ${m.edad === 1 ? 'un año' : m.edad ? `${m.edad} años` : 'unos meses'}.`;
  ctx.emitir('diario.anotar', {
    texto: `${quien} ${larga ? 'Ha tenido una vida larga y buena a tu lado.' : m.mal ? `Tenía ${m.mal.nombre} y no se ha podido hacer más.` : 'Ha sido demasiado pronto.'}${fav && e.trato >= 0.4 ? ` ${mayuscula(comoLlamas(mundo, fav, true))} es quien más lo está notando.` : ''}`,
    importante: e.trato >= 0.8 || m.carino > 70, ...(fav && e.trato >= 0.4 && { tipo: 'familia' as const }),
  });
  // Quien convivía con ella también la echa de menos.
  for (const x of d.tuyas) if (especieDe(x).trato >= 0.6 && azar.ocurre(0.5)) x.bienestar = limitar(x.bienestar - 8);
}

/** Lo que cada mascota vive en un año. */
function vivirAnio(ctx: Contexto, m: Mascota): boolean {
  const { mundo, azar } = ctx, e = especieDe(m), p = PERSONALIDADES[m.personalidad], hecho = (c: Cuidado) => !!mundo.datos.energia.veces[`mascota:${c}:${m.id}`], atendida = (['jugar', 'pasear', 'alimentar', 'higiene', 'revision'] as Cuidado[]).filter(hecho).length;
  const contar = (texto: string, menorNota = true) => ctx.emitir('diario.anotar', { texto: conNombre(texto, m), menor: menorNota });
  m.edad += 1;
  const vejez = m.edad / m.vida;
  // Lo básico lo tiene siempre. Lo demás depende de la atención que recibe.
  m.bienestar = Math.round(limitar(m.bienestar + (atendida ? 0 : -10 * Math.max(0.3, e.trato)) + (60 - m.bienestar) * 0.12));
  m.salud = Math.round(limitar(m.salud + (atendida ? 1 : -3) - (vejez > 0.65 ? (vejez - 0.65) * 22 : 0) + (m.bienestar - 55) / 25 + (75 - m.salud) * 0.08));
  m.carino = Math.round(limitar(m.carino + (hecho('jugar') || hecho('pasear') ? 2 : -3) * p.apego + (50 - m.carino) * 0.05));
  if (m.mal) {
    const sola = m.mal.grave === 1 && azar.ocurre(0.45);
    if (sola) { contar(`{mascota} ha superado ${m.mal.nombre} sin ayuda. Esta vez.`); delete m.mal; } else { m.salud = limitar(m.salud - m.mal.grave * 9); m.vida = Math.max(m.edad, m.vida - (m.mal.grave > 1 ? 1 : 0)); }
  } else if (azar.ocurre(limitar(0.05 + (70 - m.salud) / 260 + Math.max(0, vejez - 0.5) * 0.25 - (hecho('revision') ? 0.05 : 0), 0.015, 0.45))) {
    const { nombre, grave } = azar.elegirPorPeso(MALES.filter((x) => vejez >= (x.desde ?? 0)));
    m.mal = { nombre, grave, desde: mundo.anio };
    m.salud = limitar(m.salud - grave * (hecho('revision') ? 3 : 6));
    contar(`{mascota} no está bien: tiene ${nombre}. ${grave === 3 ? 'El veterinario ha hablado muy despacio.' : 'Necesita tratamiento.'}`, grave === 1);
  }
  if (m.salud <= 0 || vejez >= 1.45 || azar.ocurre(vejez < 0.7 ? 0.004 + Math.max(0, 30 - m.salud) / 120 : limitar((vejez - 0.7) * 0.8 + Math.max(0, 40 - m.salud) / 150, 0.02, 0.9))) { morir(ctx, m); return false; }
  if (vejez >= 0.8 && (m.edad - 1) / m.vida < 0.8 && e.trato >= 0.4) contar('{mascota} ya es mayor. Duerme más, se levanta más despacio y sigue esperándote en el mismo sitio.', false);
  if (e.trato >= 0.4 && azar.ocurre(p.lio * 0.6 * (m.locura === undefined ? 1 : 0.4 + m.locura / 75))) {
    const pareja = conviviente(mundo);
    contar(azar.elegir(TRAVESURAS));
    if (!menor(mundo)) ctx.emitir('dinero.mueve', { concepto: 'Mascotas', importe: -aqui(mundo, azar.entero(4, 16) * 10) });
    if (pareja && azar.ocurre(0.25)) { ctx.emitir('vinculo.cambia', { personaId: pareja, cercania: -2 }); ctx.emitir('diario.anotar', { texto: conNombre('{persona} y tú habéis discutido por lo último que ha hecho {mascota}.', m), personas: [pareja], tipo: 'amor', menor: true }); }
  }
  return true;
}

/** Quién de casa le ha cogido más cariño, y lo que eso une. */
function conLaFamilia(ctx: Contexto, m: Mascota) {
  const { mundo, azar } = ctx, casa = enCasa(mundo), e = especieDe(m);
  if (e.trato < 0.4 || !casa.length) { if (m.favorita && !casa.includes(m.favorita)) delete m.favorita; return; }
  const fav = favoritaDe(mundo, m);
  if (!fav && m.carino < 80 && azar.ocurre(0.16)) {
    const id = azar.elegirPorPeso(casa.map((x) => ({ x, peso: edadDe(mundo, persona(mundo, x)) < 14 ? 3 : 1 }))).x, hijo = persona(mundo, id).progenitores.includes(mundo.protagonistaId);
    m.favorita = id;
    ctx.emitir('vinculo.cambia', { personaId: id, cercania: 2, suceso: true });
    return ctx.emitir('diario.anotar', { texto: conNombre(hijo ? '{persona} y {mascota} se han vuelto inseparables. Duermen en la misma habitación, aunque eso estaba prohibido.' : '{mascota} ha elegido a {persona}. A ti te quiere; a {persona} <lo|la> adora.', m), personas: [id], tipo: 'familia', menor: true });
  }
  if (fav) {
    ctx.emitir('persona.efecto', { personaId: fav, felicidad: 1.5 });
    if (persona(mundo, fav).progenitores.includes(mundo.protagonistaId) && azar.ocurre(0.3)) ctx.emitir('vinculo.cambia', { personaId: fav, cercania: 1.5, suceso: true });
  }
}

/** Dos de la misma especie, jóvenes y sanos, pueden tener crías. */
function criar(ctx: Contexto) {
  const { mundo, azar } = ctx, { tuyas } = mundo.datos.mascotas, joven = (m: Mascota) => m.edad >= 1 && m.edad / m.vida < 0.65 && m.salud > 45;
  if (mundo.datos.sucesos.pendiente) return;
  const madre = tuyas.find((m) => m.sexo === 'hembra' && joven(m) && tuyas.some((x) => x.especie === m.especie && x.sexo === 'macho' && joven(x)) && azar.ocurre(especieDe(m).crias));
  if (!madre) return;
  const cabe = tuyas.length < MAXIMO_MASCOTAS;
  ctx.emitir('decision.plantear', {
    origen: 'mascotas', sucesoId: `crias:${madre.id}`, texto: `${madre.nombre} ha tenido crías. Son diminutas, hacen mucho ruido y ya tienen a todo el mundo en el bolsillo.`,
    opciones: [...(cabe ? [{ id: 'quedar', texto: 'Quedarte con una' }] : []), { id: 'regalar', texto: 'Dárselas a gente de confianza' }, { id: 'protectora', texto: 'Buscarles casa con una protectora' }],
  });
}

function mudarse(ctx: Contexto) {
  const { mundo, azar } = ctx, lista = mundo.datos.mascotas.tuyas.filter((m) => especieDe(m).trato >= 0.4);
  for (const m of lista) m.bienestar = Math.round(limitar(m.bienestar + PERSONALIDADES[m.personalidad].cambio * 9 - 3));
  if (!lista.length) return;
  const m = azar.elegir(lista), bien = PERSONALIDADES[m.personalidad].cambio >= 0;
  ctx.emitir('diario.anotar', { texto: conNombre(bien ? '{mascota} ha recorrido la casa nueva de punta a punta y ha elegido su rincón antes de que abrierais la primera caja.' : 'A {mascota} le está costando la casa nueva. Lleva tres días debajo de la cama.', m), menor: true });
}

export const mascotas: Sistema = {
  id: 'mascotas',
  propio: true,

  iniciar: ({ mundo }) => void (mundo.datos.mascotas = { tuyas: [], recordadas: [], siguiente: 1, permiso: null }),
  olvida({ mundo }, id) { for (const m of mundo.datos.mascotas.tuyas) if (m.favorita === id) delete m.favorita; },

  // `energia` va detrás: aquí todavía figura lo que se hizo el año que termina.
  anual(ctx) {
    const { mundo } = ctx, yo = protagonista(mundo), d = mundo.datos.mascotas;
    if (yo.fallecimiento || !d.tuyas.length) return;
    let animo = 0, salud = 0, coste = 0;
    for (const m of [...d.tuyas]) {
      const e = especieDe(m);
      if (!vivirAnio(ctx, m)) continue;
      conLaFamilia(ctx, m);
      animo += e.animo * (0.4 + m.carino / 125 + (m.bienestar - 50) / 250);
      salud += e.salud;
      coste += e.coste * (m.edad / m.vida > 0.75 ? 1.35 : 1);
    }
    ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: Math.round(Math.min(4, animo) * 10) / 10, salud: Math.min(1.6, salud) });
    if (edadDe(mundo, yo) >= 18 && mundo.datos.dinero.vivienda !== 'familia' && coste) ctx.emitir('dinero.mueve', { concepto: 'Mascotas', importe: -aqui(mundo, coste) });
    criar(ctx);
  },

  escucha: {
    'mascota.llega'(ctx, datos) { presentarEnCasa(ctx, crear(ctx, datos)); },

    'mascota.nombrar'(ctx, { id, nombre }) {
      const m = ctx.mundo.datos.mascotas.tuyas.find((x) => x.id === id), nuevo = limpiarNombre(nombre);
      if (!m || !nuevo || protagonista(ctx.mundo).fallecimiento) throw new Error('Escribe un nombre');
      m.nombre = nuevo;
    },

    'mascota.adoptar'(ctx, { especie, via, raza, nombre, animal: animalId }) {
      const { mundo, azar } = ctx, compra = via === 'compra' && animalId && raza ? enVenta(mundo, especie, raza).find((a) => a.id === animalId) : undefined, animal = animalId && via === 'adopcion' ? refugioDe(mundo).find((a) => a.id === animalId && a.especie === especie) : undefined, motivo = animalId && !animal && !compra ? (via === 'compra' ? 'Ya no está a la venta' : 'Ya no está en la protectora') : motivoNoAdoptar(mundo, especie, via, raza, compra), d = mundo.datos.mascotas, e = ESPECIES[especie], yo = mundo.protagonistaId;
      if (motivo) throw new Error(motivo);
      if (menor(mundo)) {
        if (!azar.ocurre(especie === 'perro' ? 0.3 : especie === 'gato' ? 0.4 : e.rara > 0.2 ? 0.2 : 0.65)) {
          // Unas veces no quieren animales en casa; otras, solo no quieren ese. Cuanto más se insiste, antes se cierra el tema.
          const antes = noesDe(mundo), cerrado = azar.ocurre(0.3 + antes.length * 0.2);
          if (cerrado) d.permiso = mundo.anio; else d.noes = { anio: mundo.anio, especies: [...antes, especie] };
          ctx.emitir('persona.efecto', { personaId: yo, felicidad: cerrado ? -2 : -1 });
          return ctx.emitir('diario.anotar', { texto: `${animal ? `Has pedido en casa adoptar a ${animal.nombre}` : `Has pedido ${e.uno} en casa`}. ${cerrado ? 'Te han dicho que no quieren animales en casa, y que ya lo hablaréis el año que viene.' : `Te han dicho que ${e.uno} no, pero que otro animal quizá sí.`}`, menor: true });
        }
        d.permiso = mundo.anio;
      }
      const coste = costeMascota(mundo, especie, via, raza, compra), llevado = animal ?? compra;
      if (coste) ctx.emitir('dinero.mueve', { concepto: 'Mascotas', importe: -coste });
      if (llevado) d.acogidos = [...(d.acogidos ?? []).filter((x) => x.startsWith(`${mundo.anio}:`)), llevado.id];
      const nueva = crear(ctx, { ...(compra && { animal: compra }), ...(animal && { animal, raza: animal.raza, nombre: animal.nombre }), especie, origen: via === 'adopcion' ? 'adoptada' : 'comprada', ...(via === 'compra' && raza && { raza }), ...(nombre && { nombre }) });
      ctx.emitir('persona.efecto', { personaId: yo, felicidad: Math.round(e.animo * 4 + (via === 'adopcion' ? 1 : 0)) });
      if (via === 'adopcion' && e.trato > 0.8) ctx.emitir('caracter.vive', { rasgo: 'generoso', puntos: 0.3 });
      for (const id of enCasa(mundo)) if (e.trato >= 0.4) ctx.emitir('persona.efecto', { personaId: id, felicidad: edadDe(mundo, persona(mundo, id)) < 16 ? 5 : 1.5 });
      ctx.emitir('diario.anotar', { texto: `${especie === 'peces' ? 'Han' : 'Ha'} llegado a casa ${e.uno}${via === 'adopcion' ? ' de una protectora' : ''}: ${nueva.nombre}. ${e.llega}`, importante: e.trato >= 0.8 || e.rara >= 0.5 });
      presentarEnCasa(ctx, nueva);
    },

    'mascota.cuidar'(ctx, { id, cuidado }) {
      const { mundo, azar } = ctx, m = mundo.datos.mascotas.tuyas.find((x) => x.id === id), motivo = m ? motivoNoCuidar(mundo, m, cuidado) : 'Ahora no puedes hacer eso';
      if (!m || motivo) throw new Error(motivo ?? '');
      const c = CUIDADOS[cuidado], r = reqCuidar(mundo, m, cuidado), p = PERSONALIDADES[m.personalidad];
      hacer(ctx, r);
      if (r.coste) ctx.emitir('dinero.mueve', { concepto: 'Veterinario y cuidados', importe: -r.coste });
      const contar = (texto: string, nota = true) => ctx.emitir('diario.anotar', { texto: conNombre(texto, m), menor: nota });
      if (cuidado === 'tratar') {
        const mal = m.mal!, cura = azar.ocurre(limitar([0, 0.94, 0.78, 0.55][mal.grave]! + (m.salud - 60) / 250 - Math.max(0, m.edad / m.vida - 0.8) * 0.5, 0.15, 0.97));
        m.carino = limitar(m.carino + 3);
        if (!cura) { ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: -2 }); return contar('El tratamiento de {mascota} no ha funcionado del todo. Hay que seguir intentándolo.', mal.grave < 3); }
        delete m.mal;
        m.salud = Math.round(limitar(m.salud + 14 + mal.grave * 4));
        ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 2 + mal.grave });
        return contar(`{mascota} se ha curado: ya no tiene ${mal.nombre.replace(/^una? /, '')}. Ha celebrado la noticia durmiendo catorce horas.`, mal.grave < 3);
      }
      m.salud = Math.round(limitar(m.salud + c.salud));
      m.bienestar = Math.round(limitar(m.bienestar + c.bienestar));
      // Las listas aprenden antes lo que os gusta a los dos.
      m.carino = Math.round(limitar(m.carino + c.carino * (c.carino > 0 ? (0.85 + (m.inteligencia ?? 50) / 330) * p.apego * (0.4 + especieDe(m).trato * 0.6) : 1)));
      // Comer bien y pasar revisiones alarga un poco la vida.
      if ((cuidado === 'alimentar' || cuidado === 'revision') && m.vida < (ESPECIES[m.especie].vida + 4) * 1.15 && azar.ocurre(Math.min(0.35, 3 / m.vida))) m.vida += 1;
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: c.carino > 3 ? 0.8 : 0.2, salud: cuidado === 'pasear' ? 0.4 : undefined });
      contar(azar.elegir(c.textos));
      const casa = cuidado === 'pasear' || cuidado === 'jugar' ? favoritaDe(mundo, m) : null;
      if (casa) ctx.emitir('vinculo.cambia', { personaId: casa, cercania: 1.5, suceso: true });
      ctx.emitir('actividad.hecha', { clave: `mascota:${cuidado}`, momentos: cuidado === 'pasear' ? ['mascota'] : [] });
    },

    'mascota.ceder'(ctx, { id }) {
      const { mundo } = ctx, d = mundo.datos.mascotas, m = d.tuyas.find((x) => x.id === id);
      if (!m || protagonista(mundo).fallecimiento) throw new Error('Ahora no puedes hacer eso');
      const fav = favoritaDe(mundo, m);
      d.tuyas = d.tuyas.filter((x) => x !== m);
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: -Math.round(2 + m.carino / 12) });
      if (fav) { ctx.emitir('persona.efecto', { personaId: fav, felicidad: -6 }); ctx.emitir('vinculo.cambia', { personaId: fav, cercania: -7, suceso: true }); }
      ctx.emitir('diario.anotar', { texto: `Has buscado otra familia para ${m.nombre}. Le irá bien, pero la casa se ha quedado muy callada.${fav ? ` ${mayuscula(comoLlamas(mundo, fav, true))} no te ha hablado en una semana.` : ''}` });
    },

    'residencia.cambia': (ctx) => mudarse(ctx),
    'vivienda.alquilar': (ctx, { llegando }) => { if (!llegando) mudarse(ctx); },
    'vivienda.usar': (ctx, { uso }) => { if (uso === 'hogar') mudarse(ctx); },
    'vivienda.comprar': (ctx, { uso, llegando }) => { if (uso === 'hogar' && !llegando) mudarse(ctx); },

    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) {
      const { mundo, azar } = ctx, madre = mundo.datos.mascotas.tuyas.find((m) => `crias:${m.id}` === sucesoId);
      if (origen !== 'mascotas' || !madre) return;
      const contar = (texto: string, personas?: string[]) => ctx.emitir('diario.anotar', { texto: conNombre(texto, madre), ...(personas && { personas, tipo: 'amistad' as const }) });
      if (opcionId === 'quedar') {
        const cria = crear(ctx, { especie: madre.especie, origen: 'cria', raza: madre.raza });
        cria.edad = 0;
        ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 5 });
        return contar(`Te has quedado con una de las crías de {mascota}: ${cria.nombre}. Las demás ya tienen casa.`);
      }
      const { con } = mundo.datos.vinculos, amigos = Object.keys(con).filter((id) => !persona(mundo, id).fallecimiento && con[id]!.cercania >= 40 && edadDe(mundo, persona(mundo, id)) >= 10 && !enCasa(mundo).includes(id));
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 2.5 });
      if (opcionId === 'regalar' && amigos.length) {
        const id = azar.elegir(amigos);
        ctx.emitir('vinculo.cambia', { personaId: id, cercania: 7, suceso: true });
        ctx.emitir('persona.efecto', { personaId: id, felicidad: 5 });
        return contar('Una de las crías de {mascota} vive ahora con {persona}. Te manda una foto cada mañana.', [id]);
      }
      ctx.emitir('reputacion.cambia', { puntos: 0.5 });
      contar('Has encontrado buenas familias para todas las crías de {mascota}. La casa ha vuelto a estar en silencio, más o menos.');
    },
  },
};
