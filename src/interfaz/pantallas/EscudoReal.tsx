import { useId } from 'react';

const CAMPOS: [string, string, string][] = [['#8c2433', '#4f111c', '#1f4a78'], ['#1f4a78', '#0f2745', '#8c2433'], ['#1f6350', '#0d342a', '#6b2a5c'], ['#5a2a68', '#2f1238', '#1f6350'], ['#22303f', '#101a24', '#8c2433'], ['#7a3b16', '#431d08', '#1f4a78']];
/** Lo que lleva cada Casa en su escudo: torre, árbol, barco o ave, todo dibujado para el juego. */
const PIEZAS = [
  <g key="torre"><path d="M-13 17V-8h-3v-9h6v4h5v-4h10v4h5v-4h6v9h-3v25z" /><path d="M-4 17V7a4 4 0 0 1 8 0v10zM-8-3h4v5h-4zM4-3h4v5H4z" fill="#3a2408" opacity=".75" /></g>,
  <g key="arbol"><path d="M-2.500 18L-1.500 5h3l1 13q5 0 7 2.500h-19Q-7 18-2.500 18z" /><path d="M0-19c6-1 9 3 8 7c6 0 9 5 5 9c3 5-2 10-7 8c-3 4-9 4-12 0c-5 2-10-3-7-8c-4-4-1-9 5-9c-1-4 2-8 8-7z" /><path d="M-7-4q3 3 6 0M1-10q3 3 6 0M2 1q3 2 5-1" stroke="#3a2408" strokeOpacity=".5" fill="none" strokeWidth="1.400" /></g>,
  <g key="barco"><path d="M-17 6h34q-3 11-10 11H-8q-7 0-9-11z" /><path d="M-1.200 5v-24h2.400V5z" /><path d="M3-17q14 7 11 20H3zM-3-14q-12 7-10 17h10z" /><path d="M-15 20q4-3 7.500 0t7.500 0t7.500 0t7.500 0" stroke="currentColor" fill="none" strokeWidth="2" /></g>,
  <g key="ave"><path d="M0-18q5 0 5 5l4 1.500L5-9q1 3 0 5q9-9 15-8q-2 14-13 17q1 6 4 10l-6-3l-5 7l-5-7l-6 3q3-4 4-10q-11-3-13-17q6-1 15 8q-1-2 0-5q-1-9 5-9z" /><circle cx="1.500" cy="-13" r="1" fill="#3a2408" /></g>,
];
/** El escudo de una Casa: sus colores y sus figuras salen de su nombre, así que siempre es el mismo. */
export function EscudoReal({ casa }: { casa: string }) {
  const id = `e${useId().replace(/\W/g, '')}`, n = [...casa].reduce((x, c) => x * 31 + c.charCodeAt(0), 7) >>> 0, [a, b, c] = CAMPOS[n % CAMPOS.length]!, una = PIEZAS[(n >>> 3) % 4], otra = PIEZAS[((n >>> 3) + 1 + ((n >>> 6) % 3)) % 4];
  return (
    <svg className="escudo-real" viewBox="0 0 120 152" role="img" aria-label={`Escudo de la Casa de ${casa}`}>
      <defs>
        <linearGradient id={`${id}o`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffe9a8" /><stop offset=".45" stopColor="#c8963c" /><stop offset=".7" stopColor="#f3cf7c" /><stop offset="1" stopColor="#8a5f1f" /></linearGradient>
        <linearGradient id={`${id}a`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient>
        <linearGradient id={`${id}c`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={c} /><stop offset="1" stopColor="#12181f" /></linearGradient>
        <linearGradient id={`${id}l`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity=".28" /><stop offset=".45" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".3" /></linearGradient>
        <clipPath id={`${id}r`}><path d="M15 50H105V96Q105 128 60 147Q15 128 15 96z" /></clipPath>
      </defs>
      <path d="M9 44H111V96Q111 133 60 152Q9 133 9 96z" fill={`url(#${id}o)`} />
      <g clipPath={`url(#${id}r)`}>
        <rect x="15" y="50" width="90" height="100" fill={`url(#${id}a)`} /><path d="M60 50H105V98H60zM15 98H60V150H15z" fill={`url(#${id}c)`} />
        <path d="M60 50V148M15 98H105" stroke={`url(#${id}o)`} strokeWidth="2.500" />
        <g fill={`url(#${id}o)`} color="#c8963c"><g transform="translate(37 75) scale(.92)">{una}</g><g transform="translate(83 75) scale(.92)">{otra}</g><g transform="translate(40 115) scale(.72)">{otra}</g><g transform="translate(80 115) scale(.72)">{una}</g></g>
        <rect x="15" y="50" width="90" height="100" fill={`url(#${id}l)`} />
      </g>
      <g transform="translate(60 34)"><path d="M-34 8L-39-14Q-29-4-22-8L-14-22Q-8-10 0-12Q8-10 14-22L22-8Q29-4 39-14L34 8Q0 0-34 8z" fill={`url(#${id}o)`} stroke="#7a5218" strokeWidth="1" />{[[-39, -16], [-14, -24], [14, -24], [39, -16], [0, -14]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3.400" fill="#fff6dc" stroke="#b98a35" />)}{[[-20, 0, '#b3273a'], [0, -3, '#2f7fc4'], [20, 0, '#b3273a']].map(([x, y, k]) => <ellipse key={x} cx={x} cy={y} rx="3.600" ry="2.800" fill={k as string} />)}</g>
    </svg>
  );
}
