import { ciudadPorId } from '../datos/paises';
import { edadDe, nombreCompleto, persona } from '../motor/consultas';
import type { Mundo } from '../motor/tipos';
import { felicidadDe } from '../sistemas/animo';
import { energiaDe } from '../sistemas/energia';
import { estresDe } from '../sistemas/estres';
import { edadCuentas } from '../sistemas/lugar';
import { describirFama, famaDe, tieneFama } from '../sistemas/popularidad';
import { dineroDe, nivelDinero, sabesSuDinero } from '../sistemas/riqueza';
import { saludDe } from '../sistemas/salud';
import { enMoneda } from '../sistemas/textos';
import { etiqueta, vinculoCon } from '../sistemas/vinculos';
import type { Cambios, Clave } from './cambios';
import { luz } from './luz';
import { Medidor, MedidorFama, palabra, palabraEstres } from './Medidor';
import { Pildoras } from './Pildoras';
import { Foto } from './Retrato';
import { mayuscula, textoEdad } from './textos';

/** El protagonista, o la persona a la que miras, delante de su edad. */
export function Escena({ mundo, id, cambios }: { mundo: Mundo; id: string; cambios?: Cambios | null }) {
  const p = persona(mundo, id), edad = edadDe(mundo, p), soyYo = id === mundo.protagonistaId;
  const cercania = Math.round(vinculoCon(mundo, id)?.cercania ?? 0);
  const salud = saludDe(mundo, id), felicidad = felicidadDe(mundo, id), energia = energiaDe(mundo), estres = estresDe(mundo, id);
  const fama = tieneFama(mundo, id) ? <MedidorFama valor={famaDe(mundo, id)} texto={describirFama(famaDe(mundo, id))} suma={soyYo && cambios?.quien === id ? cambios.lista.find((x) => x.clave === 'fama')?.suma ?? 0 : 0} /> : null;
  const cuanto = nivelDinero(mundo, id);
  // Tu cifra ya está junto a tu nombre; de los demás no se sabe, salvo si es también tuyo.
  const dinero = <Medidor nombre="Dinero" valor={cuanto} texto={palabra(cuanto, ['Mucho', 'Bastante', 'Algo', 'Muy poco'])} cifra={soyYo ? undefined : sabesSuDinero(mundo, id) ? enMoneda(mundo, dineroDe(mundo, id)) : ''} />;
  const sumas = cambios?.quien === id ? cambios : null, suma = (c: Clave) => sumas?.lista.find((x) => x.clave === c)?.suma ?? 0;
  return (
    <header key={id} className={`escena ${p.fallecimiento ? 'ausente' : ''}`} style={luz(edad)}>
      <div className="plato" aria-hidden>
        <span className="numero" key={`${id}-${edad}`} data-cifras={String(edad).length}>{edad}</span>
        <Foto key={id} aspecto={mundo.datos.aspecto[id]!} sexo={p.sexo} edad={edad} tamano="grande" elegido={soyYo} gesto={sumas?.gesto ?? null} />
      </div>
      {sumas && <Pildoras mundo={mundo} cambios={sumas} />}
      <div className="placa">
        {soyYo ? <div className="titular"><h1>{nombreCompleto(p)}</h1>{!p.fallecimiento && edad >= edadCuentas(mundo) && <b className="efectivo"><span className="oculto">Dinero que tienes: </span>{enMoneda(mundo, mundo.datos.dinero.efectivo)}</b>}</div> : <h2 id="ficha">{nombreCompleto(p)}</h2>}
        <p>{soyYo
          ? <>{textoEdad(mundo, p)}{!p.fallecimiento && `, en ${ciudadPorId(p.ciudadId).nombre}`}</>
          : `${mayuscula(etiqueta(mundo, id))}, ${textoEdad(mundo, p).toLowerCase()}`}</p>
        {!p.fallecimiento && (soyYo ? (
          <div className="medidores">
            <Medidor nombre="Salud" suma={suma('salud')} valor={salud} texto={palabra(salud, ['Muy buena', 'Buena', 'Delicada', 'Crítica'])} />
            <Medidor nombre="Felicidad" suma={suma('felicidad')} valor={felicidad} texto={palabra(felicidad, ['Muy alta', 'Alta', 'Baja', 'Muy baja'])} />
            <Medidor nombre="Energía" suma={suma('energia')} valor={energia} texto={palabra(energia, ['Plena', 'Buena', 'Poca', 'Casi nada'])} />
            <Medidor nombre="Estrés" suma={suma('estres')} valor={estres} texto={palabraEstres(estres)} alReves />
            {dinero}
            {fama}
          </div>
        ) : (
          <div className="medidores">
            <Medidor nombre="Afinidad" suma={suma('afinidad')} valor={cercania} texto={vinculoCon(mundo, id)?.enemistad ? 'No os podéis ver' : palabra(cercania, ['Inseparables', 'Buena', 'Fría', 'Muy fría'])} />
            {dinero}
            {fama}
          </div>
        ))}
      </div>
    </header>
  );
}
