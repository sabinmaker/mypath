import { elige, pasa, type FichaSuceso } from './fichas';

/** Lo que pasa en los centros de estudio y lo que pesa por dentro. */
export const FORMACION: FichaSuceso[] = [
  elige('rival-notas', 11, 18, '{persona} y tú os pasáis el curso mirando de reojo la nota del otro.', [
    ['Estudiar más que nunca', [2, 'Habéis sacado lo mismo. Ninguno se lo cree.', { felicidad: 3, atributos: { disciplina: 1 }, cercania: 2 }], [1, 'Te ha ganado por dos décimas. Dos.', { felicidad: -3, atributos: { disciplina: 1 } }]],
    ['Proponerle estudiar juntos', [1, 'Resulta que se le da mal justo lo que a ti se te da bien.', { felicidad: 3, cercania: 10 }]],
    ['Pasar del tema', [1, 'Has dejado de mirar su nota. A la semana te ha preguntado si estabas bien.', { felicidad: 1, cercania: 3 }]],
  ], { si: 'colegio', con: 'companeroClase', repetirTras: 6 }),
  elige('copiar-trabajo', 12, 18, '{persona} te pide que le dejes copiar tu trabajo. Se entrega mañana.', [
    ['Dejárselo', [2, 'No ha pasado nada. Os debéis una.', { cercania: 6 }], [1, 'El profesor ha leído dos veces la misma frase original. Un cero para cada uno.', { felicidad: -5, cercania: -4 }]],
    ['Ayudarle a hacer el suyo', [1, 'Habéis terminado a medianoche y el suyo ha quedado mejor.', { felicidad: 2, cercania: 9 }]],
    ['Decirle que no', [1, 'Ha dicho que lo entiende con cara de no entenderlo.', { cercania: -5 }]],
  ], { si: 'colegio', con: 'companeroClase', repetirTras: 8 }),
  elige('profe-cree', 10, 18, '{persona} te pide que te quedes al terminar la clase. Cree que podrías llegar lejos.', [
    ['Aceptar su ayuda', [1, 'Te ha prestado tres libros suyos, con notas en los márgenes.', { felicidad: 4, cercania: 9, atributos: { inteligencia: 1.2 } }]],
    ['Decirle que lo pensarás', [1, 'No ha insistido. La oferta sigue en pie.', { cercania: 2 }]],
    ['Pedirle que ayude también a un compañero', [1, 'Os ha montado un grupo los jueves. Ahora sois siete.', { felicidad: 3, cercania: 7, reputacion: 1 }]],
  ], { si: 'colegio', con: 'profesor', repetirTras: 7 }),
  elige('quedarse-solo', 8, 16, 'Alguien de tu clase come solo todos los días. Hoy está en la mesa de al lado.', [
    ['Sentarte a su lado', [1, 'No ha hablado mucho. Al día siguiente te había guardado sitio.', { felicidad: 3, reputacion: 1, atributos: { carisma: 0.8 } }]],
    ['Contárselo a un profesor', [1, 'Han cambiado las mesas sin decir por qué. Ahora come acompañado.', { felicidad: 2 }]],
    ['Seguir con los tuyos', [1, 'Has mirado hacia otro lado y la comida te ha sabido regular.', { felicidad: -2 }]],
  ], { si: 'colegio' }),
  elige('despacho-direccion', 11, 18, 'Te han llamado al despacho de dirección por algo que hizo {persona}.', [
    ['Contar lo que viste', [1, 'Han tomado nota. {persona} tarda semanas en volver a hablarte.', { cercania: -9, atributos: { disciplina: 0.6 } }]],
    ['Decir que no sabes nada', [1, 'Te han mirado un rato largo. {persona} te ha dado las gracias en el pasillo.', { cercania: 7, felicidad: -1 }]],
    ['Convencerle de que lo cuente', [1, 'Ha entrado temblando y ha salido con un aviso y medio peso.', { cercania: 5, felicidad: 2, reputacion: 1 }]],
  ], { si: 'colegio', con: 'companeroClase' }),
  elige('practicas-fuera', 19, 40, 'Un profesor te ofrece un curso de intercambio en otra universidad. Quedan dos plazas.', [
    ['Irte', [3, 'Has vuelto con otro acento, tres amigos y una maleta que ya no cierra.', { felicidad: 7, dinero: ['Intercambio', -900], atributos: { carisma: 1.5, inteligencia: 0.8 } }], [1, 'Ha llovido cinco meses seguidos. Has aprendido a cocinar.', { felicidad: 1, dinero: ['Intercambio', -900], habilidad: ['cocina', 3] }]],
    ['Quedarte', [1, 'Las fotos de los que se fueron te han dado algo de envidia.', { felicidad: -2 }]],
    ['Pedir unas prácticas aquí', [1, 'Has pasado el semestre entre gente que sabe mucho y explica poco.', { atributos: { disciplina: 1 }, reputacion: 1 }]],
  ], { si: 'superior' }),
  elige('dudas-estudios', 18, 60, 'A mitad de curso te preguntas si de verdad quieres dedicarte a esto.', [
    ['Seguir hasta el final', [1, 'Has decidido no decidir en época de exámenes. Ha sido lo más sensato.', { felicidad: 1, atributos: { disciplina: 1 } }]],
    ['Hablar con alguien que ya trabaje de ello', [2, 'Te ha contado lo bueno y lo malo. Lo malo te ha convencido más.', { felicidad: 4 }], [1, 'Te ha dicho que él habría estudiado otra cosa.', { felicidad: -3 }]],
    ['Tomarte unas semanas para pensarlo', [1, 'Has caminado mucho. La respuesta estaba más o menos donde la dejaste.', { felicidad: 2, energia: 6 }]],
  ], { si: 'superior', repetirTras: 15 }),
  pasa('mayor-en-clase', 38, 90, 'En la facultad te han confundido con quien daba la clase. Has aprovechado para poner deberes.', { si: 'superior', felicidad: 4 }),
  pasa('biblioteca-cierra', 18, 60, 'Te has quedado en la biblioteca hasta que han apagado las luces contigo dentro.', { si: 'superior', felicidad: 1, repetirTras: 10 }),

  elige('demasiado', 18, 75, 'Llevas semanas contestando «bien, liado» a todo el que pregunta. Hoy te lo has dicho a ti.', [
    ['Contarle a alguien cómo estás de verdad', [1, 'Ha dejado el móvil en la mesa y te ha escuchado. Has dormido mejor.', { felicidad: 5 }]],
    ['Tachar la mitad de la agenda', [1, 'Tres cosas urgentes han resultado no serlo.', { felicidad: 3, energia: 10 }]],
    ['Seguir adelante', [1, 'Has seguido. El cuerpo ha tomado nota.', { felicidad: -4, energia: -6 }]],
  ], { repetirTras: 12, peso: 0.8 }),
  elige('chequeo-empresa', 25, 64, 'En el trabajo ofrecen un reconocimiento médico. Es voluntario y toca madrugar.', [
    ['Ir', [3, 'Todo en orden. Te han dado un bocadillo por la sangre.', { felicidad: 2 }], [1, 'Te han pedido que te muevas más. Has empezado por las escaleras.', { habito: ['ejercicio', 1], salud: 1 }]],
    ['Dejarlo para el año que viene', [1, 'Lo mismo dijiste el año pasado.', {}]],
    ['Ir y preguntar por todo', [1, 'La doctora ha contestado a tus once dudas. Has salido con un plan y sin miedo.', { felicidad: 3, salud: 1 }]],
  ], { si: 'trabaja', repetirTras: 12 }),
  elige('carrito-lleno', 20, 65, 'Has comprado tres cosas de madrugada y no recuerdas la segunda.', [
    ['Devolverlo todo', [1, 'En la oficina de envíos ya te llaman por tu nombre.', { felicidad: 1 }]],
    ['Quedártelo, que estaba rebajado', [2, 'Ha llegado otra caja. Y otra. Alguna sigue cerrada.', { adiccion: ['compras', 26], dinero: ['Compras', -180] }], [1, 'Lo has usado una vez cada cosa. Tema cerrado.', { dinero: ['Compras', -120] }]],
    ['Borrar la tarjeta de la aplicación', [1, 'Levantarte a por la cartera ha resultado ser un gran filtro.', { felicidad: 2, atributos: { disciplina: 0.8 } }]],
  ], { repetirTras: 16, peso: 0.7 }),
  elige('padre-medico', 28, 65, '{persona} lleva meses con una tos y dice que no es nada.', [
    ['Pedirle cita tú', [1, 'Se ha quejado todo el camino. A la salida te ha invitado a comer.', { cercania: 5, felicidad: 2 }]],
    ['Insistir hasta que vaya', [1, 'Ha ido para que te calles. Ha funcionado.', { cercania: 1, felicidad: 1 }]],
    ['Respetar lo que diga', [1, 'La tos se ha ido sola. La preocupación, no del todo.', { felicidad: -2 }]],
  ], { con: 'progenitor', repetirTras: 12 }),
  elige('volver-a-entrenar', 16, 60, 'Tu equipo juega el sábado y tú todavía notas la lesión.', [
    ['Esperar', [1, 'Has animado desde la banda. Dicen que se te oía más que al entrenador.', { felicidad: 1, atributos: { disciplina: 0.8 } }]],
    ['Jugar un rato', [1, 'Has aguantado diez minutos. Han merecido la pena, más o menos.', { felicidad: 2, salud: -2 }], [1, 'Al segundo salto has notado que no era buena idea.', { felicidad: -4, salud: -5 }]],
    ['Preguntar al médico', [1, 'Te ha dicho que dos semanas más. Ibas buscando otra respuesta.', { salud: 1 }]],
  ], { si: 'lesionado', repetirTras: 6, peso: 3 }),
  pasa('visita-rehabilitacion', 14, 90, 'En rehabilitación alguien de ochenta años ha levantado más peso que tú.', { si: 'lesionado', felicidad: 2, repetirTras: 10 }),
  pasa('siesta-larga', 30, 90, 'Te has quedado dormid[o|a] en el sofá a las cinco y te has despertado sin saber en qué año estabas.', { felicidad: 1 }),
];
