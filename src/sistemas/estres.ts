/** El estrés de cada persona, de 0 a 100. Sube con lo que pesa y baja con lo que descansa. */
import { profesionPorId } from '../datos/autonomo';
import { responsabilidadDe, TURNOS } from '../datos/condiciones';
import { oficioPorId } from '../datos/oficios';
import { soloRatos } from './autonomo';
import { satisfaccionDe } from './condiciones';
import { edadDe, protagonista } from '../motor/consultas';
import type { Mundo, Persona, Sistema } from '../motor/tipos';
import { felicidadDe } from './animo';
import { porRasgos } from './caracter';
import { aqui } from './lugar';
import { seNotaCasa } from './interior';
import { hijosDe } from './parentesco';
import { limitar } from './salud';

declare module '../motor/tipos' {
  interface DatosSistemas {
    estres: Record<string, number>;
  }
  interface Eventos {
    'estres.cambia': { puntos: number };
  }
}

export const estresDe = (mundo: Mundo, id: string) => Math.round(mundo.datos.estres[id] ?? 0);
/** Puntos de ánimo que quita. */
export const animoPorEstres = (mundo: Mundo, id: string) => -Math.max(0, (mundo.datos.estres[id] ?? 0) - 48) * 0.2;

const BASE = 30;
/** Lo que te estresa y lo que te calma ahora mismo. Su suma es el nivel al que tiendes. */
export function causasEstres(mundo: Mundo): [texto: string, puntos: number][] {
  const yo = protagonista(mundo), edad = edadDe(mundo, yo), { trabajo: { empleo, esfuerzo, jubilacion }, estudios, dinero, empresas: { tuyas }, habitos: { grado }, enfermedades: { baja }, cuna, vinculos, autonomo: { actual: porCuenta }, politica } = mundo.datos;
  const causas: [string, number][] = [];
  const suma = (texto: string, puntos: number) => { if (Math.round(puntos)) causas.push([texto, Math.round(puntos)]); };
  suma('Tu forma de ser', porRasgos(mundo, yo.id, 'estres'));
  if (edad < 12) { if (cuna.holgura === 'apurada') suma('En casa hay preocupaciones', 8); return causas; }
  if (empleo && empleo.jornada !== 'verano') {
    suma('Tu trabajo', (oficioPorId(empleo.oficio).estres * 8 - 2) * (empleo.jornada === 'completa' ? 1 : 0.5));
    suma(esfuerzo === 'mucho' ? 'Trabajas a fondo' : 'Te lo tomas con calma en el trabajo', { poco: -6, normal: 0, mucho: 12 }[esfuerzo]);
  }
  if (empleo?.jornada === 'completa') { suma('Responsabilidad en el trabajo', (responsabilidadDe(oficioPorId(empleo.oficio), empleo.puesto) - 45) / 9); suma('Tu horario', -TURNOS[empleo.turno].animo * 0.6 + Math.max(0, empleo.horas - 41) * 0.8); suma(satisfaccionDe(mundo) >= 55 ? 'Te gusta tu trabajo' : 'No estás a gusto en el trabajo', limitar((55 - satisfaccionDe(mundo)) / 5, -5, 7)); }
  if (porCuenta) suma('No sabes cuánto ganarás este año', soloRatos(mundo) || porCuenta.dedicacion === 'ratos' ? 2 : 3 + profesionPorId(porCuenta.id).estres * 3);
  if (politica.cargo) suma('Tu cargo político', 4 + politica.cargo.puesto * 2);
  if (politica.escandalo) suma('Te están investigando', 14);
  if (jubilacion && !empleo) suma('Ya no trabajas', -8);
  if (estudios.curso) suma('Los estudios', { poco: 2, normal: 6, mucho: 14 }[estudios.esfuerzo] + (estudios.curso.etapa === 'oposicion' ? 8 : 0));
  if (estudios.curso && empleo && empleo.jornada !== 'verano' && edad >= 14) {
    const pequenos = hijosDe(mundo, yo.id).some((h) => !h.fallecimiento && edadDe(mundo, h) < 10), oposita = estudios.curso.etapa === 'oposicion';
    suma('Estudias y trabajas a la vez', empleo.jornada === 'completa' ? (oposita ? 12 : 20) + (estudios.esfuerzo === 'mucho' ? 5 : 0) + (empleo.turno === 'noches' ? 5 : 0) + (pequenos ? 5 : 0) : 5);
  }
  const llevas = tuyas.filter((e) => !e.director).length, apurada = tuyas.some((e) => e.caja < 0);
  if (tuyas.length) suma(apurada ? 'Una de tus empresas pierde dinero' : 'Llevar un negocio', apurada ? 20 : llevas ? 4 + llevas * 5 : Math.min(8, 1 + tuyas.length));
  if (dinero.vivienda !== 'familia') {
    if (dinero.efectivo < 0) suma('No llegas a fin de mes', 18);
    else if (dinero.efectivo < aqui(mundo, 1000)) suma('Vas muy justo de dinero', 9);
  }
  if (hijosDe(mundo, yo.id).some((h) => !h.fallecimiento && edadDe(mundo, h) < 10)) suma('Tienes hijos pequeños', 7);
  suma('Tu casa', seNotaCasa(mundo).estres);
  suma('Tu salud', baja * 18);
  if (vinculos.compania < 0) suma('Te sientes sin apoyo', 7);
  if (edad >= 14) {
    suma(grado.sueno === 0 ? 'Duermes poco' : 'Duermes bien', [9, 0, -5][grado.sueno]!);
    suma(grado.ejercicio === 0 ? 'No te mueves' : 'Haces ejercicio', [4, 0, -5][grado.ejercicio]!);
  }
  if (felicidadDe(mundo, yo.id) >= 80) suma('Estás a gusto con tu vida', -5);
  return causas;
}
export const estresPrevisto = (mundo: Mundo) => limitar(BASE + causasEstres(mundo).reduce((n, [, p]) => n + p, 0));

/** Para los demás basta con su trabajo, su suerte y su forma de ser. */
function deOtro(mundo: Mundo, p: Persona): number {
  const empleo = mundo.datos.ocupaciones.de[p.id]?.empleo;
  const trabajo = empleo?.estado === 'trabaja' ? oficioPorId(empleo.oficio!).estres * 8 : empleo?.estado === 'paro' ? 16 : 0;
  return limitar(BASE + trabajo + porRasgos(mundo, p.id, 'estres'));
}

export const estres: Sistema = {
  id: 'estres',

  iniciar: ({ mundo }) => void (mundo.datos.estres = {}),
  nace({ mundo }, p) { if (!p.fallecimiento) mundo.datos.estres[p.id] = edadDe(mundo, p) < 6 ? 15 : limitar(BASE + 6 + porRasgos(mundo, p.id, 'estres')); },
  olvida: ({ mundo }, id) => void delete mundo.datos.estres[id],

  anual({ mundo, azar }) {
    for (const p of Object.values(mundo.personas)) {
      if (p.fallecimiento) { delete mundo.datos.estres[p.id]; continue; }
      const edad = edadDe(mundo, p), ahora = mundo.datos.estres[p.id] ?? BASE;
      const meta = edad < 6 ? 15 : p.id === mundo.protagonistaId ? estresPrevisto(mundo) : deOtro(mundo, p);
      mundo.datos.estres[p.id] = Math.round(limitar(ahora + (meta - ahora) * 0.55 + azar.normal(4)) * 10) / 10;
    }
  },

  escucha: {
    'estres.cambia'({ mundo }, { puntos }) {
      const yo = mundo.protagonistaId;
      if (mundo.datos.estres[yo] !== undefined) mundo.datos.estres[yo] = Math.round(limitar(mundo.datos.estres[yo] + puntos) * 10) / 10;
    },
    // Un golpe fuerte también se lleva dentro.
    'persona.efecto'(ctx, { personaId, felicidad }) {
      if (personaId === ctx.mundo.protagonistaId && felicidad && felicidad <= -7) ctx.emitir('estres.cambia', { puntos: Math.min(12, -felicidad * 0.45) });
    },
    'ocio.viaje': (ctx) => ctx.emitir('estres.cambia', { puntos: -7 }),
    'ocio.plan': (ctx, { id }) => ctx.emitir('estres.cambia', { puntos: id === 'spa' ? -9 : -2 }),
    'ocio.aficion': (ctx, { id }) => ctx.emitir('estres.cambia', { puntos: id === 'yoga' ? -5 : -1.5 }),
  },
};
