import { Azar } from '../motor/azar';

/**
 * Fase 2 → fase 3. Añade carácter, aspecto y relaciones a quien ya existía.
 * Es independiente del resto del juego a propósito: debe seguir igual aunque los sistemas cambien.
 */
export function de1a2(mundo: any): any {
  const azar = new Azar(mundo);
  const acotar = (n: number, min: number, max: number) => Math.round(Math.min(max, Math.max(min, n)));
  const rasgos = [['sociable', 'timido'], ['alegre', 'melancolico'], ['valiente', 'prudente'], ['generoso', 'egoista'], ['tranquilo', 'impulsivo'], ['trabajador', 'perezoso']];
  const caracter: any = {}, aspecto: any = {};
  const yo = mundo.protagonistaId;

  for (const p of Object.values<any>(mundo.personas)) {
    p.progenitores = [p.madreId, p.padreId].filter(Boolean);
    delete p.madreId;
    delete p.padreId;
    const edad = p.fallecimiento?.edad ?? mundo.anio - p.nacimiento.anio;
    const potencial: any = {}, atributos: any = {}, talentos: any = {};
    for (const a of ['inteligencia', 'carisma', 'disciplina']) {
      potencial[a] = acotar(52 + azar.normal(14), 10, 95);
      atributos[a] = Math.round(potencial[a] * Math.min(1, 0.5 + edad / 44) * 10) / 10;
    }
    for (const h of ['musica', 'deporte', 'dibujo', 'cocina', 'escritura', 'manualidades']) talentos[h] = acotar(50 + azar.normal(19), 2, 99);
    const primero = azar.entero(0, 5);
    const segundo = (primero + azar.entero(1, 5)) % 6;
    caracter[p.id] = {
      potencial, atributos, talentos, habilidades: {}, practicas: {}, ultimaPractica: null,
      rasgos: [azar.elegir(rasgos[primero]!), azar.elegir(rasgos[segundo]!)],
      atraccion: p.sexo === 'hombre' ? 'mujeres' : 'hombres',
    };
    aspecto[p.id] = {
      piel: azar.entero(0, 3), pelo: azar.entero(0, 3), ojos: azar.entero(0, 3), rizo: azar.entero(0, 2), peinado: azar.entero(0, 3),
      cara: azar.entero(0, 2), nariz: azar.entero(0, 2), barba: azar.entero(0, 2), calvicie: azar.entero(0, 100) / 100,
    };
    if (!p.fallecimiento) mundo.datos.animo[p.id] ??= { valor: 72, caracter: 0 };
  }
  if (mundo.datos.sucesos.huellas.includes('guitarra')) caracter[yo].habilidades.musica = 20;

  const [madre, padre] = mundo.personas[yo].progenitores;
  const fin = Math.min(...[madre, padre].map((id) => mundo.personas[id].fallecimiento?.anio ?? Infinity));
  const casados = { a: madre, b: padre, tipo: 'matrimonio', desde: mundo.personas[yo].nacimiento.anio - 1 };
  const con: any = {};
  for (const id of [madre, padre]) {
    if (!mundo.personas[id].fallecimiento) con[id] = { cercania: 65, maxima: 80, desde: mundo.personas[yo].nacimiento.anio, quimica: 0 };
  }

  mundo.datos = {
    ...mundo.datos, caracter, aspecto,
    parejas: [fin === Infinity ? { ...casados, hasta: null } : { ...casados, hasta: fin, fin: 'muerte' }],
    vinculos: { con, compania: 0, ultimoIntento: null },
    // La decisión que estuviera a medias se descarta: algunas han cambiado.
    sucesos: { ...mundo.datos.sucesos, pendiente: null, huellas: mundo.datos.sucesos.huellas.filter((h: string) => h !== 'rencor') },
    diario: mundo.datos.diario.map((e: any) => ({ ...e, tipo: 'vida' })),
  };
  return mundo;
}
