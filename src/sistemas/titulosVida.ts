/** El título con el que se recuerda una vida. Sale solo de lo que pasó: no guarda nada en la partida. */
import { paisesVisitados } from './viajes';
import { ciudadPorId } from '../datos/paises';
import { tituloPorId } from '../datos/titulos';
import { edadDe, protagonista } from '../motor/consultas';
import type { Mundo } from '../motor/tipos';
import { felicidadDe } from './animo';
import { reinas } from './corona';
import { patrimonioNeto } from './dinero';
import { hijosDe } from './parentesco';
import { popularidadDe } from './popularidad';
import { premiosDe } from './obras';
import { reputacionDe } from './reputacion';
import { segunGenero } from './textos';
import { renta } from './lugar';
import { audienciaDe } from './redes';

/** Lo que cuenta una vida entera, ya resumido. */
export interface Balance {
  edad: number; hijos: number; nietos: number; bodas: number; divorcios: number; amor: number; amigos: number; patrimonio: number; paises: number; vividos: number;
  libros: number; discos: number; peliculas: number; obras: number; premios: number; condenas: number; prision: number; golpes: number; empresas: number; mascotas: number; logros: number;
}
export function balanceDe(mundo: Mundo): Balance {
  const yo = protagonista(mundo), d = mundo.datos, hijos = hijosDe(mundo, yo.id), fin = yo.fallecimiento?.anio ?? mundo.anio;
  const mias = d.parejas.filter((x) => x.a === yo.id || x.b === yo.id), bodas = mias.filter((x) => x.tipo === 'matrimonio'), de = (artes: string[]) => d.obras.hechas.filter((o) => artes.includes(o.arte));
  return {
    edad: yo.fallecimiento?.edad ?? edadDe(mundo, yo), hijos: hijos.length, nietos: hijos.reduce((n, h) => n + hijosDe(mundo, h.id).length, 0),
    bodas: bodas.length, divorcios: bodas.filter((x) => x.fin === 'ruptura').length, amor: Math.max(0, ...mias.map((x) => (x.hasta ?? fin) - x.desde)),
    amigos: Object.entries(d.vinculos.con).filter(([id, v]) => v.cercania >= 45 && mundo.personas[id] && !mundo.personas[id]!.fallecimiento).length,
    patrimonio: patrimonioNeto(mundo), paises: paisesVisitados(mundo).size, vividos: new Set(d.residencia.historial.map((x) => ciudadPorId(x.ciudadId).paisId)).size,
    libros: de(['escritor']).length, discos: d.obras.hechas.filter((o) => o.arte === 'musico' && o.genero).length, peliculas: de(['actor', 'cineasta']).filter((o) => o.tipo !== 'anuncio').length, obras: d.obras.hechas.length, premios: premiosDe(mundo).length,
    condenas: d.justicia.historial.filter((x) => x.resultado !== 'absuelto').length, prision: d.justicia.historial.filter((x) => x.resultado === 'prision').reduce((n, x) => n + x.anios, 0), golpes: d.justicia.golpes,
    empresas: d.empresas.tuyas.length + d.empresas.pasadas.length, mascotas: d.mascotas.tuyas.length + d.mascotas.recordadas.length, logros: d.ocio.logros.length,
  };
}

export interface TituloVida { id: string; nombre: string; frase: string; pista: string }
interface Regla extends TituloVida { vale: (m: Mundo, b: Balance) => boolean }

const anios = (m: Mundo, oficios: string[]) => oficios.reduce((n, o) => n + (m.datos.trabajo.experiencia[o] ?? 0), 0);
const cargo = (m: Mundo, desde: number) => m.datos.politica.cargos.some((c) => c.puesto >= desde);
const rico = (m: Mundo, b: Balance, n: number) => b.patrimonio >= renta(m, n);
const pobreAlNacer = (m: Mundo) => ['dificultades', 'endeudada', 'desempleo'].includes(m.datos.cuna.origen ?? '');

/** De lo más raro a lo más corriente: manda la primera que se cumple. */
const REGLAS: Regla[] = [
  { id: 'corona', nombre: '[El rey|La reina] que dejó huella', frase: 'Llevó una corona y sobrevivió a los desfiles.', pista: 'Reina en un país', vale: (m) => reinas(m) },
  { id: 'gobierno', nombre: 'Al mando del país', frase: 'Gobernó. La mitad del país todavía discute si bien o mal.', pista: 'Llega a gobernar', vale: (m) => cargo(m, 5) },
  { id: 'leyenda', nombre: 'Una leyenda', frase: 'Los que nacieron después saben su nombre y no saben por qué.', pista: 'Gana varios grandes premios con tus obras', vale: (_, b) => b.premios >= 3 },
  { id: 'campeon', nombre: '[El campeón|La campeona]', frase: 'Levantó más copas que un camarero en Nochevieja.', pista: 'Gana muchos títulos en el deporte', vale: (m) => m.datos.atleta.palmares.length >= 5 },
  { id: 'ladron', nombre: 'Guante blanco', frase: 'Se llevó mucho y no se llevó ninguna condena.', pista: 'Vive al margen de la ley sin que te condenen', vale: (_, b) => b.golpes >= 8 && b.condenas === 0 },
  { id: 'rejas', nombre: 'Entre rejas', frase: 'Conoció más carceleros que vecinos.', pista: 'Pasa muchos años en prisión', vale: (_, b) => b.prision >= 12 },
  { id: 'magnate', nombre: '[El magnate|La magnate]', frase: 'Tenía empresas que ni recordaba tener.', pista: 'Levanta varias empresas y una fortuna', vale: (m, b) => b.empresas >= 3 && rico(m, b, 5_000_000) },
  { id: 'cero', nombre: 'De la nada', frase: 'Empezó contando monedas y acabó sin poder contarlas.', pista: 'Nace en una casa con apuros y hazte de oro', vale: (m, b) => pobreAlNacer(m) && rico(m, b, 1_500_000) },
  { id: 'fortuna', nombre: 'Una fortuna', frase: 'Nunca miró un precio. Tampoco hizo falta.', pista: 'Reúne muchísimo dinero', vale: (m, b) => rico(m, b, 8_000_000) },
  { id: 'estrella', nombre: 'Estrella de la pantalla', frase: 'Murió cien veces en el cine y solo una de verdad.', pista: 'Haz carrera en el cine y la tele', vale: (m, b) => b.peliculas >= 8 && popularidadDe(m) >= 45 },
  { id: 'voz', nombre: 'La voz de una generación', frase: 'Sus canciones siguen sonando en todas las bodas.', pista: 'Publica mucha música y hazte famoso', vale: (m, b) => b.discos >= 6 && popularidadDe(m) >= 45 },
  { id: 'pluma', nombre: 'Tinta en los dedos', frase: 'Dejó una estantería entera con su nombre en el lomo.', pista: 'Publica muchos libros', vale: (_, b) => b.libros >= 6 },
  { id: 'creador', nombre: '[El rey|La reina] de las redes', frase: 'Millones de personas sabían lo que desayunaba.', pista: 'Consigue millones de seguidores', vale: (m) => audienciaDe(m).total >= 2_000_000 },
  { id: 'famoso', nombre: 'Portada de revista', frase: 'Salir a por el pan le costaba dos horas.', pista: 'Muere siendo muy famoso', vale: (m) => popularidadDe(m) >= 60 },
  { id: 'galones', nombre: 'Con galones', frase: 'Hacía la cama con esquinas perfectas hasta en los hoteles.', pista: 'Dedica media vida al ejército', vale: (m) => [...m.datos.ejercito.antes.map((x) => x.hasta - x.desde), m.datos.ejercito.actual ? m.anio - m.datos.ejercito.actual.desde : 0].reduce((a, b) => a + b, 0) >= 18 },
  { id: 'politica', nombre: 'Animal político', frase: 'Estrechó tantas manos que se le quedó el gesto.', pista: 'Ocupa cargos públicos', vale: (m) => cargo(m, 1) },
  { id: 'deporte', nombre: 'Sangre de deportista', frase: 'Las rodillas se lo recordaron hasta el último día.', pista: 'Compite durante muchos años', vale: (m) => m.datos.atleta.historia.length >= 10 },
  { id: 'sabio', nombre: '[El sabio|La sabia]', frase: 'Sabía muchísimo de una cosa muy pequeña.', pista: 'Doctórate', vale: (m) => m.datos.estudios.logros.some((x) => !['primaria', 'eso', 'bach'].includes(x.id) && tituloPorId(x.id).nivel === 'doctorado') },
  { id: 'vidas', nombre: 'Salvó más vidas de las que contó', frase: 'Hay gente soplando velas gracias a sus guardias.', pista: 'Trabaja media vida cuidando enfermos', vale: (m) => anios(m, ['medico', 'enfermero', 'auxiliarEnfermeria', 'ambulancia', 'bombero']) >= 18 },
  { id: 'maestro', nombre: 'Tiza en las manos', frase: 'Medio barrio aprendió a leer con su letra.', pista: 'Dedica media vida a enseñar', vale: (m) => anios(m, ['maestro', 'profesor', 'profesorUniversidad', 'educadorInfantil']) >= 18 },
  { id: 'cien', nombre: 'Más de cien velas', frase: 'La tarta tuvo que cumplir la normativa de incendios.', pista: 'Llega a los cien años', vale: (_, b) => b.edad >= 100 },
  { id: 'ciudadano', nombre: 'Ciudadan[o|a] del mundo', frase: 'Deshizo la maleta en tantos países que dejó de deshacerla.', pista: 'Vive en tres países distintos', vale: (_, b) => b.vividos >= 3 },
  { id: 'viajero', nombre: 'Trotamundos', frase: 'Tenía más imanes que nevera.', pista: 'Viaja a muchos países', vale: (_, b) => b.paises >= 10 },
  { id: 'patriarca', nombre: 'Una mesa muy larga', frase: 'En Navidad había que cenar por turnos.', pista: 'Ten una familia enorme', vale: (_, b) => b.hijos >= 5 || b.hijos + b.nietos >= 11 },
  { id: 'bodas', nombre: 'Siempre dijo que sí', frase: 'Los del restaurante de bodas ya le hacían precio.', pista: 'Cásate tres veces', vale: (_, b) => b.bodas >= 3 },
  { id: 'arte', nombre: 'Alma de artista', frase: 'Vivió con pintura, tinta o purpurina en alguna parte.', pista: 'Crea muchas obras de cualquier arte', vale: (_, b) => b.obras >= 5 },
  { id: 'jefe', nombre: 'Con negocio propio', frase: 'Fue su jefe durante años y nunca se dio vacaciones.', pista: 'Lleva una empresa', vale: (_, b) => b.empresas >= 1 },
  { id: 'amor', nombre: 'Toda una vida juntos', frase: 'Discutieron por el mando a distancia hasta el final.', pista: 'Pasa cincuenta años con la misma persona', vale: (_, b) => b.amor >= 50 },
  { id: 'zoo', nombre: 'Arca de Noé', frase: 'En su sofá nunca hubo sitio para sentarse.', pista: 'Ten muchas mascotas', vale: (_, b) => b.mascotas >= 7 },
  { id: 'problemas', nombre: 'Amig[o|a] de los problemas', frase: 'El juez le llamaba por su nombre de pila.', pista: 'Acumula condenas', vale: (_, b) => b.condenas >= 2 },
  { id: 'pronto', nombre: 'Una luz muy breve', frase: 'Se fue antes de tiempo. Nadie de los suyos lo ha olvidado.', pista: 'Una vida que se acaba demasiado pronto', vale: (_, b) => b.edad < 18 },
  { id: 'joven', nombre: 'Se fue a media canción', frase: 'Quedaron planes sin hacer y mucha gente que los recuerda.', pista: 'Una vida corta', vale: (_, b) => b.edad < 40 },
  { id: 'deudas', nombre: 'Lo pago mañana', frase: 'Dejó recuerdos imborrables, sobre todo en el banco.', pista: 'Muere con deudas', vale: (m, b) => b.patrimonio < -renta(m, 8000) },
  { id: 'buena', nombre: 'Gente buena', frase: 'El día del entierro no cabía nadie más.', pista: 'Que todo el mundo hable bien de ti', vale: (m) => reputacionDe(m) >= 80 },
  { id: 'villano', nombre: 'Mala fama', frase: 'Al entierro fueron tres personas, y una se había equivocado de sala.', pista: 'Que nadie hable bien de ti', vale: (m) => reputacionDe(m) <= 18 },
  { id: 'amigos', nombre: 'Alma de la fiesta', frase: 'Nunca aprendió a despedirse en menos de una hora.', pista: 'Muere con muchos amigos cerca', vale: (_, b) => b.amigos >= 16 },
  { id: 'aficiones', nombre: 'Mil aficiones', frase: 'Tenía un armario para cada una.', pista: 'Destaca en muchas aficiones', vale: (_, b) => b.logros >= 6 },
  { id: 'trabajo', nombre: 'Vivía en la oficina', frase: 'Dejó la mesa ordenada y tres correos sin contestar.', pista: 'Trabaja más de cuarenta años', vale: (m) => m.datos.trabajo.cotizados >= 41 },
  { id: 'nietos', nombre: '[El abuelo|La abuela] favorit[o|a]', frase: 'Siempre llevaba caramelos en algún bolsillo.', pista: 'Llega a mayor rodeado de nietos', vale: (_, b) => b.nietos >= 3 && b.edad >= 70 },
  { id: 'feliz', nombre: 'Se fue sonriendo', frase: 'Si se arrepintió de algo, no se le notó.', pista: 'Muere siendo muy feliz', vale: (m) => felicidadDe(m, m.protagonistaId) >= 82 },
  { id: 'solo', nombre: 'A su aire', frase: 'No le hizo falta pedir permiso ni compartir postre.', pista: 'Vive sin casarte ni tener hijos', vale: (_, b) => b.bodas === 0 && b.hijos === 0 && b.edad >= 60 },
  { id: 'rutina', nombre: 'Sin hacer ruido', frase: 'No salió en los periódicos. Salió en todas las fotos de casa.', pista: 'Una vida tranquila', vale: () => true },
];
export const TITULOS_VIDA: TituloVida[] = REGLAS;

/** Cómo se recuerda la vida que acaba de terminar. */
export function tituloDeVida(mundo: Mundo): TituloVida {
  const b = balanceDe(mundo), r = REGLAS.find((x) => x.vale(mundo, b))!, { sexo } = protagonista(mundo);
  return { id: r.id, nombre: segunGenero(r.nombre, sexo), frase: segunGenero(r.frase, sexo), pista: r.pista };
}
