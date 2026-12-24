import { useEffect, useId, useRef, type ReactNode } from 'react';

export function Dialogo({ titulo, alCerrar, children }: { titulo: string; alCerrar: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const dialogo = ref.current!;
    if (!dialogo.open) dialogo.showModal();
    dialogo.scrollTop = 0; // Al abrirse salta a lo primero que se pueda pulsar, y podía dejar el título fuera.
    return () => dialogo.close();
  }, []);
  return (
    <dialog ref={ref} aria-labelledby={id} onCancel={(e) => { e.preventDefault(); alCerrar(); }}>
      <h2 id={id}>{titulo}</h2>
      {children}
    </dialog>
  );
}
