import { CLUBES } from '../datos/deportes/clubes';
import { anadirLigas } from '../sistemas/deportes';
import { enCompeticion, sueldoPro } from '../sistemas/atleta';

/**
 * Arabia Saudí, Argentina y Brasil pasan a tener su liga de verdad. Si en la partida ya existía la inventada, cada equipo se convierte en uno real,
 * del mejor al peor, menos el tuyo: sigues donde estabas y con tus compañeros. Los contratos se ponen al día con lo que paga cada liga.
 */
export function de33a34(mundo: any): any {
  const mio = mundo.datos.atleta?.equipo?.clubId as string | undefined;
  for (const [liga, pais] of [['saudi', 'sa'], ['argentina', 'ar'], ['brasileirao', 'br']] as const) {
    const vieja = mundo.datos.deportes.ligas[`futbol-${pais}-1`];
    if (!vieja) continue;
    const clubes = mundo.datos.deportes.clubes, reales = [...CLUBES[liga]].sort((a, b) => b.nivel - a.nivel);
    const cambia = new Map<string, string>([[vieja.id, liga]]);
    [...vieja.equipos].filter((x: string) => x !== mio).sort((a: string, b: string) => clubes[b].rep - clubes[a].rep).forEach((x: string, i: number) => { if (reales[i]) cambia.set(x, reales[i]!.id); });
    const cambiar = (v: any): any => {
      if (typeof v === 'string') return cambia.get(v) ?? v;
      if (Array.isArray(v)) return v.map(cambiar);
      return v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [cambia.get(k) ?? k, cambiar(x)])) : v;
    };
    for (const parte of ['deportes', 'atleta']) mundo.datos[parte] = cambiar(mundo.datos[parte]);
  }
  anadirLigas(mundo);
  const e = mundo.datos.atleta?.equipo, empleo = mundo.datos.trabajo.empleo, club = e?.tipo === 'pro' && mundo.datos.deportes.clubes[e.clubId];
  if (club && empleo && empleo.empresa === club.nombre) {
    const vale = sueldoPro(mundo, club, enCompeticion(mundo));
    if (vale > e.sueldo) e.sueldo = empleo.sueldo = vale;
  }
  return mundo;
}
