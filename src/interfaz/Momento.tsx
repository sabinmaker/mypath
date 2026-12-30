import { useEffect, useRef } from 'react';

import type { Mundo } from '../motor/tipos';
import type { Cambios, Clave } from './cambios';
import { figura, Dibujo } from './escenas/Escenario';
import { Habitacion } from './escenas/Habitacion';
import { Lugar } from './escenas/Lugar';
import { medioDe } from '../datos/vehiculos';
import { dibujoMascota, LUZ_MASCOTA, VISTA_MASCOTA } from './escenas/mascotas';
import { dibujoObjeto, LUCES_OBJETO, VISTA_OBJETO } from './escenas/objetos';
import { objetoPorId } from '../datos/objetos';
import type { Momento } from './momentos';
import { Equipacion, Escudo } from './Equipacion';
import { Copa } from './Copa';
import { Estampa } from './Estampa';
import { CuadroPintado } from './escenas/pinturas';
import { CasaEntera } from './escenas/CasaEntera';
import { DibujoVehiculo } from './escenas/Vehiculo';
import { Jugadas, Pista } from './Partido';
import { Retrato } from './Retrato';
import { NocheElectoral } from './Urnas';
import { sonidoDe, suena } from './sonidos';
import { TEMAS, type Tema } from './temas';
import { enMoneda } from '../sistemas/textos';

/** De qué va, en su color. */
export const Categoria = ({ tema }: { tema: Tema }) => <span className="categoria" style={{ '--t': TEMAS[tema] } as React.CSSProperties}>{tema}</span>;

const NOMBRE: Record<Clave, string> = { afinidad: 'Vuestra relación', salud: 'Tu salud', felicidad: 'Tu felicidad', energia: 'Tu energía', estres: 'Tu estrés', dinero: 'Tu dinero', fama: 'Fama' };
/** Lo que ha sumado o restado, para enseñarlo debajo de los datos. Si el importe ya está dicho, no se repite. */
function filasDeCambios(mundo: Mundo, x: Momento, cambios: Cambios | null) {
  if (!cambios) return [];
  const dicho = x.datos.map(([a]) => a).join('|');
  return cambios.lista.filter((c) => !(c.clave === 'dinero' && /precio|gana|sueldo|cuesta|coste|premio|cantidad|cobra|importe|dinero/i.test(dicho)) && !(c.clave === 'felicidad' && /felicidad/i.test(dicho)) && !(c.clave === 'afinidad' && /visita$|a verles$/.test(x.titulo)))
    .map((c) => ({ ...c, nombre: NOMBRE[c.clave], valor: `${c.suma > 0 ? '+' : '−'}${c.clave === 'dinero' ? enMoneda(mundo, Math.abs(c.suma)) : Math.abs(c.suma)}` }));
}

/** El objeto del recuerdo, si lo hay. */
function Objeto({ x }: { x: Momento }) {
  if (x.vehiculo) return <DibujoVehiculo de={x.vehiculo} sinLogo />;
  if (x.casa) return <CasaEntera de={x.casa} />;
  if (x.club) return <div className="vestuario">{x.copa && <Copa metal={x.copa} />}<Equipacion club={x.club} /><Escudo club={x.club} grande /></div>;
  if (x.copa) return <div className="vestuario"><Copa metal={x.copa} /></div>;
  if (x.animal) return <Dibujo clase="protagonista" vista={VISTA_MASCOTA} s={dibujoMascota(x.animal[0], x.animal[1])} bulto={LUZ_MASCOTA} />;
  if (x.objeto) return <Dibujo clase="articulo" vista={VISTA_OBJETO} corte="xMidYMid slice" s={dibujoObjeto(objetoPorId(x.objeto))} bulto={LUCES_OBJETO} />;
  if (x.pintura) return <CuadroPintado cuadro={x.pintura} />;
  return <Estampa de={x.estampa!} />;
}
export const tieneObjeto = (x: Momento) => !!(x.vehiculo || x.casa || x.club || x.copa || x.animal || x.objeto || x.estampa || x.pintura);

/** Algo que acaba de pasar, con su escena o con el objeto que lo recuerda, y con lo que ha cambiado. */
export function CuadroMomento({ mundo, momento: x, cambios, quedan, alSeguir }: { mundo: Mundo; momento: Momento; cambios: Cambios | null; quedan: number; alSeguir: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current!; if (!d.open) d.showModal(); if (x.partido) d.scrollTo(0, 0); suena(sonidoDe(x, cambios)); return () => d.close(); }, []);
  /** Cada uno pone la cara de lo que acaba de pasar; si ha sido con todos a la vez, la misma. */
  const conCara = (id: string) => { const g = figura(mundo, id), f = g && { ...g, corona: x.coronas?.[id] }; return f && x.gesto && !f.ausente ? { ...f, gesto: x.gesto } : f && cambios && !f.ausente ? { ...f, gesto: id === mundo.protagonistaId ? cambios.tuyo : id === cambios.quien || cambios.quien === mundo.protagonistaId ? cambios.gesto : null } : f; };
  const recuerdo = tieneObjeto(x), filas = filasDeCambios(mundo, x, cambios);
  return (
    <dialog ref={ref} className={x.partido ? 'cuadro en-juego' : recuerdo ? 'cuadro recuerdo' : 'cuadro'} data-corriente={x.corriente || undefined} aria-labelledby="momento" aria-describedby={x.frase ? 'momento-frase' : undefined} onCancel={(e) => { e.preventDefault(); alSeguir(); }}>
      {x.partido ? <Pista mundo={mundo} deporte={x.partido.deporte} final={x.partido.bien ? 'bien' : 'mal'} puesto={x.partido.puesto} /> : recuerdo ? <div className="vitrina" style={{ '--t': TEMAS[x.tema] } as React.CSSProperties} aria-hidden><Objeto x={x} /></div> : x.cuarto ? <Habitacion cuarto={x.cuarto.cuarto} ancho={4.2} estilo={x.cuarto.estilo} gente={x.gente.map(conCara).filter((g) => g !== null)} coche={mundo.datos.bienes.vehiculos.find((v) => medioDe(v.modelo) === 'tierra')?.modelo} /> : <Lugar lugar={x.lugar} destino={x.destino} gente={x.gente.map(conCara)} />}
      <div className="cuenta">
        {recuerdo && x.gente.length > 0 && <div className="caras" aria-hidden>{x.gente.slice(0, 4).map((id) => <Retrato key={id} mundo={mundo} id={id} tamano="pequena" />)}</div>}
        <Categoria tema={x.tema} />
        <h2 id="momento">{x.titulo}</h2>
        {x.frase && <p id="momento-frase">{x.frase}</p>}
        {x.urnas && <NocheElectoral noche={x.urnas.noche} mio={x.urnas.mio} />}
        <div className={x.partido ? 'acta' : undefined}>
        {x.datos.length + filas.length > 0 && <dl className="papel">
          {x.datos.map(([a, b], i) => <div key={i}><dt>{a}</dt><dd>{b}</dd></div>)}
          {filas.map((f) => <div key={f.clave}><dt>{f.nombre}</dt><dd className={f.es}>{f.valor}</dd></div>)}
        </dl>}
        {x.partido && <Jugadas lista={x.partido.lista} />}
        </div>
        <button className="boton principal" onClick={alSeguir}>{quedan ? 'Siguiente' : 'Seguir'}</button>
      </div>
    </dialog>
  );
}
