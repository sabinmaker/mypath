import { ArrowLeft, Check, ChevronRight, Lock } from 'lucide-react';
import { useState } from 'react';
import { AFICIONES, aficionPorId, type FichaAficion } from '../../../datos/aficiones';
import { aparecido } from '../../../datos/epocas';
import { FRUTOS } from '../../../datos/frutos';
import { VOCACIONES, type Vocacion } from '../../../datos/escena';
import { DEPORTES } from '../../../datos/deportes/deportes';
import { CINTURONES, SUELTAS, VARIANTES } from '../../../datos/variantes';
import type { NombreLugar } from '../../../dibujos/lugares.mjs';
import { edadDe, persona, protagonista } from '../../../motor/consultas';
import type { Mundo } from '../../../motor/tipos';
import { aprovecharAficion, examinarseCinturon, practicar } from '../../../sistemas';
import { caracterDe, describirFacilidad } from '../../../sistemas/caracter';
import { costeEnergia, vecesHecho } from '../../../sistemas/energia';
import { cinturonDe, claveAficion, companeroDe, costeFruto, costePractica, esDeporteTuyo, estancado, frutoHecho, frutosDe, misAficiones, motivoNoAficion, motivoNoExamen, motivoNoFruto, nivelDe, probabilidadExamen, reqAficion, SUAVE, type AficionTuya, type Como } from '../../../sistemas/ocio';
import { enMoneda, segunGenero } from '../../../sistemas/textos';
import { seDedica } from '../../../sistemas/vocacion';
import { Estampa } from '../../Estampa';
import { DE_GRUPO_AFICION, dibujoAficion, dibujoCinturon, type NombreEstampa } from '../../estampas/tablas';
import { figura } from '../../escenas/Escenario';
import { Lugar } from '../../escenas/Lugar';
import { Medidor } from '../../Medidor';
import { mayuscula } from '../../textos';
import { probable } from '../Empleo';
import { enPalabras } from '../escena/DeporteYEspectaculo';
import { clavePermiso, faltaPermiso } from '../../../sistemas/permisos';
import { materialPara } from '../../../sistemas/material';
import { hayClases } from '../../../datos/material';
import { LoQueUsas, PermisoDeCasa } from './Permisos';
import { Gasto, propio } from './piezas';

type Props = { mundo: Mundo; alCambiar: (m: Mundo) => void; /** A «Deporte y espectáculo», en Trabajo. */ alEscena: () => void; alDeporte: () => void; /** A la tienda, por la parte de instrumentos o de material. */ alTienda: (g: 'Instrumentos' | 'Material') => void; alPatrimonio: () => void };
interface Abierta { id: string; estilo?: string }

const DONDE: Partial<Record<string, NombreLugar>> = {
  musica: 'escenario', coro: 'escenario', teatro: 'escenario', baile: 'escenario', dj: 'fiesta', dibujo: 'taller', manualidades: 'taller', ceramica: 'taller', costura: 'taller', cocina: 'cocina', lectura: 'salon', escritura: 'despacho', videojuegos: 'juegos', ajedrez: 'salon', gimnasio: 'gimnasio', yoga: 'gimnasio',
  jardineria: 'huerto', senderismo: 'campo', hipica: 'campo', escalada: 'campo', surf: 'playa', patinaje: 'parque', fotografia: 'ciudad', karts: 'estadio',
};
const POR_GRUPO: Record<FichaAficion['grupo'], NombreLugar> = { Cuerpo: 'estadio', Arte: 'taller', Mente: 'despacho', Casa: 'salon', 'Aire libre': 'campo' };
const lugarDe = (a: FichaAficion): NombreLugar => DONDE[a.id] ?? (CINTURONES[a.id] ? 'gimnasio' : POR_GRUPO[a.grupo]);
/** Lo que se puede llegar a vivir de cada afición. */
const LLEVA: Record<string, Vocacion[]> = { dibujo: ['artista'], musica: ['musico'], coro: ['musico'], teatro: ['actor', 'comico'], escritura: ['escritor'], baile: ['bailarin'] };

/** La barra de un arte marcial: marca lo que falta para el siguiente, con el color del cinturón. */
function BarraCinturon({ pieza, nombre, color, barra }: { pieza: string; nombre: string; color: string; barra: number }) {
  return (
    <div className="medidor barra-cinturon">
      <span>{pieza} {nombre}</span><b /><output>{Math.floor(barra)} %</output>
      <div role="meter" aria-label={`Lo que llevas hacia el siguiente, con ${pieza.toLowerCase()} ${nombre}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.floor(barra)}><i style={{ transform: `scaleX(${barra / 100})`, background: color }} /></div>
    </div>
  );
}

const GRUPOS = ['Cuerpo', 'Artes marciales', 'Arte', 'Música', 'Mente', 'Casa', 'Aire libre'] as const;
type Grupo = (typeof GRUPOS)[number];
const DE_GRUPO: Record<Grupo, NombreEstampa> = { ...DE_GRUPO_AFICION, 'Artes marciales': 'cinturon-negro', Música: 'guitarra' } as Record<Grupo, NombreEstampa>;
const grupoDe = (a: FichaAficion): Grupo => (CINTURONES[a.id] || a.id === 'artes' || a.id === 'boxeo' || a.id === 'lucha' ? 'Artes marciales' : a.id === 'coro' ? 'Música' : a.grupo);

export function Aficiones({ mundo, alCambiar, alEscena, alDeporte, alTienda, alPatrimonio }: Props) {
  const yo = protagonista(mundo), edad = edadDe(mundo, yo), viva = !yo.fallecimiento, [abierta, setAbierta] = useState<Abierta | null>(null), [grupo, setGrupo] = useState<Grupo>('Cuerpo'), [todas, setTodas] = useState(false);
  if (abierta) return <Ficha mundo={mundo} alCambiar={alCambiar} de={abierta} alVolver={() => setAbierta(null)} alEscena={alEscena} alDeporte={alDeporte} alTienda={alTienda} alPatrimonio={alPatrimonio} />;
  // Los idiomas tienen su propio apartado; el gimnasio va siempre el primero.
  const tuyas = misAficiones(mundo).filter((a) => a.id !== 'idiomas'), gim = tuyas.find((a) => a.id === 'gimnasio'), resto = tuyas.filter((a) => a !== gim), ya = new Set(tuyas.map((a) => a.clave));
  const nuevas = AFICIONES.filter((a) => a.id !== 'idiomas' && a.id !== 'gimnasio' && !SUELTAS.has(a.id) && aparecido('aficion', a.id, mundo.anio) && !ya.has(a.id) && edad >= a.edad[0] && edad <= a.edad[1] && grupoDe(a) === grupo).map((a): Abierta & { nombre: string } => ({ id: a.id, nombre: a.nombre }));
  const instrumentos = grupo === 'Música' && edad >= aficionPorId('musica').edad[0] ? VARIANTES.musica!.filter((v) => !ya.has(claveAficion('musica', v.id))).map((v) => ({ id: 'musica', estilo: v.id, nombre: v.nombre })) : [], hay = [...instrumentos, ...nuevas];
  return (
    <>
      <section>
        <h2>Tus aficiones</h2>
        <ul className="listado tus-aficiones">
          {edad >= 5 && (gim || viva) && (gim ? <Entrada a={gim} alAbrir={() => setAbierta({ id: 'gimnasio' })} />
            : <li><button disabled={edad < aficionPorId('gimnasio').edad[0]} onClick={() => setAbierta({ id: 'gimnasio' })}><Estampa de={dibujoAficion('gimnasio')} /><span><strong>{aficionPorId('gimnasio').nombre}</strong><small>{edad < aficionPorId('gimnasio').edad[0] ? `Desde los ${aficionPorId('gimnasio').edad[0]} años` : 'Ponerte en forma, vivas donde vivas'}</small></span>{edad >= aficionPorId('gimnasio').edad[0] && <ChevronRight aria-hidden size={20} />}</button></li>)}
          {resto.map((a) => <Entrada key={a.clave} a={a} alAbrir={() => setAbierta({ id: a.id, ...(a.estilo && { estilo: a.estilo }) })} />)}
        </ul>
        {!tuyas.length && edad < 5 && <p className="tranquilo">A los 5 años empezarás a elegir tus aficiones.</p>}
      </section>
      {viva && edad >= 5 && (
        <section>
          <h2>Probar algo nuevo</h2>
          <div className="fichas" role="group" aria-label="Tipo de afición">
            {GRUPOS.map((g) => <button key={g} aria-pressed={grupo === g} onClick={() => { setGrupo(g); setTodas(false); }}><Estampa de={DE_GRUPO[g]} mini />{g}</button>)}
          </div>
          {hay.length ? (
            <ul className="rejilla-aficiones">
              {hay.slice(0, todas ? undefined : 9).map((a) => <li key={claveAficion(a.id, a.estilo)}><button onClick={() => setAbierta({ id: a.id, ...(a.estilo && { estilo: a.estilo }) })}><Estampa de={dibujoAficion(a.id, a.estilo)} />{a.nombre}</button></li>)}
            </ul>
          ) : <p className="tranquilo">No queda nada por probar aquí a tu edad.</p>}
          {!todas && hay.length > 9 && <button className="boton suave" onClick={() => setTodas(true)}>Ver todas ({hay.length})</button>}
        </section>
      )}
    </>
  );
}

function Entrada({ a, alAbrir }: { a: AficionTuya; alAbrir: () => void }) {
  return (
    <li>
      <button onClick={alAbrir}>
        <Estampa de={a.cinturon ? dibujoCinturon(CINTURONES[a.id]!.pieza, a.cinturon.nombre) : dibujoAficion(a.id, a.estilo)} />
        <span><strong>{a.nombre}</strong><DentroDeEntrada a={a} /></span>
        <ChevronRight aria-hidden size={20} />
      </button>
    </li>
  );
}
function DentroDeEntrada({ a }: { a: AficionTuya }) {
  const c = a.cinturon && a.progreso !== undefined;
  return c ? <BarraCinturon pieza={CINTURONES[a.id]!.pieza} nombre={a.cinturon!.nombre} color={a.cinturon!.color} barra={a.progreso!} /> : <Medidor nombre={enPalabras(a.nivel)} valor={a.nivel} texto="" />;
}

const MANERAS: Como[] = ['cuenta', 'clases', 'amigo', 'concurso'];
function Ficha({ mundo, alCambiar, de, alVolver, alEscena, alDeporte, alTienda, alPatrimonio }: Props & { de: Abierta; alVolver: () => void }) {
  const { id } = de, a = aficionPorId(id), yo = protagonista(mundo), edad = edadDe(mundo, yo), viva = !yo.fallecimiento, sueltas = SUELTAS.has(id), variantes = sueltas ? [] : VARIANTES[id] ?? [];
  const [como, setComo] = useState<Como>('cuenta'), [especial, setEspecial] = useState<string | null>(null), estilo = sueltas ? de.estilo : especial ?? undefined;
  const { ocio } = mundo.datos, clave = claveAficion(id, estilo), nombre = sueltas ? VARIANTES[id]!.find((v) => v.id === estilo)!.nombre : a.nombre, nivel = Math.round(nivelDe(mundo, id, sueltas ? estilo : undefined)), anios = ocio.anios[clave] ?? 0;
  const cinta = CINTURONES[id], c = cinturonDe(mundo, id), empezado = !!ocio.cinturones[id], con = companeroDe(mundo), amistad = con ? persona(mundo, con) : null;
  const p = { ...(estilo && { estilo }), como }, motivo = motivoNoAficion(mundo, id, p), dinero = (n: number) => (n ? `${enMoneda(mundo, n)} al año. ` : ''), cuesta = (x: Como) => costePractica(mundo, id, x), veces = vecesHecho(mundo, `aficion:${clave}`);
  const texto: Record<Como, [string, string, NombreEstampa]> = {
    cuenta: ['Por tu cuenta', `${dinero(cuesta('cuenta')) || 'Gratis. '}Mejoras despacio`, dibujoAficion(id, estilo)],
    clases: ['Con clases', `${dinero(cuesta('clases')) || 'Las paga tu familia. '}Mejoras el doble de rápido`, 'pizarra'],
    amigo: [amistad ? `Con ${amistad.nombre}` : 'Con alguien', amistad ? 'Os une más y os anima a los dos. Mejoras algo menos' : 'No tienes con quién practicar', 'manos'],
    concurso: [cinta ? 'Preparar un torneo' : 'Preparar un concurso', 'Cansa más y da nervios. Puedes ganar un premio', 'trofeo'],
  };
  const juega = esDeporteTuyo(mundo, id), talento = juega === 'entrenando' ? 'Es el mismo nivel con el que compites. Entrenando se mejora más deprisa' : juega === 'jugando' ? 'Jugando por gusto se mejora despacio. Para llegar lejos hay que competir' : estancado(mundo, id) ? 'Llevas tiempo sin mejorar. Puede que hayas llegado a tu tope' : anios ? describirFacilidad(caracterDe(mundo, yo.id), a.don) : 'Practícalo y sabrás cómo se te da';
  const permiso = clavePermiso(id, como, estilo), dicho = !!faltaPermiso(mundo, permiso) || !!materialPara(mundo, id, { estilo, como }).falta;
  return (
    <div className="una-aficion">
      <button className="boton suave volver" onClick={alVolver}><ArrowLeft aria-hidden size={19} />Aficiones</button>
      <section className="portada-oficio"><Lugar lugar={lugarDe(a)} gente={[figura(mundo, yo.id), ...(como === 'amigo' && con ? [figura(mundo, con)] : [])]} /><div className="rotulo"><h2>{nombre}</h2><p>{cinta && empezado && c ? c.nombre : anios ? `${anios === 1 ? 'Llevas 1 año' : `Llevas ${anios} años`}. ${enPalabras(nivel)}` : 'Todavía no has empezado'}</p></div></section>
      <section className="habilidades sola">
        {cinta && c ? <BarraCinturon pieza={cinta.pieza} nombre={c.ahora.nombre} color={c.ahora.color} barra={c.barra} /> : <Medidor nombre="Tu nivel" valor={nivel} texto={enPalabras(nivel)} />}
        <p>{cinta && c ? `Cuando se llene la barra podrás examinarte: ${c.siguiente}.` : talento}{id === 'gimnasio' && edad >= SUAVE ? ' A tu edad se entrena suave: cansa menos y sienta igual de bien.' : ''}</p>
      </section>
      {cinta && c && <Cinturones mundo={mundo} id={id} alCambiar={alCambiar} viva={viva} />}
      {viva && (
        <section>
          <h2>Cómo quieres practicar este año</h2>
          {variantes.length > 0 && (
            <div className="fichas" role="group" aria-label="Estilo">
              <button aria-pressed={!especial} onClick={() => setEspecial(null)}>De todo un poco</button>
              {variantes.map((v) => <button key={v.id} aria-pressed={especial === v.id} onClick={() => setEspecial(v.id)}>{v.nombre}</button>)}
            </div>
          )}
          <div className="elecciones dobles" role="group" aria-label="Cómo practicar">
            {MANERAS.filter((x) => x !== 'clases' || hayClases(id)).map((x) => { const [t, d, e] = texto[x]; return <button key={x} className="con-dibujo" aria-pressed={como === x} disabled={x === 'amigo' && !amistad} onClick={() => setComo(x)}><Estampa de={e} /><span><strong>{t}</strong><small>{d}</small></span></button>; })}
          </div>
          <PermisoDeCasa mundo={mundo} alCambiar={alCambiar} clave={permiso} />
          <LoQueUsas mundo={mundo} alCambiar={alCambiar} aficion={id} estilo={estilo} como={como} alTienda={() => alTienda(id === 'musica' ? 'Instrumentos' : 'Material')} alPatrimonio={alPatrimonio} />
          <div className="opciones pie"><button className="boton principal" disabled={!!motivo} onClick={() => alCambiar(practicar(mundo, id, { ...p, ...(como === 'amigo' && con && { con }) }))} aria-label={`Practicar ${nombre.toLowerCase()}`}>{veces ? 'Practicar más' : 'Practicar'}<Gasto mundo={mundo} energia={costeEnergia(mundo, reqAficion(mundo, id, p))} /></button></div>
          {motivo && !dicho && <p className="tranquilo">{motivo}</p>}
        </section>
      )}
      {variantes.some((v) => nivelDe(mundo, id, v.id) >= 1) && (
        <section>
          <h2>Tus estilos</h2>
          <div className="habilidades">{variantes.filter((v) => nivelDe(mundo, id, v.id) >= 1).map((v) => { const n = Math.round(nivelDe(mundo, id, v.id)); return <Medidor key={v.id} nombre={v.nombre} valor={n} texto={enPalabras(n)} />; })}</div>
        </section>
      )}
      <Puente mundo={mundo} id={id} nivel={nivel} alEscena={alEscena} alDeporte={alDeporte} />
      <Camino mundo={mundo} id={id} viva={viva} alCambiar={alCambiar} />
    </div>
  );
}

/** Todos los cinturones, con el año de cada uno, y el examen cuando toca. */
function Cinturones({ mundo, id, alCambiar, viva }: { mundo: Mundo; id: string; alCambiar: (m: Mundo) => void; viva: boolean }) {
  const f = CINTURONES[id]!, c = cinturonDe(mundo, id)!, empezado = !!mundo.datos.ocio.cinturones[id], no = motivoNoExamen(mundo, id), llena = c.barra >= 100;
  return (
    <section>
      <h2>{f.pieza === 'Cinturón' ? 'Tus cinturones' : 'Tus brazaletes'}</h2>
      <ol className="cinturones">
        {f.grados.map((g, i) => { const tiene = empezado && i <= c.grado; return <li key={g.nombre} className={tiene ? undefined : 'luego'} aria-current={empezado && i === c.grado ? 'step' : undefined}><Estampa de={dibujoCinturon(f.pieza, g.nombre)} /><strong>{mayuscula(g.nombre)}</strong><small>{tiene ? c.anios[i] : 'Por conseguir'}</small></li>; })}
      </ol>
      {c.dan > 0 && <p className="nota">Danes: {c.anios.slice(f.grados.length).map((anio, i) => `${i + 1}.º en ${anio}`).join(', ')}.</p>}
      {viva && empezado && (llena || c.suspenso === mundo.anio) && (
        <div className="puente">
          <strong>{c.suspenso === mundo.anio ? 'Esta vez no ha podido ser' : `Examen de ${c.siguiente}`}</strong>
          <small>{no ? (propio(no) ?? 'Te falta energía para presentarte') : `Aprobar es ${probable(probabilidadExamen(mundo, id)).toLowerCase()}. Si suspendes, podrás repetirlo el año que viene.`}</small>
          <button className="boton principal" disabled={!!no} onClick={() => alCambiar(examinarseCinturon(mundo, id))}>Presentarte al examen<Gasto mundo={mundo} energia={8} /></button>
        </div>
      )}
    </section>
  );
}

/** Cuando ya hay nivel para vivir de ello, por dónde se va. */
function Puente({ mundo, id, nivel, alEscena, alDeporte }: { mundo: Mundo; id: string; nivel: number; alEscena: () => void; alDeporte: () => void }) {
  const yo = protagonista(mundo), edad = edadDe(mundo, yo), voc = (LLEVA[id] ?? []).find((v) => nivel >= VOCACIONES[v].pide && edad >= VOCACIONES[v].edad), dep = DEPORTES.find((d) => d.aficiones.includes(id) && d.id !== 'mma') ?? (CINTURONES[id] ? DEPORTES.find((d) => d.id === 'mma') : undefined);
  if (yo.fallecimiento) return null;
  if (voc) return <div className="puente"><strong>{seDedica(mundo, voc) ? 'Ya te dedicas a esto' : 'Con este nivel podrías dedicarte a esto'}</strong><small>{seDedica(mundo, voc) ? 'El nivel es el mismo aquí y en Trabajo: lo que practiques cuenta en los dos sitios.' : 'Si quieres, inténtalo. Practicar por gusto no te compromete a nada.'}</small><button className="boton principal" onClick={alEscena}>Ir a Trabajo</button></div>;
  return dep && nivel >= 25 && edad >= dep.compite ? <div className="puente"><strong>{mundo.datos.atleta.deporte === dep.id ? 'Ya compites en este deporte' : 'Con este nivel te cogería un club aficionado'}</strong><small>Jugar por gusto no te compromete a nada.</small><button className="boton principal" onClick={alDeporte}>Ir a Deportes</button></div> : null;
}

/** Lo que se va consiguiendo con una afición: lo hecho, lo que ya se puede y lo que falta. */
function Camino({ mundo, id, viva, alCambiar }: { mundo: Mundo; id: string; viva: boolean; alCambiar: (m: Mundo) => void }) {
  const a = aficionPorId(id), yo = protagonista(mundo), todos = FRUTOS[id] ?? [], { ya } = frutosDe(mundo, id), logros = mundo.datos.ocio.logros.filter((l) => l.aficion === id), edad = edadDe(mundo, yo);
  if (!todos.length && !logros.length) return null;
  return (
    <section>
      <h2>Lo que vas consiguiendo</h2>
      <ol className="logros-camino">
        {logros.map((l) => <li key={l.nivel} className="hecho"><i><Check aria-hidden size={16} /></i><div><strong>{segunGenero(a.logros[[25, 50, 75].indexOf(l.nivel)]!, yo.sexo).replace('{ciudad}', 'tu ciudad')}</strong><small>{l.anio}</small></div></li>)}
        {todos.map((x) => {
          const puede = ya.includes(x), hecho = frutoHecho(mundo, id, x.id), no = puede ? motivoNoFruto(mundo, id, x.id) : null, r = costeFruto(mundo, id, x), anio = mundo.datos.ocio.frutos?.find((f) => f.aficion === id && f.id === x.id)?.anio;
          return (
            <li key={x.id} className={hecho ? 'hecho' : puede ? 'ya' : 'luego'}>
              <i>{hecho ? <Check aria-hidden size={16} /> : !puede && <Lock aria-hidden size={14} />}</i>
              <div><strong>{x.nombre}</strong><small>{!puede ? (x.edad && edad < x.edad ? `Desde los ${x.edad} años` : x.cinturon ? `Con el ${CINTURONES[id]!.pieza.toLowerCase()} ${x.cinturon === 'marron' ? 'marrón' : x.cinturon}` : `Con nivel ${x.nivel}`) : no && vecesHecho(mundo, r.clave) ? 'Hecho este año' : propio(no) ?? (r.coste ? `Cuesta ${enMoneda(mundo, r.coste)}` : hecho ? `Lo hiciste en ${anio}` : x.paga ? 'Ya tienes nivel, y se cobra' : 'Ya tienes nivel. Todavía no lo has hecho')}</small></div>
              {puede && viva && <button className={hecho ? 'boton' : 'boton principal'} disabled={!!no} onClick={() => alCambiar(aprovecharAficion(mundo, id, x.id))} aria-label={x.nombre}>{hecho ? 'Repetir' : 'Hacerlo'}<Gasto mundo={mundo} energia={r.energia!} /></button>}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
