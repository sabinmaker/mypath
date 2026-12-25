/** Tu propio programa de conversación: invitados, oyentes, dinero y algún lío. */
import { nombresDe } from '../datos/lugares/culturas';
import { ENFOQUES, LANCES_PODCAST, OFICIOS_INVITADO, TEMAS_PODCAST, type Enfoque, type TemaPodcast } from '../datos/podcast';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Mundo, Sistema } from '../motor/tipos';
import { azarDe, aparte } from './aparte';
import { caracterDe } from './caracter';
import { hacer, motivoNoHacer, type Requisitos } from './energia';
import { elegirLance, plantearLance, resolverLance } from './lances';
import { redondo, renta } from './lugar';
import { sortearApellidos, sortearCultura, sortearNombre } from './nombres';
import { teAfecta } from './normas';
import { popularidadDe } from './popularidad';
import { audienciaDe, limpiar } from './redes';
import { limitar } from './salud';
import { conSuerte } from './suerte';
import { enMoneda } from './textos';
import { amistades, esFamilia, esMiPareja, vinculoCon } from './vinculos';

export interface Episodio { anio: number; con: string; oyentes: number; ingresos: number; nota: number }
export interface Podcast { nombre: string; tema: TemaPodcast; desde: number; oyentes: number; episodios: number; ganado: number; /** De 0 a 100: los líos que arrastras. */ polemica: number; ultimos: Episodio[]; vistas: Record<string, number>; mejor: number }
declare module '../motor/tipos' {
  interface DatosSistemas { /** Falta en las partidas empezadas antes de existir. */ podcast?: { actual: Podcast | null; invitados: string[]; anio: number } }
  interface Eventos { 'podcast.crear': { nombre: string; tema: TemaPodcast }; 'podcast.grabar': { invitado: string; enfoque: Enfoque }; 'podcast.cerrar': Record<string, never> }
}
export const DESDE_PODCAST = 16;
const EQUIPO = 180, COBRA_DESDE = 3000;
const mil = (n: number) => Math.round(n).toLocaleString('es-ES', { useGrouping: 'always' } as Intl.NumberFormatOptions);
export const tuPodcast = (mundo: Mundo): Podcast | null => mundo.datos.podcast?.actual ?? null;
export const costePodcast = (mundo: Mundo) => redondo(renta(mundo, EQUIPO));
export const oyentesTexto = mil;

export interface Conocido { id: string; nombre: string; oficio: string; fuerza: number; /** Lo que pide por venir. */ pide: number }
/** Gente conocida, e inventada, que este año podría pasarse por tu programa. */
export function famososDelAnio(mundo: Mundo): Conocido[] {
  const azar = azarDe(mundo, 'invitados'), { paisId, ciudadId } = protagonista(mundo), oficios = [...OFICIOS_INVITADO], p = tuPodcast(mundo);
  return Array.from({ length: 3 }, (_, i) => {
    const [h, m, fuerza] = oficios.splice(azar.entero(0, oficios.length - 1), 1)[0]!, sexo = azar.ocurre(0.5) ? 'hombre' : 'mujer', cultura = sortearCultura(azar, paisId, ciudadId), edad = azar.entero(26, 66);
    const nombre = `${sortearNombre(azar, nombresDe(cultura, sexo, mundo.anio - edad))} ${sortearApellidos(azar, cultura, sexo).split(' ')[0]}`, talla = fuerza * azar.entero(70, 130) / 100;
    return { id: `famoso:${i}`, nombre, oficio: sexo === 'hombre' ? h : m, fuerza: talla, pide: (p?.oyentes ?? 0) > 60_000 ? 0 : redondo(renta(mundo, Math.round(talla * 420))) };
  });
}
/** De los tuyos, quién se sentaría delante de un micro. */
export const invitadosTuyos = (mundo: Mundo): string[] => Object.keys(mundo.datos.vinculos.con).filter((id) => { const p = mundo.personas[id]; return p && !p.fallecimiento && edadDe(mundo, p) >= 14 && vinculoCon(mundo, id)!.cercania >= 35 && !vinculoCon(mundo, id)!.enemistad && (esFamilia(mundo, id) || esMiPareja(mundo, id) || amistades(mundo).includes(id)); })
  .sort((a, b) => popularidadDe(mundo, b) - popularidadDe(mundo, a) || vinculoCon(mundo, b)!.cercania - vinculoCon(mundo, a)!.cercania).slice(0, 8);
const yaVino = (mundo: Mundo, id: string) => { const d = mundo.datos.podcast; return !!d && d.anio === mundo.anio && d.invitados.includes(id); };
export const requisitosEpisodio: Requisitos = { clave: 'podcast', energia: 6, porAnio: 4, edad: [DESDE_PODCAST, 130] };
export const motivoNoCrear = (mundo: Mundo): string | null => motivoNoHacer(mundo, { clave: 'podcast:crear', energia: 0, porAnio: 1, edad: [DESDE_PODCAST, 130], coste: costePodcast(mundo) }) ?? (teAfecta(mundo, 'internet') ? 'Aquí no hay acceso a internet' : null);
export function motivoNoGrabar(mundo: Mundo, invitado: string): string | null {
  if (!tuPodcast(mundo)) return 'Todavía no tienes un programa';
  const f = famososDelAnio(mundo).find((x) => x.id === invitado);
  return motivoNoHacer(mundo, { ...requisitosEpisodio, ...(f?.pide && { coste: f.pide }) }) ?? (teAfecta(mundo, 'internet') ? 'Aquí no hay acceso a internet' : yaVino(mundo, invitado) ? 'Ya ha venido este año' : null);
}
/** Lo fácil que es que alguien conocido acepte. */
export const probabilidadInvitado = (mundo: Mundo, f: Conocido) => limitar(0.35 + Math.log10((tuPodcast(mundo)?.oyentes ?? 0) + 10) * 0.12 + popularidadDe(mundo) / 250 - f.fuerza * 0.16 - (tuPodcast(mundo)?.polemica ?? 0) / 260, 0.06, 0.95);

export const podcast: Sistema = {
  id: 'podcast',
  propio: true,
  iniciar: ({ mundo }) => void (mundo.datos.podcast = { actual: null, invitados: [], anio: mundo.anio }),

  anual(real) {
    const { mundo } = real, p = tuPodcast(mundo);
    if (!p || protagonista(mundo).fallecimiento) return;
    const { azar } = aparte(real, 'podcast'), hizo = p.ultimos.some((e) => e.anio === mundo.anio - 1);
    p.oyentes = Math.max(0, Math.round(p.oyentes * (hizo ? 1.02 + azar.normal(0.05) : 0.55)));
    p.polemica = Math.round(p.polemica * 0.55);
    if (!hizo && p.oyentes < 25 && p.episodios > 0) { mundo.datos.podcast!.actual = null; real.emitir('diario.anotar', { texto: `Hace tiempo que no grabas «${p.nombre}». Los micros están en una caja, y ya nadie pregunta por él.` }); }
  },

  escucha: {
    'podcast.crear'(ctx, { nombre, tema }) {
      const { mundo } = ctx, motivo = tuPodcast(mundo) ? 'Ya tienes un programa' : motivoNoCrear(mundo), limpio = limpiar(nombre, 40);
      if (motivo) throw new Error(motivo);
      if (limpio.length < 3 || !TEMAS_PODCAST[tema]) throw new Error('Ponle un nombre de al menos tres letras');
      hacer(ctx, { clave: 'podcast:crear', energia: 0, porAnio: 1 });
      ctx.emitir('dinero.mueve', { concepto: 'Tu pódcast', importe: -costePodcast(mundo) });
      mundo.datos.podcast = { actual: { nombre: limpio, tema, desde: mundo.anio, oyentes: Math.round(20 + audienciaDe(mundo).total * 0.02), episodios: 0, ganado: 0, polemica: 0, ultimos: [], vistas: {}, mejor: 0 }, invitados: [], anio: mundo.anio };
      ctx.emitir('diario.anotar', { texto: `Has estrenado «${limpio}», tu propio pódcast. El primer estudio es tu armario: la ropa quita el eco.`, importante: true });
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 4 });
    },

    'podcast.grabar'(ctx, { invitado, enfoque }) {
      const { mundo, azar } = ctx, d = mundo.datos.podcast, p = tuPodcast(mundo), motivo = motivoNoGrabar(mundo, invitado), e = ENFOQUES[enfoque];
      if (motivo || !p || !d) throw new Error(motivo ?? 'Todavía no tienes un programa');
      if (!e) throw new Error('Elige cómo será la charla');
      if (d.anio !== mundo.anio) { d.anio = mundo.anio; d.invitados = []; }
      const f = famososDelAnio(mundo).find((x) => x.id === invitado), tuyo = !f && invitado !== 'solo' && invitadosTuyos(mundo).includes(invitado) ? invitado : null;
      hacer(ctx, requisitosEpisodio);
      if (f || tuyo) d.invitados.push(invitado);
      if (f && !azar.ocurre(conSuerte(mundo, probabilidadInvitado(mundo, f)))) return ctx.emitir('diario.anotar', { texto: `Has intentado llevar a «${p.nombre}» a ${f.nombre}, ${f.oficio}. Su agente ha contestado con una sola palabra, y no era que sí.` });
      if (f?.pide) ctx.emitir('dinero.mueve', { concepto: 'Tu pódcast', importe: -f.pide });
      const yo = caracterDe(mundo, mundo.protagonistaId).atributos, t = TEMAS_PODCAST[p.tema];
      const nota = Math.round(limitar(22 + yo.carisma * 0.34 + yo.inteligencia * 0.12 + yo.social * 0.12 + Math.min(14, p.episodios * 0.8) + azar.normal(11), 5, 99));
      const fuerza = f ? f.fuerza : tuyo ? 0.62 + popularidadDe(mundo, tuyo) / 45 : 0.55, antes = p.oyentes;
      const llegan = Math.round((60 + audienciaDe(mundo).total * 0.004 + popularidadDe(mundo) ** 2 * 2 + antes * 0.22 + (f ? 700 * f.fuerza : 0)) * fuerza * e.fuerza * t.tira * (nota / 55) ** 1.6 * Math.exp(azar.normal(0.4)));
      const sevan = Math.round(antes * (nota < 40 ? 0.12 : 0.04));
      p.oyentes = Math.min(9_000_000, Math.max(0, antes + llegan - sevan));
      p.episodios++;
      const mayor = edadDe(mundo, protagonista(mundo)) >= 18, ingresos = mayor && p.oyentes >= COBRA_DESDE ? redondo(renta(mundo, Math.min(220_000, p.oyentes * 0.055 + 40))) : 0;
      p.ganado += ingresos;
      const quien = f?.nombre ?? (tuyo ? persona(mundo, tuyo).nombre : ''), hito = p.oyentes >= 1_000_000 ? 1_000_000 : p.oyentes >= 100_000 ? 100_000 : p.oyentes >= 10_000 ? 10_000 : 0;
      p.ultimos = [...p.ultimos, { anio: mundo.anio, con: quien, oyentes: Math.round(antes * 0.6 + llegan * 1.4 + 20), ingresos, nota }].slice(-6);
      if (ingresos) ctx.emitir('dinero.mueve', { concepto: 'Tu pódcast', importe: ingresos });
      if (tuyo) ctx.emitir('vinculo.cambia', { personaId: tuyo, cercania: enfoque === 'polemico' ? (azar.ocurre(0.5) ? -7 : 2) : 5 });
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: nota >= 65 ? 5 : nota >= 40 ? 2 : -2 });
      ctx.emitir('persona.aprende', { personaId: mundo.protagonistaId, atributos: { carisma: 0.5 } });
      if (llegan > 400) ctx.emitir('redes.sacudida', { seguidores: Math.min(0.12, llegan / (audienciaDe(mundo).total + 20_000)) });
      ctx.emitir('popularidad.cambia', { personaId: mundo.protagonistaId, puntos: Math.min(4, Math.log10(llegan + 1) * 0.5) });
      ctx.emitir('diario.anotar', { texto: `Nuevo episodio de «${p.nombre}»${f ? ` con ${f.nombre}, ${f.oficio}` : tuyo ? ' con {persona}' : ', tú y el micro'}. ${nota >= 75 ? 'Ha salido redondo' : nota >= 50 ? 'Ha quedado bien' : 'Se ha hecho largo'}: ${llegan > sevan ? `ganas ${mil(llegan - sevan)} oyentes` : 'pierdes algunos oyentes'} y ya son ${mil(p.oyentes)}${ingresos ? `. Los anuncios dejan ${enMoneda(mundo, ingresos)}` : ''}.`, ...(tuyo && { personas: [tuyo] }) });
      if (hito > p.mejor) { p.mejor = hito; ctx.emitir('diario.anotar', { texto: `«${p.nombre}» ha llegado a ${mil(hito)} oyentes. Alguien en el metro iba riéndose con tu voz en los cascos.`, importante: true }); ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 6 }); }
      if (azar.ocurre(limitar(e.riesgo * t.polemica + p.polemica / 300, 0.05, 0.85))) { const l = elegirLance(ctx, LANCES_PODCAST, p.vistas, (x) => (x.id !== 'secreto' || !!quien) && (x.id !== 'marca' || (mayor && p.oyentes >= 2000)) && (x.id !== 'gira' || p.oyentes >= 20_000) && (x.id !== 'plantado' || p.episodios > 2)); if (l) plantearLance(ctx, 'podcast', l); }
    },

    'podcast.cerrar'(ctx) {
      const p = tuPodcast(ctx.mundo);
      if (!p) return;
      ctx.mundo.datos.podcast!.actual = null;
      ctx.emitir('diario.anotar', { texto: `Has grabado el último episodio de «${p.nombre}», después de ${p.episodios} ${p.episodios === 1 ? 'programa' : 'programas'}. Te has despedido con la misma frase del primero.`, importante: p.oyentes > 1000 });
    },

    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) {
      if (origen !== 'podcast') return;
      const { mundo, azar } = ctx, p = tuPodcast(mundo), r = resolverLance(ctx, LANCES_PODCAST, sucesoId, opcionId);
      if (!p || !r) return;
      const { popular = 0, puntos = 0, demanda = 0 } = r.efectos;
      p.oyentes = Math.max(0, Math.round(p.oyentes * (1 + popular / 100)));
      p.polemica = Math.round(limitar(p.polemica + puntos));
      if (popular > 10) ctx.emitir('popularidad.cambia', { personaId: mundo.protagonistaId, puntos: popular / 14 });
      if (demanda && azar.ocurre(0.3 * demanda)) { const paga = redondo(renta(mundo, 2600 * demanda)); ctx.emitir('dinero.mueve', { concepto: 'Indemnizaciones', importe: -paga }); ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: -6 }); ctx.emitir('diario.anotar', { texto: `Lo que se dijo en «${p.nombre}» ha acabado con abogados de por medio. Has llegado a un acuerdo: pagas ${enMoneda(mundo, paga)}.`, importante: true }); }
    },
  },
};
