import type { DeporteId } from './deportes';

/**
 * Premios individuales que existen de verdad y cómo se deciden, consultados el 25-12-2026
 * (uefa.com, nba.com y prensa, atptour.com, pgatour.com, world.rugby, motogp.com, cyclingnews.com). `{liga}` es la liga en la que se dan.
 */
export const PREMIOS = {
  balonoro: ['futbol', 'Balón de Oro', 'Votan periodistas: cuenta lo que haces tú, después los títulos de tu equipo y por último la deportividad.'],
  yashin: ['futbol', 'Trofeo Yashin', 'El Balón de Oro de quien juega en la portería.'],
  kopa: ['futbol', 'Trofeo Kopa', 'Para quien mejor ha jugado sin haber cumplido 21 años.'],
  muller: ['futbol', 'Trofeo Gerd Müller', 'Para quien más goles ha marcado, también en las copas.'],
  bota: ['futbol', 'Bota de Oro', 'Goles en liga multiplicados por lo difícil que es esa liga.'],
  dtfutbol: ['futbol', 'Mejor entrenador del año', 'Por los títulos y por sacar más de lo esperado de su equipo.'],
  pichichi: ['futbol', 'Trofeo Pichichi', 'Más goles en LaLiga.'],
  botapremier: ['futbol', 'Bota de Oro de la Premier League', 'Más goles en la liga inglesa.'],
  capocannoniere: ['futbol', 'Capocannoniere', 'Más goles en la liga italiana.'],
  canon: ['futbol', 'Torjägerkanone', 'Más goles en la liga alemana.'],
  goleador: ['futbol', 'Máximo goleador de {liga}', 'Más goles en la liga.'],
  zamora: ['futbol', 'Trofeo Zamora', 'Menos goles encajados por partido en LaLiga. Hay que haber jugado casi todos.'],
  porteroliga: ['futbol', 'Mejor portero de {liga}', 'Menos goles encajados por partido. Hay que haber jugado casi todos.'],

  mvpnba: ['baloncesto', 'Mejor jugador de la NBA', 'Lo votan periodistas entre quienes han jugado al menos 65 partidos.'],
  defensor: ['baloncesto', 'Mejor defensor de la NBA', 'Lo votan periodistas, con 65 partidos como mínimo. Cuentan la defensa, los rebotes y los bloqueos.'],
  novatonba: ['baloncesto', 'Novato del año de la NBA', 'Solo en tu primera temporada en la NBA.'],
  sexto: ['baloncesto', 'Mejor sexto hombre de la NBA', 'Para quien sale desde el banquillo en más de la mitad de sus partidos.'],
  mejorado: ['baloncesto', 'Jugador más mejorado de la NBA', 'Para quien más ha crecido de un año a otro, con 65 partidos como mínimo.'],
  mvpfinales: ['baloncesto', 'Mejor jugador de las finales', 'Se vota al acabar la final, casi siempre en el equipo campeón.'],
  anotador: ['baloncesto', 'Máximo anotador de la NBA', 'Más puntos por partido.'],
  reboteador: ['baloncesto', 'Máximo reboteador de la NBA', 'Más rebotes por partido.'],
  asistente: ['baloncesto', 'Máximo asistente de la NBA', 'Más asistencias por partido.'],
  dtnba: ['baloncesto', 'Mejor entrenador de la NBA', 'Por la temporada de su equipo.'],

  uno: ['tenis', 'Número uno del mundo', 'No se vota: más puntos en el ranking al acabar el año.'],
  itf: ['tenis', 'Campeón del mundo de la ITF', 'La federación mira todo el año, y pesan más los Grand Slam.'],
  novatotenis: ['tenis', 'Revelación del año del circuito', 'Lo votan los propios tenistas entre quienes entran por primera vez entre los cien mejores.'],
  mejoratenis: ['tenis', 'Tenista que más ha mejorado', 'Lo votan los tenistas entre quienes acaban el año mucho más arriba.'],

  boxeador: ['boxeo', 'Boxeador del año', 'Lo elige la prensa por los rivales vencidos y los cinturones del año.'],
  nocaut: ['boxeo', 'Nocaut del año', 'Una victoria antes del límite que se recuerde.'],
  promesa: ['boxeo', 'Promesa del año', 'Para jóvenes profesionales que todavía no han perdido.'],
  luchador: ['mma', 'Luchador del año', 'Por los rivales vencidos y los títulos del año.'],
  finalizacion: ['mma', 'Finalización del año', 'La mejor victoria antes del límite.'],
  revelacionmma: ['mma', 'Revelación del año', 'Para quien da el salto en sus primeros años en la UFC.'],

  worldrugby: ['rugby', 'Jugador del año de World Rugby', 'Solo cuentan los partidos entre selecciones, así que hace falta nivel de selección.'],
  revelacionrugby: ['rugby', 'Revelación del año de World Rugby', 'Para quien acaba de empezar con su selección y ya se nota.'],
  ensayos: ['rugby', 'Más ensayos de {liga}', 'Más ensayos en la liga.'],

  puntosvoley: ['voleibol', 'Máximo anotador de {liga}', 'Más puntos por partido.'],
  colocador: ['voleibol', 'Mejor colocador de {liga}', 'El mejor en su puesto durante la temporada.'],
  rematador: ['voleibol', 'Mejor rematador de {liga}', 'El mejor en su puesto durante la temporada.'],
  central: ['voleibol', 'Mejor central de {liga}', 'El mejor en su puesto durante la temporada.'],

  cyyoung: ['beisbol', 'Premio Cy Young', 'Para quien mejor lanza. Lo votan periodistas en Estados Unidos.'],
  lanzador: ['beisbol', 'Mejor lanzador de {liga}', 'Para quien mejor lanza de la liga.'],
  guante: ['beisbol', 'Guante de Oro', 'Para quien mejor defiende. Lo votan sobre todo los entrenadores.'],
  bate: ['beisbol', 'Bate de Plata', 'Para quien mejor batea.'],

  diamante: ['atletismo', 'Trofeo de la Liga de Diamante', 'Más puntos sumando las reuniones del año.'],
  atleta: ['atletismo', 'Atleta del año', 'Se vota por los resultados del año, y el Mundial pesa mucho.'],
  emergente: ['atletismo', 'Estrella emergente del año', 'Para quien destaca sin haber cumplido 20 años.'],
  copanatacion: ['natacion', 'Ganador de la Copa del Mundo de natación', 'Más puntos sumando las pruebas del año.'],
  nadador: ['natacion', 'Nadador del año', 'Se vota por los resultados del año, y el Mundial pesa mucho.'],
  nadadormundial: ['natacion', 'Mejor nadador del Mundial', 'Por los resultados en el Mundial.'],
  uci: ['ciclismo', 'Número uno del ranking mundial de ciclismo', 'Más puntos sumando las carreras del año.'],
  velo: ['ciclismo', 'Bicicleta de Oro', 'Lo vota un jurado de periodistas de todo el mundo por la temporada entera.'],
  montana: ['ciclismo', 'Maillot de la montaña del Tour', 'Más puntos en los puertos del Tour.'],
  verde: ['ciclismo', 'Maillot verde del Tour', 'Más puntos en las llegadas del Tour. Es cosa de esprínteres.'],
  blanco: ['ciclismo', 'Maillot blanco del Tour', 'El mejor de la general sin haber cumplido 26 años.'],
  fedex: ['golf', 'Ganador de la FedExCup', 'Más puntos al terminar la temporada.'],
  golfista: ['golf', 'Jugador del año del PGA Tour', 'Lo votan los propios jugadores del circuito.'],
  novatogolf: ['golf', 'Novato del año del PGA Tour', 'Solo en tu primera temporada en el circuito. Lo votan los jugadores.'],
  nelson: ['golf', 'Premio Byron Nelson', 'La media de golpes más baja del año.'],
  f1: ['automovilismo', 'Campeón del mundo de Fórmula 1', 'Más puntos sumando los grandes premios.'],
  novatof1: ['automovilismo', 'Novato del año de Fórmula 1', 'Solo en tu primera temporada.'],
  pole: ['automovilismo', 'Trofeo a la pole', 'Más veces en el primer puesto de salida.'],
  vuelta: ['automovilismo', 'Premio a la vuelta rápida', 'Más vueltas rápidas en carrera.'],
  motogp: ['motociclismo', 'Campeón del mundo de MotoGP', 'Más puntos sumando los grandes premios.'],
  novatomoto: ['motociclismo', 'Novato del año de MotoGP', 'Más puntos entre quienes corren su primera temporada.'],
  clasificador: ['motociclismo', 'Mejor clasificador del año', 'Los mejores puestos de salida de la temporada.'],
  globo: ['invierno', 'Globo de Cristal general', 'Más puntos de la Copa del Mundo entre todas las pruebas.'],
  descenso: ['invierno', 'Globo de Cristal de descenso', 'Más puntos de la Copa del Mundo en descenso.'],
  eslalon: ['invierno', 'Globo de Cristal de eslalon', 'Más puntos de la Copa del Mundo en eslalon.'],

  mvpliga: [null, 'Mejor jugador de {liga}', 'Cuentan tu nivel, tus números y dónde acaba tu equipo.'],
  novatoliga: [null, 'Novato del año de {liga}', 'Solo en tu primera temporada en la liga.'],
} satisfies Record<string, [DeporteId | null, string, string]>;
export type PremioId = keyof typeof PREMIOS;
/** Los que hay en un deporte, incluidos los de cualquier liga. */
export const premiosDe = (id: DeporteId, equipo: boolean): PremioId[] => (Object.keys(PREMIOS) as PremioId[]).filter((k) => PREMIOS[k][0] === id || (equipo && PREMIOS[k][0] === null)).filter((k) => !k.startsWith('dt'));

const EN_FEMENINO: [RegExp, string][] = [
  [/(M|m)ejor jugador\b/g, '$1ejor jugadora'], [/^Jugador\b/, 'Jugadora'], [/más mejorado/, 'más mejorada'], [/Novato/, 'Novata'], [/Campeón/, 'Campeona'], [/Ganador\b/, 'Ganadora'], [/Máximo/, 'Máxima'], [/goleador\b/, 'goleadora'], [/anotador\b/, 'anotadora'], [/reboteador\b/, 'reboteadora'],
  [/portero/, 'portera'], [/defensor\b/, 'defensora'], [/sexto hombre/, 'sexta jugadora'], [/Boxeador\b/, 'Boxeadora'], [/Luchador\b/, 'Luchadora'], [/colocador\b/, 'colocadora'], [/rematador\b/, 'rematadora'], [/lanzador\b/, 'lanzadora'], [/(N|n)adador\b/, '$1adadora'], [/clasificador\b/, 'clasificadora'],
];
export const nombrePremio = (id: PremioId, sexo: 'hombre' | 'mujer', liga = 'la liga') => { const n = PREMIOS[id][1]; return (sexo === 'mujer' ? EN_FEMENINO.reduce((t, [de, a]) => t.replace(de, a), n) : n).replace('{liga}', liga); };
