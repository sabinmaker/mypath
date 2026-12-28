import { GASTADO, haceFalta, unMaterial } from '../../../datos/material';
import { objetoPorId } from '../../../datos/objetos';
import { edadDe, protagonista } from '../../../motor/consultas';
import type { Mundo } from '../../../motor/tipos';
import { pedirPermiso, pedirQueTeCompren } from '../../../sistemas';
import { materialPara, tuMaterial } from '../../../sistemas/material';
import { cabeEnCasa, faltaPermiso, motivoNoPedir, motivoNoPedirRegalo, probabilidadPermiso, probabilidadRegalo } from '../../../sistemas/permisos';
import { Medidor } from '../../Medidor';
import { mayuscula } from '../../textos';
import { probable } from '../Empleo';
import { palabraEstado } from '../patrimonio/piezas';
import { propio } from './piezas';

interface Props { mundo: Mundo; alCambiar: (m: Mundo) => void }

/** Siendo menor, lo que hay que hablar en casa antes de apuntarse a algo. */
export function PermisoDeCasa({ mundo, alCambiar, clave }: Props & { clave: string | null }) {
  const falta = faltaPermiso(mundo, clave);
  if (!clave || !falta) return null;
  const no = motivoNoPedir(mundo, clave);
  return (
    <div className="puente permiso">
      <strong>{no && /apruebas/.test(falta) ? 'Te han puesto una condición' : no && /que no/.test(falta) ? 'Este año no te dejan' : 'Pide permiso en casa'}</strong>
      <small>{no ? `${falta}.` : cabeEnCasa(mundo, clave) ? `Que te digan que sí es ${probable(probabilidadPermiso(mundo, clave)).toLowerCase()}. Cuentan el dinero que hay, cómo os lleváis y tus notas.` : 'Ahora mismo en casa no llega para esto. Puedes preguntar, pero lo normal es que te digan que no.'}</small>
      {!no && <button className="boton principal" onClick={() => alCambiar(pedirPermiso(mundo, clave))}>Pedir permiso</button>}
    </div>
  );
}

/** El instrumento, la bici, el telescopio o la mesa: cómo está el tuyo, o cómo conseguir uno. */
export function LoQueUsas({ mundo, alCambiar, aficion, estilo, como, alTienda, alPatrimonio }: Props & { aficion: string; estilo?: string | undefined; como: string; alTienda: () => void; alPatrimonio: () => void }) {
  if (!haceFalta(aficion)) return null;
  const { usa, falta, prestado } = materialPara(mundo, aficion, { estilo, como }), tuyo = usa ?? tuMaterial(mundo, aficion, estilo)[0], edad = edadDe(mundo, protagonista(mundo)), que = unMaterial(aficion, estilo);
  if (tuyo) return (
    <div className="puente">
      <div className="lo-que-usas"><Medidor nombre={objetoPorId(tuyo.ficha).nombre} valor={Math.round(tuyo.estado)} texto={palabraEstado(tuyo.estado)} /></div>
      <small>{falta ? `${falta}.` : tuyo.estado < GASTADO ? 'Está gastado, así que aprendes más despacio. Se repara en «Patrimonio».' : 'Cada vez que lo usas se gasta un poco.'}</small>
      {(falta || tuyo.estado < GASTADO) && <button className="boton" onClick={alPatrimonio}>Ir a Patrimonio</button>}
    </div>
  );
  const no = edad < 18 ? motivoNoPedirRegalo(mundo, aficion, estilo) : null, p = edad < 18 ? probabilidadRegalo(mundo, aficion, estilo) : 0;
  return (
    <div className="puente">
      <strong>{prestado ? 'En clase te lo prestan' : `Te hace falta ${que}`}</strong>
      <small>{prestado ? `Aprenderás más despacio que con ${que} en casa.` : aficion === 'musica' ? 'Sin instrumento solo puedes tocar en clases de música, con uno prestado.' : `Sin ${que.replace(/^una? /, '')} no se puede practicar.`}{edad < 18 && !no ? ` Que te lo compren en casa es ${p ? probable(p).toLowerCase() : 'casi imposible: cuesta más de lo que hay'}.` : no && propio(no) ? ` ${mayuscula(no)}.` : ''}</small>
      <div className="opciones">
        {edad < 18 && !no && <button className="boton principal" onClick={() => alCambiar(pedirQueTeCompren(mundo, aficion, estilo))}>Pedirlo en casa</button>}
        {edad >= 14 && <button className={`boton${edad >= 18 ? ' principal' : ''}`} onClick={alTienda}>Ir a la tienda</button>}
      </div>
    </div>
  );
}
