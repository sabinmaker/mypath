import { dibujoVehiculo, VISTA_VEHICULO } from './coches';
import { Dibujo } from './Escenario';
import { BULTO } from './realce';

/** Un vehículo con el logo de su marca. */
export const DibujoVehiculo = ({ de, sinLogo = false }: { de: string; sinLogo?: boolean }) => <Dibujo clase="auto-dibujo" vista={VISTA_VEHICULO} corte="xMidYMid slice" s={dibujoVehiculo(de, !sinLogo)} bulto={BULTO.vehiculo} />;
