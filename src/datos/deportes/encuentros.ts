import type { Formato } from './deportes';

/** Una forma de afrontar un momento. Ninguna asegura nada: `clave` son las habilidades (o los rasgos físicos) que la sostienen. */
export interface Planteamiento {
  id: string; texto: string;
  /** Habilidades del deporte, atributos físicos o `cabeza` (disciplina) y `labia` (carisma). */
  clave: string[];
  /** Lo que se juega: cuanto más alto, más suma si sale bien y más resta si sale mal. */
  riesgo: number;
  cansa?: number;
  /** Lo que piensa de ti quien te entrena. */
  confianza?: number;
  bien: string; mal: string;
}
export interface MomentoClave { id: string; texto: string; solo?: string[]; opciones: Planteamiento[] }
const p = (id: string, texto: string, clave: string[], riesgo: number, bien: string, mal: string, extra: Partial<Planteamiento> = {}): Planteamiento => ({ id, texto, clave, riesgo, bien, mal, ...extra });

/** Lo que se decide antes de empezar. */
export const ANTES: Record<Formato, Planteamiento[]> = {
  equipo: [
    p('todas', 'Salir a por todas desde el principio', ['resistencia', 'velocidad', 'cabeza'], 4, 'Has salido como si faltaran cinco minutos, y ha contagiado a todos.', 'Has salido tan fuerte que a mitad de partido pedías la hora.', { cansa: 8 }),
    p('plan', 'Seguir el plan del entrenador', ['cabeza', 'condicion'], 2, 'Has cumplido el plan al pie de la letra y ha funcionado.', 'El plan era bueno. El rival también tenía uno.', { confianza: 5 }),
    p('libre', 'Jugar a tu manera', ['agilidad', 'velocidad'], 5, 'Has hecho lo que te pedía el cuerpo, y el cuerpo tenía razón.', 'Has ido por libre y el equipo te ha estado buscando toda la tarde.', { confianza: -4 }),
  ],
  cuadro: [
    p('atacar', 'Mandar desde el primer punto', ['potencia', 'derecha', 'saque'], 4, 'Has mandado desde el saque y no le has dejado pensar.', 'Has atacado mucho y has fallado casi lo mismo.', { cansa: 5 }),
    p('aguantar', 'Alargar los puntos y esperar', ['resistencia', 'movilidad', 'cabeza'], 3, 'Lo has devuelto todo hasta que se ha desesperado.', 'Has corrido kilómetros para llegar tarde a los importantes.', { cansa: 9 }),
    p('variar', 'Cambiar el ritmo y subir a la red', ['volea', 'precision', 'devolucion'], 5, 'No ha sabido nunca qué venía después. Tú, a veces, tampoco.', 'Has cambiado tanto de idea que te has liado tú.'),
  ],
  pruebas: [
    p('ataque', 'Arriesgar desde la salida', ['velocidad', 'fuerza'], 5, 'Has salido por delante y nadie te ha alcanzado a tiempo.', 'Has gastado todo en la primera parte y la segunda ha sido larguísima.', { cansa: 8 }),
    p('ritmo', 'Ir a tu ritmo y apretar al final', ['resistencia', 'cabeza'], 3, 'Has apretado justo cuando los demás empezaban a mirar atrás.', 'Cuando has querido apretar, ya se habían ido.'),
    p('marcar', 'Vigilar a quien va primero', ['condicion', 'cabeza'], 2, 'No le has perdido de vista en ningún momento.', 'Has vigilado al favorito. El favorito tampoco tenía el día.'),
  ],
  combate: [
    p('ritmo', 'Imponer el ritmo', ['ritmo', 'resistencia'], 4, 'Has marcado el paso y el rival solo ha podido seguirte.', 'Has querido correr más de lo que daban los pulmones.', { cansa: 9 }),
    p('esperar', 'Esperar y leer al rival', ['estrategia', 'guardia'], 2, 'Has esperado lo justo para entender qué quería hacer.', 'Has esperado tanto que los jueces han tenido tiempo de aburrirse.'),
    p('sorprender', 'Hacer lo que no espera', ['agilidad', 'estrategia'], 5, 'Venía preparado para otra persona.', 'La sorpresa te la has llevado tú.'),
  ],
};
/** El momento en el que se decide. `solo` limita a ciertos deportes. */
export const MOMENTOS: Record<Formato, MomentoClave[]> = {
  equipo: [
    { id: 'penalti', texto: 'Penalti a favor a falta de diez minutos. El equipo te mira.', solo: ['futbol'], opciones: [p('tirarlo', 'Lanzarlo tú', ['tiro', 'cabeza'], 6, 'La has tirado como si estuvieras en el patio del colegio, y ha entrado llorando.', 'El portero ha adivinado el lado y se ha hecho famoso a tu costa.'), p('cederlo', 'Dejárselo a otro', ['pase'], 1.5, 'Lo ha marcado y ha venido corriendo a abrazarte.', 'Lo ha tirado a la grada y ahora los dos miráis al suelo.', { confianza: 1 })] },
    { id: 'hueco', texto: 'Quedan minutos y ves un hueco que nadie más ha visto.', solo: ['futbol', 'rugby'], opciones: [p('correrlo', 'Ir tú', ['regate', 'carrera', 'velocidad'], 5, 'Te has ido de dos y has llegado hasta el final.', 'El hueco se ha cerrado contigo dentro.'), p('darlo', 'Pasar a quien llega', ['pase', 'control'], 3, 'Tu pase lo ha dejado solo. Lo demás ha sido fácil.', 'El pase era perfecto para alguien que no estaba ahí.', { confianza: 2 }), p('guardarlo', 'Conservar el balón', ['control', 'cabeza'], 1.5, 'Habéis dormido el partido cuando convenía.', 'Habéis dormido el partido, y también la grada.')] },
    { id: 'ultima', texto: 'Última posesión. Un punto abajo.', solo: ['baloncesto'], opciones: [p('triple', 'Lanzar el triple', ['triples', 'cabeza'], 6.5, 'Ha entrado sin tocar el aro. El banquillo, encima de ti.', 'Ha salido escupido cuando ya lo estabas celebrando.'), p('entrar', 'Atacar el aro', ['dos', 'mates', 'manejo'], 5, 'Has entrado entre dos y la has dejado arriba.', 'Has llegado al aro, y el aro ya estaba ocupado.'), p('pasar', 'Buscar al compañero libre', ['pase'], 3.5, 'Estaba solo en la esquina. Se lo has puesto fácil.', 'Estaba solo por algo.', { confianza: 2 })] },
    { id: 'descanso', texto: 'Al descanso vais por detrás y en el vestuario no habla nadie.', opciones: [p('hablar', 'Levantarte y hablar', ['labia', 'cabeza'], 4, 'No recuerdas qué has dicho, pero han salido otros.', 'Has hablado cuatro minutos y alguien ha preguntado por el agua.', { confianza: 3 }), p('ejemplo', 'Decir poco y correr el doble', ['resistencia', 'condicion'], 3.5, 'Has corrido por dos y los demás no han querido ser menos.', 'Has corrido por dos. Hacían falta once.', { cansa: 7 }), p('escuchar', 'Escuchar al entrenador', ['cabeza'], 2, 'El cambio que ha pedido ha dado la vuelta al partido.', 'Ha pedido calma. Habéis tenido demasiada.', { confianza: 3 })] },
    { id: 'marca', texto: 'Su mejor jugador está haciendo lo que quiere.', opciones: [p('pedirlo', 'Pedir encargarte tú', ['defensa', 'placaje', 'bloqueo', 'recogida', 'fuerza'], 5, 'No ha vuelto a aparecer en toda la tarde.', 'Ahora sabes de cerca por qué es su mejor jugador.', { confianza: 4, cansa: 5 }), p('responder', 'Contestarle en el otro lado', ['tiro', 'dos', 'remate', 'bateo', 'carrera'], 4.5, 'Cada vez que marcaba, contestabas.', 'Has querido contestarle y no te salía nada.'), p('ayudas', 'Organizar las ayudas', ['cabeza', 'pase'], 2.5, 'Entre tres, ha dejado de ser tan bueno.', 'Entre tres le habéis dejado el camino libre a otro.', { confianza: 2 })] },
  ],
  cuadro: [
    { id: 'bola', texto: 'Bola de rotura en el momento más tenso del partido.', opciones: [p('restar', 'Atacar el segundo saque', ['devolucion', 'reves'], 5, 'Has restado a la línea. No ha llegado ni a moverse.', 'La has tirado fuera por un dedo. Un dedo grande.'), p('meter', 'Meterla y pelear el punto', ['movilidad', 'precision', 'cabeza'], 3, 'El punto ha durado veinte golpes y el último ha sido tuyo.', 'El punto ha durado veinte golpes y el último ha sido suyo.', { cansa: 4 }), p('red', 'Subir a la red', ['volea', 'potencia'], 5, 'Has cerrado con una volea que saldrá en los resúmenes.', 'Te ha pasado por donde solo cabía la bola.')] },
    { id: 'molestia', texto: 'Notas una molestia en la pierna y queda el tramo decisivo.', opciones: [p('acortar', 'Acortar los puntos', ['saque', 'potencia'], 4.5, 'Has resuelto cada punto en tres golpes.', 'Has tenido prisa y se ha notado.'), p('medico', 'Pedir asistencia y seguir', ['condicion', 'cabeza'], 2.5, 'El parón ha enfriado más al rival que a ti.', 'Al volver, la pierna estaba mejor y el partido, peor.'), p('ignorar', 'No pensar en ello', ['resistencia', 'fuerza'], 5, 'Se te ha pasado cuando ibas ganando. Suele pasar.', 'La pierna ha pensado por ti.', { cansa: 10 })] },
  ],
  pruebas: [
    { id: 'final', texto: 'Último tramo. Tienes a dos rivales al lado.', opciones: [p('todo', 'Darlo todo ya', ['velocidad', 'fuerza'], 5.5, 'Has cambiado de ritmo y no te han podido seguir.', 'Has atacado un poco antes de lo que debías.', { cansa: 7 }), p('limpio', 'Hacerlo limpio, sin fallos', ['cabeza', 'agilidad'], 3, 'No has cometido ni un error. Ellos, sí.', 'Lo has hecho limpio, y ellos también, pero más deprisa.'), p('presionar', 'Que se pongan nerviosos ellos', ['condicion', 'labia'], 3.5, 'Han mirado atrás una vez de más.', 'Han mirado atrás y no te han visto preocuparles.')] },
    { id: 'tiempo', texto: 'El tiempo ha cambiado de golpe y las condiciones son malas.', opciones: [p('adaptar', 'Adaptarte y asegurar', ['cabeza', 'condicion'], 2.5, 'Mientras otros se quejaban, tú sumabas.', 'Has asegurado tanto que te han pasado.'), p('aprovechar', 'Aprovechar el caos', ['agilidad', 'lluvia', 'descenso'], 5.5, 'Cuando todos frenaban, tú has ido a más.', 'El caos te ha aprovechado a ti.')] },
  ],
  combate: [
    { id: 'igualado', texto: 'Llegáis igualados al último asalto.', opciones: [p('apretar', 'Salir a ganarlo claramente', ['ritmo', 'condicion', 'fuerza'], 5.5, 'Has terminado el asalto mandando de principio a fin.', 'Te has abierto demasiado y se ha notado.', { cansa: 8 }), p('ordenado', 'Mantener el orden', ['guardia', 'estrategia'], 3, 'Has cerrado sin un solo despiste.', 'Has cerrado con orden, pero sin sumar.'), p('rincon', 'Hacer caso a tu rincón', ['cabeza'], 3, 'Tu rincón había visto algo que tú no.', 'Tu rincón y tú habéis visto cosas distintas.', { confianza: 4 })] },
    { id: 'cansado', texto: 'A mitad de combate ves que el rival respira por la boca.', opciones: [p('subir', 'Subir el ritmo ahora', ['ritmo', 'resistencia'], 5, 'Era el momento, y lo has visto.', 'Era un truco viejo, y has picado.', { cansa: 7 }), p('controlar', 'Controlar y sumar puntos', ['tecnica', 'pie', 'cuerpo', 'estrategia'], 3, 'Has ido sumando sin arriesgar.', 'Le has dado tiempo a recuperarse.')] },
  ],
};
/** Lo que se dice después, según cómo haya ido. */
export const REACCIONES = {
  bien: ['La afición se ha quedado cantando un buen rato.', 'Un compañero ha puesto su música en el vestuario y nadie ha protestado.', 'Tu entrenador ha repartido la merienda, señal de que estaba contento.', 'Tu entrenador te ha dado una palmada que te ha dolido más que el partido.', 'En el vestuario han coreado tu nombre, bastante desafinado.', 'Tu entrenador ha dicho a la prensa que «es lo que esperaba». Mentía muy bien.'],
  mal: ['Nadie ha encendido la música en el vestuario.', 'Tu entrenador ha apagado el vídeo a la mitad. Casi peor.', 'Tu entrenador ha dicho que mañana hablaríais. Has dormido regular.', 'En el autobús de vuelta solo se oía el motor.', 'Un compañero te ha dejado la última botella de agua, que es su manera de animar.'],
  igual: ['Un empate que cada uno ha contado a su manera.', 'Nadie ha sabido muy bien si estar contento.'],
  solo: { bien: ['Tu equipo ha saltado antes que tú.', 'Has llamado a casa y ya lo sabían.', 'Tu entrenador ha sonreído, que en su caso es una fiesta.', 'Has dormido con la bolsa sin deshacer.', 'Una señora mayor te ha abrazado en el aparcamiento.', 'Has contestado a treinta mensajes con el mismo dibujito.', 'Tu preparador ya estaba hablando de lo siguiente.'], mal: ['Has cenado en silencio y luego has pedido postre.', 'Tu representante ha dicho «se aprende más así». Ha cobrado igual.', 'El viaje de vuelta ha durado el doble.', 'Tu entrenador ha guardado las cosas despacio y no ha dicho nada. Se lo has agradecido.', 'Has pedido ver la repetición. Ha sido peor.'] },
};
