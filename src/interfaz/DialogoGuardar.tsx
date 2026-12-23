import { useState } from 'react';
import { ESPACIOS, type Espacio } from '../guardado/almacen';
import { Dialogo } from './Dialogo';
import { DatosPartida, useEspacios } from './espacios';

export function DialogoGuardar({ alGuardar, alCerrar }: { alGuardar: (e: Espacio) => Promise<void>; alCerrar: () => void }) {
  const espacios = useEspacios();
  const [confirmar, setConfirmar] = useState<Espacio | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState(false);

  const escribir = async (espacio: Espacio) => {
    setOcupado(true);
    setError(false);
    try {
      await alGuardar(espacio);
    } catch {
      setError(true);
      setOcupado(false);
    }
  };

  const fallo = error && (
    <p className="error" role="alert">No se ha podido guardar. Comprueba que queda espacio en el disco e inténtalo de nuevo.</p>
  );

  if (confirmar && espacios) {
    const estado = espacios[confirmar];
    return (
      <Dialogo key="confirmar" titulo={`¿Sobrescribir el espacio ${confirmar}?`} alCerrar={() => setConfirmar(null)}>
        {estado.tipo === 'partida'
          ? <><p>Esta partida se sustituirá por la actual:</p><div className="espacio"><DatosPartida resumen={estado.resumen} /></div></>
          : <p>Este espacio tiene una partida dañada. Se sustituirá por la actual.</p>}
        {fallo}
        <div className="acciones">
          <button className="boton principal" disabled={ocupado} onClick={() => escribir(confirmar)}>Sobrescribir</button>
          <button className="boton suave" disabled={ocupado} onClick={() => setConfirmar(null)}>Cancelar</button>
        </div>
      </Dialogo>
    );
  }

  return (
    <Dialogo key="elegir" titulo="Guardar partida" alCerrar={alCerrar}>
      <p>Elige un espacio.</p>
      <div className="espacios">
        {espacios && ESPACIOS.map((e) => {
          const estado = espacios[e];
          return (
            <button key={e} className="espacio" disabled={ocupado}
              onClick={() => (estado.tipo === 'vacio' ? escribir(e) : setConfirmar(e))}>
              <em>Espacio {e}</em>
              {estado.tipo === 'partida' ? <DatosPartida resumen={estado.resumen} />
                : <span>{estado.tipo === 'vacio' ? 'Vacío' : estado.mensaje}</span>}
            </button>
          );
        })}
      </div>
      {fallo}
      <div className="acciones"><button className="boton suave" onClick={alCerrar}>Cancelar</button></div>
    </Dialogo>
  );
}
