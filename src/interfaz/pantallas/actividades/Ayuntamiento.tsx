import { useState } from 'react';
import { REGIMENES } from '../../../datos/familia';
import { edadDe, persona, protagonista } from '../../../motor/consultas';
import type { Mundo } from '../../../motor/tipos';
import { actuar } from '../../../sistemas';
import { parejaActual } from '../../../sistemas/parentesco';
import { accionesCon, tuPersona } from '../../../sistemas/vinculos';
import { Dialogo } from '../../Dialogo';
import { Opciones } from '../../Opciones';
import { Boda } from '../Familia';
import { Nombre } from '../Identidad';
import { Carnets } from '../patrimonio/Carnets';
import { Testamento } from '../patrimonio/Herencia';
import { Nacionalidad } from './Nacionalidad';

interface Props { mundo: Mundo; alCambiar: (mundo: Mundo) => void; alAbrirPersona: (id: string) => void }

/** La boda civil y el divorcio. También se pueden hacer desde la ficha de tu pareja. */
function Matrimonio({ mundo, alCambiar, alAbrirPersona }: Props) {
  const [abierto, setAbierto] = useState<'boda' | 'divorcio' | null>(null), yo = protagonista(mundo), p = parejaActual(mundo, yo.id), espera = !!mundo.datos.sucesos.pendiente;
  if (edadDe(mundo, yo) < 18) return <section><h2>Boda y divorcio</h2><p className="tranquilo">Podrás casarte a los 18 años.</p></section>;
  if (!p) return <section><h2>Boda y divorcio</h2><p className="tranquilo">Ahora no tienes pareja. Cuando la tengas y os prometáis, podréis casaros aquí.</p></section>;
  const id = p.a === yo.id ? p.b : p.a, { nombre } = persona(mundo, id), casados = p.tipo === 'matrimonio', { prometidos, boda } = mundo.datos.romance, romper = accionesCon(mundo, id).find((a) => a.id === 'romper');
  return (
    <section>
      <h2>Boda y divorcio</h2>
      {casados ? <>
        <p className="tranquilo">Estás en matrimonio con {nombre}{boda?.con === id ? ` desde ${boda.anio}. ${REGIMENES[boda.regimen].nombre}. ${REGIMENES[boda.regimen].detalle}` : '.'}</p>
        <div className="opciones"><button className="boton suave" disabled={!romper || espera} onClick={() => setAbierto('divorcio')}>Divorciarte</button></div>
      </> : prometidos?.con === id ? <>
        <p className="tranquilo">Os prometisteis en {prometidos.desde}. Podéis casaros aquí o elegir otro sitio.</p>
        <div className="opciones"><button className="boton principal" disabled={espera} onClick={() => setAbierto('boda')}>Casaros</button></div>
      </> : <>
        <p className="tranquilo">Primero tenéis que prometeros. Pídeselo a {nombre} en su ficha.</p>
        <div className="opciones"><button className="boton" onClick={() => alAbrirPersona(id)}>Ver a {nombre}</button></div>
      </>}
      {abierto === 'boda' && <Boda mundo={mundo} alCambiar={alCambiar} alCerrar={() => setAbierto(null)} />}
      {abierto === 'divorcio' && (
        <Dialogo titulo={`¿Divorciarte de ${nombre}?`} alCerrar={() => setAbierto(null)}>
          <p>Dejará de ser {tuPersona(mundo, id)} y repartiréis lo que tenéis. Vuestra cercanía caerá mucho.</p>
          <div className="acciones">
            <button className="boton principal" onClick={() => { setAbierto(null); alCambiar(actuar(mundo, id, 'romper')); }}>Divorciarte</button>
            <button className="boton suave" onClick={() => setAbierto(null)}>Cancelar</button>
          </div>
        </Dialogo>
      )}
    </section>
  );
}

const PARTES = { papeles: 'Nacionalidad', carnets: 'Carnets', nombre: 'Nombre', boda: 'Boda y divorcio', testamento: 'Testamento' } as const;
type Parte = keyof typeof PARTES;

/** Los trámites: papeles, carnets, nombre, matrimonio y testamento. */
export function Ayuntamiento(props: Props) {
  const [parte, setParte] = useState<Parte>('papeles'), { mundo, alCambiar } = props, yo = protagonista(mundo);
  return (
    <>
      <Opciones<Parte> nombre="Trámites" valor={parte} opciones={Object.entries(PARTES) as [Parte, string][]} alElegir={setParte} />
      {parte === 'papeles' ? <Nacionalidad mundo={mundo} alCambiar={alCambiar} />
        : parte === 'carnets' ? <Carnets mundo={mundo} alCambiar={alCambiar} />
        : parte === 'nombre' ? <section><h2>Cambio de nombre</h2><Nombre key={`${yo.nombre}${yo.apellidos}`} mundo={mundo} alCambiar={alCambiar} /></section>
        : parte === 'boda' ? <Matrimonio {...props} />
        : <div className="patrimonio"><Testamento mundo={mundo} alCambiar={alCambiar} /></div>}
    </>
  );
}
