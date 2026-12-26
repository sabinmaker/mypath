import { useState } from 'react';
import { ACCIONES_ESPECTACULO, ESTILOS, type AccionEspectaculo, type Estilo } from '../../datos/espectaculo';
import type { Mundo } from '../../motor/tipos';
import { persona } from '../../motor/consultas';
import { hacerEspectaculo, nombreArtistico, probarEspectaculo } from '../../sistemas';
import { costeEnergia } from '../../sistemas/energia';
import { bailasEnSala, energiaSala, haySalas, motivoNoProbarSala, motivoNoSala, pagaDespedida, probabilidadNumero, probabilidadSala, propinas, sinSaberlo, tuSala } from '../../sistemas/espectaculo';
import { enMoneda } from '../../sistemas/textos';
import { Estampa } from '../Estampa';
import { Medidor, palabra } from '../Medidor';
import type { NombreEstampa } from '../estampas/tablas';
import { probable } from './Empleo';

type P = { mundo: Mundo; alCambiar: (m: Mundo) => void };
const DIBUJO: Record<keyof typeof ACCIONES_ESPECTACULO, NombreEstampa> = { grande: 'concierto', despedida: 'celebrar', publico: 'charla', companeros: 'apreton', normas: 'documento' };

/** Presentarse a una prueba en una sala, sin esperar a que salga la oferta. */
export function PruebaSala({ mundo, alCambiar }: P) {
  if (!haySalas(mundo) || bailasEnSala(mundo)) return null;
  const no = motivoNoProbarSala(mundo);
  return (
    <div className="ajuste">
      <h3>Bailar en una sala para adultos</h3>
      <div className="elecciones">
        <button disabled={!!no} onClick={() => alCambiar(probarEspectaculo(mundo))}><Estampa de="baile" /><strong>Hacer una prueba de baile exótico</strong><small>{no ?? `Cuentan tu físico y tu carisma. ${probable(probabilidadSala(mundo))}.`}</small></button>
      </div>
    </div>
  );
}

/** Lo que se hace en la sala: tu número, tu público, tu equipo y quién lo sabe en casa. */
export function Espectaculo({ mundo, alCambiar }: P) {
  const d = tuSala(mundo), [nombre, setNombre] = useState(d.nombre ?? '');
  if (!bailasEnSala(mundo)) return null;
  const hace = (que: AccionEspectaculo, estilo?: Estilo) => alCambiar(hacerEspectaculo(mundo, que, estilo)), cansa = (que: AccionEspectaculo) => costeEnergia(mundo, energiaSala(que));
  const noNumero = motivoNoSala(mundo, 'numero'), porSaber = sinSaberlo(mundo)[0], noContar = motivoNoSala(mundo, 'contar');
  return (
    <div className="ajuste">
      <h3>Tu espectáculo</h3>
      <p>En los carteles eres <strong>{d.nombre}</strong>. {d.numero ? `Tu número es ${ESTILOS[d.numero.estilo].nombre.toLowerCase()} y ${d.numero.nota >= 75 ? 'la gente vuelve a verlo' : d.numero.nota >= 50 ? 'gusta' : 'no acaba de gustar'}. ` : 'Aún no tienes un número propio. '}{d.normas ? 'Tus normas están claras.' : 'Tus normas no están claras todavía.'}</p>
      <Medidor nombre="Tu público" valor={d.publico} texto={palabra(d.publico, ['Sala llena', 'Bastante gente', 'Va creciendo', 'Muy poco'])} />
      <form className="formulario antes" onSubmit={(e) => { e.preventDefault(); alCambiar(nombreArtistico(mundo, nombre)); }}>
        <label className="campo"><span>Nombre artístico</span><input value={nombre} maxLength={30} onChange={(e) => setNombre(e.target.value)} /></label>
        <div className="acciones"><button className="boton suave" disabled={nombre.trim().length < 2 || nombre.trim() === d.nombre}>Cambiar el nombre</button></div>
      </form>
      <h3>Preparar un número nuevo</h3>
      {noNumero && <p className="tranquilo">{noNumero}.</p>}
      <div className="elecciones dobles">
        {(Object.keys(ESTILOS) as Estilo[]).map((e) => <button key={e} disabled={!!noNumero} onClick={() => hace('numero', e)}><strong>{ESTILOS[e].nombre}</strong><small>{ESTILOS[e].detalle}. {noNumero ? '' : `Energía: ${cansa('numero')}. ${probable(probabilidadNumero(mundo, e))}.`}</small></button>)}
      </div>
      <h3>En la sala</h3>
      <div className="elecciones dobles">
        {(Object.keys(ACCIONES_ESPECTACULO) as (keyof typeof ACCIONES_ESPECTACULO)[]).map((k) => {
          const a = ACCIONES_ESPECTACULO[k], no = motivoNoSala(mundo, k), paga = k === 'grande' ? propinas(mundo) : k === 'despedida' ? pagaDespedida(mundo) : 0;
          return <button key={k} disabled={!!no} onClick={() => hace(k)}><Estampa de={DIBUJO[k]} /><strong>{a.nombre}</strong><small>{no ?? [a.detalle, paga ? `Ganas ${enMoneda(mundo, paga)}` : '', a.energia ? `Energía: ${cansa(k)}` : ''].filter(Boolean).join('. ')}</small></button>;
        })}
        {porSaber && <button disabled={!!noContar} onClick={() => hace('contar')}><Estampa de="casa" /><strong>Contarle a {persona(mundo, porSaber).nombre} en qué trabajas</strong><small>{noContar ?? 'Todavía no lo sabe. Mejor por ti que por otra persona'}</small></button>}
      </div>
    </div>
  );
}
