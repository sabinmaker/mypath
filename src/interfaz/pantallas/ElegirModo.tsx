import { useState } from 'react';
import { Azar } from '../../motor/azar';
import { sortearAspecto } from '../../sistemas/aspecto';
import { lugarAlAzar } from '../../sistemas/creacion';
import { sortearCultura } from '../../sistemas/nombres';
import { luz } from '../luz';
import { Foto } from '../Retrato';

export type Modo = 'azar' | 'medida' | 'parcial';
const MODOS: { id: Modo; titulo: string; texto: string; edad: number }[] = [
  { id: 'azar', titulo: 'Vida al azar', texto: 'El país, la familia, la cara, el carácter y los talentos. Naces ahora mismo y lo descubres viviendo.', edad: 0 },
  { id: 'parcial', titulo: 'Un poco de cada', texto: 'Decide solo lo que te importe. De lo demás se encarga el azar.', edad: 9 },
  { id: 'medida', titulo: 'Vida a medida', texto: 'Tienes delante una persona completa y puedes cambiarlo todo, también su familia.', edad: 30 },
];

/** Las tres maneras de empezar. En todas se empieza por nacer. */
export function ElegirModo({ alElegir, alVolver }: { alElegir: (m: Modo) => void; alVolver: () => void }) {
  const [gente] = useState(() => MODOS.map(() => {
    const azar = new Azar({ azar: (Math.random() * 2 ** 31) | 0 }), sexo = azar.ocurre(0.5) ? 'mujer' as const : 'hombre' as const, lugar = lugarAlAzar(azar);
    return { sexo, aspecto: sortearAspecto(azar, sexo, [], {}, { ...lugar, cultura: sortearCultura(azar, lugar.paisId, lugar.ciudadId) }) };
  }));
  return (
    <main className="modos">
      <header>
        <h1>¿Cómo quieres nacer?</h1>
        <button className="boton suave" onClick={alVolver}>Volver</button>
      </header>
      <div>
        {MODOS.map((m, i) => (
          <button key={m.id} className="modo" style={luz(m.edad)} onClick={() => alElegir(m.id)} aria-label={m.titulo} aria-describedby={`modo-${m.id}`}>
            <span className="plato" aria-hidden><Foto {...gente[i]!} edad={m.edad} tamano="grande" /></span>
            <span className="placa"><strong>{m.titulo}</strong><span id={`modo-${m.id}`}>{m.texto}</span></span>
          </button>
        ))}
      </div>
    </main>
  );
}
