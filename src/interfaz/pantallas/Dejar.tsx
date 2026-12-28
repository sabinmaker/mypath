import { useState } from 'react';
import { Dialogo } from '../Dialogo';

/** Un botón de los que no tienen vuelta atrás: pregunta antes. */
export function Dejar({ texto, titulo, detalle, alDejar }: { texto: string; titulo: string; detalle: string; alDejar: () => void }) {
  const [abierto, setAbierto] = useState(false);
  return (
    <>
      <button className="boton delicado" onClick={() => setAbierto(true)}>{texto}</button>
      {abierto && (
        <Dialogo titulo={titulo} alCerrar={() => setAbierto(false)}>
          <p>{detalle}</p>
          <div className="acciones"><button className="boton principal" onClick={() => { setAbierto(false); alDejar(); }}>{texto}</button><button className="boton suave" onClick={() => setAbierto(false)}>Cancelar</button></div>
        </Dialogo>
      )}
    </>
  );
}
