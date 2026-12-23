import type { Ideologia } from '../politica';

/** Lo que cambia mientras una ley está en vigor. Cada sistema pregunta por lo suyo. */
export interface EfectoLey {
  /** Años de más para jubilarse. */
  jubilacion?: number;
  /** En tanto por uno. */
  minimo?: number;
  alquiler?: number;
  matricula?: number;
  hijos?: number;
  ayudas?: number;
  abrir?: number;
  /** Puntos cada año. */
  energia?: number;
  felicidad?: number;
  /** Cualquier pareja puede casarse. */
  boda?: number;
}
export interface FichaLey {
  id: string;
  /** Las del mismo asunto se sustituyen. */
  asunto: string;
  /** Quién suele aprobarla. */
  de: Ideologia[];
  /** Cómo se resume en la lista de lo que está en vigor. */
  nombre: string;
  titulo: string;
  texto: string;
  efecto: EfectoLey;
}
const ley = (id: string, asunto: string, de: Ideologia[], nombre: string, titulo: string, texto: string, efecto: EfectoLey): FichaLey => ({ id, asunto, de, nombre, titulo, texto, efecto });

/** Una ley dura hasta que otra del mismo asunto la cambia. No hay ninguna de impuestos: en el juego no existen (D-51). */
export const LEYES: FichaLey[] = [
  ley('jornada-corta', 'jornada', ['socialdemocracia', 'socialismo', 'ecologismo'], 'Jornada laboral más corta', 'Entra en vigor una jornada laboral más corta', 'Los viernes por la tarde los parques están llenos.', { energia: 4, felicidad: 0.5 }),
  ley('jornada-flexible', 'jornada', ['liberalismo', 'conservadurismo'], 'Horarios pactados con cada empresa', 'Cada empresa podrá pactar sus horarios', 'Hay quien entra a las seis y quien no ha vuelto a ver el amanecer.', { energia: -1 }),
  ley('minimo-sube', 'salario', ['socialdemocracia', 'socialismo'], 'Salario mínimo más alto', 'Sube el salario mínimo', 'Se nota en las casas donde más falta hacía.', { minimo: 0.1, felicidad: 0.2 }),
  ley('minimo-congela', 'salario', ['liberalismo', 'conservadurismo'], 'Salario mínimo congelado', 'El salario mínimo se congela', 'El gobierno dice que así habrá más contratos. Los sindicatos dicen otras cosas.', { minimo: -0.04 }),
  ley('jubilacion-sube', 'pensiones', ['liberalismo', 'conservadurismo', 'centrismo'], 'Jubilación un año más tarde', 'La edad de jubilación se retrasa un año', 'Muchos relojes de despedida tendrán que esperar en el cajón.', { jubilacion: 1, felicidad: -0.2 }),
  ley('jubilacion-baja', 'pensiones', ['socialismo', 'socialdemocracia'], 'Jubilación un año antes', 'La edad de jubilación se adelanta un año', 'Las obras de la ciudad ya tienen más público.', { jubilacion: -1, felicidad: 0.2 }),
  ley('alquiler-tope', 'vivienda', ['socialismo', 'socialdemocracia', 'ecologismo'], 'Límite al precio de los alquileres', 'Ponen un límite al precio de los alquileres', 'Lo celebran los inquilinos. Los caseros han pedido la palabra.', { alquiler: -0.12 }),
  ley('alquiler-libre', 'vivienda', ['liberalismo'], 'Alquileres sin límite de precio', 'Los alquileres quedan sin límite de precio', 'Hay más anuncios que antes, y con números más largos.', { alquiler: 0.07 }),
  ley('becas', 'universidad', ['socialdemocracia', 'socialismo', 'centrismo'], 'Universidad pública más barata', 'Bajan las matrículas de la universidad pública', 'Las colas de secretaría dan la vuelta al edificio.', { matricula: -0.45 }),
  ley('matriculas-suben', 'universidad', ['liberalismo', 'conservadurismo'], 'Matrículas universitarias más caras', 'Suben las matrículas de la universidad pública', 'Los estudiantes protestan con pancartas muy bien escritas.', { matricula: 0.3 }),
  ley('crianza', 'familia', ['conservadurismo', 'socialdemocracia', 'tradicionalismo'], 'Ayudas a la crianza', 'Nuevas ayudas para las familias con hijos', 'Pagan parte de la guardería y del comedor. Las lentejas siguen siendo lentejas.', { hijos: -0.18 }),
  ley('ayudas-suben', 'ayudas', ['socialismo', 'socialdemocracia', 'ecologismo'], 'Más ayudas para quien menos tiene', 'Se amplían las ayudas para quien no llega a fin de mes', 'El impreso tiene una página. Ha habido aplausos.', { ayudas: 0.15 }),
  ley('ayudas-bajan', 'ayudas', ['liberalismo', 'conservadurismo'], 'Ayudas sociales más ajustadas', 'Se recortan las ayudas sociales', 'Las asociaciones de barrio avisan de que tendrán que comprar más arroz.', { ayudas: -0.1 }),
  ley('abrir-facil', 'empresas', ['liberalismo', 'centrismo', 'regionalismo', 'conservadurismo'], 'Abrir un negocio cuesta menos', 'Abrir un negocio será más barato y más rápido', 'Una ventanilla en lugar de once. Las otras diez se han convertido en cafetería.', { abrir: -0.15 }),
  ley('abrir-dificil', 'empresas', ['tradicionalismo', 'socialismo'], 'Más requisitos para abrir un negocio', 'Más requisitos para abrir un negocio', 'El extintor necesita su propio extintor.', { abrir: 0.1 }),
  ley('patio-verde', 'verde', ['ecologismo', 'regionalismo'], 'Ciudades con más árboles', 'Las ciudades tendrán que plantar un árbol por habitante', 'Los perros han recibido la noticia con entusiasmo.', { felicidad: 0.3 }),
  ley('fiestas-protegidas', 'fiestas', ['tradicionalismo', 'regionalismo', 'conservadurismo'], 'Un festivo más al año', 'Habrá un festivo más al año', 'Ya se discute qué día se lo queda.', { energia: 1, felicidad: 0.3 }),
  ley('boda-igualitaria', 'bodas', ['socialdemocracia', 'liberalismo', 'socialismo', 'ecologismo', 'centrismo'], 'Matrimonio para todas las parejas', 'Todas las parejas podrán casarse', 'La primera boda ha sido la de dos señoras que llevaban cuarenta y un años esperando.', { boda: 1, felicidad: 0.4 }),
];
const porId = new Map(LEYES.map((x) => [x.id, x]));
export const leyPorId = (id: string): FichaLey => porId.get(id)!;
