import { useId } from 'react';
import type { Aspecto } from '../../sistemas/aspecto';
import type { Sexo } from '../../motor/tipos';
import { coronilla, type Tamano } from '../Retrato';

export type Joya = 'tiara' | 'corona';
/** Lo que lleva en la cabeza quien es de la familia real. Va encima de su foto. */
export function Corona({ de, aspecto, sexo, edad, tamano = 'media' }: { de: Joya; aspecto: Aspecto; sexo: Sexo; edad: number; tamano?: Tamano }) {
  const id = `j${useId().replace(/\W/g, '')}`;
  return (
    <svg className="joya-real" data-de={de} style={coronilla(aspecto, sexo, edad, tamano, de === 'tiara' ? 128 : 150)} viewBox={de === 'tiara' ? '-40 -32 80 46' : '-42 -52 84 66'} aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffe9a8" /><stop offset=".45" stopColor="#c8963c" /><stop offset=".7" stopColor="#f3cf7c" /><stop offset="1" stopColor="#8a5f1f" /></linearGradient>
        <linearGradient id={`${id}t`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#4d0f1a" /><stop offset=".45" stopColor="#a8303f" /><stop offset="1" stopColor="#5a1420" /></linearGradient>
      </defs>
      {de === 'tiara' ? <>
        <path d="M-37 11Q-35-3-27-7Q-22 3-16-5Q-10-14 0-27Q10-14 16-5Q22 3 27-7Q35-3 37 11Q0-8-37 11z" fill={`url(#${id})`} stroke="#fff3cf" strokeWidth="1.2" />
        {[[0, -13, 4], [-15, -1, 2.7], [15, -1, 2.7], [-27, 1, 2.2], [27, 1, 2.2]].map(([x, y, r]) => <g key={x}><circle cx={x} cy={y} r={r} fill="#e9fbff" /><circle cx={x! - r! * 0.3} cy={y! - r! * 0.3} r={r! * 0.35} fill="#fff" /></g>)}
      </> : <>
        <path d="M-31 2C-40-18-28-34-10-33Q0-38 10-33C28-34 40-18 31 2Q0-8-31 2z" fill={`url(#${id}t)`} />
        <path d="M-33 3C-44-20-28-39-1-37M33 3C44-20 28-39 1-37M-15-1C-20-18-12-32 0-37C12-32 20-18 15-1" fill="none" stroke={`url(#${id})`} strokeWidth="4.6" />
        {[[-35, -9], [-35.5, -19], [-27, -30], [-14, -36], [35, -9], [35.5, -19], [27, -30], [14, -36]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="2" fill="#fffaf0" />)}
        <path d="M-35 12Q0-3 35 12L33 1Q0-13-33 1z" fill={`url(#${id})`} stroke="#7a5218" strokeWidth=".8" />
        <circle cy="-42" r="4.4" fill={`url(#${id})`} /><path d="M-1.300-51h2.600v3h3v2.500h-3v3h-2.600v-3h-3V-48h3z" fill="#f3cf7c" />
        {[[-24, 3.5, '#2f7fc4'], [-12, 0, '#e9fbff'], [0, -1.5, '#b3273a'], [12, 0, '#e9fbff'], [24, 3.5, '#2f7fc4']].map(([x, y, c]) => <g key={x}><ellipse cx={x} cy={y} rx="3.2" ry="2.6" fill={c as string} /><circle cx={Number(x) - 1} cy={Number(y) - 1} r=".9" fill="#fff" opacity=".85" /></g>)}
      </>}
    </svg>
  );
}
