/** Escudos y equipaciones, dibujados aquí con los colores y el estilo de cada club. No reproducen los oficiales. */
import { useId } from 'react';
import { estiloDe, type Campo, type Emblema, type Estilo, type Forma, type Patron } from '../datos/deportes/estilos';

export interface VistaClub { id: string; nombre: string; colores: [string, string]; deporte?: string }
const TINTA = '#17212e';
/** De 0, negro, a 1, blanco. */
function claridad(color: string): number {
  if (color.startsWith('oklch')) return Number(color.slice(6).trim().split(' ')[0]) ** 2;
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16) / 255);
  return 0.3 * r! + 0.59 * g! + 0.11 * b!;
}
const sobre = (fondo: string) => (claridad(fondo) > 0.5 ? TINTA : '#ffffff');
/** El primero que se distinga bien del fondo. */
const queSeVea = (fondo: string, ...colores: string[]) => colores.find((c) => Math.abs(claridad(c) - claridad(fondo)) > 0.28) ?? sobre(fondo);

// ───────── Escudo ─────────
const FORMAS: Record<Forma, string> = {
  clasico: 'M6 6h68v42c0 24-18 34-34 42C24 82 6 72 6 48z', punta: 'M40 4c12 7 22 9 34 9v34c0 24-18 36-34 45C24 83 6 71 6 47V13c12 0 22-2 34-9z', redondo: 'M40 8a40 40 0 1 1 0 80 40 40 0 0 1 0-80z', recto: 'M8 6h64v66L40 92 8 72z',
  rombo: 'M40 3 77 48 40 93 3 48z', ovalo: 'M40 4c22 0 34 20 34 44S62 92 40 92 6 72 6 48 18 4 40 4z', cinta: 'M8 6h64v84L40 76 8 90z',
};
const CAMPOS: Record<Campo, string> = {
  liso: '', rayas: 'M0 0h12v96H0zM23 0h11v96H23zM46 0h11v96H46zM68 0h12v96H68z', partido: 'M40 0h40v96H40z', cuartos: 'M40 0h40v48H40zM0 48h40v48H0z', faja: 'M0 36h80v28H0z', banda: 'M0 0h22l58 74v22H60L0 20z', jefe: 'M0 0h80v34H0z',
};
/** Símbolos sencillos, en un cuadro de 24. */
const EMBLEMAS: Record<Emblema, string> = {
  balon: 'M12 1a11 11 0 1 0 0 22 11 11 0 0 0 0-22zm0 6 4.8 3.5-1.8 5.6H9l-1.8-5.6z', estrella: 'm12 1 3.2 7.4 8 .7-6 5.3 1.8 7.9-7-4.2-7 4.2 1.8-7.9-6-5.3 8-.7z', corona: 'M2 19 1 6l6 5 5-8 5 8 6-5-1 13zM2 20.500h20V23H2z', torre: 'M4 2h4v3h2V2h4v3h2V2h4v7l-2 2v12h-4v-5a2 2 0 0 0-4 0v5H6V11L4 9z',
  olas: 'M1 6q3-4 6 0t5 0 5 0 6 0v4q-3 4-6 0t-5 0-5 0-6 0zM1 14q3-4 6 0t5 0 5 0 6 0v4q-3 4-6 0t-5 0-5 0-6 0z', sol: 'M12 6a6 6 0 1 1 0 12 6 6 0 0 1 0-12zM11 0h2v4h-2zM11 20h2v4h-2zM0 11h4v2H0zM20 11h4v2h-4zM2.800 4.200l1.400-1.400 3 3-1.400 1.400zM16.800 18.200l1.400-1.400 3 3-1.400 1.400zM19.800 2.800l1.400 1.400-3 3-1.400-1.400zM5.800 16.800l1.400 1.400-3 3-1.400-1.400z',
  rayo: 'M14 0 3 14h7L8 24l13-15h-8z', alas: 'M12 21C10 13 6 14 0 5c5 1 8 1 10 5l1-3h2l1 3c2-4 5-4 10-5-6 9-10 8-12 16z', arbol: 'M12 0c5 0 8 4 7 8 4 1 4 8-1 8h-4v5h3v3H7v-3h3v-5H6c-5 0-5-7-1-8-1-4 2-8 7-8z', monte: 'M0 21 8 6l4 7 4-10 8 18z',
  llama: 'M13 0c1 6 7 8 7 15a8 8 0 0 1-16 0c0-4 3-5 3-9 2 1 3 3 3 5 2-3 4-6 3-11z', ancla: 'M12 0a4 4 0 0 1 1.500 7.700V10H18v3h-4.500v7c3-.5 5-2 6-5l-2-.5L22 11l1 6-1.600-.8C20 21 16 24 12 24S4 21 2.600 16.200L1 17l1-6 4.500 3.500-2 .5c1 3 3 4.500 6 5v-7H6v-3h4.500V7.700A4 4 0 0 1 12 0z',
  barco: 'M11 0h2v2l8 11H13v3h10l-4 7H5l-4-7h10v-3H3L11 3z', cuernos: 'M1 1c0 6 3 8 7 8h8c4 0 7-2 7-8 2 7-1 12-5 13l-2 6-4 4-4-4-2-6C2 13-1 8 1 1z', garra: 'M3 1c3 6 4 13 1 20 5-5 6-13-1-20zM10 0c3 7 3 15 0 24 6-6 6-17 0-24zM17 1c3 6 3 13 0 20 6-5 6-14 0-20z', flor: 'M12 12C7 9 7 1 12 0c5 1 5 9 0 12zm0 0c3-5 11-5 12 0-1 5-9 5-12 0zm0 0c5 3 5 11 0 12-5-1-5-9 0-12zm0 0c-3 5-11 5-12 0 1-5 9-5 12 0z',
  rueda: 'M12 0a12 12 0 1 0 0 24 12 12 0 0 0 0-24zm-1.500 3.200v5.600L6.600 5.100a9 9 0 0 1 3.900-1.900zm3 0a9 9 0 0 1 3.900 1.900l-3.900 3.700zM3.200 10.500a9 9 0 0 1 1.500-3.200l3.900 3.200zm17.600 0h-5.400l3.900-3.200a9 9 0 0 1 1.500 3.200zM3.200 13.500h5.400l-3.900 3.200a9 9 0 0 1-1.500-3.200zm12.200 0h5.400a9 9 0 0 1-1.500 3.200zm-4.900 1.700v5.600a9 9 0 0 1-3.900-1.900zm3 0 3.900 3.700a9 9 0 0 1-3.900 1.900z',
  cruz: 'M9 0h6v9h9v6h-9v9H9v-9H0V9h9z', pico: 'M2 3c8-4 16 0 17 6l5 3-6 1c-1 6-5 9-10 11 1-4 0-6-3-8 3 0 5-1 6-3-5 0-8-4-9-10z', luna: 'M15 1a11.500 11.500 0 1 0 8 15A10 10 0 0 1 15 1z',
};

/** El de tamaño pequeño, para las tablas, deja fuera las letras. */
export function Escudo({ club, grande }: { club: VistaClub; grande?: boolean }) {
  const id = useId(), e = estiloDe(club), forma = FORMAS[e.forma], jefe = e.campo === 'jefe', fondo = e.cuerpo, otro = e.segundo;
  const borde = queSeVea(fondo, e.detalle, otro), disco = e.campo === 'liso' ? fondo : claridad(fondo) < claridad(otro) ? fondo : otro, signo = queSeVea(disco, otro, e.detalle, fondo), cinta = queSeVea(disco, e.detalle, otro, fondo);
  return (
    <svg className={`escudo ${grande ? 'grande' : ''}`} viewBox="-2 -1 84 98" aria-hidden>
      <clipPath id={id}><path d={forma} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <path d="M0 0h80v96H0z" fill={fondo} />
        <path d={CAMPOS[e.campo]} fill={otro} />
        {grande && <path d="M40 0h40v96H40z" fill="#000" opacity=".07" />}
        <path d={forma} fill="none" stroke={borde} strokeWidth={grande ? 9 : 11} />
      </g>
      <path d={forma} fill="none" stroke={TINTA} strokeWidth={grande ? 2.6 : 4} strokeLinejoin="round" />
      {grande ? (
        <>
          {!jefe && e.campo !== 'liso' && <circle cx="40" cy="57" r="17.500" fill={disco} stroke={borde} strokeWidth="2.500" />}
          <path d={EMBLEMAS[e.emblema]} transform="translate(27.500 44.500) scale(1.040)" fill={jefe ? queSeVea(fondo, otro, e.detalle) : signo} fillRule="evenodd" />
          {jefe ? <text x="40" y="28" textAnchor="middle" fill={queSeVea(otro, fondo, e.detalle)}>{e.iniciales}</text> : (
            <><path d="M14 17h52v18H14z" fill={cinta} stroke={TINTA} strokeWidth="1.600" /><text x="40" y="31.500" textAnchor="middle" fill={queSeVea(cinta, disco, fondo, otro)}>{e.iniciales}</text></>
          )}
        </>
      ) : <path d={EMBLEMAS[e.emblema]} transform="translate(23 29) scale(1.450)" fill={signo} stroke={disco} strokeWidth={e.campo === 'liso' ? 0 : 4} paintOrder="stroke" fillRule="evenodd" />}
    </svg>
  );
}

// ───────── Equipación ─────────
const MANGA = 'M58 12 102 12 124 20 152 52 134 74 120 62V148Q80 156 40 148V62L26 74 8 52 36 20z';
const CORTA = MANGA.replace('M58 12 102 12', 'M58 12C66 25 94 25 102 12L'), TIRANTES = 'M54 10C56 44 104 44 106 10L118 12C116 40 122 54 132 62L130 152Q80 160 30 152L28 62C38 54 44 40 42 12z';
const MANGAS = 'M36 20 8 52 26 74 40 62V50L47 16zM124 20 152 52 134 74 120 62V50L113 16z';
const DIBUJO: Record<Patron, string> = {
  liso: '', rayas: 'M17 0h14v160H17zM45 0h14v160H45zM73 0h14v160H73zM101 0h14v160h-14zM129 0h14v160h-14z', finas: Array.from({ length: 12 }, (_, i) => `M${13 + i * 12} 0h2v160h-2z`).join(''), aros: 'M0 30h160v17H0zM0 64h160v17H0zM0 98h160v17H0zM0 132h160v17H0z',
  franja: 'M0 66h160v30H0z', banda: 'M30 0h34l76 160h-36z', mitades: 'M80 0h80v160H80z', diagonal: 'M0 0l160 160H0z', cuartos: 'M80 0h80v80H80zM0 80h80v80H0z', mangas: MANGAS, faja: 'M62 0h36v160H62z', cruz: 'M72 0h16v160H72zM0 62h160v16H0z', pico: 'M20 36 80 82l60-46v24L80 106 20 60z', lado: 'M0 40h42v120H30zM160 40h-42v120h12z',
};
const bandas = (e: Estilo) => (e.patron === 'faja' ? 'M56 0h6v160h-6zM98 0h6v160h-6z' : '');

export function Equipacion({ club }: { club: VistaClub }) {
  const id = useId(), e = estiloDe(club), cancha = club.deporte === 'baloncesto' || club.deporte === 'voleibol', beisbol = club.deporte === 'beisbol', prenda = cancha ? TIRANTES : CORTA;
  const enFranja = e.patron === 'franja', cartel = enFranja ? e.segundo : e.cuerpo, letra = queSeVea(e.cuerpo, e.detalle, e.segundo), linea = { stroke: TINTA, strokeWidth: 2.4, strokeLinejoin: 'round' as const, fill: 'none' };
  const abajo = beisbol ? 'M168 56h56l10 140h-27l-11-92-11 92h-27z' : cancha ? 'M164 62h64l11 78h-37l-6-44-6 44h-37z' : 'M164 62h64l9 66h-35l-6-34-6 34h-35z', raya = queSeVea(e.pantalon, e.detalle, e.segundo, e.cuerpo), vuelta = queSeVea(e.medias, e.detalle, e.segundo, e.cuerpo);
  return (
    <svg className="equipacion" viewBox="2 2 242 200" aria-hidden>
      <clipPath id={`${id}c`}><path d={prenda} /></clipPath><clipPath id={`${id}p`}><path d={abajo} /></clipPath>
      <g clipPath={`url(#${id}c)`}>
        <path d="M0 0h160v164H0z" fill={e.cuerpo} />
        <path d={cancha && enFranja ? 'M0 54h160v26H0z' : DIBUJO[e.patron]} fill={e.segundo} /><path d={bandas(e)} fill={e.detalle} />
        <path d="M120 60v100h40V40zM44 100q10 24 2 60H30V90zM96 160q14-20 26-26v26z" fill="#000" opacity=".1" />
        {cancha ? <path d="M54 8C56 44 104 44 106 8M42 10C44 40 38 54 28 62M118 10C116 40 122 54 132 62" fill="none" stroke={e.detalle} strokeWidth="9" /> : <path d="M58 10C66 25 94 25 102 10M7 50 27 76M153 50 133 76" fill="none" stroke={e.detalle} strokeWidth="9" />}
        {beisbol && <path d="M80 20v136" stroke={queSeVea(e.cuerpo, e.detalle, e.segundo)} strokeWidth="3" strokeDasharray="3 13" />}
      </g>
      {cancha ? <g fill={letra} stroke={e.cuerpo} strokeWidth="5" paintOrder="stroke" textAnchor="middle"><text x="80" y="74" fontSize="19" fill={queSeVea(cartel, e.detalle, e.cuerpo)} stroke={cartel}>{e.iniciales}</text><text x="80" y="124" fontSize="46">{(e.iniciales.charCodeAt(0) + e.iniciales.charCodeAt(1)) % 23 + 1}</text></g> : (
        <svg x="96" y="42" width="17" height="20" viewBox="-2 -1 84 98"><path d={FORMAS[e.forma]} fill={queSeVea(e.cuerpo, e.detalle, e.segundo)} stroke={TINTA} strokeWidth="6" /><path d={EMBLEMAS[e.emblema]} transform="translate(20 26) scale(1.700)" fill={e.cuerpo} fillRule="evenodd" /></svg>
      )}
      <path d={prenda} {...linea} />
      {!cancha && <path d="M40 62 42 46M120 62 118 46" {...linea} strokeWidth={1.6} />}
      <g clipPath={`url(#${id}p)`}><path d="M150 50h100v150H150z" fill={e.pantalon} /><path d="M150 50h100v14H150z" fill="#000" opacity=".12" /><path d={beisbol ? 'M170 56 160 196M222 56l10 140' : 'M166 62l-10 78M226 62l10 78'} stroke={raya} strokeWidth="7" /></g>
      <path d={abajo} {...linea} />
      {!beisbol && !cancha && [168, 202].map((x) => <g key={x} transform={`translate(${x} 138)`}><path d="M0 0h18v32c0 6 8 8 10 14v8H4C-1 50 0 40 0 34z" fill={e.medias} /><path d="M0 0h18v9H0z" fill={vuelta} /><path d="M0 0h18v32c0 6 8 8 10 14v8H4C-1 50 0 40 0 34z" {...linea} /></g>)}
    </svg>
  );
}
