/** Lo que hay dentro de algunas aficiones: instrumentos, estilos y especialidades. Cada una tiene su propia barra. */
export interface Variante { id: string; nombre: string; /** «Has dedicado parte del año a…» */ hacer: string }
const v = (id: string, nombre: string, hacer: string): Variante => ({ id, nombre, hacer });
export const VARIANTES: Record<string, Variante[]> = {
  musica: [
    v('guitarra', 'Guitarra', 'tocar la guitarra'), v('electrica', 'Guitarra eléctrica', 'tocar la guitarra eléctrica'), v('piano', 'Piano', 'tocar el piano'), v('teclado', 'Teclado', 'tocar el teclado'), v('bajo', 'Bajo', 'tocar el bajo'), v('bateria', 'Batería', 'tocar la batería'), v('violin', 'Violín', 'tocar el violín'),
    v('viola', 'Viola', 'tocar la viola'), v('violonchelo', 'Violonchelo', 'tocar el violonchelo'), v('contrabajo', 'Contrabajo', 'tocar el contrabajo'), v('flauta', 'Flauta', 'tocar la flauta'), v('clarinete', 'Clarinete', 'tocar el clarinete'), v('saxofon', 'Saxofón', 'tocar el saxofón'), v('trompeta', 'Trompeta', 'tocar la trompeta'),
    v('trombon', 'Trombón', 'tocar el trombón'), v('acordeon', 'Acordeón', 'tocar el acordeón'), v('banjo', 'Banjo', 'tocar el banjo'), v('ukelele', 'Ukelele', 'tocar el ukelele'), v('armonica', 'Armónica', 'tocar la armónica'), v('arpa', 'Arpa', 'tocar el arpa'), v('tambor', 'Tambor', 'tocar el tambor'), v('xilofono', 'Xilófono', 'tocar el xilófono'), v('cajon', 'Cajón flamenco', 'tocar el cajón'),
  ],
  dibujo: [v('oleo', 'Óleo', 'pintar al óleo'), v('acuarela', 'Acuarela', 'pintar con acuarela'), v('digital', 'Arte digital', 'dibujar en digital'), v('escultura', 'Escultura', 'esculpir')],
  teatro: [v('drama', 'Drama', 'hacer teatro dramático'), v('comedia', 'Comedia', 'hacer comedia'), v('musical', 'Teatro musical', 'hacer teatro musical'), v('doblaje', 'Doblaje', 'practicar doblaje'), v('monologos', 'Monólogos', 'escribir y contar monólogos')],
  escritura: [v('relato', 'Relato', 'escribir relatos'), v('poesia', 'Poesía', 'escribir poesía'), v('novela', 'Novela', 'escribir una novela'), v('guion', 'Guion', 'escribir guiones')],
  baile: [v('clasico', 'Clásico', 'bailar clásico'), v('flamenco', 'Flamenco', 'bailar flamenco'), v('urbano', 'Urbano', 'bailar danza urbana'), v('salon', 'De salón', 'bailar bailes de salón')],
  cocina: [v('tradicional', 'Tradicional', 'cocinar recetas de siempre'), v('reposteria', 'Repostería', 'hacer postres'), v('alta', 'Alta cocina', 'practicar alta cocina')],
  fotografia: [v('retrato', 'Retrato', 'hacer retratos'), v('moda', 'Moda', 'hacer fotos de moda'), v('naturaleza', 'Naturaleza', 'hacer fotos de naturaleza'), v('prensa', 'Prensa', 'hacer fotos de prensa')],
  videojuegos: [v('disparos', 'Disparos', 'jugar a juegos de disparos'), v('estrategia', 'Estrategia', 'jugar a juegos de estrategia'), v('deportes', 'Deportes', 'jugar a juegos de deportes')],
};
/** Los instrumentos salen cada uno como una afición; los demás estilos se eligen dentro de la suya. */
export const SUELTAS = new Set(['musica']);
export const estiloDe = (aficion: string, id: string) => `${aficion}:${id}`;
export const varianteDe = (clave: string): Variante | undefined => { const [a, id] = clave.split(':'); return id ? VARIANTES[a!]?.find((x) => x.id === id) : undefined; };

/** Las artes marciales van por cinturones. */
export interface Cinturon { nombre: string; color: string; /** Años de práctica normal hasta poder pedir el siguiente. */ anios: number }
const VAL: Record<string, string> = { blanco: '#e9edf0', amarillo: '#f0c419', naranja: '#ee7f1e', verde: '#2f9a4d', azul: '#2467c9', morado: '#7b3fa8', rojo: '#d2313a', marron: '#7a4a27', negro: '#17191d' };
const grados = (x: string): Cinturon[] => x.split(' ').map((g) => { const [n, anios] = g.split('='); return { nombre: n === 'marron' ? 'marrón' : n!, color: VAL[n!]!, anios: Number(anios) }; });
/** En el negro, los años son los que cuesta cada dan. */
export const CINTURONES: Record<string, { pieza: 'Cinturón' | 'Brazalete'; grados: Cinturon[] }> = {
  karate: { pieza: 'Cinturón', grados: grados('blanco=0.9 amarillo=0.9 naranja=1.1 verde=1.7 azul=1.9 marron=2.4 negro=3.5') },
  judo: { pieza: 'Cinturón', grados: grados('blanco=1 amarillo=1 naranja=1 verde=2 azul=2 marron=2.4 negro=3.5') },
  taekwondo: { pieza: 'Cinturón', grados: grados('blanco=0.8 amarillo=1 verde=1.3 azul=1.5 rojo=2 negro=3') },
  jiujitsu: { pieza: 'Cinturón', grados: grados('blanco=2.3 azul=2.8 morado=2.8 marron=2.4 negro=4') },
  kickboxing: { pieza: 'Cinturón', grados: grados('blanco=0.7 amarillo=0.8 naranja=0.9 verde=1.2 azul=1.5 marron=2 negro=3.5') },
  muaythai: { pieza: 'Brazalete', grados: grados('blanco=0.8 amarillo=1 verde=1.3 azul=1.6 rojo=2.2 negro=3.5') },
};
