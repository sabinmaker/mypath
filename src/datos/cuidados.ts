/** Lo que se gasta cada cosa con los años y lo que se puede hacer por ella. */
import type { FichaObjeto, GrupoObjeto } from './objetos';
import type { TipoVehiculo } from './vehiculos';

/** Puntos de estado que pierde al año. */
export const GASTO_OBJETO: Record<GrupoObjeto, [min: number, max: number]> = { Accesorios: [2, 6], Lujo: [1, 4], Instrumentos: [2, 5], Material: [2, 6], Coleccionables: [2, 5], Antiguos: [2, 6], Recuerdos: [1, 4], Regalos: [2, 5] };
export const GUARDADO_GASTA = 0.35;

export type Trato = 'joya' | 'reloj' | 'instrumento' | 'material' | 'coleccion' | 'arte';
export type CuidadoObjeto = 'limpiar' | 'restaurar' | 'disfrutar';
export const tratoDe = (f: FichaObjeto): Trato => (f.grupo === 'Accesorios' ? (f.clase === 'reloj' ? 'reloj' : 'joya') : f.grupo === 'Instrumentos' ? 'instrumento' : f.grupo === 'Material' ? 'material' : f.grupo === 'Coleccionables' ? 'coleccion' : 'arte');
/** El nombre del botón y cómo se cuenta. */
export const CUIDADOS_OBJETO: Record<Trato, Record<CuidadoObjeto, [nombre: string, ...cuenta: string[]]> & { guardar: string }> = {
  joya: {
    limpiar: ['Limpiar y pulir', 'Agua tibia, un cepillo suave y paciencia. Vuelve a brillar.', 'Al pulirlo ha aparecido un reflejo que ya no recordabas.'],
    restaurar: ['Arreglo en la joyería', 'En la joyería han repasado el metal y los engarces.'],
    disfrutar: ['Lucir', 'Tres personas te han preguntado de dónde ha salido.', 'Te has mirado en todos los escaparates de la calle.', 'Nadie ha dicho nada, pero tú lo sabías.'],
    guardar: 'Guardar en el joyero',
  },
  reloj: {
    limpiar: ['Limpiar y poner en hora', 'Limpio y en hora. Iba siete minutos tarde, como tú.', 'Has limpiado la esfera y se ve otra vez el segundero.'],
    restaurar: ['Arreglo en la relojería', 'El relojero lo ha abierto, ha suspirado y lo ha dejado perfecto.'],
    disfrutar: ['Lucir', 'Has mirado la hora cuarenta veces sin necesidad.', 'Te han preguntado la hora y has tardado más de lo normal en contestar.'],
    guardar: 'Guardar en su caja',
  },
  instrumento: {
    limpiar: ['Limpiar y afinar', 'Limpio y afinado. El vecino también lo ha notado.', 'Ha costado afinarlo, pero ahora suena como debe.'],
    restaurar: ['Reparar en el taller de música', 'En el taller han cambiado lo gastado y ajustado lo demás.'],
    disfrutar: ['Tocar un rato', 'Has tocado hasta que se ha hecho de noche.', 'Te ha salido entera esa canción que se te resistía.', 'Alguien ha aplaudido desde otro piso.'],
    guardar: 'Guardar en su funda',
  },
  material: {
    limpiar: ['Limpiar y ajustar', 'Limpio, ajustado y listo para otra temporada.', 'Has sacado polvo de sitios que no sabías que existían.'],
    restaurar: ['Reparar en el taller', 'En el taller han cambiado las piezas gastadas. Funciona como el primer día, o casi.'],
    disfrutar: ['Usar un rato', 'Se te ha pasado la tarde sin mirar la hora.'],
    guardar: 'Guardar en el trastero',
  },
  coleccion: {
    limpiar: ['Quitar el polvo y ordenar', 'Todo limpio, en su sitio y por orden.', 'Has empezado a ordenar y has acabado mirándolo todo pieza a pieza.'],
    restaurar: ['Llevar a restaurar', 'Un restaurador ha arreglado lo que el tiempo había estropeado.'],
    disfrutar: ['Enseñar a las visitas', 'La visita ha durado más por la explicación que por la merienda.', 'Has contado la historia entera, con pausas.'],
    guardar: 'Guardar en vitrina',
  },
  arte: {
    limpiar: ['Limpiar con cuidado', 'Has quitado el polvo sin respirar.', 'Bastaba un paño. Parece otra cosa.'],
    restaurar: ['Llevar a restaurar', 'Después de pasar por el restaurador se ven detalles que nadie recordaba.'],
    disfrutar: ['Disfrutarlo un rato', 'Te has sentado delante sin hacer nada más. Hacía falta.', 'Cuanto más lo miras, más te gusta haberlo traído a casa.'],
    guardar: 'Guardar bien protegido',
  },
};

export type CuidadoVehiculo = 'lavar' | 'mantener';
interface TratoVehiculo { lavar: string; mantener: string; reparar: string; salir: string; solo: string[]; con: string[] }
const TIERRA: TratoVehiculo = {
  lavar: 'Lavar y encerar', mantener: 'Pasar la revisión', reparar: 'Reparar a fondo', salir: 'Salir a dar una vuelta',
  solo: ['Sin rumbo, con las ventanillas bajadas y la música alta.', 'Has cogido la carretera larga a propósito.', 'Has parado en un mirador y has vuelto por otro camino.'],
  con: ['Habéis cantado fatal y a la vez.', 'Os habéis perdido y ha sido lo mejor de la tarde.', 'Hacía tiempo que no hablabais tanto rato seguido.'],
};
export const TRATO_VEHICULO: Record<TipoVehiculo, TratoVehiculo> = {
  coche: TIERRA, furgoneta: { ...TIERRA, solo: ['Has aparcado frente al mar y has abierto las puertas de atrás.', 'Has ido sin prisa. Tampoco daba para más.'] },
  moto: { ...TIERRA, solo: ['Curvas, sol y ningún semáforo.', 'Has vuelto con los ojos brillantes y un mosquito en la visera.', 'Has saludado a todas las motos que venían de frente.'], con: ['Al bajar no os sentíais las piernas y queríais repetir.', 'No se ha soltado de ti en todo el camino.'] },
  ligero: { lavar: 'Limpiar', mantener: 'Poner a punto', reparar: 'Reparar a fondo', salir: 'Salir a dar una vuelta', solo: ['Has llegado antes que los coches y con mejor humor.', 'Has recorrido el barrio entero sin gastar una gota.'], con: ['Cada cual con el suyo, y carrera hasta la esquina.', 'Habéis ido despacio, charlando.'] },
  barco: {
    lavar: 'Baldear la cubierta', mantener: 'Pasar la revisión', reparar: 'Llevar al varadero', salir: 'Salir a navegar',
    solo: ['Has apagado el motor y solo se oía el agua.', 'Has visto delfines. Nadie te cree.', 'Has echado el ancla en una cala vacía.'], con: ['Os habéis bañado lejos de la orilla y habéis comido a bordo.', 'Alguien se ha mareado, pero ha dicho que repite.', 'Habéis vuelto con la puesta de sol detrás.'],
  },
  avion: {
    lavar: 'Limpiar el fuselaje', mantener: 'Pasar la revisión', reparar: 'Llevar al hangar', salir: 'Salir a volar',
    solo: ['Desde arriba tu casa era un punto, y tus problemas también.', 'Has cruzado una nube solo por ver qué había al otro lado.', 'El aterrizaje ha sido tan suave que lo has comentado contigo.'], con: ['Ha ido todo el vuelo con la cara pegada al cristal.', 'Habéis sobrevolado vuestra calle dos veces para saludar.'],
  },
  helicoptero: {
    lavar: 'Limpiar la cabina', mantener: 'Pasar la revisión', reparar: 'Llevar al hangar', salir: 'Salir a volar',
    solo: ['Has seguido el río hasta la costa.', 'Un minuto entero sin moverte en el aire, por gusto.'], con: ['Se ha pasado el vuelo señalando cosas por la ventana.', 'Habéis visto la ciudad como en las películas.'],
  },
};
