/**
 * Cómo estás por dentro: el cansancio emocional que se acumula y lo que lo alivia.
 * El ánimo y el estrés tienen sus propios sistemas; de los tres sale el bienestar general.
 * Un mal año no es una enfermedad: los diagnósticos los pone `enfermedades`.
 */
import { CUIDADOS, type Cuidado } from '../datos/atencion';
import { enfermedadPorId } from '../datos/enfermedades';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Mundo, Sistema } from '../motor/tipos';
import { felicidadDe } from './animo';
import { partePrivada } from './atencion';
import { porRasgos } from './caracter';
import { expediente, graveDe } from './enfermedades';
import { hacer, motivoNoHacer, type Requisitos } from './energia';
import { aqui, paisDe } from './lugar';
import { limitar, saludDe } from './salud';
import { lejosDeTi } from './residencia';
import { esAutoridad } from './vinculos';

declare module '../motor/tipos' {
  interface DatosSistemas {
    bienestar: {
      /** De 0 a 100. */
      cansancio: number;
      /** Lo que te has cuidado últimamente. Se nota el año siguiente. */
      cuidado: number;
    };
  }
  interface Eventos {
    'bienestar.cuidar': { id: Cuidado };
  }
}

const cuidadoPorId = (id: string) => {
  const c = CUIDADOS.find((x) => x.id === id);
  if (!c) throw new Error(`No existe el cuidado ${id}`);
  return c;
};
export const cansancioDe = (mundo: Mundo) => Math.round(mundo.datos.bienestar.cansancio);
export function ansiedadDe(mundo: Mundo): number {
  const yo = mundo.protagonistaId, d = expediente(mundo, yo).activas.find((x) => x.id === 'ansiedad');
  return Math.round(limitar((mundo.datos.estres[yo] ?? 30) * 0.55 + mundo.datos.bienestar.cansancio * 0.2 + porRasgos(mundo, yo, 'estres') * 0.5 - 8 + (d ? (d.via ? 12 : 25) : 0)));
}
export const bienestarDe = (mundo: Mundo): number => {
  const yo = mundo.protagonistaId;
  return Math.round(felicidadDe(mundo, yo) * 0.45 + (100 - (mundo.datos.estres[yo] ?? 30)) * 0.2 + (100 - mundo.datos.bienestar.cansancio) * 0.2 + saludDe(mundo, yo) * 0.15);
};
/** Puntos de ánimo que quita el cansancio. */
export const animoPorCansancio = (mundo: Mundo) => -Math.max(0, mundo.datos.bienestar.cansancio - 45) * 0.12;

const quienEscucha = (mundo: Mundo): string | undefined =>
  Object.entries(mundo.datos.vinculos.con).filter(([id, v]) => v.cercania >= 55 && !v.enemistad && !esAutoridad(v) && !persona(mundo, id).fallecimiento && edadDe(mundo, persona(mundo, id)) >= 6 && !lejosDeTi(mundo, id)).sort((a, b) => b[1].cercania - a[1].cercania)[0]?.[0];
const apoyos = (mundo: Mundo) => Object.entries(mundo.datos.vinculos.con).filter(([id, v]) => v.cercania >= 65 && !persona(mundo, id).fallecimiento).length;

/** Lo que te cansa y lo que te sostiene. Su suma es adonde tiende tu cansancio. */
export function causasCansancio(mundo: Mundo): [texto: string, puntos: number][] {
  const yo = protagonista(mundo), causas: [string, number][] = [];
  const suma = (texto: string, n: number) => { if (Math.round(n)) causas.push([texto, Math.round(n)]); };
  suma('El estrés que arrastras', Math.max(0, (mundo.datos.estres[yo.id] ?? 30) - 42) * 0.8);
  suma('Una mala racha', Math.max(0, 60 - felicidadDe(mundo, yo.id)) * 0.6);
  suma('Tu salud', mundo.datos.enfermedades.baja * 16);
  const enfermos = Object.entries(mundo.datos.vinculos.con).filter(([id, v]) => v.cercania >= 60 && !persona(mundo, id).fallecimiento && graveDe(mundo, id));
  suma('Alguien a quien quieres está enfermo', Math.min(16, enfermos.length * 9));
  if (enfermos.some(([id]) => (mundo.datos.enfermedades.cuidados[id] ?? 0) >= mundo.anio - 1)) suma('Cuidas de otra persona', 7);
  suma('Tienes en quien apoyarte', -Math.min(8, apoyos(mundo) * 2));
  suma('Te has cuidado', -mundo.datos.bienestar.cuidado * 0.9);
  return causas;
}

const coste = (mundo: Mundo, c: (typeof CUIDADOS)[number]) => {
  if (!c.coste || edadDe(mundo, protagonista(mundo)) < 18) return 0;
  // En la pública hay terapia, con pocas sesiones: se paga una parte.
  return aqui(mundo, c.coste * (c.id === 'terapia' ? Math.min(partePrivada(mundo), paisDe(mundo).sanidad.tipo === 'publica' ? 0.5 : 1) : 1));
};
const req = (mundo: Mundo, c: (typeof CUIDADOS)[number]): Requisitos => ({ clave: `cuidado:${c.id}`, energia: c.energia, porAnio: c.id === 'terapia' ? 1 : 2, edad: [c.edad, 130], coste: coste(mundo, c) });
export const costeCuidado = (mundo: Mundo, id: Cuidado) => coste(mundo, cuidadoPorId(id));
export const motivoNoCuidado = (mundo: Mundo, id: Cuidado) => motivoNoHacer(mundo, req(mundo, cuidadoPorId(id))) ?? (id === 'hablar' && !quienEscucha(mundo) ? 'Ahora no tienes a nadie de confianza cerca' : null);

export const bienestar: Sistema = {
  id: 'bienestar',
  propio: true,

  iniciar: ({ mundo }) => void (mundo.datos.bienestar = { cansancio: 15, cuidado: 0 }),

  anual({ mundo, azar }) {
    if (protagonista(mundo).fallecimiento) return;
    const d = mundo.datos.bienestar, meta = limitar(16 + causasCansancio(mundo).reduce((n, [, p]) => n + p, 0));
    // Se carga y se alivia despacio.
    d.cansancio = Math.round(limitar(d.cansancio + (meta - d.cansancio) * 0.4 + azar.normal(3)) * 10) / 10;
    d.cuidado = Math.round(d.cuidado * 0.45 * 10) / 10;
  },

  escucha: {
    'persona.efecto'({ mundo }, { personaId, felicidad }) {
      if (personaId !== mundo.protagonistaId || !felicidad || Math.abs(felicidad) < 5) return;
      const d = mundo.datos.bienestar;
      d.cansancio = limitar(d.cansancio - felicidad * (felicidad < 0 ? 0.6 : 0.3));
    },

    'bienestar.cuidar'(ctx, { id }) {
      const { mundo, azar } = ctx, c = cuidadoPorId(id), motivo = motivoNoCuidado(mundo, id), d = mundo.datos.bienestar;
      if (motivo) throw new Error(motivo);
      const r = req(mundo, c), rinde = hacer(ctx, r), con = id === 'hablar' ? quienEscucha(mundo) : undefined;
      if (r.coste) ctx.emitir('dinero.mueve', { concepto: 'Cuidarte', importe: -r.coste });
      d.cansancio = limitar(d.cansancio - c.alivio * rinde * 0.6);
      d.cuidado = limitar(d.cuidado + c.alivio * rinde, 0, 25);
      ctx.emitir('estres.cambia', { puntos: c.estres * rinde });
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: Math.round(c.alivio * rinde * 2) / 10 });
      if (con) ctx.emitir('vinculo.cambia', { personaId: con, cercania: 2 });
      if (id === 'terapia') for (const x of expediente(mundo, mundo.protagonistaId).activas) if (enfermedadPorId(x.id).tipo === 'mental') x.avance = Math.round(limitar(x.avance - 12, 5));
      ctx.emitir('diario.anotar', { texto: azar.elegir(c.textos), menor: true, ...(con && { personas: [con] }) });
      ctx.emitir('actividad.hecha', { clave: `cuidado:${id}`, momentos: ['descanso'], ...(con && { personaId: con }) });
    },
  },
};
