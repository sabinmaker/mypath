import { elige, pasa, type FichaSuceso } from './fichas';

/** Momentos que ponen a prueba tu forma de ser. Lo que decides aquí, repetido, acaba cambiándote. */
export const CARACTER: FichaSuceso[] = [
  // Infancia
  elige('car-caramelo', 5, 9, 'Tu abuela te da un caramelo y te promete otro si aguantas una hora sin comértelo.', [
    ['Esperar', [3, 'Has aguantado una hora mirándolo. Dos caramelos. Has entendido algo importante.', { felicidad: 4, atributos: { disciplina: 1.5 }, caracter: ['paciente', 1.6] }], [1, 'Has aguantado cincuenta y ocho minutos.', { felicidad: 1, caracter: ['paciente', 0.8] }]],
    ['Comértelo ya', [1, 'Estaba buenísimo. Lo otro era solo una promesa.', { felicidad: 3, caracter: ['impulsivo', 1.6] }]],
    ['Dárselo a quien tengas al lado', [1, 'Tu abuela te ha mirado de otra manera. Y te ha dado dos.', { felicidad: 5, caracter: ['generoso', 1.4] }]],
    [{ texto: 'Negociar tres caramelos', solo: 'ambicioso' }, [1, 'Te has llevado tres. Tu abuela aún lo cuenta.', { felicidad: 6, habilidad: ['negocios', 3] }]],
  ], { peso: 1.4 }),
  elige('car-habitacion', 6, 16, 'Tu habitación parece el lugar de un pequeño accidente aéreo.', [
    ['Ordenarla de arriba abajo', [1, 'Ha aparecido un calcetín que dabas por muerto.', { felicidad: 1, atributos: { disciplina: 1 }, caracter: ['responsable', 1.6] }]],
    ['Meterlo todo debajo de la cama', [1, 'Desde la puerta parece ordenada. Es lo que cuenta.', { felicidad: 2, caracter: ['desordenado', 1.6] }]],
    ['Ordenar solo la mitad que se ve', [1, 'Media habitación impecable. La otra media, zona salvaje.', { felicidad: 1 }]],
    [{ texto: 'Decir que es una instalación artística', solo: 'creativo' }, [1, 'Has puesto un cartel con título y precio. Nadie se ha atrevido a tocarla.', { felicidad: 5, atributos: { creatividad: 1.5 } }]],
  ], { repetirTras: 6 }),
  elige('car-ultimo', 6, 14, 'Tu equipo pierde por uno y queda una jugada. El balón llega a ti.', [
    [{ texto: 'Jugártela', prueba: { de: 'fisico', dificultad: 42 } }, [1, 'Ha entrado. Te han llevado a hombros.', { felicidad: 11, atributos: { fisico: 1 }, habilidad: ['deporte', 3], caracter: ['competitivo', 1.8] }], [1, 'Has fallado. El silencio ha durado muchísimo.', { felicidad: -6, caracter: ['competitivo', 1] }]],
    ['Pasársela a alguien mejor colocado', [2, 'Ha marcado y ha venido corriendo a abrazarte.', { felicidad: 7, habilidad: ['liderazgo', 2], caracter: ['generoso', 1.2] }], [1, 'Tampoco ha entrado, pero habéis perdido juntos.', { felicidad: -1 }]],
    ['Esconderte un poco', [1, 'El balón se ha ido a otro. Nadie te ha dicho nada.', { felicidad: -2, caracter: ['timido', 1.2] }]],
  ]),
  elige('car-delegado', 8, 17, 'En clase buscan a alguien que sea la voz de todos ante el profesorado.', [
    [{ texto: 'Presentarte', prueba: { de: 'carisma', dificultad: 40 } }, [1, 'Has ganado. Ahora todo el mundo te cuenta sus problemas.', { felicidad: 6, habilidad: ['liderazgo', 5], atributos: { carisma: 1.5 }, caracter: ['responsable', 1.2] }], [1, 'Has sacado cuatro votos. Uno era tuyo.', { felicidad: -4, habilidad: ['liderazgo', 2] }]],
    ['Hacer campaña por otra persona', [1, 'Has diseñado los carteles y ha arrasado.', { felicidad: 3, habilidad: ['ingenio', 2] }]],
    ['No levantar la mano', [1, 'Has estudiado con interés el estuche hasta que ha pasado el peligro.', { caracter: ['introvertido', 1.2] }]],
  ], { si: 'colegio' }),
  elige('car-rechazo-juego', 6, 12, 'No te han elegido para jugar en el recreo.', [
    ['Inventarte un juego mejor', [2, 'A los diez minutos jugaban todos al tuyo.', { felicidad: 7, atributos: { creatividad: 1 }, habilidad: ['ingenio', 3], caracter: ['creativo', 1.4] }], [1, 'Nadie lo ha entendido, pero a ti te ha encantado.', { felicidad: 2, atributos: { creatividad: 1 }, caracter: ['creativo', 1] }]],
    ['Leer en un rincón', [1, 'Has terminado el libro. El recreo se te ha hecho corto.', { felicidad: 1, habilidad: ['intelecto', 2], caracter: ['introvertido', 1.4] }]],
    ['Acordarte de quién ha sido', [1, 'Has apuntado los nombres. Todos.', { felicidad: -2, caracter: ['rencoroso', 1.4] }]],
  ], { si: 'colegio' }),

  // Juventud
  elige('car-fiesta-sola', 14, 30, 'Te invitan a una fiesta en la que no conoces a nadie.', [
    [{ texto: 'Ir y presentarte a todo el mundo', prueba: { de: 'carisma', dificultad: 45 } }, [1, 'A medianoche parecía tu fiesta.', { felicidad: 7, atributos: { carisma: 1.5 }, caracter: ['extrovertido', 1.8] }], [1, 'Has dicho tu nombre once veces y no recuerdas ninguno.', { felicidad: 0, atributos: { carisma: 1 }, caracter: ['extrovertido', 1] }]],
    ['Ir y quedarte junto a la comida', [2, 'Has hablado con el perro de la casa. Muy interesante.', { felicidad: 2 }], [1, 'Junto a la comida estaba la mejor conversación de la noche.', { felicidad: 5, atributos: { carisma: 1 } }]],
    ['Quedarte en casa', [1, 'Sofá, manta y ninguna conversación sobre el tiempo.', { felicidad: 3, caracter: ['introvertido', 1.6] }]],
  ], { repetirTras: 9 }),
  elige('car-grupo', 13, 26, 'En el trabajo en grupo nadie hace nada y se entrega mañana.', [
    ['Hacerlo tú todo', [1, 'Has terminado a las cuatro. Todos tenéis la misma nota.', { felicidad: -2, energia: -6, atributos: { disciplina: 1 }, caracter: ['responsable', 1.6] }]],
    ['Repartir tareas y vigilar', [2, 'Ha funcionado. Alguien te ha llamado «jefe» sin ironía.', { felicidad: 4, habilidad: ['liderazgo', 4] }], [1, 'Has mandado diecinueve mensajes. Ha contestado uno, con un pulgar.', { felicidad: -3, habilidad: ['liderazgo', 2] }]],
    ['Esperar un milagro', [1, 'El milagro no ha venido a clase.', { felicidad: -4, caracter: ['perezoso', 1.6] }]],
  ], { si: ['colegio'], repetirTras: 5 }),
  elige('car-mirar-movil', 16, 60, 'Alguien muy cercano se ha dejado el teléfono encima de la mesa, desbloqueado.', [
    ['No mirar', [1, 'Le has dado la vuelta. Hay cosas que no se preguntan a un teléfono.', { felicidad: 1, caracter: ['leal', 1.4] }]],
    ['Echar un vistazo', [2, 'No había nada raro. Lo raro has sido tú.', { felicidad: -4, caracter: ['desconfiado', 1.6] }], [1, 'Te estaban preparando una sorpresa. Ya no lo es.', { felicidad: -2, caracter: ['desconfiado', 0.8] }]],
    ['Llevárselo donde esté', [1, 'Lo llevaba buscando una hora. Te ha dado un abrazo.', { felicidad: 3, caracter: ['generoso', 0.8] }]],
  ], { repetirTras: 14 }),

  // Edad adulta
  elige('car-encargo', 20, 58, 'Te ofrecen dirigir algo grande: más dinero, más horas y ningún fin de semana libre.', [
    ['Aceptarlo', [2, 'Lo has sacado adelante. Ahora saben de qué eres capaz.', { felicidad: 4, rendimiento: 10, reputacion: 4, energia: -12, dinero: ['Un encargo especial', 1800], habilidad: ['liderazgo', 4], caracter: ['ambicioso', 2] }], [1, 'Te ha venido grande y se ha notado.', { felicidad: -6, rendimiento: -6, energia: -12, habilidad: ['liderazgo', 2], caracter: ['ambicioso', 1] }]],
    ['Decir que no', [1, 'Has cenado en casa todos los días. Nadie te lo ha premiado y no hacía falta.', { felicidad: 4, caracter: ['tranquilo', 1.6] }]],
    ['Proponer a otra persona', [1, 'Le ha ido bien y no olvida quién habló en su favor.', { felicidad: 3, reputacion: 3, caracter: ['generoso', 1.4] }]],
  ], { si: 'trabaja', repetirTras: 12 }),
  elige('car-vuelo', 20, 75, 'Han cancelado tu vuelo y la cola para reclamar da la vuelta al aeropuerto.', [
    ['Esperar sin perder la calma', [1, 'Has terminado un libro y te han dado un asiento mejor.', { felicidad: 3, caracter: ['paciente', 1.6] }]],
    ['Montar un escándalo', [1, 'Te han atendido antes. También te han grabado.', { felicidad: -1, reputacion: -3, caracter: ['impulsivo', 1.6] }], [1, 'Has perdido el turno, la voz y las formas.', { felicidad: -5, caracter: ['impulsivo', 1.2] }]],
    ['Dormir en un hotel y mañana será otro día', [1, 'Has dormido del tirón. El vuelo de la mañana iba medio vacío.', { felicidad: 2, dinero: ['Una noche de hotel', -90], caracter: ['tranquilo', 0.8] }]],
    [{ texto: 'Decir que será por algo', solo: 'optimista' }, [1, 'Has visto una ciudad que no pensabas ver. Era por algo.', { felicidad: 7 }]],
  ], { repetirTras: 12 }),
  elige('car-derrota', 16, 65, 'Has perdido contra alguien a quien siempre habías ganado.', [
    ['Felicitarle y pedir la revancha', [1, 'Ha dicho que cuando quieras. Ya tienes algo que entrenar.', { felicidad: 2, atributos: { disciplina: 1 }, caracter: ['competitivo', 1.8] }]],
    ['Quitarle importancia', [1, 'Era solo un juego. Esta vez lo has dicho de verdad.', { felicidad: 2, caracter: ['tranquilo', 1.4] }]],
    ['No volver a jugar', [1, 'Has guardado el equipo en el trastero. Ganabas tú, y así se queda.', { felicidad: -3, caracter: ['rencoroso', 1] }]],
    [{ texto: 'Buscar excusas', solo: 'competitivo' }, [1, 'El sol, el suelo y los zapatos. Tu lista era completísima.', { felicidad: -2 }]],
  ], { repetirTras: 10 }),
  elige('car-noticia', 25, 80, 'Lees que todo va a ir a peor. Lo dice gente con gráficos.', [
    ['Prepararte para lo malo', [1, 'Has llenado un armario de latas. Duermes algo mejor.', { felicidad: -2, dinero: ['Por si acaso', -120], caracter: ['pesimista', 1.6] }]],
    ['Pensar en lo que puedes hacer tú', [1, 'Has empezado por el portal de casa. Ya es algo.', { felicidad: 4, reputacion: 2, caracter: ['optimista', 1.8] }]],
    ['Apagar el teléfono', [1, 'Fuera hacía una tarde estupenda.', { felicidad: 3 }]],
  ], { repetirTras: 12 }),
  elige('car-estafa', 25, 90, 'Una voz muy amable dice llamar de tu banco y te pide una clave.', [
    ['Colgar y llamar tú al banco', [1, 'Era una estafa. En el banco te han dado las gracias.', { felicidad: 3, atributos: { inteligencia: 0.5 }, caracter: ['desconfiado', 1] }]],
    ['Pedirle que te lo mande por carta', [1, 'Ha colgado. La carta no ha llegado nunca.', { felicidad: 2, caracter: ['prudente', 1.2] }]],
    [{ texto: 'Seguirle el juego para reírte', solo: 'desconfiado' }, [1, 'Le has tenido cuarenta minutos buscando una sucursal que no existe.', { felicidad: 8 }]],
    ['Dársela, parecía de fiar', [2, 'Tu cuenta ha pagado un televisor en otro continente.', { felicidad: -10, dinero: ['Estafa', -900], caracter: ['desconfiado', 2.4] }], [1, 'El banco ha bloqueado el cargo a tiempo. Vaya susto.', { felicidad: -4, caracter: ['desconfiado', 1.6] }]],
  ], { repetirTras: 18 }),
  elige('car-idea', 18, 70, 'A las tres de la mañana se te ha ocurrido una idea que no te deja dormir.', [
    [{ texto: 'Levantarte y ponerte con ella', prueba: { de: 'creatividad', dificultad: 50 } }, [1, 'De día seguía siendo buena. Rarísimo.', { felicidad: 8, atributos: { creatividad: 1.5 }, habilidad: ['ingenio', 4], caracter: ['creativo', 1.8] }], [1, 'De día no se entendía ni tu letra.', { felicidad: 0, energia: -4, atributos: { creatividad: 1 }, caracter: ['creativo', 1] }]],
    ['Apuntarla y dormir', [1, 'En el papel pone «pájaro, pero con ruedas».', { felicidad: 3, atributos: { creatividad: 0.5 } }]],
    ['Olvidarla', [1, 'Has dormido ocho horas. Quizá se le ocurra a otro.', { felicidad: 1, energia: 3 }]],
  ], { repetirTras: 10 }),
  elige('car-dinero-amigo', 22, 70, 'Un conocido te pide dinero y promete devolverlo «sin falta».', [
    ['Dejárselo', [2, 'Te lo ha devuelto con una caja de bombones.', { felicidad: 5, caracter: ['generoso', 1.6] }], [1, 'Ahora cruza de acera cuando te ve.', { felicidad: -6, dinero: ['Dinero que no vuelve', -400], caracter: ['desconfiado', 1.6] }]],
    ['Decir que no puedes', [1, 'Lo ha entendido, o eso ha dicho.', { felicidad: -1, caracter: ['prudente', 1.2] }]],
    ['Dejarle la mitad', [1, 'Te ha devuelto la mitad de la mitad. Las matemáticas son lo suyo.', { felicidad: -2, dinero: ['Dinero que no vuelve', -100] }], [1, 'Te lo ha devuelto antes de lo que dijo.', { felicidad: 4, caracter: ['generoso', 0.8] }]],
    [{ texto: 'Pedirle un papel firmado', solo: 'responsable' }, [1, 'Ha firmado y ha pagado el día exacto.', { felicidad: 3, habilidad: ['negocios', 2] }]],
  ], { si: 'conDinero', repetirTras: 14 }),
  elige('car-papeles', 20, 80, 'Tienes una caja con todos los papeles de los últimos años. Alguna carta lleva sello de urgente.', [
    ['Dedicarle el fin de semana', [1, 'Todo en carpetas. Has encontrado una devolución que no habías cobrado.', { felicidad: 2, dinero: ['Una devolución olvidada', 160], caracter: ['responsable', 1.8] }]],
    ['Cerrar la caja', [1, 'La caja sigue ahí. Te mira.', { felicidad: -1, caracter: ['desordenado', 1.6] }], [1, 'Era urgente de verdad. Has pagado un recargo.', { felicidad: -4, dinero: ['Un recargo', -180], caracter: ['desordenado', 1] }]],
    ['Abrir solo la urgente', [1, 'Era de hace dos años. Ya no era urgente.', { felicidad: 2 }]],
  ], { repetirTras: 12 }),

  // Lo que les pasa más a unos que a otros
  pasa('car-solo-bien', 14, 90, 'Has pasado un domingo entero sin hablar con nadie y te ha sentado de maravilla.', { felicidad: 5, atrae: ['introvertido', 'timido'], repetirTras: 9 }),
  pasa('car-cola', 16, 90, 'En la cola del supermercado has acabado contando tu vida a tres personas. Una te ha dado su receta de croquetas.', { felicidad: 4, atrae: ['extrovertido', 'sociable'], repetirTras: 9 }),
  pasa('car-llaves', 16, 90, 'Has buscado las llaves durante una hora. Estaban en la nevera.', { felicidad: -2, atrae: ['desordenado'], repetirTras: 7 }),
  pasa('car-agenda', 18, 80, 'Has terminado todo lo que tenías pendiente. Has añadido «terminar la lista» solo para tacharlo.', { felicidad: 4, rendimiento: 3, atrae: ['responsable', 'trabajador'], repetirTras: 8 }),
  pasa('car-lluvia', 12, 95, 'Has llevado paraguas todo el año por si acaso. Ha llovido el único día que no.', { felicidad: -2, atrae: ['pesimista'], repetirTras: 12 }),
  pasa('car-escalera', 10, 70, 'Has subido las escaleras a la carrera contra alguien que no sabía que competía. Has ganado.', { felicidad: 3, salud: 0.5, atrae: ['competitivo'], repetirTras: 9 }),
  pasa('car-puzle', 8, 95, 'Has terminado un rompecabezas de tres mil piezas. Faltaba una, y te ha dado igual.', { felicidad: 5, atrae: ['paciente', 'tranquilo'], repetirTras: 12 }),
];
