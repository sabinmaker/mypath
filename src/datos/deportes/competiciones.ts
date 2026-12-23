/** Formatos y categorías reales, consultados el 22-12-2026 (Wikipedia, uefa.com, ATP/ITF). */
/** Ligas reales y número de equipos. */
export const LIGAS = {
  laliga: { nombre: 'LaLiga', paisId: 'es', equipos: 20 }, premier: { nombre: 'Premier League', paisId: 'gb', equipos: 20 }, seriea: { nombre: 'Serie A', paisId: 'it', equipos: 20 },
  bundesliga: { nombre: 'Bundesliga', paisId: 'de', equipos: 18 }, ligue1: { nombre: 'Ligue 1', paisId: 'fr', equipos: 18 }, nba: { nombre: 'NBA', paisId: 'us', equipos: 30 },
} as const;
/** Fase de liga de la Champions: los 8 primeros pasan a octavos y del 9.º al 24.º juegan una repesca. */
export const CHAMPIONS = { equipos: 36, directos: 8, repesca: 24 };

/** Puntos por ronda, de campeón a primera ronda. */
export const PUNTOS_TENIS = { slam: [2000, 1300, 800, 400, 200, 100, 50, 10], mil: [1000, 650, 400, 200, 100, 50, 10], quinientos: [500, 330, 200, 100, 50, 0] };
export const GRAND_SLAMS = [
  { id: 'australia', nombre: 'Abierto de Australia', superficie: 'dura' }, { id: 'roland-garros', nombre: 'Roland Garros', superficie: 'tierra' },
  { id: 'wimbledon', nombre: 'Wimbledon', superficie: 'hierba' }, { id: 'us-open', nombre: 'US Open', superficie: 'dura' },
] as const;

/** Categorías de la UFC con su límite en kilos. Cada una tiene campeón y 15 clasificados. */
export const PESOS_UFC = {
  hombre: [['Mosca', 56.7], ['Gallo', 61.2], ['Pluma', 65.8], ['Ligero', 70.3], ['Wélter', 77.1], ['Medio', 83.9], ['Semipesado', 93], ['Pesado', 120.2]],
  mujer: [['Paja', 52.2], ['Mosca', 56.7], ['Gallo', 61.2]],
} as const;
export const CLASIFICADOS_UFC = 15;

/** Clubes de otras ligas que estaban clasificados para la Champions 2026-27 en la fecha de consulta. Solo aparecen en Europa. */
export const INVITADOS: [nombre: string, ciudad: string, nivel: number, colores: [string, string]][] = [
  ['PSV Eindhoven', 'Eindhoven', 77, ['#c8202f', '#ffffff']], ['Feyenoord', 'Róterdam', 75, ['#c8202f', '#1b1b1b']], ['Porto', 'Oporto', 79, ['#1d4fa3', '#ffffff']], ['Sporting CP', 'Lisboa', 79, ['#12805c', '#ffffff']],
  ['Club Brujas', 'Brujas', 75, ['#1d4fa3', '#1b1b1b']], ['Slavia Praga', 'Praga', 71, ['#c8202f', '#ffffff']], ['Galatasaray', 'Estambul', 77, ['#f6c921', '#c8202f']], ['Shakhtar Donetsk', 'Donetsk', 71, ['#ee6c23', '#1b1b1b']],
  ['Celtic', 'Glasgow', 70, ['#12805c', '#ffffff']], ['AEK Atenas', 'Atenas', 70, ['#f6c921', '#1b1b1b']], ['LASK', 'Linz', 66, ['#1b1b1b', '#ffffff']], ['Viking', 'Stavanger', 66, ['#14284b', '#ffffff']],
  ['Bodø/Glimt', 'Bodø', 73, ['#f6c921', '#1b1b1b']], ['Olympiacos', 'El Pireo', 73, ['#c8202f', '#ffffff']],
];
/** El país de cada club invitado, por su ciudad. */
export const PAIS_INVITADO: Record<string, string> = {
  Eindhoven: 'nl', 'Róterdam': 'nl', Oporto: 'pt', Lisboa: 'pt', Brujas: 'be', Praga: 'cz', Estambul: 'tr', Donetsk: 'ua', Glasgow: 'gb', Atenas: 'gr', Linz: 'at', Stavanger: 'no', 'Bodø': 'no', 'El Pireo': 'gr',
};
/** Los clasificados reales de las cinco grandes ligas para la temporada en la que empieza el juego. */
export const CHAMPIONS_2026 = ['premier-arsenal', 'premier-manchester-city', 'premier-manchester-united', 'premier-aston-villa', 'premier-liverpool', 'seriea-inter', 'seriea-napoli', 'seriea-roma', 'seriea-como', 'laliga-barcelona', 'laliga-real-madrid', 'laliga-villarreal', 'laliga-atletico-de-madrid', 'laliga-real-betis', 'bundesliga-bayern-munich', 'bundesliga-borussia-dortmund', 'bundesliga-rb-leipzig', 'bundesliga-stuttgart', 'ligue1-paris-saint-germain', 'ligue1-lens', 'ligue1-lille', 'ligue1-lyon'];
export const PLAZAS_CHAMPIONS: Record<string, number> = { premier: 5, laliga: 5, seriea: 4, bundesliga: 4, ligue1: 4 };
export const COPAS: Record<string, string> = { laliga: 'Copa del Rey', premier: 'FA Cup', seriea: 'Copa de Italia', bundesliga: 'Copa de Alemania', ligue1: 'Copa de Francia' };
