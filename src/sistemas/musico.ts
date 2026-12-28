/** Vivir de la música: en una banda o en solitario, con discográfica o sin ella. */
import { ACCIONES_MUSICA, ANIOS_EXCEPCION, INSTRUMENTOS_ROL, NOMBRE_ROL, NOMBRES_BANDA, OTRAS_CANCIONES, ROCES, ROLES_BANDA, selloPorId, TECHO_PUBLICO, type AccionMusica, type RolBanda, type Sello } from '../datos/escena';
import { persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { caracterDe, tieneTalento } from './caracter';
import { hacer, motivoNoHacer, type Requisitos } from './energia';
import { mejorInstrumento } from './instrumentos';
import { aqui, redondo, renta } from './lugar';
import { fijo, limpiarTitulo, obrasDe } from './obras';
import { limitar } from './salud';
import { conSuerte } from './suerte';
import { enMoneda } from './textos';
import { presentar } from './vinculos';
import { motivoNoDedicar, nivelArte, seDedica } from './vocacion';

export interface Miembro { id: string; rol: RolBanda; desde: number }
export interface Proyecto {
  forma: 'banda' | 'solista'; nombre: string; desde: number;
  /** Lo que haces tú: un puesto en la banda, o tu instrumento. */
  rol: string;
  miembros: Miembro[];
  /** Lo bien que os lleváis, de 0 a 100. */
  union: number;
  /** Cuánta gente os sigue, de 0 a 100. */
  publico: number;
  sello: { id: string; hasta: number; parte: number } | null;
  /** Lo ensayado que está lo siguiente. */
  ensayo: number;
}
export interface Musico { actual: Proyecto | null; antes: { nombre: string; desde: number; hasta: number }[]; /** Las diez canciones más escuchadas del último año. */ exitos: { titulo: string; quien: string; tuya?: true }[] }
export interface BandaLibre { cual: number; nombre: string; rol: RolBanda; pide: number; publico: number }
declare module '../motor/tipos' {
  interface Eventos {
    'musico.probar': { cual: number };
    'musico.formar': { nombre: string; rol: RolBanda };
    'musico.solista': { nombre: string };
    'musico.hacer': { id: AccionMusica };
    'musico.sello': { id: string };
    'musico.renegociar': Record<string, never>;
    'musico.dejarSello': Record<string, never>;
    'musico.echar': { personaId: string };
    'musico.buscar': { rol: RolBanda };
    'musico.separar': { solista: boolean };
  }
}
const datos = (mundo: Mundo) => mundo.datos.escena.musico;
export const tuMusica = (mundo: Mundo) => datos(mundo).actual;
const ninguno = 'Antes únete a una banda o empieza en solitario';
/** Sin talento se llega a los bares; con media vida de práctica puede haber una excepción. */
export function techoPublico(mundo: Mundo): number {
  const c = caracterDe(mundo, mundo.protagonistaId), anios = Math.max(0, ...Object.entries(c.experiencia).filter(([k]) => /^(musica|coro)/.test(k)).map(([, n]) => n));
  return tieneTalento(c, 'musica') || anios >= ANIOS_EXCEPCION ? 100 : TECHO_PUBLICO;
}
const crecer = (mundo: Mundo, p: Proyecto, n: number) => { p.publico = Math.round(limitar(n > 0 ? Math.max(p.publico, Math.min(techoPublico(mundo), p.publico + n * (1.15 - p.publico / 120))) : p.publico + n) * 10) / 10; };
export const instrumentoDe = (mundo: Mundo, rol: RolBanda) => mejorInstrumento(mundo, INSTRUMENTOS_ROL[rol]);
/** Los puestos que podrías cubrir, del que mejor tocas al que peor. */
export const rolesTuyos = (mundo: Mundo): RolBanda[] => ROLES_BANDA.filter((r) => (instrumentoDe(mundo, r)?.nivel ?? 0) >= 15).sort((a, b) => instrumentoDe(mundo, b)!.nivel - instrumentoDe(mundo, a)!.nivel);

/** Tres bandas que buscan a alguien este año: una modesta, una que suena y una conocida. */
export function bandasLibres(mundo: Mundo): BandaLibre[] {
  const azar = fijo(mundo, `bandas:${mundo.anio}`), roles = rolesTuyos(mundo);
  if (!roles.length) return [];
  const nombres = [...NOMBRES_BANDA].filter((n) => !datos(mundo).antes.some((x) => x.nombre === n));
  return ([[18, 32, 3], [40, 54, 14], [62, 74, 32]] as const).map(([de, a, publico], cual) => ({
    cual, nombre: nombres.splice(azar.entero(0, nombres.length - 1), 1)[0]!, rol: cual ? azar.elegir([...ROLES_BANDA]) : roles[0]!, pide: azar.entero(de, a), publico: publico + azar.entero(0, 6),
  }));
}
export const probabilidadBanda = (mundo: Mundo, b: BandaLibre) => limitar(0.5 + ((instrumentoDe(mundo, b.rol)?.nivel ?? 0) - b.pide) / 32, 0.04, 0.95);
const libre = (mundo: Mundo) => (tuMusica(mundo) ? 'Ya tienes tu proyecto' : null);
const REQ_PROBAR = (cual: number): Requisitos => ({ clave: `musico:probar:${cual}`, energia: 5, edad: [16, 75] });
export const motivoNoBanda = (mundo: Mundo, b: BandaLibre) => libre(mundo) ?? ((instrumentoDe(mundo, b.rol)?.nivel ?? 0) < 10 ? `No sabes tocar ${{ voz: 'como cantante', guitarra: 'la guitarra', bajo: 'el bajo', bateria: 'la batería', teclado: 'el teclado' }[b.rol]}`.replace('tocar como cantante', 'cantar') : null) ?? motivoEntrar(mundo) ?? motivoNoHacer(mundo, REQ_PROBAR(b.cual));
/** Las bandas pequeñas cogen antes de que se tenga nivel para vivir de ello. */
function motivoEntrar(mundo: Mundo): string | null { const no = seDedica(mundo, 'musico') ? null : motivoNoDedicar(mundo, 'musico'); return no === 'Te falta nivel' ? null : no; }
export const REQ_FORMAR: Requisitos = { clave: 'musico:formar', energia: 8, edad: [16, 75] };
export const motivoNoFormar = (mundo: Mundo) => libre(mundo) ?? motivoEntrar(mundo) ?? (rolesTuyos(mundo).length ? null : 'Practica más un instrumento de banda: guitarra, bajo, batería, teclado o voz') ?? motivoNoHacer(mundo, REQ_FORMAR);
export const REQ_SOLISTA: Requisitos = { clave: 'musico:solista', energia: 6, edad: [16, 80] };
export const motivoNoSolista = (mundo: Mundo) => libre(mundo) ?? (seDedica(mundo, 'musico') ? null : motivoNoDedicar(mundo, 'musico')) ?? motivoNoHacer(mundo, REQ_SOLISTA);

export function probabilidadSello(mundo: Mundo, s: Sello): number {
  const p = tuMusica(mundo)!;
  return limitar(0.4 + (nivelArte(mundo, 'musico') - s.nivel) / 45 + (p.publico - s.publico) / 50 + Math.min(0.1, obrasDe(mundo, 'musico').length * 0.02), 0.03, 0.9);
}
const REQ_SELLO = (id: string): Requisitos => ({ clave: `musico:sello:${id}`, energia: 5 });
export function motivoNoSello(mundo: Mundo, s: Sello): string | null {
  const p = tuMusica(mundo);
  return (!p ? ninguno : p.sello ? 'Ya tienes discográfica' : s.talento && techoPublico(mundo) < 100 ? 'Buscan a alguien con un talento fuera de lo común' : nivelArte(mundo, 'musico') < s.nivel - 12 ? 'Te falta nivel' : p.publico < s.publico - 12 ? 'Todavía te sigue poca gente' : null) ?? motivoNoHacer(mundo, REQ_SELLO(s.id));
}
const REQ_RENEGOCIAR: Requisitos = { clave: 'musico:renegociar', energia: 4 };
export const motivoNoRenegociar = (mundo: Mundo) => (tuMusica(mundo)?.sello ? motivoNoHacer(mundo, REQ_RENEGOCIAR) : 'No tienes discográfica');
/** Irse antes de tiempo se paga. */
export const costeDejarSello = (mundo: Mundo) => { const s = tuMusica(mundo)?.sello; return s ? redondo(renta(mundo, 1800 * selloPorId(s.id).alcance ** 2) * Math.max(0, s.hasta - mundo.anio)) : 0; };
export const REQ_BUSCAR = (rol: RolBanda): Requisitos => ({ clave: `musico:buscar:${rol}`, energia: 4 });
export const motivoNoBuscar = (mundo: Mundo, rol: RolBanda) => motivoNoHacer(mundo, REQ_BUSCAR(rol));
export const motivoNoEchar = (mundo: Mundo, personaId: string) => motivoNoHacer(mundo, { clave: `musico:echar:${personaId}` });
export const motivoNoSeparar = (mundo: Mundo) => motivoNoHacer(mundo, { clave: 'musico:separar' });
export const motivoNoDejarSello = (mundo: Mundo) => (!tuMusica(mundo)?.sello ? 'No tienes discográfica' : motivoNoHacer(mundo, { clave: 'musico:dejarSello', coste: costeDejarSello(mundo) }));

export const reqMusica = (mundo: Mundo, id: AccionMusica): Requisitos => { const a = ACCIONES_MUSICA[id]; return { clave: `musico:${id}`, energia: a.energia, porAnio: a.porAnio, ...(a.coste && { coste: aqui(mundo, a.coste) }) }; };
export function motivoNoMusica(mundo: Mundo, id: AccionMusica): string | null {
  const a = ACCIONES_MUSICA[id], p = tuMusica(mundo);
  return (!p ? ninguno : a.publico && p.publico < a.publico ? 'Todavía te conoce poca gente' : a.nivel && nivelArte(mundo, 'musico') < a.nivel ? 'Te falta nivel' : id === 'videoclip' && !obrasDe(mundo, 'musico').some((o) => o.tipo === 'sencillo' || o.tipo === 'disco') ? 'Antes publica una canción' : null) ?? motivoNoHacer(mundo, reqMusica(mundo, id));
}
/** Lo que te toca a ti de lo que se gana. */
const tuParte = (p: Proyecto) => (p.forma === 'banda' ? 1.5 / (p.miembros.length + 1.5) : 1);
export const pagaMusica = (mundo: Mundo, id: AccionMusica) => { const a = ACCIONES_MUSICA[id], p = tuMusica(mundo); return a.paga && p ? redondo(renta(mundo, a.paga) * (id === 'componer' ? 0.6 + nivelArte(mundo, 'musico') / 60 : 0.55 + (p.publico / 12) ** 1.6) * (id === 'componer' ? 1 : tuParte(p))) : 0; };
/** Lo que el público y la discográfica suman a cada canción, disco o gira. */
export function empujeMusica(mundo: Mundo): { publico: number; dinero: number; calidad: number } {
  const p = tuMusica(mundo);
  if (!p) return { publico: 0, dinero: 1, calidad: 0 };
  return { publico: p.publico * 0.34 - 6, dinero: (p.sello ? selloPorId(p.sello.id).alcance * p.sello.parte * 1.4 : 1) * tuParte(p), calidad: p.ensayo * 3 + (p.forma === 'banda' ? (p.union - 55) / 12 : 0) };
}

const nota = (ctx: Contexto, texto: string, personas: string[] = [], importante = false) => ctx.emitir('diario.anotar', { texto, importante, ...(personas.length && { personas }) });
function entra(ctx: Contexto, rol: RolBanda, cercania = 40): Miembro { return { id: presentar(ctx, cercania).id, rol, desde: ctx.mundo.anio }; }
function empezar(ctx: Contexto, p: Omit<Proyecto, 'desde' | 'sello' | 'ensayo'>) {
  datos(ctx.mundo).actual = { ...p, desde: ctx.mundo.anio, sello: null, ensayo: 0 };
  if (!seDedica(ctx.mundo, 'musico')) ctx.emitir('escena.dedicar', { a: 'musico' });
}
function acabar(ctx: Contexto) {
  const d = datos(ctx.mundo), p = d.actual;
  if (p) d.antes.push({ nombre: p.nombre, desde: p.desde, hasta: ctx.mundo.anio });
  d.actual = null;
}
function lista(ctx: Contexto) {
  const { mundo } = ctx, d = datos(mundo), azar = fijo(mundo, `exitos:${mundo.anio}`), otras = [...OTRAS_CANCIONES];
  const top: Musico['exitos'] = Array.from({ length: 10 }, () => { const [titulo, quien] = otras.splice(azar.entero(0, otras.length - 1), 1)[0]!; return { titulo, quien }; });
  const tuya = obrasDe(mundo, 'musico').filter((o) => o.anio === mundo.anio - 1 && o.genero && o.publico >= 62).sort((a, b) => b.publico - a.publico)[0];
  if (tuya && d.actual && d.actual.publico >= 20) {
    const puesto = Math.round(limitar((100 - tuya.publico) / 4, 0, 9));
    top.splice(puesto, 0, { titulo: tuya.titulo, quien: d.actual.nombre, tuya: true });
    top.pop();
    crecer(mundo, d.actual, 5 - puesto / 3);
    nota(ctx, puesto ? `«${tuya.titulo}» ha entrado en la lista de éxitos del año: número ${puesto + 1}.` : `«${tuya.titulo}» es la canción más escuchada del año. La has oído hasta en el ascensor.`, [], true);
  }
  d.exitos = top;
}

export const musico: Sistema = {
  id: 'musico',
  olvida({ mundo }, id) { const p = mundo.datos.escena?.musico.actual; if (p) p.miembros = p.miembros.filter((m) => m.id !== id); },
  anual(ctx) {
    const { mundo, azar } = ctx, d = mundo.datos.escena?.musico, p = d?.actual;
    if (!d || !p || protagonista(mundo).fallecimiento) return;
    lista(ctx);
    if (!obrasDe(mundo, 'musico').some((o) => mundo.anio - o.anio <= 2)) crecer(mundo, p, -4);
    if (p.sello && mundo.anio >= p.sello.hasta) { nota(ctx, `Ha terminado tu contrato con ${selloPorId(p.sello.id).nombre}. Puedes volver a firmar o buscar otra.`); p.sello = null; }
    const faltan = p.miembros.filter((m) => !mundo.personas[m.id] || persona(mundo, m.id).fallecimiento);
    if (faltan.length) p.miembros = p.miembros.filter((m) => !faltan.includes(m));
    if (p.forma !== 'banda' || !p.miembros.length) return;
    p.union = Math.round(limitar(p.union - 3 + azar.normal(5), 0, 100));
    if (mundo.datos.sucesos.pendiente || !azar.ocurre(0.12 + Math.max(0, 60 - p.union) / 110)) return;
    const quien = azar.elegir(p.miembros).id;
    ctx.emitir('decision.plantear', {
      origen: 'musico', sucesoId: `roce:${quien}`, personaId: quien, texto: azar.elegir(ROCES),
      opciones: [{ id: 'hablar', texto: 'Hablarlo con calma' }, { id: 'ceder', texto: 'Ceder esta vez' }, { id: 'plantar', texto: 'Plantarte' }],
    });
  },
  escucha: {
    'musico.probar'(ctx, { cual }) {
      const { mundo, azar } = ctx, b = bandasLibres(mundo)[cual];
      if (!b) throw new Error('Esa banda ya no busca a nadie');
      const motivo = motivoNoBanda(mundo, b), puede = probabilidadBanda(mundo, b);
      if (motivo) throw new Error(motivo);
      hacer(ctx, REQ_PROBAR(cual));
      if (!azar.ocurre(conSuerte(mundo, puede))) { ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: -2 }); return nota(ctx, `Has hecho la prueba para ${b.nombre} y han elegido a otra persona. Te han devuelto la púa por correo.`); }
      const otros = ROLES_BANDA.filter((r) => r !== b.rol).slice(0, 3).map((r) => entra(ctx, r));
      empezar(ctx, { forma: 'banda', nombre: b.nombre, rol: b.rol, miembros: otros, union: 62, publico: Math.min(b.publico, techoPublico(mundo)) });
      nota(ctx, `Ya eres parte de ${b.nombre}. En el primer ensayo te han dejado el amplificador que hace ruido.`, otros.map((m) => m.id), true);
    },
    'musico.formar'(ctx, { nombre, rol }) {
      const { mundo } = ctx, motivo = motivoNoFormar(mundo), n = limpiarTitulo(nombre).slice(0, 28);
      if (motivo) throw new Error(motivo);
      if (!n) throw new Error('Ponle un nombre a la banda');
      if (!rolesTuyos(mundo).includes(rol)) throw new Error('Ese puesto todavía no lo sabes cubrir');
      hacer(ctx, REQ_FORMAR);
      const otros = ROLES_BANDA.filter((r) => r !== rol).slice(0, 3).map((r) => entra(ctx, r, 48));
      empezar(ctx, { forma: 'banda', nombre: n, rol, miembros: otros, union: 74, publico: 1 });
      nota(ctx, `Has montado una banda: ${n}. Decidir el nombre ha costado más que la primera canción.`, otros.map((m) => m.id), true);
    },
    'musico.solista'(ctx, { nombre }) {
      const { mundo } = ctx, motivo = motivoNoSolista(mundo), n = limpiarTitulo(nombre).slice(0, 28), mejor = mejorInstrumento(mundo);
      if (motivo) throw new Error(motivo);
      if (!n) throw new Error('Elige tu nombre artístico');
      hacer(ctx, REQ_SOLISTA);
      empezar(ctx, { forma: 'solista', nombre: n, rol: mejor?.id ?? 'voz', miembros: [], union: 100, publico: 2 });
      nota(ctx, `Empiezas en solitario como ${n}. En el cartel cabes ${protagonista(mundo).sexo === 'hombre' ? 'solo' : 'sola'}, y en la furgoneta también.`, [], true);
    },
    'musico.hacer'(ctx, { id }) {
      const { mundo, azar } = ctx, motivo = motivoNoMusica(mundo, id), p = tuMusica(mundo)!, yo = mundo.protagonistaId;
      if (motivo) throw new Error(motivo);
      const paga = pagaMusica(mundo, id), r = reqMusica(mundo, id), rinde = hacer(ctx, r);
      if (r.coste) ctx.emitir('dinero.mueve', { concepto: 'Tu música', importe: -r.coste });
      if (id === 'ensayar') {
        p.ensayo = Math.min(2, p.ensayo + 1);
        if (p.forma === 'banda') p.union = Math.round(limitar(p.union + 7 * rinde));
        ctx.emitir('persona.aprende', { personaId: yo, habilidad: ['musica', 1.2 * rinde] });
        return nota(ctx, p.forma === 'banda' ? 'Habéis ensayado hasta que ha bajado el vecino. Ha pedido otra.' : 'Has ensayado hasta que los dedos iban solos.', p.miembros.map((m) => m.id));
      }
      const bien = azar.ocurre(conSuerte(mundo, limitar(0.42 + nivelArte(mundo, 'musico') / 210 + p.ensayo * 0.08 + (p.forma === 'banda' ? (p.union - 55) / 300 : 0), 0.15, 0.94)));
      const cobra = redondo(paga * (bien ? 1.1 : 0.7));
      if (cobra) ctx.emitir('dinero.mueve', { concepto: id === 'componer' ? 'Canciones para otros' : 'Conciertos', importe: cobra });
      const sube = { concierto: 1.6, videoclip: 4.5, festival: 5, colaborar: 5, componer: 0 }[id as 'concierto'] ?? 0;
      crecer(mundo, p, bien ? sube * rinde : sube * 0.15);
      if (bien && id !== 'componer' && p.publico >= 12) ctx.emitir('popularidad.cambia', { personaId: yo, puntos: sube * p.publico / 90 });
      ctx.emitir('persona.efecto', { personaId: yo, felicidad: bien ? 4 : -2 });
      ctx.emitir('carrera.prestigio', { puntos: bien ? 1.5 : -0.5 });
      const cuenta: Record<string, [string, string]> = {
        concierto: ['Has dado un concierto y se sabían el estribillo. No solo tu familia.', 'Has dado un concierto. La máquina de hielo ha sonado más que el bajo.'],
        videoclip: ['El videoclip ha gustado mucho. Se nota poco que todo era tu cocina.', 'El videoclip tiene once visitas. Ocho son tuyas.'],
        festival: ['Has tocado en un festival al atardecer. Gente que iba a por agua se ha quedado.', 'Has tocado en un festival a las cinco de la tarde, a cuarenta grados y ante doce valientes.'],
        colaborar: ['Has grabado una canción a medias con otro artista y ahora os comparten las dos aficiones.', 'La colaboración ha salido, pero en la portada tu nombre va en letra pequeña.'],
        componer: ['Has compuesto una canción para otra persona. Suena en todas partes y solo tú sabes por quién va.', 'Has compuesto una canción por encargo. Han cambiado la letra, la música y el título.'],
      };
      nota(ctx, `${cuenta[id]![bien ? 0 : 1]}${cobra ? ` Has cobrado ${enMoneda(mundo, cobra)}.` : ''}`);
      ctx.emitir('actividad.hecha', { clave: `musico:${id}`, momentos: ['cultura'] });
    },
    'musico.sello'(ctx, { id }) {
      const { mundo, azar } = ctx, s = selloPorId(id), motivo = motivoNoSello(mundo, s);
      if (motivo) throw new Error(motivo);
      const puede = probabilidadSello(mundo, s), p = tuMusica(mundo)!;
      hacer(ctx, REQ_SELLO(id));
      if (!azar.ocurre(conSuerte(mundo, puede))) return nota(ctx, `${s.nombre} ha escuchado tu maqueta. Dicen que les encanta y que no.`);
      p.sello = { id, hasta: mundo.anio + s.anios, parte: s.parte };
      const anticipo = redondo(renta(mundo, 1500 * s.alcance ** 2.2));
      ctx.emitir('dinero.mueve', { concepto: 'Anticipo de la discográfica', importe: anticipo });
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 9 });
      nota(ctx, `Has firmado con ${s.nombre} hasta ${p.sello.hasta}. De anticipo, ${enMoneda(mundo, anticipo)}. Has leído el contrato entero, o casi.`, [], true);
    },
    'musico.renegociar'(ctx) {
      const { mundo, azar } = ctx, motivo = motivoNoRenegociar(mundo), p = tuMusica(mundo)!;
      if (motivo) throw new Error(motivo);
      hacer(ctx, REQ_RENEGOCIAR);
      const s = selloPorId(p.sello!.id), bien = azar.ocurre(conSuerte(mundo, limitar(0.2 + (p.publico - s.publico) / 60 + (caracterDe(mundo, mundo.protagonistaId).atributos.carisma - 50) / 160, 0.05, 0.85)));
      if (bien) p.sello!.parte = Math.round(Math.min(0.8, p.sello!.parte + 0.07) * 100) / 100;
      nota(ctx, bien ? `Has renegociado con ${s.nombre}: ahora te quedas ${Math.round(p.sello!.parte * 100)} de cada 100.` : `Has pedido mejores condiciones a ${s.nombre}. Te han invitado a un café y a seguir igual.`);
    },
    'musico.dejarSello'(ctx) {
      const { mundo } = ctx, motivo = motivoNoDejarSello(mundo), coste = costeDejarSello(mundo), p = tuMusica(mundo)!;
      if (motivo) throw new Error(motivo);
      hacer(ctx, { clave: 'musico:dejarSello', coste });
      if (coste) ctx.emitir('dinero.mueve', { concepto: 'Romper el contrato', importe: -coste });
      nota(ctx, `Has dejado ${selloPorId(p.sello!.id).nombre}. Tus canciones vuelven a ser solo tuyas${coste ? `, y te ha costado ${enMoneda(mundo, coste)}` : ''}.`, [], true);
      p.sello = null;
    },
    'musico.echar'(ctx, { personaId }) {
      const p = tuMusica(ctx.mundo), m = p?.miembros.find((x) => x.id === personaId);
      if (!p || !m) throw new Error('No está en la banda');
      hacer(ctx, { clave: `musico:echar:${personaId}` });
      p.miembros = p.miembros.filter((x) => x !== m);
      p.union = Math.round(limitar(p.union - 12));
      ctx.emitir('vinculo.cambia', { personaId, cercania: -35 });
      nota(ctx, 'Le has dicho a {persona} que ya no sigue en la banda. Ha recogido sus cables despacio, para que se notara.', [personaId], true);
    },
    'musico.buscar'(ctx, { rol }) {
      const p = tuMusica(ctx.mundo);
      if (p?.forma !== 'banda') throw new Error('No tienes banda');
      if (p.rol === rol || p.miembros.some((m) => m.rol === rol)) throw new Error('Ese puesto ya está cubierto');
      hacer(ctx, REQ_BUSCAR(rol));
      const m = entra(ctx, rol);
      p.miembros.push(m);
      nota(ctx, `{persona} entra en la banda. ${NOMBRE_ROL[rol]}: puesto cubierto.`, [m.id]);
    },
    'musico.separar'(ctx, { solista }) {
      const { mundo } = ctx, p = tuMusica(mundo);
      if (!p) throw new Error('No tienes ningún proyecto');
      if (mundo.datos.sucesos.pendiente) throw new Error('Antes tienes que tomar la decisión pendiente');
      hacer(ctx, { clave: 'musico:separar' });
      const { publico, forma, nombre, rol } = p, eran = p.miembros.map((m) => m.id);
      acabar(ctx);
      for (const id of eran) ctx.emitir('vinculo.cambia', { personaId: id, cercania: -6 });
      if (solista) empezar(ctx, { forma: 'solista', nombre: protagonista(mundo).nombre, rol: mejorInstrumento(mundo, INSTRUMENTOS_ROL[rol as RolBanda])?.id ?? rol, miembros: [], union: 100, publico: Math.round(publico * 0.6) });
      nota(ctx, `${forma === 'banda' ? `Has dejado ${nombre}.` : 'Has cerrado esta etapa en solitario.'} ${solista ? 'Sigues por tu cuenta, con tu nombre delante.' : 'La funda de la guitarra se ha quedado de pie junto a la puerta.'}`, eran, true);
    },
    'escena.dejar'(ctx, { a }) { if (a === 'musico') acabar(ctx); },
    'obra.estrenada'(ctx, { id }) {
      const { mundo } = ctx, o = mundo.datos.obras.hechas.find((x) => x.id === id), p = mundo.datos.escena.musico.actual;
      if (o?.arte !== 'musico' || !p) return;
      p.ensayo = 0;
      crecer(mundo, p, limitar((o.publico - 30) / 8, -2, 9) * (o.tipo === 'sencillo' ? 1 : 1.7) * Math.sqrt(p.sello ? selloPorId(p.sello.id).alcance : 1));
      if (p.forma === 'banda') p.union = Math.round(limitar(p.union + (o.publico - 45) / 8));
    },
    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) {
      if (origen !== 'musico') return;
      const { mundo, azar } = ctx, p = tuMusica(mundo), quien = sucesoId.split(':')[1]!;
      if (!p || !p.miembros.some((m) => m.id === quien)) return;
      const bien = opcionId === 'ceder' || (opcionId === 'hablar' && azar.ocurre(limitar(0.45 + (caracterDe(mundo, mundo.protagonistaId).atributos.carisma - 40) / 110, 0.2, 0.9)));
      p.union = Math.round(limitar(p.union + (opcionId === 'plantar' ? -14 : bien ? 9 : -6)));
      ctx.emitir('vinculo.cambia', { personaId: quien, cercania: opcionId === 'plantar' ? -12 : bien ? 4 : -4 });
      if (opcionId === 'ceder') ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: -2 });
      if (opcionId === 'plantar' && azar.ocurre(0.45)) { p.miembros = p.miembros.filter((m) => m.id !== quien); return nota(ctx, '{persona} ha dado un portazo y ha dejado la banda. El portazo iba a tiempo.', [quien], true); }
      nota(ctx, opcionId === 'plantar' ? 'Te has plantado delante de {persona}. Se hace lo que dices, con cara larga.' : opcionId === 'ceder' ? 'Has cedido. {persona} te ha guardado el sitio bueno en la furgoneta.' : bien ? 'Lo has hablado con {persona} y habéis terminado tocando.' : 'Lo has hablado con {persona}. Ahora hay dos problemas.', [quien]);
    },
  },
};
