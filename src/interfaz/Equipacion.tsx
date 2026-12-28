/** Escudos y equipaciones, dibujados aquí con los colores y el estilo de cada club. No reproducen los oficiales. */
import { useId } from 'react';
import { estiloDe, type Campo, type Emblema, type Forma, type Patron } from '../datos/deportes/estilos';

export interface VistaClub { id: string; nombre: string; colores: [string, string]; deporte?: string }
const TINTA = '#17212e';
/** De 0, negro, a 1, blanco. */
export function claridad(color: string): number {
  if (color.startsWith('oklch')) return Number(color.slice(6).trim().split(' ')[0]) ** 2;
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16) / 255);
  return 0.3 * r! + 0.59 * g! + 0.11 * b!;
}
const sobre = (fondo: string) => (claridad(fondo) > 0.5 ? TINTA : '#ffffff');
/** El primero que se distinga bien del fondo. */
export const queSeVea = (fondo: string, ...colores: string[]) => colores.find((c) => Math.abs(claridad(c) - claridad(fondo)) > 0.28) ?? sobre(fondo);

// ───────── Escudo ─────────
export const FORMAS: Record<Forma, string> = {
  clasico: 'M6 6h68v42c0 24-18 34-34 42C24 82 6 72 6 48z', punta: 'M40 4c12 7 22 9 34 9v34c0 24-18 36-34 45C24 83 6 71 6 47V13c12 0 22-2 34-9z', redondo: 'M40 8a40 40 0 1 1 0 80 40 40 0 0 1 0-80z', recto: 'M8 6h64v66L40 92 8 72z',
  rombo: 'M40 3 77 48 40 93 3 48z', ovalo: 'M40 4c22 0 34 20 34 44S62 92 40 92 6 72 6 48 18 4 40 4z', cinta: 'M8 6h64v84L40 76 8 90z',
};
export const CAMPOS: Record<Campo, string> = {
  liso: '', rayas: 'M0 0h12v96H0zM23 0h11v96H23zM46 0h11v96H46zM68 0h12v96H68z', partido: 'M40 0h40v96H40z', cuartos: 'M40 0h40v48H40zM0 48h40v48H0z', faja: 'M0 36h80v28H0z', banda: 'M0 0h22l58 74v22H60L0 20z', jefe: 'M0 0h80v34H0z',
};
/** Símbolos sencillos, en un cuadro de 24. */
export const EMBLEMAS: Record<Emblema, string> = {
  balon: 'M12 1a11 11 0 1 0 0 22 11 11 0 0 0 0-22zm0 6 4.8 3.5-1.8 5.6H9l-1.8-5.6z', estrella: 'm12 1 3.2 7.4 8 .7-6 5.3 1.8 7.9-7-4.2-7 4.2 1.8-7.9-6-5.3 8-.7z', corona: 'M2 19 1 6l6 5 5-8 5 8 6-5-1 13zM2 20.500h20V23H2z', torre: 'M4 2h4v3h2V2h4v3h2V2h4v7l-2 2v12h-4v-5a2 2 0 0 0-4 0v5H6V11L4 9z',
  olas: 'M1 6q3-4 6 0t5 0 5 0 6 0v4q-3 4-6 0t-5 0-5 0-6 0zM1 14q3-4 6 0t5 0 5 0 6 0v4q-3 4-6 0t-5 0-5 0-6 0z', sol: 'M12 6a6 6 0 1 1 0 12 6 6 0 0 1 0-12zM11 0h2v4h-2zM11 20h2v4h-2zM0 11h4v2H0zM20 11h4v2h-4zM2.800 4.200l1.400-1.400 3 3-1.400 1.400zM16.800 18.200l1.400-1.400 3 3-1.400 1.400zM19.800 2.800l1.400 1.400-3 3-1.400-1.400zM5.800 16.800l1.400 1.400-3 3-1.400-1.400z',
  rayo: 'M14 0 3 14h7L8 24l13-15h-8z', alas: 'M12 21C10 13 6 14 0 5c5 1 8 1 10 5l1-3h2l1 3c2-4 5-4 10-5-6 9-10 8-12 16z', arbol: 'M12 0c5 0 8 4 7 8 4 1 4 8-1 8h-4v5h3v3H7v-3h3v-5H6c-5 0-5-7-1-8-1-4 2-8 7-8z', monte: 'M0 21 8 6l4 7 4-10 8 18z',
  llama: 'M13 0c1 6 7 8 7 15a8 8 0 0 1-16 0c0-4 3-5 3-9 2 1 3 3 3 5 2-3 4-6 3-11z', ancla: 'M12 0a4 4 0 0 1 1.500 7.700V10H18v3h-4.500v7c3-.5 5-2 6-5l-2-.5L22 11l1 6-1.600-.8C20 21 16 24 12 24S4 21 2.600 16.200L1 17l1-6 4.500 3.500-2 .5c1 3 3 4.500 6 5v-7H6v-3h4.500V7.700A4 4 0 0 1 12 0z',
  barco: 'M11 0h2v2l8 11H13v3h10l-4 7H5l-4-7h10v-3H3L11 3z', cuernos: 'M1 1c0 6 3 8 7 8h8c4 0 7-2 7-8 2 7-1 12-5 13l-2 6-4 4-4-4-2-6C2 13-1 8 1 1z', garra: 'M3 1c3 6 4 13 1 20 5-5 6-13-1-20zM10 0c3 7 3 15 0 24 6-6 6-17 0-24zM17 1c3 6 3 13 0 20 6-5 6-14 0-20z', flor: 'M12 12C7 9 7 1 12 0c5 1 5 9 0 12zm0 0c3-5 11-5 12 0-1 5-9 5-12 0zm0 0c5 3 5 11 0 12-5-1-5-9 0-12zm0 0c-3 5-11 5-12 0 1-5 9-5 12 0z',
  rueda: 'M12 0a12 12 0 1 0 0 24 12 12 0 0 0 0-24zm-1.500 3.200v5.600L6.600 5.100a9 9 0 0 1 3.900-1.900zm3 0a9 9 0 0 1 3.900 1.900l-3.900 3.700zM3.200 10.500a9 9 0 0 1 1.500-3.200l3.900 3.200zm17.600 0h-5.400l3.900-3.200a9 9 0 0 1 1.500 3.200zM3.200 13.500h5.400l-3.900 3.200a9 9 0 0 1-1.500-3.200zm12.200 0h5.400a9 9 0 0 1-1.500 3.200zm-4.900 1.700v5.600a9 9 0 0 1-3.900-1.900zm3 0 3.900 3.700a9 9 0 0 1-3.900 1.900z',
  cruz: 'M9 0h6v9h9v6h-9v9H9v-9H0V9h9z', pico: 'M2 3c8-4 16 0 17 6l5 3-6 1c-1 6-5 9-10 11 1-4 0-6-3-8 3 0 5-1 6-3-5 0-8-4-9-10z', luna: 'M15 1a11.500 11.500 0 1 0 8 15A10 10 0 0 1 15 1z',
};

/** Con relieve y borde de metal. El de tamaño pequeño, para las tablas, deja fuera las letras. */
export function Escudo({ club, grande }: { club: VistaClub; grande?: boolean }) {
  const id = useId(), e = estiloDe(club), forma = FORMAS[e.forma], jefe = e.campo === 'jefe', fondo = e.cuerpo, otro = e.segundo;
  const disco = e.campo === 'liso' ? fondo : claridad(fondo) < claridad(otro) ? fondo : otro, signo = queSeVea(disco, otro, e.detalle, fondo), cinta = queSeVea(disco, e.detalle, otro, fondo);
  return (
    <svg className={`escudo ${grande ? 'grande' : ''}`} viewBox="-2 -1 84 98" aria-hidden>
      <defs>
        <clipPath id={id}><path d={forma} /></clipPath>
        <linearGradient id={`${id}l`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".55" /><stop offset=".45" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".38" /></linearGradient>
        <linearGradient id={`${id}o`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f7e6a8" /><stop offset=".5" stopColor="#b98a2e" /><stop offset="1" stopColor="#f1d98c" /></linearGradient>
      </defs>
      <path d={forma} fill={`url(#${id}o)`} stroke={`url(#${id}o)`} strokeWidth="3" strokeLinejoin="round" />
      <g transform="translate(40 48) scale(.9) translate(-40 -48)">
        <g clipPath={`url(#${id})`}>
          <path d="M0 0h80v96H0z" fill={fondo} />
          <path d={CAMPOS[e.campo]} fill={otro} stroke="#000" strokeOpacity=".25" strokeWidth="1" />
          {grande && (jefe ? <text x="40" y="29" textAnchor="middle" fill={queSeVea(otro, fondo, e.detalle)}>{e.iniciales}</text> : <>
            <path d="M0 15h80v20H0z" fill={cinta} stroke="#000" strokeOpacity=".3" /><text x="40" y="30.500" textAnchor="middle" fill={queSeVea(cinta, disco, fondo, otro)}>{e.iniciales}</text>
            {e.campo !== 'liso' && <circle cx="40" cy="59" r="17.500" fill={disco} stroke={`url(#${id}o)`} strokeWidth="2.500" />}
          </>)}
          <path d={EMBLEMAS[e.emblema]} transform={grande ? 'translate(27.500 46.500) scale(1.040)' : 'translate(22 28) scale(1.500)'} fill={jefe && grande ? queSeVea(fondo, otro, e.detalle) : signo} stroke={grande ? '#000' : disco} strokeOpacity={grande ? 0.25 : 1} strokeWidth={grande ? 0.8 : e.campo === 'liso' ? 0 : 3.6} paintOrder="stroke" fillRule="evenodd" />
          <path d="M0 0h80v96H0z" fill={`url(#${id}l)`} />
        </g>
        <path d={forma} fill="none" stroke="#000" strokeOpacity=".42" strokeWidth={grande ? 1.4 : 2.4} strokeLinejoin="round" />
      </g>
    </svg>
  );
}

// ───────── Camiseta ─────────
const CORTA = 'M78 14C90 28 130 28 142 14L172 25Q190 44 210 84L176 102L165 84Q163 150 168 204Q110 214 52 204Q57 150 55 84L44 102L10 84Q30 44 48 25Z';
const TIRANTES = 'M74 12C78 64 142 64 146 12L166 16C162 54 170 78 188 90L182 206Q110 216 38 206L32 90C50 78 58 54 54 16Z';
const MANGAS = 'M165 0h60v110l-49-8-11-18zM0 0h55v84l-11 18-44 8z';
const veces = (n: number, d: (i: number) => string) => Array.from({ length: n }, (_, i) => d(i)).join('');
export const DIBUJO: Record<Patron, string> = {
  liso: '', rayas: veces(6, (i) => `M${23 + i * 38} 0h19v220h-19z`), finas: veces(13, (i) => `M${17 + i * 15.5} 0h3v220h-3z`), aros: veces(5, (i) => `M0 ${42 + i * 44}h220v22H0z`),
  franja: 'M0 92h220v42H0z', banda: 'M42 0h44l100 220h-46z', mitades: 'M110 0h110v220H110z', diagonal: 'M0 0l220 220H0z', cuartos: 'M110 0h110v112H110zM0 112h110v108H0z', mangas: MANGAS, faja: 'M84 0h52v220H84z', cruz: 'M100 0h20v220h-20zM0 86h220v20H0z', pico: 'M36 44 110 108l74-64v34l-74 64L36 78z', lado: 'M0 78h60q14 70-4 142H0zM220 78h-60q-14 70 4 142h56z',
};

/** La camiseta de un club, con su tela y sus pliegues. */
export function Equipacion({ club, numero }: { club: VistaClub; numero?: number }) {
  const id = useId(), e = estiloDe(club), cancha = club.deporte === 'baloncesto' || club.deporte === 'voleibol', beisbol = club.deporte === 'beisbol', prenda = cancha ? TIRANTES : CORTA;
  // El número va sobre lo que haya en el pecho.
  const pecho = e.patron === 'franja' || e.patron === 'faja' ? e.segundo : e.cuerpo, letra = queSeVea(pecho, e.detalle, e.segundo, e.cuerpo), dorsal = numero ?? (e.iniciales.charCodeAt(0) + (e.iniciales.charCodeAt(1) || 0)) % 23 + 1, clara = claridad(e.cuerpo) > 0.5;
  return (
    <svg className="equipacion" viewBox="4 6 212 204" aria-hidden>
      <defs>
        <clipPath id={`${id}c`}><path d={prenda} /></clipPath><filter id={`${id}b`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3.600" /></filter>
        <linearGradient id={`${id}t`} x1="0" y1="0" x2="1" y2=".25"><stop offset="0" stopColor="#000" stopOpacity=".2" /><stop offset=".3" stopColor="#fff" stopOpacity={clara ? 0.35 : 0.14} /><stop offset=".62" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".3" /></linearGradient>
      </defs>
      <path d={prenda} fill={e.cuerpo} />
      <g clipPath={`url(#${id}c)`}>
        <path d="M0 0h220v220H0z" fill={e.cuerpo} /><path d={DIBUJO[e.patron]} fill={e.segundo} />
        {e.patron === 'faja' && <path d="M76 0h8v220h-8zM136 0h8v220h-8z" fill={e.detalle} />}
        {cancha ? <path d="M74 8C78 64 142 64 146 8M54 12C58 54 50 78 30 92M166 12C162 54 170 78 190 92" fill="none" stroke={e.detalle} strokeWidth="13" /> : <><path d="M172 25Q160 50 165 90M48 25Q60 50 55 90" stroke={e.detalle} strokeWidth="4" fill="none" /><path d="M8 80L46 100M212 80L174 100" stroke={e.detalle} strokeWidth="11" /></>}
        <path d="M50 199Q110 209 170 199" stroke={e.detalle} strokeWidth="6" fill="none" />
        {beisbol && <path d="M110 26v186" stroke={letra} strokeWidth="4" strokeDasharray="4 18" />}
        <path d="M0 0h220v220H0z" fill={`url(#${id}t)`} />
        <g filter={`url(#${id}b)`} fill="none" stroke="#1b2230" strokeOpacity={clara ? 0.36 : 0.5}><path d="M62 92Q84 120 70 200M158 92Q138 126 152 200" strokeWidth="7" /><path d="M96 60Q104 130 92 206M126 70Q118 140 130 206" strokeWidth="4" />{!cancha && <path d="M58 88Q80 80 88 60M162 88Q142 80 134 60" strokeWidth="5" />}</g>
        <g filter={`url(#${id}b)`} stroke="#fff" strokeOpacity={clara ? 0.7 : 0.26} fill="none"><path d="M80 96Q94 140 82 200M144 100Q132 140 142 200M24 62Q34 52 42 38" strokeWidth="4" /></g>
      </g>
      {!cancha && <><path d="M78 14C90 32 130 32 142 14" fill="none" stroke={e.detalle} strokeWidth="7" /><path d="M80 12Q110 24 140 12Q110 5 80 12" fill="#000" opacity=".45" />
        <svg x="130" y="52" width="22" height="26" viewBox="-2 -1 84 98"><path d={FORMAS[e.forma]} fill={queSeVea(e.cuerpo, e.detalle, e.segundo)} stroke="#0006" strokeWidth="5" /><path d={EMBLEMAS[e.emblema]} transform="translate(20 26) scale(1.700)" fill={e.cuerpo} fillRule="evenodd" /></svg></>}
      {cancha && <text x="110" y="100" textAnchor="middle" fontSize="24" fill={letra} stroke={pecho} strokeWidth="4" paintOrder="stroke">{e.iniciales}</text>}
      <text x="110" y={cancha ? 160 : 148} textAnchor="middle" fontSize="56" fill={letra} stroke={pecho} strokeWidth="5" paintOrder="stroke">{dorsal}</text>
      <path d={prenda} fill="none" stroke="#000" strokeOpacity=".28" strokeWidth="1.400" strokeLinejoin="round" />
    </svg>
  );
}
