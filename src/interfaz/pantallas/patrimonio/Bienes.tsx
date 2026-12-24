import { useState } from 'react';
import { medioDe, vehiculoPorId, type Medio } from '../../../datos/vehiculos';
import { protagonista } from '../../../motor/consultas';
import { valorVehiculo } from '../../../sistemas/bienes';
import { enMoneda } from '../../../sistemas/textos';
import { TusCosas } from '../actividades/Compras';
import { DibujoVehiculo } from '../../escenas/Vehiculo';
import { Opciones } from '../../Opciones';
import type { PropsPatrimonio } from './piezas';
import { AccionesVehiculo, comoVaVehiculo, TiendaVehiculos } from './Vehiculos';

const DONDE: [Medio, string][] = [['tierra', 'En el garaje'], ['agua', 'En el puerto'], ['aire', 'En el hangar']];
export const TIENDAS: [Medio, string][] = [['tierra', 'Coches y motos'], ['agua', 'Barcos'], ['aire', 'Helicópteros y aviones']];
export function Bienes({ mundo, alCambiar }: PropsPatrimonio) {
  const [medio, setMedio] = useState<Medio>('tierra'), viva = !protagonista(mundo).fallecimiento, { vehiculos } = mundo.datos.bienes;
  return (
    <>
      {DONDE.map(([m, titulo]) => [titulo, vehiculos.filter((v) => medioDe(v.modelo) === m)] as const).filter(([, l]) => l.length).map(([titulo, lista]) => (
        <section key={titulo}>
          <h2>{titulo}</h2>
          <div className="propiedades">
            {lista.map((v) => (
              <article key={v.id}>
                <DibujoVehiculo de={v.modelo} />
                <header><h3>{vehiculoPorId(v.modelo).nombre}</h3><b>{enMoneda(mundo, valorVehiculo(mundo, v))}</b></header>
                <p>{vehiculoPorId(v.modelo).que}. {comoVaVehiculo(mundo, v)}</p>
                {viva && <AccionesVehiculo mundo={mundo} alCambiar={alCambiar} v={v} />}
              </article>
            ))}
          </div>
        </section>
      ))}
      <TusCosas mundo={mundo} alCambiar={alCambiar} />
      {viva && <Opciones nombre="Qué quieres comprar" valor={medio} opciones={TIENDAS} alElegir={setMedio} />}
      <TiendaVehiculos key={medio} mundo={mundo} alCambiar={alCambiar} medio={medio} />
    </>
  );
}
