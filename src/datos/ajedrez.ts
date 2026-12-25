/** Las reglas del ajedrez y alguien que juega contra ti. La casilla 0 es a8 y la 63, h1. Mayúsculas, blancas. */
export interface Tablero { casillas: string; turno: 'b' | 'n'; enroques: string; /** Casilla que se puede comer al paso, o −1. */ paso: number; /** Medias jugadas sin comer ni mover peones. */ quietas: number }
export interface Jugada { de: number; a: number; corona?: boolean }
export const INICIO: Tablero = { casillas: 'rnbqkbnrpppppppp................................PPPPPPPPRNBQKBNR', turno: 'b', enroques: 'KQkq', paso: -1, quietas: 0 };
export const NOMBRE_PIEZA: Record<string, string> = { p: 'peón', n: 'caballo', b: 'alfil', r: 'torre', q: 'dama', k: 'rey' };
export const casilla = (i: number) => `${'abcdefgh'[i % 8]}${8 - Math.floor(i / 8)}`;
const blanca = (x: string) => x !== '.' && x === x.toUpperCase(), rival = (t: 'b' | 'n') => (t === 'b' ? 'n' : 'b');
export const esDe = (x: string, t: 'b' | 'n') => x !== '.' && blanca(x) === (t === 'b');
const RECTAS = [[0, 1], [0, -1], [1, 0], [-1, 0]] as const, DIAGONALES = [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const, SALTOS = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]] as const, TODAS = [...RECTAS, ...DIAGONALES];
const en = (f: number, c: number) => f >= 0 && f < 8 && c >= 0 && c < 8;

function atacada(s: string, i: number, por: 'b' | 'n'): boolean {
  const f = i >> 3, c = i & 7, suya = (x: string | undefined, tipos: string) => !!x && x !== '.' && esDe(x, por) && tipos.includes(x.toLowerCase());
  const df = por === 'b' ? 1 : -1;
  for (const dc of [-1, 1]) if (en(f + df, c + dc) && suya(s[(f + df) * 8 + c + dc], 'p')) return true;
  for (const [a, b] of SALTOS) if (en(f + a, c + b) && suya(s[(f + a) * 8 + c + b], 'n')) return true;
  for (const [a, b] of TODAS) if (en(f + a, c + b) && suya(s[(f + a) * 8 + c + b], 'k')) return true;
  for (const [dirs, tipos] of [[RECTAS, 'rq'], [DIAGONALES, 'bq']] as const) for (const [a, b] of dirs) for (let n = 1; en(f + a * n, c + b * n); n++) { const x = s[(f + a * n) * 8 + c + b * n]!; if (x === '.') continue; if (suya(x, tipos)) return true; break; }
  return false;
}
export const enJaque = (t: Tablero, quien = t.turno) => atacada(t.casillas, t.casillas.indexOf(quien === 'b' ? 'K' : 'k'), rival(quien));

export function mover(t: Tablero, j: Jugada): Tablero {
  const s = [...t.casillas], x = s[j.de]!, tipo = x.toLowerCase(), come = s[j.a] !== '.';
  s[j.a] = j.corona ? (t.turno === 'b' ? 'Q' : 'q') : x;
  s[j.de] = '.';
  if (tipo === 'p' && j.a === t.paso) s[j.a + (t.turno === 'b' ? 8 : -8)] = '.';
  if (tipo === 'k' && Math.abs(j.a - j.de) === 2) { const corto = j.a > j.de, torre = corto ? j.a + 1 : j.a - 2; s[corto ? j.a - 1 : j.a + 1] = s[torre]!; s[torre] = '.'; }
  const fuera = [j.de, j.a].map((i) => ({ 0: 'q', 7: 'k', 4: 'kq', 56: 'Q', 63: 'K', 60: 'KQ' })[i] ?? '').join('');
  return { casillas: s.join(''), turno: rival(t.turno), enroques: [...t.enroques].filter((e) => !fuera.includes(e)).join(''), paso: tipo === 'p' && Math.abs(j.a - j.de) === 16 ? (j.a + j.de) / 2 : -1, quietas: come || tipo === 'p' ? 0 : t.quietas + 1 };
}
export function jugadas(t: Tablero): Jugada[] {
  const { casillas: s, turno } = t, lista: Jugada[] = [];
  for (let i = 0; i < 64; i++) {
    const x = s[i]!;
    if (!esDe(x, turno)) continue;
    const f = i >> 3, c = i & 7, tipo = x.toLowerCase();
    if (tipo === 'p') {
      const d = turno === 'b' ? -1 : 1, corona = f + d === 0 || f + d === 7, a = i + d * 8, pon = (n: number) => lista.push({ de: i, a: n, ...(corona && { corona: true }) });
      if (s[a] === '.') { pon(a); if (f === (turno === 'b' ? 6 : 1) && s[a + d * 8] === '.') lista.push({ de: i, a: a + d * 8 }); }
      for (const dc of [-1, 1]) if (en(f + d, c + dc) && ((s[a + dc] !== '.' && !esDe(s[a + dc]!, turno)) || a + dc === t.paso)) pon(a + dc);
      continue;
    }
    for (const [df, dc] of tipo === 'n' ? SALTOS : tipo === 'b' ? DIAGONALES : tipo === 'r' ? RECTAS : TODAS) for (let n = 1; en(f + df * n, c + dc * n); n++) {
      const a = (f + df * n) * 8 + c + dc * n;
      if (esDe(s[a]!, turno)) break;
      lista.push({ de: i, a });
      if (s[a] !== '.' || tipo === 'n' || tipo === 'k') break;
    }
    if (tipo === 'k' && !atacada(s, i, rival(turno))) for (const [letra, d, libres] of [[turno === 'b' ? 'K' : 'k', 1, [1, 2]], [turno === 'b' ? 'Q' : 'q', -1, [-1, -2, -3]]] as const)
      if (t.enroques.includes(letra) && libres.every((n) => s[i + n] === '.') && !atacada(s, i + d, rival(turno))) lista.push({ de: i, a: i + d * 2 });
  }
  return lista.filter((j) => !enJaque(mover(t, j), turno));
}
export type FinAjedrez = 'mate' | 'ahogado' | 'tablas';
export const finAjedrez = (t: Tablero): FinAjedrez | null => (!jugadas(t).length ? (enJaque(t) ? 'mate' : 'ahogado') : t.quietas >= 100 || /^[.kKnNbB]*$/.test(t.casillas) && t.casillas.replace(/[.kK]/g, '').length < 2 ? 'tablas' : null);

const VALE: Record<string, number> = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
/** Lo que valen las piezas, un poco más cuanto más al centro. */
function valorar(t: Tablero): number {
  let n = 0;
  for (let i = 0; i < 64; i++) {
    const x = t.casillas[i]!;
    if (x === '.') continue;
    const tipo = x.toLowerCase(), f = i >> 3, c = i & 7, centro = 7 - Math.abs(f - 3.5) - Math.abs(c - 3.5), lado = blanca(x) ? 1 : -1;
    n += lado * (VALE[tipo]! + (tipo === 'k' ? -centro * 3 : tipo === 'p' ? (blanca(x) ? 6 - f : f - 1) * 6 + centro * 2 : tipo === 'q' ? centro : centro * 5));
  }
  return t.turno === 'b' ? n : -n;
}
const orden = (t: Tablero, l: Jugada[]) => l.map((j) => ({ j, n: t.casillas[j.a] === '.' ? 0 : VALE[t.casillas[j.a]!.toLowerCase()]! * 10 - VALE[t.casillas[j.de]!.toLowerCase()]! })).sort((a, b) => b.n - a.n).map((x) => x.j);
function buscar(t: Tablero, fondo: number, alfa: number, beta: number): number {
  const l = jugadas(t);
  if (!l.length) return enJaque(t) ? -100_000 - fondo : 0;
  if (!fondo) return valorar(t);
  for (const j of orden(t, l)) { alfa = Math.max(alfa, -buscar(mover(t, j), fondo - 1, -beta, -alfa)); if (alfa >= beta) break; }
  return alfa;
}
/** `nivel` de 0 a 1: con poco nivel se despista a menudo. `suerte` da números de 0 a 1. */
export function responder(t: Tablero, nivel: number, suerte: () => number): Jugada {
  const l = jugadas(t), fondo = nivel > 0.6 ? 2 : 1, margen = 260 * (1 - nivel) + 8;
  if (suerte() < 0.24 * (1 - nivel)) return l[Math.floor(suerte() * l.length)]!;
  let mejor = l[0]!, max = -Infinity;
  for (const j of orden(t, l)) { const n = -buscar(mover(t, j), fondo, -Infinity, Infinity) + suerte() * margen; if (n > max) { max = n; mejor = j; } }
  return mejor;
}
