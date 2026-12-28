/** Lo que se hace cada día en cada especialidad, y mandar a otros. Oficios y personas: nunca se cuenta cómo se combate. */
export interface TareaMilitar { id: string; nombre: string; detalle: string; bien: string; mal: string }
const t = (raiz: string, texto: string): TareaMilitar[] => texto.trim().split('\n').map((l, i) => { const [nombre, detalle, bien, mal] = l.split('|'); return { id: `${raiz}-${i}`, nombre: nombre!, detalle: detalle!, bien: bien!, mal: mal! }; });
export const TAREAS: Record<string, TareaMilitar[]> = {
  sanidad: t('sanidad', `
Pasar consulta en la enfermería|Ampollas, gripes y alguna que otra excusa|Has distinguido una gripe de una excusa a tres metros de distancia.|Has mandado reposo a quien solo quería librarse de la guardia. Se ha corrido la voz.
Enseñar primeros auxilios|Que todos sepan qué hacer|Toda la compañía sabe ya poner una venda. Algunos, demasiado apretada.|El muñeco de prácticas ha pedido el traslado.
Revisar el material del hospital de campaña|Todo tiene que estar y no caducar|Has encontrado lo que faltaba antes de que hiciera falta.|Has contado las vendas dos veces y han salido dos números.`),
  logistica: t('logistica', `
Organizar un convoy de suministros|Que llegue todo, y a su hora|Los veinte camiones han llegado con seis minutos de adelanto. Nadie sabía qué hacer con los seis minutos.|Un camión ha llegado a otra provincia. Con el postre.
Cuadrar el almacén|Lo que dice el papel y lo que hay|Han aparecido cuarenta mantas que nadie buscaba y las tres llaves que buscaba todo el mundo.|Según el papel tenéis dos barcos. Sois de tierra adentro.
Dar de comer a mil personas|Un menú, mil opiniones|Ha habido quien ha repetido lentejas. Está en acta.|Se ha quemado el arroz de mil personas. Mil.`),
  comunicaciones: t('comunicaciones', `
Montar una red de radio|Que todos se oigan|Se oía hasta el suspiro del capitán.|Durante una hora habéis emitido música de una boda.
Guardia de transmisiones|Ocho horas con los cascos puestos|Has pillado un aviso que casi se pierde entre el ruido.|Te has quedado traspuesto y has contestado «dime, mamá».
Arreglar un enlace en lo alto del monte|Tú, una mochila y el viento|Ha vuelto la señal y has visto amanecer.|Era un cable suelto. Abajo.`),
  mecanica: t('mecanica', `
Resucitar un vehículo viejo|Tiene más años que tú|Ha arrancado a la primera. A la primera de la segunda semana.|Han sobrado cuatro tornillos y el motor canta.
Revisión general|Todos los motores, uno a uno|Has oído un ruido que nadie oía. Estaba a punto de romperse.|Has dado el visto bueno a uno que perdía aceite. Lo ha perdido en el despacho del coronel.
Fabricar una pieza que ya no se hace|Con torno y paciencia|Encaja mejor que la original.|Es una pieza preciosa. No es la pieza.`),
  obras: t('obras', `
Levantar un puente provisional|Para que un pueblo no quede aislado|El primero en cruzarlo ha sido el cartero.|Ha quedado un palmo corto. Un palmo es mucho en un puente.
Abrir un camino|Piedras, barro y máquinas|Donde ayer había barro, hoy pasa el autobús del colegio.|La lluvia ha tenido otra idea sobre el camino.
Reparar una escuela|En un pueblo que os ha acogido|Os han puesto un mural en el patio. Se os reconoce por las botas.|Habéis pintado la pared del vecino. También ha quedado bien.`),
  rescate: t('rescate', `
Simulacro de rescate|Con cronómetro|Habéis bajado el tiempo en cuatro minutos.|Al que hacía de herido se le ha olvidado hacerse el herido, y os ha ayudado.
Entrenar con cuerdas y altura|Se pasa mal una vez|Has bajado la pared sin mirar abajo. Bueno, una vez.|Te has quedado colgando a media altura veinte minutos. Las vistas, bien.
Buscar a un excursionista|Se ha perdido en la sierra|Lo habéis encontrado al amanecer, con un perro que no era suyo.|Lo ha encontrado su cuñado. En casa.`),
  navegacion: t('navegacion', `
Trazar una ruta con mal tiempo|Bordear la tormenta|Habéis llegado sin que se cayera un solo vaso.|Habéis rodeado la tormenta por el lado de la tormenta.
Guardia de puente|De cuatro a ocho|Has visto un pesquero sin luces a tiempo de sobra.|Has saludado durante diez minutos a una boya.
Entrar en un puerto difícil|Estrecho y con corriente|Has atracado como quien deja una taza en su plato.|Habéis tocado el muelle. El muelle ha tocado también.`),
  vuelo: t('vuelo', `
Preparar una salida|Lista en mano, punto por punto|En la línea ciento doce había algo mal. La has leído.|Habéis salido con cuarenta minutos de retraso por un tapón.
Guiar un aterrizaje con niebla|Solo se oye tu voz|Han aterrizado en mitad de la pista. Te han traído café durante una semana.|Han tenido que dar otra vuelta. Y otra.
Cargar un avión de ayuda|El peso tiene que ir repartido|Ha cabido todo y ha despegado recto.|El avión se ha sentado sobre la cola. Nadie se ha hecho daño; el orgullo, sí.`),
  informatica: t('informatica', `
Buscar un fallo de seguridad|Antes de que lo encuentre otro|Alguien usaba «1234» de contraseña. Alguien con tres estrellas.|Has cambiado todas las contraseñas. Incluida la tuya, que no recuerdas.
Enseñar a no pinchar en enlaces|Cien personas y un proyector|Esta semana solo han picado dos.|Has puesto un enlace de ejemplo y han picado noventa.
Recuperar unos archivos|Nadie sabe cómo se borraron|Estaban en la papelera. No lo has dicho.|Los has recuperado todos. En otro idioma.`),
  musica: t('musica', `
Ensayar el desfile|Tocar y andar a la vez|Habéis girado todos hacia el mismo lado.|Medio grupo ha girado a la izquierda. La tuba sigue recto.
Tocar en un pueblo|En fiestas, con la plaza llena|Han pedido otra. Y otra. A la cuarta, un pasodoble.|Ha empezado a llover dentro de la tuba.
Despedir a una unidad en el puerto|Una pieza lenta|Nadie ha hablado hasta que el barco ha sido un punto.|Se te ha roto una caña en mitad de la pieza. Has seguido.`),
};
export const tareaPorId = (id: string) => TAREAS[id.split('-')[0]!]!.find((x) => x.id === id)!;

export type AccionMando = 'preparar' | 'hablar' | 'descanso' | 'proponer';
export const DE_MANDO: Record<AccionMando, { nombre: string; detalle: string; energia: number; porAnio: number; con?: true }> = {
  preparar: { nombre: 'Entrenar con tu unidad', detalle: 'Llegan mejor preparados a lo que venga', energia: 9, porAnio: 2 },
  descanso: { nombre: 'Darles unos días libres', detalle: 'Sube mucho el ánimo y se entrena menos', energia: 0, porAnio: 1 },
  hablar: { nombre: 'Hablar a solas', detalle: 'Escuchar lo que le pasa', energia: 3, porAnio: 3, con: true },
  proponer: { nombre: 'Proponer para un reconocimiento', detalle: 'Se lo ha ganado', energia: 2, porAnio: 1, con: true },
};
export const MANIAS = ['Cuenta el mismo chiste desde el primer día', 'Escribe a su abuela cada domingo', 'Ronca, pero lo niega', 'Sabe arreglar cualquier cosa con un cordón', 'Se lee tres libros por semana', 'Cocina para todos cuando está triste', 'Tiene un gemelo en otra unidad y nadie se fía', 'No ha llegado tarde en su vida', 'Canta mientras duerme', 'Quiere ser maestra o maestro de escuela', 'Guarda una piedra de cada sitio', 'Hace las mejores preguntas', 'Le tiene miedo a las polillas', 'Corre más que nadie y no presume', 'Se sabe todas las capitales'];
export const CHARLAS = ['Te ha contado que echa de menos a su hija. Has cambiado un par de turnos.', 'Quería dejarlo. Habéis hablado hasta que se ha enfriado el café, y se queda.', 'Te ha enseñado la foto de su perro. Es un perro feísimo y lo habéis celebrado.', 'Le preocupaba no estar a la altura. Le has contado tu primer día.', 'Se va a casar. Eres la segunda persona en saberlo.'];

/** Cuánto se arriesga cada especialidad cuando hay una guerra. */
export const RIESGO: Record<string, number> = { sanidad: 0.42, logistica: 0.34, comunicaciones: 0.36, mecanica: 0.3, obras: 0.5, rescate: 0.52, navegacion: 0.42, vuelo: 0.44, informatica: 0.12, musica: 0.06 };
/** El tablero: cuanto más duro el destino, más grande. */
export const TABLEROS = { 1: { ancho: 6, alto: 7, peligros: 8 }, 2: { ancho: 7, alto: 8, peligros: 12 }, 3: { ancho: 7, alto: 9, peligros: 16 } } as const;
export const AVISOS_MAX = 3;
export const DESTINOS_GUERRA = { 1: 'un puesto de apoyo, lejos del frente', 2: 'una carretera por la que salen familias', 3: 'un pueblo que ha quedado aislado' } as const;
export const SECUELAS_GUERRA: [string, number][] = [['Una cojera que avisa de la lluvia', 2], ['Pérdida de oído', 2], ['Un hombro que no sube del todo', 1.5], ['Una espalda que protesta', 2]];
export const SUSTOS = ['Un estruendo muy cerca. Te has hecho daño, y has podido seguir.', 'Habéis tenido que echaros al suelo. Te duele todo, pero te levantas.', 'Demasiado cerca. Os sacan de allí.'];
