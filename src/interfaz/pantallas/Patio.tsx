import { useState } from 'react';
import { CASTIGOS, EDAD_GRUPO, GRUPOS_CLASE, RESPUESTAS, type Grupo, type Respuesta } from '../../datos/colegio';
import { edadDe, persona, protagonista } from '../../motor/consultas';
import type { Mundo } from '../../motor/tipos';
import { hacerTravesura, juntarse, molestar, pedirPerdonClase, responderAcoso } from '../../sistemas';
import { encajarEn, enElColegio, motivoNoGrupo, motivoNoMolestar, motivoNoPerdon, motivoNoResponder, motivoNoTravesura, travesurasPosibles, victimasClase } from '../../sistemas/colegio';
import { vinculoCon } from '../../sistemas/vinculos';
import { Dialogo } from '../Dialogo';
import { Retrato } from '../Retrato';
import { Fila } from './actividades/piezas';
import { Estampa } from '../Estampa';
import { DE_GRUPO_CLASE, DE_RESPUESTA, DE_TRAVESURA } from '../estampas/tablas';

interface Props { mundo: Mundo; alCambiar: (mundo: Mundo) => void; alAbrirPersona: (id: string) => void }

const facil = (p: number) => (p >= 0.99 ? 'Siempre hay sitio' : p >= 0.7 ? 'Lo tienes fácil' : p >= 0.4 ? 'Puede que sí' : 'Lo tienes difícil');

/** Lo que pasa en el colegio fuera de los exámenes. */
export function Patio({ mundo, alCambiar, alAbrirPersona }: Props) {
  const [quien, setQuien] = useState<string | null>(null);
  if (!enElColegio(mundo)) return null;
  const d = mundo.datos.colegio, edad = edadDe(mundo, protagonista(mundo)), nombre = (id: string) => persona(mundo, id).nombre, clase = victimasClase(mundo), nadie = motivoNoMolestar(mundo);
  return (
    <>
      {d.acoso && (
        <section>
          <h2>{nombre(d.acoso.quien)} se mete contigo</h2>
          <p className="situacion">No es culpa tuya, y pedir ayuda funciona. Si no sale a la primera, a la siguiente es más fácil.</p>
          <ul className="listado">{(Object.keys(RESPUESTAS) as Respuesta[]).filter((r) => r !== 'callar').map((r) => <Fila key={r} dibujo={<Estampa de={DE_RESPUESTA[r]!} />} titulo={RESPUESTAS[r].nombre} detalle="" motivo={motivoNoResponder(mundo, r)} boton="Hacerlo" etiqueta={`Hacerlo: ${RESPUESTAS[r].nombre}`} alPulsar={() => alCambiar(responderAcoso(mundo, r))} />)}</ul>
        </section>
      )}
      <section>
        <h2>El patio</h2>
        {d.haces && <p className="situacion">Le estás haciendo la vida imposible a {nombre(d.haces.a)}. <button className="boton suave" disabled={!!motivoNoPerdon(mundo)} onClick={() => alCambiar(pedirPerdonClase(mundo))}>Pedirle perdón</button></p>}
        {edad >= EDAD_GRUPO ? (
          <>
            {d.grupo ? (
              <div className="tu-grupo">
                <p><small>Tu grupo</small><strong>{GRUPOS_CLASE[d.grupo.id].nombre}</strong><span>{d.grupo.desde === mundo.anio ? 'Desde este año' : `Desde ${d.grupo.desde}`}</span></p>
                <ul>{d.grupo.gente.filter((id) => mundo.personas[id]).map((id) => <li key={id}><button onClick={() => alAbrirPersona(id)} aria-label={`Ver a ${nombre(id)}`}><Retrato mundo={mundo} id={id} tamano="media" /><strong>{nombre(id)}</strong><small>{Math.round(vinculoCon(mundo, id)?.cercania ?? 0)} de 100</small></button></li>)}</ul>
              </div>
            ) : <p className="tranquilo">Todavía no vas con nadie en concreto.</p>}
            <h3>{d.grupo ? 'Cambiar de grupo' : 'Con quién ir'}</h3>
            <ul className="listado">{(Object.keys(GRUPOS_CLASE) as Grupo[]).filter((g) => g !== d.grupo?.id).map((g) => <Fila key={g} dibujo={<Estampa de={DE_GRUPO_CLASE[g]!} />} titulo={GRUPOS_CLASE[g].nombre} detalle={`${GRUPOS_CLASE[g].detalle}. ${facil(encajarEn(mundo, g))}`} motivo={motivoNoGrupo(mundo, g)} boton="Acercarte" etiqueta={`Acercarte a ${GRUPOS_CLASE[g].con}`} alPulsar={() => alCambiar(juntarse(mundo, g))} />)}</ul>
          </>
        ) : <p className="tranquilo">A tu edad se juega con quien esté más cerca.</p>}
      </section>
      <section>
        <h2>Hacer una travesura</h2>
        <p className="tranquilo">{d.faltas === 0 ? 'Este curso no tienes ninguna falta.' : d.faltas >= CASTIGOS.expulsion ? 'Ya te han expulsado una vez este curso. Otra más y tendrás que cambiar de centro.' : 'Ya tienes alguna falta este curso. Si sigues, te expulsarán unos días.'}</p>
        <ul className="listado">
          {travesurasPosibles(mundo).map((t) => <Fila key={t.id} dibujo={<Estampa de={DE_TRAVESURA[t.id]!} />} titulo={t.nombre} detalle={t.peso === 1 ? 'Castigo pequeño si te pillan' : t.peso === 2 ? 'Castigo serio si te pillan' : 'Llamarán a tu casa si te pillan'} motivo={motivoNoTravesura(mundo, t)} boton="Hacerlo" etiqueta={`Hacerlo: ${t.nombre}`} alPulsar={() => alCambiar(hacerTravesura(mundo, t.id))} />)}
          {edad >= 8 && <Fila dibujo={<Estampa de={'puno'} />} titulo="Meterte con alguien" detalle="Le harás daño, y la gente se acuerda" motivo={nadie} boton="Elegir" etiqueta="Elegir: Meterte con alguien" alPulsar={() => setQuien(clase[0]!)} />}
        </ul>
      </section>
      {quien && (
        <Dialogo titulo="Meterte con alguien" alCerrar={() => setQuien(null)}>
          <p>Lo pasará mal, puede que durante años. Si se enteran en el centro, habrá un castigo serio.</p>
          <label className="campo"><span>Persona</span><select value={quien} onChange={(e) => setQuien(e.target.value)}>{clase.map((id) => <option key={id} value={id}>{nombre(id)}</option>)}</select></label>
          <div className="acciones">
            <button className="boton principal" onClick={() => { alCambiar(molestar(mundo, quien)); setQuien(null); }}>Hacerlo</button>
            <button className="boton suave" onClick={() => setQuien(null)}>Mejor no</button>
          </div>
        </Dialogo>
      )}
    </>
  );
}
