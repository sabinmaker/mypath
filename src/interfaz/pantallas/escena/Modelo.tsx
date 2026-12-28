import { useState } from 'react';
import { AGENCIAS, agenciaPorId, TRABAJOS_MODELO, type TrabajoModelo } from '../../../datos/escena';
import { protagonista } from '../../../motor/consultas';
import { castingModelo, irAgencia, lanzarMarca } from '../../../sistemas';
import { costeMarca, cuerpoDe, marcaDe, motivoNoAgencia, motivoNoCasting, motivoNoMarca, pagaCasting, probabilidadAgencia, probabilidadCasting, reqCasting } from '../../../sistemas/modelo';
import { limpiarTitulo } from '../../../sistemas/obras';
import { enMoneda } from '../../../sistemas/textos';
import { Estampa } from '../../Estampa';
import type { NombreEstampa } from '../../estampas/tablas';
import { Medidor, palabra } from '../../Medidor';
import { Fila, Gasto } from '../actividades/piezas';
import { probable } from '../Empleo';
import { Portada, type PropsEscena } from './DeporteYEspectaculo';

const DE_TRABAJO: Record<TrabajoModelo, NombreEstampa> = { catalogo: 'camiseta', pasarela: 'silueta', portada: 'camara', campana: 'edificios', extranjero: 'avion', madurez: 'gafassol' };

/** La carrera de modelo: una agencia, los castings del año y las marcas que te buscan. */
export function Modelo({ mundo, alCambiar }: PropsEscena) {
  const d = mundo.datos.escena.modelo, { apariencia, fisico } = cuerpoDe(mundo), yo = protagonista(mundo), suya = d.agencia ? agenciaPorId(d.agencia) : null, [nombre, setNombre] = useState(yo.nombre), noMarca = motivoNoMarca(mundo) ?? (limpiarTitulo(nombre) ? null : 'Ponle un nombre');
  return (
    <>
      <Portada mundo={mundo} lugar="plato" titulo="Tu carrera en la moda" detalle={suya ? `Con ${suya.nombre}` : 'Todavía sin agencia'} />
      <section className="habilidades">
        <Medidor nombre="Apariencia" valor={apariencia} texto="" />
        <Medidor nombre="Forma física" valor={fisico} texto="" />
        {suya && <Medidor nombre="Tu nombre en la moda" valor={Math.round(d.cache)} texto={palabra(d.cache, ['Te conoce todo el mundo', 'Tu cara suena mucho', 'Empiezas a sonar', 'Casi nadie te conoce'])} />}
      </section>
      {d.imagen && <p className="tranquilo">Eres la imagen de {d.imagen.marca} hasta {d.imagen.hasta}: {enMoneda(mundo, d.imagen.paga)} al año.</p>}
      {suya && (
        <section>
          <h2>Castings de este año</h2>
          <ul className="listado">
            {(Object.keys(TRABAJOS_MODELO) as TrabajoModelo[]).map((t) => { const f = TRABAJOS_MODELO[t], no = motivoNoCasting(mundo, t); return (
              <Fila key={t} dibujo={<Estampa de={DE_TRABAJO[t]} />} titulo={`${f.nombre} para ${marcaDe(mundo, t)[0]}`} detalle={`${f.detalle}. ${probable(probabilidadCasting(mundo, t))}`} precio={enMoneda(mundo, pagaCasting(mundo, t))} gasto={<Gasto mundo={mundo} energia={reqCasting(t).energia!} />} motivo={no} boton="Ir al casting" etiqueta={`Ir al casting: ${f.nombre.toLowerCase()} para ${marcaDe(mundo, t)[0]}`} alPulsar={() => alCambiar(castingModelo(mundo, t))} />
            ); })}
          </ul>
          <p className="nota">Lo que ves es tu parte, sin la de la agencia. A partir de los 40 se llama menos, pero hay campañas pensadas para gente de tu edad.</p>
        </section>
      )}
      <section>
        <h2>{suya ? 'Cambiar de agencia' : 'Agencias'}</h2>
        <ul className="listado">
          {AGENCIAS.map((a) => { const no = motivoNoAgencia(mundo, a); return <Fila key={a.id} dibujo={<Estampa de="documento" />} titulo={a.nombre} detalle={`${a.detalle}. Se queda el ${Math.round(a.parte * 100)} %`} precio={no ? undefined : probable(probabilidadAgencia(mundo, a))} gasto={<Gasto mundo={mundo} energia={4} />} motivo={no} boton="Presentarte" etiqueta={`Presentarte en ${a.nombre}`} alPulsar={() => alCambiar(irAgencia(mundo, a.id))} />; })}
        </ul>
      </section>
      {suya && (
        <section>
          <h2>Tu propia marca</h2>
          {d.propia ? <p className="tranquilo">{d.propia.nombre}, abierta desde {d.propia.desde}. Cada año deja más o menos según lo conocida que sea tu cara.</p> : (
            <div className="ajuste">
              <label className="campo"><span>Nombre de la marca</span><input value={nombre} maxLength={48} onChange={(e) => setNombre(e.target.value)} /></label>
              <div className="opciones"><button className="boton principal" disabled={!!noMarca} onClick={() => alCambiar(lanzarMarca(mundo, nombre))}>Lanzarla por {enMoneda(mundo, costeMarca(mundo))}<Gasto mundo={mundo} energia={12} /></button></div>
              {noMarca && <p className="tranquilo">{noMarca}</p>}
            </div>
          )}
        </section>
      )}
      {d.trabajos.length > 0 && (
        <section>
          <h2>Tus trabajos</h2>
          <ul className="listado">{d.trabajos.toReversed().slice(0, 8).map((t, i) => <li key={i}><span><strong>{TRABAJOS_MODELO[t.tipo].nombre} para {t.marca}</strong><small>{t.anio}</small></span><span className="cifra"><b>{enMoneda(mundo, t.paga)}</b></span></li>)}</ul>
        </section>
      )}
    </>
  );
}
