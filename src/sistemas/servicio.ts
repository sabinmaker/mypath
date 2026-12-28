/** El servicio militar obligatorio, donde existe. */
import { ANIOS_SERVICIO, EDAD_APLAZAR, INDEFINIDO, SERVICIO_DE } from '../datos/lugares/servicio';
import { edadDe, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { enPrision } from './ausencia';
import { aniosServicio, servicioDe } from './ejercito';
import { paisDe, renta } from './lugar';
import { nombrePuesto } from './ocupaciones';
import { limitar, saludDe } from './salud';
import { soltarOcupaciones } from './soltar';

export type EstadoServicio = 'aplazado' | 'hecho' | 'exento' | 'negado';
declare module '../motor/tipos' {
  interface DatosSistemas {
    servicio: {
      estado: EstadoServicio | null;
      actual: { paisId: string; desde: number; hasta: number; civil?: true; indefinido?: true } | null;
      /** El oficio que dejaste para ir: al volver te guardan sitio. */
      antes: string | null;
    };
  }
}
const datos = (mundo: Mundo) => mundo.datos.servicio;
const duracion = (meses: number) => (meses >= 24 ? `${Math.round(meses / 12)} años` : meses === 12 ? 'un año' : meses === 18 ? 'año y medio' : `${meses} meses`);

/** Lo que te toca a ti donde vives, si te toca. */
export function teToca(mundo: Mundo): { meses: number; edad: number; sorteo: number; civil: boolean; indefinido: boolean } | null {
  const yo = protagonista(mundo), s = SERVICIO_DE[yo.paisId], el = yo.sexo === 'hombre', meses = s && (el ? s.meses : s.ellas);
  if (!s || !meses || !mundo.datos.residencia.nacionalidades.includes(yo.paisId)) return null;
  return { meses, edad: s.edad ?? 18, sorteo: (el ? s.sorteo : s.sorteoEllas) ?? 1, civil: !!s.civil, indefinido: !!s.indefinido };
}
/** Una frase sobre lo que te espera o lo que has hecho, para la pantalla del país. */
export function describirServicio(mundo: Mundo, paisId: string): string | null {
  const s = SERVICIO_DE[paisId];
  if (!s) return null;
  const quien = s.ellas ? (s.ellas === s.meses ? 'Hombres y mujeres' : `Hombres, ${duracion(s.meses)}; mujeres, ${duracion(s.ellas)}`) : 'Solo hombres';
  return `${quien}${s.ellas && s.ellas !== s.meses ? '' : `, ${duracion(s.meses)}`}, desde los ${s.edad ?? 18}.${(s.sorteo ?? 1) < 1 ? ' No llaman a todo el mundo.' : ''}${s.indefinido ? ' En la práctica dura lo que decida el Gobierno.' : ''}${s.civil ? ' Se puede hacer un servicio civil en su lugar.' : ''}`;
}

const librar = (ctx: Contexto, texto: string) => { datos(ctx.mundo).estado = 'exento'; ctx.emitir('diario.anotar', { texto }); };

function llamar(ctx: Contexto) {
  const { mundo, azar } = ctx, d = datos(mundo), yo = protagonista(mundo), t = teToca(mundo), edad = edadDe(mundo, yo);
  if (!t || d.actual || (d.estado && d.estado !== 'aplazado') || edad < t.edad || enPrision(mundo)) return;
  if (servicioDe(mundo) || aniosServicio(mundo) >= 1) { d.estado = 'hecho'; return; }
  if (edad > EDAD_APLAZAR) { d.estado = 'exento'; return; }
  const { pendiente, cola } = mundo.datos.sucesos;
  // Primero se decide si seguir estudiando; el Ejército espera.
  if ([pendiente, ...cola].some((x) => x?.origen === 'estudios')) return;
  if (mundo.datos.estudios.curso && edad < EDAD_APLAZAR) {
    if (!d.estado) ctx.emitir('diario.anotar', { texto: `Te ha llegado la carta del servicio militar. Como estás estudiando, te lo han aplazado.` });
    d.estado = 'aplazado';
    return;
  }
  if (!azar.ocurre(t.sorteo)) return librar(ctx, 'Este año no te ha tocado hacer el servicio militar. Has guardado la carta que lo dice.');
  if (saludDe(mundo, yo.id) < 45 || mundo.datos.trabajo.jubilacion?.incapacidad) return librar(ctx, 'En el reconocimiento médico te han declarado no apt[o|a] para el servicio militar.'.replace(/\[o\|a\]/, yo.sexo === 'hombre' ? 'o' : 'a'));
  ctx.emitir('decision.plantear', {
    origen: 'servicio', sucesoId: 'llamada', espera: true,
    texto: `Te toca el servicio militar. En ${paisDe(mundo).nombre} es obligatorio y dura ${t.indefinido ? 'año y medio según la ley, aunque casi nadie vuelve tan pronto' : duracion(t.meses)}. ¿Qué haces?`,
    opciones: [
      { id: 'ir', texto: 'Presentarte en el cuartel' }, ...(t.civil ? [{ id: 'civil', texto: 'Hacer el servicio civil en su lugar' }] : []),
      { id: 'exencion', texto: 'Pedir que te libren por motivos médicos' }, { id: 'negarte', texto: 'Negarte a ir', detalle: 'Es delito: te pueden multar o condenar' },
    ],
  });
}

function empezar(ctx: Contexto, civil: boolean) {
  const { mundo, azar } = ctx, d = datos(mundo), t = teToca(mundo), { anio } = mundo, yo = protagonista(mundo);
  if (!t) return;
  if (t.meses < 5) {
    d.estado = 'hecho';
    ctx.emitir('persona.aprende', { personaId: yo.id, atributos: { disciplina: 1 } });
    return ctx.emitir('diario.anotar', { texto: `Has hecho el servicio militar: ${duracion(t.meses)}. Se ha pasado rápido, menos las marchas.`, importante: true });
  }
  d.antes = soltarOcupaciones(ctx, 'Has dejado los estudios para hacer el servicio militar.');
  d.actual = { paisId: yo.paisId, desde: anio, hasta: anio + (t.indefinido ? azar.entero(...INDEFINIDO) : Math.max(1, Math.round(t.meses / 12))), ...(civil && { civil: true as const }), ...(t.indefinido && { indefinido: true as const }) };
  ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: civil ? -1 : -4 });
  ctx.emitir('diario.anotar', { texto: civil ? 'Has empezado el servicio civil en un centro de mayores. El primer día te han presentado a todo el mundo dos veces.' : 'Has entrado en el cuartel con una bolsa pequeña. Al rato ya llevabas el pelo corto y las botas de otro número.', importante: true });
}

function seguir(ctx: Contexto) {
  const { mundo, azar } = ctx, d = datos(mundo), a = d.actual!, personaId = mundo.protagonistaId, preso = enPrision(mundo);
  if (!preso) {
    ctx.emitir('dinero.mueve', { concepto: a.civil ? 'Paga del servicio civil' : 'Paga del servicio militar', importe: renta(mundo, 1800) });
    ctx.emitir('persona.aprende', { personaId, atributos: { disciplina: a.civil ? 0.8 : 1.6, ...(a.civil && { carisma: 0.8 }) }, ...(!a.civil && { habilidad: ['deporte', 2] as ['deporte', number] }) });
  }
  const fuera = protagonista(mundo).paisId !== a.paisId;
  if (mundo.anio < a.hasta && !fuera && !preso) {
    ctx.emitir('persona.efecto', { personaId, felicidad: -2 });
    return ctx.emitir('diario.anotar', { texto: azar.elegir(ANIOS_SERVICIO), menor: true });
  }
  d.actual = null;
  d.estado = 'hecho';
  if (preso) return;
  ctx.emitir('persona.efecto', { personaId, felicidad: 7 });
  const vuelve = d.antes, anios = mundo.anio - a.desde;
  d.antes = null;
  if (vuelve) ctx.emitir('trabajo.oportunidad', { oficio: vuelve });
  ctx.emitir('diario.anotar', { texto: `Has terminado el servicio ${a.civil ? 'civil' : 'militar'}${anios > 2 ? ` después de ${anios} años. En casa han cambiado hasta los muebles` : ''}.${vuelve ? ` En tu antiguo trabajo te guardan una entrevista como ${nombrePuesto(vuelve, 0, protagonista(mundo)).toLowerCase()}.` : ' Has dormido hasta las once.'}`, importante: true });
}

export const servicio: Sistema = {
  id: 'servicio',
  propio: true,
  iniciar: ({ mundo }) => void (mundo.datos.servicio = { estado: null, actual: null, antes: null }),
  /** La vida sigue con otra persona: lo suyo, si ya tiene edad, se da por hecho. */
  continua({ mundo }) { mundo.datos.servicio = { estado: edadDe(mundo, protagonista(mundo)) >= 20 ? 'hecho' : null, actual: null, antes: null }; },

  anual(ctx) {
    if (protagonista(ctx.mundo).fallecimiento) return;
    if (datos(ctx.mundo).actual) seguir(ctx); else llamar(ctx);
  },

  escucha: {
    'decision.respondida'(ctx, { origen, opcionId }) {
      if (origen !== 'servicio') return;
      const { mundo, azar } = ctx, d = datos(mundo);
      if (opcionId === 'ir' || opcionId === 'civil') return empezar(ctx, opcionId === 'civil');
      if (opcionId === 'exencion') {
        if (azar.ocurre(limitar(0.12 + (75 - saludDe(mundo, mundo.protagonistaId)) / 90, 0.08, 0.8))) return librar(ctx, 'El tribunal médico ha leído tus papeles con calma y te ha librado del servicio militar.');
        ctx.emitir('diario.anotar', { texto: 'El tribunal médico te ha visto bien de todo. Has tenido que presentarte.' });
        return empezar(ctx, false);
      }
      d.estado = 'negado';
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 2 });
      ctx.emitir('diario.anotar', { texto: 'Has dicho que no vas a hacer el servicio militar, y lo has dejado por escrito.', importante: true });
      ctx.emitir('justicia.implicar', { delito: 'insumision', pruebas: 95, yaMismo: true });
    },
  },
};
