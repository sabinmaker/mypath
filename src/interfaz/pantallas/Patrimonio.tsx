import { useState } from 'react';
import { edadDe, protagonista } from '../../motor/consultas';
import { Opciones } from '../Opciones';
import { AvisoPendiente, LoUltimo } from './LoUltimo';
import { Cuentas } from './patrimonio/Cuentas';
import { Deudas } from './patrimonio/Deudas';
import { Herencia } from './patrimonio/Herencia';
import { Subastas } from './patrimonio/Subastas';
import type { PropsPatrimonio } from './patrimonio/piezas';

const PARTES = { cuentas: 'Cuentas', deudas: 'Préstamos', subastas: 'Subastas', herencia: 'Herencia' };
export type Parte = keyof typeof PARTES;
/** Todo lo que tiene que ver con dinero, esté en el apartado que esté. */
export type SitioDinero = Parte | 'casa' | 'inversiones' | 'empresas';

/** El dinero: cuentas, préstamos, subastas y herencia. La casa, las inversiones y la lotería están en «Actividades»; las empresas, en «Trabajo y estudios». */
export function Patrimonio({ inicio = 'cuentas', alIr, ...props }: PropsPatrimonio & { inicio?: Parte; alIr: (sitio: SitioDinero) => void }) {
  const { mundo } = props, [parte, setParte] = useState<Parte>(inicio);
  const adulta = edadDe(mundo, protagonista(mundo)) >= 14, ver = adulta ? parte : 'cuentas';
  return (
    <div className="lista patrimonio">
      {adulta && <Opciones nombre="Partes del dinero" valor={parte} opciones={Object.entries(PARTES) as [Parte, string][]} alElegir={setParte} />}
      <LoUltimo key={ver} mundo={mundo} />
      <AvisoPendiente mundo={mundo} />
      {ver === 'cuentas' ? <Cuentas {...props} irA={(s) => (s in PARTES ? setParte(s as Parte) : alIr(s))} /> : ver === 'deudas' ? <Deudas {...props} /> : ver === 'subastas' ? <Subastas {...props} /> : <Herencia {...props} />}
    </div>
  );
}
