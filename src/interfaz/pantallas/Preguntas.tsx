import { useState } from 'react';
import { Dialogo } from '../Dialogo';

/** Una pregunta detrás de otra. `alTerminar` recibe la opción elegida en cada una. */
export function Preguntas({ titulo, preguntas, alTerminar, alCerrar }: { titulo: string; preguntas: { texto: string; opciones: string[] }[]; alTerminar: (elegidas: number[]) => void; alCerrar: () => void }) {
  const [dadas, setDadas] = useState<number[]>([]), actual = preguntas[Math.min(dadas.length, preguntas.length - 1)]!;
  const responder = (i: number) => { const todas = [...dadas, i]; if (todas.length === preguntas.length) alTerminar(todas); else setDadas(todas); };
  return (
    <Dialogo titulo={titulo} alCerrar={alCerrar}>
      <p className="tranquilo">Pregunta {dadas.length + 1} de {preguntas.length}</p>
      <p aria-live="polite"><strong>{actual.texto}</strong></p>
      <div className="elecciones" key={dadas.length}>{actual.opciones.map((o, i) => <button key={o} onClick={() => responder(i)}><strong>{o}</strong></button>)}</div>
      <div className="acciones"><button className="boton suave" onClick={alCerrar}>Dejarlo para otro momento</button></div>
    </Dialogo>
  );
}
