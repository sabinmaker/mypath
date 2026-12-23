/** Los sitios a los que vas a menudo y acaban teniendo cara y nombre. */
export type TipoSitio = 'restaurante' | 'bar' | 'cafeteria' | 'gimnasio' | 'libreria' | 'deportivo' | 'cultural' | 'asociacion';

export interface FichaSitio {
  nombre: string;
  /** Edad a la que uno va por su cuenta y le reconocen. */
  edad: number;
  oficios: string[];
  /** Si es un negocio, el que lleva su dueño, con los nombres de esa ficha. */
  negocio?: string;
  /** Para los que no son un negocio: el nombre se completa con uno del lugar. */
  nombres?: string[];
  /** En qué puede acabar convirtiéndose. */
  pasaASer: TipoSitio[];
  charla: string[];
}

export const SITIOS: Record<TipoSitio, FichaSitio> = {
  restaurante: { nombre: 'Restaurante', edad: 18, oficios: ['camarero', 'cocinero'], negocio: 'restaurante', pasaASer: ['cafeteria', 'bar'], charla: ['Entre plato y plato has acabado charlando con {persona}.', '{persona} te ha guardado la mesa de siempre.'] },
  bar: { nombre: 'Bar', edad: 18, oficios: ['camarero'], negocio: 'bar', pasaASer: ['restaurante', 'cafeteria'], charla: ['{persona} te ha puesto lo tuyo sin preguntar.', 'Has arreglado el mundo en la barra con {persona}.'] },
  cafeteria: { nombre: 'Cafetería', edad: 14, oficios: ['camarero', 'dependiente'], negocio: 'cafeteria', pasaASer: ['bar', 'libreria'], charla: ['El café se ha enfriado mientras hablabas con {persona}.', '{persona} ya sabe cómo te gusta el café.'] },
  gimnasio: { nombre: 'Gimnasio', edad: 14, oficios: ['entrenador', 'recepcionista'], negocio: 'gimnasio', pasaASer: ['deportivo'], charla: ['Entre serie y serie, {persona} te ha contado media vida.', '{persona} te ha corregido la postura y habéis acabado hablando de todo.'] },
  libreria: { nombre: 'Librería', edad: 12, oficios: ['dependiente'], negocio: 'libreria', pasaASer: ['cafeteria'], charla: ['{persona} te ha apartado un libro porque sabía que te gustaría.', 'Has discutido con {persona} el final de una novela.'] },
  deportivo: { nombre: 'Instalación deportiva', edad: 8, oficios: ['entrenador', 'monitor'], nombres: ['Polideportivo', 'Club Deportivo', 'Pabellón'], pasaASer: ['gimnasio'], charla: ['Al terminar el partido te has quedado un rato con {persona}.', '{persona} y tú habéis hecho equipo.'] },
  cultural: { nombre: 'Centro cultural', edad: 8, oficios: ['monitor', 'recepcionista'], nombres: ['Centro Cultural', 'Casa de la Cultura', 'Aula de Artes'], pasaASer: ['asociacion'], charla: ['{persona} te ha enseñado en qué anda metid<o|a>.', 'En un descanso has hablado con {persona} de lo que se os resiste.'] },
  asociacion: { nombre: 'Asociación', edad: 14, oficios: ['monitor'], nombres: ['Asociación', 'Asociación de Vecinos'], pasaASer: ['cultural'], charla: ['Habéis recogido {persona} y tú cuando ya no quedaba nadie.', '{persona} te ha presentado a media asociación.'] },
};

/** A qué clase de sitio se va para hacer cada cosa. */
export const DONDE: Record<string, TipoSitio> = {
  'plan:cena': 'restaurante', 'plan:economico': 'restaurante', 'plan:elegante': 'restaurante', 'plan:bar': 'bar', cita: 'restaurante', 'plan:fiesta': 'bar', 'plan:juegos': 'cafeteria', 'aficion:ajedrez': 'cafeteria', 'aficion:deporte': 'deportivo', 'aficion:gimnasio': 'gimnasio', 'aficion:yoga': 'gimnasio', 'aficion:artes': 'gimnasio', 'aficion:lectura': 'libreria',
  'aficion:futbol': 'deportivo', 'aficion:baloncesto': 'deportivo', 'aficion:padel': 'deportivo', 'aficion:natacion': 'deportivo', 'aficion:musica': 'cultural', 'aficion:teatro': 'cultural', 'aficion:coro': 'cultural', 'aficion:baile': 'cultural', 'aficion:dibujo': 'cultural', 'aficion:debate': 'cultural', 'plan:voluntariado': 'asociacion',
};
