import { ahijadosDe, padrinosDe } from '../../sistemas/celebraciones';
import { describirRivalidad, rivalDe } from '../../sistemas/rivales';
import { orientacionDe, trasContarlo } from '../../sistemas/armario';
import { dondeVive } from '../../sistemas/hijos';
import { objetoPorId } from '../../datos/objetos';
import { DondeNacio, SusEstudios } from './Origen';
import { pedirMatrimonio } from '../../sistemas';
import { tusAnillos } from '../../sistemas/bienes';
import { ArrowLeft, HeartCrack, PartyPopper, Search, UserPlus, UserX } from 'lucide-react';
import { Fragment, useState } from 'react';
import { edadDe, nombreCompleto, persona, protagonista } from '../../motor/consultas';
import type { Mundo, Persona } from '../../motor/tipos';
import { caracterDe } from '../../sistemas/caracter';
import { nombreLugar } from '../../sistemas/emigracion';
import { lejosDeTi } from '../../sistemas/residencia';
import { enfermedadDe } from '../../sistemas/enfermedades';
import { descripcionReal, fueReal, tituloReal } from '../../sistemas/corona';
import { ocupacionDe } from '../../sistemas/ocupaciones';
import { familiaDe, type Familiar } from '../../sistemas/allegados';
import { afinidad, esEx, gemeloDe, hermanosDe, palabraGemelo, parentesco, procedencia, parejaActual } from '../../sistemas/parentesco';
import { bloqueado as loTienesBloqueado } from '../../sistemas/romance';
import { enMoneda } from '../../sistemas/textos';
import {
  accionesCon, agotadas, amigosDesde, casiMejor, MEJORES, mejoresAmigos, esFamilia, esMiPareja, cuadrilla, motivoNoBuscar, motivoNoQuedar, sinAmistad, vinculoCon, AMIGO, PEDIR_AMISTAD, conPapel, PASOS_FINALES, type AccionPosible, type Cuadrilla,
  esAutoridad,
} from '../../sistemas/vinculos';
import { deQueOsConoceis, hitosDe } from '../../sistemas/pasado';
import { paraDinero, puedeDejarte } from '../../sistemas/propuestas';
import { popularidadDe, tieneFama } from '../../sistemas/popularidad';
import { FICHAS_RED, TEMAS } from '../../datos/redes';
import { lazosDe } from '../../sistemas/sociedad';
import { complexionDe, enMetros, estatura } from '../../sistemas/aspecto';
import { BotonIcono } from '../BotonIcono';
import { Dialogo } from '../Dialogo';
import { Opciones } from '../Opciones';
import { Plegable } from '../Plegable';
import { recomendadas } from '../recomendadas';
import { Tarjeta } from '../Tarjeta';
import { enAnios, frasesFamilia, mayuscula, nombreRasgo } from '../textos';
import { TusMascotas } from './actividades/Mascotas';
import { ComoEs, ConQuienVive, EnPareja, HijosQueVienen, LoVuestro, SusCualidades } from './Familia';
import { Hitos, Pasado } from './Pasado';
import { Citas } from './Citas';
import { BotonSeguir } from './CambiarVida';
import { Articulo } from './actividades/Compras';
import { HacerRegalo } from './HacerRegalo';
import { PedirDinero } from './PedirDinero';
import { aQuienRegalar } from '../../sistemas/bienes';
import { Recuerdo } from './Recuerdo';
import { Vecinos } from './Vecinos';

const CASA = ['madre', 'padre', 'hijo', 'hija', 'hermano', 'hermana', 'medio hermano', 'media hermana'];
/** Lo que no se hace sin pensarlo: el título y lo que pasará. */
const DELICADAS: Record<string, [titulo: string, detalle: string]> = {
  romper: ['¿Romper con {n}?', 'La relación acabará y vuestra cercanía caerá mucho. Si estáis casados, repartiréis lo que tenéis.'],
  finamistad: ['¿Acabar tu amistad con {n}?', 'Se lo dirás claramente. Puede entenderlo, dolerle o enfadarse contigo. Más adelante podréis volver a serlo.'],
  alejarse: ['¿Cortar el contacto con {n}?', 'Dejaréis de veros. Podrás intentar recuperar el contacto más adelante.'],
  separarse: ['¿Daros un tiempo?', 'Seguiréis siendo pareja, pero cada uno en su casa. Puede arreglar las cosas o terminarlas.'],
  aventura: ['¿Tener una aventura con {n}?', 'Tu pareja puede descubrirlo, y no todas las parejas lo superan.'],
  confesar: ['¿Contárselo a {n}?', 'Le dolerá. Quizá lo perdone y quizá no, pero no lo sabrá por otra persona.'],
  trio: ['¿Proponerle un trío a {n}?', 'Si acepta, puede uniros más, quedar en una anécdota o traer problemas. Si no le gusta la idea, habrá discusión y podéis dejarlo.'],
  abrir: ['¿Proponerle a {n} abrir la relación?', 'Si acepta, pondréis una regla y saltársela contará como infidelidad. Si no quiere, habrá discusión y podéis dejarlo.'],
  pelearse: ['¿Pegarte con {n}?', 'Elegirás cómo. Os haréis daño y vuestra relación caerá mucho.'],
  bloquear: ['¿Bloquear a {n}?', 'No podrá escribirte ni aparecerá en tu vida. Lo puedes deshacer cuando quieras.'],
};
const CLASES: [AccionPosible['clase'], string][] = [['charla', 'Conversar'], ['juntos', 'Hacer algo juntos'], ['salir', 'Salir por ahí'], ['detalle', 'Tener un detalle'], ['cumplido', 'Hacerle un cumplido'], ['hijos', 'Como su familia'], ['roce', 'Malas maneras'], ['paso', 'Vuestra relación']];

/** Tus padres, la madre primero: cada uno trae su lado de la familia. */
const ladosDe = (mundo: Mundo) => [...protagonista(mundo).progenitores].sort((a, b) => Number(persona(mundo, a).sexo === 'hombre') - Number(persona(mundo, b).sexo === 'hombre'));
const tituloLado = (mundo: Mundo, i: 0 | 1) => { const x = persona(mundo, ladosDe(mundo)[i]!); return `Por parte de tu ${x.sexo === 'hombre' ? 'padre' : 'madre'}, ${x.nombre}`; };

/** Reparte a la gente que conoces, de más a menos cercana. */
export function gruposDe(mundo: Mundo) {
  const { con } = mundo.datos.vinculos;
  const g = { pareja: [], exes: [], casa: [], nietos: [], sobrinos: [], materna: [], paterna: [], extensa: [], mejores: [], amigos: [], clase: [], dentro: [], banda: [], vecinos: [], entorno: [], sitios: [], conocidos: [], distantes: [], fallecidos: [] } as Record<
    'pareja' | 'exes' | 'casa' | 'nietos' | 'sobrinos' | 'materna' | 'paterna' | 'extensa' | 'mejores' | 'amigos' | 'clase' | 'dentro' | 'banda' | 'vecinos' | 'entorno' | 'sitios' | 'conocidos' | 'distantes' | 'fallecidos', string[]>;
  const nombre = (id: string) => parentesco(mundo, mundo.protagonistaId, id) ?? '', [ladoA, ladoB] = ladosDe(mundo);
  const porParte = (id: string) => { const lado = procedencia(mundo, mundo.protagonistaId, id)?.lado; return !lado ? g.extensa : lado === ladoA ? g.materna : lado === ladoB ? g.paterna : g.extensa; };
  for (const id of Object.keys(con).sort((a, b) => con[b]!.cercania - con[a]!.cercania)) {
    const v = con[id]!;
    const destino = persona(mundo, id).fallecimiento ? g.fallecidos
      : esMiPareja(mundo, id) ? g.pareja
      : CASA.includes(nombre(id)) ? g.casa
      : /^bisniet|^niet/.test(nombre(id)) ? g.nietos
      : /^sobrin/.test(nombre(id)) ? g.sobrinos
      : esEx(mundo, id) ? g.exes
      : esFamilia(mundo, id) || afinidad(mundo, mundo.protagonistaId, id) ? porParte(id)
      : v.papel && (v.cercania < AMIGO || esAutoridad(v)) ? (['clase', 'profesor', 'director', 'personal'].includes(v.papel) ? g.clase : v.papel === 'sitio' ? g.sitios : v.papel === 'celda' ? g.dentro : v.papel === 'banda' ? g.banda : v.papel === 'vecino' ? g.vecinos : g.entorno)
      : v.distante || v.enemistad ? g.distantes
      : v.mejor !== undefined && v.cercania >= MEJORES.pierde ? g.mejores : v.cercania >= AMIGO ? g.amigos : g.conocidos;
    destino.push(id);
  }
  // Primero los abuelos, luego los tíos, cada uno junto a su pareja, y después los primos.
  const puesto = (id: string) => { const que = nombre(id) || (afinidad(mundo, mundo.protagonistaId, id) ?? ''); return /abuel/.test(que) ? 0 : /^tí/.test(que) ? 1 : 2; };
  g.materna.sort((a, b) => puesto(a) - puesto(b)); g.paterna.sort((a, b) => puesto(a) - puesto(b));
  g.casa.sort((a, b) => CASA.indexOf(nombre(a)) - CASA.indexOf(nombre(b)));
  return g;
}

/** La gente menos cercana ocupa menos. */
const FILAS = new Set(['exes', 'materna', 'paterna', 'extensa', 'clase', 'dentro', 'banda', 'entorno', 'sitios', 'conocidos', 'distantes', 'fallecidos']);
const TITULOS = {
  pareja: 'Pareja', casa: 'Familia', nietos: 'Nietos', sobrinos: 'Sobrinos', materna: '', paterna: '', extensa: 'Familia política y otros parientes', mejores: 'Mejores amigos', amigos: 'Amistades',
  clase: 'Tu clase', dentro: 'En prisión contigo', banda: 'De la banda', entorno: 'Del trabajo', sitios: 'De tus sitios de siempre', conocidos: 'Conocidos', exes: 'Exes', distantes: 'Relaciones rotas o lejanas', fallecidos: 'Siempre contigo',
};

function situacion(mundo: Mundo, id: string): string[] {
  const p = persona(mundo, id);
  // De la realeza se dice aquí de dónde es; en las listas basta con el título.
  const real = descripcionReal(mundo, id), oficio = ocupacionDe(mundo, id), titulo = tituloReal(mundo, id) ?? fueReal(mundo, id);
  if (p.fallecimiento) return [real ?? oficio, ...frasesFamilia(mundo, p)].filter((x) => x !== null);
  const e = mundo.datos.ocupaciones.de[id]?.empleo, trabajo = real && oficio === titulo ? null : oficio;
  const parto = gemeloDe(mundo, id);
  const frases: string[] = [parto && parto.id !== mundo.protagonistaId ? `${mayuscula(palabraGemelo(p))} de ${parto.nombre}` : null, enfermedadDe(mundo, id), trabajo && e?.estado === 'trabaja' && e.empresa && !e.propio ? `${trabajo} en ${e.empresa}` : trabajo].filter((x) => x !== null);
  const canal = mundo.datos.redes.creadores[id], fama = popularidadDe(mundo, id);
  if (canal) frases.push(`Publica en ${FICHAS_RED[canal.red].nombre} sobre ${TEMAS[canal.tema].nombre.toLowerCase()}: ${canal.seguidores.toLocaleString('es-ES', { useGrouping: 'always' } as Intl.NumberFormatOptions)} ${FICHAS_RED[canal.red].publico}${canal.verificada ? ', con cuenta verificada' : ''}`);
  if (fama >= 18 && !tieneFama(mundo, id)) frases.push('Hay gente a la que le suena su cara');
  const casa = dondeVive(mundo, id), ahijados = ahijadosDe(mundo, id), suyos = padrinosDe(mundo, id).filter((x) => mundo.personas[x] && !mundo.personas[x]!.fallecimiento), nombres = (l: string[]) => l.map((x) => (x === mundo.protagonistaId ? 'ti' : persona(mundo, x).nombre)).join(' y ');
  if (casa) frases.push(casa);
  const rival = rivalDe(mundo, id);
  if (rival) frases.unshift(`Tu rival desde ${rival.desde}. ${describirRivalidad(rival.odio)}${rival.trabajo ? ', y encima trabajáis juntos' : ''}`);
  if (ahijados.length) frases.push(`${p.sexo === 'mujer' ? 'Madrina' : 'Padrino'} de ${nombres(ahijados)}`.replace('de ti', 'tuyo').replace('Madrina tuyo', 'Tu madrina').replace('Padrino tuyo', 'Tu padrino'));
  if (suyos.length) frases.push(`Le apadrina${suyos.length > 1 ? 'n' : ''} ${nombres(suyos)}`);
  frases.push(...frasesFamilia(mundo, p));
  if (lejosDeTi(mundo, id)) {
    const fuera = mundo.datos.emigracion.fuera[id];
    frases.unshift(`Vive en ${nombreLugar(p.ciudadId)}${fuera ? `, desde ${fuera.desde}` : ''}`);
  }
  if (real) frases.unshift(real);
  const fisico = mundo.datos.aspecto[id]!, cuerpo = complexionDe(fisico).toLowerCase();
  frases.push(`Mide ${enMetros(estatura(fisico, p.sexo, edadDe(mundo, p)))}${edadDe(mundo, p) >= 3 ? `, de complexión ${cuerpo}` : ''}`);
  return frases;
}

/** Cuánto lleváis de pareja o de amistad: «Sois amigos desde 2031, hace 4 años». */
function cuantoLlevais(mundo: Mundo, id: string): string | null {
  const yo = protagonista(mundo), p = persona(mundo, id);
  if (yo.fallecimiento || p.fallecimiento) return null;
  const hace = (anio: number) => { const n = mundo.anio - anio; return n < 1 ? 'desde este año' : `desde ${anio}, hace ${n} ${n === 1 ? 'año' : 'años'}`; };
  if (esMiPareja(mundo, id)) return `Estáis juntos ${hace(parejaActual(mundo, yo.id)!.desde)}`.replace('juntos', yo.sexo === 'mujer' && p.sexo === 'mujer' ? 'juntas' : 'juntos');
  const desde = amigosDesde(mundo, id), v = vinculoCon(mundo, id)!;
  if (desde === null) return null;
  const amigos = yo.sexo === 'mujer' && p.sexo === 'mujer' ? 'amigas' : 'amigos';
  return `Sois ${amigos} ${hace(desde)}${v.mejor !== undefined && v.cercania >= MEJORES.pierde ? `, y mejores ${amigos} desde ${v.mejor}` : ''}`;
}

const LAZO = { amistad: 'Buena amistad', rivalidad: 'No se soportan', distancia: 'No se hablan' };
/** Alguien de su entorno. Si también lo conoces tú, se puede abrir su ficha. */
function Suya({ mundo, id, nombre, texto, alElegir }: { mundo: Mundo; id?: string; nombre: string; texto: string; alElegir: (id: string) => void }) {
  return <><span><strong>{nombre}</strong><small>{texto}</small></span>{id && vinculoCon(mundo, id) && <button className="boton pequeno" aria-label={`Ver a ${nombre}`} onClick={() => alElegir(id)}>Ver</button>}</>;
}

/** Pedir matrimonio: con un anillo de los que tienes o sin él. */
function Pedida({ mundo, id, alCambiar, alCerrar }: { mundo: Mundo; id: string; alCambiar: (mundo: Mundo) => void; alCerrar: () => void }) {
  const anillos = tusAnillos(mundo), [anillo, setAnillo] = useState(anillos[0] ? String(anillos[0].id) : ''), { nombre } = persona(mundo, id);
  return (
    <Dialogo titulo={`Pedir matrimonio a ${nombre}`} alCerrar={alCerrar}>
      {anillos.length > 0 ? (
        <div className="anillos" role="group" aria-label="¿Con qué anillo?">
          <p>¿Con qué anillo?</p>
          {anillos.map((o) => { const f = objetoPorId(o.ficha); return <button type="button" key={o.id} aria-pressed={anillo === String(o.id)} onClick={() => setAnillo(String(o.id))}><Articulo ficha={f} /><span><strong>{f.nombre}</strong><small>{o.de ? `Era de ${o.de}` : f.detalle}</small></span></button>; })}
          <button type="button" aria-pressed={!anillo} onClick={() => setAnillo('')}><span><strong>Sin anillo</strong><small>Solo con palabras</small></span></button>
        </div>
      ) : <p>No tienes ningún anillo. Puedes pedírselo igualmente, o comprar uno antes en Actividades, en Compras. Ayuda a que diga que sí.</p>}
      <div className="acciones">
        <button className="boton principal" onClick={() => { alCerrar(); alCambiar(pedirMatrimonio(mundo, id, anillo ? Number(anillo) : null)); }}>{anillo ? 'Pedir matrimonio' : 'Pedírselo sin anillo'}</button>
        <button className="boton suave" onClick={alCerrar}>Cancelar</button>
      </div>
    </Dialogo>
  );
}

function Ficha({ mundo, id, alCambiar, alActuar, alVolver, alElegir, alSeguir }: { mundo: Mundo; id: string; alSeguir: (id: string) => void; alCambiar: (mundo: Mundo) => void; alActuar: (accion: string) => void; alVolver: () => void; alElegir: (id: string) => void }) {
  const [confirmar, setConfirmar] = useState<{ id: string; nombre: string } | null>(null);
  const [pedida, setPedida] = useState(false), [todas, setTodas] = useState(false), [extra, setExtra] = useState<'cumplido' | 'dinero' | 'dar' | 'regalo' | 'amor' | null>(null);
  const p = persona(mundo, id);
  const v = vinculoCon(mundo, id)!;
  const posibles = accionesCon(mundo, id), finales = posibles.filter((a) => PASOS_FINALES.has(a.id)), todasAcciones = posibles.filter((a) => !PASOS_FINALES.has(a.id)), sinProteger = todasAcciones.find((a) => a.id === 'intimidadSin'), acciones = todasAcciones.filter((a) => a.id !== 'intimidadSin'), mejores = recomendadas(mundo, id, acciones);
  const boton = (a: AccionPosible) => (
    <BotonIcono key={a.id} id={a.id} nombre={a.id === 'intimidad' ? (esMiPareja(mundo, id) || mundo.datos.romance.tuya?.con === id ? 'Hacer el amor' : 'Tener un rollo') : a.nombre} clase={a.clase} disabled={a.falta} delicado={!!DELICADAS[a.id]} {...(a.coste > 0 && { precio: enMoneda(mundo, a.coste) })}
      onClick={() => (DELICADAS[a.id] ? setConfirmar(a) : a.id === 'casarse' ? setPedida(true) : a.id === 'intimidad' && sinProteger ? setExtra('amor') : alActuar(a.id))} />
  );
  const historia = mundo.datos.diario.filter((e) => e.personas?.includes(id));
  const anteriores = historia.slice(-8).reverse(), cumplidos = acciones.filter((a) => a.clase === 'cumplido'), dinero = !protagonista(mundo).fallecimiento && !mundo.datos.sucesos.pendiente && puedeDejarte(mundo, id);
  const pedir = dinero && <BotonIcono id="dinero" nombre="Pedirle dinero" clase="roce" onClick={() => setExtra('dinero')} />;
  const libre = !protagonista(mundo).fallecimiento && !mundo.datos.sucesos.pendiente, puedeDar = libre && edadDe(mundo, protagonista(mundo)) >= 18 && paraDinero(mundo).includes(id), puedeRegalar = libre && edadDe(mundo, protagonista(mundo)) >= 14 && aQuienRegalar(mundo).includes(id);
  const dar = puedeDar && <BotonIcono id="dardinero" nombre="Darle dinero" clase="detalle" onClick={() => setExtra('dar')} />, regalar = puedeRegalar && <BotonIcono id="regalar" nombre="Hacerle un regalo" clase="detalle" onClick={() => setExtra('regalo')} />;
  const sueltos = <>{regalar}{pedir}{dar}</>, haySueltos = !!(regalar || pedir || dar);
  const variosCumplidos = cumplidos.length > 0 && acciones.length > mejores.length;
  const orientacion = orientacionDe(mundo, id), llevais = cuantoLlevais(mundo, id);
  const cercania = Math.round(v.cercania), conocidos = deQueOsConoceis(mundo, id, v), hitos = hitosDe(mundo, id);
  const { pareja, hijos } = familiaDe(mundo, id);
  const PAREJA = { noviazgo: ['Su novio', 'Su novia'], convivencia: ['Su pareja', 'Su pareja'], matrimonio: ['Su marido', 'Su esposa'] };
  const padres = p.progenitores.map((x) => persona(mundo, x)); const comoFamiliar = (x: Persona): Familiar => ({ id: x.id, nombre: x.nombre, completo: nombreCompleto(x), sexo: x.sexo, edad: edadDe(mundo, x), trabajo: x.id === mundo.protagonistaId ? null : ocupacionDe(mundo, x.id) });
  const yo = mundo.protagonistaId, viene = procedencia(mundo, yo, id);
  /** Qué es de ti alguien de su gente: «y tu madre». */
  const tambien = (x: Familiar) => { const que = x.id && x.id !== yo && mundo.personas[x.id] ? parentesco(mundo, yo, x.id) ?? afinidad(mundo, yo, x.id) : null; return que ? ` y tu ${que}` : ''; };
  const suyos = [
    ...(pareja ? [{ x: pareja as Familiar, que: PAREJA[pareja.tipo][pareja.sexo === 'hombre' ? 0 : 1]! }] : []),
    ...hijos.map((x) => ({ x, que: x.sexo === 'hombre' ? 'Su hijo' : 'Su hija' })), ...padres.map((x) => ({ x: comoFamiliar(x), que: x.sexo === 'hombre' ? 'Su padre' : 'Su madre' })),
    ...(esFamilia(mundo, id) || viene ? hermanosDe(mundo, id) : []).map((x) => ({ x: comoFamiliar(x), que: `${x.sexo === 'hombre' ? 'Su hermano' : 'Su hermana'}${x.gemelo?.con === id ? ` ${palabraGemelo(x)}` : ''}` })),
  ].filter(({ x }) => x.id !== mundo.protagonistaId);
  const lazos = lazosDe(mundo, id).filter((l) => mundo.personas[l.con] && !persona(mundo, l.con).fallecimiento);
  const motivo = p.fallecimiento || protagonista(mundo).fallecimiento ? null
    : mundo.datos.sucesos.pendiente ? 'Antes tienes que tomar la decisión pendiente.'
    : agotadas(mundo, id) ? `Este año ya habéis compartido bastante. Podrás volver a hacer planes con ${p.nombre} el año que viene.`
    : acciones.length && acciones.every((a) => a.falta) ? 'No tienes dinero para hacer nada de esto.'
    : loTienesBloqueado(mundo, id) ? `Has bloqueado a ${p.nombre}. No puede escribirte.`
    : acciones.length === 0 ? 'Todavía no podéis hacer nada juntos: sois demasiado pequeños.' : null;

  return (
    <article className="ficha" aria-labelledby="ficha">
      <button className="boton suave volver" onClick={alVolver}><ArrowLeft aria-hidden size={19} />Volver</button>
      {viene && <p className="procede">{mayuscula(viene.frase)}.</p>}
      {situacion(mundo, id).length > 0 && <p className="situacion">{situacion(mundo, id).join('. ')}.</p>}
      {llevais && <p className="llevais">{llevais}.</p>}
      {conocidos && <p className="nota">{conocidos}.</p>}
      {casiMejor(mundo, id) && mejoresAmigos(mundo).length >= MEJORES.maximo && <p className="nota">Ya tienes dos mejores amigos, {mejoresAmigos(mundo).map((x) => persona(mundo, x).nombre).join(' y ')}. No caben más.</p>}
      <ConQuienVive mundo={mundo} id={id} />
      {trasContarlo(mundo, id) && <p className="nota">{trasContarlo(mundo, id)}.</p>}
      <ul className="huellas">
        {cercania >= 25 || esFamilia(mundo, id)
          ? caracterDe(mundo, id).rasgos.map((r) => <li key={r}>{nombreRasgo(r, p.sexo)}</li>)
          : <li>Aún no conoces su carácter</li>}
        {orientacion && (cercania >= 25 || esFamilia(mundo, id)) && <li>{orientacion}</li>}
      </ul>
      <ComoEs mundo={mundo} id={id} />
      {sinAmistad(mundo, id) && !esEx(mundo, id) && !v.enemistad && !protagonista(mundo).fallecimiento && (
        <p className="nota">{v.fin === undefined ? 'Todavía no sois amigos.' : 'Ya no sois amigos.'} Lo seréis cuando vuestra afinidad llegue a {AMIGO} (ahora es {Math.min(AMIGO - 1, cercania)}) o si se lo pides y acepta{v.cercania < PEDIR_AMISTAD ? `, que podrás hacer a partir de ${PEDIR_AMISTAD}` : ''}.</p>
      )}
      {acciones.length > 0 && (
        <section>
          <h3>¿Qué quieres hacer?</h3>
          {!todas ? <div className="iconos">{mejores.map(boton)}{variosCumplidos && <BotonIcono id="piropos" nombre="Hacerle un cumplido" clase="cumplido" onClick={() => setExtra('cumplido')} />}{sueltos}</div> : CLASES.map(([clase, titulo]) => {
            const suyas = acciones.filter((a) => a.clase === clase), aqui = clase === 'detalle' && haySueltos && sueltos;
            return (suyas.length > 0 || aqui) && (
              <div className="por-clase" key={clase} role="group" aria-label={titulo}>
                <h4>{titulo}</h4>
                <div className="iconos">{suyas.map(boton)}{aqui}</div>
              </div>
            );
          })}
          {acciones.length > mejores.length && <button className="boton suave ver-todas" aria-expanded={todas} onClick={() => setTodas(!todas)}>{todas ? 'Ver menos' : `Ver todas (${acciones.length})`}</button>}
        </section>
      )}
      {motivo && <p className="tranquilo">{motivo}</p>}
      {!acciones.length && haySueltos && <div className="iconos">{sueltos}</div>}
      {finales.map((a) => <button key={a.id} className="boton suave ver-todas" onClick={() => setConfirmar(a)}>{a.id === 'romper' ? <HeartCrack aria-hidden size={18} /> : <UserX aria-hidden size={18} />}{a.nombre}</button>)}
      {!protagonista(mundo).fallecimiento && !p.fallecimiento && p.progenitores.includes(yo) && (
        <section>
          <h3>Seguir con su vida</h3>
          <p className="nota">Puedes dejar la tuya aquí y continuar la partida siendo {p.nombre}.</p>
          <BotonSeguir mundo={mundo} id={id} alSeguir={alSeguir} />
        </section>
      )}
      <Recuerdo mundo={mundo} id={id} alCambiar={alCambiar} />
      <EnPareja mundo={mundo} id={id} alCambiar={alCambiar} />
      <SusCualidades mundo={mundo} id={id} />
      {!p.fallecimiento && <LoVuestro mundo={mundo} id={id} />}
      <div className="plegables">
      {anteriores.length > 0 && (
        <Plegable titulo="Vuestra historia" nivel="h3">
          <ol className="historia">{anteriores.map((e, i) => <li key={i}><small>{e.anio}</small><p>{e.texto}</p></li>)}</ol>
        </Plegable>
      )}
      <DondeNacio mundo={mundo} id={id} />
      <SusEstudios mundo={mundo} id={id} />
      {hitos.length > 0 && <Plegable titulo="Su vida" nivel="h3"><Hitos hitos={hitos} /></Plegable>}
      {(suyos.length > 0 || lazos.length > 0) && (
        <Plegable titulo="Su gente" nota={suyos.length + lazos.length} nivel="h3">
          <ul className="listado">
            {suyos.map(({ x, que }, i) => <li key={x.id ?? i}><Suya mundo={mundo} id={x.id} nombre={x.completo} texto={`${que}${tambien(x)}, ${x.id && mundo.personas[x.id]?.fallecimiento ? `falleció en ${mundo.personas[x.id]!.fallecimiento!.anio}` : enAnios(x.edad).toLowerCase()}${x.trabajo ? `. ${x.trabajo.charAt(0).toUpperCase()}${x.trabajo.slice(1)}` : ''}`} alElegir={alElegir} /></li>)}
            {lazos.map(({ con, lazo }) => <li key={con}><Suya mundo={mundo} id={con} nombre={nombreCompleto(persona(mundo, con))} texto={`${LAZO[lazo.tipo]} desde ${lazo.desde}`} alElegir={alElegir} /></li>)}
          </ul>
        </Plegable>
      )}
      </div>
      {pedida && <Pedida mundo={mundo} id={id} alCambiar={alCambiar} alCerrar={() => setPedida(false)} />}
      {(extra === 'dinero' || extra === 'dar') && <PedirDinero mundo={mundo} id={id} que={extra === 'dar' ? 'dar' : 'pedir'} alCambiar={alCambiar} alCerrar={() => setExtra(null)} />}
      {extra === 'regalo' && <HacerRegalo mundo={mundo} id={id} alCambiar={alCambiar} alCerrar={() => setExtra(null)} />}
      {extra === 'amor' && (
        <Dialogo titulo={`Hacer el amor con ${p.nombre}`} alCerrar={() => setExtra(null)}>
          <div className="elecciones dobles">
            <button onClick={() => { setExtra(null); alActuar('intimidad'); }}><strong>Con protección</strong><small>Casi seguro que no hay embarazo ni sustos</small></button>
            <button disabled={!sinProteger || sinProteger.falta} onClick={() => { setExtra(null); alActuar('intimidadSin'); }}><strong>Sin protección</strong><small>Puede acabar en embarazo</small></button>
          </div>
        </Dialogo>
      )}
      {extra === 'cumplido' && (
        <Dialogo titulo="¿Qué le dices?" alCerrar={() => setExtra(null)}>
          <div className="caminos">{cumplidos.map((a) => <button key={a.id} onClick={() => { setExtra(null); alActuar(a.id); }}>{a.nombre}</button>)}</div>
          <div className="acciones"><button className="boton suave" onClick={() => setExtra(null)}>Cancelar</button></div>
        </Dialogo>
      )}
      {confirmar && (
        <Dialogo titulo={DELICADAS[confirmar.id]![0].replace('{n}', p.nombre)} alCerrar={() => setConfirmar(null)}>
          <p>{DELICADAS[confirmar.id]![1]}</p>
          <div className="acciones">
            <button className="boton principal" onClick={() => { setConfirmar(null); alActuar(confirmar.id); }}>{confirmar.nombre}</button>
            <button className="boton suave" onClick={() => setConfirmar(null)}>Cancelar</button>
          </div>
        </Dialogo>
      )}
    </article>
  );
}

type Grupo = keyof typeof TITULOS;
type Pestana = 'familia' | 'amigos' | 'otros';
const PESTANAS: Record<Pestana, Grupo[]> = {
  familia: ['pareja', 'casa', 'nietos', 'sobrinos', 'materna', 'paterna', 'extensa'], amigos: ['mejores', 'amigos', 'conocidos'],
  otros: ['clase', 'dentro', 'banda', 'entorno', 'sitios', 'exes', 'distantes', 'fallecidos'],
};
const sinTildes = (x: string) => x.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

interface Props {
  mundo: Mundo;
  elegida: string | null;
  alElegir: (id: string | null) => void;
  alCambiar: (mundo: Mundo) => void;
  alActuar: (personaId: string, accionId: string) => void;
  alConocer: () => void;
  alQuedar: (grupo: Cuadrilla) => void;
  alReencontrar: (id: string) => void;
  alSeguir: (id: string) => void;
}

/** Una clase entera no cabe de un vistazo: se enseñan los más cercanos y el resto, a petición. */
const A_LA_VISTA = 6;
const PLAN: Partial<Record<keyof typeof TITULOS, [grupo: Cuadrilla, nombre: string]>> = { clase: ['clase', 'Plan con toda la clase'], entorno: ['trabajo', 'Plan con el equipo'] };

export function Relaciones({ mundo, elegida, alElegir, alCambiar, alActuar, alConocer, alQuedar, alReencontrar, alSeguir }: Props) {
  const [abiertos, setAbiertos] = useState<Partial<Record<keyof typeof TITULOS, boolean>>>({});
  const grupos = gruposDe(mundo), [buscado, setBuscado] = useState('');
  const cuantos = (p: Pestana) => PESTANAS[p].reduce((n, g) => n + grupos[g].length, 0) + (p === 'otros' ? grupos.vecinos.length : p === 'familia' ? mundo.datos.mascotas.tuyas.length : 0);
  const [pestana, setPestana] = useState<Pestana>(() => (['familia', 'amigos', 'otros'] as const).find(cuantos) ?? 'amigos');
  const orden = Object.values(grupos).flat();
  const texto = sinTildes(buscado.trim());
  const hallados = texto ? orden.filter((id) => sinTildes(`${nombreCompleto(persona(mundo, id))} ${parentesco(mundo, mundo.protagonistaId, id) ?? afinidad(mundo, mundo.protagonistaId, id) ?? ''}`).includes(texto)) : [];
  const existe = elegida !== null && orden.includes(elegida);
  const motivo = motivoNoBuscar(mundo);
  const viva = !protagonista(mundo).fallecimiento;
  const bloqueado = motivo ?? (mundo.datos.sucesos.pendiente ? 'Antes tienes que tomar la decisión pendiente' : null);
  /** Un rato con todos a la vez, sin ir uno por uno. */
  const juntos = pestana !== 'otros' && viva ? { grupo: pestana as Cuadrilla, son: cuadrilla(mundo, pestana as Cuadrilla).length, no: motivoNoQuedar(mundo, pestana as Cuadrilla) } : null;
  const conTodos = juntos && juntos.son > 1 && <button className="boton" disabled={!!juntos.no} onClick={() => alQuedar(juntos.grupo)}><PartyPopper aria-hidden size={20} />Pasar tiempo con todos</button>;
  const nota = juntos && juntos.son > 1 ? (juntos.no ? `${juntos.no}.` : `Mejora tu relación con ${pestana === 'amigos' ? 'tus' : 'los'} ${juntos.son}${pestana === 'amigos' ? ' amigos' : ' de tu familia'} que viven en tu ciudad.`) : null;

  if (existe) return <Ficha key={elegida} mundo={mundo} id={elegida} alCambiar={alCambiar} alActuar={(a) => alActuar(elegida, a)} alVolver={() => alElegir(null)} alElegir={alElegir} alSeguir={alSeguir} />;
  return (
    <div className="relaciones">
      <div className="lista">
        <div className="buscar-gente">
          <Opciones nombre="Qué gente" valor={pestana} opciones={[['familia', 'Familia'], ['amigos', 'Amigos'], ['otros', 'Otros']]} alElegir={(p) => { setPestana(p); setBuscado(''); }} />
          <label className="busca"><Search aria-hidden size={18} /><span className="oculto">Buscar a alguien</span><input type="search" value={buscado} placeholder="Buscar a alguien" onChange={(e) => setBuscado(e.target.value)} /></label>
        </div>
        {texto ? (
          <section aria-live="polite">
            <h2>{hallados.length ? 'Encontrados' : 'Nadie con ese nombre'}<small>{hallados.length || ''}</small></h2>
            <div className="filas">{hallados.map((id) => <Tarjeta key={id} mundo={mundo} id={id} alAbrir={alElegir} fila />)}</div>
          </section>
        ) : <>
        {viva && pestana === 'amigos' && (
          <div className="conocer">
            <button className="boton principal" disabled={!!bloqueado} onClick={alConocer}><UserPlus aria-hidden size={20} />Conocer gente</button>
            {conTodos}
            {bloqueado ? <p>{bloqueado}.</p> : nota && <p>{nota}</p>}
          </div>
        )}
        {conTodos && pestana === 'familia' && <div className="conocer">{conTodos}<p>{nota}</p></div>}
        {pestana === 'amigos' && <Citas mundo={mundo} alCambiar={alCambiar} alElegir={alElegir} />}
        {pestana === 'familia' && <HijosQueVienen mundo={mundo} alCambiar={alCambiar} />}
        {PESTANAS[pestana].map((g) => {
          // Las mascotas van justo después de los de casa.
          if (g === 'casa' && !grupos.casa.length) return <TusMascotas key="mascotas" mundo={mundo} alCambiar={alCambiar} />;
          if (!grupos[g].length) return null;
          const plan = viva ? PLAN[g] : undefined, noPlan = plan && motivoNoQuedar(mundo, plan[0]);
          const largo = FILAS.has(g) && grupos[g].length > A_LA_VISTA + 2, entero = !largo || abiertos[g];
          const alumnos = g === 'clase' ? conPapel(mundo, 'clase') : [], yaAmigos = alumnos.filter((id) => grupos.amigos.includes(id) || grupos.mejores.includes(id)).length;
          return (
          <Fragment key={g}>
          <section>
            <div className="cabecera-grupo">
              <h2>{g === 'materna' ? tituloLado(mundo, 0) : g === 'paterna' ? tituloLado(mundo, 1) : TITULOS[g]}<small>{g === 'clase' ? `${alumnos.length + 1} alumnos` : grupos[g].length}</small></h2>
              {plan && noPlan !== 'Hace falta más gente' && <button className="boton pequeno" disabled={!!noPlan} title={noPlan ?? undefined} onClick={() => alQuedar(plan[0])}><PartyPopper aria-hidden size={17} />{plan[1]}</button>}
            </div>
            {plan && noPlan && noPlan !== 'Hace falta más gente' && <p className="nota">{noPlan}</p>}
            {yaAmigos > 0 && <p className="nota">{yaAmigos === 1 ? 'Una de esas personas ya está entre tus amistades.' : `${yaAmigos} ya están entre tus amistades.`}</p>}
            <div className={FILAS.has(g) ? 'filas' : 'tarjetas'}>
              {(entero ? grupos[g] : grupos[g].slice(0, A_LA_VISTA)).map((id) => <Tarjeta key={id} mundo={mundo} id={id} alAbrir={alElegir} fila={FILAS.has(g)} />)}
            </div>
            {largo && <button className="enlace ver-todos" aria-expanded={!!entero} onClick={() => setAbiertos({ ...abiertos, [g]: !entero })}>{entero ? 'Ver menos' : `Ver a los ${grupos[g].length}`}</button>}
          </section>
          {g === 'casa' && <TusMascotas mundo={mundo} alCambiar={alCambiar} />}
          </Fragment>
          );
        })}
        {pestana === 'otros' && <><Vecinos mundo={mundo} alCambiar={alCambiar} alElegir={alElegir} /><Pasado mundo={mundo} alReencontrar={alReencontrar} /></>}
        {!cuantos(pestana) && <p className="tranquilo">{{ familia: 'Ahora mismo no tienes familia contigo.', amigos: viva ? 'Todavía no tienes amigos. Sal a conocer gente.' : 'No quedó ninguna amistad.', otros: 'Aquí saldrá la gente de clase, del trabajo y de tu barrio.' }[pestana]}</p>}
        </>}
      </div>
    </div>
  );
}
