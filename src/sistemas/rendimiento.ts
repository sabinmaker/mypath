import { CAMPOS_CREATIVOS, DON_DEL_CAMPO, TOPE_REFUERZO } from '../datos/formacion';
import { HOLGURAS } from '../datos/cuna';
import { habilidadEnFrase } from '../datos/caracter';
import { tituloPorId } from '../datos/titulos';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Mundo } from '../motor/tipos';
import { felicidadDe } from './animo';
import { caracterDe, porRasgos } from './caracter';
import { calidadEscolar, paisDe } from './lugar';
import { faltaIdioma } from './residencia';
import { limitar, saludDe } from './salud';
import { conPapel, vinculoCon } from './vinculos';

/** Cuánto pesa la inteligencia. En primaria, poco; en la universidad, según lo difícil que sea la carrera. */
const PESO = { infantil: 0.03, primaria: 0.032, eso: 0.055, bach: 0.065, titulo: 0.055, oposicion: 0.065 };
/** Desde aquí, cada décima cuesta más. */
const CUESTA = 8;
/** Qué parte se conserva por encima del 8. Lo ponen fácil la inteligencia, o el talento para el estudio con disciplina. */
function facilidad(mundo: Mundo): number {
  const { curso: c } = mundo.datos.estudios, yo = protagonista(mundo), edad = edadDe(mundo, yo), madurez = edad < 25 ? 1 - 0.5 * 0.88 ** edad : 1, { atributos, talentos } = caracterDe(mundo, yo.id);
  if (!c || c.etapa === 'infantil' || c.etapa === 'primaria') return 1;
  const capaz = Math.max(atributos.inteligencia / madurez, talentos.intelecto * 0.7 + (atributos.disciplina / madurez) * 0.3), dificil = c.etapa === 'titulo' ? tituloPorId(c.id!).dificultad : 0;
  return limitar(0.25 + (capaz - 45) / 45 - Math.max(0, dificil) * 0.15, 0.2, 1);
}
/** La nota con un curso mejor o peor de lo esperado. */
export function notaConSuerte(mundo: Mundo, suerte: number): number {
  const nota = notaPrevista(mundo), libre = Math.max(0, CUESTA - nota);
  return suerte <= libre ? nota + suerte : nota + libre + (suerte - libre) * facilidad(mundo);
}

/** De qué depende la nota de este curso. Todo suma o resta décimas, y nada decide por sí solo. */
export function causasNota(mundo: Mundo): { base: number; causas: [texto: string, puntos: number][] } {
  const { curso: c, esfuerzo, refuerzo } = mundo.datos.estudios;
  if (!c) return { base: 0, causas: [] };
  const yo = protagonista(mundo), edad = edadDe(mundo, yo), { atributos, talentos } = caracterDe(mundo, yo.id);
  const t = c.etapa === 'titulo' ? tituloPorId(c.id!) : null;
  // A cada edad se exige lo que toca: un niño no compite con un adulto.
  const madurez = edad < 25 ? 1 - 0.5 * 0.88 ** edad : 1;
  const { empleo } = mundo.datos.trabajo, { grado, adicciones } = mundo.datos.habitos, { baja } = mundo.datos.enfermedades;
  const causas: [string, number][] = [];
  const suma = (texto: string, puntos: number) => { if (Math.abs(puntos) >= 0.005) causas.push([texto, puntos]); };

  suma('Inteligencia', (atributos.inteligencia / madurez - 55) * (PESO[c.etapa] + (t?.dificultad ?? 0) * 0.03));
  suma('Disciplina', (atributos.disciplina / madurez - 55) * 0.03);
  if (t) {
    const don = DON_DEL_CAMPO[t.campo];
    suma(don === 'intelecto' ? 'Tu talento para el estudio' : `Tu talento: ${habilidadEnFrase(don)}`, (talentos.intelecto - 50) * (don === 'intelecto' ? 0.01 : 0.005) + (don === 'intelecto' ? 0 : (talentos[don] - 50) * 0.006));
    if (CAMPOS_CREATIVOS.includes(t.campo)) suma('Creatividad', (atributos.creatividad - 50) * 0.01);
  } else suma('Tu talento para el estudio', (talentos.intelecto - 50) * 0.01);
  suma('Tu forma de ser', porRasgos(mundo, yo.id, 'estudio'));
  suma({ poco: 'Estudias poco', normal: '', mucho: 'Estudias a fondo' }[esfuerzo], { poco: -1.1, normal: 0, mucho: 0.9 }[esfuerzo]);
  suma('Lo que has preparado este curso', Math.min(TOPE_REFUERZO, refuerzo));

  const animo = (felicidadDe(mundo, yo.id) - 65) * 0.012;
  suma(animo > 0 ? 'Tienes motivación' : 'Te falta motivación', animo);
  suma('Tu salud', -baja * 1.4 - Math.max(0, 55 - saludDe(mundo, yo.id)) * 0.012);
  if (edad >= 14) suma(grado.sueno === 0 ? 'Duermes poco' : 'Duermes bien', [-0.3, 0, 0.12][grado.sueno]!);
  suma('El estrés', -Math.max(0, (mundo.datos.estres[yo.id] ?? 0) - 55) * 0.02);
  suma('Una dependencia', -Math.max(0, ...Object.values(adicciones).map((n) => n ?? 0)) * 0.009);

  const profe = conPapel(mundo, 'profesor')[0];
  if (profe) suma(`Tu relación con ${persona(mundo, profe).nombre}`, (vinculoCon(mundo, profe)!.cercania - 40) * 0.006);
  if (edad <= 18) suma('El dinero en casa', HOLGURAS[mundo.datos.cuna.holgura].nota);
  if (edad < 23) {
    const cerca = yo.progenitores.filter((id) => !persona(mundo, id).fallecimiento).map((id) => vinculoCon(mundo, id)?.cercania ?? 40);
    suma('El apoyo de tu familia', cerca.length ? limitar((Math.max(...cerca) - 72) * 0.008, -0.35, 0.18) : -0.3);
  }
  suma('El centro', { publico: 0, concertado: 0.1, privado: 0.3 }[c.centro.tipo] - Math.max(0, 1 - calidadEscolar(paisDe(mundo))) * (c.centro.tipo === 'privado' ? 0.3 : 0.7));
  suma('Te estás adaptando al centro', -(c.adapta ?? 0) * 0.3);
  suma('No dominas el idioma', -faltaIdioma(mundo) * 1.6);
  suma('Trabajas a la vez', !empleo ? 0 : empleo.jornada === 'completa' ? -1.1 : empleo.jornada === 'parcial' ? -0.35 : 0);
  const base = 6.575 + { infantil: 2, primaria: 1.1, eso: 0, bach: -0.35, titulo: 0, oposicion: 0 }[c.etapa] - (t?.dificultad ?? 0), cruda = base + causas.reduce((n, [, p]) => n + p, 0);
  suma('Del 8 para arriba cuesta más', -Math.max(0, cruda - CUESTA) * (1 - facilidad(mundo)));
  return { base, causas };
}

/** Nota que cabe esperar, de 0 a 10, si nada cambia. */
export function notaPrevista(mundo: Mundo): number {
  const { base, causas } = causasNota(mundo);
  return base + causas.reduce((n, [, p]) => n + p, 0);
}
