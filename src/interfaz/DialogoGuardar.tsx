import { useState } from 'react';
import { ESPACIOS, type Espacio } from '../guardado/almacen';
import type { Mundo } from '../motor/tipos';
import { sacarCopia } from './copia';
import { Dialogo } from './Dialogo';
import { Opciones } from './Opciones';
import { DatosPartida, useEspacios } from './espacios';
import { Tirador } from './Controles';
import { abrir, suena, useSonido, useVolumen } from './sonidos';

export function DialogoGuardar({ solo, alSolo, mundo, ranura, alAvisar, alGuardar, alCerrar }: { solo: boolean; alSolo: (si: boolean) => void; mundo: Mundo; ranura: Espacio | null; alAvisar: (texto: string) => void; alGuardar: (e: Espacio) => Promise<void>; alCerrar: () => void }) {
  const espacios = useEspacios();
  const [confirmar, setConfirmar] = useState<Espacio | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState(false);
  const [sonido, setSonido] = useSonido(), [volumen, setVolumen] = useVolumen(), probar = () => { abrir(); suena('toque'); };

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
      <Dialogo key="confirmar" titulo={`¿Sobrescribir la ranura ${confirmar}?`} alCerrar={() => setConfirmar(null)}>
        {estado.tipo === 'partida'
          ? <><p>Esta partida se sustituirá por la actual:</p><div className="espacio"><DatosPartida resumen={estado.resumen} /></div></>
          : <p>Esta ranura tiene una partida dañada. Se sustituirá por la actual.</p>}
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
      <p>{ranura ? 'La tuya se guarda sin más. En otra ranura ocupada, te lo preguntamos antes.' : 'Elige una ranura.'}</p>
      <div className="espacios">
        {espacios && ESPACIOS.map((e) => {
          const estado = espacios[e];
          return (
            <button key={e} className="espacio" disabled={ocupado}
              onClick={() => (estado.tipo === 'vacio' || e === ranura ? escribir(e) : setConfirmar(e))}>
              <em>Ranura {e}{e === ranura && ', la de esta vida'}</em>
              {estado.tipo === 'partida' ? <DatosPartida resumen={estado.resumen} />
                : <span>{estado.tipo === 'vacio' ? 'Vacío' : estado.mensaje}</span>}
            </button>
          );
        })}
      </div>
      {fallo}
      <div className="copia-archivo">
        <h3>Cómo se guarda</h3>
        <Opciones nombre="Cómo se guarda" valor={solo ? 'solo' : 'mano'} opciones={[['solo', 'Automático'], ['mano', 'Manual']]} alElegir={(x) => alSolo(x === 'solo')} />
        <p>{solo ? (ranura ? `Se guarda sola en la ranura ${ranura} cada vez que cumples un año y al salir.` : 'Elige una ranura una vez. A partir de ahí se guarda sola cada año y al salir.') : 'Solo se guarda cuando lo haces tú.'}</p>
      </div>
      <div className="copia-archivo">
        <h3>Sonido</h3>
        <Opciones nombre="Sonido" valor={sonido ? 'si' : 'no'} opciones={[['si', 'Activado'], ['no', 'Desactivado']]} alElegir={(x) => setSonido(x === 'si')} />
        {sonido && <div className="volumen" onPointerUp={probar} onKeyUp={(e) => { if (/^(Arrow|Page|Home|End)/.test(e.key)) probar(); }}><Tirador titulo="Volumen" min={5} max={100} paso={5} valor={volumen} texto={`${volumen} %`} alMover={setVolumen} /></div>}
      </div>
      <div className="copia-archivo">
        <p>También puedes sacar una copia en un archivo, para llevarla a otro aparato o por si acaso.</p>
        <button className="boton" disabled={ocupado} onClick={() => sacarCopia(mundo).then((x) => { if (x === 'hecha') alAvisar('Copia de la partida lista'); }, () => setError(true))}>Guardar en un archivo</button>
      </div>
      <div className="acciones"><button className="boton suave" onClick={alCerrar}>Cancelar</button></div>
    </Dialogo>
  );
}
