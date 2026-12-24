import { useState } from 'react';
import { edadDe, nombreCompleto, persona, protagonista } from '../../motor/consultas';
import type { Mundo } from '../../motor/tipos';
import { motivoNoSeguir, sucesores } from '../../sistemas/linaje';
import { ocupacionDe } from '../../sistemas/ocupaciones';
import { Dialogo } from '../Dialogo';
import { Retrato } from '../Retrato';
import { enAnios } from '../textos';

/** Pasar a llevar la vida de un hijo sin esperar a que termine la tuya. Siempre se confirma, porque no se puede volver. */
export function BotonSeguir({ mundo, id, alSeguir }: { mundo: Mundo; id: string; alSeguir: (id: string) => void }) {
  const [abierto, setAbierto] = useState(false), motivo = motivoNoSeguir(mundo, id), p = persona(mundo, id), yo = protagonista(mundo);
  return (
    <>
      <button className="boton" disabled={!!motivo} onClick={() => setAbierto(true)}>Seguir con {p.nombre}</button>
      {motivo && <p className="nota">{motivo}.</p>}
      {abierto && (
        <Dialogo titulo={`¿Cambiar a la vida de ${p.nombre}?`} alCerrar={() => setAbierto(false)}>
          <p>Desde ahora llevarás a {nombreCompleto(p)}, con {enAnios(edadDe(mundo, p)).toLowerCase()}. {yo.nombre} no muere: seguirá con su casa, su dinero y su gente, y estará en tu familia.</p>
          <p>No podrás volver a ser {yo.nombre}. Si quieres conservar esta vida, guárdala antes en otro espacio.</p>
          <div className="acciones">
            <button className="boton principal" onClick={() => { setAbierto(false); alSeguir(id); }}>Cambiar de vida</button>
            <button className="boton suave" onClick={() => setAbierto(false)}>Cancelar</button>
          </div>
        </Dialogo>
      )}
    </>
  );
}

/** Tus hijos, para elegir con quién seguir. */
export function CambiarVida({ mundo, alSeguir }: { mundo: Mundo; alSeguir: (id: string) => void }) {
  const hijos = sucesores(mundo);
  if (!hijos.length) return <p className="tranquilo">Cuando tengas un hijo o una hija, podrás seguir la partida con su vida cuando quieras.</p>;
  return (
    <ul className="listado sucesores">
      {hijos.map((h) => (
        <li key={h.id}>
          <div className="sucesor"><Retrato mundo={mundo} id={h.id} tamano="pequena" /><span><strong>{h.nombre}</strong><small>{[enAnios(edadDe(mundo, h)), ocupacionDe(mundo, h.id)].filter(Boolean).join('. ')}</small></span></div>
          <div><BotonSeguir mundo={mundo} id={h.id} alSeguir={alSeguir} /></div>
        </li>
      ))}
    </ul>
  );
}
