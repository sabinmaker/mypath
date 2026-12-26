import { ChevronDown } from 'lucide-react';
import { useId, useState, type ReactNode } from 'react';

const deAntes = (clave: string): string | null => { try { return localStorage.getItem(clave); } catch { return null; } };

/** Una sección que solo enseña su nombre hasta que se abre. Varias seguidas van dentro de `.plegables`. Con `recuerda`, se queda como la dejaste la última vez. */
export function Plegable({ titulo, nota, abierto = false, nivel: H = 'h2', recuerda, children }: { recuerda?: string; titulo: string; nota?: ReactNode; abierto?: boolean; nivel?: 'h2' | 'h3'; children: ReactNode }) {
  const [ver, setVer] = useState(() => { const x = recuerda && deAntes(`mypath:plegable:${recuerda}`); return x ? x === 'si' : abierto; }), id = useId();
  const cambiar = () => { setVer(!ver); if (recuerda) try { localStorage.setItem(`mypath:plegable:${recuerda}`, ver ? 'no' : 'si'); } catch { /* Sin memoria, dura hasta salir de la pantalla. */ } };
  return (
    <section className="plegable">
      <H><button type="button" aria-expanded={ver} aria-controls={id} onClick={cambiar}><span>{titulo}</span>{nota !== undefined && nota !== null && <small>{nota}</small>}<ChevronDown aria-hidden size={20} /></button></H>
      {ver && <div id={id}>{children}</div>}
    </section>
  );
}
