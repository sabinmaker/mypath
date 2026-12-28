/** Astronauta y servicios de inteligencia: pruebas de acceso, entrenamiento y misiones con decisiones. */
import { MANIAS } from '../datos/mando';
import { DE_CONTACTO, ENTRENOS, ESPECIALES, MISIONES_ESPECIALES, misionEspecial, PREPARA, PRUEBAS_ACCESO, TAPADERAS, TRAS, type Entreno, type Especial, type Mision } from '../datos/misiones';
import { recluta, type Soldado } from './guerra';
import { RANGO, tituloPorId } from '../datos/titulos';
import { edadDe, nombreCompleto, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { azarDe } from './aparte';
import { motivoAntecedentes, motivoAusente } from './ausencia';
import { caracterDe } from './caracter';
import { experienciaEn } from './condiciones';
import { motivoReinar } from './corona';
import { hacer, motivoNoHacer, type Requisitos } from './energia';
import { tusTitulos } from './estudios';
import { elOtro } from './familias';
import { redondo, renta } from './lugar';
import { teAfecta } from './normas';
import { parejaActual } from './parentesco';
import { oficioPorId } from '../datos/oficios';
import { limitar, saludDe } from './salud';
import { conSuerte } from './suerte';
import { enMoneda } from './textos';

/** Alguien de tu tripulación, o un contacto. */
export interface Allegado extends Pick<Soldado, 'nombre' | 'sexo' | 'edad' | 'aspecto'> { nota: string; trato: number; desde: number }
export type AccionMision = 'entrenar' | 'cena' | 'charla' | 'escuelas' | 'contacto' | 'cuidar' | 'rutina';
export interface CarreraEspecial { entreno?: Partial<Record<Entreno, number>>; /** Tu tripulación o tus contactos. */ equipo?: Allegado[]; tapadera?: { id: string; nombre: string; desde: number }; /** De 0 a 100: lo cerca que están de descubrirte. */ sospecha?: number; de: Especial; desde: number; /** Hechas: cuál, cuándo y cómo salió (0 mal, 1 regular, 2 bien). */ hechas: { id: string; anio: number; salio: 0 | 1 | 2 }[]; actual: { id: string; paso: number; puntos: number } | null; /** Tu pareja sabe a qué te dedicas. */ sabe?: string }
declare module '../motor/tipos' {
  interface DatosSistemas { misiones?: { carrera: CarreraEspecial | null; intento: number | null; prueba?: { de: Especial; paso: number; puntos: number } | null; antes: { de: Especial; desde: number; hasta: number; misiones: number }[] } }
  interface Eventos { 'mision.presentarse': { de: Especial }; 'mision.empezar': { id: string }; 'mision.dejar': Record<string, never>; 'mision.accion': { que: AccionMision; quien?: number; entreno?: Entreno }; 'mision.identidad': { oficio: string; nombre: string } }
}
const datos = (mundo: Mundo) => (mundo.datos.misiones ??= { carrera: null, intento: null, antes: [] });
export const tuCarrera = (mundo: Mundo): CarreraEspecial | null => { const c = mundo.datos.misiones?.carrera; return c && mundo.datos.trabajo.empleo?.oficio === c.de ? c : null; };

const CIENCIAS = new Set(['salud', 'ingenieria', 'informatica', 'ciencias']);
export function motivoNoPresentarse(mundo: Mundo, de: Especial): string | null {
  const yo = protagonista(mundo), edad = edadDe(mundo, yo), f = ESPECIALES[de], { nivel, titulos } = tusTitulos(mundo);
  if (yo.fallecimiento) return 'Esta vida ha terminado';
  if (tuCarrera(mundo)) return 'Ya tienes un trabajo así';
  const fuera = motivoAusente(mundo) ?? motivoReinar(mundo) ?? motivoAntecedentes(mundo, 1);
  if (fuera) return fuera;
  if (teAfecta(mundo, 'empleo')) return 'Aquí las mujeres no pueden presentarse';
  if (edad < f.edad[0]) return `Desde los ${f.edad[0]} años`;
  if (edad > f.edad[1]) return `Hasta los ${f.edad[1]} años`;
  if (de === 'astronauta' && experienciaEn(mundo, oficioPorId('piloto')) < 3 && !titulos.some((id) => id !== 'primaria' && id !== 'eso' && id !== 'bach' && RANGO[tituloPorId(id).nivel] >= 4 && CIENCIAS.has(tituloPorId(id).campo))) return 'Piden una carrera de ciencias, ingeniería o salud, o tres años como piloto';
  if (RANGO[nivel] < RANGO.bach) return 'Piden el título de secundaria superior';
  if (saludDe(mundo, yo.id) < f.salud) return 'No pasarías el reconocimiento médico';
  const { atributos } = caracterDe(mundo, yo.id), corto = f.atributos.find(([a, n]) => atributos[a as 'fisico'] < n);
  if (corto) return { fisico: 'Te falta forma física', inteligencia: 'Las pruebas de lógica se te resisten', carisma: 'Te falta don de gentes' }[corto[0]] ?? 'Aún no das el perfil';
  if (mundo.datos.sucesos.pendiente) return 'Antes tienes que tomar la decisión pendiente';
  return mundo.datos.misiones?.intento === mundo.anio ? 'Este año ya te has presentado' : null;
}
export function probabilidadEspecial(mundo: Mundo, de: Especial): number {
  const { atributos } = caracterDe(mundo, mundo.protagonistaId), f = ESPECIALES[de];
  return limitar((de === 'astronauta' ? 0.16 : 0.3) + f.atributos.reduce((n, [a, min]) => n + (atributos[a as 'fisico'] - min) / 90, 0) + (atributos.disciplina - 50) / 200, 0.05, 0.85);
}

const PRACTICAS = { astronauta: 2, espia: 1 } as const;
export const misionesDe = (de: Especial) => MISIONES_ESPECIALES.filter((m) => m.de === de);
export const cumplida = (c: CarreraEspecial, id: string) => c.hechas.some((x) => x.id === id && x.salio > 0);
const media = (l: Allegado[]) => (l.length ? l.reduce((n, x) => n + x.trato, 0) / l.length : 0);
/** Lo que llevas ganado antes de empezar: entrenamiento y tripulación, o contactos y discreción. */
export function ventaja(c: CarreraEspecial, id: string): { suma: number; porque: string[] } {
  const porque: string[] = []; let suma = 0;
  const cuenta = (n: number, t: string) => { suma += n; porque.push(t); };
  if (c.de === 'astronauta') {
    const e = PREPARA[id], n = e ? c.entreno?.[e] ?? 0 : 40, m = media(c.equipo ?? []);
    if (e && n >= 55) cuenta(0.7, `Has entrenado bien: ${ENTRENOS[e].nombre.toLowerCase()}`); else if (e && n < 20) cuenta(-0.7, `Te falta entrenar: ${ENTRENOS[e].nombre.toLowerCase()}`);
    if (m >= 62) cuenta(0.5, 'Te llevas muy bien con tu tripulación'); else if (m < 35) cuenta(-0.5, 'La tripulación apenas se habla');
  } else {
    const l = c.equipo ?? [];
    if (l.some((x) => x.trato >= 60)) cuenta(0.7, 'Tienes un contacto que se fía de ti'); else if (!l.length) cuenta(-0.4, 'No tienes a nadie que te ayude');
    if ((c.sospecha ?? 0) >= 60) cuenta(-0.7, 'Hay quien ya te mira demasiado');
  }
  return { suma, porque };
}
export const tapaderaDe = (c: CarreraEspecial) => TAPADERAS[c.tapadera?.id ?? 'lamparas'] ?? TAPADERAS.lamparas!;
export const TOPE_CONTACTOS = 4;
const REQUISITOS: Record<AccionMision, Requisitos & { de: Especial; con?: true }> = {
  entrenar: { de: 'astronauta', clave: 'mision:entrenar', energia: 9, porAnio: 2 }, cena: { de: 'astronauta', clave: 'mision:cena', energia: 4, porAnio: 1 }, charla: { de: 'astronauta', clave: 'mision:charla', energia: 3, porAnio: 2, con: true }, escuelas: { de: 'astronauta', clave: 'mision:escuelas', energia: 6, porAnio: 1 },
  contacto: { de: 'espia', clave: 'mision:contacto', energia: 8, porAnio: 2 }, cuidar: { de: 'espia', clave: 'mision:cuidar', energia: 3, porAnio: 3, con: true }, rutina: { de: 'espia', clave: 'mision:rutina', energia: 5, porAnio: 1 },
};
export const requisitoMision = (q: AccionMision): Requisitos => REQUISITOS[q];
export function motivoNoAccionMision(mundo: Mundo, q: AccionMision): string | null {
  const c = tuCarrera(mundo);
  if (!c || c.de !== REQUISITOS[q].de) return 'No es tu trabajo';
  if (mundo.datos.sucesos.pendiente) return 'Antes tienes que tomar la decisión pendiente';
  if (q === 'escuelas' && !c.hechas.some((x) => x.salio)) return 'Cuando hayas estado allí arriba';
  if (q === 'contacto' && (c.equipo?.length ?? 0) >= TOPE_CONTACTOS) return 'Más contactos llamarían la atención';
  if (q === 'cena' && !c.equipo?.length) return 'Aún no tienes tripulación';
  return motivoAusente(mundo) ?? motivoNoHacer(mundo, REQUISITOS[q]);
}
export const CADA_IDENTIDAD = 5;
export const motivoNoIdentidad = (mundo: Mundo): string | null => { const c = tuCarrera(mundo); return c?.de !== 'espia' ? 'No es tu trabajo' : mundo.datos.sucesos.pendiente ? 'Antes tienes que tomar la decisión pendiente' : c.tapadera && mundo.anio - c.tapadera.desde < CADA_IDENTIDAD ? `Podrás cambiarla en ${c.tapadera.desde + CADA_IDENTIDAD}` : null; };
const allegado = (mundo: Mundo, clave: string, usados: string[], trato: number, notas: readonly string[], yaNotas: string[]): Allegado => { const { nombre, sexo, edad, aspecto } = recluta(mundo, clave, usados); return { nombre, sexo, edad: edad + 8, aspecto, nota: azarDe(mundo, `nota:${clave}`).elegir(notas.filter((x) => !yaNotas.includes(x))), trato, desde: mundo.anio }; };
const usados = (mundo: Mundo, c: CarreraEspecial) => [protagonista(mundo).nombre, ...(c.equipo ?? []).map((x) => x.nombre)];
function formarTripulacion(mundo: Mundo, c: CarreraEspecial) { c.equipo ??= []; while (c.equipo.length < 3) c.equipo.push(allegado(mundo, `trip:${c.equipo.length}`, usados(mundo, c), 40 + c.equipo.length * 5, MANIAS, c.equipo.map((x) => x.nota))); }
const requisito = (de: Especial): Requisitos => ({ clave: 'mision', energia: ESPECIALES[de].energia, porAnio: 1 });
export const energiaMision = (de: Especial) => requisito(de);
export const plusMision = (mundo: Mundo, m: Mision) => redondo(renta(mundo, ESPECIALES[m.de].plus * (0.6 + m.dureza * 0.4)));
export function motivoNoMision(mundo: Mundo, id: string): string | null {
  const c = tuCarrera(mundo), m = misionEspecial(id), yo = protagonista(mundo);
  if (!c || !m || m.de !== c.de) return 'No es tu trabajo';
  if (mundo.datos.sucesos.pendiente) return 'Antes tienes que tomar la decisión pendiente';
  const fuera = motivoAusente(mundo);
  if (fuera) return fuera;
  const falta = PRACTICAS[c.de] - (mundo.anio - c.desde);
  if (falta > 0) return falta === 1 ? 'Te queda un año de preparación' : `Te quedan ${falta} años de preparación`;
  const tras = TRAS[id];
  if (tras && !cumplida(c, tras)) return `Antes tienes que cumplir «${misionEspecial(tras)!.nombre}»`;
  const buenas = c.hechas.filter((x) => x.salio).length;
  if (buenas < m.dureza - 1) return m.dureza === 2 ? 'Antes te piden una misión más sencilla' : 'Antes te piden dos misiones cumplidas';
  if (edadDe(mundo, yo) > 62) return 'A tu edad ya no te mandan fuera';
  if (saludDe(mundo, yo.id) < ESPECIALES[c.de].salud - 12) return 'Ahora mismo no pasarías el reconocimiento';
  if (cumplida(c, id) && misionesDe(c.de).some((x) => !cumplida(c, x.id) && (!TRAS[x.id] || cumplida(c, TRAS[x.id]!)))) return 'Ya la has cumplido';
  const ultima = c.hechas.at(-1)?.anio ?? -99;
  if (mundo.anio - ultima < ESPECIALES[c.de].cada) return mundo.anio === ultima ? 'Acabas de volver de una' : 'La próxima, el año que viene';
  return motivoNoHacer(mundo, requisito(c.de));
}

function preguntarAcceso(ctx: Contexto, de: Especial, paso: number, antes = '') {
  const p = PRUEBAS_ACCESO[de][paso]!, orden = barajar(azarDe(ctx.mundo, `acceso:${paso}`));
  ctx.emitir('decision.plantear', { origen: 'misiones', sucesoId: `acceso:${de}:${paso}`, ya: true, texto: [antes, p.historia, ...p.pistas.map((x) => `${x}.`)].filter(Boolean).join(' '), opciones: orden.map((i) => ({ id: String(i), texto: p.opciones[i]!.texto })) });
}
const barajar = (azar: ReturnType<typeof azarDe>) => { const orden = [0, 1, 2]; for (let i = 2; i > 0; i--) { const j = azar.entero(0, i); [orden[i], orden[j]] = [orden[j]!, orden[i]!]; } return orden; };
/** Acaban las pruebas y deciden. */
function decidirAcceso(ctx: Contexto, de: Especial, puntos: number, antes: string) {
  const { mundo, azar } = ctx, f = ESPECIALES[de], yo = mundo.protagonistaId;
  if (!azar.ocurre(conSuerte(mundo, limitar(probabilidadEspecial(mundo, de) + (puntos - 3) * 0.08, 0.03, 0.92)))) {
    ctx.emitir('persona.efecto', { personaId: yo, felicidad: -5 });
    return ctx.emitir('diario.anotar', { texto: `${antes} ${de === 'astronauta' ? 'Había cuatro mil personas y ocho plazas. Has llegado a la última ronda de las pruebas de astronauta y te has quedado a las puertas.' : 'Dos semanas después ha llegado una carta sin remite: «Gracias por su interés».'}`, importante: true });
  }
  const c: CarreraEspecial = { de, desde: mundo.anio, hechas: [], actual: null, ...(de === 'astronauta' ? { entreno: {} } : { equipo: [], sospecha: 8 }) };
  if (de === 'astronauta') formarTripulacion(mundo, c);
  datos(mundo).carrera = c;
  ctx.emitir('trabajo.entra', { entrada: { oficio: de, puesto: 0, empresa: f.empresa, jornada: 'completa' }, fijo: true, rendimiento: 58 });
  ctx.emitir('persona.efecto', { personaId: yo, felicidad: 14 });
  ctx.emitir('diario.anotar', { texto: de === 'astronauta' ? 'Te han elegido para ser astronauta. Te esperan dos años de piscinas, simuladores y clases de ruso.' : 'Te han contratado en los servicios de inteligencia. Tienes que elegir quién eres para todos los demás.', importante: true });
}
function preguntar(ctx: Contexto, c: CarreraEspecial, antes = '') {
  const { id, paso } = c.actual!, p = misionEspecial(id)!.pasos[paso]!, orden = barajar(azarDe(ctx.mundo, `mision:${id}:${paso}`));
  ctx.emitir('decision.plantear', {
    origen: 'misiones', sucesoId: `${c.de}:${id}:${paso}`, ya: true, texto: [antes, p.historia, ...p.pistas.map((x) => `${x}.`)].filter(Boolean).join(' '),
    opciones: orden.map((i) => ({ id: String(i), texto: p.opciones[i]!.texto })),
  });
}
function terminar(ctx: Contexto, c: CarreraEspecial) {
  const { mundo } = ctx, { id } = c.actual!, puntos = c.actual!.puntos + ventaja(c, id).suma, m = misionEspecial(id)!, salio: 0 | 1 | 2 = puntos >= 5 ? 2 : puntos >= 3 ? 1 : 0, yo = protagonista(mundo), plus = plusMision(mundo, m);
  c.actual = null;
  c.hechas.push({ id, anio: mundo.anio, salio });
  if (c.de === 'espia') c.sospecha = Math.round(limitar((c.sospecha ?? 8) + [26, 13, 6][salio]! * (tapaderaDe(c).ayuda === 'viajar' ? 0.6 : 1)));
  for (const x of c.equipo ?? []) x.trato = Math.round(limitar(x.trato + [-8, 4, 10][salio]!));
  const cobra = salio ? plus : Math.round(plus / 2);
  ctx.emitir('dinero.mueve', { concepto: 'Plus de misión', importe: cobra });
  ctx.emitir('trabajo.rinde', { puntos: [-14, 5, 14][salio]! });
  ctx.emitir('carrera.prestigio', { puntos: [-3, 2, 5 + m.dureza][salio]! });
  ctx.emitir('estres.cambia', { puntos: 4 + m.dureza * 2 + (salio ? 0 : 5) });
  ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: [-8, 5, 10 + m.dureza * 2][salio]!, salud: c.de === 'astronauta' ? -m.dureza - 1 : 0 });
  const p = parejaActual(mundo, yo.id);
  if (p) ctx.emitir('vinculo.cambia', { personaId: elOtro(p, yo.id), cercania: -2 - m.dureza, suceso: true });
  ctx.emitir('diario.anotar', { texto: `${salio === 2 ? m.bien : salio === 1 ? m.regular : m.mal} Te han pagado ${enMoneda(mundo, cobra)} de plus.`, importante: true });
  if (c.de === 'astronauta' && salio) {
    ctx.emitir('popularidad.cambia', { personaId: yo.id, puntos: 3 + m.dureza * 4 });
    ctx.emitir('reputacion.cambia', { puntos: 3 + m.dureza });
    ctx.emitir('noticia.publicar', { ambito: m.dureza > 1 ? 'internacional' : 'nacional', categoria: 'sociedad', nivel: 2, titulo: `${nombreCompleto(yo)} vuelve del espacio`, texto: salio === 2 ? 'La misión ha salido como estaba previsto, que en el espacio es mucho decir.' : 'La misión no ha salido perfecta, pero la tripulación está en casa.', tuya: true });
  }
  // Se sube con misiones cumplidas, no con años.
  const buenas = c.hechas.filter((x) => x.salio).length, e = mundo.datos.trabajo.empleo!;
  if (e.puesto === 1 && buenas >= (c.de === 'astronauta' ? 2 : 4)) ctx.emitir('trabajo.sube', {});
  if (!salio && c.hechas.slice(-2).length === 2 && c.hechas.slice(-2).every((x) => !x.salio)) { ctx.emitir('trabajo.deja', { despido: 'Dos misiones seguidas han salido mal. Te han dado las gracias por todo y una caja de cartón.' }); archivar(mundo); }
}
function archivar(mundo: Mundo) {
  const d = datos(mundo), c = d.carrera;
  if (!c) return;
  d.antes.push({ de: c.de, desde: c.desde, hasta: mundo.anio, misiones: c.hechas.length });
  d.carrera = null;
}

export const misiones: Sistema = {
  id: 'misiones', propio: true,
  iniciar: ({ mundo }) => void delete mundo.datos.misiones,
  anual(ctx) {
    const { mundo } = ctx;
    if (mundo.datos.misiones?.carrera && !tuCarrera(mundo)) archivar(mundo);
    const c = tuCarrera(mundo), e = mundo.datos.trabajo.empleo;
    if (!c || !e) return;
    if (e.puesto === 0 && mundo.anio - c.desde >= PRACTICAS[c.de]) ctx.emitir('trabajo.sube', {});
    if (c.de === 'astronauta') { c.entreno ??= {}; formarTripulacion(mundo, c); for (const k of Object.keys(c.entreno) as Entreno[]) c.entreno[k] = Math.round(limitar(c.entreno[k]! - 6)); }
    else {
      c.sospecha = Math.round(limitar((c.sospecha ?? 8) - (tapaderaDe(c).ayuda === 'pasar' ? 12 : 6)));
      const seVan = (c.equipo ?? []).filter((x) => (x.trato -= 6) < 12);
      if (seVan.length) { c.equipo = c.equipo!.filter((x) => !seVan.includes(x)); ctx.emitir('diario.anotar', { texto: `${seVan[0]!.nombre} ya no contesta. En su puerta hay otro nombre.`, menor: true }); }
      if (c.sospecha > 58 && azarDe(mundo, 'mision:descubren').ocurre((c.sospecha - 45) / 70)) return ctx.emitir('decision.plantear', { origen: 'misiones', sucesoId: 'descubierto', espera: true, texto: `Dos personas han preguntado por ti en el portal. Sospechan que lo de que ${tapaderaDe(c).frase} es un cuento.`, opciones: [{ id: 'negar', texto: 'Seguir como si nada', detalle: 'Si no cuela, se acabó el trabajo' }, { id: 'irse', texto: 'Desaparecer unos meses', detalle: 'Se olvidan de ti, y en casa te echan de menos' }, { id: 'jefa', texto: 'Contárselo a tu jefa', detalle: 'Ella lo tapa, y no le hará gracia' }] });
    }
    // Un secreto en casa acaba saliendo.
    const yo = mundo.protagonistaId, p = c.de === 'espia' && c.hechas.length ? parejaActual(mundo, yo) : undefined, otra = p && elOtro(p, yo);
    if (otra && c.sabe !== otra && !persona(mundo, otra).fallecimiento && azarDe(mundo, 'mision:sospecha').ocurre(0.14 + (c.sospecha ?? 8) / 260)) {
      ctx.emitir('decision.plantear', {
        origen: 'misiones', sucesoId: 'sospecha', personaId: otra, espera: true, texto: `${persona(mundo, otra).nombre} ha encontrado un billete de tren a una ciudad en la que dijiste no haber estado nunca. «¿A qué te dedicas de verdad?»`,
        opciones: [{ id: 'verdad', texto: 'Contarle la verdad', detalle: 'Va contra las normas' }, { id: 'lamparas', texto: `Insistir en que ${tapaderaDe(c).frase}` }, { id: 'medias', texto: 'Pedirle que confíe en ti' }],
      });
    }
  },
  escucha: {
    'mision.presentarse'(ctx, { de }) {
      const { mundo } = ctx, no = motivoNoPresentarse(mundo, de);
      if (no) throw new Error(no);
      Object.assign(datos(mundo), { intento: mundo.anio, prueba: { de, paso: 0, puntos: 0 } });
      preguntarAcceso(ctx, de, 0);
    },
    'mision.empezar'(ctx, { id }) {
      const { mundo } = ctx, no = motivoNoMision(mundo, id), c = tuCarrera(mundo);
      if (no || !c) throw new Error(no ?? 'No es tu trabajo');
      hacer(ctx, requisito(c.de));
      c.actual = { id, paso: 0, puntos: 0 };
      preguntar(ctx, c);
    },
    'mision.identidad'(ctx, { oficio, nombre }) {
      const { mundo } = ctx, c = tuCarrera(mundo), no = motivoNoIdentidad(mundo), n = nombre.trim().slice(0, 30);
      if (no || !c) throw new Error(no ?? 'No es tu trabajo');
      if (!TAPADERAS[oficio] || !n) throw new Error('Elige un nombre y a qué te dedicas');
      const antes = c.tapadera;
      c.tapadera = { id: oficio, nombre: n, desde: mundo.anio };
      if (antes) c.sospecha = Math.min(c.sospecha ?? 8, 10);
      ctx.emitir('diario.anotar', { texto: `Para casi todo el mundo, ahora te llamas ${n} y ${TAPADERAS[oficio]!.frase}. Has practicado la firma toda la tarde.`, importante: true });
    },
    'mision.accion'(ctx, { que, quien, entreno }) {
      const { mundo, azar } = ctx, no = REQUISITOS[que] ? motivoNoAccionMision(mundo, que) : 'Eso no se puede', c = tuCarrera(mundo), x = quien === undefined ? undefined : c?.equipo?.[quien];
      if (no || !c) throw new Error(no ?? 'No es tu trabajo');
      if (REQUISITOS[que].con && !x) throw new Error('Elige a alguien');
      if (que === 'entrenar' && (!entreno || !ENTRENOS[entreno])) throw new Error('Elige qué entrenar');
      const rinde = hacer(ctx, REQUISITOS[que]), sube = (y: Allegado, n: number) => { y.trato = Math.round(limitar(y.trato + n)); };
      let texto = '';
      if (que === 'entrenar') { c.entreno ??= {}; c.entreno[entreno!] = Math.round(limitar((c.entreno[entreno!] ?? 0) + 28 * rinde)); ctx.emitir('trabajo.rinde', { puntos: 3 * rinde }); texto = ENTRENOS[entreno!].frase; }
      else if (que === 'cena') { for (const y of c.equipo!) sube(y, 11); ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 3 }); texto = `Has cenado con la tripulación. ${azar.elegir(c.equipo!).nombre} ha traído un postre que nadie ha sabido nombrar.`; }
      else if (que === 'charla') { sube(x!, 17); texto = `${x!.nombre} y tú habéis hablado hasta que ha cerrado la cafetería. ${azar.elegir(['Tiene tanto miedo como tú.', 'Sus hijos han dibujado la nave, contigo dentro.', 'Se ha reído de tu manera de contar hacia atrás.'])}`; }
      else if (que === 'escuelas') { ctx.emitir('popularidad.cambia', { personaId: mundo.protagonistaId, puntos: 3 }); ctx.emitir('reputacion.cambia', { puntos: 2 }); ctx.emitir('dinero.mueve', { concepto: 'Charlas', importe: redondo(renta(mundo, 1800)) }); texto = azar.elegir(['En un colegio te han preguntado cómo se va al baño ahí arriba. Otra vez.', 'Una niña te ha dado su dibujo de la Luna «para la próxima».', 'Has contado los amaneceres a trescientas personas y no ha tosido nadie.']); }
      else if (que === 'contacto') {
        const bien = azar.ocurre(conSuerte(mundo, tapaderaDe(c).ayuda === 'hablar' ? 0.8 : 0.6));
        if (bien) { const y = allegado(mundo, `cont:${mundo.datos.energia.veces['mision:contacto'] ?? 0}`, usados(mundo, c), tapaderaDe(c).ayuda === 'hablar' ? 48 : 36, DE_CONTACTO, (c.equipo ?? []).map((z) => z.nota)); (c.equipo ??= []).push(y); texto = `Tienes un contacto nuevo: ${y.nombre}. ${y.nota}.`; }
        else { c.sospecha = limitar((c.sospecha ?? 8) + 5); texto = 'Te has pasado tres tardes en un bar hablando con la persona equivocada. Ahora sabe mucho de ti.'; }
      }
      else if (que === 'cuidar') { sube(x!, 16); texto = `Has visto a ${x!.nombre}. ${azar.elegir(['Habéis hablado de todo menos de lo importante, que es como se empieza.', 'Le has llevado un regalo para su madre. Se ha emocionado.', 'Te ha contado algo que no le habías preguntado.'])}`; }
      else { c.sospecha = Math.round(limitar((c.sospecha ?? 8) - 18)); texto = 'Has cambiado de café, de camino y de abrigo. Durante una semana no te has reconocido ni tú.'; }
      ctx.emitir('diario.anotar', { texto, menor: true, ...(que === 'entrenar' && { decision: ENTRENOS[entreno!].nombre }) });
    },
    'mision.dejar'(ctx) {
      const c = tuCarrera(ctx.mundo);
      if (!c) throw new Error('No tienes un trabajo así');
      if (ctx.mundo.datos.sucesos.pendiente) throw new Error('Antes tienes que tomar la decisión pendiente');
      ctx.emitir('trabajo.deja', {});
      ctx.emitir('diario.anotar', { texto: c.de === 'astronauta' ? 'Has dejado la agencia espacial. Sigues mirando hacia arriba más que los demás.' : 'Has dejado los servicios de inteligencia. Te han pedido que olvides unas cuantas cosas.', importante: true });
      archivar(ctx.mundo);
    },
    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) {
      if (origen !== 'misiones') return;
      if (sucesoId.startsWith('acceso:')) {
        const t = ctx.mundo.datos.misiones?.prueba, o = t && PRUEBAS_ACCESO[t.de][t.paso]!.opciones[Number(opcionId)];
        if (!t || !o) return;
        t.puntos += o.vale; t.paso += 1;
        if (t.paso < PRUEBAS_ACCESO[t.de].length) return preguntarAcceso(ctx, t.de, t.paso, o.pasa);
        ctx.mundo.datos.misiones!.prueba = null;
        return decidirAcceso(ctx, t.de, t.puntos, o.pasa);
      }
      const { mundo } = ctx, c = tuCarrera(mundo);
      if (!c) return;
      if (sucesoId === 'descubierto') {
        const p = parejaActual(mundo, mundo.protagonistaId);
        if (opcionId === 'irse') { c.sospecha = 10; ctx.emitir('estres.cambia', { puntos: 8 }); if (p) ctx.emitir('vinculo.cambia', { personaId: elOtro(p, mundo.protagonistaId), cercania: -8, suceso: true }); return ctx.emitir('diario.anotar', { texto: 'Has pasado cuatro meses en un pueblo sin cobertura. Cuando has vuelto, en el portal ya no preguntaba nadie.', importante: true }); }
        if (opcionId === 'jefa') { c.sospecha = Math.max(5, (c.sospecha ?? 50) - 40); ctx.emitir('trabajo.rinde', { puntos: -14 }); return ctx.emitir('diario.anotar', { texto: 'Tu jefa ha hecho tres llamadas y se ha acabado el problema. Te ha mirado como se mira una mancha.', importante: true }); }
        if (azarDe(mundo, 'mision:niega').ocurre(conSuerte(mundo, 0.55))) { c.sospecha = Math.max(5, (c.sospecha ?? 50) - 25); return ctx.emitir('diario.anotar', { texto: 'Les has invitado a café y les has contado tu trabajo con todo detalle. Se han ido con dolor de cabeza y sin sospechas.', importante: true }); }
        ctx.emitir('trabajo.deja', { despido: 'Te han descubierto. Tu cara ya no sirve para este trabajo, y te han dado las gracias en un pasillo.' });
        return archivar(mundo);
      }
      if (sucesoId === 'sospecha') {
        const p = parejaActual(mundo, mundo.protagonistaId), id = p && elOtro(p, mundo.protagonistaId);
        if (!id) return;
        const { nombre } = persona(mundo, id), azar = azarDe(mundo, 'mision:respuesta');
        if (opcionId === 'verdad') { c.sabe = id; ctx.emitir('vinculo.cambia', { personaId: id, cercania: 7, suceso: true }); ctx.emitir('trabajo.rinde', { puntos: -4 }); ctx.emitir('diario.anotar', { texto: `Le has contado a ${nombre} a qué te dedicas. Ha tardado un minuto entero en cerrar la boca. No se lo dirá a nadie.`, personas: [id], importante: true }); return; }
        const cuela = azar.ocurre(opcionId === 'medias' ? 0.6 : 0.4);
        ctx.emitir('vinculo.cambia', { personaId: id, cercania: cuela ? -1 : -9, suceso: true });
        ctx.emitir('diario.anotar', { texto: cuela ? (opcionId === 'medias' ? `${nombre} te ha mirado mucho rato y ha dicho: «Vale. Pero vuelve siempre».` : `Le has hablado a ${nombre} de tu trabajo durante una hora, con detalles. Ha dejado de preguntar.`) : `${nombre} no se lo ha creído. Piensa que hay otra persona, y habéis tenido una discusión muy seria.`, personas: [id] });
        return;
      }
      const [, id, paso] = sucesoId.split(':');
      if (!c.actual || c.actual.id !== id || c.actual.paso !== Number(paso)) return;
      const o = misionEspecial(id)!.pasos[c.actual.paso]!.opciones[Number(opcionId)]!;
      c.actual.puntos += o.vale;
      c.actual.paso += 1;
      if (c.actual.paso < misionEspecial(id)!.pasos.length) return preguntar(ctx, c, o.pasa);
      ctx.emitir('diario.anotar', { texto: o.pasa, menor: true });
      terminar(ctx, c);
    },
  },
};
