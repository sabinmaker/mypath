/** Cuando viajas a un sitio donde vive gente tuya, eliges a quién ves. Quien es solo conocido no cuenta. */
import { ciudadPorId, paisPorId } from '../datos/paises';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { estaPreso } from './ausencia';
import { bloqueado } from './romance';
import { lejosDeTi } from './residencia';
import { amistades, esMiPareja, grupoDe, nombreYQuien, sinAmistad, tuPersona, vinculoCon } from './vinculos';

/** Lo que une cada visita: con menos gente hay más rato para cada persona. Y lo que duele que no pases a ver a quien te quiere mucho. */
export const VISITA = { una: 11, pocas: 9, muchas: 7, nadie: -3, duele: 60 };

/** Tu familia, tu pareja y tus amistades que viven allí, de más a menos cercanas. */
export function genteEn(mundo: Mundo, paisId: string, sin: string[] = []): string[] {
  const amigos = new Set(amistades(mundo).filter((id) => !sinAmistad(mundo, id)));
  return Object.keys(mundo.datos.vinculos.con).filter((id) => {
    const p = persona(mundo, id), v = vinculoCon(mundo, id)!;
    return !p.fallecimiento && p.paisId === paisId && lejosDeTi(mundo, id) && !sin.includes(id) && !v.distante && !v.enemistad && !bloqueado(mundo, id) && !estaPreso(mundo, id) && (grupoDe(mundo, id) !== 'amistad' || amigos.has(id));
  }).sort((a, b) => vinculoCon(mundo, b)!.cercania - vinculoCon(mundo, a)!.cercania);
}
const deCasa = (mundo: Mundo) => (id: string) => grupoDe(mundo, id) !== 'amistad';
const lista = (l: string[]) => l.join(', ').replace(/, ([^,]*)$/, ' y $1');
/** Los primeros por su nombre y el resto, contados. */
export const nombrar = (mundo: Mundo, ids: string[], maximo = 4): string => {
  const caben = ids.length <= maximo + 1 ? ids : ids.slice(0, maximo), mas = ids.length - caben.length;
  return lista([...caben.map((id) => tuPersona(mundo, id)), ...(mas ? [`${mas} personas más`] : [])]);
};

/** Ya estás allí: ¿a quién vas a ver? Si te llevan tus padres, la familia se visita sin preguntar. Devuelve si había alguien. */
export function llegar(ctx: Contexto, paisId: string, grupo: string[], conPadres: boolean): boolean {
  const { mundo } = ctx, gente = genteEn(mundo, paisId, grupo), familia = gente.filter(deCasa(mundo));
  if (conPadres) { if (familia.length) visitar(ctx, familia); return familia.length > 0; }
  if (!gente.length) return false;
  const dentro = paisId === protagonista(mundo).paisId, sola = gente.length === 1;
  ctx.emitir('decision.plantear', {
    origen: 'visitas', sucesoId: `alli:${paisId}`, ...(sola && { personaId: gente[0]! }), espera: true,
    texto: `${dentro ? 'De viaje por el país te pilla cerca gente tuya' : `Ya que estás en ${paisPorId(paisId).nombre}, allí tienes gente tuya`}${sola ? `: ${nombreYQuien(mundo, gente[0]!)}. ¿Vas a verl${persona(mundo, gente[0]!).sexo === 'mujer' ? 'a' : 'o'}?` : '. ¿A quién vas a ver?'}`,
    ...(!sola && { varias: gente.map((id) => ({ id, texto: nombreYQuien(mundo, id), detalle: `En ${ciudadPorId(persona(mundo, id).ciudadId).nombre}` })) }),
    opciones: [
      { id: 'todos', texto: sola ? `Ir a ver a ${nombreYQuien(mundo, gente[0]!)}` : 'Ver a todo el mundo' },
      { id: 'nadie', texto: 'Esta vez no', detalle: 'Se acabarán enterando' },
    ],
  });
  return true;
}

function visitar(ctx: Contexto, ids: string[]) {
  const { mundo, azar } = ctx, puntos = ids.length === 1 ? VISITA.una : ids.length < 4 ? VISITA.pocas : VISITA.muchas;
  for (const id of ids) {
    Object.assign(vinculoCon(mundo, id)!, { accion: mundo.anio, visita: mundo.anio });
    ctx.emitir('vinculo.cambia', { personaId: id, cercania: puntos });
    ctx.emitir('persona.efecto', { personaId: id, felicidad: 4 });
  }
  ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: Math.min(8, 3 + ids.length) });
  const final = azar.elegir(ids.length === 1
    ? ['Os habéis abrazado en la puerta más de la cuenta.', 'Os habéis puesto al día hasta que se ha hecho de noche.', 'Te ha dado comida para el viaje de vuelta. Mucha.']
    : ['Ha habido más comida que mesa.', 'Os habéis hecho una foto en la que nadie sale mirando.', 'La despedida ha durado casi tanto como la visita.']);
  ctx.emitir('diario.anotar', { texto: `Has aprovechado el viaje para ver a ${nombrar(mundo, ids)}. ${final}`, personas: ids, tipo: ids.some((id) => esMiPareja(mundo, id)) ? 'amor' : ids.some(deCasa(mundo)) ? 'familia' : 'amistad' });
}

export const visitas: Sistema = {
  id: 'visitas',
  propio: true,

  escucha: {
    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) {
      if (origen !== 'visitas') return;
      const { mundo } = ctx, paisId = sucesoId.split(':')[1]!, elegidas = opcionId.startsWith('ver:') ? opcionId.slice(4).split(',') : null;
      const gente = genteEn(mundo, paisId, mundo.datos.ocio.viajes.at(-1)?.con ?? []);
      if (opcionId !== 'nadie') {
        const van = elegidas ? gente.filter((id) => elegidas.includes(id)) : gente;
        if (van.length) visitar(ctx, van);
        return;
      }
      // A quien te quiere mucho le duele; a los pequeños no se les tiene en cuenta.
      const duelen = gente.filter((id) => vinculoCon(mundo, id)!.cercania >= VISITA.duele && edadDe(mundo, persona(mundo, id)) >= 6);
      for (const id of duelen) ctx.emitir('vinculo.cambia', { personaId: id, cercania: VISITA.nadie });
      ctx.emitir('diario.anotar', { texto: `Has estado en ${paisPorId(paisId).nombre} y no has avisado a nadie.${duelen.length ? ` Se han enterado por una foto: a ${nombrar(mundo, duelen, 2)} no le${duelen.length > 1 ? 's' : ''} ha hecho gracia.` : ''}`, tipo: 'familia', personas: duelen.length ? duelen : gente, menor: !duelen.length });
    },
  },
};
