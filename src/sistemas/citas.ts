import { MOMENTOS_CITA, SITIOS_CITA, type Busca, type FotoPerfil } from '../datos/citas';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Persona, Sexo, Sistema } from '../motor/tipos';
import { aparienciaDe } from './apariencia';
import { enPrision, estaPreso } from './ausencia';
import { caracterDe, tieneRasgo } from './caracter';
import { hacer, motivoNoHacer, type Requisitos } from './energia';
import { atrae, crearDesconocido, emparejar } from './familias';
import { aqui } from './lugar';
import { hayNorma, teAfecta } from './normas';
import { consagrar } from './ocupaciones';
import { parejaActual } from './parentesco';
import { archivar } from './pasado';
import { popularidadDe, tieneFama } from './popularidad';
import { sortearSexo } from './personas';
import { encaje } from './preferencias';
import { lejosDeTi } from './residencia';
import { abierta, celos, descubrirAventura, miPareja } from './romance';
import { limitar } from './salud';
import { conSuerte } from './suerte';
import { enMoneda } from './textos';
import { tocar } from './trato';
import { AMIGO, amistades, conPareja, unir, vinculoCon } from './vinculos';

export interface Perfil { busca: Busca; de: number; a: number; foto: FotoPerfil }

declare module '../motor/tipos' {
  interface DatosSistemas {
    citas: {
      perfil: Perfil | null;
      /** Gente que te enseña la aplicación. Solo entran en tu vida si coincidís. */
      ven: string[];
      /** Con quién has coincidido y todavía podéis quedar. */
      coinciden: string[];
      /** De esa gente, a quién conociste en una cita a ciegas y no en la aplicación. */
      ciegas?: string[];
      /** La cita que está pasando ahora. */
      cita: { con: string; sitio: string; puntos: number; usados: string[]; ciegas?: true; /** Le has dicho que tienes pareja. */ sabe?: boolean } | null;
      /** Lo último que ha pasado en la aplicación. */
      aviso: string | null;
    };
  }
  interface Eventos {
    'citas.perfil': { perfil: Perfil | null };
    'citas.buscar': { /** Solo gente famosa. */ famosos?: boolean };
    'citas.responder': { personaId: string; gusta: boolean };
    'citas.quedar': { personaId: string };
    /** Quitar a alguien con quien has coincidido. */
    'citas.borrar': { personaId: string };
    'citas.ciegas': Record<string, never>;
  }
}

export const citasInicial = (): Mundo['datos']['citas'] => ({ perfil: null, ven: [], coinciden: [], cita: null, aviso: null });
const POR_VEZ = 4, TOPE_COINCIDEN = 8;

/** Lo que impide salir con gente nueva. */
function general(mundo: Mundo): string | null {
  const yo = protagonista(mundo);
  return yo.fallecimiento ? 'Esta vida ha terminado' : edadDe(mundo, yo) < 18 ? 'Podrás a los 18 años' : enPrision(mundo) ? 'En prisión no puedes' : teAfecta(mundo, 'salir') || hayNorma(mundo, yo.paisId, 'musica') ? 'Aquí no se permite' : null;
}
/** Tienes pareja y no sabe que quedas con otra gente. */
export const aEscondidas = (mundo: Mundo): boolean => !!parejaActual(mundo, mundo.protagonistaId) && !abierta(mundo) && !mundo.datos.romance.separados;
export const motivoNoApp = (mundo: Mundo): string | null => general(mundo) ?? (teAfecta(mundo, 'internet') ? 'Aquí no hay acceso a internet' : null);
const BUSCAR: Requisitos = { clave: 'citas:buscar', energia: 3, porAnio: Infinity };
export const motivoNoBuscarCita = (mundo: Mundo): string | null => motivoNoApp(mundo) ?? (mundo.datos.citas.perfil ? motivoNoHacer(mundo, BUSCAR) : 'Primero, apúntate a la aplicación');
/** La gente famosa solo se deja ver ante quien también tiene fama. */
export const motivoNoFamosos = (mundo: Mundo): string | null => (tieneFama(mundo) ? motivoNoBuscarCita(mundo) : 'Se abre cuando tengas fama');
/** De qué son famosos: oficio, fama y hasta qué edad. */
const FAMOSOS: [oficio: string, fama: [number, number], hasta: number][] = [['actor', [58, 90], 99], ['musico', [56, 90], 99], ['comico', [46, 62], 99], ['futbolista', [55, 88], 35], ['deportista', [48, 80], 36]];
const QUEDAR = (id: string): Requisitos => ({ clave: `citas:${id}`, porAnio: 3 });
export const motivoNoCita = (mundo: Mundo, id: string): string | null =>
  general(mundo) ?? (conPareja(mundo, id) ? 'Ahora tiene pareja' : lejosDeTi(mundo, id) ? 'Vive demasiado lejos' : estaPreso(mundo, id) ? 'Ahora mismo no puede' : motivoNoHacer(mundo, QUEDAR(id)));
const CIEGAS: Requisitos = { clave: 'citas:ciegas', porAnio: 1 };
export const celestinos = (mundo: Mundo) => amistades(mundo).filter((id) => vinculoCon(mundo, id)!.cercania >= AMIGO && edadDe(mundo, persona(mundo, id)) >= 16 && !lejosDeTi(mundo, id));
export const motivoNoCiegas = (mundo: Mundo): string | null => general(mundo) ?? (aEscondidas(mundo) ? 'Tus amistades saben que tienes pareja' : celestinos(mundo).length ? motivoNoHacer(mundo, CIEGAS) : 'Hace falta una amistad que te la prepare');

/** Alguien libre a quien podrías gustar. No forma parte de tu vida hasta que os conocéis. */
function alguien(ctx: Contexto, de: number, a: number, famoso = false): Persona {
  const { mundo, azar } = ctx, yo = protagonista(mundo), { atraccion } = caracterDe(mundo, yo.id);
  const sexo: Sexo = atraccion === 'ambos' ? sortearSexo(ctx) : atraccion === 'hombres' ? 'hombre' : 'mujer', edad = azar.entero(Math.max(18, de), Math.max(18, de, a));
  const p = crearDesconocido(ctx, yo, edad, sexo, true);
  if (!atrae(mundo, p.id, yo)) caracterDe(mundo, p.id).atraccion = yo.sexo === 'hombre' ? 'hombres' : 'mujeres';
  if (famoso) {
    const [oficio, [min, max]] = azar.elegir(FAMOSOS.filter((f) => edad <= f[2]));
    consagrar(ctx, p.id, oficio);
    mundo.datos.popularidad.de[p.id] = azar.entero(min, max);
  }
  return p;
}
/** Lo probable que es que también le gustes. Lo normal es que no: hasta a la persona más guapa la descartan muchas veces. */
export function probabilidadGustar(mundo: Mundo, id: string): number {
  const yo = protagonista(mundo), { perfil } = mundo.datos.citas, dif = Math.abs(edadDe(mundo, yo) - edadDe(mundo, persona(mundo, id)));
  return limitar(0.24 + (aparienciaDe(mundo, yo.id) - 50) / 200 + encaje(mundo, yo.id, id) / 250 + (perfil?.foto === 'favorecida' ? 0.08 : 0) + popularidadDe(mundo) / 600 - Math.max(0, popularidadDe(mundo, id) - popularidadDe(mundo) - 10) / 150 - Math.max(0, dif - 6) * 0.02 - Math.max(0, aparienciaDe(mundo, id) - aparienciaDe(mundo, yo.id) - 15) / 150, 0.04, 0.6);
}
/** Con quién puedes quedar: sin la aplicación, solo quien conociste en una cita a ciegas. */
export const conQuienQuedar = (mundo: Mundo): string[] => { const { perfil, coinciden, ciegas } = mundo.datos.citas; return perfil ? coinciden : coinciden.filter((id) => ciegas?.includes(id)); };
function quitar(mundo: Mundo, id: string) {
  const d = mundo.datos.citas;
  d.coinciden = d.coinciden.filter((x) => x !== id);
  if (d.ciegas) d.ciegas = d.ciegas.filter((x) => x !== id);
}
/** Sale de la lista y de tu vida, salvo que ya seáis amigos o tengáis algo. */
function borrar(ctx: Contexto, id: string) {
  quitar(ctx.mundo, id);
  const v = vinculoCon(ctx.mundo, id);
  if (v && ctx.mundo.personas[id] && v.cercania < AMIGO) archivar(ctx, id);
}
/** Sin la aplicación no queda nada de lo que hubo en ella. */
function vaciar(ctx: Contexto) { const siguen = conQuienQuedar(ctx.mundo); for (const id of [...ctx.mundo.datos.citas.coinciden]) if (!siguen.includes(id)) borrar(ctx, id); }
function limpiar(ctx: Contexto) {
  const d = ctx.mundo.datos.citas, sobran = d.ven;
  d.ven = [];
  for (const id of sobran) if (ctx.mundo.personas[id] && !vinculoCon(ctx.mundo, id)) ctx.olvidar(id);
}

/** Con pareja en casa, lo primero es si lo dices o te lo callas. */
function sincerarse(ctx: Contexto, con: string) {
  const { mundo } = ctx, { nombre } = persona(mundo, con), mia = persona(mundo, miPareja(mundo)!.id).nombre, visto = mundo.datos.romance.tuya?.con === con;
  if (visto) return elegirSitio(ctx, con, false, true);
  mundo.datos.citas.cita = { con, sitio: '', puntos: 0, usados: [] };
  ctx.emitir('decision.plantear', { origen: 'citas', sucesoId: 'verdad', personaId: con, espera: true, texto: `Has quedado con ${nombre}. ${mia} cree que has salido con gente del trabajo. ¿Le dices a ${nombre} que tienes pareja?`,
    opciones: [{ id: 'decir', texto: 'Decirle que tienes pareja', detalle: 'Puede que no quiera seguir' }, { id: 'callar', texto: 'No decir nada', detalle: 'Si se entera, se acabó' }, { id: 'anular', texto: 'Anular la cita' }] });
}
function elegirSitio(ctx: Contexto, con: string, ciegas = false, sabe?: boolean) {
  const { mundo } = ctx, p = persona(mundo, con), tuyo = mundo.datos.dinero.efectivo;
  mundo.datos.citas.cita = { con, sitio: '', puntos: 0, usados: [], ...(ciegas && { ciegas: true as const }), ...(sabe !== undefined && { sabe }) };
  ctx.emitir('decision.plantear', {
    origen: 'citas', sucesoId: 'sitio', personaId: con, espera: true, texto: ciegas ? `Tu cita a ciegas se llama ${p.nombre} y tiene ${edadDe(mundo, p)} años. ¿Adónde vais?` : `Has quedado con ${p.nombre}. ¿Adónde vais?`,
    opciones: SITIOS_CITA.map((s) => { const coste = aqui(mundo, s.coste); return { id: s.id, texto: s.nombre, detalle: `${s.detalle}. ${coste ? enMoneda(mundo, coste) : 'Gratis'}`, ...(coste > 0 && coste > tuyo && { no: 'No te llega el dinero' }) }; }),
  });
}
function momento(ctx: Contexto, antes: string) {
  const { mundo, azar } = ctx, c = mundo.datos.citas.cita!, m = azar.elegir(MOMENTOS_CITA.filter((x) => !c.usados.includes(x.id)));
  c.usados.push(m.id);
  ctx.emitir('decision.plantear', { origen: 'citas', sucesoId: `momento:${m.id}`, personaId: c.con, espera: true, texto: `${antes} ${m.texto}`, opciones: m.opciones.map((o) => ({ id: o.id, texto: o.texto })) });
}
const generar = (texto: string, p: Persona) => texto.replace(/<([^|>]*)\|([^>]*)>/g, (_, o: string, a: string) => (p.sexo === 'hombre' ? o : a));

export const citas: Sistema = {
  id: 'citas',
  propio: true,

  iniciar: ({ mundo }) => void (mundo.datos.citas = citasInicial()),
  olvida({ mundo }, id) {
    const d = mundo.datos.citas;
    d.ven = d.ven.filter((x) => x !== id); quitar(mundo, id);
    if (d.cita?.con === id) d.cita = null;
  },

  anual(ctx) {
    const { mundo } = ctx, d = mundo.datos.citas;
    limpiar(ctx);
    d.aviso = null; d.cita = null;
    vaciar(ctx);
    d.coinciden = d.coinciden.filter((id) => mundo.personas[id] && !persona(mundo, id).fallecimiento && vinculoCon(mundo, id) && !conPareja(mundo, id));
  },

  escucha: {
    'pareja.empieza'(ctx, { a, b }) {
      if (![a, b].includes(ctx.mundo.protagonistaId)) return;
      limpiar(ctx);
      ctx.mundo.datos.citas.coinciden = [];
      delete ctx.mundo.datos.citas.ciegas;
    },

    'citas.perfil'(ctx, { perfil }) {
      const { mundo } = ctx, motivo = perfil && motivoNoApp(mundo);
      if (motivo) throw new Error(motivo);
      if (perfil && !(perfil.de >= 18 && perfil.a >= perfil.de)) throw new Error('Revisa las edades');
      limpiar(ctx);
      mundo.datos.citas.perfil = perfil;
      vaciar(ctx);
      mundo.datos.citas.aviso = perfil ? 'Ya estás dentro. Mira quién hay.' : null;
    },

    'citas.buscar'(ctx, { famosos = false }) {
      const { mundo } = ctx, d = mundo.datos.citas, motivo = famosos ? motivoNoFamosos(mundo) : motivoNoBuscarCita(mundo);
      if (motivo) throw new Error(motivo);
      hacer(ctx, BUSCAR);
      limpiar(ctx);
      d.aviso = null;
      d.ven = Array.from({ length: POR_VEZ }, () => alguien(ctx, d.perfil!.de, d.perfil!.a, famosos).id);
    },

    'citas.responder'(ctx, { personaId: id, gusta }) {
      const { mundo, azar } = ctx, d = mundo.datos.citas, motivo = motivoNoApp(mundo) ?? (d.ven.includes(id) ? null : 'Ya no está disponible');
      if (motivo) throw new Error(motivo);
      const { nombre } = persona(mundo, id);
      if (gusta && azar.ocurre(conSuerte(mundo, probabilidadGustar(mundo, id)))) {
        d.ven = d.ven.filter((x) => x !== id);
        const v = unir(ctx, id, 20);
        v.quimica = limitar(Math.max(v.quimica, 35) + encaje(mundo, mundo.protagonistaId, id) / 3);
        d.coinciden = [id, ...d.coinciden].slice(0, TOPE_COINCIDEN);
        d.aviso = `${nombre} también te ha elegido. Ya podéis quedar.`;
        ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 2 });
        return ctx.emitir('diario.anotar', { texto: 'Has coincidido con {persona} en la aplicación de citas. Habéis hablado hasta las dos.', tipo: 'amor', personas: [id], menor: true });
      }
      d.aviso = gusta ? `${nombre} no te ha elegido. Pasa, y no dice nada de ti.` : null;
      ctx.olvidar(id);
    },

    'citas.quedar'(ctx, { personaId: id }) {
      const { mundo } = ctx, motivo = mundo.datos.citas.coinciden.includes(id) ? motivoNoCita(mundo, id) : 'No es posible';
      if (motivo) throw new Error(motivo);
      hacer(ctx, QUEDAR(id));
      return aEscondidas(mundo) ? sincerarse(ctx, id) : elegirSitio(ctx, id);
    },

    'citas.borrar'(ctx, { personaId: id }) {
      const { mundo } = ctx, d = mundo.datos.citas;
      if (!d.coinciden.includes(id)) throw new Error('Ya no está en tu lista');
      if (d.cita?.con === id) throw new Error('Antes tienes que terminar la cita');
      const { nombre } = persona(mundo, id);
      borrar(ctx, id);
      d.aviso = `Has borrado a ${nombre}. Ya no puede escribirte.`;
    },

    'citas.ciegas'(ctx) {
      const { mundo, azar } = ctx, motivo = motivoNoCiegas(mundo);
      if (motivo) throw new Error(motivo);
      hacer(ctx, CIEGAS);
      const amigo = azar.elegir(celestinos(mundo)), edad = edadDe(mundo, protagonista(mundo)), margen = edad < 30 ? 4 : 8, p = alguien(ctx, edad - margen, edad + margen);
      const v = unir(ctx, p.id, 14);
      v.quimica = limitar(30 + encaje(mundo, mundo.protagonistaId, p.id) / 2 + azar.entero(-10, 15));
      ctx.emitir('vinculo.cambia', { personaId: amigo, cercania: 3, suceso: true });
      ctx.emitir('diario.anotar', { texto: `${persona(mundo, amigo).nombre} te ha preparado una cita a ciegas. Solo te ha dicho que «os vais a caer bien».`, tipo: 'amor', personas: [amigo], menor: true });
      elegirSitio(ctx, p.id, true);
    },

    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) {
      const { mundo, azar } = ctx, d = mundo.datos.citas, c = d.cita;
      if (origen !== 'citas' || !c) return;
      const yo = protagonista(mundo), v = vinculoCon(mundo, c.con), p = mundo.personas[c.con];
      if (!v || !p || p.fallecimiento) { d.cita = null; return; }
      const es = (lista: string[]) => lista.filter((r) => tieneRasgo(mundo, c.con, r)).length;
      if (sucesoId === 'verdad') {
        if (opcionId === 'anular') { d.cita = null; ctx.emitir('vinculo.cambia', { personaId: c.con, cercania: -4 }); return ctx.emitir('diario.anotar', { texto: 'Has anulado la cita con {persona}. Has dicho que te había surgido algo, y es verdad: una pareja.', tipo: 'amor', personas: [c.con], menor: true }); }
        if (opcionId === 'decir' && !azar.ocurre(limitar(0.42 + (v.quimica - 40) / 130 + es(['impulsivo', 'egoista']) * 0.15 - es(['leal', 'responsable']) * 0.18, 0.08, 0.88))) {
          d.cita = null; quitar(mundo, c.con);
          ctx.emitir('vinculo.cambia', { personaId: c.con, cercania: -8 });
          return ctx.emitir('diario.anotar', { texto: 'Le has dicho a {persona} que tienes pareja. Te ha dado las gracias por decirlo y no ha querido quedar.', tipo: 'amor', personas: [c.con] });
        }
        return elegirSitio(ctx, c.con, false, opcionId === 'decir');
      }
      if (sucesoId === 'sitio') {
        const s = SITIOS_CITA.find((x) => x.id === opcionId)!, coste = aqui(mundo, s.coste);
        if (coste) ctx.emitir('dinero.mueve', { concepto: 'Citas', importe: -coste });
        c.sitio = s.id;
        c.puntos += es(s.gusta) * 1.2 - es(s.aburre) * 1.2 + (d.perfil?.foto === 'favorecida' && !c.ciegas && v.cercania <= 24 ? -0.7 : 0);
        return momento(ctx, `${s.texto.replace('{ciudad}', 'la ciudad')}. ${c.puntos > 0.5 ? `A ${p.nombre} le ha encantado el plan.` : c.puntos < -0.5 ? `${p.nombre} pone buena cara, pero no es su plan ideal.` : 'De momento, bien.'}`);
      }
      const [que, id] = sucesoId.split(':');
      if (que === 'momento') {
        const o = MOMENTOS_CITA.find((m) => m.id === id)!.opciones.find((x) => x.id === opcionId)!;
        const bien = azar.ocurre(conSuerte(mundo, limitar(0.55 + (caracterDe(mundo, yo.id).atributos[o.mira] - 50) / 130 + es(o.gusta) * 0.2 - es(o.molesta) * 0.25, 0.08, 0.95)));
        c.puntos += bien ? 1.6 : -1.4;
        ctx.emitir('persona.aprende', { personaId: yo.id, atributos: { carisma: 0.3 } });
        const texto = generar(bien ? o.bien : o.mal, p);
        if (c.usados.length < 2) return momento(ctx, texto);
        const como = c.puntos >= 2.4 ? 'No os queríais ir.' : c.puntos >= 0 ? 'Ha estado bien.' : 'Ha sido una noche larga.';
        return ctx.emitir('decision.plantear', { origen: 'citas', sucesoId: 'final', personaId: c.con, espera: true, texto: `${texto} ${como} Es hora de despediros.`, opciones: [{ id: 'otra', texto: 'Proponerle otra cita' }, ...(!parejaActual(mundo, yo.id) ? [{ id: 'salir', texto: `Pedirle salir a ${p.nombre}` }] : aEscondidas(mundo) && !mundo.datos.romance.tuya ? [{ id: 'aventura', texto: `Empezar algo con ${p.nombre}`, detalle: 'Sería una aventura' }] : []), { id: 'amistad', texto: 'Quedar como amigos' }, { id: 'nada', texto: 'Dar las gracias y no volver a quedar' }] });
      }
      if (que !== 'final') return;
      d.cita = null;
      const { puntos } = c, gusto = limitar(0.42 + puntos * 0.13 + (v.quimica - 45) / 160, 0.04, 0.95), quiere = atrae(mundo, c.con, yo);
      const cierra = (texto: string, felicidad: number, cercania: number, tipo: 'amor' | 'amistad' = 'amor') => {
        if (cercania) ctx.emitir('vinculo.cambia', { personaId: c.con, cercania, suceso: true });
        ctx.emitir('persona.efecto', { personaId: yo.id, felicidad });
        ctx.emitir('persona.efecto', { personaId: c.con, felicidad: Math.round(puntos) });
        ctx.emitir('diario.anotar', { texto, tipo, personas: [c.con] });
      };
      v.quimica = limitar(v.quimica + puntos * 4);
      const fuera = () => quitar(mundo, c.con), sigue = () => { if (d.coinciden.includes(c.con)) return; d.coinciden = [c.con, ...d.coinciden].slice(0, TOPE_COINCIDEN); if (c.ciegas) d.ciegas = [c.con, ...(d.ciegas ?? [])]; };
      if (aEscondidas(mundo)) {
        // Callarlo tiene un precio, y alguien puede haberos visto.
        if (c.sabe === false && azar.ocurre(0.14)) { fuera(); return cierra('{persona} ha visto en tu móvil una foto con tu pareja. Se ha levantado de la mesa y se ha ido.', -6, -20); }
        const pillada = () => { if (azar.ocurre(conSuerte(mundo, limitar(0.07 * celos(mundo, miPareja(mundo)!.id), 0.03, 0.2), -0.1))) descubrirAventura(ctx, c.con, `{persona} se ha enterado de que has estado cenando con ${p.nombre}. Os ha visto alguien que os conoce.`, 0.08); };
        if (opcionId === 'aventura') {
          if (!quiere || !azar.ocurre(conSuerte(mundo, limitar(gusto - 0.05, 0.05, 0.92)))) { fuera(); return cierra('Le has propuesto a {persona} seguir viéndoos a escondidas. Ha dicho que no quiere ser el secreto de nadie.', -4, -6); }
          mundo.datos.romance.tuya = { con: c.con, desde: mundo.anio };
          tocar(v.trato, { intimidad: 8 });
          cierra('Has empezado algo con {persona}. En casa has dicho que había mucho tráfico.', 6, 16);
          return pillada();
        }
        if (opcionId === 'otra') pillada();
      }
      if (opcionId === 'nada') { fuera(); return cierra('Has tenido una cita con {persona}. Os habéis dado las gracias en la puerta y no habéis vuelto a escribiros.', -1, -8); }
      if (opcionId === 'amistad') { fuera(); return cierra('La cita con {persona} no era para eso, pero os habéis caído de maravilla. Habéis quedado como amigos.', 4, puntos > 0 ? 18 : 8, 'amistad'); }
      if (opcionId === 'otra') {
        if (quiere && azar.ocurre(conSuerte(mundo, Math.min(0.97, gusto + 0.2)))) { sigue(); return cierra(azar.elegir(['Buena cita con {persona}. Habéis quedado en repetir, y no era por educación.', 'Has vuelto a casa andando después de tu cita con {persona}. Podías haber ido más rápido, pero no querías.']), 6, 12 + Math.max(0, puntos) * 2); }
        fuera(); return cierra('Le has propuesto a {persona} veros otro día. Te ha dicho que lo ha pasado bien y que prefiere dejarlo ahí.', -4, -2);
      }
      if (quiere && azar.ocurre(conSuerte(mundo, limitar(gusto - 0.2 + v.cercania / 220, 0.03, 0.92))) && !parejaActual(mundo, yo.id)) {
        emparejar(ctx, yo.id, c.con);
        delete v.vida;
        v.cercania = v.maxima = Math.max(v.cercania, 52);
        tocar(v.trato, { confianza: 6, intimidad: 8 });
        ctx.emitir('diario.anotar', { texto: 'Le has pedido salir a {persona} en la puerta de su casa. Ha dicho que sí y se ha equivocado de llave dos veces.', importante: true, tipo: 'amor', personas: [c.con] });
        return ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: 14 });
      }
      cierra(puntos >= 1 && quiere ? 'Le has pedido salir a {persona}. Dice que va muy deprisa, pero que le ha gustado que se lo pidieras.' : 'Le has pedido salir a {persona}. Ha buscado las palabras un buen rato para decir que no.', -4, puntos >= 1 ? 3 : -5);
      if (!(puntos >= 1 && quiere)) fuera();
      else sigue();
    },
  },
};
