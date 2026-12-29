/** Los momentos importantes salen en un cuadro. Se sacan de comparar la vida antes y después de cada cosa que ocurre, así que no hay nada que guardar. */
import { deSangre, esReal, reinas, sucesion, tituloReal } from '../sistemas/corona';
import type { Noche } from '../sistemas/campana';
import { FICHAS_RED, formatoDe, TEMAS as TEMAS_RED } from '../datos/redes';
import { aficionPorId } from '../datos/aficiones';
import { GRUPOS_CLASE } from '../datos/colegio';
import { FRUTOS } from '../datos/frutos';
import { ACTOS_FAMA, PRODUCTOS, type IdActo, type TipoProducto } from '../datos/fama';
import { COMPETICION } from '../datos/formacion';
import { ZONAS, CASAS } from '../datos/viviendas';
import { facilidadAlquiler, rentaDe } from '../sistemas/viviendas';
import { deportePorId, type DeporteId } from '../datos/deportes/deportes';
import type { JugadaHecha } from '../sistemas/partido';
import { metalDe, type Metal } from './Copa';
import { PREMIOS } from '../datos/loteria';
import { totalPremios } from '../sistemas/loteria';
import { DELITOS } from '../datos/justicia';
import { REGIMENES } from '../datos/familia';
import { CIRUGIAS } from '../datos/identidad';
import { nombreNivel } from '../datos/lugares/escuelas';
import { negocioPorId } from '../datos/negocios';
import { objetoPorId } from '../datos/objetos';
import { aniosEnFamilia } from '../sistemas/bienes';
import { oficioPorId } from '../datos/oficios';
import { ciudadPorId, paisPorId } from '../datos/paises';
import { NOTAS } from '../datos/viajes';
import { tituloPorId } from '../datos/titulos';
import { CARNETS, medioDe, vehiculoPorId, type Carnet } from '../datos/vehiculos';
import { HISTORIAS, misionEspecial } from '../datos/misiones';
import { edadDe, protagonista } from '../motor/consultas';
import { escritoDesde } from '../sistemas/diario';
import type { Cuarto, Estilo } from '../datos/interior';
import type { Mundo } from '../motor/tipos';
import type { VistaClub } from './Equipacion';
import { clubPorId } from '../sistemas/deportes';
import { nombreEquipo } from '../sistemas/seleccion';
import { coloresSeleccion } from '../datos/deportes/selecciones';
import { becaDeportiva, coloresDe, equipoEscolar } from '../sistemas/escolares';
import { puestoEnTexto } from '../sistemas/atleta';
import { TORNEO } from '../datos/deportes/escolares';
import { idCurso, nombreEstudio } from '../sistemas/estudios';
import { escuelaDe } from '../sistemas/lugar';
import { nombrePuesto } from '../sistemas/ocupaciones';
import { elOtro, hijosDe, parejaActual, sangreDe } from '../sistemas/parentesco';
import { describirFama, famaDe, motivosFama } from '../sistemas/popularidad';
import { enMoneda } from '../sistemas/textos';
import { FRACCION } from '../sistemas/trabajo';
import { ACCIONES, PASOS } from '../datos/acciones';
import { ACCIONES_VECINO } from '../datos/vecinos';
import { nombreLugar } from '../sistemas/emigracion';
import { AMIGO, mejoresAmigos, cuadrilla, esFamilia, etiqueta, grupoDe, esMiPareja, nombreYQuien, tuPersona, vinculoCon, type Cuadrilla } from '../sistemas/vinculos';
import { ocupacionDe } from '../sistemas/ocupaciones';
import { cifrasDe, tituloDe } from './cifrasRed';
import { corriente } from './corriente';
import type { NombreLugar } from '../dibujos/lugares.mjs';
import { dibujoCinturon, type NombreEstampa } from './estampas/tablas';
import { felicidadDe } from '../sistemas/animo';
import { causaDepresion, dueloDe } from '../sistemas/duelo';
import { presentes } from '../sistemas/despedidas';
import { expediente } from '../sistemas/enfermedades';
import { enfermedadPorId } from '../datos/enfermedades';
import { ESCALONES } from '../datos/escena';
import { CINTURONES } from '../datos/variantes';
import { cinturonDe } from '../sistemas/ocio';
import { clienteMural, nombreEscalon, ofertaDe, paredDe, valorMedio } from '../sistemas/pintor';
import { redondo } from '../sistemas/lugar';
import type { Pintado } from './escenas/pinturas';
import type { Gesto } from './retratos/gestos';
import type { PorFuera } from './escenas/CasaEntera';
import { destinoCiudad, destinoDe, viajeNuevo, type Destino } from './escenas/destino';
import { ESPECIES, type Especie } from '../datos/mascotas';
import type { Tema } from './temas';
import { enAnios, enLista, mayuscula } from './textos';

export interface Momento {
  tema: Tema; titulo: string; frase: string; lugar: NombreLugar; gente: string[]; datos: [string, string][];
  /** Un viaje o una mudanza de país enseña el sitio al que se va. */
  destino?: Destino | undefined;
  /** Un fichaje enseña la equipación en vez del lugar. */
  club?: VistaClub;
  /** Y lo que se conduce, pilota o navega, el propio vehículo. */
  vehiculo?: string;
  /** La mascota de la que se habla, con su raza. */
  animal?: [Especie, string];
  /** Algo que se ha comprado, regalado o ganado. */
  objeto?: string;
  /** La casa de la que se habla, como está ahora. */
  casa?: PorFuera;
  /** Lo que pasa en tu casa se ve en su habitación. */
  cuarto?: { cuarto: Cuarto; estilo: Estilo };
  estampa?: NombreEstampa;
  /** Un cuadro que has pintado, colgado en la pared. */
  pintura?: Pintado;
  /** Quién lleva corona o tiara. */
  coronas?: Record<string, 'tiara' | 'corona'>;
  /** La cara que ponen todos, si no es la de siempre. */
  gesto?: Gesto;
  /** Una copa, si se ha ganado algo. */
  copa?: Metal;
  /** Un partido tuyo, jugada a jugada. */
  partido?: { deporte: DeporteId; lista: JugadaHecha[]; bien: boolean; puesto: number };
  /** Los resultados de unas elecciones, con el partido tuyo. */
  urnas?: { noche: Noche; mio: string | null };
  /** Un cuadro del día a día, de los que salen por cualquier cosa que haces. */
  corriente?: true;
}
const MAXIMO = 4;
const anios = (n: number) => (n === 1 ? '1 año' : `${n} años`);
const nota = (n: number) => n.toFixed(1).replace('.', ',');
const JORNADA = { completa: 'Completa', parcial: 'Media jornada', verano: 'Solo en verano' };
const CENTRO = { publico: 'Público', concertado: 'Concertado', privado: 'Privado' };
const SERIE = { infantil: 'Infantil', primaria: 'Primaria', eso: 'Secundaria', bach: 'Secundaria superior' } as const;

type Mira = (a: Mundo, m: Mundo) => Momento | null | false;
const yo = (m: Mundo) => m.protagonistaId;

const estudios: Mira = (a, m) => {
  const c = m.datos.estudios.curso, antes = a.datos.estudios.curso, logro = m.datos.estudios.logros.find((l) => !a.datos.estudios.logros.some((x) => x.id === l.id));
  const acabado = logro ? [[`Nota en ${logro.id === 'eso' || logro.id === 'bach' || logro.id === 'primaria' ? nombreEstudio(m, logro.id) : 'los estudios'}`, nota(logro.nota)] as [string, string]] : [];
  if (c && (!antes || idCurso(antes) !== idCurso(c))) {
    const id = idCurso(c), nombre = nombreEstudio(m, id), escuela = escuelaDe(m);
    if (c.etapa === 'oposicion') return { tema: 'Educación', titulo: 'A por la plaza', frase: 'Empiezas a preparar las pruebas para conseguir un puesto fijo.', lugar: 'aula', gente: [yo(m)], datos: [['Plaza', nombre.replace(/^[^:]*: /, '')], ...acabado] };
    return {
      tema: 'Educación', titulo: nombre, frase: c.etapa === 'infantil' ? 'Vas a empezar el colegio. Mochila nueva, y dentro cabe casi todo.' : c.anio > 1 ? `Retomas los estudios en ${c.anio}.º curso.` : 'Vas a empezar una etapa nueva.', lugar: 'aula', gente: [yo(m)],
      datos: [['Centro', c.centro.nombre], ['Tipo de enseñanza', CENTRO[c.centro.tipo]], ['Nivel', c.etapa === 'titulo' ? nombreNivel(escuela, tituloPorId(c.id!).nivel) : SERIE[c.etapa]], ['Duración', anios(c.de)], ...(c.beca ? [['Beca', c.beca === 'merito' ? 'Por tus notas' : c.beca === 'deporte' ? 'Deportiva' : 'Concedida'] as [string, string]] : []), ...acabado],
    };
  }
  if (!logro || logro.id === 'primaria') return null;
  return { tema: 'Educación', titulo: `Has terminado ${nombreEstudio(m, logro.id)}`, frase: logro.id === 'bach' ? 'Se acabó el instituto. Toca hacerse la foto y decidir qué viene ahora.' : 'Ya tienes el título. Toca hacerse la foto.', lugar: 'graduacion', gente: [yo(m)], datos: [['Título', nombreEstudio(m, logro.id)], ['Nota media', nota(logro.nota)], ['Año', String(logro.anio)]] };
};

/** Un centro de estudios, con sus colores, como si fuera un club. */
const camisetaDe = (m: Mundo, centro: string) => ({ id: `centro-${centro}`, nombre: centro, colores: coloresDe(m.semilla, centro), deporte: m.datos.atleta.deporte ?? undefined });
/** Lo que te dicen al empezar un deporte: que no, que sí pero en otro puesto, o que sí. */
const acceso: Mira = (a, m) => {
  const x = m.datos.atleta.acceso, antes = a.datos.atleta.acceso;
  if (!x || (antes && antes.anio === x.anio && antes.deporte === x.deporte && antes.sale === x.sale)) return null;
  const f = deportePorId(x.deporte), nombre = f.nombre.toLowerCase(), puesto = (p: number) => puestoEnTexto(m, x.deporte, p).replace(/^./, (l) => l.toUpperCase()), e = m.datos.atleta.equipo, club = e?.clubId ? clubPorId(m, e.clubId) : undefined;
  const datos: [string, string][] = [['Deporte', f.nombre], ...(x.pedida === undefined ? [] : [['Pediste', puesto(x.pedida)] as [string, string]])];
  if (x.sale === 'no') return { tema: 'Deporte', titulo: 'No te han aceptado', frase: `Has hecho la prueba de ${nombre} y no te han cogido. Puedes volver el año que viene, probar otro deporte o ponerte más en forma.`, lugar: 'estadio', gente: [yo(m)], datos };
  return {
    tema: 'Deporte', titulo: x.sale === 'otra' ? 'Te aceptan, pero en otro puesto' : 'Te han aceptado', lugar: 'estadio', gente: [yo(m)], ...(club && { club }),
    frase: x.sale === 'otra' ? 'Han visto la prueba y creen que rindes más en otro sitio.' : x.pedida === undefined ? `Empiezas con ${nombre}. Ahora toca entrenar.` : 'Empiezas justo donde querías. Ahora toca entrenar.',
    datos: [...datos, ...(x.pedida === undefined ? [] : [['Juegas de', puesto(m.datos.atleta.posicion)] as [string, string]]), ...(club ? [['Equipo', club.nombre] as [string, string]] : [])],
  };
};
const equipo: Mira = (a, m) => {
  const escolar = equipoEscolar(m);
  if (escolar && equipoEscolar(a)?.centro !== escolar.centro) return { tema: 'Deporte', titulo: escolar.centro, frase: 'Ya eres del equipo de tu centro.', lugar: 'estadio', gente: [yo(m)], club: camisetaDe(m, escolar.centro), datos: [['Deporte', deportePorId(m.datos.atleta.deporte!).nombre], ...(deportePorId(m.datos.atleta.deporte!).posiciones ? [['Posición', puestoEnTexto(m, m.datos.atleta.deporte!, m.datos.atleta.posicion).replace(/^./, (l) => l.toUpperCase())]] : []), ['Compites en', TORNEO[escolar.etapa].replace(/^./, (l) => l.toUpperCase())], ['Matrícula', becaDeportiva(m) ? 'Pagada por jugar' : 'Aparte']].filter(([x]) => x !== 'Matrícula' || escolar.etapa === 'universidad') as [string, string][] };
  const e = m.datos.atleta.equipo, antes = a.datos.atleta.equipo;
  if (!e?.clubId || (antes?.clubId === e.clubId && antes.tipo === e.tipo && antes.hasta === e.hasta)) return null;
  const club = clubPorId(m, e.clubId), mismo = antes?.clubId === e.clubId, deporte = deportePorId(m.datos.atleta.deporte!).nombre;
  const sitio: [string, string][] = [['Deporte', deporte], ['Ciudad', `${club.ciudad}, ${paisPorId(club.paisId).nombre}`]];
  if (e.tipo !== 'pro') return mismo || acceso(a, m) ? null : { tema: 'Deporte', titulo: club.nombre, frase: e.tipo === 'cantera' ? 'Entras en la cantera. Ya tienes camiseta con tu nombre.' : 'Este es tu nuevo equipo.', lugar: 'estadio', gente: [yo(m)], club, datos: [...sitio, ['Contrato', 'Sin sueldo todavía']] };
  // El año en que se firma cuenta entero, y el último también.
  const dura = Math.max(1, (e.hasta ?? m.anio) - m.anio + (mismo ? 0 : 1)), vuelves = antes?.vuelve?.clubId === e.clubId;
  return {
    tema: 'Deporte', titulo: club.nombre, club, lugar: 'estadio', gente: [yo(m)],
    frase: mismo && antes!.tipo === 'pro' ? 'Has renovado tu contrato.' : e.vuelve ? `Llegas en cesión. Después vuelves a ${clubPorId(m, e.vuelve.clubId).nombre}.` : vuelves ? 'Se acaba la cesión y vuelves a casa.' : antes?.tipo === 'pro' ? 'Has fichado por un club nuevo.' : 'Has firmado tu primer contrato profesional.',
    datos: [...sitio, ['Duración', `${anios(dura)}, hasta ${e.hasta ?? m.anio}`], ['Sueldo al año', enMoneda(m, e.sueldo)], ['En todo el contrato', enMoneda(m, e.sueldo * dura)]],
  };
};

const titulos: Mira = (a, m) => {
  const nuevos = m.datos.atleta.palmares.slice(a.datos.atleta.palmares.length).filter((x) => !x.seleccion);
  if (!nuevos.length) return null;
  const suyo = equipoEscolar(m) ?? equipoEscolar(a), club = suyo ? camisetaDe(m, suyo.centro) : m.datos.atleta.equipo?.clubId ? clubPorId(m, m.datos.atleta.equipo.clubId) : undefined;
  // Si lo que se ha ganado es la liga, manda cómo ha terminado la temporada.
  const f = m.datos.atleta.fin, liga = f?.anio !== a.datos.atleta.fin?.anio && f?.como === 'campeon' ? f : null;
  return { tema: 'Deporte', titulo: liga?.titulo ?? nuevos[0]!.texto, frase: nuevos.length > 1 ? 'Temporada redonda: más de un título para la vitrina.' : liga?.texto ?? 'Otro para la vitrina.', lugar: 'estadio', gente: [yo(m)], gesto: 'bien', copa: liga ? 'oro' : metalDe(nuevos[0]!.texto), ...(club && { club }), datos: [...(liga ? liga.datos.slice(0, 5) : []), ...nuevos.slice(1, 4).map((x) => ['También', x.texto] as [string, string]), ['Títulos en tu carrera', String(m.datos.atleta.palmares.length)]] };
};

/** Cómo acaba la temporada, al terminar el año. Si hay título, ya lo cuenta su cuadro. */
/** La primera vez que te reconocen y la primera vez que eres famoso de verdad. */
const fama: Mira = (a, m) => {
  const { hito } = m.datos.popularidad, n = famaDe(m);
  if (hito <= a.datos.popularidad.hito || protagonista(m).fallecimiento) return null;
  const de = motivosFama(m, yo(m)).sort((x, y) => y[1] - x[1]).map(([t]) => t.toLowerCase());
  return {
    tema: 'Redes y fama', titulo: hito === 1 ? 'Ya eres famos@'.replace('@', protagonista(m).sexo === 'hombre' ? 'o' : 'a') : 'Te conoce todo el mundo', frase: hito === 2 ? 'Salir a por el pan te lleva el doble de tiempo.' : 'Te han pedido una foto. Has mirado detrás de ti por si era a otra persona.', lugar: 'escenario', gente: [yo(m)],
    datos: [['Fama', `⭐ ${n} de 100`], ...(de.length ? [['Te la da', enLista(de)] as [string, string]] : []), ...(a.datos.popularidad.hito < 1 ? [['Se te abre', 'El edificio Fama y las citas con gente famosa'] as [string, string]] : [])],
  };
};
/** Lo que haces como persona famosa: qué ha pasado con tu fama y qué te han pagado. */
const escaparate: Mira = (a, m) => {
  const clave = a.anio === m.anio && Object.keys(m.datos.energia.veces).find((k) => k.startsWith('fama:') && m.datos.energia.veces[k]! > (a.datos.energia.veces[k] ?? 0)), rumor = a.anio === m.anio && a.datos.fama.rumor && !m.datos.fama.rumor;
  const texto = escritoDesde(a, m).map((e) => e.texto).join(' ');
  if (!(clave || rumor) || !texto || m.datos.popularidad.hito > a.datos.popularidad.hito) return null;
  const cual = clave ? clave.slice(5) : '', antes = famaDe(a), n = famaDe(m), titulo = rumor ? 'El rumor' : cual === 'campana' ? 'Tu campaña' : cual in PRODUCTOS ? PRODUCTOS[cual as TipoProducto].nombre : ACTOS_FAMA[cual as IdActo].nombre;
  const lugar: NombreLugar = rumor ? 'movil' : cual === 'tele' ? 'plato' : cual === 'solidario' ? 'comedor' : cual === 'autografos' || cual === 'libro' || cual in PRODUCTOS ? 'tienda' : cual === 'campana' ? 'ciudad' : 'gala';
  return { tema: 'Redes y fama', titulo, frase: texto, lugar, gente: [yo(m)], gesto: n > antes ? 'bien' : n < antes ? 'triste' : 'bien', datos: [['Ahora tienes', `⭐ ${describirFama(n)}, ${n} de 100`]] };
};
/** Le das una casa a alguien. */
const casaRegalada: Mira = (a, m) => {
  const v = a.anio === m.anio && (m.datos.energia.veces['casa:regalar'] ?? 0) > (a.datos.energia.veces['casa:regalar'] ?? 0) && a.datos.viviendas.tuyas.find((x) => !m.datos.viviendas.tuyas.some((y) => y.id === x.id)), e = v && escritoDesde(a, m).find((x) => x.personas?.length), id = e && e.personas![0]!;
  if (!v || !id || !m.personas[id]) return null;
  return { tema: esMiPareja(m, id) ? 'Amor' : esFamilia(m, id) ? 'Familia' : 'Amistad', titulo: `Una casa para ${m.personas[id].nombre}`, frase: e.texto, lugar: 'casa', casa: v, gente: [yo(m), id], gesto: 'bien', datos: [['Para', mayuscula(tuPersona(m, id))], ['Vuestra relación', `${Math.round(vinculoCon(a, id)?.cercania ?? 0)} → ${Math.round(vinculoCon(m, id)?.cercania ?? 0)}`]] };
};
/** Cómo ha acabado el partido que acabas de jugar. */
const partido: Mira = (a, m) => {
  const at = m.datos.atleta, x = at.partidos?.at(-1), antes = a.datos.atleta.partidos ?? [];
  if (!x || !at.deporte || !x.jugadas.length || antes.some((y) => y.anio === x.anio && y.frase === x.frase && y.nota === x.nota && y.marca === x.marca) || (antes.length === at.partidos!.length && antes.at(-1)?.frase === x.frase)) return null;
  const deporte = at.deporte, carrera = x.tipo === 'prueba' || (/º$/.test(x.marca)), puesto = carrera ? parseInt(x.marca, 10) : x.gana ? 1 : 2, confianza = Math.round((at.equipo?.confianza ?? 0) - (a.datos.atleta.equipo?.confianza ?? 0)), veces = deporte === 'futbol' || deporte === 'rugby' || deporte === 'baloncesto';
  return {
    tema: 'Deporte', titulo: carrera ? `Terminas ${puesto}.º` : x.gana === null ? 'Empate' : x.gana ? (x.grande ? '¡Campeones!'.replace('Campeones', deportePorId(deporte).formato === 'equipo' ? 'Campeones' : 'Has ganado') : 'Victoria') : 'Derrota', frase: x.frase, lugar: 'estadio', gente: [yo(m)], partido: { deporte, lista: x.jugadas, bien: carrera ? puesto <= 3 : x.gana !== false, puesto },
    datos: [['Dónde', x.nombre], ...(carrera ? [] : [['Resultado', x.marca] as [string, string]]), ['Tu nota', nota(x.nota)], ...(veces && x.goles ? [[deporte === 'futbol' ? 'Goles tuyos' : 'Puntos tuyos', String(x.goles)] as [string, string]] : []), ...(x.pases ? [['Pases de gol', String(x.pases)] as [string, string]] : []), ...(confianza && at.equipo?.clubId === a.datos.atleta.equipo?.clubId ? [['Confianza del entrenador', `${confianza > 0 ? '+' : '−'}${Math.abs(confianza)}`] as [string, string]] : [])],
  };
};
const temporada: Mira = (a, m) => {
  const f = m.datos.atleta.fin, antes = a.datos.atleta.fin;
  if (!f || antes?.anio === f.anio || titulos(a, m)) return null;
  const suyo = equipoEscolar(a) ?? equipoEscolar(m), e = a.datos.atleta.equipo ?? m.datos.atleta.equipo, club = suyo ? camisetaDe(m, suyo.centro) : e?.clubId ? clubPorId(m, e.clubId) : undefined;
  return { tema: 'Deporte', titulo: f.titulo, frase: f.texto, lugar: 'estadio', gente: [yo(m)], ...(club && { club }), ...(f.como === 'segundo' ? { copa: 'plata' as const } : f.como === 'campeon' ? { copa: 'oro' as const } : {}), ...(f.como === 'descenso' ? { gesto: 'triste' as const } : f.como && f.como !== 'fin' ? { gesto: 'bien' as const } : {}), datos: f.datos };
};
/** Un premio de lotería de los que cambian el mes, o la vida. */
const loteria: Mira = (a, m) => {
  const juega = m.datos.loteria, compra = juega.ganado > a.datos.loteria.ganado && juega.ultimo ? juega.ultimo.premios.map((n, i) => ({ n, ...PREMIOS[i]! })).filter((x) => x.n && x.importe >= 200) : [];
  if (compra.length) return { tema: 'Dinero', titulo: '¡Te ha tocado la lotería!', frase: compra[0]!.importe >= 10_000 ? 'Has mirado el boleto siete veces. Es tu número.' : 'No te cambia la vida, pero alegra el día.', lugar: 'salon', gente: [yo(m)], datos: [...compra.slice(0, 3).map((x): [string, string] => [x.nombre, x.n > 1 ? `${x.n} boletos` : enMoneda(m, x.importe)]), ['Has ganado', enMoneda(m, totalPremios(juega.ultimo!.premios))], ['Ahora tienes', enMoneda(m, m.datos.dinero.efectivo)]] };
  const cobrado = (x: Mundo) => x.datos.dinero.registro.filter((r) => r.concepto === 'Lotería' && r.anio >= a.anio), n = cobrado(m).slice(cobrado(a).length)[0];
  return !!n && { tema: 'Dinero', titulo: '¡Te ha tocado la lotería!', frase: n.importe > 50_000 ? 'Tu número. El primer premio.' : 'Ha caído una pedrea en tu décimo.', lugar: 'salon', gente: [yo(m)], datos: [['Has ganado', enMoneda(m, n.importe)], ['Ahora tienes', enMoneda(m, m.datos.dinero.efectivo)]] };
};

/** Con tu país: el debut y cada torneo que juegas. */
const seleccion: Mira = (a, m) => {
  const s = m.datos.atleta.seleccion, antes = a.datos.atleta.seleccion, deporte = m.datos.atleta.deporte;
  if (!s?.pais || !deporte || m.datos.atleta.dopaje?.sancion) return null;
  const nuevos = s.torneos.filter((t) => t.anio === m.anio && !antes?.torneos.some((x) => x.anio === t.anio && x.id === t.id)), t = nuevos.find((x) => x.medalla) ?? nuevos.at(-1);
  const pais = nombreEquipo(s.pais, deporte, t?.id), club: VistaClub = { id: `sel-${s.pais}`, nombre: pais, colores: coloresSeleccion(s.pais), deporte };
  if (t) return {
    tema: 'Deporte', titulo: `${t.nombre} de ${t.anio}`, lugar: 'estadio', gente: [yo(m)], club,
    frase: t.gana ? (t.marcas.length > 1 ? 'Habéis ganado el torneo. En tu país ya hay gente en las fuentes.' : 'Has ganado el oro. Te han puesto el himno y no has parado de llorar.') : t.medalla ? 'Te vuelves a casa con una medalla.' : 'Has competido con tu país.',
    datos: [['Con', pais], ['Resultado', t.puesto], ...(t.marcas.length ? [['Lo último', t.marcas.at(-1)!] as [string, string]] : []), ...(s.partidos ? [['Partidos con la selección', String(s.partidos)] as [string, string]] : [])],
  };
  if (!s.absoluta || antes?.absoluta) return null;
  return { tema: 'Deporte', titulo: `Debutas con ${pais}`, frase: 'Te han dado la camiseta con tu nombre. La has olido y todo.', lugar: 'estadio', gente: [yo(m)], club, datos: [['Deporte', deportePorId(deporte).nombre], ['Año', String(m.anio)]] };
};
/** Lo que pasa después de cada decisión sobre el dopaje. */
const dopaje: Mira = (a, m) => {
  const s = m.datos.atleta.dopaje?.sancion, nueva = !!s && a.datos.atleta.dopaje?.sancion?.desde !== s.desde, decidido = a.datos.sucesos.pendiente?.origen === 'dopaje' && a.datos.sucesos.pendiente.sucesoId !== 'oferta' && m.datos.sucesos.pendiente?.sucesoId !== 'chantaje';
  if (!nueva && !decidido) return null;
  const texto = escritoDesde(a, m).filter((x) => x.importante && /dopa|control|prueba|pagad|confesa|contado|investigación/i.test(x.texto)).at(-1)?.texto;
  if (!texto) return null;
  return { tema: 'Deporte', titulo: nueva ? 'Sanción por dopaje' : 'Te has librado', frase: texto, lugar: nueva ? 'despacho' : 'hospital', gente: [yo(m)], datos: nueva ? [['Sin competir', s.hasta === null ? 'Para siempre' : `${anios(s.hasta - s.desde)}, hasta ${s.hasta}`], ['Veces que te han pillado', String(m.datos.atleta.dopaje!.positivos)]] : [] };
};

const trabajo: Mira = (a, m) => {
  const e = m.datos.trabajo.empleo, antes = a.datos.trabajo.empleo;
  if (!e || (antes && antes.oficio === e.oficio && antes.empresa === e.empresa && antes.puesto >= e.puesto)) return null;
  // Lo del club o el escaño ya tiene su propio cuadro.
  if (e.oficio === 'politico' || m.datos.atleta.equipo?.tipo === 'pro' || (e.jornada === 'verano' && antes)) return null;
  const sube = !!antes && antes.oficio === e.oficio && antes.empresa === e.empresa, puesto = nombrePuesto(e.oficio, e.puesto, protagonista(m)), cobra = (x: typeof e) => x.sueldo * FRACCION[x.jornada];
  return {
    tema: 'Trabajo', titulo: puesto, frase: sube ? 'Te han ascendido. Hay más gente mirando tu mesa.' : antes ? 'Cambias de trabajo.' : m.datos.trabajo.historial.length ? 'Tienes un trabajo nuevo.' : 'Tienes tu primer trabajo.', lugar: 'oficina', gente: [yo(m)],
    datos: [['Empresa', e.empresa], ['Contrato', oficioPorId(e.oficio).oposicion ? 'Plaza fija' : e.fijo ? 'Indefinido' : 'Temporal'], ['Jornada', JORNADA[e.jornada]], ['Sueldo al año', enMoneda(m, cobra(e))], ...(sube && cobra(e) > cobra(antes!) ? [['Subida', `+${enMoneda(m, cobra(e) - cobra(antes!))}`] as [string, string]] : [])],
  };
};

const hijos: Mira = (a, m) => {
  const habia = new Set(hijosDe(a, yo(a)).map((h) => h.id)), todos = hijosDe(m, yo(m)), nuevos = todos.filter((h) => !habia.has(h.id) && !m.datos.apellidos?.porNombrar.includes(h.id)); // Los recién nacidos tienen su propio cuadro.
  if (!nuevos.length) return null;
  const h = nuevos[0]!, edad = edadDe(m, h), otro = h.progenitores.find((id) => id !== yo(m)), nombres = enLista(nuevos.map((x) => x.nombre));
  return {
    tema: 'Familia', titulo: nuevos.length > 1 ? nombres : `${h.nombre}`, lugar: 'bebe', gente: [yo(m), ...nuevos.map((x) => x.id)],
    frase: edad > 0 ? 'Ya sois familia.' : nuevos.length > 1 ? 'Han nacido. Hay que comprar de todo, y dos veces.' : h.sexo === 'mujer' ? 'Ha nacido tu hija.' : 'Ha nacido tu hijo.',
    datos: [['Apellidos', h.apellidos], ...(edad > 0 ? [['Edad', enAnios(edad)] as [string, string]] : [['Año', String(m.anio)] as [string, string]]), ...(otro && m.personas[otro] ? [[m.personas[otro]!.sexo === 'mujer' ? 'Madre' : 'Padre', m.personas[otro]!.nombre] as [string, string]] : []), ['Hijos que tienes', String(todos.filter((x) => !x.fallecimiento).length)]],
  };
};

const boda: Mira = (a, m) => {
  const x = m.datos.herencias.matrimonio;
  // Si es de la Casa, tiene su propio cuadro.
  if (!x || esReal(m) || a.datos.herencias.matrimonio?.con === x.con || !m.personas[x.con]) return null;
  const p = m.personas[x.con]!, junto = m.datos.parejas.find((q) => q.hasta === null && [q.a, q.b].includes(x.con) && [q.a, q.b].includes(yo(m)));
  return { tema: 'Amor', titulo: `Tu boda con ${p.nombre}`, frase: 'Os habéis dicho que sí.', lugar: 'boda', gente: [yo(m), x.con], datos: [['Os casáis en', String(m.anio)], ...(junto && junto.desde < m.anio ? [['Juntos desde', String(junto.desde)] as [string, string]] : []), ['Vuestro dinero', REGIMENES[x.regimen].nombre]] };
};

const casa: Mira = (a, m) => {
  const v = m.datos.viviendas.tuyas.find((x) => !a.datos.viviendas.tuyas.some((y) => y.id === x.id));
  if (!v) return null;
  return {
    tema: 'Dinero', titulo: v.heredada ? 'Una casa heredada' : a.datos.viviendas.tuyas.length ? 'Otra casa' : 'Tu primera casa', frase: v.heredada ? 'Ahora es tuya.' : 'Te han dado las llaves.', lugar: 'salon', casa: v, gente: [yo(m), ...(v.con && m.personas[v.con] ? [v.con] : [])],
    datos: [['Vivienda', `${CASAS[v.tipo].nombre}, ${v.metros} m²`], ['Dónde', `${ciudadPorId(v.ciudadId).nombre}, ${ZONAS[v.zona].nombre}`], ['Construida', m.anio > v.construida ? `Hace ${m.anio - v.construida} ${m.anio - v.construida === 1 ? 'año' : 'años'}` : 'Este año'], ...(v.heredada ? [] : [['Precio', enMoneda(m, v.compra)] as [string, string]]), ...(v.con && m.personas[v.con] ? [['A medias con', m.personas[v.con]!.nombre] as [string, string]] : []), ['Hipoteca', v.hipoteca ? `${enMoneda(m, v.hipoteca.cuota)} al año` : 'No tiene']],
  };
};
/** Poner una casa en alquiler o cambiarle el precio. */
const alquiler: Mira = (a, m) => {
  if (a.anio !== m.anio) return null;
  const v = m.datos.viviendas.tuyas.find((x) => { const y = a.datos.viviendas.tuyas.find((z) => z.id === x.id); return x.uso === 'alquilada' && y && (y.uso !== 'alquilada' || y.renta !== x.renta); });
  if (!v) return null;
  const antes = a.datos.viviendas.tuyas.find((x) => x.id === v.id)!, nueva = antes.uso !== 'alquilada', renta = rentaDe(m, v);
  return { tema: 'Dinero', titulo: nueva ? 'Casa en alquiler' : renta > rentaDe(a, antes) ? 'Subes el alquiler' : 'Bajas el alquiler', frase: m.datos.diario.at(-1)?.texto ?? '', lugar: 'portal', casa: v, gente: [yo(m)], datos: [['Casa', `${CASAS[v.tipo].nombre}, ${v.metros} m²`], ['Dónde', ciudadPorId(v.ciudadId).nombre], ['Precio', `${enMoneda(m, renta / 12)} al mes`], ['Alquilarla', facilidadAlquiler(m, v, renta)]] };
};
const coche: Mira = (a, m) => {
  const v = m.datos.bienes.vehiculos.find((x) => !a.datos.bienes.vehiculos.some((y) => y.id === x.id || medioDe(y.modelo) === medioDe(x.modelo)));
  if (!v) return null;
  return { tema: 'Dinero', titulo: vehiculoPorId(v.modelo).nombre, frase: { tierra: 'Tienes vehículo propio. Huele a libertad.', agua: 'Tienes barco propio. Solo falta ponerle rumbo.', aire: 'Tienes con qué volar. El cielo queda un poco más cerca.' }[medioDe(v.modelo)], lugar: 'coche', vehiculo: v.modelo, gente: [yo(m)], datos: [['Estado', v.edad ? `De segunda mano, ${anios(v.edad)}` : 'A estrenar']] };
};
const negocio: Mira = (a, m) => {
  const e = m.datos.empresas.tuyas.find((x) => !a.datos.empresas.tuyas.some((y) => y.id === x.id));
  return !!e && { tema: 'Dinero', titulo: e.nombre, frase: 'Abre tu negocio. La primera persona ha entrado a preguntar por otra tienda.', lugar: 'tienda', gente: [yo(m)], datos: [['Tipo', negocioPorId(e.tipo).nombre], ['Sede', ciudadPorId(e.ciudadId).nombre], ['Capital inicial', enMoneda(m, e.capital)], ...(e.socios.length ? [['Socios', String(e.socios.length)] as [string, string]] : [])] };
};
/** Cuando tus padres os llevan de viaje. */
const veraneo: Mira = (a, m) => {
  const v = m.datos.ocio.viajes.length > a.datos.ocio.viajes.length && m.datos.ocio.viajes.at(-1), p = protagonista(m), padres = v ? v.con.filter((x) => p.progenitores.includes(x)) : [], nueva = escritoDesde(a, m).find((e) => e.texto.startsWith('Has viajado'));
  if (!v || !nueva || !padres.length || edadDe(m, p) >= 18) return null;
  return { tema: 'Familia', titulo: `Viaje ${/^Has viajado (.+?)(?:,| con tus? |:)/.exec(nueva.texto)?.[1] ?? 'en familia'}`, frase: nueva.texto.split('. ').slice(1).join('. '), lugar: 'aeropuerto', gente: [yo(m), ...v.con.filter((x) => m.personas[x]).slice(0, 4)], datos: [['País', paisPorId(v.paisId).nombre], ['Días', String(v.dias)], ['Ha sido', NOTAS[v.nota ?? 3]!]] };
};
/** A quién has ido a ver en un viaje, y cómo os deja. */
const visita: Mira = (a, m) => {
  const p = a.datos.sucesos.pendiente, nueva = p?.origen === 'visitas' && m.datos.sucesos.pendiente?.origen !== 'visitas' && escritoDesde(a, m).find((e) => /^Has (aprovechado el viaje|estado en)/.test(e.texto));
  if (!p || !nueva) return null;
  const vista = nueva.texto.startsWith('Has aprovechado'), ids = (nueva.personas ?? []).filter((x) => m.personas[x] && vinculoCon(m, x));
  const datos = ids.flatMap((x): [string, string][] => { const n = Math.round(vinculoCon(m, x)!.cercania), d = n - Math.round(vinculoCon(a, x)?.cercania ?? n); return d ? [[nombreYQuien(m, x), `${n} (${d > 0 ? '+' : '−'}${Math.abs(d)})`]] : []; });
  return { tema: ids.some((x) => esFamilia(m, x) || esMiPareja(m, x)) ? 'Familia' : 'Amistad', titulo: vista ? 'De visita' : 'No has pasado a verles', frase: nueva.texto, lugar: vista ? 'comedor' : 'movil', gente: [yo(m), ...(vista ? ids.slice(0, 4) : [])], datos: datos.slice(0, 5) };
};
const pais: Mira = (a, m) => {
  const antes = protagonista(a), p = protagonista(m);
  return antes.paisId !== p.paisId && { tema: 'Un país nuevo', titulo: paisPorId(p.paisId).nombre, frase: 'Te vas a vivir a otro país.', lugar: 'aeropuerto', destino: destinoCiudad(p.ciudadId, p.paisId, m.anio), gente: [yo(m)], datos: [['Tu ciudad', ciudadPorId(p.ciudadId).nombre], ['Vienes de', `${ciudadPorId(antes.ciudadId).nombre}, ${paisPorId(antes.paisId).nombre}`], ['Llegas con', enAnios(edadDe(m, p))]] };
};
/** Pedir la nacionalidad de un país y lo que contestan. */
const nacional: Mira = (a, m) => {
  const antes = a.datos.residencia, d = m.datos.residencia, frase = escritoDesde(a, m).findLast((e) => /nacionalidad/.test(e.texto))?.texto;
  if (!frase) return null;
  const base = { tema: 'Un país nuevo' as Tema, frase, lugar: 'despacho' as NombreLugar, gente: [yo(m)] }, nueva = d.nacionalidades.find((x) => !antes.nacionalidades.includes(x));
  if (nueva) return { ...base, titulo: `Eres de ${paisPorId(nueva).nombre}`, lugar: 'atril', datos: [['Tus nacionalidades', enLista(d.nacionalidades.map((x) => paisPorId(x).nombre))]] };
  if (d.tramite && !antes.tramite) return { ...base, titulo: 'Papeles presentados', datos: [['País', paisPorId(d.tramite.paisId).nombre], ['Contestan en', String(d.tramite.responden)]] };
  if (d.suspenso && (d.suspenso.anio !== antes.suspenso?.anio || d.suspenso.paisId !== antes.suspenso.paisId) && d.suspenso.anio === m.anio) return { ...base, titulo: 'No has aprobado el examen', lugar: 'aula', datos: [['País', paisPorId(d.suspenso.paisId).nombre], ['Puedes volver', 'El año que viene']] };
  return antes.tramite && !d.tramite ? { ...base, titulo: 'Te quedas como estabas', datos: [['País', paisPorId(antes.tramite.paisId).nombre]] } : null;
};
/** Un examen de conducir, de barco o de avión. */
const examen: Mira = (a, m) => {
  const antes = a.datos.bienes, d = m.datos.bienes, hecho = (Object.keys(d.examen) as Carnet[]).find((c) => d.examen[c] === m.anio && antes.examen[c] !== m.anio);
  if (!hecho) return null;
  const bien = d.carnets.includes(hecho), frase = escritoDesde(a, m).findLast((e) => /aprobado|suspendido/.test(e.texto))?.texto ?? '';
  return { tema: 'La vida', titulo: bien ? 'Tienes el carnet' : 'Has suspendido', frase, lugar: 'coche', gente: [yo(m)], datos: [['Examen', CARNETS[hecho].nombre], ...(bien ? [] : [['Puedes volver', 'El año que viene'] as [string, string]])] };
};
/** Presentarse a una oferta de trabajo: si quieren verte o no. */
const candidatura: Mira = (a, m) => {
  const antes = a.datos.trabajo, d = m.datos.trabajo;
  const busco = a.anio === m.anio && d.busco && !d.busco.curriculum && d.busco.oficio !== antes.busco?.oficio ? d.busco.oficio : null, texto = m.datos.diario.at(-1)?.texto;
  if (busco && texto) return { tema: 'Trabajo', titulo: 'Este año no hay nada', frase: texto, lugar: 'oficina', gente: [yo(m)], datos: [['Buscabas', nombrePuesto(busco, 0, protagonista(m))], ['El año que viene', 'Te avisaremos si sale algo']] };
  if (a.anio !== m.anio || d.empleo !== antes.empleo && d.empleo?.empresa !== antes.empleo?.empresa || (d.solicitudes <= antes.solicitudes && d.entrevistas <= antes.entrevistas)) return null;
  if (d.enMano && !antes.enMano) return null;
  const nueva = escritoDesde(a, m).at(-1), o = antes.ofertas.find((x) => { const y = d.ofertas.find((z) => z.id === x.id); return !y || y.llaman !== x.llaman; });
  if (!nueva || !o) return null;
  const llaman = d.ofertas.some((x) => x.id === o.id && x.llaman), puesto = nombrePuesto(o.oficio, o.puesto, protagonista(m));
  return { tema: 'Trabajo', titulo: llaman ? 'Quieren conocerte' : 'No te cogen', frase: nueva.texto, lugar: 'oficina', gente: [yo(m)], datos: [['Puesto', puesto], ['Empresa', o.empresa]] };
};
const urnas: Mira = (a, m) => {
  const n = m.datos.politica.noche, antes = a.datos.politica.noche;
  if (!n || (antes?.anio === n.anio && antes.puesto === n.puesto)) return null;
  const cual = nombrePuesto('politico', n.puesto, protagonista(m)).toLowerCase(), f = n.filas.find((x) => x.id === m.datos.politica.partidoId), sitio = n.filas.indexOf(f!) + 1;
  return { tema: 'Política', titulo: 'Noche electoral', frase: n.pacto ? 'Nadie tiene mayoría. En la sede nadie se quita el abrigo.' : n.ganas ? `Han salido los números: serás ${cual}. En la sede ha saltado hasta quien venía a arreglar la máquina del café.` : 'Los números no han salido. Alguien ha apagado la música sin que se lo pidieran.', lugar: 'atril', gente: [yo(m)], gesto: n.pacto ? 'sorpresa' : n.ganas ? 'bien' : 'triste', urnas: { noche: n, mio: m.datos.politica.partidoId }, datos: f ? [['Tu partido', `${sitio}.º, con el ${f.voto.toLocaleString('es-ES')} %`]] : [] };
};
const cargo: Mira = (a, m) => {
  const c = m.datos.politica.cargos.length > a.datos.politica.cargos.length && m.datos.politica.cargos.at(-1);
  if (!c || c.hasta !== null) return null;
  const partido = m.datos.partidos.lista.find((p) => p.id === m.datos.politica.partidoId), e = m.datos.trabajo.empleo;
  return { tema: 'Política', titulo: nombrePuesto('politico', c.puesto, protagonista(m)), frase: 'Ocupas un cargo nuevo. Ya hay quien te pide una foto y quien te pide cuentas.', lugar: 'atril', gente: [yo(m)], datos: [...(partido ? [['Partido', partido.nombre] as [string, string]] : []), ['Desde', String(c.desde)], ...(e?.oficio === 'politico' ? [['Sueldo al año', enMoneda(m, e.sueldo)] as [string, string]] : [])] };
};
const NACE_DE = { salvo: 'Sin un rasguño', leve: 'Con una herida leve', grave: 'Con una herida grave', retirada: 'Antes de tiempo', evacuado: 'En helicóptero' } as Record<string, string>;
/** Volver de la guerra: los tuyos, en la estación. */
const vuelta: Mira = (a, m) => {
  const s = m.datos.ejercito.actual, g = s?.guerras?.at(-1);
  if (!g || g.como === 'muerto' || (a.datos.ejercito.actual?.guerras?.length ?? 0) >= s!.guerras!.length) return null;
  const pareja = parejaActual(m, yo(m)), con = pareja ? [elOtro(pareja, yo(m))] : [], suyos = [...con, ...hijosDe(m, yo(m)).filter((h) => !h.fallecimiento).map((h) => h.id), ...sangreDe(protagonista(m)).filter((id) => m.personas[id] && !m.personas[id]!.fallecimiento)].slice(0, 3), medalla = s!.medallas.length > (a.datos.ejercito.actual?.medallas.length ?? 0) ? s!.medallas.at(-1) : undefined;
  return { tema: 'Trabajo', titulo: 'Has vuelto a casa', frase: g.como === 'salvo' ? 'Tu unidad está a salvo, y tú también.' : g.como === 'retirada' ? 'Habéis dado la vuelta a tiempo. Estáis todos.' : 'Has vuelto, que es lo que pedían todos.', lugar: 'aeropuerto', gente: [yo(m), ...suyos], datos: [['La guerra', `Entre ${g.a} y ${g.b}`], ['Cómo vuelves', NACE_DE[g.como]!], ...(medalla ? [['Te han dado', medalla.nombre] as [string, string]] : [])] };
};
/** Cumplir una misión del espacio, o la última de una historia larga. */
const regreso: Mira = (a, m) => {
  const c = m.datos.misiones?.carrera, h = c?.hechas.at(-1), f = h && misionEspecial(h.id);
  if (!c || !h || !f || c.hechas.length <= (a.datos.misiones?.carrera?.hechas.length ?? 0) || !h.salio) return null;
  const final = HISTORIAS[c.de].misiones.at(-1) === h.id;
  return { tema: 'Trabajo', titulo: h.id === 'marte' && h.salio === 2 ? 'Has pisado Marte' : final ? `El final de ${HISTORIAS[c.de].nombre}` : c.de === 'astronauta' ? (h.id === 'desierto' ? 'Se abre la puerta' : 'De vuelta en la Tierra') : 'Misión cumplida', frase: h.salio === 2 ? f.bien : f.regular, lugar: c.de === 'astronauta' ? 'nave' : 'ciudad', gente: [yo(m)], datos: [['Misión', f.nombre], ['Cómo ha salido', h.salio === 2 ? 'Muy bien' : 'Regular'], ['Misiones cumplidas', String(c.hechas.filter((x) => x.salio).length)]] };
};
const enReal = (m: Mundo, ...ids: string[]) => Object.fromEntries(ids.filter((id) => esReal(m, id) && (m.personas[id]?.sexo === 'mujer' || (reinas(m) && id === yo(m)))).map((id) => [id, reinas(m) && id === yo(m) ? 'corona' as const : 'tiara' as const]));
/** La corona llega, y la corona se deja. */
const trono: Mira = (a, m) => {
  const ra = a.datos.realeza, r = m.datos.realeza, c = r.casa ?? ra.casa, p = protagonista(m);
  if (!c || a.protagonistaId !== m.protagonistaId || p.fallecimiento) return null;
  const suya = r.casa && parejaActual(m, p.id), con = suya ? elOtro(suya, p.id) : null, pais = paisPorId(c.paisId).nombre;
  if (ra.reinas === null && r.reinas !== null) return { tema: 'Palacio', titulo: 'Tu coronación', frase: `Ya eres ${tituloReal(m)!.toLowerCase()}. La corona pesa más de lo que parece en las fotos.`, lugar: 'palacio', gente: [p.id, ...(con ? [con] : [])], coronas: enReal(m, p.id, ...(con ? [con] : [])), gesto: 'bien', datos: [['Reinas en', pais], ['Casa', c.nombre], ['Edad', enAnios(edadDe(m, p))], ['Lo que te quieren', `${Math.round(r.popularidad)} de 100`]] };
  if (ra.reinas === null || r.reinas !== null) return null;
  const anios = m.anio - ra.reinas, sigue = r.casa ? sucesion(m)[0] : undefined;
  return { tema: 'Palacio', titulo: r.casa ? 'Dejas la corona' : 'El país ya no tiene corona', frase: escritoDesde(a, m).map((e) => e.texto).find((x) => /abdica|corona|reina/i.test(x)) ?? 'Se cierra una puerta muy alta.', lugar: 'palacio', gente: [p.id, ...(sigue && 'id' in sigue && m.datos.aspecto[sigue.id] ? [sigue.id] : [])], coronas: sigue && 'id' in sigue ? { [sigue.id]: 'corona' } : {}, datos: [['Has reinado', anios < 1 ? 'Menos de un año' : enAnios(anios)], ...(sigue ? [['Ahora reina', 'id' in sigue ? m.personas[sigue.id]!.nombre : sigue.nombre] as [string, string]] : []), ['Lo que te quieren', `${Math.round((r.casa ? r : ra).popularidad)} de 100`]] };
};
/** Se casa alguien de la Casa, tú o quien sea de los tuyos. */
const bodaReal: Mira = (a, m) => {
  const c = m.datos.realeza.casa;
  if (!c || !esReal(m)) return null;
  const nueva = m.datos.parejas.find((x) => x.hasta === null && x.tipo === 'matrimonio' && (deSangre(m, x.a) || deSangre(m, x.b)) && a.datos.parejas.some((y) => y.a === x.a && y.b === x.b && y.tipo !== 'matrimonio')), tuya = nueva && [nueva.a, nueva.b].includes(yo(m));
  if (!nueva || (!tuya && !vinculoCon(m, nueva.a) && !vinculoCon(m, nueva.b))) return null;
  const [p, q] = tuya ? [yo(m), elOtro(nueva, yo(m))] : deSangre(m, nueva.a) ? [nueva.a, nueva.b] : [nueva.b, nueva.a], uno = m.personas[p], otro = m.personas[q];
  if (!uno || !otro || !m.datos.aspecto[p] || !m.datos.aspecto[q]) return null;
  return { tema: 'Palacio', titulo: tuya ? `Tu boda real con ${otro.nombre}` : `Se casan ${uno.nombre} y ${otro.nombre}`, frase: tuya ? 'Han retransmitido la boda en directo, y hay tazas con vuestras caras.' : 'La boda se ha visto en todo el país. Tú has llorado en la segunda canción.', lugar: 'boda', gente: [p, q], coronas: enReal(m, p, q), gesto: 'bien', datos: [['Casa', c.nombre], ['Se han casado en', String(m.anio)], ['Desde hoy', `${otro.nombre} es de la familia`], ['Lo que te quieren', `${Math.round(m.datos.realeza.popularidad)} de 100`]].map((x) => (tuya && !deSangre(m, yo(m)) && x[0] === 'Desde hoy' ? ['Desde hoy', 'Eres de la familia real'] : x)) as [string, string][] };
};
/** Cómo acaba la noche de la gala. */
const noche: Mira = (a, m) => {
  const u = m.datos.gala?.ultima;
  if (!u || (a.datos.gala?.ultima && a.datos.gala.ultima.anio === u.anio)) return null;
  const con = u.personaId && m.personas[u.personaId] ? u.personaId : null;
  return { tema: u.fin === 'propia' || u.fin === 'realeza' ? 'Palacio' : con ? 'Amistad' : 'Ocio', titulo: u.titulo, frase: u.frase.trim(), lugar: u.fin === 'casa' ? 'dormitorio' : 'gala', gente: [yo(m), ...(con ? [con] : [])], ...(u.fin === 'realeza' && con && { coronas: { [con]: 'tiara' as const } }), ...(u.fin !== 'ridiculo' && u.fin !== 'casa' && { gesto: 'bien' as const }), datos: u.datos };
};
const jubilacion: Mira = (a, m) => {
  const j = m.datos.trabajo.jubilacion;
  if (!j || a.datos.trabajo.jubilacion) return null;
  return { tema: 'Trabajo', titulo: j.incapacidad ? 'Dejas de trabajar' : 'La jubilación', frase: j.incapacidad ? 'Tu salud no te permite seguir, y cobrarás una pensión.' : 'Hoy no suena el despertador. Mañana tampoco.', lugar: 'huerto', gente: [yo(m)], datos: [['Pensión al año', enMoneda(m, j.pension)], ['Años trabajados', String(m.datos.trabajo.cotizados)], ['Edad', enAnios(edadDe(m, protagonista(m)))]] };
};
const condena: Mira = (a, m) => {
  const c = m.datos.justicia.condena;
  if (!c || a.datos.justicia.condena) return null;
  return { tema: 'Justicia', titulo: c.centro === 'menores' ? 'Un centro de menores' : 'Entras en prisión', frase: 'La sentencia es firme.', lugar: 'celda', gente: [yo(m)], datos: [['Motivo', DELITOS.find((x) => x.id === c.delito)?.nombre ?? 'Un delito'], ['Condena', anios(c.hasta - c.desde)], ['Sales en', String(c.hasta)]] };
};

/** Alguien pasa a ser de tus mejores amigos. */
const mejores: Mira = (a, m) => {
  const id = Object.keys(m.datos.vinculos.con).find((x) => m.datos.vinculos.con[x]!.mejor === m.anio && a.datos.vinculos.con[x] && a.datos.vinculos.con[x]!.mejor === undefined);
  if (!id || !m.personas[id]) return null;
  const p = m.personas[id]!, mujeres = protagonista(m).sexo === 'mujer' && p.sexo === 'mujer', v = m.datos.vinculos.con[id]!, otro = mejoresAmigos(m).find((x) => x !== id);
  return { tema: 'Amistad', titulo: `Sois mejores ${mujeres ? 'amigas' : 'amigos'}`, frase: escritoDesde(a, m).filter((e) => e.personas?.includes(id)).map((e) => e.texto).join(' '), lugar: 'parque', gente: [yo(m), id], datos: [['Os conocéis desde', String(v.desde)], ['Vuestra relación', `${Math.round(a.datos.vinculos.con[id]!.cercania)} → ${Math.round(v.cercania)}`], ...(otro ? [['Junto a', m.personas[otro]!.nombre] as [string, string]] : [])] };
};
/** Alguien pasa a ser amigo tuyo, se lo hayas pedido o haya salido solo. */
const amistad: Mira = (a, m) => {
  const ahora = m.datos.vinculos.con, antes = a.datos.vinculos.con, nuevos = Object.keys(ahora).filter((id) => {
    const v = ahora[id]!, x = antes[id];
    if (v.cercania < AMIGO || !m.personas[id] || m.personas[id]!.fallecimiento || grupoDe(m, id) !== 'amistad' || esMiPareja(a, id)) return false;
    return x ? x.cercania < AMIGO && (x.maxima < AMIGO || x.fin !== undefined) : !a.datos.pasado.gente[id] || v.maxima < AMIGO + 8;
  });
  if (!nuevos.length) return null;
  const id = nuevos[0]!, p = m.personas[id]!, v = ahora[id]!, vuelve = (antes[id]?.maxima ?? 0) >= AMIGO, texto = escritoDesde(a, m).filter((e) => e.personas?.includes(id)).map((e) => e.texto).join(' '), mujeres = protagonista(m).sexo === 'mujer' && nuevos.every((x) => m.personas[x]!.sexo === 'mujer');
  return {
    tema: 'Amistad', titulo: `${vuelve ? 'Volvéis a ser' : 'Ya sois'} ${mujeres ? 'amigas' : 'amigos'}`, frase: texto || (nuevos.length > 1 ? 'De un buen plan salen buenas amistades.' : `${p.nombre} y tú os habéis hecho ${mujeres ? 'amigas' : 'amigos'}.`), lugar: 'parque', gente: [yo(m), ...nuevos.slice(0, 4)],
    datos: nuevos.length > 1 ? [['Desde hoy', enLista(nuevos.map((x) => m.personas[x]!.nombre))]] : [[mujeres ? 'Tu amiga' : p.sexo === 'mujer' ? 'Tu amiga' : 'Tu amigo', `${p.nombre}, ${enAnios(edadDe(m, p))}`], ...(v.desde < m.anio ? [['Os conocéis desde', String(v.desde)] as [string, string]] : []), ['Vuestra relación', `${Math.round(v.cercania)} de 100`]],
  };
};
/** Un hijo empieza la universidad, y la pagas tú. */
const carrera: Mira = (a, m) => {
  const id = Object.keys(m.datos.campus?.de ?? {}).find((x) => a.datos.campus?.de[x]?.titulo !== m.datos.campus!.de[x]!.titulo), p = id && m.personas[id];
  if (!id || !p) return null;
  const x = m.datos.campus!.de[id]!, dura = x.hasta - m.anio;
  return { tema: 'Educación', titulo: `${p.nombre} va a la universidad`, frase: escritoDesde(a, m).find((e) => e.personas?.includes(id))?.texto ?? 'Empieza una etapa nueva.', lugar: 'aula', gente: [yo(m), id], datos: [['Estudia', tituloPorId(x.titulo).nombre], ['Durante', anios(dura)], ['Pagas al año', enMoneda(m, x.coste)], ['Vuestra relación', `${Math.round(vinculoCon(m, id)?.cercania ?? 0)} de 100`]] };
};
/** Una red te cierra la cuenta por tener seguidores comprados. */
const cuentaCerrada: Mira = (a, m) => {
  const c = m.datos.redes.cuentas.find((x) => x.baneada === m.anio && !a.datos.redes.cuentas.find((y) => y.red === x.red)?.baneada), antes = c && a.datos.redes.cuentas.find((y) => y.red === c.red);
  if (!c || !antes) return null;
  const f = FICHAS_RED[c.red];
  return { tema: 'Redes y fama', titulo: `${f.nombre} te ha cerrado la cuenta`, frase: `Han descubierto que comprabas ${f.publico}. Podrás abrir otra desde cero el año que viene.`, lugar: 'movil', gente: [yo(m)], datos: [['Cuenta', `@${c.usuario}`], ['Has perdido', `${antes.seguidores.toLocaleString('es-ES', { useGrouping: 'always' } as Intl.NumberFormatOptions)} ${f.publico}`], ['La tenías desde', String(c.desde)]] };
};

/** Cómo te ha ido en una competición académica, ganes o no. */
const academica: Mira = (a, m) => {
  const x = m.datos.formacion.competicion;
  if (!x || a.datos.formacion.competicion?.anio === x.anio) return null;
  const f = COMPETICION[x.puesto];
  return { tema: 'Educación', titulo: f.titulo, frase: x.texto, lugar: x.puesto === 'oro' || x.puesto === 'plata' || x.puesto === 'bronce' ? 'escenario' : 'aula', gente: [yo(m)], datos: [['Competición', x.nombre], [x.puesto === 'oro' || x.puesto === 'plata' || x.puesto === 'bronce' ? 'Resultado' : 'Has llegado a', f.puesto]] };
};

/** Lo que sacas de una afición: un cuadro, un torneo, unas clases. */
const fruto: Mira = (a, m) => {
  if (a.anio !== m.anio) return null;
  const clave = Object.keys(m.datos.energia.veces).find((k) => k.startsWith('fruto:') && m.datos.energia.veces[k]! > (a.datos.energia.veces[k] ?? 0));
  if (!clave) return null;
  const [, aficion, id] = clave.split(':') as [string, string, string], x = FRUTOS[aficion]!.find((y) => y.id === id)!, dinero = Math.round(m.datos.dinero.efectivo - a.datos.dinero.efectivo), primera = (m.datos.ocio.frutos?.length ?? 0) > (a.datos.ocio.frutos?.length ?? 0);
  return { tema: aficionPorId(aficion).grupo === 'Arte' ? 'Arte' : aficionPorId(aficion).grupo === 'Cuerpo' ? 'Deporte' : 'Ocio', titulo: x.nombre, frase: m.datos.diario.at(-1)?.texto ?? '', lugar: x.lugar as NombreLugar, gente: [yo(m)], datos: [['Afición', aficionPorId(aficion).nombre], ...(primera ? [['Es', 'La primera vez que te sale'] as [string, string]] : []), ...(dinero ? [[dinero > 0 ? 'Ganas' : 'Te cuesta', enMoneda(m, Math.abs(dinero))] as [string, string]] : [])] };
};
/** Cómo has quedado después de operarte, y cuánto ha cambiado tu apariencia. */
const quirofano: Mira = (a, m) => {
  const x = m.datos.identidad.operaciones.at(-1);
  if (!x?.cambia || m.datos.identidad.operaciones.length === a.datos.identidad.operaciones.length) return null;
  const [era, es] = x.cambia, va = es - era;
  return {
    tema: 'La vida', titulo: x.bien ? 'Ha quedado muy bien' : 'No ha quedado como querías', frase: escritoDesde(a, m).at(-1)?.texto ?? '', lugar: 'hospital', gente: [yo(m)], gesto: x.bien ? 'bien' : 'triste',
    datos: [['Operación', CIRUGIAS.find((c) => c.id === x.id)?.nombre ?? 'Cirugía estética'], ['Tu apariencia', `${va > 0 ? 'Sube' : va < 0 ? 'Baja' : 'Sigue igual'}${va ? ` ${Math.abs(va)}` : ''}: de ${era} a ${es}`]],
  };
};
/** Con quién vas en el patio. */
const patio: Mira = (a, m) => {
  const g = m.datos.colegio?.grupo, antes = a.datos.colegio?.grupo, intento = (m.datos.energia.veces['colegio:grupo'] ?? 0) > (a.datos.energia.veces['colegio:grupo'] ?? 0) && a.anio === m.anio;
  if (g && (g.id !== antes?.id || g.desde !== antes.desde)) return { tema: 'Amistad', titulo: `Ya vas con ${GRUPOS_CLASE[g.id].con}`, frase: GRUPOS_CLASE[g.id].entra, lugar: 'columpios', gente: [yo(m), ...g.gente.filter((id) => m.personas[id])], datos: [['Tu grupo', GRUPOS_CLASE[g.id].nombre], ['Son', enLista(g.gente.map((id) => m.personas[id]!.nombre))]] };
  return intento ? { tema: 'Amistad', titulo: 'Esta vez no ha podido ser', frase: m.datos.diario.at(-1)?.texto ?? '', lugar: 'columpios', gente: [yo(m)], datos: [] } : null;
};

/** Un examen de cinturón: el que te atan o el que tendrá que esperar. */
const cinturon: Mira = (a, m) => {
  if (a.anio !== m.anio) return null;
  const id = Object.keys(CINTURONES).find((x) => (m.datos.energia.veces[`cinturon:${x}`] ?? 0) > (a.datos.energia.veces[`cinturon:${x}`] ?? 0));
  if (!id) return null;
  const f = CINTURONES[id]!, era = cinturonDe(a, id)!, es = cinturonDe(m, id)!, bien = es.grado !== era.grado || es.dan !== era.dan, arte = aficionPorId(id).nombre, frase = escritoDesde(a, m).at(-1)?.texto ?? '';
  return bien
    ? { tema: 'Deporte', titulo: es.dan ? `${es.dan}.º dan de ${arte.toLowerCase()}` : `${f.pieza} ${es.ahora.nombre}`, frase, lugar: 'gimnasio', gente: [yo(m)], gesto: 'bien', estampa: dibujoCinturon(f.pieza, es.ahora.nombre), datos: [['Arte marcial', arte], ['Antes', era.nombre], ['El siguiente', mayuscula(es.siguiente)]] }
    : { tema: 'Deporte', titulo: 'Has suspendido el examen', frase, lugar: 'gimnasio', gente: [yo(m)], gesto: 'triste', datos: [['Arte marcial', arte], ['Te examinabas de', mayuscula(era.siguiente)], ['Podrás repetirlo', String(m.anio + 1)]] };
};
/** Tu carrera de artista: un escalón nuevo, un cuadro recién pintado o uno que cambia de manos. */
const pintor: Mira = (a, m) => {
  const d = m.datos.escena.pintor, x = a.datos.escena.pintor, frase = escritoDesde(a, m).map((e) => e.texto).join(' ');
  if (d.escalon > x.escalon) return { tema: 'Arte', titulo: `Ya eres artista ${nombreEscalon(m, d.escalon).toLowerCase()}`, frase: escritoDesde(a, m).at(-1)?.texto ?? '', lugar: 'taller', gente: [yo(m)], gesto: 'bien', estampa: (['puesto', 'caballete', 'celebrar', 'museo'] as const)[d.escalon]!, datos: [['Un cuadro tuyo vale ahora', enMoneda(m, redondo(valorMedio(m)))], ['Te ven en', ESCALONES[d.escalon]!.donde]] };
  if (a.anio !== m.anio) return null;
  const pared = paredDe(m), pide = d.pedido && (d.pedido.anio !== x.pedido?.anio || d.pedido.quien !== x.pedido.quien) ? d.pedido : null;
  if ((pared && !paredDe(a)) || pide) return { tema: 'Arte', titulo: pared ? 'Tienes un mural por pintar' : 'Te han dicho que no', frase, lugar: 'taller', gente: [yo(m)], ...(pared && { gesto: 'bien' as const }), estampa: 'paleta', datos: [[pide ? 'Se lo has pedido a' : 'Te lo encarga', clienteMural((pared ?? pide)!.quien).nombre], ...(pared ? [['Puedes pintarlo hasta', `${pared.hasta}`]] as [string, string][] : [['Podrás volver a pedírselo', 'El año que viene']] as [string, string][])] };
  if (pared?.opciones?.length === 1 && (paredDe(a)?.opciones?.length ?? 0) > 1) return { tema: 'Arte', titulo: 'Ya tienes la idea', frase, lugar: 'taller', gente: [yo(m)], gesto: 'bien', estampa: 'paleta', datos: [['Vas a pintar', pared.opciones[0]!.que], ['Estilo', pared.opciones[0]!.genero], ['Puedes pintarlo hasta', `${pared.hasta}`]] };
  const nuevo = d.cuadros.find((c) => !x.cuadros.some((y) => y.id === c.id));
  if (nuevo) return { tema: 'Arte', titulo: `«${nuevo.titulo}»`, frase, lugar: 'taller', gente: [yo(m)], pintura: nuevo, datos: [['Tema', nuevo.tema], ['Crítica', `${nuevo.critica} de 100`], ['Te ofrecen', enMoneda(m, ofertaDe(m, nuevo))]] };
  if (d.exposiciones !== x.exposiciones) return null;
  const otro = d.cuadros.find((c) => { const y = x.cuadros.find((z) => z.id === c.id); return y && (!!y.vendido !== !!c.vendido || !!y.guardado !== !!c.guardado); });
  return otro ? { tema: 'Arte', titulo: otro.vendido ? 'Has vendido un cuadro' : otro.guardado ? 'Este se queda en casa' : 'Vuelve a estar a la venta', frase, lugar: 'taller', gente: [yo(m)], pintura: otro, datos: [['Título', otro.titulo], ...(otro.vendido ? [['Te han pagado', enMoneda(m, ofertaDe(a, otro))] as [string, string], ['Tu nombre en el arte', `${Math.round(x.nombre)} → ${Math.round(d.nombre)}`] as [string, string]] : [])] } : null;
};

const MIRADAS: Mira[] = [(a, m) => recuerdo(a, m), visita, (a, m) => perdida(a, m), (a, m) => depresion(a, m), (a, m) => adios(a, m), cinturon, pintor, vuelta, regreso, trono, bodaReal, noche, alquiler, quirofano, escaparate, casaRegalada, fruto, patio, loteria, condena, cuentaCerrada, academica, hijos, boda, dopaje, partido, acceso, equipo, seleccion, titulos, temporada, fama, urnas, cargo, estudios, trabajo, candidatura, nacional, examen, jubilacion, veraneo, pais, casa, negocio, coche, carrera, mejores, amistad];

/** Dónde se ve cada cosa que haces con alguien. */
const DONDE: Record<string, NombreLugar> = {
  llamada: 'movil', cocinar: 'cocina', desayuno: 'cocina', partida: 'juegos', jugar: 'juegos', ejercicio: 'gimnasio', tomaralgo: 'bar', vuelta: 'calle', paseo: 'parque', parque: 'columpios', cinejuntos: 'ciudad', cine: 'ciudad', comerfuera: 'restaurante',
  cena: 'restaurante', cita: 'restaurante', aniversario: 'restaurante', compras: 'tienda', regalar: 'tienda', concierto: 'escenario', excursion: 'campo', escapada: 'hotel', viajehijo: 'aeropuerto', cuento: 'dormitorio', estudios: 'aula', aprender: 'taller', ensenar: 'taller',
  regalo: 'taller', aficion: 'taller', plan: 'parque', foto: 'parque', cuidar: 'hospital', casarse: 'restaurante', acto: 'escenario', broma: 'calle', ignorar: 'movil', bloquear: 'movil', desbloquear: 'movil', intimidad: 'dormitorio', intimidadSin: 'dormitorio', salir: 'bar', amistad: 'parque', mejoramigo: 'parque', finamistad: 'parque',
};
const PLAN_CON: Record<Cuadrilla, [titulo: string, tema: Tema, lugar: NombreLugar]> = { amigos: ['Un día con los tuyos', 'Amistad', 'parque'], familia: ['Un día en familia', 'Familia', 'comedor'], clase: ['Plan con toda la clase', 'Amistad', 'parque'], trabajo: ['Plan con el equipo', 'Trabajo', 'restaurante'] };

/** Qué le has dado: algo tuyo, que ya no tienes, o algo que acabas de comprar. */
function loRegalado(a: Mundo, m: Mundo): { cosa: string | null; coste: number } {
  const mio = a.datos.bienes.objetos.find((o) => !m.datos.bienes.objetos.some((x) => x.id === o.id));
  if (mio) return { cosa: objetoPorId(mio.ficha).nombre, coste: 0 };
  const cosa = escritoDesde(a, m).map((e) => /: ([^.]+)\. /.exec(e.texto)?.[1]).find(Boolean) ?? null;
  return { cosa: cosa && mayuscula(cosa), coste: Math.round(a.datos.dinero.efectivo - m.datos.dinero.efectivo) };
}
/** Cada cosa que haces con alguien se cuenta en su cuadro. Lo que se acaba de hacer es lo que ha subido en la cuenta del año. */
const trato: Mira = (a, m) => {
  if (a.anio !== m.anio) return null;
  const antes = a.datos.energia.veces, clave = Object.keys(m.datos.energia.veces).find((k) => /^(con|regalo|pedir|dar|prestar|vecino|tumba|reencontrar|quedar|conocer)\b/.test(k) && m.datos.energia.veces[k]! > (antes[k] ?? 0));
  const nuevas = escritoDesde(a, m);
  if (!clave || !nuevas.length) return null;
  const [que, x = '', y = ''] = clave.split(':'), frase = nuevas.map((e) => e.texto).join(' '), preso = !!m.datos.justicia.condena;
  if (que === 'quedar') {
    const [titulo, tema, lugar] = PLAN_CON[x as Cuadrilla], gente = cuadrilla(a, x as Cuadrilla), mejor = gente.filter((id) => (vinculoCon(m, id)?.cercania ?? 0) > (vinculoCon(a, id)?.cercania ?? 0)).length;
    return { tema, titulo, frase, lugar, gente: [yo(m), ...gente.filter((id) => m.personas[id]).slice(0, 4)], datos: [['Habéis estado', `${gente.length + 1} personas`], ['Os lleváis mejor', mejor === gente.length ? 'Con todos' : `Con ${mejor} de ${gente.length}`], ...(x === 'familia' || x === 'amigos' ? gente.filter((id) => m.personas[id] && vinculoCon(m, id) && vinculoCon(a, id)).slice(0, 5).map((id): [string, string] => [m.personas[id]!.nombre, `${Math.round(vinculoCon(a, id)!.cercania)} → ${Math.round(vinculoCon(m, id)!.cercania)} de 100`]) : [])] };
  }
  const id = que === 'vecino' ? y : que === 'conocer' ? nuevas.flatMap((e) => e.personas ?? [])[0] : x, p = id ? m.personas[id] : undefined;
  if (que === 'conocer') return { tema: 'Amistad', titulo: p ? `Conoces a ${p.nombre}` : 'Hoy no ha habido suerte', frase, lugar: 'bar', gente: [yo(m), ...(p ? [p.id] : [])], datos: p ? [['Edad', enAnios(edadDe(m, p))], ['Se dedica a', ocupacionDe(m, p.id) ?? 'Nada, de momento']] : [] };
  if (!p) return que === 'reencontrar' ? { tema: 'Amistad', titulo: 'Alguien de antes', frase, lugar: 'movil', gente: [yo(m)], datos: [] } : null;
  const v = vinculoCon(m, p.id), va = vinculoCon(a, p.id), ahora = Math.round(v?.cercania ?? 0), era = Math.round(va?.cercania ?? 0), quien = mayuscula(tuPersona(m, p.id));
  const tema: Tema = que === 'tumba' ? 'La vida' : que === 'vecino' ? 'Vecinos' : ['pedir', 'dar', 'prestar'].includes(que!) ? 'Dinero' : esMiPareja(m, p.id) || esMiPareja(a, p.id) ? 'Amor' : esFamilia(m, p.id) ? 'Familia' : 'Amistad';
  const relacion: [string, string][] = v && !p.fallecimiento ? [['Vuestra relación', `${ahora > era ? 'Mejora' : ahora < era ? 'Empeora' : 'Sigue igual'}: ${ahora} de 100`]] : [];
  const base = { tema, frase, gente: [yo(m), p.id] };
  // La pelea aún no ha pasado: falta elegir cómo.
  if (que === 'con' && y === 'pelearse') return null;
  if (que === 'con' && y === 'intimidad' && !esMiPareja(a, p.id) && a.datos.romance.tuya?.con !== p.id) return { ...base, tema: 'Amor', titulo: ahora < era ? 'Te dice que no' : 'Un rollo', lugar: ahora < era ? 'bar' : 'dormitorio', datos: [['Con', quien], ...relacion] };
  if (que === 'con') return { ...base, titulo: ACCIONES.find((f) => f.id === y)?.nombre ?? PASOS[y] ?? quien, lugar: preso ? 'rejas' : DONDE[y] ?? 'salon', datos: [['Con', quien], ...relacion] };
  if (que === 'regalo') { const { cosa, coste } = loRegalado(a, m); return { ...base, tema: esMiPareja(m, p.id) ? 'Amor' : esFamilia(m, p.id) ? 'Familia' : 'Amistad', titulo: 'Un regalo', lugar: 'salon', datos: [['Para', quien], ...(cosa ? [['Le das', cosa] as [string, string]] : []), ...(coste ? [['Te ha costado', enMoneda(m, coste)] as [string, string]] : []), ...relacion] }; }
  if (que === 'vecino') return { ...base, titulo: ACCIONES_VECINO[x as keyof typeof ACCIONES_VECINO].nombre, lugar: 'portal', datos: [['Con', quien], ...relacion] };
  if (que === 'tumba') return { ...base, titulo: `Has ido a ver a ${p.nombre}`, lugar: 'parque', datos: [] };
  if (que === 'reencontrar') return { ...base, titulo: 'Os volvéis a ver', lugar: 'bar', datos: [['Con', quien], ...relacion] };
  // El dinero: lo que ha cambiado de manos y si hay que devolverlo.
  const importe = Math.abs(m.datos.dinero.efectivo - a.datos.dinero.efectivo), deuda = m.datos.dinero.prestamos.length > a.datos.dinero.prestamos.length;
  const titulo = que === 'dar' ? 'Un regalo' : que === 'prestar' ? 'Le dejas dinero' : !importe ? 'Te dice que no' : deuda ? 'Te lo presta' : 'Te lo da';
  return { ...base, titulo, lugar: 'salon', datos: [['Con', quien], ...(importe ? [['Cantidad', enMoneda(m, importe)], ['Hay que devolverlo', que === 'pedir' ? (deuda ? 'Sí, en cuatro años' : 'No, es un regalo') : que === 'prestar' ? 'Sí, te lo ha prometido' : 'No, es un regalo']] as [string, string][] : []), ...relacion] };
};

/** Salir a dar una vuelta, a navegar o a volar. */
const paseo: Mira = (a, m) => {
  if (a.anio !== m.anio) return null;
  const clave = Object.keys(m.datos.energia.veces).find((k) => k.startsWith('paseo:') && m.datos.energia.veces[k]! > (a.datos.energia.veces[k] ?? 0)), v = clave && m.datos.bienes.vehiculos.find((x) => x.id === Number(clave.split(':')[1])), nueva = escritoDesde(a, m)[0];
  if (!v || !nueva) return null;
  const con = nueva.personas?.[0], ahora = con && Math.round(vinculoCon(m, con)?.cercania ?? 0);
  return { tema: !con ? 'La vida' : esMiPareja(m, con) ? 'Amor' : esFamilia(m, con) ? 'Familia' : 'Amistad', titulo: { tierra: 'Una vuelta', agua: 'Un día en el mar', aire: 'Un rato en el aire' }[medioDe(v.modelo)], frase: nueva.texto, lugar: 'coche', vehiculo: v.modelo, gente: [yo(m), ...(con ? [con] : [])], datos: con ? [['Con', mayuscula(tuPersona(m, con))], ['Vuestra relación', `${ahora} de 100`]] : [] };
};

const popularidadExacta = (x: Mundo) => x.datos.popularidad.de[x.protagonistaId] ?? 0;
/** Cada cosa que publicas en tus redes, y cada episodio de tu pódcast. */
const publicacion: Mira = (a, m) => {
  if (a.anio !== m.anio) return null;
  const nuevas = escritoDesde(a, m);
  const c = m.datos.redes.cuentas.find((x) => x.total.publicaciones > (a.datos.redes.cuentas.find((y) => y.red === x.red)?.total.publicaciones ?? x.total.publicaciones)), p = c?.publicaciones[0];
  if (c && p) {
    const f = formatoDe(c.red, p.formato), con = p.con ? nuevas.flatMap((e) => e.personas ?? []).find((id) => m.personas[id]?.nombre === p.con) : undefined, tema = TEMAS_RED[p.tema].nombre.toLowerCase();
    const que = f.titulo ? `«${p.titulo}»` : `${f.nombre} de ${tema}`;
    const como = p.viral ? 'No paran de llegar avisos al móvil.' : p.polemica ? 'Hay mucha gente enfadada en las respuestas.' : p.marca ? `Lo ha pagado ${p.marca}.` : p.sevan > p.llegan ? 'Esta vez no ha gustado.' : p.llegan > c.seguidores * 0.05 ? 'Ha gustado mucho.' : 'Ha ido como de costumbre.';
    return { tema: 'Redes y fama', titulo: tituloDe(p), frase: `${que}, en ${FICHAS_RED[c.red].nombre}. ${como}`, lugar: 'movil', gente: [yo(m), ...(con ? [con] : [])], datos: cifrasDe(m, c.red, p) };
  }
  const pide = Object.keys(m.datos.energia.veces).find((k) => /^redes:(verificar|monetizar):/.test(k) && m.datos.energia.veces[k]! > (a.datos.energia.veces[k] ?? 0));
  if (pide) {
    const [, que, id] = pide.split(':'), red = id as keyof typeof FICHAS_RED, cuenta = m.datos.redes.cuentas.find((x) => x.red === red)!, si = que === 'verificar' ? !!cuenta.verificada : cuenta.monetiza === true, texto = nuevas.at(-1)?.texto ?? '';
    return { tema: 'Redes y fama', titulo: que === 'verificar' ? (si ? 'Cuenta verificada' : 'Ups, no se puede verificar tu cuenta') : si ? 'Monetización aprobada' : 'Monetización rechazada', frase: que === 'verificar' && !si ? 'Han revisado tu perfil y de momento no te dan la insignia. No dicen por qué.' : texto, lugar: 'movil', gente: [yo(m)], datos: [['Red', FICHAS_RED[red].nombre], ['Cuenta', `@${cuenta.usuario}`], [mayuscula(FICHAS_RED[red].publico), cuenta.seguidores.toLocaleString('es-ES', { useGrouping: 'always' } as Intl.NumberFormatOptions)], ...(si ? que === 'verificar' && popularidadExacta(m) > popularidadExacta(a) && !famaDe(m) ? [['Tu fama', 'Te conoce más gente'] as [string, string]] : [] : [['Puedes volver a pedirla', 'El año que viene'] as [string, string]])] };
  }
  const pod = m.datos.podcast?.actual, antes = a.datos.podcast?.actual, e = pod?.ultimos.at(-1);
  if (!pod || !antes || !e || pod.episodios <= antes.episodios) return null;
  const nueva = nuevas.find((x) => x.texto.startsWith('Nuevo episodio')), n = (x: number) => x.toLocaleString('es-ES', { useGrouping: 'always' } as Intl.NumberFormatOptions), va = pod.oyentes - antes.oyentes;
  return { tema: 'Redes y fama', titulo: 'Nuevo episodio', frase: nueva?.texto ?? `Ya se puede escuchar en «${pod.nombre}».`, lugar: 'movil', gente: [yo(m), ...(nueva?.personas ?? []).filter((id) => m.personas[id])], datos: [['Lo han escuchado', n(e.oyentes)], ['Oyentes fijos', `${n(pod.oyentes)} (${va < 0 ? '−' : '+'}${n(Math.abs(va))})`], ...(e.ingresos ? [['Has ganado', enMoneda(m, e.ingresos)] as [string, string]] : [])] };
};

/** Muere alguien tuyo: cuánto te quita y por qué. */
const perdida: Mira = (a, m) => {
  const d = dueloDe(m), muertes = (d?.penas ?? []).filter((x) => m.personas[x.id] && !a.personas[x.id]?.fallecimiento && a.personas[x.id]).sort((x, y) => y.pena - x.pena), peor = muertes[0];
  if (!d || !peor || (peor.pena < 3 && !esFamilia(m, peor.id))) return null;
  const p = m.personas[peor.id]!, c = Math.round(vinculoCon(m, p.id)?.cercania ?? 0), que = etiqueta(m, p.id), otros = muertes.slice(1);
  const porque = c >= 80 ? 'estabais muy unidos' : c >= 50 ? 'os queríais' : c >= 25 ? 'no teníais mucha relación' : 'apenas teníais trato';
  return {
    tema: esFamilia(m, p.id) ? 'Familia' : esMiPareja(a, p.id) ? 'Amor' : 'Amistad', titulo: /^(madre|padre)$/.test(que) ? `Ha muerto tu ${que}` : `Ha muerto ${p.nombre}`, lugar: 'despedida', gesto: 'triste',
    frase: escritoDesde(a, m).find((e) => e.personas?.includes(p.id) && e.texto.includes('ha fallecido'))?.texto ?? 'Hoy toca despedirse.', gente: [yo(m), ...presentes(m, p.id).slice(0, 2)],
    datos: [['Era', `Tu ${que}`], ['Vuestra relación', `${c} de 100`], ['Tu felicidad', `−${peor.pena}, porque ${porque}`], ...otros.map((x) => [`También ha muerto ${m.personas[x.id]!.nombre}`, `−${x.pena} de felicidad`] as [string, string]), ...(d.meses > 0 ? [['El duelo', `Durará ${d.meses > 24 ? 'unos tres años' : d.meses > 12 ? 'unos dos años' : 'más o menos un año'}; tu gente y la terapia lo acortan`] as [string, string]] : [])],
  };
};

/** Has caído en una depresión: con su causa. */
const depresion: Mira = (a, m) => {
  const tiene = (x: Mundo) => expediente(x, yo(x)).activas.some((d) => d.id === 'depresion' && d.detectada);
  if (!tiene(m) || tiene(a)) return null;
  return { tema: 'Salud', titulo: 'Tienes depresión', frase: 'Llevas meses sin ganas de nada, ni de lo que antes te gustaba. Se sale, y no hace falta hacerlo a solas.', lugar: 'hospital', gente: [yo(m)], gesto: 'triste', datos: [['Por qué', causaDepresion(m)], ['Tu felicidad', `${felicidadDe(a, yo(m))} de 100`], ['Se trata con', enfermedadPorId('depresion').tratamiento]] };
};

/** Te llevas un recuerdo de los que no se venden. */
const recuerdo: Mira = (a, m) => {
  const o = m.datos.bienes.objetos.find((x) => objetoPorId(x.ficha).grupo === 'Recuerdos' && !a.datos.bienes.objetos.some((y) => y.id === x.id));
  if (!o) return null;
  const f = objetoPorId(o.ficha), corona = f.id === 'r-corona', nueva = escritoDesde(a, m).filter((e) => !corona || /del baile/.test(e.texto)).at(-1);
  return {
    tema: corona ? 'Educación' : 'La vida', titulo: corona ? (protagonista(m).sexo === 'hombre' ? 'Rey del baile' : 'Reina del baile') : f.nombre, frase: nueva?.texto ?? 'Desde hoy tiene sitio en tu casa.', lugar: 'salon', gente: [yo(m)], objeto: f.id,
    datos: [['Es', f.detalle!], ...(o.de ? [['Era de', o.de] as [string, string]] : []), ['Años en familia', String(aniosEnFamilia(m, o))], ['Se guarda en', 'Patrimonio']],
  };
};

/** Se va una mascota, y se dice cuánto lo notas. */
const adios: Mira = (a, m) => {
  const era = a.datos.mascotas.tuyas.find((x) => !m.datos.mascotas.tuyas.some((y) => y.id === x.id)), r = m.datos.mascotas.recordadas.at(-1);
  if (!era || !r || r.nombre !== era.nombre || m.datos.mascotas.recordadas.length === a.datos.mascotas.recordadas.length && a.datos.mascotas.recordadas.at(-1)?.nombre === r.nombre) return null;
  const texto = escritoDesde(a, m).find((e) => e.texto.includes(era.nombre) && /Ha muerto|Adiós a/.test(e.texto))?.texto ?? '', pena = r.pena ?? 0;
  const cuanto = pena >= 11 ? 'la querías muchísimo' : pena >= 6 ? 'le tenías mucho cariño' : pena >= 3 ? 'te habías acostumbrado a su compañía' : '';
  return {
    tema: 'Mascotas', titulo: era.especie === 'peces' ? `Adiós a ${era.nombre}` : `Ha muerto ${era.nombre}`, frase: texto.replace(/^[^.]*\.\s*/, '') || texto, lugar: 'parque', gente: [], animal: [era.especie, era.raza ?? ''],
    datos: [['Era', `Tu ${ESPECIES[era.especie].nombre.toLowerCase()}${era.raza ? `, ${era.raza.toLowerCase()}` : ''}`], ['Tenía', r.edad ? enAnios(r.edad) : 'Unos meses'], ...(pena ? [['Tu felicidad', `−${pena}${cuanto ? `, porque ${cuanto}` : ''}`] as [string, string]] : []), ...(r.nota ? [['Quien más lo nota', r.nota] as [string, string]] : [])],
  };
};

/** Dejar una vida a medias y seguir con la de un hijo. */
function relevo(a: Mundo, m: Mundo): Momento[] {
  const antes = protagonista(a), p = protagonista(m);
  if (a.semilla !== m.semilla || a.anio !== m.anio || antes.fallecimiento || !p.progenitores.includes(antes.id)) return [];
  return [{ tema: 'La vida', titulo: `Ahora eres ${p.nombre}`, frase: `${antes.nombre} sigue con su vida, y tú con la tuya.`, lugar: 'salon', gente: [p.id, antes.id], datos: [['Edad', enAnios(edadDe(m, p))], ['Vives en', nombreLugar(p.ciudadId)], ['Te dedicas a', ocupacionDe(a, p.id) ?? 'Crecer']] }];
}

const DE_VIAJE = new Set<NombreLugar>(['aeropuerto', 'hotel', 'playa', 'ciudad', 'campo', 'crucero']);
/** Si se acaba de viajar, el cuadro del viaje enseña adónde. */
function conDestino(a: Mundo, m: Mundo, lista: Momento[]): Momento[] {
  const v = viajeNuevo(a, m);
  return v ? lista.map((x) => (DE_VIAJE.has(x.lugar) && !x.destino && !x.objeto ? { ...x, lugar: v.crucero ? 'crucero' : x.lugar, destino: destinoDe(v) } : x)) : lista;
}

/** Lo importante que ha pasado entre un momento y el siguiente de la misma vida. */
export function momentosDe(antes: Mundo | null, despues: Mundo): Momento[] {
  if (antes && antes.protagonistaId !== despues.protagonistaId) return relevo(antes, despues);
  if (!antes || antes.semilla !== despues.semilla || despues.anio - antes.anio > 1 || despues.anio < antes.anio || protagonista(despues).fallecimiento) return [];
  const publicado = publicacion(antes, despues), grandes = [publicado, ...MIRADAS.map((mira) => mira(antes, despues))].filter((x) => !!x).slice(0, MAXIMO), pequeno = !grandes.length && (trato(antes, despues) || paseo(antes, despues));
  if (pequeno) return conDestino(antes, despues, [pequeno]);
  const diario = grandes.length ? null : corriente(antes, despues);
  return conDestino(antes, despues, diario ? [diario] : grandes);
}
