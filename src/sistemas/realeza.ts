/** La familia real: nacer en ella o entrar por matrimonio, hacer actos, esperar turno, reinar y dejarlo. Quién es quién lo lee `corona`. */
import { ACTOS, CASAS_REALES, LANCES_REALES, NOMBRES_REALES, REALEZA, tieneCorona, tituloMonarca, type Acto } from '../datos/realeza';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sexo, Sistema } from '../motor/tipos';
import { enFilas, enFuga, enPrision } from './ausencia';
import { tuProfesion } from './autonomo';
import { caracterDe } from './caracter';
import { deSangre, descendencia, esPersona, esReal, lineasReales, lugarEnLinea, rangoReal, reinas, sucesion, tituloReal, type CasaReal, type Lejano, type Puesto } from './corona';
import { servicioDe } from './ejercito';
import { hacer, motivoNoHacer, type Requisitos } from './energia';
import { crearDesconocido } from './familias';
import { elegirLance, plantearLance, resolverLance } from './lances';
import { redondo, renta } from './lugar';
import { limitar } from './salud';
import { conSuerte } from './suerte';
import { miPareja } from './romance';
import { unir, vinculoCon } from './vinculos';

declare module '../motor/tipos' {
  interface Eventos {
    'realeza.acto': { acto: Acto };
    /** Una gala a la que va la familia real, sin ser de ella. */
    'realeza.gala': Record<string, never>;
    'realeza.abdicar': Record<string, never>;
    /** Dejar la familia real para siempre. */
    'realeza.dejar': Record<string, never>;
  }
  interface OpcionesVida {
    /** Nacer en la familia real, donde la hay. */
    realeza?: boolean;
  }
}

export const realezaInicial = (): Mundo['datos']['realeza'] => ({ casa: null, renuncias: [], fuera: false, reinas: null, popularidad: 60, boda: null, vistas: {}, ultimo: '', condena: null, abolida: null });
const datos = (mundo: Mundo) => mundo.datos.realeza;
export { tituloReal };

/** Siempre la misma casa en la misma partida y país. */
export const nombreCasa = (mundo: Mundo, paisId = protagonista(mundo).paisId) => CASAS_REALES[(Math.abs(mundo.semilla) + paisId.charCodeAt(0) * 31 + paisId.charCodeAt(1)) % CASAS_REALES.length]!;
/** Si aquí se puede saber algo de una familia real: la tuya o la del país. */
export const hayRealeza = (mundo: Mundo) => !!datos(mundo).casa || (datos(mundo).abolida === null && tieneCorona(protagonista(mundo).paisId));
export const nombreEnLinea = (mundo: Mundo, x: Puesto) => (esPersona(x) ? persona(mundo, x.id).nombre : x.nombre);
const clave = (x: Puesto | undefined) => (!x ? '' : esPersona(x) ? x.id : `${x.nombre}:${x.nacio}`);
const titulo = (mundo: Mundo, x: Puesto, c: CasaReal) => tituloMonarca(c.paisId, (esPersona(x) ? persona(mundo, x.id).sexo : x.sexo) === 'hombre');

const general = (mundo: Mundo): string | null => (enFuga(mundo) ? 'Te están buscando' : enFilas(mundo) ? 'Estás haciendo el servicio militar' : null);
export const reqActo = (mundo: Mundo, acto: Acto): Requisitos => { const f = ACTOS[acto]; return { clave: `realeza:${acto}`, energia: f.energia, porAnio: 1, edad: [f.edad ?? REALEZA.actos, 90], ...(f.coste && { coste: redondo(renta(mundo, f.coste)) }) }; };
export function motivoNoActo(mundo: Mundo, acto: Acto): string | null {
  const c = datos(mundo).casa;
  return !esReal(mundo) ? 'No eres de la familia real' : c!.paisId !== protagonista(mundo).paisId ? 'Los actos son en el país de la familia' : general(mundo) ?? motivoNoHacer(mundo, reqActo(mundo, acto));
}
export const costeActo = (mundo: Mundo, acto: Acto) => reqActo(mundo, acto).coste ?? 0;
const GALA = (mundo: Mundo): Requisitos => ({ clave: 'realeza:gala', energia: REALEZA.gala.energia, porAnio: 1, edad: [18, 70], coste: redondo(renta(mundo, REALEZA.gala.coste)) });
export const costeGala = (mundo: Mundo) => GALA(mundo).coste!;
export const motivoNoGala = (mundo: Mundo): string | null => (esReal(mundo) ? 'Ya eres de la familia' : general(mundo) ?? motivoNoHacer(mundo, GALA(mundo)));
export const motivoNoAbdicar = (mundo: Mundo): string | null => (protagonista(mundo).fallecimiento ? 'Esta vida ha terminado' : !reinas(mundo) ? 'No reinas' : null);
export const motivoNoDejar = (mundo: Mundo): string | null =>
  protagonista(mundo).fallecimiento ? 'Esta vida ha terminado' : !esReal(mundo) ? 'No eres de la familia real' : reinas(mundo) ? 'Antes tienes que abdicar' : edadDe(mundo, protagonista(mundo)) < 18 ? 'Podrás a los 18 años' : null;

const querer = (mundo: Mundo, puntos: number) => { const d = datos(mundo); d.popularidad = Math.round(limitar(d.popularidad + puntos) * 10) / 10; };
/** Hermanos mayores y quien reina, cuando la familia no se conoce entera. */
function lejanos(ctx: Contexto, nacio: number): Lejano[] {
  const { azar, mundo } = ctx, sexo = (): Sexo => (azar.ocurre(0.5) ? 'hombre' : 'mujer'), usados = new Set<string>();
  const uno = (anio: number): Lejano => { const s = sexo(), libres = NOMBRES_REALES[s].filter((n) => !usados.has(n)), nombre = azar.elegir(libres); usados.add(nombre); return { nombre, sexo: s, nacio: anio }; };
  const monarca = uno(Math.max(mundo.anio - 82, nacio - azar.entero(27, 38)));
  const hermanos = Array.from({ length: azar.elegirPorPeso([{ peso: 35, n: 0 }, { peso: 40, n: 1 }, { peso: 25, n: 2 }]).n }, (_, i) => uno(nacio - 2 - i * 3)).reverse();
  return [monarca, ...hermanos];
}
function conocerRealeza(ctx: Contexto) {
  const { mundo, azar } = ctx, d = datos(mundo), yo = protagonista(mundo), edad = edadDe(mundo, yo), mio = caracterDe(mundo, yo.id).atraccion;
  const sexo: Sexo = mio === 'ambos' ? (azar.ocurre(0.5) ? 'hombre' : 'mujer') : mio === 'hombres' ? 'hombre' : 'mujer';
  const p = crearDesconocido(ctx, yo, Math.max(18, edad + azar.entero(-4, 4)), sexo), suyo = caracterDe(mundo, p.id);
  if (suyo.atraccion !== 'ambos') suyo.atraccion = yo.sexo === 'hombre' ? 'hombres' : 'mujeres';
  unir(ctx, p.id, 34);
  vinculoCon(mundo, p.id)!.vida = { pareja: false, hijos: 0 };
  Object.assign(d, { casa: { paisId: yo.paisId, nombre: nombreCasa(mundo), raiz: p.id, delante: lejanos(ctx, p.nacimiento.anio), abuelos: false }, fuera: false, renuncias: [], popularidad: 58 });
  d.ultimo = clave(sucesion(mundo)[0]);
  ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: 6 });
  ctx.emitir('diario.anotar', { texto: `Has pasado media gala hablando con {persona} de lo mala que estaba la sopa. Luego te han dicho que es ${p.sexo === 'hombre' ? 'príncipe' : 'princesa'} de la Casa de ${d.casa!.nombre}.`, importante: true, personas: [p.id], tipo: 'amistad' });
}

function empezarReinado(ctx: Contexto) {
  const { mundo } = ctx, d = datos(mundo), yo = protagonista(mundo);
  d.reinas = mundo.anio;
  querer(mundo, 10);
  ctx.emitir('trabajo.deja', {});
  if (tuProfesion(mundo)) ctx.emitir('autonomo.cerrar', {});
  ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: 10 });
  ctx.emitir('diario.anotar', { texto: `Ya eres ${tituloReal(mundo)!.toLowerCase()}. La corona pesa más de lo que parece en las fotos.`, importante: true });
}
function dejarTrono(ctx: Contexto, texto: string, felicidad: number) {
  const { mundo } = ctx, d = datos(mundo), yo = mundo.protagonistaId;
  d.reinas = null;
  if (!d.renuncias.includes(yo)) d.renuncias.push(yo);
  const sigue = sucesion(mundo)[0];
  d.ultimo = clave(sigue);
  ctx.emitir('persona.efecto', { personaId: yo, felicidad });
  ctx.emitir('diario.anotar', { texto: `${texto}${sigue ? ` Ahora le toca a ${nombreEnLinea(mundo, sigue)}.` : ''}`, importante: true });
}
/** La vida de quienes no conoces: envejecen, faltan y tienen hijos. */
function pasarAnio(ctx: Contexto, c: CasaReal) {
  const { mundo, azar } = ctx, usados = new Set(c.delante.map((x) => x.nombre)), siguen: Lejano[] = [];
  for (const [i, x] of c.delante.entries()) {
    const edad = mundo.anio - x.nacio;
    if (azar.ocurre(Math.min(0.6, 0.0015 * 1.1 ** Math.max(0, edad - 38)))) continue;
    siguen.push(x);
    const sexo: Sexo = azar.ocurre(0.5) ? 'hombre' : 'mujer', libres = NOMBRES_REALES[sexo].filter((n) => !usados.has(n));
    if (i > 0 && edad >= 25 && edad <= 41 && c.delante.length + siguen.length < 12 && libres.length && azar.ocurre(0.07)) { const nombre = azar.elegir(libres); usados.add(nombre); siguen.push({ nombre, sexo, nacio: mundo.anio }); }
  }
  c.delante = siguen;
}

function cambioDeTrono(ctx: Contexto, c: CasaReal) {
  const { mundo } = ctx, d = datos(mundo), primero = sucesion(mundo)[0], ahora = clave(primero), yo = protagonista(mundo);
  if (ahora === d.ultimo) return;
  const habia = !!d.ultimo;
  d.ultimo = ahora;
  if (!primero || !habia) return;
  if (esPersona(primero) && primero.id === c.raiz) c.abuelos = true;
  if (esPersona(primero) && primero.id === yo.id) return;
  const suyo = esPersona(primero) && rangoReal(mundo) === 'consorte';
  ctx.emitir('diario.anotar', {
    texto: `La corona cambia de manos: ${esPersona(primero) ? '{persona}' : primero.nombre} es ${esPersona(primero) && edadDe(mundo, persona(mundo, primero.id)) < REALEZA.reinar ? 'quien hereda, con una regencia hasta que sea mayor de edad' : titulo(mundo, primero, c).toLowerCase()}.${suyo ? ' Y tú, a su lado, a un paso exacto por detrás.' : ''}`,
    importante: esReal(mundo), tipo: 'familia', ...(esPersona(primero) && { personas: [primero.id] }),
  });
}
function ofrecerTrono(ctx: Contexto, c: CasaReal) {
  const { mundo } = ctx, yo = protagonista(mundo), t = tituloMonarca(c.paisId, yo.sexo === 'hombre').toLowerCase();
  const fuera = yo.paisId !== c.paisId ? 'Tienes que vivir en el país' : mundo.datos.politica.cargo ? 'Antes tienes que dejar tu cargo político' : servicioDe(mundo) ? 'Antes tienes que dejar el ejército' : general(mundo);
  ctx.emitir('decision.plantear', {
    origen: 'realeza', sucesoId: 'trono', espera: true, texto: `Te toca reinar. El país espera saber si vas a ser ${t}.`,
    opciones: [
      { id: 'aceptar', texto: 'Aceptar la corona', detalle: 'Dejarás tu trabajo. Los actos y los escándalos pesarán más', ...(fuera && { no: fuera }) },
      { id: 'esperar', texto: 'Pedir un año', detalle: 'Habrá una regencia, y no gustará a todos' },
      { id: 'renunciar', texto: 'Renunciar', detalle: 'Pasará a la siguiente persona, para siempre' },
    ],
  });
}
/** Con la gente en contra, el país puede votar si quiere seguir teniendo corona. */
function votar(ctx: Contexto) {
  const { mundo, azar } = ctx, d = datos(mundo), yo = mundo.protagonistaId;
  if (azar.ocurre(conSuerte(mundo, 0.4 + d.popularidad / 60))) {
    querer(mundo, 15);
    return ctx.emitir('diario.anotar', { texto: 'El país ha votado si quiere seguir teniendo corona. Ha salido que sí por muy poco. Has contado los votos dos veces.', importante: true });
  }
  Object.assign(d, { reinas: null, casa: null, abolida: mundo.anio, ultimo: '' });
  ctx.emitir('persona.efecto', { personaId: yo, felicidad: -18 });
  ctx.emitir('diario.anotar', { texto: 'El país ha votado y ya no quiere tener corona. Te han dado tres semanas para vaciar el palacio y no sabías que había tantas sillas.', importante: true });
}

export const realeza: Sistema = {
  id: 'realeza',
  iniciar: ({ mundo }) => void (mundo.datos.realeza = realezaInicial()),

  poblar(ctx, opciones) {
    const { mundo, azar } = ctx, yo = protagonista(mundo), d = datos(mundo);
    if (!opciones.realeza || !tieneCorona(yo.paisId)) return;
    const suyo = persona(mundo, azar.elegir(yo.progenitores)), abuelos = suyo.progenitores.map((id) => persona(mundo, id));
    const raiz = abuelos.find((x) => !x.fallecimiento) ?? abuelos[0] ?? suyo;
    d.casa = { paisId: yo.paisId, nombre: nombreCasa(mundo), raiz: raiz.id, delante: [], abuelos: true };
    d.popularidad = 66;
    d.ultimo = clave(sucesion(mundo)[0]);
    const n = lugarEnLinea(mundo);
    ctx.emitir('diario.anotar', { texto: `Has llegado a la Casa de ${d.casa.nombre}, la familia real. ${n === 1 ? 'Nadie va delante de ti para heredar la corona' : n === 2 ? 'Solo hay una persona delante de ti para heredar la corona' : `Hay ${n - 1} personas delante de ti para heredar la corona`}.`, importante: true, tipo: 'familia' });
  },

  olvida({ mundo }, id) {
    const d = datos(mundo);
    d.renuncias = d.renuncias.filter((x) => x !== id);
    if (d.casa?.raiz === id && !d.casa.abuelos && !esReal(mundo) && !descendencia(mundo, id).some((x) => x !== id && mundo.personas[x])) d.casa = null;
  },

  /** Los hijos siguen siendo de la familia, salvo que quien se ha ido la dejara. */
  continua({ mundo }) {
    const d = datos(mundo);
    if (d.fuera) d.casa = null;
    Object.assign(d, { fuera: false, reinas: null, boda: null, vistas: {}, condena: null, popularidad: Math.round((d.popularidad + 60) / 2) });
  },

  anual(ctx) {
    const { mundo, azar } = ctx, d = datos(mundo), yo = protagonista(mundo), edad = edadDe(mundo, yo);
    if (!d.casa) return;
    pasarAnio(ctx, d.casa);
    cambioDeTrono(ctx, d.casa);
    if (yo.fallecimiento || !esReal(mundo)) return;
    for (const l of lineasReales(mundo)) ctx.emitir('dinero.mueve', l);
    const { condena } = mundo.datos.justicia;
    if (condena && d.condena !== condena.hasta) {
      d.condena = condena.hasta;
      querer(mundo, -35);
      ctx.emitir('diario.anotar', { texto: 'Tu condena ha abierto todos los informativos. En palacio han descolgado tu retrato «para limpiarlo».', importante: true });
      if (reinas(mundo)) dejarTrono(ctx, 'Desde prisión no se puede reinar. Has firmado la abdicación en la sala de visitas.', -12);
    }
    // La gente olvida: lo muy bueno y lo muy malo se van suavizando.
    querer(mundo, (50 - d.popularidad) * (reinas(mundo) ? 0.1 : 0.06) - (edad >= 18 ? 1 : 0));
    if (reinas(mundo)) {
      ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: d.popularidad >= 65 ? 3 : d.popularidad < 30 ? -5 : 0 });
      if (d.popularidad < REALEZA.peligro && azar.ocurre(REALEZA.votacion)) return votar(ctx);
    }
    if (enPrision(mundo) || general(mundo)) return;
    if (!reinas(mundo) && lugarEnLinea(mundo) === 0 && edad >= REALEZA.reinar) return ofrecerTrono(ctx, d.casa);
    if (edad < 6 || yo.paisId !== d.casa.paisId || !azar.ocurre(REALEZA.escena)) return;
    const l = elegirLance(ctx, LANCES_REALES, d.vistas, (x) => (x.con === 'menor' ? edad < 18 : edad >= 18 && (x.con !== 'rey' || reinas(mundo))));
    if (l) plantearLance(ctx, 'realeza', l);
  },

  escucha: {
    'realeza.acto'(ctx, { acto }) {
      const { mundo, azar } = ctx, motivo = motivoNoActo(mundo, acto), f = ACTOS[acto];
      if (motivo) throw new Error(motivo);
      hacer(ctx, reqActo(mundo, acto));
      if (f.coste) ctx.emitir('dinero.mueve', { concepto: 'Actos y causas', importe: -costeActo(mundo, acto) });
      const [atributo, dificultad] = f.prueba, sale = azar.ocurre(conSuerte(mundo, limitar(0.62 + (caracterDe(mundo, mundo.protagonistaId).atributos[atributo] - dificultad) / 100, 0.15, 0.94)));
      const [popular, felicidad, textos] = sale ? f.bien : f.mal;
      querer(mundo, popular);
      ctx.emitir('persona.aprende', { personaId: mundo.protagonistaId, atributos: { [atributo]: 0.5 } });
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad });
      ctx.emitir('diario.anotar', { texto: azar.elegir(textos) });
    },
    'realeza.gala'(ctx) {
      const { mundo, azar } = ctx, motivo = motivoNoGala(mundo), d = datos(mundo), yo = protagonista(mundo);
      if (motivo || !hayRealeza(mundo)) throw new Error(motivo ?? 'Aquí no hay familia real');
      hacer(ctx, GALA(mundo));
      ctx.emitir('dinero.mueve', { concepto: 'Gala benéfica', importe: -costeGala(mundo) });
      const { carisma } = caracterDe(mundo, yo.id).atributos;
      if (!d.casa && !miPareja(mundo) && azar.ocurre(conSuerte(mundo, limitar(0.05 + (carisma - 40) / 350 + (mundo.datos.popularidad.de[yo.id] ?? 0) / 400, 0.03, 0.4)))) return conocerRealeza(ctx);
      ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: 3 });
      ctx.emitir('diario.anotar', { texto: azar.elegir(['En la gala has saludado a la familia real desde lejos. Una mano se ha movido, puede que por ti.', 'La gala ha sido preciosa y los canapés, diminutos. Has cenado otra vez al llegar a casa.', 'Has pasado la gala al lado de un señor que coleccionaba relojes de arena. La familia real se ha ido pronto.']), menor: true });
    },
    'realeza.abdicar'(ctx) {
      const motivo = motivoNoAbdicar(ctx.mundo);
      if (motivo) throw new Error(motivo);
      dejarTrono(ctx, 'Has abdicado. Has leído una hoja, has dado las gracias y has salido por la puerta principal.', 4);
    },
    'realeza.dejar'(ctx) {
      const { mundo } = ctx, motivo = motivoNoDejar(mundo), d = datos(mundo), yo = mundo.protagonistaId;
      if (motivo) throw new Error(motivo);
      d.fuera = true;
      if (deSangre(mundo, yo) && !d.renuncias.includes(yo)) d.renuncias.push(yo);
      ctx.emitir('persona.efecto', { personaId: yo, felicidad: 7 });
      for (const id of new Set([...protagonista(mundo).progenitores, ...(miPareja(mundo) ? [miPareja(mundo)!.id] : [])])) if (vinculoCon(mundo, id) && !persona(mundo, id).fallecimiento && deSangre(mundo, id)) ctx.emitir('vinculo.cambia', { personaId: id, cercania: -12, suceso: true });
      ctx.emitir('diario.anotar', { texto: 'Has dejado la familia real. Se acabaron la asignación, los títulos y los sombreros. Mañana no te espera nadie en ningún sitio.', importante: true });
    },
    'residencia.cambia'(ctx, { antes }) {
      const { mundo } = ctx;
      if (reinas(mundo) && protagonista(mundo).paisId !== antes.paisId) dejarTrono(ctx, 'Nadie reina desde otro país. Al marcharte has dejado la corona.', -4);
    },
    'pareja.avanza'(ctx, { a, b, tipo }) {
      const { mundo } = ctx, d = datos(mundo), yo = mundo.protagonistaId, con = a === yo ? b : b === yo ? a : null;
      if (tipo !== 'matrimonio' || !con || !d.casa || d.boda === con || !esReal(mundo)) return;
      d.boda = con;
      querer(mundo, 8);
      const entras = !deSangre(mundo, yo);
      ctx.emitir('diario.anotar', { texto: entras ? `Han retransmitido la boda en directo. Desde hoy eres de la Casa de ${d.casa.nombre}, y hay una persona cuyo trabajo es decirte cómo sentarte.` : 'Han retransmitido la boda en directo. Han vendido tazas con vuestras caras, y {persona} se ha comprado seis.', importante: true, tipo: 'amor', ...(!entras && { personas: [con] }) });
    },
    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) {
      if (origen !== 'realeza') return;
      const { mundo } = ctx, d = datos(mundo);
      if (sucesoId === 'trono') {
        if (!d.casa || lugarEnLinea(mundo) !== 0) return;
        if (opcionId === 'aceptar') return empezarReinado(ctx);
        if (opcionId === 'renunciar') return dejarTrono(ctx, 'Has renunciado a la corona. Has dormido diez horas seguidas.', 3);
        querer(mundo, -6);
        return ctx.emitir('diario.anotar', { texto: 'Has pedido un año para pensarlo. Mientras tanto hay una regencia y muchas tertulias.' });
      }
      const r = resolverLance(ctx, LANCES_REALES, sucesoId, opcionId);
      if (r?.efectos.popular) querer(mundo, r.efectos.popular * (reinas(mundo) ? 1.3 : 1));
    },
  },
};
