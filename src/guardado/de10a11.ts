/** Número fijo entre 0 y 1 a partir de un texto: así una partida antigua se completa siempre igual. */
function fijo(texto: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < texto.length; i++) h = Math.imul(h ^ texto.charCodeAt(i), 0x01000193);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}
/** Reparto en campana alrededor de `media`, sin salirse de los límites. */
const campana = (texto: string, media: number, ancho: number) =>
  Math.round(Math.min(98, Math.max(4, media + (fijo(`${texto}a`) + fijo(`${texto}b`) + fijo(`${texto}c`) - 1.5) * 2 * ancho)));

const ANIMO_ANTIGUO: Record<string, number> = { sociable: 2, alegre: 8, melancolico: -8, generoso: 2, tranquilo: 3, rencoroso: -3 };
const NUEVOS = ['creatividad', 'fisico', 'social'], TALENTOS = ['teatro', 'intelecto', 'social', 'negocios', 'liderazgo', 'ingenio'];
const DON: Record<string, string> = { teatro: 'teatro' };
const ESTILOS = ['informal', 'informal', 'informal', 'deportivo', 'clasico', 'clasico', 'aventurero', 'elegante'];
/** Donde ya hay algo parecido, lo nuevo sale de ahí. */
const PARECIDO: Record<string, (c: any) => number> = {
  creatividad: (c) => (c.talentos.dibujo + c.talentos.musica + c.talentos.escritura) / 3,
  fisico: (c) => c.talentos.deporte,
  social: (c) => c.potencial.carisma,
  intelecto: (c) => c.potencial.inteligencia,
  teatro: (c) => c.potencial.carisma,
};

/** Atributos, talentos y estilo nuevos. Lo que ya se sabía de cada persona no cambia. */
export function de10a11(mundo: any): any {
  const { caracter, aspecto, animo, ocio } = mundo.datos, yo = mundo.protagonistaId;
  mundo.datos.estres = {};
  mundo.datos.madurez = { tendencias: {}, ultimo: mundo.anio, cambios: [] };
  for (const [id, p] of Object.entries<any>(mundo.personas)) {
    const c = caracter[id], clave = `${mundo.semilla}:${id}`, edad = mundo.anio - p.nacimiento.anio;
    if (aspecto[id]) {
      aspecto[id].gracia = campana(`${clave}:gracia`, 50, 26);
      aspecto[id].estilo = ESTILOS[Math.floor(fijo(`${clave}:estilo`) * ESTILOS.length)];
    }
    if (!c) continue;
    for (const a of NUEVOS) {
      c.potencial[a] = campana(`${clave}:${a}`, 50 + (PARECIDO[a]!(c) - 50) * 0.5, 22);
      const parte = a !== 'fisico' ? Math.min(1, 0.5 + edad / 44) : edad < 22 ? 0.5 + (edad / 22) * 0.5 : edad < 35 ? 1 : Math.max(0.35, 1 - (edad - 35) * 0.0115);
      c.atributos[a] = Math.round(c.potencial[a] * parte * 10) / 10;
    }
    for (const h of TALENTOS) c.talentos[h] = campana(`${clave}:t:${h}`, 50 + ((PARECIDO[h]?.(c) ?? 50) - 50) * 0.4, 28);
    c.descubiertos = Object.keys(c.practicas).filter((h) => c.practicas[h] >= 3);
    c.experiencia = { ...c.practicas };
    c.racha = {};
    c.huella = Math.floor(fijo(`${clave}:huella`) * 2 ** 30) + 1;
    delete c.ultimaPractica;
    if (animo[id]) animo[id].caracter = Math.round((animo[id].caracter - c.rasgos.reduce((n: number, r: string) => n + (ANIMO_ANTIGUO[r] ?? 0), 0)) * 10) / 10 || 0;
    if (!p.fallecimiento) mundo.datos.estres[id] = edad < 6 ? 15 : 36;
  }
  const c = caracter[yo];
  for (const [id, anios] of Object.entries<number>(ocio.anios)) c.experiencia[id] = Math.max(c.experiencia[id] ?? 0, anios);
  // El teatro ha pasado a ser un talento más.
  for (const [id, h] of Object.entries(DON)) if (ocio.niveles[id] !== undefined) {
    c.habilidades[h] = Math.max(c.habilidades[h] ?? 0, ocio.niveles[id]);
    c.practicas[h] = ocio.anios[id] ?? 1;
    if (c.practicas[h] >= 3) c.descubiertos.push(h);
    delete ocio.niveles[id];
  }
  return mundo;
}
