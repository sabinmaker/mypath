/** Astronauta y servicios de inteligencia: pruebas de acceso, entrenamiento y misiones con decisiones. */
import { ESPECIALES, MISIONES_ESPECIALES, misionEspecial, type Especial, type Mision } from '../datos/misiones';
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

export interface CarreraEspecial { de: Especial; desde: number; /** Hechas: cuál, cuándo y cómo salió (0 mal, 1 regular, 2 bien). */ hechas: { id: string; anio: number; salio: 0 | 1 | 2 }[]; actual: { id: string; paso: number; puntos: number } | null; /** Tu pareja sabe a qué te dedicas. */ sabe?: string }
declare module '../motor/tipos' {
  interface DatosSistemas { misiones?: { carrera: CarreraEspecial | null; intento: number | null; antes: { de: Especial; desde: number; hasta: number; misiones: number }[] } }
  interface Eventos { 'mision.presentarse': { de: Especial }; 'mision.empezar': { id: string }; 'mision.dejar': Record<string, never> }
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
  if (corto) return { fisico: 'Te falta forma física', inteligencia: 'Las pruebas de lógica se te resisten', social: 'Te falta don de gentes' }[corto[0]] ?? 'Aún no das el perfil';
  if (mundo.datos.sucesos.pendiente) return 'Antes tienes que tomar la decisión pendiente';
  return mundo.datos.misiones?.intento === mundo.anio ? 'Este año ya te has presentado' : null;
}
export function probabilidadEspecial(mundo: Mundo, de: Especial): number {
  const { atributos } = caracterDe(mundo, mundo.protagonistaId), f = ESPECIALES[de];
  return limitar((de === 'astronauta' ? 0.16 : 0.3) + f.atributos.reduce((n, [a, min]) => n + (atributos[a as 'fisico'] - min) / 90, 0) + (atributos.disciplina - 50) / 200, 0.05, 0.85);
}

const PRACTICAS = { astronauta: 2, espia: 1 } as const;
export const misionesDe = (de: Especial) => MISIONES_ESPECIALES.filter((m) => m.de === de);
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
  const buenas = c.hechas.filter((x) => x.salio).length;
  if (buenas < m.dureza - 1) return m.dureza === 2 ? 'Antes te piden una misión más sencilla' : 'Antes te piden dos misiones cumplidas';
  if (edadDe(mundo, yo) > 62) return 'A tu edad ya no te mandan fuera';
  if (saludDe(mundo, yo.id) < ESPECIALES[c.de].salud - 12) return 'Ahora mismo no pasarías el reconocimiento';
  const ultima = c.hechas.at(-1)?.anio ?? -99;
  if (mundo.anio - ultima < ESPECIALES[c.de].cada) return mundo.anio === ultima ? 'Acabas de volver de una' : 'La próxima, el año que viene';
  return motivoNoHacer(mundo, requisito(c.de));
}

function preguntar(ctx: Contexto, c: CarreraEspecial, antes = '') {
  const { id, paso } = c.actual!, p = misionEspecial(id)!.pasos[paso]!, azar = azarDe(ctx.mundo, `mision:${id}:${paso}`), orden = [0, 1, 2].sort((a, b) => a - b);
  for (let i = 2; i > 0; i--) { const j = azar.entero(0, i); [orden[i], orden[j]] = [orden[j]!, orden[i]!]; }
  ctx.emitir('decision.plantear', {
    origen: 'misiones', sucesoId: `${c.de}:${id}:${paso}`, ya: true, texto: [antes, p.historia, ...p.pistas.map((x) => `${x}.`)].filter(Boolean).join(' '),
    opciones: orden.map((i) => ({ id: String(i), texto: p.opciones[i]!.texto })),
  });
}
function terminar(ctx: Contexto, c: CarreraEspecial) {
  const { mundo } = ctx, { id, puntos } = c.actual!, m = misionEspecial(id)!, salio: 0 | 1 | 2 = puntos >= 5 ? 2 : puntos >= 3 ? 1 : 0, yo = protagonista(mundo), plus = plusMision(mundo, m);
  c.actual = null;
  c.hechas.push({ id, anio: mundo.anio, salio });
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
    // Un secreto en casa acaba saliendo.
    const yo = mundo.protagonistaId, p = c.de === 'espia' && c.hechas.length ? parejaActual(mundo, yo) : undefined, otra = p && elOtro(p, yo);
    if (otra && c.sabe !== otra && !persona(mundo, otra).fallecimiento && azarDe(mundo, 'mision:sospecha').ocurre(0.22)) {
      ctx.emitir('decision.plantear', {
        origen: 'misiones', sucesoId: 'sospecha', personaId: otra, espera: true, texto: `${persona(mundo, otra).nombre} ha encontrado un billete de tren a una ciudad en la que dijiste no haber estado nunca. «¿A qué te dedicas de verdad?»`,
        opciones: [{ id: 'verdad', texto: 'Contarle la verdad', detalle: 'Va contra las normas' }, { id: 'lamparas', texto: 'Insistir en que vendes lámparas' }, { id: 'medias', texto: 'Pedirle que confíe en ti' }],
      });
    }
  },
  escucha: {
    'mision.presentarse'(ctx, { de }) {
      const { mundo, azar } = ctx, no = motivoNoPresentarse(mundo, de), f = ESPECIALES[de], yo = mundo.protagonistaId;
      if (no) throw new Error(no);
      datos(mundo).intento = mundo.anio;
      if (!azar.ocurre(conSuerte(mundo, probabilidadEspecial(mundo, de)))) {
        ctx.emitir('persona.efecto', { personaId: yo, felicidad: -5 });
        ctx.emitir('diario.anotar', { texto: de === 'astronauta' ? 'Había cuatro mil personas y ocho plazas. Has llegado a la última ronda de las pruebas de astronauta y te has quedado a las puertas.' : 'Te han hecho preguntas muy raras durante dos días. Después, una carta sin remite: «Gracias por su interés».', importante: true });
        return;
      }
      datos(mundo).carrera = { de, desde: mundo.anio, hechas: [], actual: null };
      ctx.emitir('trabajo.entra', { entrada: { oficio: de, puesto: 0, empresa: f.empresa, jornada: 'completa' }, fijo: true, rendimiento: 58 });
      ctx.emitir('persona.efecto', { personaId: yo, felicidad: 14 });
      ctx.emitir('diario.anotar', { texto: de === 'astronauta' ? 'Te han elegido para ser astronauta. Te esperan dos años de piscinas, simuladores y clases de ruso.' : 'Te han contratado en los servicios de inteligencia. Para todo el mundo, vendes lámparas.', importante: true });
    },
    'mision.empezar'(ctx, { id }) {
      const { mundo } = ctx, no = motivoNoMision(mundo, id), c = tuCarrera(mundo);
      if (no || !c) throw new Error(no ?? 'No es tu trabajo');
      hacer(ctx, requisito(c.de));
      c.actual = { id, paso: 0, puntos: 0 };
      preguntar(ctx, c);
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
      const { mundo } = ctx, c = tuCarrera(mundo);
      if (!c) return;
      if (sucesoId === 'sospecha') {
        const p = parejaActual(mundo, mundo.protagonistaId), id = p && elOtro(p, mundo.protagonistaId);
        if (!id) return;
        const { nombre } = persona(mundo, id), azar = azarDe(mundo, 'mision:respuesta');
        if (opcionId === 'verdad') { c.sabe = id; ctx.emitir('vinculo.cambia', { personaId: id, cercania: 7, suceso: true }); ctx.emitir('trabajo.rinde', { puntos: -4 }); ctx.emitir('diario.anotar', { texto: `Le has contado a ${nombre} a qué te dedicas. Ha tardado un minuto entero en cerrar la boca. No se lo dirá a nadie.`, personas: [id], importante: true }); return; }
        const cuela = azar.ocurre(opcionId === 'medias' ? 0.6 : 0.4);
        ctx.emitir('vinculo.cambia', { personaId: id, cercania: cuela ? -1 : -9, suceso: true });
        ctx.emitir('diario.anotar', { texto: cuela ? (opcionId === 'medias' ? `${nombre} te ha mirado mucho rato y ha dicho: «Vale. Pero vuelve siempre».` : `Le has hablado a ${nombre} de bombillas durante una hora. Ha dejado de preguntar.`) : `${nombre} no se lo ha creído. Piensa que hay otra persona, y habéis tenido una discusión muy seria.`, personas: [id] });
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
