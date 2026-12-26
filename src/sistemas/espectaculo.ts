/** Bailar en una sala de espectáculos para adultos: tu nombre artístico, tu público, tus normas y quién lo sabe en casa. */
import { ACCIONES_ESPECTACULO, ESTILOS, LANCES, NOMBRES_ARTISTICOS, type AccionEspectaculo, type Estilo } from '../datos/espectaculo';
import { oficioPorId } from '../datos/oficios';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { aparte } from './aparte';
import { caracterDe, soltura, tieneRasgo } from './caracter';
import { hacer, motivoNoHacer, type Requisitos } from './energia';
import { terminarPareja } from './familias';
import { redondo } from './lugar';
import { oficioVetado, sinSalas } from './normas';
import { miPareja } from './romance';
import { limitar } from './salud';
import { conSuerte } from './suerte';
import { enMoneda } from './textos';
import { crearOferta, motivoNoTrabajar } from './trabajo';
import { tocar } from './trato';
import { conPapel, presentar, vinculoCon } from './vinculos';

export const EXOTICO = 'exotico', DESDE_SALA = 18;
export interface DatosEspectaculo {
  nombre?: string;
  /** Cuánta gente va por ti, de 0 a 100. */
  publico: number;
  numero?: { estilo: Estilo; nota: number };
  /** Has dejado claro qué haces y qué no. */
  normas?: true;
  /** Quién sabe en casa en qué trabajas. */
  saben: string[];
}
declare module '../motor/tipos' {
  interface DatosSistemas { /** Solo si has trabajado de esto. */ espectaculo?: DatosEspectaculo }
  interface Eventos {
    'espectaculo.probar': Record<string, never>;
    'espectaculo.nombre': { nombre: string };
    'espectaculo.hacer': { que: AccionEspectaculo; estilo?: Estilo };
  }
}
const datos = (mundo: Mundo): DatosEspectaculo => (mundo.datos.espectaculo ??= { publico: 8, saben: [] });
export const tuSala = (mundo: Mundo): DatosEspectaculo => mundo.datos.espectaculo ?? { publico: 8, saben: [] };
export const bailasEnSala = (mundo: Mundo): boolean => mundo.datos.trabajo.empleo?.oficio === EXOTICO && !protagonista(mundo).fallecimiento;

// ---------- Entrar ----------

const PRUEBA: Requisitos = { clave: 'espectaculo:prueba', energia: 10, porAnio: 2, edad: [DESDE_SALA, 120] };
/** Si donde vives hay salas y tienes edad: si no, ni se enseña. */
export function haySalas(mundo: Mundo): boolean {
  const yo = protagonista(mundo), o = oficioPorId(EXOTICO), edad = edadDe(mundo, yo);
  return !yo.fallecimiento && !sinSalas(mundo, yo.paisId) && !oficioVetado(mundo, yo, o) && edad >= DESDE_SALA && edad < o.hasta! - 4;
}
export function motivoNoProbarSala(mundo: Mundo): string | null {
  if (!haySalas(mundo)) return 'Aquí no puedes trabajar de esto';
  if (bailasEnSala(mundo)) return 'Ya trabajas de esto';
  if (mundo.datos.trabajo.ofertas.some((x) => x.oficio === EXOTICO)) return 'Ya tienes una oferta de una sala';
  return motivoNoTrabajar(mundo) ?? motivoNoHacer(mundo, PRUEBA);
}
export function probabilidadSala(mundo: Mundo): number {
  const c = caracterDe(mundo, mundo.protagonistaId);
  return limitar(0.3 + (c.atributos.fisico + c.atributos.carisma - 100) / 170 + soltura(c, 'deporte') / 260 + (mundo.datos.trabajo.experiencia[EXOTICO] ? 0.25 : 0), 0.1, 0.94);
}

// ---------- En la sala ----------

const requisito = (que: AccionEspectaculo): Requisitos => ({ clave: `espectaculo:${que}`, ...(que === 'numero' ? { energia: 12, porAnio: 1 } : que === 'contar' ? { energia: 0, porAnio: 2 } : { energia: ACCIONES_ESPECTACULO[que].energia, porAnio: ACCIONES_ESPECTACULO[que].porAnio }) });
export const energiaSala = (que: AccionEspectaculo): Requisitos => requisito(que);
/** Los de casa que todavía no lo saben: tu pareja y tus padres. */
export function sinSaberlo(mundo: Mundo): string[] {
  const { saben } = tuSala(mundo), pareja = miPareja(mundo)?.id;
  return [...(pareja ? [pareja] : []), ...protagonista(mundo).progenitores].filter((id) => { const p = mundo.personas[id], v = p && vinculoCon(mundo, id); return p && v && !p.fallecimiento && !v.distante && edadDe(mundo, p) >= 18 && !saben.includes(id); });
}
export function motivoNoSala(mundo: Mundo, que: AccionEspectaculo): string | null {
  if (!bailasEnSala(mundo)) return 'No trabajas de esto';
  if (que === 'normas' && tuSala(mundo).normas) return 'Ya están claras';
  if (que === 'companeros' && !conPapel(mundo, 'trabajo').length) return 'Ahora no hay nadie nuevo';
  if (que === 'contar' && !sinSaberlo(mundo).length) return 'En casa ya lo saben';
  return motivoNoHacer(mundo, requisito(que));
}
export function probabilidadNumero(mundo: Mundo, estilo: Estilo): number {
  const c = caracterDe(mundo, mundo.protagonistaId);
  return limitar(0.32 + (c.atributos[ESTILOS[estilo].de] - 45) / 110 + soltura(c, 'deporte') / 300 + Math.min(0.15, (mundo.datos.trabajo.experiencia[EXOTICO] ?? 0) / 40), 0.12, 0.94);
}
const sueldo = (mundo: Mundo, parte: number) => Math.max(10, redondo((mundo.datos.trabajo.empleo?.sueldo ?? 0) * parte));
export const propinas = (mundo: Mundo): number => sueldo(mundo, 0.02 + tuSala(mundo).publico / 1200);
export const pagaDespedida = (mundo: Mundo): number => sueldo(mundo, 0.028);

const mas = (mundo: Mundo, puntos: number) => { const d = datos(mundo); d.publico = Math.round(limitar(d.publico + puntos)); };
const nota = (ctx: Contexto, texto: string, felicidad = 0, personas: string[] = [], importante = false) => {
  ctx.emitir('diario.anotar', { texto, menor: !importante, importante, ...(personas.length && { personas }) });
  if (felicidad) ctx.emitir('persona.efecto', { personaId: ctx.mundo.protagonistaId, felicidad });
};
const cobrar = (ctx: Contexto, importe: number) => ctx.emitir('dinero.mueve', { concepto: 'Propinas y actuaciones', importe });

function accion(ctx: Contexto, que: AccionEspectaculo, estilo?: Estilo) {
  const { mundo, azar } = ctx, motivo = motivoNoSala(mundo, que);
  if (motivo) throw new Error(motivo);
  if (que === 'numero' && (!estilo || !ESTILOS[estilo])) throw new Error('Elige cómo será el número');
  hacer(ctx, requisito(que));
  const d = datos(mundo), jefe = conPapel(mundo, 'jefe')[0];
  switch (que) {
    case 'numero': {
      const bien = azar.ocurre(conSuerte(mundo, probabilidadNumero(mundo, estilo!))), calidad = Math.round(bien ? 60 + azar.decimal() * 40 : 20 + azar.decimal() * 30);
      d.numero = { estilo: estilo!, nota: calidad };
      mas(mundo, bien ? 9 : -2);
      ctx.emitir('trabajo.rinde', { puntos: bien ? 6 : -1 });
      ctx.emitir('persona.aprende', { personaId: mundo.protagonistaId, habilidad: ['deporte', 1.4], atributos: { [ESTILOS[estilo!].de]: 0.4 } });
      return nota(ctx, bien ? { elegante: 'Has estrenado un número elegante. Se ha hecho un silencio de los buenos.', divertido: 'Has estrenado un número divertido. Hasta el camarero se ha parado a mirar.', teatral: 'Has estrenado un número con historia y vestuario. Preguntan cuándo sale la segunda parte.', acrobatico: 'Has estrenado un número en la barra que parecía imposible. A ti también.' }[estilo!] : 'Has estrenado un número nuevo. La música ha entrado tarde y tú, pronto.', bien ? 5 : -3);
    }
    case 'grande': { const n = propinas(mundo); cobrar(ctx, n); mas(mundo, 3); ctx.emitir('trabajo.rinde', { puntos: 2 }); return nota(ctx, `Has bailado con la sala llena. Entre propinas y aplausos, ${enMoneda(mundo, n)}.`, 3); }
    case 'despedida': {
      const n = pagaDespedida(mundo), bien = azar.ocurre(d.normas ? 0.88 : 0.68);
      cobrar(ctx, n);
      return nota(ctx, bien ? azar.elegir([`Has actuado en una despedida. Quien se casaba se ha puesto como un tomate. Te han pagado ${enMoneda(mundo, n)}.`, `Has actuado en una despedida de gente de sesenta años. La mejor del año, y ${enMoneda(mundo, n)}.`]) : `En la despedida alguien se ha pasado de la raya. Has parado la música y te has ido, con los ${enMoneda(mundo, n)} cobrados.`, bien ? 3 : -5);
    }
    case 'publico': {
      mas(mundo, 4);
      if (azar.ocurre(0.3)) { const p = presentar(ctx, 30); return nota(ctx, 'Has saludado a la gente entre números. Con {persona} has acabado hablando de todo menos de la sala.', 3, [p.id]); }
      return nota(ctx, 'Has saludado mesa por mesa. Ya hay quien reserva sitio cuando sales tú.', 1);
    }
    case 'companeros': { const id = azar.elegir(conPapel(mundo, 'trabajo')); ctx.emitir('vinculo.cambia', { personaId: id, cercania: 9, suceso: true }); return nota(ctx, 'Le has enseñado a {persona} los trucos de la sala: dónde pisar, a quién saludar y qué no firmar.', 3, [id]); }
    case 'normas': {
      const bien = azar.ocurre(limitar(0.6 + (caracterDe(mundo, mundo.protagonistaId).atributos.carisma - 50) / 160, 0.35, 0.92));
      if (bien) d.normas = true;
      if (jefe) ctx.emitir('vinculo.cambia', { personaId: jefe, cercania: bien ? 2 : -5, suceso: true });
      return nota(ctx, bien ? 'Has dejado claras tus normas: qué haces, qué no, y que a ti no te toca nadie. Están colgadas en la entrada.' : 'Has hablado de tus normas con el encargado. Ha dicho que sí a todo sin escuchar nada.', bien ? 4 : -3);
    }
    case 'contar': return enterarse(ctx, sinSaberlo(mundo)[0]!, true);
  }
}

// ---------- En casa ----------

/** Cómo lo encaja alguien de los tuyos, se lo cuentes tú o no. */
function enterarse(ctx: Contexto, id: string, tu: boolean) {
  const { mundo, azar } = ctx, d = datos(mundo), v = vinculoCon(mundo, id)!, pareja = miPareja(mundo)?.id === id, r = (x: Parameters<typeof tieneRasgo>[2], n: number) => (tieneRasgo(mundo, id, x) ? n : 0);
  d.saben.push(id);
  const bien = azar.ocurre(limitar(0.42 + (v.cercania - 50) / 150 + (v.trato.confianza - 50) / 200 + (tu ? 0.15 : -0.15) + r('tranquilo', 0.12) + r('curioso', 0.08) - r('desconfiado', 0.18) - r('prudente', 0.08), 0.1, 0.92));
  ctx.emitir('vinculo.cambia', { personaId: id, cercania: bien ? (tu ? 6 : -2) : tu ? -8 : -14, suceso: true });
  tocar(v.trato, { confianza: tu ? 7 : -10, ...(bien ? {} : { roce: 10 }) });
  if (bien) return nota(ctx, tu ? 'Le has contado a {persona} en qué trabajas. Solo ha preguntado si te tratan bien y si llevas abrigo a la salida.' : '{persona} se ha enterado de en qué trabajas. Le da igual el trabajo; le ha dolido no saberlo por ti.', tu ? 4 : -2, [id], true);
  nota(ctx, tu ? 'Le has contado a {persona} en qué trabajas. Ha tardado mucho en decir algo, y no ha sido bonito.' : '{persona} se ha enterado por otra persona de en qué trabajas.', -5, [id], true);
  const n = persona(mundo, id).nombre;
  ctx.emitir('decision.plantear', {
    origen: 'espectaculo', sucesoId: `casa:${id}`, personaId: id, espera: true,
    texto: pareja ? `A ${n} no le gusta tu trabajo. Dice que cada noche mira el reloj hasta que vuelves.` : `${n} no entiende tu trabajo. «¿Y qué le digo yo a la familia?», te pregunta.`,
    opciones: [
      { id: 'invitar', texto: 'Invitarle a la sala una noche', detalle: 'Que vea cómo es de verdad' }, { id: 'explicar', texto: 'Explicarle por qué te gusta' },
      { id: 'firme', texto: 'Decirle que es tu trabajo y punto' }, { id: 'dejar', texto: 'Dejar el trabajo', detalle: 'Te quedarás sin este sueldo' },
    ],
  });
}
function trasCasa(ctx: Contexto, id: string, opcion: string) {
  const { mundo, azar } = ctx, v = mundo.personas[id] && vinculoCon(mundo, id), mia = miPareja(mundo);
  if (!v) return;
  const cerca = (n: number) => ctx.emitir('vinculo.cambia', { personaId: id, cercania: n, suceso: true });
  if (opcion === 'dejar') { cerca(6); if (bailasEnSala(mundo)) ctx.emitir('trabajo.deja', {}); return nota(ctx, 'Has dejado la sala por {persona}. En tu última noche te han tirado flores, y no eran de plástico.', -6, [id], true); }
  if (opcion === 'invitar') { const bien = azar.ocurre(0.66); cerca(bien ? 13 : -5); if (bien) tocar(v.trato, { confianza: 10, roce: -12, respeto: 8 }); return nota(ctx, bien ? '{persona} ha venido a verte. Se imaginaba otra cosa, y ha acabado aplaudiendo de pie.' : '{persona} ha venido a verte y se ha ido antes de que salieras.', bien ? 7 : -5, [id]); }
  if (opcion === 'explicar') { const bien = azar.ocurre(limitar(0.5 + (v.cercania - 45) / 150, 0.2, 0.85)); cerca(bien ? 7 : -3); return nota(ctx, bien ? 'Le has explicado a {persona} por qué te gusta. Sigue sin ser su sueño, pero ya no baja la voz al decirlo.' : 'Le has explicado a {persona} por qué te gusta. Ha dicho «ya» cuatro veces.', bien ? 3 : -3, [id]); }
  cerca(-6); tocar(v.trato, { respeto: 4, roce: 8 });
  if (mia?.id === id && v.cercania < 40 && azar.ocurre(0.4)) { nota(ctx, 'Le has dicho a {persona} que es tu trabajo y punto. Ha dicho que entonces, punto.', -11, [id], true); return terminarPareja(ctx, mia.p, 'ruptura'); }
  nota(ctx, 'Le has dicho a {persona} que es tu trabajo y punto. El tema está cerrado, como la puerta de su cuarto.', -2, [id]);
}

function trasLance(ctx: Contexto, id: string, opcion: string) {
  const { mundo, azar } = ctx, o = LANCES.find((l) => l.id === id)?.opciones.find((x) => x.id === opcion);
  if (!o) return;
  const bien = !o.falla || azar.ocurre(conSuerte(mundo, o.falla[0])), [texto, e] = bien ? o.bien : [o.falla![1], o.falla![2]], yo = mundo.protagonistaId;
  const importe = e.dinero ? sueldo(mundo, e.dinero) : 0;
  if (importe) cobrar(ctx, importe);
  if (e.publico) mas(mundo, e.publico);
  if (e.rinde) ctx.emitir('trabajo.rinde', { puntos: e.rinde });
  if (e.estres) ctx.emitir('estres.cambia', { puntos: e.estres });
  if (e.salud) ctx.emitir('persona.efecto', { personaId: yo, salud: e.salud });
  if (e.equipo) for (const x of conPapel(mundo, 'trabajo').slice(0, 5)) ctx.emitir('vinculo.cambia', { personaId: x, cercania: e.equipo, suceso: true });
  if (e.jefe) for (const x of conPapel(mundo, 'jefe')) ctx.emitir('vinculo.cambia', { personaId: x, cercania: e.jefe, suceso: true });
  nota(ctx, importe ? `${texto} Son ${enMoneda(mundo, importe)}.` : texto, e.felicidad ?? 0);
}

export const espectaculo: Sistema = {
  id: 'espectaculo',
  propio: true,
  iniciar: ({ mundo }) => void delete mundo.datos.espectaculo,
  olvida: ({ mundo }, id) => { const d = mundo.datos.espectaculo; if (d) d.saben = d.saben.filter((x) => x !== id); },
  anual(real) {
    const { mundo } = real;
    if (mundo.datos.espectaculo && !bailasEnSala(mundo)) { mas(mundo, -12); return; }
    if (!bailasEnSala(mundo) || mundo.datos.justicia.condena) return;
    const ctx = aparte(real, 'espectaculo'), d = datos(mundo);
    // Sin números nuevos, la gente se va cansando del de siempre.
    mas(mundo, -5);
    const [sinSaber] = sinSaberlo(mundo);
    if (sinSaber && ctx.azar.ocurre(0.16)) return enterarse(ctx, sinSaber, false);
    if (!ctx.azar.ocurre(0.6)) return;
    const lista = LANCES.map((l) => ({ l, peso: l.normas && d.normas ? 0.25 : 1 })), { l } = ctx.azar.elegirPorPeso(lista);
    ctx.emitir('decision.plantear', { origen: 'espectaculo', sucesoId: l.id, texto: l.texto, espera: true, opciones: l.opciones.map(({ id, texto, detalle }) => ({ id, texto, ...(detalle && { detalle }) })) });
  },
  escucha: {
    'espectaculo.probar'(ctx) {
      const { mundo, azar } = ctx, motivo = motivoNoProbarSala(mundo), t = mundo.datos.trabajo;
      if (motivo) throw new Error(motivo);
      hacer(ctx, PRUEBA);
      if (!azar.ocurre(conSuerte(mundo, probabilidadSala(mundo)))) return nota(ctx, 'Has hecho una prueba en una sala de espectáculos para adultos. Te han dicho que tienes gracia y que vuelvas con más tablas.', -2);
      const o = { ...crearOferta(ctx, oficioPorId(EXOTICO), 'completa'), llaman: true as const };
      t.ofertas = [o, ...t.ofertas];
      nota(ctx, `Has hecho una prueba en ${o.empresa}, una sala de espectáculos para adultos, y quieren que te quedes. Tienes su oferta esperando.`, 4, [], true);
    },
    'espectaculo.nombre'({ mundo }, { nombre }) {
      const limpio = nombre.replace(/[{}<>[\]|]/g, '').replace(/\s+/g, ' ').trim().slice(0, 30);
      if (!bailasEnSala(mundo)) throw new Error('No trabajas de esto');
      if (limpio.length < 2) throw new Error('Ponle un nombre de al menos dos letras');
      datos(mundo).nombre = limpio;
    },
    'espectaculo.hacer': (ctx, { que, estilo }) => accion(ctx, que, estilo),
    'trabajo.empieza'({ mundo }) { if (mundo.datos.trabajo.empleo?.oficio !== EXOTICO) return; const d = datos(mundo); delete d.normas; d.nombre ??= NOMBRES_ARTISTICOS[Math.abs(mundo.semilla) % NOMBRES_ARTISTICOS.length]!; },
    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) {
      if (origen !== 'espectaculo') return;
      const [que = '', id = ''] = sucesoId.split(':');
      if (que === 'casa') trasCasa(ctx, id, opcionId); else trasLance(ctx, que, opcionId);
    },
  },
};
