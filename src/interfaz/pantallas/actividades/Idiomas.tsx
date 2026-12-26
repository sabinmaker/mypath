import { useState } from 'react';
import { DIFICULTADES, nivelIdioma, parecidos } from '../../../datos/idiomas';
import { PAISES } from '../../../datos/paises';
import { edadDe, protagonista } from '../../../motor/consultas';
import type { Mundo } from '../../../motor/tipos';
import { cursoDeIdioma, estudiarIdioma, practicar } from '../../../sistemas';
import { CURSO_IDIOMA } from '../../../datos/formacion';
import { costeEnergia } from '../../../sistemas/energia';
import { costeIdioma, motivoNoIdioma } from '../../../sistemas/formacion';
import { paisDe } from '../../../sistemas/lugar';
import { motivoNoAficion, reqAficion } from '../../../sistemas/ocio';
import { dificultadIdioma, dominio, idiomasDe } from '../../../sistemas/residencia';
import { enMoneda } from '../../../sistemas/textos';
import { Estampa } from '../../Estampa';
import { Medidor } from '../../Medidor';
import { mayuscula } from '../../textos';
import { Fila, Gasto } from './piezas';

const TODOS = [...new Set(PAISES.map((p) => p.idioma))].sort((a, b) => a.localeCompare(b, 'es'));
const unir = (l: string[]) => l.join(', ').replace(/, ([^,]*)$/, ' y $1');
const dondeSeHabla = (idioma: string) => { const l = PAISES.filter((p) => p.idioma === idioma).map((p) => p.nombre); return l.length > 4 ? `${l.slice(0, 3).join(', ')} y ${l.length - 3} países más` : unir(l); };

/** Estudiar cualquier idioma, por tu cuenta o con un curso. */
export function Idiomas({ mundo, alCambiar }: { mundo: Mundo; alCambiar: (mundo: Mundo) => void }) {
  const yo = protagonista(mundo), aqui = paisDe(mundo).idioma, { estudia } = mundo.datos.residencia;
  const [cual, setCual] = useState(dominio(mundo, aqui) < 95 ? aqui : estudia && dominio(mundo, estudia) < 95 ? estudia : dominio(mundo, 'inglés') < 95 ? 'inglés' : TODOS.find((x) => dominio(mundo, x) < 95)!);
  const hablas = Object.entries(idiomasDe(mundo)).filter(([, n]) => n >= 5).sort((a, b) => b[1] - a[1]);
  const nivel = dominio(mundo, cual), ayuda = hablas.find(([x, n]) => n >= 80 && parecidos(x, cual))?.[0];
  const solo = nivel >= 95 ? 'Ya lo hablas como cualquiera' : motivoNoAficion(mundo, 'idiomas'), curso = motivoNoIdioma(mundo, cual), precio = costeIdioma(mundo);
  return (
    <>
      {!yo.fallecimiento && edadDe(mundo, yo) >= 5 && (
        <section className="idiomas">
          <h2>Estudiar un idioma</h2>
          <label className="campo"><span>Qué idioma</span>
            <select value={cual} onChange={(e) => setCual(e.target.value)}>{TODOS.map((x) => <option key={x} value={x}>{mayuscula(x)}</option>)}</select>
          </label>
          <div className="atributos antes"><Medidor nombre={mayuscula(cual)} valor={nivel} texto={nivelIdioma(nivel)} /></div>
          <p className="tranquilo antes">Se habla en {dondeSeHabla(cual)}.{nivel < 95 && <> Para ti es un idioma <strong>{DIFICULTADES[dificultadIdioma(mundo, cual)]!.nombre}</strong>.</>}{ayuda && nivel < 95 && ` Se parece al ${ayuda}, así que avanzarás más deprisa.`}</p>
          <ul className="listado">
            <Fila dibujo={<Estampa de="libro" />} titulo="Estudiar por tu cuenta" detalle="Con libros, películas y aplicaciones. Se avanza más despacio" precio="Gratis" gasto={<Gasto mundo={mundo} energia={costeEnergia(mundo, reqAficion(mundo, 'idiomas'))} />} motivo={solo} boton="Estudiar" etiqueta={`Estudiar ${cual} por tu cuenta`} alPulsar={() => alCambiar(practicar(estudiarIdioma(mundo, cual), 'idiomas'))} />
            <Fila dibujo={<Estampa de="bocadillos" />} titulo="Hacer un curso" detalle="Con profesor. Es lo que más avanza" precio={precio ? enMoneda(mundo, precio) : 'Lo paga tu familia'} gasto={<Gasto mundo={mundo} energia={CURSO_IDIOMA.energia} />} motivo={curso} boton="Apuntarte" etiqueta={`Hacer un curso de ${cual}`} alPulsar={() => alCambiar(cursoDeIdioma(mundo, cual))} />
          </ul>
        </section>
      )}
      <section>
        <h2>Los que ya sabes</h2>
        <div className="atributos">{hablas.map(([x, n]) => <Medidor key={x} nombre={mayuscula(x)} valor={Math.round(n)} texto={nivelIdioma(n)} />)}</div>
      </section>
    </>
  );
}
