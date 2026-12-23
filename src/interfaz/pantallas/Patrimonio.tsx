import { useState } from 'react';
import { edadDe, protagonista } from '../../motor/consultas';
import { CasaPorDentro } from '../escenas/CasaPorDentro';
import { Opciones } from '../Opciones';
import { Bienes } from './patrimonio/Bienes';
import { Casa } from './patrimonio/Casa';
import { Cuentas } from './patrimonio/Cuentas';
import { Deudas } from './patrimonio/Deudas';
import { Herencia } from './patrimonio/Herencia';
import { Inversion } from './patrimonio/Inversion';
import { Loteria } from './patrimonio/Loteria';
import { Negocios } from './patrimonio/Negocios';
import { Subastas } from './patrimonio/Subastas';
import type { PropsPatrimonio } from './patrimonio/piezas';

const PARTES = { cuentas: 'Cuentas', deudas: 'Préstamos', casa: 'Casa', bienes: 'Bienes', subastas: 'Subastas', negocios: 'Empresas', inversion: 'Bolsa', loteria: 'Lotería', herencia: 'Herencia' };
export type Parte = keyof typeof PARTES;

export function Patrimonio({ inicio = 'cuentas', alAbrirPersona, alMascotas, ...props }: PropsPatrimonio & { inicio?: Parte; alAbrirPersona: (id: string) => void; alMascotas: () => void }) {
  const { mundo } = props, { diario, sucesos } = mundo.datos;
  const [parte, setParte] = useState<Parte>(inicio);
  // Solo se cuenta lo que ha ocurrido desde que se abrió esta parte.
  const [desde, setDesde] = useState(diario.length);
  const ultimas = diario.slice(desde).slice(-2), adulta = edadDe(mundo, protagonista(mundo)) >= 14, ver = adulta ? parte : 'cuentas';
  const irA = (p: Parte) => { setParte(p); setDesde(diario.length); };
  return (
    <div className="lista patrimonio">
      {adulta && <Opciones nombre="Partes del patrimonio" valor={parte} opciones={Object.entries(PARTES) as [Parte, string][]} alElegir={irA} />}
      {ultimas.length > 0 && <section className="lo-ultimo" aria-live="polite">{ultimas.map((e, i) => <p key={`${desde}-${i}`}>{e.texto}</p>)}</section>}
      {sucesos.pendiente && <p className="tranquilo">Tienes una decisión pendiente en «Este año». Tómala antes de mover dinero.</p>}
      {(ver === 'casa' || !adulta) && !protagonista(mundo).fallecimiento && <CasaPorDentro mundo={mundo} alAbrirPersona={alAbrirPersona} alMascotas={alMascotas} alBienes={irA} />}
      {ver === 'cuentas' ? <Cuentas {...props} irA={irA} /> : ver === 'deudas' ? <Deudas {...props} /> : ver === 'casa' ? <Casa {...props} /> : ver === 'bienes' ? <Bienes {...props} /> : ver === 'subastas' ? <Subastas {...props} /> : ver === 'negocios' ? <Negocios {...props} /> : ver === 'inversion' ? <Inversion {...props} /> : ver === 'loteria' ? <Loteria {...props} /> : <Herencia {...props} />}
    </div>
  );
}
