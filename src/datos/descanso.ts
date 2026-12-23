/** Maneras de recuperar energía durante el año. */
export type Descanso = 'dias' | 'dormir' | 'siesta' | 'meditar' | 'querido' | 'mascota' | 'masaje' | 'escapada' | 'libres';
export interface FichaDescanso {
  id: Descanso;
  nombre: string;
  detalle: string;
  /** Energía que devuelve si es lo primero que descansas en el año. */
  energia: number;
  estres: number;
  animo: number;
  edad: number;
  coste?: number;
  porAnio?: number;
  /** Se puede hacer aunque no puedas salir. */
  dentro?: true;
  textos: string[];
}
export const DESCANSOS: FichaDescanso[] = [
  { id: 'dias', nombre: 'Descansar unos días', detalle: 'Sin planes y sin despertador', energia: 15, estres: -9, animo: 0.5, edad: 5, dentro: true, textos: ['Te has tomado unos días sin hacer nada. Has hecho mucho nada.', 'Has dormido hasta tarde una semana entera.', 'Has apagado el despertador unos días. El mundo ha seguido girando.'] },
  { id: 'dormir', nombre: 'Dormir mejor unas semanas', detalle: 'Acostarte pronto y a la misma hora', energia: 9, estres: -4, animo: 0.5, edad: 5, dentro: true, textos: ['Llevas unas semanas acostándote pronto. Ahora te despiertas antes que la alarma y no sabes qué hacer con ese poder.', 'Has dormido ocho horas seguidas varias semanas. Tus ojeras han presentado la dimisión.'] },
  { id: 'siesta', nombre: 'Echarte la siesta', detalle: 'Veinte minutos, en teoría', energia: 5, estres: -2, animo: 0.5, edad: 5, porAnio: 2, dentro: true, textos: ['Te has aficionado a la siesta. Veinte minutos, o dos horas: depende del sofá.', 'Una siesta de las que te despiertas sin saber en qué año estás.', 'Has echado la siesta y la tarde ha empezado de cero.'] },
  { id: 'meditar', nombre: 'Meditar o hacer yoga suave', detalle: 'Ayuda con el estrés y crea costumbre', energia: 6, estres: -7, animo: 1, edad: 8, porAnio: 2, dentro: true, textos: ['Has empezado a meditar. Diez minutos pensando en no pensar.', 'Unos estiramientos cada mañana y la espalda ha dejado de quejarse en voz alta.', 'Has respirado hondo a propósito varias semanas. Funciona, y da un poco de rabia.'] },
  { id: 'querido', nombre: 'Tarde tranquila con alguien querido', detalle: 'Con quien mejor te llevas. También os acerca', energia: 6, estres: -5, animo: 2, edad: 5, textos: ['Una tarde entera con {persona} sin mirar el reloj. Os habéis reído de lo de siempre.', 'Has pasado la tarde con {persona} sin hacer nada especial. Justo eso era lo que hacía falta.'] },
  { id: 'mascota', nombre: 'Tarde de sofá con tu mascota', detalle: 'También le gusta', energia: 5, estres: -5, animo: 2, edad: 5, textos: ['Has pasado la tarde en el sofá con {mascota}. Se ha quedado con el mejor sitio.', '{mascota} se ha dormido encima de ti y no te has movido en dos horas. Hay normas.'] },
  { id: 'masaje', nombre: 'Darte un masaje', detalle: 'Una hora en la que nadie te pide nada', energia: 7, estres: -6, animo: 1.5, edad: 18, coste: 60, textos: ['Has ido a que te den un masaje. Han encontrado nudos de hace tres trabajos.', 'Una hora de masaje y has salido flotando hasta la puerta.'] },
  { id: 'escapada', nombre: 'Escapada de fin de semana', detalle: 'Cerca, sin prisa y sin apenas equipaje', energia: 12, estres: -8, animo: 3, edad: 18, coste: 210, textos: ['Te has escapado un fin de semana a un pueblo con más gatos que vecinos.', 'Dos noches fuera, una maleta pequeña y ningún plan. Has vuelto con otra cara.'] },
  { id: 'libres', nombre: 'Coger días libres en el trabajo', detalle: 'Esos días no se cobran', energia: 11, estres: -7, animo: 1.5, edad: 16, textos: ['Has cogido unos días libres. El trabajo ha sobrevivido sin ti, cosa que alivia y ofende.', 'Unos días sin trabajar entre semana. Has descubierto que las mañanas existen.'] },
];
/** Lo que rinde el primer descanso del año, el segundo, el tercero… Dormir más no lo arregla todo. */
export const RINDE_DESCANSO = [1, 0.85, 0.7, 0.55, 0.45, 0.35, 0.25, 0.2];
/** Parte del sueldo de un año que se deja de cobrar con unos días libres. */
export const SIN_COBRAR = 0.02;
