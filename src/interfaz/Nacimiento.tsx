import { useEffect, useRef, useState } from 'react';
import { recienNacido, VISTA_BEBE } from '../dibujos/bebe.mjs';
import { PELOS, TONOS } from '../datos/aspecto';
import { persona } from '../motor/consultas';
import type { Mundo } from '../motor/tipos';
import { suena } from './sonidos';
import { nombrarHijo } from '../sistemas';
import { apellidosPosibles, otroNombre } from '../sistemas/apellidos';
import { imagenConLuces } from './escenas/realce';
import { useFoto } from './escenas/revelado';

const MANTAS = ['#6fae9d', '#e8a0a4', '#e9b44c', '#7fa6d6', '#a893cf', '#d98c6a', '#8fb573'];
const tono = (melanina: number) => TONOS.reduce((a, b) => (Math.abs(b.melanina - melanina) < Math.abs(a.melanina - melanina) ? b : a)).color;

/** Su primera foto, con su tono de piel y su pelo. */
export function PrimeraFoto({ mundo, id, pie }: { mundo: Mundo; id: string; pie: string }) {
  const a = mundo.datos.aspecto[id]!, n = Number(id.slice(1)), rubio = parseInt(PELOS[a.pelo].color.slice(1, 3), 16) > 130;
  const foto = useFoto(`bebe|${id}|${mundo.semilla}`, () => imagenConLuces(VISTA_BEBE, recienNacido({ piel: tono(a.piel), pelo: PELOS[a.pelo].color, m: MANTAS[n % MANTAS.length]!, semilla: (n % 90) + 1, pelos: rubio ? 1 : n % 5 === 0 ? 1 : 2, peluche: n % 2 ? 'oso' : 'conejo' }), { luces: '', foto: 640 }));
  return <div className="primera-foto" aria-hidden><figure>{foto ? <img src={foto} alt="" /> : <i />}<figcaption>{pie}</figcaption></figure></div>;
}

/** Ha nacido: su foto, y a elegir cómo se llama. */
export function CuadroNacimiento({ mundo, id, alCambiar }: { mundo: Mundo; id: string; alCambiar: (m: Mundo) => void }) {
  const ref = useRef<HTMLDialogElement>(null), h = persona(mundo, id), otro = h.progenitores.find((x) => x !== mundo.protagonistaId), suya = otro ? mundo.personas[otro]?.nombre : undefined;
  const opciones = apellidosPosibles(mundo, id), [nombre, setNombre] = useState(h.nombre), [apellidos, setApellidos] = useState(opciones.find((x) => x.valor === h.apellidos)?.valor ?? opciones[0]!.valor), [vez, setVez] = useState(10);
  useEffect(() => { const d = ref.current!; if (!d.open) d.showModal(); d.scrollTop = 0; suena('grande'); return () => d.close(); }, []);
  const poner = () => alCambiar(nombrarHijo(mundo, id, nombre, apellidos));
  return (
    <dialog ref={ref} className="cuadro nacimiento" aria-labelledby="nace" onCancel={(e) => e.preventDefault()}>
      <PrimeraFoto mundo={mundo} id={id} pie={`${nombre.trim() || '…'}, ${mundo.anio}`} />
      <form className="cuenta" onSubmit={(e) => { e.preventDefault(); if (nombre.trim()) poner(); }}>
        <h2 id="nace">{h.sexo === 'mujer' ? 'Ha nacido tu hija' : 'Ha nacido tu hijo'}</h2>
        <p>{h.gemelo ? 'No ha venido sin compañía: en la cuna de al lado hay alguien más.' : 'La primera foto que le hacéis. Hay otras cuarenta casi iguales.'}</p>
        <label className="campo"><span>Nombre</span><span className="con-boton"><input value={nombre} maxLength={24} autoComplete="off" onChange={(e) => setNombre(e.target.value)} /><button type="button" className="boton pequeno" onClick={() => { setNombre(otroNombre(mundo, id, vez, [nombre])); setVez(vez + 1); }}>Otro al azar</button></span></label>
        {opciones.length > 1 && (
          <fieldset className="de-quien">
            <legend>Apellidos</legend>
            <div>{opciones.map((x) => <button key={x.valor} type="button" aria-pressed={x.valor === apellidos} onClick={() => setApellidos(x.valor)}><strong>{x.valor}</strong><small>{x.de === 'tu' ? 'El tuyo' : x.de === 'otro' ? `El de ${suya}` : 'Los dos'}{x.habitual && ' (lo habitual aquí)'}</small></button>)}</div>
          </fieldset>
        )}
        <button className="boton principal" disabled={!nombre.trim()}>Ponerle este nombre</button>
      </form>
    </dialog>
  );
}
