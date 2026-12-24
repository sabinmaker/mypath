import { useState } from 'react';
import { CIRUGIA, CIRUGIAS, NOMBRE, ORIENTACIONES, SITIOS, TAMANOS_TATUAJE, TATUAJE, TATUAJES, type Cirugia, type MotivoTatuaje, type Orientacion, type SitioTatuaje, type TamanoTatuaje } from '../../datos/identidad';
import { edadDe, protagonista } from '../../motor/consultas';
import type { Mundo } from '../../motor/tipos';
import { borrarTatuaje, cambiarNombre, contarEnCasa, meGustan, operarEstetica, tatuarse } from '../../sistemas';
import {
  costeBorrar, costeCirugia, costeNombre, costeTatuaje, limpiarNombre, motivoNoBorrar, motivoNoContar, motivoNoGustar, motivoNoNombre, motivoNoOperar, motivoNoTatuar, riesgoCirugia, teGustan,
} from '../../sistemas/identidad';
import { enMoneda } from '../../sistemas/textos';
import { Dialogo } from '../Dialogo';
import { Opciones } from '../Opciones';
import { mayuscula } from '../textos';
import { Estampa } from '../Estampa';
import { DE_CIRUGIA } from '../estampas/tablas';

interface Props { mundo: Mundo; alCambiar: (m: Mundo) => void }

function Nombre({ mundo, alCambiar }: Props) {
  const yo = protagonista(mundo), [abierto, setAbierto] = useState(false), [nombre, setNombre] = useState(yo.nombre), [apellidos, setApellidos] = useState(yo.apellidos);
  const no = motivoNoNombre(mundo), listo = !!limpiarNombre(nombre) && !!limpiarNombre(apellidos) && (limpiarNombre(nombre) !== yo.nombre || limpiarNombre(apellidos) !== yo.apellidos), { nombres } = mundo.datos.identidad;
  return (
    <div className="ajuste">
      <h3>Tu nombre</h3>
      <p>{yo.nombre} {yo.apellidos}{nombres.length > 0 && `. Antes, ${nombres.map((x) => x.nombre).join(' y ')}`}.</p>
      <div className="opciones"><button className="boton" disabled={!!no} onClick={() => setAbierto(true)}>Cambiar de nombre</button></div>
      {no && <p className="tranquilo">{no}.</p>}
      {abierto && (
        <Dialogo titulo="Cambiar de nombre" alCerrar={() => setAbierto(false)}>
          <label className="campo"><span>Nombre</span><input value={nombre} maxLength={40} onChange={(e) => setNombre(e.target.value)} /></label>
          <label className="campo"><span>Apellidos</span><input value={apellidos} maxLength={40} onChange={(e) => setApellidos(e.target.value)} /></label>
          <p>El papeleo cuesta {enMoneda(mundo, costeNombre(mundo))}. No podrás volver a cambiarlo en {NOMBRE.cada} años.</p>
          <div className="acciones">
            <button className="boton principal" disabled={!listo} onClick={() => { setAbierto(false); alCambiar(cambiarNombre(mundo, nombre, apellidos)); }}>Cambiar de nombre</button>
            <button className="boton suave" onClick={() => setAbierto(false)}>Cancelar</button>
          </div>
        </Dialogo>
      )}
    </div>
  );
}

function Tatuajes({ mundo, alCambiar }: Props) {
  const [motivo, setMotivo] = useState<MotivoTatuaje>('golondrina'), [sitio, setSitio] = useState<SitioTatuaje>('brazo'), [tamano, setTamano] = useState<TamanoTatuaje>('pequeno');
  const no = motivoNoTatuar(mundo, sitio, tamano), { tatuajes } = mundo.datos.identidad, noBorrar = motivoNoBorrar(mundo);
  return (
    <div className="ajuste">
      <h3>Tatuajes</h3>
      {tatuajes.length > 0 && (
        <ul className="listado">
          {tatuajes.map((t) => (
            <li key={t.id}>
              <div><strong>{TATUAJES[t.motivo]}</strong><small>{mayuscula(SITIOS[t.sitio])}, desde {t.anio}.{t.pesa && ' Te arrepientes.'}</small></div>
              <button className="boton" disabled={!!noBorrar} onClick={() => alCambiar(borrarTatuaje(mundo, t.id))} aria-label={`Borrar el tatuaje: ${TATUAJES[t.motivo]}, ${SITIOS[t.sitio]}`}>Borrar, {enMoneda(mundo, costeBorrar(mundo))}</button>
            </li>
          ))}
        </ul>
      )}
      <label className="campo"><span>Dibujo</span><select value={motivo} onChange={(e) => setMotivo(e.target.value as MotivoTatuaje)}>{Object.entries(TATUAJES).map(([id, n]) => <option key={id} value={id}>{n}</option>)}</select></label>
      <label className="campo"><span>Dónde</span><select value={sitio} onChange={(e) => setSitio(e.target.value as SitioTatuaje)}>{Object.entries(SITIOS).map(([id, n]) => <option key={id} value={id}>{mayuscula(n)}</option>)}</select></label>
      <Opciones<TamanoTatuaje> nombre="Tamaño del tatuaje" valor={tamano} opciones={Object.entries(TAMANOS_TATUAJE).map(([id, t]) => [id as TamanoTatuaje, t.nombre])} alElegir={setTamano} />
      <div className="opciones"><button className="boton principal" disabled={!!no} onClick={() => alCambiar(tatuarse(mundo, motivo, sitio, tamano))}>Tatuarte por {enMoneda(mundo, costeTatuaje(mundo, tamano))}</button></div>
      <p className="tranquilo">{no ? `${no}.` : 'Los tatuajes no se ven en tu retrato, pero se quedan contigo.'}</p>
    </div>
  );
}

function Cirugias({ mundo, alCambiar }: Props) {
  const { sexo } = protagonista(mundo), [elegida, setElegida] = useState<Cirugia | null>(null);
  return (
    <div className="ajuste">
      <h3>Cirugía estética</h3>
      <div className="elecciones dobles">
        {CIRUGIAS.filter((c) => !c.solo || c.solo === sexo).map((c) => {
          const no = motivoNoOperar(mundo, c);
          return <button key={c.id} disabled={!!no} onClick={() => setElegida(c)}><Estampa de={DE_CIRUGIA[c.id]!} /><strong>{c.nombre}</strong><small>{no ?? `${c.detalle}. ${enMoneda(mundo, costeCirugia(mundo, c))}`}</small></button>;
        })}
      </div>
      {elegida && (
        <Dialogo titulo={elegida.nombre} alCerrar={() => setElegida(null)}>
          <p>{elegida.detalle}. Cuesta {enMoneda(mundo, costeCirugia(mundo, elegida))} y puede no quedar como quieres: {Math.round(riesgoCirugia(mundo, elegida) * 100)} de cada 100 veces sale mal. No se puede deshacer.</p>
          <div className="acciones">
            <button className="boton principal" onClick={() => { const { id } = elegida; setElegida(null); alCambiar(operarEstetica(mundo, id)); }}>Operarte</button>
            <button className="boton suave" onClick={() => setElegida(null)}>Pensarlo mejor</button>
          </div>
        </Dialogo>
      )}
    </div>
  );
}

/** Quién te gusta, cómo te llamas y lo que cambias de tu cuerpo. */
export function Identidad({ mundo, alCambiar }: Props) {
  const yo = protagonista(mundo), edad = edadDe(mundo, yo), noGustar = motivoNoGustar(mundo), noContar = motivoNoContar(mundo), { contado } = mundo.datos.identidad;
  if (yo.fallecimiento || noGustar) return null;
  return (
    <section className="identidad">
      <h2>Quién eres</h2>
      <div className="ajuste">
        <h3>Quién te gusta</h3>
        <Opciones<Orientacion> nombre="Quién te gusta" valor={teGustan(mundo)} opciones={Object.entries(ORIENTACIONES) as [Orientacion, string][]} alElegir={(orientacion) => alCambiar(meGustan(mundo, orientacion))} />
        {noContar !== false && (
          <>
            <div className="opciones"><button className="boton" disabled={noContar !== null} onClick={() => alCambiar(contarEnCasa(mundo))}>Contarlo en casa</button></div>
            <p className="tranquilo">{noContar ? `${noContar}.` : 'Cada uno se lo tomará a su manera, y con el tiempo suele ir a mejor.'}</p>
          </>
        )}
        {contado && <p className="tranquilo">En casa lo saben desde {contado}.</p>}
      </div>
      {edad >= Math.min(NOMBRE.edad, TATUAJE.edad, CIRUGIA.edad) ? <><Nombre key={`${yo.nombre}${yo.apellidos}`} mundo={mundo} alCambiar={alCambiar} /><Tatuajes mundo={mundo} alCambiar={alCambiar} /><Cirugias mundo={mundo} alCambiar={alCambiar} /></>
        : <p className="tranquilo antes">A los {NOMBRE.edad} años podrás cambiar de nombre, tatuarte y pasar por el quirófano.</p>}
    </section>
  );
}
