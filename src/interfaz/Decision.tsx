import { useEffect, useRef } from 'react';
import type { Momento } from '../datos/sucesos';
import { protagonista } from '../motor/consultas';
import type { Mundo } from '../motor/tipos';
import { Escenario, figura } from './escenas/Escenario';
import { genteDeDecision, lugarDeDecision } from './escenas/lugares';
import { Estampa } from './Estampa';
import { dibujoDeOpcion } from './estampas/tablas';
import { Medidor, palabra } from './Medidor';
import { Cinta } from './Momento';
import { FILAS } from '../datos/vista';
import { borroso } from '../sistemas/vista';
import { medidasDecision, temaDecision, tituloDecision } from './temas';
import { nombreRasgo } from './textos';

const DONDE: Record<Momento, string> = {
  viaje: 'Ha surgido durante el viaje.', vacaciones: 'Ha surgido durante las vacaciones.', restaurante: 'Ha surgido mientras cenabas fuera.', deporte: 'Ha surgido mientras hacías deporte.',
  fiesta: 'Ha surgido en mitad de la noche.', trabajo: 'Ha surgido en el trabajo.', entrevista: 'Ha surgido en la entrevista.', cultura: 'Ha surgido mientras lo pasabas bien.', arte: 'Ha surgido por tu afición.',
  estudio: 'Ha surgido por tu afición.', naturaleza: 'Ha surgido al aire libre.', casa: 'Ha surgido en casa.', solidario: 'Ha surgido mientras ayudabas.', juego: 'Ha surgido en plena partida.', descanso: 'Ha surgido mientras descansabas.', mascota: 'Ha surgido en pleno paseo.', redes: 'Ha surgido mientras publicabas.', compras: 'Ha surgido mientras comprabas.',
};

/** Lo que hay que decidir, siempre arriba del todo, estés en el apartado que estés. */
export function Decision({ mundo, alDecidir }: { mundo: Mundo; alDecidir: (opcionId: string) => void }) {
  const { pendiente } = mundo.datos.sucesos;
  const titulo = useRef<HTMLHeadingElement>(null);
  const clave = pendiente ? `${mundo.anio}-${pendiente.sucesoId}` : null;
  // Si surge haciendo algo más abajo en la página, hay que llevar hasta aquí la vista y el teclado.
  useEffect(() => { if (pendiente?.momento) { titulo.current?.scrollIntoView({ block: 'center' }); titulo.current?.focus({ preventScroll: true }); } }, [clave]);
  // Lo que va paso a paso se ve siempre entero, con su dibujo, y el teclado no se pierde.
  useEffect(() => { if (pendiente && /^(noches|vista|estudios|misiones)$/.test(pendiente.origen ?? '')) { titulo.current?.closest('.decision')?.scrollIntoView({ block: 'start' }); titulo.current?.focus({ preventScroll: true }); } }, [clave]);
  if (!pendiente) return null;
  const letra = pendiente.origen === 'vista' ? /^letra:(\d):(.)$/.exec(pendiente.sucesoId) : null;
  const lugar = lugarDeDecision(mundo, pendiente), medidas = medidasDecision(mundo, pendiente);
  return (
    <section className="decision" aria-labelledby="pregunta" aria-describedby="suceso" key={clave}>
      {letra ? <div className="cartel"><b style={{ fontSize: FILAS[Number(letra[1])]!, filter: `blur(${borroso(mundo, Number(letra[1]))}em)` }} role="img" aria-label={`Una letra del cartel, en la fila ${Number(letra[1]) + 1}`}>{letra[2]}</b><Cinta tema={temaDecision(mundo, pendiente)} /></div>
        : <Escenario lugar={lugar} gente={genteDeDecision(mundo, pendiente, lugar).map((id) => figura(mundo, id))}><Cinta tema={temaDecision(mundo, pendiente)} /></Escenario>}
      <h2 id="pregunta" ref={titulo} tabIndex={-1}>{tituloDecision(pendiente)}</h2>
      <p id="suceso">{pendiente.texto}{pendiente.momento && <small>{DONDE[pendiente.momento]}</small>}</p>
      {!letra && <div className="medidas">
        {medidas.map((m) => (m.tipo === 'medidor' ? <Medidor key={m.nombre} nombre={m.nombre} valor={m.valor} texto={palabra(m.valor, ['Muy alta', 'Alta', 'Baja', 'Muy baja'])} /> : <p key={m.nombre} className="cuenta"><span>{m.nombre}</span><b>{m.valor}</b></p>))}
      </div>}
      <div className={letra ? 'caminos letras' : 'caminos'}>
        {pendiente.opciones.map((o) => { const dibujo = dibujoDeOpcion(pendiente.origen, pendiente.sucesoId, o.id); return (
          <button key={o.id} className={dibujo ? 'con-dibujo' : undefined} disabled={!!o.no} onClick={() => alDecidir(o.id)}>
            {dibujo && <Estampa de={dibujo} />}{dibujo ? <span>{o.texto}</span> : o.texto}{(o.no ?? o.detalle) && <small>{o.no ? `${o.detalle ? `${o.detalle}. ` : ""}${o.no}` : o.detalle}</small>}{o.rasgo && <small>Por ser {nombreRasgo(o.rasgo, protagonista(mundo).sexo).toLowerCase()}</small>}
          </button>
        ); })}
      </div>
    </section>
  );
}
