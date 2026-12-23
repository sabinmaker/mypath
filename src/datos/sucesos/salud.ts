import { elige, pasa, type FichaSuceso } from './fichas';

/** Hábitos, adicciones, enfermedad, mascotas y tiempo libre. */
export const SALUD: FichaSuceso[] = [
  elige('copa-diaria', 22, 70, 'Te sirves una copa nada más llegar a casa. Cuentas los días y llevas dos semanas seguidas.', [
    ['Guardar la botella', [1, 'Has guardado la botella. La primera semana ha costado más de lo que esperabas.', { felicidad: 2 }]],
    ['Es solo una copa', [2, 'La copa se ha convertido en dos, y las dos en costumbre.', { adiccion: ['alcohol', 28] }], [1, 'Al cabo de un mes te has cansado y lo has dejado sin más.', {}]],
    ['Dejarla solo para el fin de semana', [2, 'El sábado sabe mejor. Los martes se han vuelto infusiones.', { felicidad: 2 }], [1, 'El fin de semana ha empezado a caer en miércoles.', { adiccion: ['alcohol', 25] }]],
  ], { si: 'noBebe', importante: true, repetirTras: 14 }),
  elige('beber-aviso', 22, 85, 'Has llegado tarde por tercera vez este mes y todos saben por qué. Alguien te pone una tarjeta en la mano: un grupo de ayuda.', [
    ['Ir a la primera reunión', [1, 'Has dicho tu nombre en voz alta en una sala llena de gente a la que no conocías. No has vuelto a beber.', { supera: 'alcohol', felicidad: 6, salud: 4 }], [1, 'Has ido tres veces y lo has dejado. La tarjeta sigue en tu cartera.', { felicidad: -4 }]],
    ['Romper la tarjeta', [1, 'Has roto la tarjeta y te has servido otra.', { adiccion: ['alcohol', 8], felicidad: -5 }]],
    ['Contárselo a tu familia', [1, 'Nadie se ha sorprendido. Se han turnado para acompañarte hasta que has podido.', { supera: 'alcohol', felicidad: 4, salud: 3 }], [1, 'Os habéis abrazado. A la semana siguiente has vuelto a beber.', { felicidad: -3 }]],
  ], { si: 'bebe', importante: true, repetirTras: 6, peso: 3 }),
  elige('apuesta-partido', 18, 55, 'Un amigo ha ganado {dinero:400} apostando a un partido. Te enseña la aplicación.', [
    ['Descargarla', [2, 'Has ganado las tres primeras veces. Es justo así como empieza.', { dinero: ['Apuestas', 60], adiccion: ['apuestas', 28] }], [2, 'Has perdido {dinero:30} en diez minutos y la has borrado.', { dinero: ['Apuestas', -30] }]],
    ['Decirle que no', [1, 'Le has dicho que no. Dos meses después te ha pedido dinero prestado.', { felicidad: 1 }]],
    ['Apostar solo una vez, y poco', [1, 'Has perdido {dinero:10} y la curiosidad.', { dinero: ['Apuestas', -10] }], [1, 'Has ganado. Ese ha sido el problema.', { dinero: ['Apuestas', 45], adiccion: ['apuestas', 25] }]],
  ], { si: 'noApuesta', repetirTras: 15 }),
  elige('movil', 13, 45, 'El móvil dice que este mes has pasado seis horas diarias mirándolo.', [
    ['Poner un límite', [2, 'Has sacado el móvil de la habitación. Duermes mejor y te aburres un poco, que también está bien.', { felicidad: 3, salud: 1 }], [1, 'El límite ha durado dos días.', { felicidad: -1 }]],
    ['Quitar el aviso', [1, 'Has quitado el aviso. Problema resuelto.', { adiccion: ['pantallas', 30] }]],
    ['Pasar un mes con un teléfono viejo', [2, 'Al principio te sobraban las manos. Luego has terminado tres libros.', { felicidad: 5, atributos: { disciplina: 1 } }], [1, 'Te has perdido dos quedadas y un cumpleaños. Has vuelto al otro.', { felicidad: -2 }]],
  ], { si: 'noPantallas', repetirTras: 12 }),
  elige('pastillas', 25, 80, 'Las pastillas para dormir que te recetaron se acaban, y sin ellas no pegas ojo.', [
    ['Dejarlas poco a poco', [1, 'Han sido tres semanas malas. Después, has vuelto a dormir por tu cuenta.', { felicidad: 1 }]],
    ['Pedir otra caja', [2, 'A una caja le ha seguido otra. Ya no sabes dormir sin ellas.', { adiccion: ['pastillas', 30] }], [1, 'Con la segunda caja has tenido bastante.', {}]],
    ['Consultar a un especialista en sueño', [3, 'Te ha cambiado los horarios y media vida. Duermes sin nada.', { dinero: ['Médico', -90], habito: ['sueno', 1], felicidad: 3 }], [1, 'La lista de espera es de seis meses. Mientras tanto, cuentas ovejas.', { felicidad: -2 }]],
  ], { repetirTras: 25, peso: 0.6 }),
  elige('despertador', 18, 60, 'Has empezado a robarle horas al sueño para llegar a todo.', [
    ['Seguir así', [1, 'Has ganado horas y has perdido paciencia.', { habito: ['sueno', 0], felicidad: -1 }]],
    ['Acostarte antes', [1, 'Has empezado a acostarte a tu hora. El mundo no se ha hundido.', { habito: ['sueno', 2], felicidad: 2 }]],
    ['Dejar de hacer alguna cosa', [1, 'Has tachado dos compromisos. Nadie ha protestado.', { felicidad: 3 }]],
  ], { repetirTras: 20 }),
  pasa('sin-aliento', 28, 75, 'Has corrido detrás del autobús y has tenido que sentarte en el bordillo. El conductor te ha esperado por pena.', { si: 'parado', felicidad: -4, repetirTras: 15 }),
  pasa('digestion', 25, 70, 'El botón del pantalón ha salido disparado en mitad de una comida familiar.', { si: 'comeMal', felicidad: -2, repetirTras: 20 }),
  pasa('visita-hospital', 10, 95, '{persona} ha venido a verte mientras estabas mal y se ha quedado hasta que te has dormido.', { si: 'enfermo', con: 'amigo', cercania: 9, felicidad: 6, repetirTras: 4, peso: 4 }),
  pasa('sala-espera', 18, 95, 'En la sala de espera has hablado con alguien que está pasando por lo mismo que tú. Te has ido con menos miedo.', { si: 'enfermo', felicidad: 5, repetirTras: 6, peso: 3 }),
  pasa('perro-nieve', 7, 90, 'Tu perro ha visto la nieve por primera vez y ha perdido la cabeza.', { si: 'conPerro', felicidad: 5, repetirTras: 20 }),
  pasa('perro-presenta', 16, 80, 'Tu perro se ha enredado con otro en el parque. Al otro lado de la correa estaba {persona}.', { si: 'conPerro', conoce: 50, felicidad: 4, repetirTras: 12 }),
  elige('veterinario', 20, 90, 'Tu mascota no come desde ayer. La operación cuesta {dinero:600}.', [
    ['Pagarla', [4, 'Ha salido bien. A la semana ya estaba tirando cosas de la mesa.', { dinero: ['Mascotas', -600], felicidad: 7 }], [1, 'Se ha quedado delicada, pero sigue contigo.', { dinero: ['Mascotas', -600], felicidad: 1 }]],
    ['Probar antes con dieta y reposo', [1, 'Con caldo y paciencia se ha recuperado.', { felicidad: 5 }], [1, 'Ha tardado meses en volver a ser la de siempre. Te sientes culpable.', { felicidad: -6 }]],
    ['Pedir una segunda opinión', [1, 'Era algo que se había comido. Ha costado {dinero:80} y un calcetín.', { dinero: ['Mascotas', -80], felicidad: 5 }], [1, 'Han dicho lo mismo. La operación ha ido bien.', { dinero: ['Mascotas', -660], felicidad: 5 }]],
  ], { si: 'conMascota', repetirTras: 10 }),
];
