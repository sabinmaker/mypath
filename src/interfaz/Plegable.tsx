import { ChevronDown } from 'lucide-react';
import { useId, useState, type ReactNode } from 'react';

/** Una sección que solo enseña su nombre hasta que se abre. Varias seguidas van dentro de `.plegables`. */
export function Plegable({ titulo, nota, abierto = false, nivel: H = 'h2', children }: { titulo: string; nota?: ReactNode; abierto?: boolean; nivel?: 'h2' | 'h3'; children: ReactNode }) {
  const [ver, setVer] = useState(abierto), id = useId();
  return (
    <section className="plegable">
      <H><button type="button" aria-expanded={ver} aria-controls={id} onClick={() => setVer(!ver)}><span>{titulo}</span>{nota !== undefined && nota !== null && <small>{nota}</small>}<ChevronDown aria-hidden size={20} /></button></H>
      {ver && <div id={id}>{children}</div>}
    </section>
  );
}
