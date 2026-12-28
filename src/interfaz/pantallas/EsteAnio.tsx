import { BriefcaseBusiness, Compass, HeartPulse, Wallet, Trophy, Scale } from 'lucide-react';
import { deportePorId } from '../../datos/deportes/deportes';
import { esProfesional } from '../../sistemas/atleta';
import { clubPorId } from '../../sistemas/deportes';
import { HUELLAS } from '../../datos/sucesos';
import { edadDe, protagonista } from '../../motor/consultas';
import type { Mundo } from '../../motor/tipos';
import { Tarjeta } from '../Tarjeta';
import { expediente } from '../../sistemas/enfermedades';
import { enfermedadPorId } from '../../datos/enfermedades';
import { energiaDe } from '../../sistemas/energia';
import { edadCuentas } from '../../sistemas/lugar';
import { ResumenAnual } from '../ResumenAnual';
import { mayuscula } from '../textos';
import { enMoneda } from '../../sistemas/textos';
import { tuOcupacion } from '../tuOcupacion';
import { gruposDe } from './Relaciones';

interface Props {
  mundo: Mundo;
  alAbrirPersona: (id: string) => void;
  alActividades: (parte: 'deporte' | 'justicia' | 'hospital' | null) => void;
  alIr: (apartado: 'profesional' | 'patrimonio') => void;
}

export function EsteAnio({ mundo, alAbrirPersona, alIr, alActividades }: Props) {
  const deporte = mundo.datos.atleta;
  const yo = protagonista(mundo);
  const { pendiente, huellas } = mundo.datos.sucesos;
  const { trabajo: { ofertas: { length: ofertas }, empleo }, estudios: { curso }, dinero: { efectivo } } = mundo.datos;
  const edad = edadDe(mundo, yo);
  const energia = energiaDe(mundo);
  const { activas } = expediente(mundo, yo.id);
  const sabidas = activas.filter((d) => d.detectada);
  const entradas = mundo.datos.diario.filter((e) => e.anio === mundo.anio);
  const { pareja, casa, amigos } = gruposDe(mundo);
  const tuyos = [...pareja, ...casa.slice(0, 5), ...amigos.slice(0, 2)].slice(0, 6);

  return (
    <div className="este-anio">
      <section className="sucesos" aria-live="polite">
        <h2>Este año, {mundo.anio}</h2>
        {entradas.length > 0
          ? <ul>{entradas.map((e, i) => <li key={i} className={e.importante ? 'importante' : undefined}>{e.decision && <span>{e.decision}</span>}{e.texto}</li>)}</ul>
          : <p className="tranquilo">{pendiente ? 'El año depende de lo que decidas.' : 'Un año tranquilo, sin nada que contar.'}</p>}
      </section>
      <ResumenAnual mundo={mundo} />
      {edad >= 3 && (
        <section>
          <h2>Tu día a día</h2>
          <div className="accesos">
            <button onClick={() => alIr('profesional')}><BriefcaseBusiness aria-hidden size={20} /><span><strong>{tuOcupacion(mundo) ?? 'Aún no vas a clase'}</strong><small>{mundo.datos.ejercito.actual?.guerra ? 'Tu unidad te espera: llévala a salvo' : ofertas > 0 && !empleo && !curso ? `Hay ${ofertas} ofertas de trabajo para ti` : 'Trabajo y estudios'}</small></span></button>
            {edad >= 5 && <button onClick={() => alActividades(null)}><Compass aria-hidden size={20} /><span><strong>{energia >= 60 ? 'Tienes energía de sobra' : energia >= 25 ? 'Te queda energía' : energia >= 8 ? 'Te queda poca energía' : 'Estás sin fuerzas'}</strong><small>Actividades</small></span></button>}
            {mundo.datos.justicia.condena || mundo.datos.prision.fuga ? <button onClick={() => alActividades('justicia')}><Scale aria-hidden size={20} /><span><strong>{mundo.datos.prision.fuga ? 'Te están buscando' : 'Cumples una condena'}</strong><small>{mundo.datos.prision.fuga ? 'Te fugaste de prisión' : 'Tu vida dentro y cuándo sales'}</small></span></button> : mundo.datos.demandas.tuyas.length > 0 && <button onClick={() => alActividades('justicia')}><Scale aria-hidden size={20} /><span><strong>Puedes poner una demanda</strong><small>{mundo.datos.demandas.tuyas[0]!.contra}</small></span></button>}
            {deporte.deporte && <button onClick={() => (esProfesional(mundo) ? alIr('profesional') : alActividades('deporte'))}><Trophy aria-hidden size={20} /><span><strong>{deporte.ofertas.length ? (deporte.ofertas.length === 1 ? 'Tienes una oferta' : `Tienes ${deporte.ofertas.length} ofertas`) : deportePorId(deporte.deporte).nombre}</strong><small>{deporte.equipo?.clubId ? clubPorId(mundo, deporte.equipo.clubId).nombre : 'Deporte'}</small></span></button>}
            {activas.length > 0 && <button onClick={() => alActividades('hospital')}><HeartPulse aria-hidden size={20} /><span><strong>{sabidas.length ? mayuscula(sabidas.map((d) => enfermedadPorId(d.id).nombre).join(', ')) : 'No te encuentras bien'}</strong><small>Salud</small></span></button>}
            {edad >= edadCuentas(mundo) && <button onClick={() => alIr('patrimonio')}><Wallet aria-hidden size={20} /><span><strong>{enMoneda(mundo, efectivo)}</strong><small>{efectivo < 0 ? 'Estás en números rojos' : 'Dinero'}</small></span></button>}
          </div>
        </section>
      )}
      {huellas.length > 0 && (
        <section className="contigo">
          <h2>Lo que llevas contigo</h2>
          <ul className="huellas">{huellas.map((h) => <li key={h}>{HUELLAS[h]?.nombre}</li>)}</ul>
        </section>
      )}
      {tuyos.length > 0 && (
        <section>
          <h2>Los tuyos</h2>
          <div className="tarjetas">{tuyos.map((id) => <Tarjeta key={id} mundo={mundo} id={id} alAbrir={alAbrirPersona} />)}</div>
        </section>
      )}
    </div>
  );
}
