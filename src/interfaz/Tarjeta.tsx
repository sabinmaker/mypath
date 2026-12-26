import { nombreCompleto, persona, protagonista } from '../motor/consultas';
import type { Mundo } from '../motor/tipos';
import { graveDe } from '../sistemas/enfermedades';
import { ciudadPorId } from '../datos/paises';
import { lejosDeTi } from '../sistemas/residencia';
import { procedencia } from '../sistemas/parentesco';
import { etiqueta, vinculoCon } from '../sistemas/vinculos';
import { Bandera } from './Bandera';
import { colorNivel } from './Medidor';
import { Retrato } from './Retrato';
import { enBreve, mayuscula, textoEdad } from './textos';

/** Una persona del álbum. En `fila` ocupa una línea, para la gente menos cercana. */
export function Tarjeta({ mundo, id, alAbrir, fila }: { mundo: Mundo; id: string; alAbrir: (id: string) => void; fila?: boolean }) {
  const p = persona(mundo, id);
  const v = vinculoCon(mundo, id), viene = procedencia(mundo, mundo.protagonistaId, id);
  return (
    <button className={`tarjeta ${fila ? 'fila' : ''}`} onClick={() => alAbrir(id)}>
      <Retrato mundo={mundo} id={id} tamano={fila ? 'pequena' : 'media'} />
      <span>
        <strong>{nombreCompleto(p)}</strong>
        <small>{mayuscula(etiqueta(mundo, id))}, {textoEdad(mundo, p).toLowerCase()}{!p.fallecimiento && lejosDeTi(mundo, id) ? <>, en {ciudadPorId(p.ciudadId).nombre}{p.paisId !== protagonista(mundo).paisId && <> <Bandera pais={p.paisId} /></>}</> : ''}{!p.fallecimiento && graveDe(mundo, id) ? '. En tratamiento' : ''}</small>
        {viene && <small className="viene">{mayuscula(viene.frase)}</small>}
        {enBreve(mundo, p) && <small className="en-breve">{enBreve(mundo, p)}</small>}
        {v && !p.fallecimiento && <i className="cercania" title={`Afinidad: ${Math.round(v.cercania)} de 100`}><i data-nivel={colorNivel(v.cercania)} style={{ width: `${v.cercania}%` }} /></i>}
      </span>
    </button>
  );
}
