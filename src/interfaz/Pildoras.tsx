import { Banknote, Frown, HeartHandshake, HeartPulse, Smile, Star, Wind, Zap } from 'lucide-react';
import type { Mundo } from '../motor/tipos';
import { enMoneda } from '../sistemas/textos';
import type { Cambios, Clave } from './cambios';

const NOMBRE: Record<Clave, string> = { afinidad: 'Afinidad', salud: 'Salud', felicidad: 'Felicidad', energia: 'Energía', estres: 'Estrés', dinero: 'Dinero', fama: 'Fama' };
const ICONO = { afinidad: HeartHandshake, salud: HeartPulse, felicidad: Smile, energia: Zap, estres: Wind, dinero: Banknote, fama: Star };

/** Lo que ha sumado o restado lo último que has hecho. Se ve unos segundos y se va. */
export function Pildoras({ mundo, cambios }: { mundo: Mundo; cambios: Cambios }) {
  return (
    <ul className="pildoras" key={cambios.vez} aria-label="Lo que ha cambiado">
      {cambios.lista.map(({ clave, suma, es }, i) => {
        const Icono = clave === 'felicidad' && suma < 0 ? Frown : ICONO[clave], cuanto = clave === 'dinero' ? enMoneda(mundo, Math.abs(suma)) : Math.abs(suma);
        return <li key={clave} data-es={es} style={{ animationDelay: `${i * 70}ms, ${4600 + i * 70}ms` }}><Icono aria-hidden size={19} /><span>{NOMBRE[clave]}</span><b>{suma > 0 ? '+' : '−'}{cuanto}</b></li>;
      })}
    </ul>
  );
}
