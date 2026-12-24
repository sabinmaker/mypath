import { useState } from 'react';
import { ACTOS, REALEZA, tituloMonarca, type Acto } from '../../datos/realeza';
import { paisPorId } from '../../datos/paises';
import { edadDe, persona, protagonista } from '../../motor/consultas';
import type { Mundo } from '../../motor/tipos';
import { abdicar, dejarCasaReal, hacerActo, irDeGala } from '../../sistemas';
import { deSangre, esPersona, esReal, lineasReales, lugarEnLinea, reinas, sucesion, tituloReal } from '../../sistemas/corona';
import { reqActo, costeActo, costeGala, motivoNoActo, motivoNoDejar, motivoNoGala, nombreCasa, nombreEnLinea } from '../../sistemas/realeza';
import { costeEnergia } from '../../sistemas/energia';
import { enMoneda } from '../../sistemas/textos';
import { Dialogo } from '../Dialogo';
import { Medidor, palabra } from '../Medidor';
import { Datos } from './patrimonio/piezas';
import { Fila, Gasto } from './actividades/piezas';
import { Estampa } from '../Estampa';
import { DE_REAL } from '../estampas/tablas';

/** La familia real: la tuya, o la del país si no eres de ella. */
export function Realeza({ mundo, alCambiar, alAbrirPersona }: { mundo: Mundo; alCambiar: (mundo: Mundo) => void; alAbrirPersona: (id: string) => void }) {
  const [pide, setPide] = useState<'abdicar' | 'dejar' | null>(null);
  const yo = protagonista(mundo), d = mundo.datos.realeza, { casa } = d, real = esReal(mundo), fila = sucesion(mundo), n = lugarEnLinea(mundo), manda = reinas(mundo);
  const paisId = casa?.paisId ?? yo.paisId, noDejar = motivoNoDejar(mundo), cobras = lineasReales(mundo)[0]?.importe ?? 0;
  const aQuien = (i: number) => (i === 0 ? 'Reina ahora' : i === 1 ? 'Es la siguiente persona en heredar' : `Tiene ${i} personas delante`);
  return (
    <>
      <section>
        <h2>{real ? tituloReal(mundo) : `Casa de ${casa?.nombre ?? nombreCasa(mundo)}`}</h2>
        {real ? (
          <>
            <p className="situacion">{manda ? `Reinas en ${paisPorId(paisId).nombre} desde ${d.reinas}. Si te vas a vivir a otro país, perderás la corona.` : n === 0 ? 'La corona te espera. Mientras tanto hay una regencia.' : deSangre(mundo, yo.id) ? (n > 0 ? `Eres de la Casa de ${casa!.nombre}. ${n === 1 ? 'Nadie va delante de ti para heredar.' : `Hay ${n - 1} ${n === 2 ? 'persona' : 'personas'} entre la corona y tú.`}` : `Eres de la Casa de ${casa!.nombre}, y has renunciado a reinar.`) : `Eres de la Casa de ${casa!.nombre} por matrimonio.`}</p>
            <Medidor nombre="Lo que te quieren" valor={Math.round(d.popularidad)} texto={palabra(d.popularidad, ['Te adoran', 'Caes bien', 'Hay dudas', 'Te silban'])} />
            {cobras > 0 && <div className="antes"><Datos datos={[['Asignación al año', enMoneda(mundo, cobras)]]} /></div>}
            {manda && d.popularidad < 30 && <p className="tranquilo antes">Con tan poco cariño, el país puede votar si quiere seguir teniendo corona.</p>}
          </>
        ) : <p className="situacion">{d.fuera ? 'Dejaste la familia real. Ahora la ves en la tele, como los demás.' : `Es la familia real de ${paisPorId(paisId).nombre}. No eres de ella, pero en las galas se conoce a mucha gente.`}</p>}
      </section>

      {!yo.fallecimiento && real && edadDe(mundo, yo) >= REALEZA.actos && (
        <section>
          <h2>Lo que puedes hacer</h2>
          <ul className="listado">
            {(Object.keys(ACTOS) as Acto[]).map((id) => {
              const f = ACTOS[id], coste = costeActo(mundo, id);
              return <Fila key={id} dibujo={<Estampa de={DE_REAL[id]!} />} titulo={f.nombre} detalle={f.detalle} precio={coste ? enMoneda(mundo, coste) : undefined} gasto={<Gasto mundo={mundo} energia={costeEnergia(mundo, reqActo(mundo, id))} />} motivo={motivoNoActo(mundo, id)} boton="Hacer" etiqueta={f.nombre} alPulsar={() => alCambiar(hacerActo(mundo, id))} />;
            })}
          </ul>
        </section>
      )}
      {!yo.fallecimiento && !real && !d.fuera && edadDe(mundo, yo) >= 18 && (
        <section>
          <ul className="listado"><Fila dibujo={<Estampa de={'celebrar'} />} titulo="Ir a una gala benéfica" detalle="Va la familia real. El carisma y la fama ayudan a que alguien se acerque" precio={enMoneda(mundo, costeGala(mundo))} gasto={<Gasto mundo={mundo} energia={REALEZA.gala.energia} />} motivo={motivoNoGala(mundo)} boton="Ir" etiqueta="Ir a una gala benéfica" alPulsar={() => alCambiar(irDeGala(mundo))} /></ul>
        </section>
      )}

      {casa && fila.length > 0 && (
        <section>
          <h2>Quién hereda la corona</h2>
          <ol className="listado sucesion">
            {fila.slice(0, 8).map((x, i) => {
              const suya = esPersona(x), tuya = suya && x.id === yo.id, nacio = suya ? persona(mundo, x.id).nacimiento.anio : x.nacio;
              return (
                <li key={suya ? x.id : `${x.nombre}${x.nacio}`}>
                  <span><strong>{tuya ? `${yo.nombre} (tú)` : nombreEnLinea(mundo, x)}</strong><small>{i === 0 ? (tuya && !manda ? 'Con una regencia' : tituloMonarca(paisId, (suya ? persona(mundo, x.id).sexo : x.sexo) === 'hombre')) : aQuien(i)}. {mundo.anio - nacio} años</small></span>
                  {suya && !tuya && <button className="boton pequeno" aria-label={`Ver a ${persona(mundo, x.id).nombre}`} onClick={() => alAbrirPersona(x.id)}>Ver</button>}
                </li>
              );
            })}
          </ol>
        </section>
      )}

      {!yo.fallecimiento && real && edadDe(mundo, yo) >= 18 && (
        <section>
          <h2>Cambiar de vida</h2>
          <div className="acciones">
            {manda && <button className="boton" onClick={() => setPide('abdicar')}>Abdicar</button>}
            <button className="boton" disabled={!!noDejar} onClick={() => setPide('dejar')}>Dejar la familia real</button>
          </div>
          {manda && <p className="tranquilo antes">Para dejar la familia, antes tienes que abdicar.</p>}
        </section>
      )}
      {pide && (
        <Dialogo titulo={pide === 'abdicar' ? '¿Abdicar?' : '¿Dejar la familia real?'} alCerrar={() => setPide(null)}>
          <p>{pide === 'abdicar' ? 'La corona pasará a la siguiente persona y no podrás recuperarla. Seguirás siendo de la familia.' : 'Perderás el título, la asignación y tu lugar para heredar. A tu familia no le gustará. No se puede deshacer.'}</p>
          <div className="acciones">
            <button className="boton principal" onClick={() => { setPide(null); alCambiar(pide === 'abdicar' ? abdicar(mundo) : dejarCasaReal(mundo)); }}>{pide === 'abdicar' ? 'Abdicar' : 'Dejarla'}</button>
            <button className="boton suave" onClick={() => setPide(null)}>Cancelar</button>
          </div>
        </Dialogo>
      )}
    </>
  );
}
