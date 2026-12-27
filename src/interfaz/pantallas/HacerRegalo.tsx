import { useState } from 'react';
import { persona } from '../../motor/consultas';
import type { Mundo } from '../../motor/tipos';
import { comprarRegalo, regalarObjeto } from '../../sistemas';
import { motivoNoRegalo, regalosPara, valorObjeto } from '../../sistemas/bienes';
import { objetoPorId } from '../../datos/objetos';
import { interesesDe, nombreInteres } from '../../sistemas/preferencias';
import { enMoneda } from '../../sistemas/textos';
import { esFamilia, tuPersona, vinculoCon } from '../../sistemas/vinculos';
import { Dialogo } from '../Dialogo';
import { Opciones } from '../Opciones';
import { enLista } from '../textos';
import { Articulo } from './actividades/Compras';

/** Darle algo que ya es tuyo o comprarle algo. Si aciertas con lo que le gusta, se nota. */
export function HacerRegalo({ mundo, id, alCambiar, alCerrar }: { mundo: Mundo; id: string; alCambiar: (mundo: Mundo) => void; alCerrar: () => void }) {
  const { objetos } = mundo.datos.bienes, [de, setDe] = useState<'comprar' | 'mio'>('comprar'), { nombre } = persona(mundo, id);
  const conoces = vinculoCon(mundo, id)!.cercania >= 25 || esFamilia(mundo, id), gustos = interesesDe(mundo, id).map(nombreInteres), dar = (m: Mundo) => { alCerrar(); alCambiar(m); };
  const cosas = de === 'mio'
    ? objetos.map((o) => ({ clave: `m${o.id}`, ficha: objetoPorId(o.ficha), pie: `Vale ${enMoneda(mundo, valorObjeto(o))}`, no: null as string | null, hacer: () => dar(regalarObjeto(mundo, o.id, id)) }))
    : regalosPara(mundo, id).map((f) => ({ clave: f.id, ficha: f, pie: enMoneda(mundo, f.precio), no: motivoNoRegalo(mundo, f.id, id), hacer: () => dar(comprarRegalo(mundo, f.id, id)) }));
  return (
    <Dialogo titulo={`Un regalo para ${tuPersona(mundo, id)}`} alCerrar={alCerrar}>
      <p>{conoces && gustos.length ? `A ${nombre} le gusta: ${enLista(gustos)}.` : `Todavía no sabes qué le gusta a ${nombre}.`}</p>
      {objetos.length > 0 && <Opciones nombre="De dónde sale el regalo" valor={de} opciones={[['comprar', 'Comprar algo'], ['mio', 'Algo que ya tengo']]} alElegir={setDe} />}
      <div className="regalos">
        {cosas.map((x) => (
          <button key={x.clave} disabled={!!x.no} onClick={x.hacer} aria-label={`Regalar ${x.ficha.nombre}, ${x.pie}`}>
            <Articulo ficha={x.ficha} /><strong>{x.ficha.nombre}</strong><small>{x.no ? `${x.pie}. ${x.no}` : x.pie}</small>
          </button>
        ))}
      </div>
      <div className="acciones"><button className="boton suave" onClick={alCerrar}>Cancelar</button></div>
    </Dialogo>
  );
}
