import { dibujoVehiculo, VISTA_VEHICULO } from './coches';
import { Dibujo } from './Escenario';

/** Un vehículo con el logo de su marca. */
export const DibujoVehiculo = ({ de }: { de: string }) => <Dibujo clase="auto-dibujo" vista={VISTA_VEHICULO} corte="xMidYMid slice" s={dibujoVehiculo(de)} />;
