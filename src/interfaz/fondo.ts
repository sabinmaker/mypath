import { useState } from 'react';

/** El fondo del juego: de noche, con su cielo, o claro. Se recuerda en el aparato, no en la partida. */
export type Fondo = 'oscuro' | 'claro';
const CLAVE = 'mypath-fondo';

const guardado = (): Fondo => { try { return localStorage.getItem(CLAVE) === 'claro' ? 'claro' : 'oscuro'; } catch { return 'oscuro'; } };
export function ponerFondo(f: Fondo = guardado()) { document.documentElement.dataset.fondo = f; }

export function useFondo(): [Fondo, () => void] {
  const [fondo, setFondo] = useState<Fondo>(guardado);
  return [fondo, () => {
    const otro = fondo === 'oscuro' ? 'claro' : 'oscuro';
    try { localStorage.setItem(CLAVE, otro); } catch { /* Sin memoria, dura hasta cerrar el juego. */ }
    ponerFondo(otro);
    setFondo(otro);
  }];
}
