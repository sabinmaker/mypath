import { useId } from 'react';

const METALES = { oro: ['#e3b93f', '#93671a'], plata: ['#c3c9d2', '#7d8795'], bronce: ['#d59a63', '#80481f'] } as const;
export type Metal = keyof typeof METALES;
/** De qué metal es un título: las medallas lo dicen; las ligas y los grandes torneos son de oro. */
export const metalDe = (titulo: string): Metal => (/bronce/i.test(titulo) ? 'bronce' : /plata/i.test(titulo) ? 'plata' : /oro|champions|europ|mundial|liga|league|serie|bundes|campe|open|grand|título|nba/i.test(titulo) ? 'oro' : 'plata');
/** Una copa de metal, con su brillo y su peana. */
export function Copa({ metal }: { metal: Metal }) {
  const id = useId(), [claro, oscuro] = METALES[metal], tinte = `url(#${id})`;
  return (
    <svg className="copa" viewBox="0 0 100 124" aria-hidden>
      <defs><linearGradient id={id}><stop offset="0" stopColor={oscuro} /><stop offset=".28" stopColor="#fffdf0" /><stop offset=".5" stopColor={claro} /><stop offset=".78" stopColor={oscuro} /><stop offset="1" stopColor={claro} /></linearGradient></defs>
      <ellipse cx="50" cy="119" rx="34" ry="4" fill="#000" opacity=".2" />
      <path d="M26 18C2 14 4 56 34 58M74 18C98 14 96 56 66 58" fill="none" stroke={tinte} strokeWidth="6" />
      <path d="M22 8H78Q78 62 56 70V84H44V70Q22 62 22 8Z" fill={tinte} /><ellipse cx="50" cy="8" rx="28" ry="5" fill={oscuro} /><ellipse cx="50" cy="8.500" rx="24" ry="3.300" fill="#000" opacity=".33" />
      <path d="M36 84H64L68 96H32Z" fill={tinte} /><path d="M28 96H72V117H28Z" fill="#26282e" /><path d="M36 102H64V111H36Z" fill={tinte} />
    </svg>
  );
}
