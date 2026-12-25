import { useState } from 'react';
import { COMIDAS, FIESTAS_CASA, type Comida, type FiestaCasa } from '../../../datos/anfitrion';
import { edadDe, persona, protagonista } from '../../../motor/consultas';
import type { Mundo } from '../../../motor/tipos';
import { darFiesta } from '../../../sistemas';
import { costeFiesta, invitables, motivoNoFiesta } from '../../../sistemas/anfitrion';
import { esEx } from '../../../sistemas/parentesco';
import { rivalDe } from '../../../sistemas/rivales';
import { enMoneda } from '../../../sistemas/textos';
import { etiqueta, vinculoCon } from '../../../sistemas/vinculos';
import { Dialogo } from '../../Dialogo';
import { Opciones } from '../../Opciones';

/** Elegir qué fiesta das en casa y a quién invitas. */
export function FiestaEnCasa({ mundo, alCambiar }: { mundo: Mundo; alCambiar: (mundo: Mundo) => void }) {
  const [abierta, setAbierta] = useState(false), edad = edadDe(mundo, protagonista(mundo)), tipos = (Object.keys(FIESTAS_CASA) as FiestaCasa[]).filter((t) => edad >= FIESTAS_CASA[t].edad);
  const [elegido, setTipo] = useState<FiestaCasa>('cumple'), [comida, setComida] = useState<Comida>('buena'), [lista, setLista] = useState<string[]>([]);
  if (edad < 14 || protagonista(mundo).fallecimiento) return null;
  const tipo = tipos.includes(elegido) ? elegido : tipos[0]!, gente = invitables(mundo), van = lista.filter((id) => gente.includes(id)), motivo = motivoNoFiesta(mundo, tipo, comida, van), f = FIESTAS_CASA[tipo];
  const poner = (id: string) => setLista(van.includes(id) ? van.filter((x) => x !== id) : [...van, id]);
  return (
    <section>
      <h2>Fiesta en tu casa</h2>
      <p className="tranquilo">Tú eliges qué celebras y a quién invitas. Ojo con juntar a según quién.</p>
      <div className="acciones"><button className="boton" onClick={() => setAbierta(true)}>Preparar una fiesta</button></div>
      {abierta && (
        <Dialogo titulo="Fiesta en tu casa" alCerrar={() => setAbierta(false)}>
          <div className="formulario">
            <label className="campo"><span>Qué celebras</span><select value={tipo} onChange={(e) => setTipo(e.target.value as FiestaCasa)}>{tipos.map((t) => <option key={t} value={t}>{FIESTAS_CASA[t].nombre}</option>)}</select></label>
            <div><h3>Comida y bebida</h3><Opciones nombre="Comida y bebida" valor={comida} opciones={(Object.keys(COMIDAS) as Comida[]).map((c) => [c, COMIDAS[c].nombre])} alElegir={setComida} /></div>
          </div>
          <p className="tranquilo">{f.detalle}. Caben {f.caben} personas.</p>
          <div className="invitados">
            <h3>Lista de invitados: {van.length}</h3>
            <div className="acciones"><button className="boton pequeno" onClick={() => setLista(gente.filter((id) => vinculoCon(mundo, id)!.cercania >= 45 && !rivalDe(mundo, id) && !esEx(mundo, id)).slice(0, f.caben))}>Invitar a los más cercanos</button>{van.length > 0 && <button className="boton pequeno suave" onClick={() => setLista([])}>Vaciar la lista</button>}</div>
            {gente.length ? <ul>{gente.map((id) => <li key={id}><label className="casilla"><input type="checkbox" checked={van.includes(id)} onChange={() => poner(id)} /><span>{persona(mundo, id).nombre} {persona(mundo, id).apellidos.split(' ')[0]}<small>{rivalDe(mundo, id) ? 'Tu rival' : `Tu ${etiqueta(mundo, id)}`}</small></span></label></li>)}</ul> : <p className="tranquilo">Ahora mismo no tienes a quién invitar cerca.</p>}
          </div>
          <p className="total"><span>Te costará</span><b>{enMoneda(mundo, costeFiesta(mundo, tipo, comida, van.length))}</b></p>
          {motivo && <p className="impide">{motivo}.</p>}
          <div className="acciones">
            <button className="boton principal" disabled={!!motivo} onClick={() => { setAbierta(false); setLista([]); alCambiar(darFiesta(mundo, tipo, comida, van)); }}>Dar la fiesta</button>
            <button className="boton suave" onClick={() => setAbierta(false)}>Cancelar</button>
          </div>
        </Dialogo>
      )}
    </section>
  );
}
