import { ESPECIES } from '../../datos/mascotas';
import { medioDe, vehiculoPorId } from '../../datos/vehiculos';
import { edadDe, persona } from '../../motor/consultas';
import type { Mundo } from '../../motor/tipos';
import { etiqueta, vinculoCon } from '../../sistemas/vinculos';
import { antiguedad, hogar, pisoAlquilado } from '../../sistemas/viviendas';
import { Foto } from '../Retrato';
import { Dibujo, figura, talla } from './Escenario';
import { Lugar } from './Lugar';
import { joya, p, pieza, r, regalo, serie, ventanas } from './formas';
import { soloVehiculo } from './coches';
import { BULTO } from './realce';
import { dibujoMascota, LUZ_MASCOTA, VISTA_MASCOTA } from './mascotas';
import { GRIETAS, SALAS, tuHogar, type CosaTuya, type Hogar as Datos } from './hogar';

const TEJADO: Record<Datos['tejado'], string> = {
  casa: p('M0 90L400 6L800 90Z', '#8e3730') + r(590, 10, 46, 60, '#7a2f29') + r(0, 84, 800, 10, '#7a2f29') + p('M340 84V52L400 34L460 52V84Z', '#c7d8e6') + r(396, 40, 8, 44, '#fff'),
  bloque: r(0, 50, 800, 44, '#5d7fb5') + ventanas(20, 56, 760, 32, 22, 1) + r(0, 44, 800, 8, '#46669a') + r(110, 14, 70, 30, '#7f9dcb') + r(610, 6, 5, 38, '#46525c') + r(596, 14, 33, 4, '#46525c') + r(600, 24, 25, 4, '#46525c'),
  palacio: r(0, 66, 800, 28, '#f3e4c0') + r(0, 60, 800, 8, '#e3bb5c') + p('M300 60L400 14L500 60Z', '#f3e4c0') + p('M376 50L370 28L388 38L400 22L412 38L430 28L424 50Z', '#c9973a') + serie(2, (i) => r(40 + i * 640, 24, 80, 40, '#f3e4c0') + p(`M${32 + i * 640} 26Q${80 + i * 640} -22 ${128 + i * 640} 26Z`, '#5d7fb5')),
};
const dibujoCosa = (c: CosaTuya) => (c.pieza === 'joya' ? joya : c.pieza === 'regalo' ? regalo : pieza(c.pieza));

/** Tu casa por dentro: quien vive contigo, tus animales, lo que conduces y lo que has reunido. */
export function CasaPorDentro({ mundo, alAbrirPersona, alMascotas, alBienes }: { mundo: Mundo; alAbrirPersona: (id: string) => void; alMascotas: () => void; alBienes: (parte: 'bienes' | 'subastas') => void }) {
  const h = tuHogar(mundo), { mascotas, bienes } = mundo.datos, coches = bienes.vehiculos.filter((v) => medioDe(v.modelo) === 'tierra');
  if (h.donde !== 'casa') {
    const { companero } = mundo.datos.prision;
    return <section className="hogar"><h2>{h.titulo}</h2><div className="marco-escena"><Lugar lugar={h.donde} gente={[figura(mundo, mundo.protagonistaId), h.donde === 'celda' && companero ? figura(mundo, companero) : null]} /></div></section>;
  }
  const { vivienda } = mundo.datos.dinero, suya = vivienda === 'propia' ? hogar(mundo) : vivienda === 'alquiler' ? pisoAlquilado(mundo) : null;
  return (
    <section className="hogar">
      <h2>{h.titulo}</h2>
      {suya && <p className="situacion">{antiguedad(mundo, suya)}.</p>}
      <div className="edificio">
        <Dibujo clase="tejado" vista="0 0 800 94" corte="none" s={TEJADO[h.tejado]} bulto={BULTO.lugar} />
        <div className="salas">
          {h.salas.map(({ sala, gente, animales }) => {
            const f = SALAS[sala], n = gente.length;
            return (
              <div key={sala} className={`sala ${sala}`} role="group" aria-label={f.nombre}>
                <Dibujo vista="0 0 300 190" corte="xMidYMax slice" s={f.fondo + (h.gastada && sala !== 'jardin' && sala !== 'terraza' ? GRIETAS : '')} bulto={BULTO.sala} />
                {gente.map((id, i) => { const g = figura(mundo, id); return g && <span key={id} className="figura" aria-hidden style={{ left: `${n === 2 ? 29 + i * 42 : ((i + 0.5) / n) * 100}%`, height: `${62 * talla(g.edad)}%` }}><Foto aspecto={g.aspecto} sexo={g.sexo} edad={g.edad} elegido={!!g.elegido} /></span>; })}
                {f.frente && <Dibujo vista="0 0 300 190" corte="xMidYMax slice" s={f.frente} bulto={BULTO.sala} />}
                {n > 0 && (
                  <div className={`nombres n${n}`}>
                    {gente.map((id) => {
                      const x = persona(mundo, id), yo = id === mundo.protagonistaId, que = yo ? 'Tú' : etiqueta(mundo, id);
                      return yo || !vinculoCon(mundo, id) ? <span key={id}><b>{yo ? 'Tú' : x.nombre}</b></span>
                        : <button key={id} type="button" onClick={() => alAbrirPersona(id)} aria-label={`${x.nombre}, ${que}, ${edadDe(mundo, x)} años`} title={que}><b>{x.nombre}</b></button>;
                    })}
                  </div>
                )}
                {animales.length > 0 && <div className="animales">{animales.map((id) => { const m = mascotas.tuyas.find((x) => x.id === id)!; return <button key={id} type="button" onClick={alMascotas} aria-label={`${m.nombre}, ${ESPECIES[m.especie].nombre.toLowerCase()}`}><Dibujo vista={VISTA_MASCOTA} s={dibujoMascota(m.especie, m.raza)} bulto={LUZ_MASCOTA} /><span>{m.nombre}</span></button>; })}</div>}
                {sala === 'garaje' && (
                  <button type="button" className="aparcado" onClick={() => alBienes('bienes')} aria-label={`Lo que conduces: ${coches.map((v) => vehiculoPorId(v.modelo).nombre).join(', ')}`}>
                    {coches.slice(0, 2).map((v) => { return <Dibujo key={v.id} vista="0 24 320 134" s={soloVehiculo(v.modelo)} bulto={{ luces: '' }} />; })}
                    <span>{coches.length > 1 ? `${coches.length} vehículos` : vehiculoPorId(coches[0]!.modelo).nombre}</span>
                  </button>
                )}
                {sala === 'cosas' && (
                  <button type="button" className="aparcado vitrina" onClick={() => alBienes(mundo.datos.coleccion.piezas.length ? 'subastas' : 'bienes')} aria-label={`Lo que has reunido: ${h.cosas.map((c) => c.nombre).join(', ')}`}>
                    {h.cosas.slice(0, 4).map((c) => <Dibujo key={c.clave} vista="-56 -118 112 120" s={dibujoCosa(c)} bulto={BULTO.objeto} />)}
                    <span>{h.cosas.length === 1 ? h.cosas[0]!.nombre : `${h.cosas.length} piezas`}</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
      {h.resto > 0 && <p className="tranquilo antes">Y {h.resto} más en casa que no {h.resto > 1 ? 'caben' : 'cabe'} en el dibujo.</p>}
    </section>
  );
}
