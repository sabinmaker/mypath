import { vehiculoPorId } from '../../../datos/vehiculos';
import { protagonista } from '../../../motor/consultas';
import { valorVehiculo } from '../../../sistemas/bienes';
import { enMoneda } from '../../../sistemas/textos';
import { TusCosas } from '../actividades/Compras';
import { DibujoVehiculo } from '../../escenas/Vehiculo';
import type { PropsPatrimonio } from './piezas';
import { AccionesVehiculo, comoVaVehiculo, TiendaVehiculos } from './Vehiculos';

export function Bienes({ mundo, alCambiar }: PropsPatrimonio) {
  const viva = !protagonista(mundo).fallecimiento, { vehiculos } = mundo.datos.bienes;
  return (
    <>
      {vehiculos.length > 0 && (
        <section>
          <h2>En el garaje</h2>
          <div className="propiedades">
            {vehiculos.map((v) => (
              <article key={v.id}>
                <DibujoVehiculo de={v.modelo} />
                <header><h3>{vehiculoPorId(v.modelo).nombre}</h3><b>{enMoneda(mundo, valorVehiculo(mundo, v))}</b></header>
                <p>{vehiculoPorId(v.modelo).que}. {comoVaVehiculo(mundo, v)}</p>
                {viva && <AccionesVehiculo mundo={mundo} alCambiar={alCambiar} v={v} />}
              </article>
            ))}
          </div>
        </section>
      )}
      <TusCosas mundo={mundo} alCambiar={alCambiar} />
      <TiendaVehiculos mundo={mundo} alCambiar={alCambiar} />
    </>
  );
}
