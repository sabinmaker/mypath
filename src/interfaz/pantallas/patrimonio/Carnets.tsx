import { useState } from 'react';
import { CARNETS, elCarnet, vehiculoPorId, type Carnet } from '../../../datos/vehiculos';
import { protagonista } from '../../../motor/consultas';
import { examinarse } from '../../../sistemas';
import { apruebaTeorico,  costeCarnet, examenTeorico, motivoNoExamen, momentosPractico, probabilidadExamen } from '../../../sistemas/bienes';
import { enMoneda } from '../../../sistemas/textos';
import { Estampa } from '../../Estampa';
import { DE_CARNET } from '../../estampas/tablas';
import { Preguntas } from '../Preguntas';
import { Fila, propio, type PropsPatrimonio } from './piezas';
import { Practico } from './Practico';

/** Los que se examinan en la calle; barcos y aviones tienen su propio práctico. */
const POR_CALLE = new Set<Carnet>(['AM', 'A', 'B']);

/** El examen entero: las preguntas y, si es de calle, el práctico. */
function Examen({ mundo, alCambiar, carnet, alCerrar }: PropsPatrimonio & { carnet: Carnet; alCerrar: () => void }) {
  const [respuestas, setRespuestas] = useState<number[] | null>(null);
  if (respuestas) return <Practico mundo={mundo} carnet={carnet} momentos={momentosPractico(mundo, carnet)} alCerrar={alCerrar} alTerminar={(n) => { alCerrar(); alCambiar(examinarse(mundo, carnet, respuestas, n)); }} />;
  return (
    <Preguntas titulo={`Examen teórico: ${CARNETS[carnet].nombre.toLowerCase()}`} preguntas={examenTeorico(mundo, carnet)} alCerrar={alCerrar}
      alTerminar={(r) => { if (POR_CALLE.has(carnet) && apruebaTeorico(mundo, carnet, r)) setRespuestas(r); else { alCerrar(); alCambiar(examinarse(mundo, carnet, r)); } }} />
  );
}

/** Avisa de que te falta el carnet de un vehículo y lleva al examen. */
export function SinCarnet({ mundo, alCambiar, modelo, frase }: PropsPatrimonio & { modelo: string; frase: string }) {
  const [abierto, setAbierto] = useState(false), carnet = vehiculoPorId(modelo).carnet!, motivo = propio(motivoNoExamen(mundo, carnet));
  return (
    <div className="sin-carnet">
      <p className="impide">{frase.replace('{carnet}', elCarnet(carnet))}</p>
      <button type="button" className="boton" disabled={!!motivoNoExamen(mundo, carnet)} onClick={() => setAbierto(true)}>Sacarte el carnet<small>{motivo ?? enMoneda(mundo, costeCarnet(mundo, carnet))}</small></button>
      {abierto && <Examen mundo={mundo} alCambiar={alCambiar} carnet={carnet} alCerrar={() => setAbierto(false)} />}
    </div>
  );
}

/** Los carnets que tienes y los que puedes sacarte. */
export function Carnets({ mundo, alCambiar }: PropsPatrimonio) {
  const [examen, setExamen] = useState<Carnet | null>(null), { carnets } = mundo.datos.bienes, facil = probabilidadExamen(mundo);
  if (protagonista(mundo).fallecimiento) return null;
  return (
    <section>
      <h2>Carnets</h2>
      <p className="tranquilo">Prepararse y examinarse gasta 12 de energía. Primero hay tres preguntas, y con dos aciertos pasas al práctico. {facil >= 0.7 ? 'Se te dará bien.' : facil >= 0.5 ? 'Tienes buenas posibilidades de aprobar.' : 'Es probable que necesites más de un intento.'}</p>
      <ul className="listado antes">
        {(Object.keys(CARNETS) as Carnet[]).map((c) => carnets.includes(c)
          ? <Fila key={c} dibujo={<Estampa de={DE_CARNET[c]!} />} titulo={CARNETS[c].nombre} detalle="Lo tienes" />
          : <Fila key={c} dibujo={<Estampa de={DE_CARNET[c]!} />} titulo={CARNETS[c].nombre} detalle={CARNETS[c].detalle} precio={enMoneda(mundo, costeCarnet(mundo, c))} motivo={motivoNoExamen(mundo, c)} boton="Examinarte" etiqueta={`Examinarte: ${CARNETS[c].nombre.toLowerCase()}`} alPulsar={() => setExamen(c)} />)}
      </ul>
      {examen && <Examen mundo={mundo} alCambiar={alCambiar} carnet={examen} alCerrar={() => setExamen(null)} />}
    </section>
  );
}
