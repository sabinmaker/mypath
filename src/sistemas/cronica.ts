/**
 * Cuenta lo que ha pasado de verdad en los demás sistemas: elecciones, leyes, competiciones, bolsa, tu empresa, la gente que conoces.
 * Va después de todos ellos y solo lee sus datos. Las leyes sí nacen aquí, según quién gobierne.
 */
import { mayuscula } from './textos';
import { LEYES, leyPorId, type FichaLey, type Ambito, type CategoriaNoticia, type Nivel } from '../datos/noticias';
import { gobiernoDe } from '../datos/lugares/laboral';
import { oficioPorId, SECTORES, type Sector } from '../datos/oficios';
import { ciudadPorId, paisPorId } from '../datos/paises';
import { edadDe, nombreCompleto, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { clubPorId, paisDeClub, hayClub, tuClub } from './deportes';
import { ciudadDe, leyesDe, paisDe } from './lugar';
import { nombreActivo } from './mercado';
import type { Noticia } from './noticias';
import { nombrePuesto } from './ocupaciones';
import { legislaturaDe, partidoPorId, seVota } from './partidos';
import { tuCargo } from './politica';
import { sueldoMinimo } from './trabajo';
import { FAMOSO, popularidadDe } from './popularidad';
import { bloqueado } from './romance';
import { esAutoridad } from './vinculos';

const datos = (mundo: Mundo) => mundo.datos.noticias;
type Extra = Partial<Pick<Noticia, 'tuya' | 'donde'>>;
const contar = (ctx: Contexto, ambito: Ambito, categoria: CategoriaNoticia, nivel: Nivel, titulo: string, texto: string, extra: Extra = {}) =>
  ctx.emitir('noticia.publicar', { ambito, categoria, nivel, titulo, texto, ...(ambito === 'nacional' ? { donde: paisDe(ctx.mundo).nombre } : ambito === 'local' ? { donde: ciudadDe(ctx.mundo).nombre } : {}), ...extra });
/** ¿Hace al menos tantos años que no se cuenta? Si es así, queda apuntado. */
function toca(mundo: Mundo, clave: string, anios: number): boolean {
  const { vistas } = datos(mundo);
  if (mundo.anio - (vistas[clave] ?? -Infinity) < anios) return false;
  vistas[clave] = mundo.anio;
  return true;
}
/** «LaLiga» ya lleva el suyo. */
const laLiga = (nombre: string) => (/^(La|El)/.test(nombre) ? nombre : /^Bras/.test(nombre) ? `el ${nombre}` : `la ${nombre}`);
const articulo = (partido: string) => (/^(Partido|Círculo)/.test(partido) ? 'el' : 'la');
const porCiento = (n: number, d = 1) => `${(Math.abs(n) * 100).toLocaleString('es-ES', { maximumFractionDigits: d })} %`;

// ───────── Política ─────────

const presides = (mundo: Mundo) => tuCargo(mundo)?.puesto === 4;
/** Lo que una ley cambia para ti, si te toca de cerca. */
function teToca(mundo: Mundo, { efecto: e }: FichaLey): boolean {
  const edad = edadDe(mundo, protagonista(mundo)), { trabajo, dinero, estudios } = mundo.datos;
  return (!!e.jubilacion && !trabajo.jubilacion && edad >= 45) || (!!e.alquiler && (dinero.vivienda === 'alquiler' || dinero.vivienda === 'compartido' || mundo.datos.viviendas.tuyas.some((v) => v.uso === 'alquilada')))
    || (!!e.matricula && (estudios.curso?.etapa === 'titulo' || (edad >= 15 && edad <= 18))) || (!!e.hijos && Object.values(mundo.personas).some((p) => p.progenitores.includes(mundo.protagonistaId) && !p.fallecimiento && edadDe(mundo, p) < 18))
    || (!!e.abrir && mundo.datos.empresas.tuyas.length > 0) || (!!e.energia && !!trabajo.empleo) || ((e.minimo ?? 0) > 0 && !!trabajo.empleo && trabajo.empleo.sueldo < sueldoMinimo(mundo) * (1 + e.minimo!));
}
function leyNueva(ctx: Contexto) {
  const { mundo, azar } = ctx, d = datos(mundo), { id: paisId } = paisDe(mundo), vota = seVota(mundo), g = partidoPorId(mundo, mundo.datos.partidos.gobierno), estrena = mundo.anio - (d.vistas[`gobierno:${paisId}`] ?? -Infinity) <= 1;
  if (!g || !azar.ocurre(estrena ? 0.45 : 0.15)) return;
  const vigentes = d.leyes[paisId] ?? [];
  const posibles = LEYES.filter((l) => !vigentes.some((v) => v.id === l.id) && mundo.anio - (d.vistas[`asunto:${paisId}:${l.asunto}`] ?? -Infinity) >= 6 && (!l.efecto.boda || (vota && !leyesDe(mundo).bodaIgualitaria)))
    .map((l) => ({ l, peso: l.de.includes(g.ideologia) ? 6 : 0.4 }));
  if (!posibles.length) return;
  const { l } = azar.elegirPorPeso(posibles);
  d.vistas[`asunto:${paisId}:${l.asunto}`] = mundo.anio;
  d.leyes[paisId] = [...vigentes.filter((v) => leyPorId(v.id).asunto !== l.asunto), { id: l.id, desde: mundo.anio }];
  ctx.emitir('ley.aprobada', { id: l.id });
  contar(ctx, 'nacional', 'politica', 2, l.titulo, `${l.texto}${vota ? ` La ha sacado adelante ${articulo(g.nombre)} ${g.nombre}.` : ''}`, teToca(mundo, l) ? { tuya: true } : {});
}
function gobierno(ctx: Contexto) {
  const { mundo, azar } = ctx, p = mundo.datos.partidos, g = partidoPorId(mundo, p.gobierno), { id: paisId } = paisDe(mundo);
  if (!g || !seVota(mundo) || datos(mundo).historial.some((x) => x.anio === mundo.anio && x.categoria === 'politica' && x.nivel > 1)) return;
  if (!presides(mundo) && mundo.anio - g.lider.desde >= 2 && azar.ocurre(0.035) && toca(mundo, `dimite:${paisId}`, 9)) return ctx.emitir('partido.relevo', { id: g.id });
  if (p.proximas.general - mundo.anio >= 2 && g.popularidad < 26 && azar.ocurre(0.07) && toca(mundo, `adelanto:${paisId}`, 14)) {
    ctx.emitir('elecciones.adelantar', {});
    contar(ctx, 'nacional', 'politica', 2, 'El gobierno pierde una votación clave y adelanta las elecciones', 'Se votará el año que viene. Las papeletas del año pasado sirven, dice alguien, si se tacha con cuidado.');
  }
}
/** Normas nuevas para una profesión. Si es la tuya, te toca decidir qué haces. */
function normas(ctx: Contexto) {
  const { mundo, azar } = ctx, e = mundo.datos.trabajo.empleo, suyo = e && e.jornada !== 'verano' && !oficioPorId(e.oficio).aparte ? oficioPorId(e.oficio).sector : null;
  if (!azar.ocurre(0.1)) return;
  const sectores = (Object.keys(SECTORES) as Sector[]).filter((s) => SECTORES[s].empresas.length), sector = suyo && azar.ocurre(0.45) ? suyo : azar.elegir(sectores);
  if (!toca(mundo, 'normas', 5)) return;
  const tuya = sector === suyo;
  contar(ctx, 'nacional', 'politica', 1, `Nuevas normas para un sector: ${SECTORES[sector].nombre.toLowerCase()}`, tuya ? 'Es el tuyo. En tu trabajo no se habla de otra cosa.' : 'Entran en vigor este año y traen formación obligatoria, con café.', tuya ? { tuya } : {});
  if (tuya) ctx.emitir('suceso.encargar', { suceso: 'noticia-normas' });
}

// ───────── Economía ─────────

/** Cifras de verdad: se cuenta la que más ha cambiado desde la última vez. */
function cifras(ctx: Contexto) {
  const { mundo, azar } = ctx, { mercado: m, ocupaciones: { paroPais } } = mundo.datos, { marcas } = datos(mundo), pais = paisDe(mundo).id;
  const mide = [
    { k: `interes:${pais}`, v: m.interes, salto: (a: number, b: number) => Math.abs(b - a) / 0.009, titulo: (sube: boolean) => `El banco central ${sube ? 'sube' : 'baja'} los tipos de interés`, texto: (a: number, b: number) => `Las hipotecas nuevas pasan del ${porCiento(a)} al ${porCiento(b)}.` },
    { k: `vivienda:${pais}`, v: m.vivienda, salto: (a: number, b: number) => Math.abs(b / a - 1) / 0.13, titulo: (sube: boolean) => `La vivienda ${sube ? 'se encarece' : 'se abarata'}`, texto: (a: number, b: number) => `Comprar una casa cuesta un ${porCiento(b / a - 1, 0)} ${b > a ? 'más' : 'menos'} que hace unos años.` },
    { k: `paro:${pais}`, v: paroPais / 100, salto: (a: number, b: number) => Math.abs(b / a - 1) / 0.38, titulo: (sube: boolean) => `El paro ${sube ? 'sube' : 'baja'} hasta el ${porCiento(paroPais / 100)}`, texto: (a: number, b: number) => (b > a ? 'Hay más gente buscando trabajo que sitios donde preguntar.' : 'Hay oficios en los que ya no encuentran a nadie.') },
  ];
  for (const x of mide) marcas[x.k] ??= x.v;
  if (datos(mundo).historial.some((n) => n.anio === mundo.anio && n.categoria === 'economia' && n.ambito === 'nacional')) return;
  const mayor = mide.map((x) => ({ x, n: x.salto(marcas[x.k]!, x.v) })).sort((a, b) => b.n - a.n)[0]!;
  if (mayor.n < 1 || !azar.ocurre(0.7)) return;
  const { x } = mayor, antes = marcas[x.k]!;
  marcas[x.k] = x.v;
  contar(ctx, 'nacional', 'economia', mayor.n > 1.8 ? 2 : 1, x.titulo(x.v > antes), x.texto(antes, x.v));
}
function bolsa(ctx: Contexto) {
  const { mundo, azar } = ctx, { bolsa: empresas, cambio } = mundo.datos.mercado, { cartera } = mundo.datos.inversiones, movidas = Object.keys(empresas).filter((id) => empresas[id]!.noticia && Math.abs(cambio[id] ?? 0) >= 0.2 && cambio[id] !== -1).sort((a, b) => Math.abs(cambio[b]!) - Math.abs(cambio[a]!));
  const suya = movidas.find((id) => cartera[id]), id = suya && toca(mundo, `accion:${suya}`, 3) ? suya : azar.ocurre(0.15) ? movidas.find((x) => !cartera[x]) : undefined;
  if (!id) return;
  const que = empresas[id]!.noticia!.replace(/\.$/, ''), tuya = !!cartera[id];
  contar(ctx, paisDe(mundo).id === 'es' ? 'nacional' : 'mundial', 'economia', tuya ? 2 : 1, `${nombreActivo(mundo, id)} ${que.charAt(0).toLowerCase()}${que.slice(1)}`, `Sus acciones han ${cambio[id]! > 0 ? 'subido' : 'bajado'} un ${porCiento(cambio[id]!, 0)} en un año.${tuya ? ' Tienes algunas.' : ''}`, tuya ? { tuya } : {});
}

// ───────── Lo tuyo ─────────

function tuVida(ctx: Contexto) {
  const { mundo, azar } = ctx, yo = protagonista(mundo), { empleo: e } = mundo.datos.trabajo, cargo = tuCargo(mundo), tuya = { tuya: true } as const;
  if (cargo && cargo.puesto > 0 && cargo.desde === mundo.anio && toca(mundo, `cargo:${cargo.puesto}`, 3))
    contar(ctx, cargo.puesto === 1 ? 'local' : 'nacional', 'politica', cargo.puesto >= 4 ? 3 : 2, `${nombreCompleto(yo)} estrena cargo: ${nombrePuesto('politico', cargo.puesto, yo).toLowerCase()}`, 'La foto del primer día la tiene enmarcada media familia.', tuya);
  if (e && e.jornada !== 'verano' && !oficioPorId(e.oficio).aparte && !oficioPorId(e.oficio).oposicion) {
    if (e.solidez < 26 && toca(mundo, `mal:${e.empresa}`, 5)) contar(ctx, 'local', 'economia', 2, `${e.empresa} anuncia pérdidas`, 'Es donde trabajas. En los pasillos se habla bajito y se imprimen currículos.', tuya);
    else if (e.solidez > 88 && toca(mundo, `bien:${e.empresa}`, 8)) contar(ctx, 'local', 'economia', 1, `${e.empresa} contratará a más gente este año`, 'Es donde trabajas. Ya faltan sillas.', tuya);
  }
  for (const n of mundo.datos.empresas.tuyas) {
    const [antes, ahora] = n.historial.slice(-2), donde = ciudadPorId(n.ciudadId).nombre;
    if (!antes || !ahora) continue;
    if (antes.beneficio < 0 && ahora.beneficio < 0 && toca(mundo, `negocio-mal:${n.id}`, 6)) contar(ctx, 'local', 'economia', 2, `Preocupación por el futuro de ${n.nombre}`, 'Lleva dos años perdiendo dinero, y es tu empresa.', { ...tuya, donde });
    else if (ahora.beneficio > 0 && n.fama >= 68 && toca(mundo, `negocio-bien:${n.id}`, 9)) {
      contar(ctx, 'local', 'economia', 2, `${n.nombre}, el negocio del que habla todo ${donde}`, 'Es el tuyo. Alguien de tu familia ya ha recortado la página.', { ...tuya, donde });
      if (n.ciudadId === yo.ciudadId && azar.ocurre(0.5)) ctx.emitir('suceso.encargar', { suceso: 'noticia-negocio' });
    }
  }
  if (popularidadDe(mundo) >= FAMOSO && azar.ocurre(0.3) && toca(mundo, 'fama:tu', 5)) contar(ctx, 'nacional', 'sociedad', 2, `${nombreCompleto(yo)}, en todas las portadas`, 'Han contado tu infancia con bastante imaginación.', tuya);
  const famosos = Object.entries(mundo.datos.vinculos.con).filter(([id, v]) => !persona(mundo, id).fallecimiento && v.cercania >= 20 && !esAutoridad(v) && !bloqueado(mundo, id) && popularidadDe(mundo, id) >= 45).map(([id]) => id);
  const id = famosos.length && azar.ocurre(0.4) ? azar.elegir(famosos) : null;
  if (id && toca(mundo, `fama:${id}`, 7)) contar(ctx, 'nacional', 'sociedad', 1, `${nombreCompleto(persona(mundo, id))} está en boca de todos`, 'Medio país habla de lo que hace. Tú tienes su teléfono.', tuya);
}

// ───────── Deportes ─────────

/** Una noticia deportiva posible. Todas salen de lo que se ha jugado de verdad. */
interface Titular { peso: number; ambito: Ambito; nivel: Nivel; titulo: string; texto: string; tuya?: true; donde?: string }
function deportivas(ctx: Contexto): Titular[] {
  const { mundo, azar } = ctx, d = mundo.datos.deportes, yo = protagonista(mundo), mio = tuClub(mundo), lista: Titular[] = [], nombre = (id: string) => clubPorId(mundo, id).nombre;
  for (const l of Object.values(d.ligas)) {
    if (l.anio !== mundo.anio || !l.campeon || !hayClub(mundo, l.campeon) || l.nivel > 1 && l.campeon !== mio) continue;
    const c = clubPorId(mundo, l.campeon), tuyo = c.id === mio, aqui = c.ciudadId === yo.ciudadId;
    if (l.paisId !== yo.paisId && !tuyo && !['nba', 'premier', 'laliga'].includes(l.id)) continue;
    let seguidas = 0;
    for (const x of [...l.campeones].reverse()) { if (x.id !== c.id) break; seguidas++; }
    const [primero, segundo] = l.tabla, margen = primero && segundo && primero.id === c.id ? primero.pts - segundo.pts : 0, casa = l.paisId === yo.paisId;
    lista.push({
      peso: casa ? 4 : 1.2, ambito: aqui ? 'local' : casa ? 'nacional' : 'internacional', nivel: tuyo || aqui || seguidas >= 3 ? 2 : 1, donde: aqui ? ciudadDe(mundo).nombre : paisPorId(l.paisId).nombre, ...(tuyo && { tuya: true as const }),
      titulo: seguidas >= 3 ? `${c.nombre} gana ${laLiga(l.nombre)} por ${seguidas}.ª vez seguida` : `${c.nombre}, campeón de ${laLiga(l.nombre)}`,
      texto: tuyo ? 'Es tu equipo. La copa ha dormido en casa de alguien, y no se dice de quién.' : margen > 0 && segundo ? `Ha terminado con ${margen} ${margen === 1 ? 'punto' : 'puntos'} más que ${nombre(segundo.id)}.` : aqui ? 'Las calles se han llenado de bufandas.' : 'La afición ha celebrado hasta que han abierto las panaderías.',
    });
  }
  const champions = d.copas.champions;
  if (champions?.anio === mundo.anio && champions.campeon && hayClub(mundo, champions.campeon)) {
    const otro = champions.final?.find((x) => x !== champions.campeon), c = clubPorId(mundo, champions.campeon);
    lista.push({ peso: 3, ambito: paisDeClub(c) === yo.paisId ? 'nacional' : 'internacional', nivel: 2, titulo: `${c.nombre} gana ${/^(la|el) /i.test(champions.nombre) ? champions.nombre : `la ${champions.nombre}`}`, texto: otro && hayClub(mundo, otro) ? `Ha ganado la final contra ${nombre(otro)}.` : 'Ha ganado una final que se recordará.', donde: paisPorId(c.paisId || yo.paisId).nombre, ...(c.id === mio && { tuya: true as const }) });
  }
  for (const p of d.premios) if (p.anio === mundo.anio && (p.tu || ['Balón de Oro', 'Mejor jugador de la NBA', 'Mejor jugadora de la NBA', 'Número uno del mundo'].includes(p.nombre)))
    lista.push({ peso: 1.4, ambito: 'mundial', nivel: p.tu ? 3 : 1, titulo: `${p.nombre}: ${p.quien}`, texto: p.tu ? 'Eres tú. El discurso ha durado lo justo para no olvidarte de nadie importante.' : p.club && hayClub(mundo, p.club) ? `Juega en ${nombre(p.club)}, donde ya preparan un hueco en la vitrina.` : azar.elegir(['Lleva todo el año sin dar opciones a los demás.', 'El discurso duró un minuto. Los aplausos, cuatro.', 'Se lo ha dedicado a quien le llevaba a entrenar cuando llovía.', 'En su barrio ya hay un mural, y se parece bastante.']), ...(p.tu && { tuya: true as const }) });
  const tenis = d.circuitos.tenis;
  for (const t of tenis?.torneos.filter((x) => x.superficie && /Abierto|Garros|Wimbledon/.test(x.nombre)) ?? []) {
    const r = tenis!.lista.find((x) => (t.campeon === 'tu' ? x.id === 'tu' : x.n === t.campeon));
    if (!r) continue;
    const tu = t.campeon === 'tu', casa = r.pais === yo.paisId;
    lista.push({ peso: casa ? 4 : 0.5, ambito: casa || tu ? 'nacional' : 'mundial', nivel: tu ? 3 : casa ? 2 : 1, titulo: `${tu ? nombreCompleto(yo) : r.n} gana ${t.nombre.startsWith('Abierto') ? `el ${t.nombre}` : t.nombre}`, texto: tu ? 'Eres tú. Has caído de rodillas y todavía te duelen.' : casa ? 'En su pueblo han puesto una pantalla en la plaza y se ha quedado pequeña.' : 'La final se ha ido más allá de la cena.', ...(casa || tu ? { donde: paisDe(mundo).nombre } : {}), ...(tu && { tuya: true as const }) });
  }
  for (const f of d.fichajes ?? []) if (hayClub(mundo, f.de) && hayClub(mundo, f.a)) {
    const casa = clubPorId(mundo, f.a).paisId === yo.paisId;
    lista.push({ peso: casa ? 2.2 : 1, ambito: casa ? 'nacional' : 'internacional', nivel: 1, titulo: `${nombre(f.a)} ficha a ${f.n}`, texto: `Llega de ${nombre(f.de)}. ${azar.elegir(['Se han vendido camisetas antes de saber el número.', 'En su antiguo club todavía no han quitado el póster.', 'Ha saludado en el idioma local y casi se le ha entendido.', 'Nadie quiere decir cuánto ha costado, así que lo sabe todo el mundo.'])}`, donde: paisPorId(clubPorId(mundo, f.a).paisId || yo.paisId).nombre });
  }
  for (const l of Object.values(d.ligas)) {
    const mejor = l.anio === mundo.anio && l.nivel === 1 && l.deporte === 'futbol' ? l.lideres[0]?.[0] : null, clave = `goles:${l.id}:${d.sexo}`;
    if (!mejor) continue;
    const { marcas, vistas } = datos(mundo), antes = marcas[clave], anios = mundo.anio - (vistas[clave] ??= mundo.anio);
    if (antes !== undefined && mejor.valor <= antes) continue;
    marcas[clave] = mejor.valor;
    if (antes === undefined || anios < 5 || (l.paisId !== yo.paisId && !mejor.tu)) continue;
    lista.push({ peso: 5, ambito: 'nacional', nivel: 2, titulo: `Récord de goles en ${laLiga(l.nombre)}: ${mejor.valor}`, texto: `Los ha marcado ${mejor.n}. El récord anterior era de ${antes}.`, ...(mejor.tu && { tuya: true as const }) });
  }
  return lista;
}

export const cronica: Sistema = {
  id: 'cronica',

  anual(ctx) {
    const { mundo } = ctx;
    if (protagonista(mundo).fallecimiento) return;
    leyNueva(ctx);
    gobierno(ctx);
    normas(ctx);
    cifras(ctx);
    bolsa(ctx);
    tuVida(ctx);
  },

  escucha: {
    'elecciones.celebradas'(ctx, { tipo, antes }) {
      const { mundo, azar } = ctx, p = mundo.datos.partidos, g = partidoPorId(mundo, p.gobierno), { nombre: ciudad } = ciudadDe(mundo), tuyo = mundo.datos.politica.partidoId;
      if (protagonista(mundo).fallecimiento || !g) return;
      if (!seVota(mundo)) { if (tipo === 'general' && azar.ocurre(0.5)) contar(ctx, 'nacional', 'politica', 1, 'Cambios en el gobierno', 'Hay nombres nuevos en la foto oficial y los mismos sillones.'); return; }
      if (tipo === 'local') {
        const gana = tuCargo(mundo)?.puesto === 1 ? partidoPorId(mundo, tuyo)! : azar.elegirPorPeso(p.lista.map((x) => ({ x, peso: x.popularidad ** 1.5 }))).x;
        if (azar.ocurre(0.65)) contar(ctx, 'local', 'politica', 1, `${mayuscula(articulo(gana.nombre))} ${gana.nombre} gana las elecciones en ${ciudad}`, azar.elegir(['Promete arreglar las aceras. Las aceras ya lo habían oído.', 'El recuento terminó a tiempo para la cena.', 'Lo primero será decidir qué hacer con la fuente de la plaza.', 'La participación ha subido: hacía sol y los colegios pillan de paso.']), gana.id === tuyo ? { tuya: true } : {});
        return;
      }
      const cambia = antes !== undefined && antes !== g.id, nombre = `${articulo(g.nombre)} ${g.nombre}`;
      if (cambia) datos(mundo).vistas[`gobierno:${p.paisId}`] = mundo.anio;
      contar(ctx, 'nacional', 'politica', cambia ? 3 : 2, cambia ? `Cambio de gobierno: gana las elecciones ${nombre}` : `${mayuscula(nombre)} vuelve a ganar las elecciones`,
        `Se queda con ${g.escanos} de los ${p.escanos} escaños${gobiernoDe(p.paisId) === 'parlamentaria' ? '' : ' del parlamento'}. ${presides(mundo) ? 'Gobernarás tú' : `Gobernará ${g.lider.nombre}`} hasta dentro de ${legislaturaDe(p.paisId)} años.`, g.id === tuyo ? { tuya: true } : {});
    },
    'partido.relevado'(ctx, { id, antes, ahora }) {
      const p = partidoPorId(ctx.mundo, id);
      if (p) contar(ctx, 'nacional', 'politica', 2, `Dimite ${antes}, al frente del gobierno`, `Dice que quiere pasar más tiempo con su familia, que ha pedido más detalles. ${mayuscula(articulo(p.nombre))} ${p.nombre} elige a ${ahora}.`);
    },
    'deportes.cerrado'(ctx) {
      const { mundo, azar } = ctx, lista = deportivas(ctx);
      if (protagonista(mundo).fallecimiento) return;
      const suyas = lista.filter((x) => x.tuya).sort((a, b) => b.nivel - a.nivel).slice(0, 2);
      let otras = lista.filter((x) => !x.tuya);
      for (const p of [0.85, 0.3]) {
        if (!otras.length || !azar.ocurre(p)) break;
        const una = azar.elegirPorPeso(otras);
        suyas.push(una);
        otras = otras.filter((x) => x !== una && x.ambito !== una.ambito);
      }
      for (const { peso: _, ambito, nivel, titulo, texto, ...extra } of suyas) contar(ctx, ambito, 'deportes', nivel, titulo, texto, extra);
    },
  },
};
