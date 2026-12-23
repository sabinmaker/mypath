import { ciudadPorId } from '../datos/paises';
import { edadDe, nombreCompleto, persona } from '../motor/consultas';
import type { Mundo } from '../motor/tipos';
import { felicidadDe } from '../sistemas/animo';
import { energiaDe } from '../sistemas/energia';
import { estresDe } from '../sistemas/estres';
import { saludDe } from '../sistemas/salud';
import { etiqueta, vinculoCon } from '../sistemas/vinculos';
import { luz } from './luz';
import { Medidor, palabra, palabraEstres } from './Medidor';
import { Foto } from './Retrato';
import { mayuscula, textoEdad } from './textos';

/** El protagonista, o la persona a la que miras, delante de su edad. */
export function Escena({ mundo, id }: { mundo: Mundo; id: string }) {
  const p = persona(mundo, id), edad = edadDe(mundo, p), soyYo = id === mundo.protagonistaId;
  const cercania = Math.round(vinculoCon(mundo, id)?.cercania ?? 0);
  const salud = saludDe(mundo, id), felicidad = felicidadDe(mundo, id), energia = energiaDe(mundo), estres = estresDe(mundo, id);
  return (
    <header key={id} className={`escena ${p.fallecimiento ? 'ausente' : ''}`} style={luz(edad)}>
      <div className="plato" aria-hidden>
        <span className="numero" key={`${id}-${edad}`} data-cifras={String(edad).length}>{edad}</span>
        <Foto key={id} aspecto={mundo.datos.aspecto[id]!} sexo={p.sexo} edad={edad} tamano="grande" elegido={soyYo} />
      </div>
      <div className="placa">
        {soyYo ? <h1>{nombreCompleto(p)}</h1> : <h2 id="ficha">{nombreCompleto(p)}</h2>}
        <p>{soyYo
          ? <>{textoEdad(mundo, p)}{!p.fallecimiento && `, en ${ciudadPorId(p.ciudadId).nombre}`}</>
          : `${mayuscula(etiqueta(mundo, id))}, ${textoEdad(mundo, p).toLowerCase()}`}</p>
        {!p.fallecimiento && (soyYo ? (
          <div className="medidores">
            <Medidor nombre="Salud" valor={salud} texto={palabra(salud, ['Muy buena', 'Buena', 'Delicada', 'Crítica'])} />
            <Medidor nombre="Felicidad" valor={felicidad} texto={palabra(felicidad, ['Muy alta', 'Alta', 'Baja', 'Muy baja'])} />
            <Medidor nombre="Energía" valor={energia} texto={palabra(energia, ['Plena', 'Buena', 'Poca', 'Casi nada'])} />
            <Medidor nombre="Estrés" valor={estres} texto={palabraEstres(estres)} />
          </div>
        ) : (
          <div className="medidores">
            <Medidor nombre="Afinidad" valor={cercania} texto={vinculoCon(mundo, id)?.enemistad ? 'No os podéis ver' : palabra(cercania, ['Inseparables', 'Buena', 'Fría', 'Muy fría'])} />
          </div>
        ))}
      </div>
    </header>
  );
}
