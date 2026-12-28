import { ATRIBUTOS, DETALLE_ATRIBUTO, DETALLE_HABILIDAD, HABILIDADES, NOMBRE_ATRIBUTO, NACER_CON, NOMBRE_HABILIDAD, RASGOS, TALENTOS, type Habilidad } from '../../datos/caracter';
import { edadDe, protagonista } from '../../motor/consultas';
import type { Mundo } from '../../motor/tipos';
import { detalleOrientacion, EDAD_ORIENTACION, nombreOrientacion } from '../../sistemas/armario';
import { aparienciaDe } from '../../sistemas/apariencia';
import { atleticoEn, atleticoParaEdad, caracterDe, describirAtletico, describirFacilidad, experienciaEn, potencialEn, velocidadEn } from '../../sistemas/caracter';
import { describirReputacion, reputacionDe } from '../../sistemas/reputacion';
import { describirPopularidad, motivosFama, popularidadDe } from '../../sistemas/popularidad';
import { Medidor, palabra } from '../Medidor';
import { nombreRasgo } from '../textos';

const masculino = (s: string) => s.replace(/a$/, 'o');
const ritmo = (v: number) => (v >= 1.25 ? 'Muy rápido' : v >= 1.08 ? 'Rápido' : v >= 0.9 ? 'Normal' : 'Despacio');

/** Todo lo que te distingue: cómo eres, cómo te ven y qué se te da bien. */
export function Caracter({ mundo }: { mundo: Mundo }) {
  const yo = protagonista(mundo), c = caracterDe(mundo, yo.id), edad = edadDe(mundo, yo);
  const { cambios } = mundo.datos.madurez, apariencia = aparienciaDe(mundo, yo.id);
  const nivelDe = (h: Habilidad) => (h === 'deporte' ? atleticoEn(c) : c.habilidades[h] ?? 0);
  const capacidades = HABILIDADES.toSorted((a, b) => nivelDe(b) - nivelDe(a)), don = c.talento && edad >= NACER_CON.seNota ? TALENTOS[c.talento] : null;
  const dato = (nombre: string, valor: number, texto: string, detalle: string) => <div key={nombre}><Medidor nombre={nombre} valor={valor} texto={texto} /><p>{detalle}</p></div>;
  const atletico = () => {
    const n = atleticoEn(c);
    return (
      <div key="deporte">
        <Medidor nombre={NOMBRE_HABILIDAD.deporte} valor={n} texto={describirAtletico(yo.fallecimiento ? n : atleticoParaEdad(c, edad))} />
        <p>La palabra te compara con la gente de tu edad. Sube practicando un deporte o moviéndote: correr, nadar, ir al gimnasio, pasear. Cuanto más alto, más fácil es que te acepten en un deporte, y empiezas con más nivel y mejoras antes. Cuál se te da bien solo lo sabrás probando.</p>
      </div>
    );
  };
  const capacidad = (h: Habilidad) => {
    if (h === 'deporte') return atletico();
    const nivel = Math.round(c.habilidades[h] ?? 0), tope = nivel >= 20 && nivel >= potencialEn(c, h) - 2;
    return (
      <div key={h}>
        <Medidor nombre={NOMBRE_HABILIDAD[h]} valor={nivel} texto={palabra(nivel, ['Maestría', 'Gran nivel', 'Con soltura', nivel ? 'Principiante' : 'Sin empezar'])} />
        <p>{DETALLE_HABILIDAD[h]}.</p>
        {nivel > 0 && (
          <dl className="capacidad">
            <div><dt>Facilidad</dt><dd>{describirFacilidad(c, h)}</dd></div>
            <div><dt>Aprendes</dt><dd>{tope ? 'Llevas tiempo sin mejorar' : ritmo(velocidadEn(c, h))}</dd></div>
            <div><dt>Experiencia</dt><dd>{experienciaEn(c, h)} de 100</dd></div>
          </dl>
        )}
      </div>
    );
  };
  const gusta = edadDe(mundo, yo) >= EDAD_ORIENTACION ? nombreOrientacion(yo.sexo, c.atraccion) : null;
  return (
    <div className="caracter">
      <section>
        <h2>Tu carácter</h2>
        <dl className="explicados">{c.rasgos.map((r) => <div key={r}><dt>{nombreRasgo(r, yo.sexo)}</dt><dd>{RASGOS[r]!.detalle}</dd></div>)}{gusta && <div><dt>{gusta}</dt><dd>{detalleOrientacion(gusta).replace(/^Le/, 'Te')}</dd></div>}</dl>
        {cambios.length > 0 && (
          <details>
            <summary>Cómo has ido cambiando</summary>
            <ul className="recientes">{cambios.map((x) => <li key={x.anio}><small>{x.anio}</small><p>{x.pierde ? `De ${nombreRasgo(x.pierde, yo.sexo).toLowerCase()} a ${nombreRasgo(x.gana, yo.sexo).toLowerCase()}` : `Te vuelves ${nombreRasgo(x.gana, yo.sexo).toLowerCase()}`}</p></li>)}</ul>
          </details>
        )}
      </section>
      <section>
        <h2>Lo que ven los demás</h2>
        <div className="habilidades">
          {dato('Apariencia', apariencia, palabra(apariencia, ['Muy alta', 'Alta', 'Media', 'Baja']), 'Cuenta en las primeras impresiones. Mejora con la salud, el ejercicio y una imagen cuidada.')}
          {edad >= 12 && dato('Reputación', reputacionDe(mundo), describirReputacion(reputacionDe(mundo)), 'Lo que los demás dicen de ti.')}
          {edad >= 12 && (
            <div>
              <Medidor nombre="Popularidad" valor={popularidadDe(mundo)} texto={describirPopularidad(popularidadDe(mundo))} />
              <p>Cuánta gente que no te conoce sabe quién eres. Se va perdiendo si nada la alimenta.</p>
              {motivosFama(mundo, yo.id).length > 0 && !yo.fallecimiento && <p>Ahora la alimenta: {motivosFama(mundo, yo.id).map(([t]) => t.toLowerCase()).join(' y ')}.</p>}
            </div>
          )}
        </div>
      </section>
      <section>
        <h2>Tus atributos</h2>
        <div className="habilidades">
          {ATRIBUTOS.map((a) => {
            const valor = Math.round(c.atributos[a]), texto = palabra(valor, ['Muy alta', 'Alta', 'Media', 'Baja']);
            return dato(NOMBRE_ATRIBUTO[a], valor, a === 'carisma' || a === 'humor' ? masculino(texto) : texto, DETALLE_ATRIBUTO[a]);
          })}
        </div>
      </section>
      <section>
        <h2>Tu talento</h2>
        <p>{edad < NACER_CON.seNota ? 'Todavía es pronto para saber si has nacido con algún talento.' : don ? <><b>{don.nombre}.</b> {don.detalle}.</> : 'No has nacido con ninguno, como casi todo el mundo. Lo que consigas será a base de practicar.'}</p>
      </section>
      <section>
        <h2>Tus capacidades</h2>
        <p className="tranquilo">Es lo que has aprendido practicando. Tus atributos hacen que vayas más o menos deprisa.</p>
        <div className="habilidades">{capacidades.map(capacidad)}</div>
      </section>
    </div>
  );
}
