import { useState } from 'react';

/** Si la partida se guarda sola. Se recuerda en el aparato, no en la partida. */
const CLAVE = 'mypath-autoguardado';
const guardado = (): boolean => { try { return localStorage.getItem(CLAVE) === 'si'; } catch { return false; } };

export function useAutoguardado(): [boolean, (si: boolean) => void] {
  const [si, setSi] = useState(guardado);
  return [si, (nuevo) => {
    try { localStorage.setItem(CLAVE, nuevo ? 'si' : 'no'); } catch { /* Sin memoria, dura hasta cerrar el juego. */ }
    setSi(nuevo);
  }];
}
