import { HeartHandshake } from 'lucide-react';
import { useState } from 'react';
import {
  CUSTODIA, EDADES_ADOPCION, ESTILOS_BODA, GASTOS_PAREJA, INVITADOS, LUGARES_BODA, REGIMENES, TAREAS_PAREJA, TIPOS_BODA,
  VALORES, ADOPCION, type EdadAdopcion, type EstiloBoda, type GastosPareja, type LugarBoda, type PlanBoda, type Regimen, type TareasPareja, type TipoBoda,
} from '../../datos/familia';
import { edadDe, persona, protagonista } from '../../motor/consultas';
import type { Mundo } from '../../motor/tipos';
import { acordarConvivencia, celebrarBoda, retirarAdopcion, solicitarAdopcion } from '../../sistemas';
import { custodiaDe, idoneidad, motivoNoAdoptar } from '../../sistemas/descendencia';
import { conviviente } from '../../sistemas/dinero';
import { aqui } from '../../sistemas/lugar';
import { enComun, interesesDe, nombreInteres, objetivoDe, valorDe } from '../../sistemas/preferencias';
import { bloqueado, motivoNoBoda, presupuestoBoda, regimenHabitual } from '../../sistemas/romance';
import { enMoneda } from '../../sistemas/textos';
import { esFamilia, esMiPareja, vinculoCon } from '../../sistemas/vinculos';
import { Campo, Eleccion } from '../Controles';
import { apellidosBoda, habitualBoda, opinaBoda } from '../../sistemas/apellidos';
import { Dialogo } from '../Dialogo';
import { Medidor, palabra } from '../Medidor';
import { aparienciaDe } from '../../sistemas/apariencia';
import { caracterDe, humorDe } from '../../sistemas/caracter';

interface Props { mundo: Mundo; alCambiar: (mundo: Mundo) => void }
const lista = <K extends string>(x: Record<K, { nombre: string } | string>) => (Object.entries(x) as [K, { nombre: string } | string][]).map(([valor, y]) => ({ valor, nombre: typeof y === 'string' ? y : y.nombre }));
const juntar = (x: string[]) => x.join(', ').replace(/, ([^,]*)$/, ' y $1');
const nivel = (n: number, palabras: [string, string, string, string]) => palabras[n < 25 ? 0 : n < 50 ? 1 : n < 75 ? 2 : 3];

/** Lo que hay entre los dos, medida a medida. */
export function LoVuestro({ mundo, id }: { mundo: Mundo; id: string }) {
  const { trato } = vinculoCon(mundo, id)!, n = (x: number) => Math.round(x);
  return (
    <section>
      <h3>Lo vuestro</h3>
      <div className="medidores vuestro">
        <Medidor nombre="Confianza" valor={n(trato.confianza)} texto={nivel(trato.confianza, ['Ninguna', 'Poca', 'Bastante', 'Plena'])} />
        <Medidor nombre="Cercanía emocional" valor={n(trato.intimidad)} texto={nivel(trato.intimidad, ['Ninguna', 'Alguna', 'Bastante', 'Mucha'])} />
        <Medidor nombre="Respeto" valor={n(trato.respeto)} texto={nivel(trato.respeto, ['Perdido', 'Justo', 'Bueno', 'Mucho'])} />
      </div>
      <p className="nota">{trato.roce >= 55 ? 'Hay cosas graves sin perdonar.' : trato.roce >= 25 ? 'Quedan enfados sin resolver.' : trato.roce >= 8 ? 'Queda algún roce pequeño.' : 'No tenéis nada pendiente.'} {bloqueado(mundo, id) ? '' : trato.contacto >= 2 ? 'Os veis muy a menudo.' : trato.contacto >= 0.8 ? 'Os veis de vez en cuando.' : 'Últimamente apenas os buscáis.'}</p>
    </section>
  );
}

/** Sus características, de 0 a 100. La apariencia está a la vista; lo demás se sabe al conocerse un poco. */
export function SusCualidades({ mundo, id }: { mundo: Mundo; id: string }) {
  const p = persona(mundo, id), edad = edadDe(mundo, p);
  // De los tuyos se ve desde que nacen; de los demás, cuando empiezan a dejarse conocer.
  if (p.fallecimiento || (edad < 4 && !esFamilia(mundo, id))) return null;
  const { atributos } = caracterDe(mundo, id), laConoces = vinculoCon(mundo, id)!.cercania >= 25 || esFamilia(mundo, id);
  const dato = (nombre: string, n: number, palabras: [string, string, string, string]) => <Medidor key={nombre} nombre={nombre} valor={Math.round(n)} texto={palabra(n, palabras)} />;
  const NIVEL: [string, string, string, string] = ['Muy alta', 'Alta', 'Media', 'Baja'], CUANTO: [string, string, string, string] = ['Muchísimo', 'Mucho', 'Lo normal', 'Poco'];
  return (
    <section>
      <h3>Cómo es</h3>
      <div className="medidores cualidades">
        {dato('Apariencia', aparienciaDe(mundo, id), NIVEL)}
        {laConoces && <>
          {dato('Inteligencia', atributos.inteligencia, NIVEL)}
          {dato('Humor', humorDe(mundo, id), CUANTO)}
          {dato('Carisma', atributos.carisma, CUANTO)}
          {dato('Disciplina', atributos.disciplina, NIVEL)}
          {dato('Físico', atributos.fisico, NIVEL)}
        </>}
      </div>
      {laConoces && edad < 6 && <p className="nota">Es lo que apunta desde tan {p.sexo === 'hombre' ? 'pequeño' : 'pequeña'}. Cambiará según crezca y según cómo le eduquéis.</p>}
      {!laConoces && <p className="nota">Lo demás lo sabrás cuando os conozcáis un poco más.</p>}
    </section>
  );
}

/** Qué le importa. Solo se sabe de quien ya conoces un poco. */
export function ComoEs({ mundo, id }: { mundo: Mundo; id: string }) {
  const p = persona(mundo, id), v = vinculoCon(mundo, id)!;
  if (p.fallecimiento || edadDe(mundo, p) < 6 || (v.cercania < 25 && !esFamilia(mundo, id))) return null;
  const gustos = interesesDe(mundo, id), comunes = enComun(mundo, mundo.protagonistaId, id), adulto = edadDe(mundo, p) >= 16, meta = adulto ? objetivoDe(mundo, id) : null;
  const frases = [
    gustos.length ? `Le gusta: ${juntar(gustos.map(nombreInteres))}` : '',
    comunes.length ? `Compartís ${juntar(comunes.map(nombreInteres))}` : '',
    adulto ? `Lo que más le importa es ${VALORES[valorDe(mundo, id)].quiere}` : '',
    meta && meta !== VALORES[valorDe(mundo, id)].quiere && (v.trato.intimidad >= 40 || esMiPareja(mundo, id)) ? `Su sueño: ${meta}` : '',
  ].filter(Boolean);
  return frases.length ? <p className="nota">{frases.join('. ')}.</p> : null;
}

export function Boda({ mundo, alCambiar, alCerrar }: Props & { alCerrar: () => void }) {
  const [plan, setPlan] = useState<PlanBoda>({ estilo: 'sencilla', lugar: 'ayuntamiento', tipo: 'civil', invitados: 40, regimen: regimenHabitual(mundo) });
  const con = conviviente(mundo) ?? mundo.datos.romance.prometidos?.con, suyo = con ? persona(mundo, con) : null, apellidos = plan.apellidos ?? 'cada', habitual = suyo && habitualBoda(mundo, suyo.id);
  const p = presupuestoBoda(mundo, plan), motivo = motivoNoBoda(mundo, plan), poner = (x: Partial<PlanBoda>) => setPlan({ ...plan, ...x }), $ = (n: number) => enMoneda(mundo, n);
  return (
    <Dialogo titulo="Organizar la boda" alCerrar={alCerrar}>
      <div className="organizar">
        <Eleccion titulo="Estilo" lista={lista(ESTILOS_BODA)} valor={plan.estilo} alElegir={(x) => poner({ estilo: x as EstiloBoda })} />
        <div className="campos">
          <Campo titulo="Lugar"><select value={plan.lugar} onChange={(e) => poner({ lugar: e.target.value as LugarBoda })}>{lista(LUGARES_BODA).map((x) => <option key={x.valor} value={x.valor}>{x.nombre}</option>)}</select></Campo>
          <Campo titulo="Celebración"><select value={plan.tipo} onChange={(e) => poner({ tipo: e.target.value as TipoBoda })}>{lista(TIPOS_BODA).map((x) => <option key={x.valor} value={x.valor}>{x.nombre}</option>)}</select></Campo>
        </div>
        <Eleccion titulo="Invitados" lista={INVITADOS.map((n) => ({ valor: n as number, nombre: String(n) }))} valor={plan.invitados} alElegir={(x) => poner({ invitados: x! })} />
        <Eleccion titulo="Vuestro dinero" lista={lista(REGIMENES)} valor={plan.regimen} alElegir={(x) => poner({ regimen: x as Regimen })} />
        <p className="nota">{REGIMENES[plan.regimen].detalle}</p>
        {suyo && habitual && <>
          <Eleccion titulo="Apellidos" lista={([['cada', 'Cada uno el suyo'], ['toma', `${suyo.nombre} toma el tuyo`], ['tomas', `Tomas el de ${suyo.nombre}`], ['dos', 'Los dos, los dos apellidos']] as const).map(([valor, nombre]) => ({ valor, nombre: valor === habitual ? `${nombre} (lo habitual)` : nombre }))} valor={apellidos} alElegir={(x) => poner({ apellidos: x! })} />
          <p className="nota">Seréis {protagonista(mundo).nombre} {apellidosBoda(mundo, suyo.id, apellidos).tu} y {suyo.nombre} {apellidosBoda(mundo, suyo.id, apellidos).otro}. {{ gusta: `Es lo que ${suyo.nombre} prefería.`, vale: `A ${suyo.nombre} le parece bien.`, no: `A ${suyo.nombre} no le hace gracia y es fácil que diga que no.` }[opinaBoda(mundo, suyo.id, apellidos)]}</p>
        </>}
        <dl className="cuentas-boda">
          <div><dt>Cuesta</dt><dd>{$(p.total)}</dd></div>
          {p.familia > 0 && <div><dt>Pone tu familia</dt><dd>{$(p.familia)}</dd></div>}
          {p.pareja > 0 && <div><dt>Pone tu pareja</dt><dd>{$(p.pareja)}</dd></div>}
          <div><dt>Pones tú</dt><dd><b>{$(p.tuyo)}</b></dd></div>
          <div><dt>Regalos, más o menos</dt><dd>{$(p.regalos)}</dd></div>
        </dl>
        {motivo && <p className="falta">{motivo}.</p>}
      </div>
      <div className="acciones">
        <button className="boton principal" disabled={!!motivo} onClick={() => { alCerrar(); alCambiar(celebrarBoda(mundo, plan)); }}>Casarse</button>
        <button className="boton suave" onClick={alCerrar}>Todavía no</button>
      </div>
    </Dialogo>
  );
}

/** Lo que solo existe con tu pareja: la boda pendiente y cómo repartís la vida en común. */
export function EnPareja({ mundo, id, alCambiar }: Props & { id: string }) {
  const [boda, setBoda] = useState(false);
  if (!esMiPareja(mundo, id) || protagonista(mundo).fallecimiento) return null;
  const { prometidos, acuerdo, separados, boda: hecha } = mundo.datos.romance, espera = !!mundo.datos.sucesos.pendiente;
  const juntos = conviviente(mundo) === id;
  return <>
    {separados && <p className="nota">Os estáis dando un tiempo desde {separados.desde}. Cada uno vive en su casa.</p>}
    {prometidos?.con === id && (
      <section>
        <h3>Os vais a casar</h3>
        <p className="tranquilo">Os prometisteis en {prometidos.desde}. Falta poner fecha.</p>
        <div className="opciones"><button className="boton principal" disabled={espera} onClick={() => setBoda(true)}><HeartHandshake aria-hidden size={19} />Organizar la boda</button></div>
      </section>
    )}
    {juntos && (
      <section>
        <h3>Vuestra convivencia</h3>
        {hecha?.con === id && <p className="nota">Os casasteis en {hecha.anio}. {REGIMENES[hecha.regimen].nombre}.</p>}
        <div className="acuerdos">
          <Eleccion titulo="Los gastos" lista={lista(GASTOS_PAREJA)} valor={acuerdo.gastos} alElegir={(x) => { if (!espera && x !== acuerdo.gastos) alCambiar(acordarConvivencia(mundo, { gastos: x as GastosPareja })); }} />
          <Eleccion titulo="La casa y los niños" lista={lista(TAREAS_PAREJA)} valor={acuerdo.tareas} alElegir={(x) => { if (!espera && x !== acuerdo.tareas) alCambiar(acordarConvivencia(mundo, { tareas: x as TareasPareja })); }} />
        </div>
      </section>
    )}
    {boda && <Boda mundo={mundo} alCambiar={alCambiar} alCerrar={() => setBoda(false)} />}
  </>;
}

export function ConQuienVive({ mundo, id }: { mundo: Mundo; id: string }) {
  const c = edadDe(mundo, persona(mundo, id)) < 18 ? custodiaDe(mundo, id) : null;
  return c ? <p className="nota">{CUSTODIA[c]}.</p> : null;
}

function Adoptar({ mundo, alCambiar, alCerrar }: Props & { alCerrar: () => void }) {
  const [edad, setEdad] = useState<EdadAdopcion>('pequeno');
  const motivo = motivoNoAdoptar(mundo, edad), i = idoneidad(mundo), { espera } = EDADES_ADOPCION[edad];
  return (
    <Dialogo titulo="Adoptar" alCerrar={alCerrar}>
      <p>Primero os evalúan: miran la vivienda, los ingresos, la salud y cómo estás. Si sale bien, toca esperar.</p>
      <Eleccion titulo="Qué edad" lista={lista(EDADES_ADOPCION)} valor={edad} alElegir={(x) => setEdad(x as EdadAdopcion)} />
      <p className="nota">La espera suele ser de {espera[0]} a {espera[1]} años. Los trámites cuestan {enMoneda(mundo, aqui(mundo, ADOPCION.tasas))}. {i > 0.75 ? 'Tu situación es buena.' : i > 0.5 ? 'Tu situación es aceptable.' : 'Con tu situación de ahora es difícil que digan que sí.'}</p>
      {motivo && <p className="falta">{motivo}.</p>}
      <div className="acciones">
        <button className="boton principal" disabled={!!motivo} onClick={() => { alCerrar(); alCambiar(solicitarAdopcion(mundo, edad)); }}>Presentar la solicitud</button>
        <button className="boton suave" onClick={alCerrar}>Cancelar</button>
      </div>
    </Dialogo>
  );
}

/** Los hijos que vienen: embarazo y adopción. */
export function HijosQueVienen({ mundo, alCambiar }: Props) {
  const [adoptar, setAdoptar] = useState(false), [dejarlo, setDejarlo] = useState(false);
  const { embarazo, adopcion } = mundo.datos.descendencia, yo = protagonista(mundo);
  if (yo.fallecimiento || edadDe(mundo, yo) < 18) return null;
  const otro = embarazo?.otro && mundo.personas[embarazo.otro]?.nombre;
  const PLANES = { juntos: 'Lo criaréis en pareja.', aparte: 'Lo criaréis sin ser pareja.', lejos: 'No lo criarás tú.', adopcion: 'Habéis decidido darlo en adopción.' };
  if (!embarazo && !adopcion && edadDe(mundo, yo) < ADOPCION.edadMinima) return null;
  return (
    <section className="vienen">
      {embarazo ? <p><strong>{embarazo.madre === yo.id ? 'Esperas un hijo' : `${otro} espera un hijo tuyo`}</strong> Nacerá el año que viene. {otro ? PLANES[embarazo.plan] : 'Lo tendrás por tu cuenta.'}</p>
        : adopcion ? <p><strong>Adopción en marcha</strong> {adopcion.fase === 'evaluacion' ? 'Os están evaluando.' : 'Os han aceptado. Ahora toca esperar una llamada.'}</p> : null}
      {adopcion && <button className="boton pequeno" disabled={!!mundo.datos.sucesos.pendiente} onClick={() => setDejarlo(true)}>Retirar la solicitud</button>}
      {!embarazo && !adopcion && edadDe(mundo, yo) <= ADOPCION.edadMaxima && <button className="boton pequeno" onClick={() => setAdoptar(true)}>Adoptar un hijo</button>}
      {adoptar && <Adoptar mundo={mundo} alCambiar={alCambiar} alCerrar={() => setAdoptar(false)} />}
      {dejarlo && (
        <Dialogo titulo="¿Retirar la solicitud de adopción?" alCerrar={() => setDejarlo(false)}>
          <p>Perderás lo que has pagado y tendrás que empezar de nuevo si cambias de idea.</p>
          <div className="acciones">
            <button className="boton principal" onClick={() => { setDejarlo(false); alCambiar(retirarAdopcion(mundo)); }}>Retirar la solicitud</button>
            <button className="boton suave" onClick={() => setDejarlo(false)}>Seguir esperando</button>
          </div>
        </Dialogo>
      )}
    </section>
  );
}
