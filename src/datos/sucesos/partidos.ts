import { elige, type FichaSuceso } from './fichas';

/** En equipo: aquí hay partidos, ligas y finales. */
export const DE_EQUIPO = ['aficion:futbol', 'aficion:baloncesto', 'aficion:voleibol', 'aficion:rugby', 'aficion:beisbol'];
/** Uno contra uno. */
export const DE_DUELO = ['aficion:tenis', 'aficion:padel', 'aficion:boxeo', 'aficion:kickboxing', 'aficion:muaythai', 'aficion:karate', 'aficion:taekwondo', 'aficion:judo', 'aficion:jiujitsu', 'aficion:lucha', 'aficion:artes'];
const equipo = { momentos: ['deporte' as const], claves: DE_EQUIPO, repetirTras: 3, peso: 3 }, duelo = { momentos: ['deporte' as const], claves: DE_DUELO, repetirTras: 3, peso: 3 };
const FINAL: [string, number, number] = ['partido-final', 1, 1];

/** Lo que decides en un partido decide el partido, y ganar la semifinal lleva a la final. */
export const PARTIDOS: FichaSuceso[] = [
  elige('partido-ultimo', 8, 58, 'Último minuto de la semifinal de tu liga, empatados, y la última jugada es tuya.', [
    [{ texto: 'Jugártela sin ayuda', prueba: { de: 'deporte', dificultad: 42 } }, [1, '¡Dentro! Habéis ganado la semifinal. El año que viene jugáis la final.', { felicidad: 11, habilidad: ['deporte', 2], reputacion: 2, luego: FINAL }], [1, 'Fuera por un palmo. Han marcado ellos en la jugada siguiente y estáis eliminados.', { felicidad: -8 }]],
    ['Pasar a quien está mejor colocado', [3, 'Pase, punto y victoria. Nadie recuerda el pase, menos tú. El año que viene, la final.', { felicidad: 8, luego: FINAL }], [2, 'Ha fallado. Le has abrazado igual, pero estáis eliminados.', { felicidad: -4, reputacion: 1 }]],
    ['Aguantar y esperar a la prórroga', [1, 'En la prórroga habéis ganado con las piernas de otro. Os espera la final.', { felicidad: 7, energia: -10, luego: FINAL }], [1, 'En la prórroga os han pasado por encima.', { felicidad: -5, energia: -10 }]],
  ], equipo),
  elige('partido-final', 9, 60, 'La final de la liga. Grada llena, piernas temblando. Vais perdiendo por la mínima y todos te miran.', [
    [{ texto: 'Echarte el equipo a la espalda', prueba: { de: 'deporte', dificultad: 46 } }, [1, '¡Habéis remontado y sois campeones de liga! Te han llevado a hombros hasta el aparcamiento.', { felicidad: 18, reputacion: 6, popularidad: 2, habilidad: ['deporte', 4], deja: 'campeon' }], [1, 'Lo has intentado todo y no ha entrado nada. Subcampeones, que suena mejor de lo que duele.', { felicidad: -8, habilidad: ['deporte', 2] }]],
    [{ texto: 'Reunir al equipo y hablarles', prueba: { de: 'carisma', dificultad: 48 } }, [1, 'Has dicho cuatro frases y habéis salido como otro equipo. ¡Campeones de liga!', { felicidad: 17, reputacion: 7, atributos: { carisma: 2 }, deja: 'campeon' }], [1, 'El discurso era bueno. El otro equipo, mejor.', { felicidad: -6 }]],
    ['Jugar sucio para parar al mejor de ellos', [1, 'Le has parado, habéis ganado la liga y nadie os ha dado la mano.', { felicidad: 6, reputacion: -6, deja: 'campeon' }], [2, 'Expulsión. Habéis jugado con uno menos y habéis perdido la final por eso.', { felicidad: -12, reputacion: -6 }]],
  ], { encadenado: true, importante: true }),
  elige('partido-penalti', 7, 58, 'Penalti a favor en el descuento. Nadie quiere tirarlo.', [
    [{ texto: 'Tirarlo tú', prueba: { de: 'deporte', dificultad: 40 } }, [1, 'Portero a un lado, balón al otro. Partido ganado.', { felicidad: 10, habilidad: ['deporte', 2] }], [1, 'Al palo. Has oído el ruido toda la semana. Habéis perdido.', { felicidad: -8 }]],
    ['Dárselo al más joven', [1, 'Ha marcado y ha llorado. Tú, casi.', { felicidad: 8, reputacion: 2 }], [1, 'Lo ha fallado. Le has acompañado a casa.', { felicidad: -3, reputacion: 2 }]],
    ['Mirar al suelo', [1, 'Lo ha tirado otro. Habéis ganado y no sabes si celebrarlo.', { felicidad: 1 }], [1, 'Lo ha tirado otro y se ha ido fuera. Habéis perdido.', { felicidad: -4 }]],
  ], { ...equipo, claves: ['aficion:futbol'] }),
  elige('partido-pelea', 14, 50, 'Un rival te ha dado un golpe feo cuando no miraba nadie y se ríe.', [
    ['Devolvérsela', [2, 'Tarjeta roja y tres partidos sin jugar. El equipo ha perdido sin ti.', { felicidad: -7, reputacion: -4 }], [1, 'Ha acabado en pelea y él, en el hospital. Te han denunciado.', { felicidad: -10, reputacion: -7, detenido: 'pelea' }]],
    ['Contestar jugando mejor', [2, 'Has hecho el partido de tu vida delante de él. Partido ganado.', { felicidad: 10, habilidad: ['deporte', 1] }], [1, 'Habéis perdido, pero ha dejado de reírse.', { felicidad: 2 }]],
    ['Quejarte al árbitro', [1, 'No ha visto nada. Nunca ven nada.', { felicidad: -3 }]],
  ], equipo),
  elige('partido-lesion', 12, 58, 'Te has hecho daño en la primera parte y no quedan cambios.', [
    ['Seguir jugando', [1, 'Has aguantado cojeando y habéis ganado. El médico no ha aplaudido.', { felicidad: 7, salud: -6 }], [1, 'Has empeorado y habéis perdido. Dos meses sin jugar.', { felicidad: -7, salud: -11, energia: -10 }]],
    ['Salir', [1, 'Habéis resistido con uno menos hasta el empate.', { felicidad: 1, salud: -2 }]],
    ['Ponerte de portero', [2, 'Has parado dos balones con la cara. Victoria histórica.', { felicidad: 9, salud: -3 }], [1, 'Te han metido cinco. Uno, desde el centro del campo.', { felicidad: -3 }]],
  ], { ...equipo, claves: ['aficion:futbol'] }),
  elige('partido-amano', 18, 50, 'Alguien te ofrece {dinero:900} para que perdáis el partido del domingo.', [
    ['Aceptar', [1, 'Habéis perdido por dos fallos tontos. Los tuyos. Nadie sospecha.', { dinero: ['Dinero de origen ilegal', 900], felicidad: -7, delito: 'timo' }], [1, 'Lo estaban investigando. Te han detenido con el sobre en la mochila.', { felicidad: -13, reputacion: -10, detenido: 'timo' }]],
    ['Decir que no', [1, 'Habéis perdido igual, pero limpiamente.', { felicidad: 1 }], [1, 'Habéis ganado. Te ha sabido a doble.', { felicidad: 9 }]],
    ['Contárselo al club', [1, 'Han echado a dos personas. En el vestuario te han hecho sitio.', { felicidad: 3, reputacion: 5 }]],
  ], { ...equipo, peso: 1.5, repetirTras: 12 }),
  elige('partido-capitan', 10, 55, 'El equipo tiene que elegir capitán y han dicho tu nombre.', [
    ['Aceptar', [2, 'Has llevado el brazalete todo el año. Habéis quedado terceros y nadie se ha ido.', { felicidad: 8, atributos: { carisma: 1.5, social: 1 }, reputacion: 2 }], [1, 'Os habéis peleado por el orden de las duchas. Mandar era esto.', { felicidad: -2, atributos: { carisma: 1 } }]],
    ['Proponer a otra persona', [1, 'Ha sido buena idea. Te consulta todo.', { felicidad: 4, reputacion: 1 }]],
    ['Echarlo a suertes', [1, 'Ha salido el que menos quería. Ha sido el mejor capitán que habéis tenido.', { felicidad: 5 }]],
  ], { ...equipo, repetirTras: 15 }),
  elige('duelo-final', 8, 65, 'Final del torneo de tu club. Tu rival es claramente mejor.', [
    [{ texto: 'Atacar desde el principio', prueba: { de: 'deporte', dificultad: 46 } }, [1, 'No se lo esperaba. ¡Has ganado el torneo! La copa mide nueve centímetros.', { felicidad: 14, reputacion: 3, habilidad: ['deporte', 3], deja: 'campeon' }], [1, 'Has durado lo que un estornudo. Finalista, eso sí.', { felicidad: -5 }]],
    [{ texto: 'Resistir y esperar su error', prueba: { de: 'disciplina', dificultad: 50 } }, [1, 'Se ha desesperado antes que tú. ¡Torneo ganado!', { felicidad: 14, reputacion: 3, energia: -8, deja: 'campeon' }], [1, 'El error no ha llegado. El cansancio, sí.', { felicidad: -4, energia: -8 }]],
    ['Disfrutar, pase lo que pase', [2, 'Has perdido riéndote. Os habéis ido a cenar juntos.', { felicidad: 6 }], [1, 'Sin presión te ha salido el día de tu vida. ¡Has ganado!', { felicidad: 13, deja: 'campeon' }]],
  ], duelo),
  elige('duelo-trampa', 9, 65, 'La última bola ha tocado la línea. Tu rival no lo ha visto y el punto te daría el partido.', [
    ['Decir la verdad', [1, 'Has perdido el partido y te has ganado al público.', { felicidad: 4, reputacion: 4 }], [1, 'Se ha repetido el punto y lo has ganado de verdad.', { felicidad: 10, reputacion: 4 }]],
    ['Callarte', [1, 'Has ganado. En la foto sales mirando a otro lado.', { felicidad: 2 }], [1, 'Había un vídeo. Te han quitado el partido y el saludo.', { felicidad: -8, reputacion: -6 }]],
    ['Decir que no lo has visto bien', [1, 'Habéis repetido el punto. Ha entrado el suyo.', { felicidad: -1, reputacion: 1 }]],
  ], { ...duelo, claves: ['aficion:tenis', 'aficion:padel'] }),

  // Otras actividades en las que lo que decides decide cómo acaban
  elige('arte-premio', 12, 90, 'Un concurso importante acepta lo que haces, pero hay que entregarlo mañana.', [
    [{ texto: 'Terminarlo esta noche', prueba: { de: 'creatividad', dificultad: 48 } }, [1, '¡Primer premio! El jurado ha hablado de «urgencia». Tenían razón.', { felicidad: 14, reputacion: 4, popularidad: 2, dinero: ['Premio de un concurso', 1200] }], [1, 'Has entregado algo a medio secar. Ni lo mencionan.', { felicidad: -4, energia: -10 }]],
    ['Mandar algo antiguo', [1, 'Mención especial. Llevaba años en un cajón.', { felicidad: 6 }], [1, 'No ha pasado el corte.', { felicidad: -2 }]],
    ['No presentarte', [1, 'Ha ganado alguien peor. O eso te dices.', { felicidad: -3 }]],
  ], { momentos: ['arte'], repetirTras: 8, peso: 1.5 }),
  elige('fiesta-botella', 18, 45, 'En la fiesta, dos personas han empezado a empujarse y una lleva una botella en la mano.', [
    ['Ponerte en medio', [2, 'Se han calmado. Alguien te ha invitado a todo el resto de la noche.', { felicidad: 5, reputacion: 3 }], [1, 'El golpe te lo has llevado tú. Seis puntos en la ceja.', { salud: -7, felicidad: -4, reputacion: 2 }]],
    ['Entrar en la pelea', [1, 'Has ganado, si a eso se le puede llamar ganar.', { felicidad: -2, reputacion: -3 }], [2, 'Cuando ha llegado la policía, quien seguía pegando eras tú.', { felicidad: -10, reputacion: -5, detenido: 'pelea' }]],
    ['Avisar a seguridad', [1, 'Se han llevado a los dos. La música no ha parado ni un segundo.', { felicidad: 2 }]],
  ], { momentos: ['fiesta'], repetirTras: 9 }),
  elige('fiesta-algo', 18, 40, 'En el baño de la fiesta te ofrecen una bolsita. «Solo hoy», dicen.', [
    ['Guardártela', [1, 'La has tirado al volver a casa. O eso te cuentas.', { felicidad: -2, delito: 'posesion' }], [1, 'Había un control a la salida y la llevabas en el bolsillo.', { felicidad: -9, detenido: 'posesion' }]],
    ['Decir que no', [1, 'Nadie ha insistido. Has vuelto a bailar.', { felicidad: 3 }]],
    ['Irte de la fiesta', [1, 'Has llegado a casa a una hora en la que aún había luz en la cocina.', { felicidad: 2, energia: 3 }]],
  ], { momentos: ['fiesta'], repetirTras: 12, peso: 0.8 }),
  elige('compra-bolso', 14, 80, 'Al llegar a casa ves que llevas algo que no has pagado: se quedó en el fondo de la bolsa.', [
    ['Volver a pagarlo', [1, 'La dependienta no sabía qué cara poner. Te ha hecho descuento.', { felicidad: 5, reputacion: 1 }]],
    ['Quedártelo', [2, 'Nadie ha dicho nada. Lo usas poco.', { felicidad: -1 }], [1, 'Te habían grabado. Han venido a casa por algo que vale menos que el papeleo.', { felicidad: -7, detenido: 'hurto' }]],
    ['Dejarlo en la puerta al día siguiente', [1, 'Lo has dejado en un sobre con una nota. La han pegado en la caja.', { felicidad: 4 }]],
  ], { momentos: ['compras'], repetirTras: 15 }),
  elige('naturaleza-perdido', 12, 80, 'Se ha hecho de noche en el monte y el camino ya no está donde estaba.', [
    [{ texto: 'Orientarte y seguir', prueba: { de: 'inteligencia', dificultad: 50 } }, [1, 'Has salido a la carretera a medianoche con una dignidad enorme.', { felicidad: 9, atributos: { disciplina: 1 } }], [1, 'Has caminado en círculo hasta el amanecer. Un esguince y un rescate.', { salud: -8, felicidad: -6 }]],
    ['No moverte y pedir ayuda', [1, 'Han venido a buscarte tres horas después, con termo.', { felicidad: 3, salud: -1 }]],
    ['Seguir el río', [2, 'El río iba a un pueblo. En el pueblo había sopa.', { felicidad: 7 }], [1, 'El río iba a una cascada. Menos mal que se oía.', { felicidad: -3, salud: -4 }]],
  ], { momentos: ['naturaleza'], repetirTras: 12, peso: 1.5 }),
  elige('juego-torneo', 10, 80, 'Torneo local. Has llegado a la última partida y todo depende de una jugada.', [
    [{ texto: 'Arriesgar', prueba: { de: 'inteligencia', dificultad: 50 } }, [1, 'Jugada maestra. Primer premio y una silla con tu nombre.', { felicidad: 12, reputacion: 2, dinero: ['Premio de un torneo', 300] }], [1, 'Lo has visto perfecto. Tu rival también lo ha visto.', { felicidad: -5 }]],
    ['Jugar sobre seguro', [1, 'Tablas. Os habéis repartido el premio y las patatas.', { felicidad: 5, dinero: ['Premio de un torneo', 150] }]],
    ['Distraer a tu rival', [1, 'Ha funcionado. Has ganado con un ataque de tos.', { felicidad: 4, reputacion: -2, dinero: ['Premio de un torneo', 300] }], [1, 'Te han descalificado por toser demasiado.', { felicidad: -5, reputacion: -3 }]],
  ], { momentos: ['juego'], repetirTras: 7, peso: 1.5 }),
];
