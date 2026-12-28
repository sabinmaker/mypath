import { elige, pasa, type FichaSuceso } from './fichas';

/** De los doce a los treinta. */
export const JUVENTUD: FichaSuceso[] = [
  pasa('j-pelo', 13, 19, 'Te has teñido el pelo en casa. En la caja ponía «castaño». La caja mentía.', { felicidad: 3 }),
  pasa('j-cancion', 13, 22, 'Has encontrado una canción que habla exactamente de ti. La has puesto doscientas veces.', { felicidad: 5 }),
  pasa('j-tren', 15, 26, 'Has cogido un tren en la dirección contraria. Has comido en un pueblo del que no sabías el nombre.', { felicidad: 5 }),
  pasa('j-insomnio', 14, 24, 'Has pasado una noche entera pensando en lo que dijiste hace tres años. Nadie más lo recuerda.', { felicidad: -4 }),
  pasa('j-abuelo-foto', 14, 28, 'Has visto una foto de {persona} a tu edad. Era tu cara, con otro peinado.', { con: 'abuelo', cercania: 8, felicidad: 4 }),
  pasa('j-madre-canta', 14, 28, 'Has pillado a {madre} cantando a voces una canción que creías tuya. Era suya de antes.', { familiar: 'madre', felicidad: 4 }),
  pasa('j-primera-revision', 18, 22, 'Has ido a tu primera revisión médica sin nadie de la familia. No sabías tu grupo sanguíneo.', { felicidad: 1 }),
  pasa('j-lavadora', 18, 27, 'Primera lavadora en serio. Ahora toda tu ropa es rosa.', { felicidad: 1 }),
  elige('j-exposicion', 13, 18, 'Te toca hablar delante de toda la clase y se te ha olvidado el principio.', [
    [{ texto: 'Improvisar', prueba: { de: 'carisma', dificultad: 46 } }, [1, 'Te ha salido mejor que lo ensayado. Han hecho preguntas de verdad.', { felicidad: 7, atributos: { carisma: 2 } }], [1, 'Has dicho «bueno» treinta y dos veces. Alguien las ha contado.', { felicidad: -5 }]],
    ['Leerlo del papel', [1, 'Lo has leído entero sin levantar la vista. Aprobado justo.', { felicidad: -1 }]],
    ['Reírte de la situación', [1, 'Se han reído contigo. Luego te has acordado de todo.', { felicidad: 5 }]],
  ], { si: 'colegio' }),
  elige('j-rumor', 13, 18, 'Corre un rumor sobre {persona} y sabes que es mentira.', [
    ['Desmentirlo delante de todos', [2, 'Se ha acabado en un día. {persona} no te lo ha dicho, pero te guarda sitio.', { cercania: 14, felicidad: 5, reputacion: 2 }], [1, 'Ahora el rumor es sobre ti.', { cercania: 10, felicidad: -4 }]],
    ['Contárselo a solas', [1, 'Ya lo sabía. Le ha servido que fueras tú.', { cercania: 9 }]],
    ['No decir nada', [1, 'El rumor ha durado dos semanas. Tu silencio, algo más.', { cercania: -8, felicidad: -4 }]],
  ], { con: 'companeroClase', si: 'colegio' }),
  elige('j-coche-amigos', 17, 26, 'Vuelves de una fiesta y quien conduce ha bebido.', [
    ['Quitarle las llaves', [2, 'Se ha enfadado una noche y te ha dado las gracias al día siguiente.', { felicidad: 5, reputacion: 2 }]],
    ['Volver andando', [1, 'Dos horas a pie y amanecer incluido. Has llegado.', { energia: -8, felicidad: 2 }]],
    ['Subir igualmente', [3, 'Habéis llegado. Has contado cada curva.', { felicidad: -2 }], [1, 'Un golpe contra un muro. Todos vivos, tú con tres costillas rotas.', { salud: -18, felicidad: -10 }]],
  ], { si: 'noBebe' }),
  elige('j-coche-robado', 16, 24, 'Un conocido te invita a dar una vuelta en un coche que, claramente, no es suyo.', [
    ['Subir', [2, 'Media hora de vuelta y el estómago encogido. No ha pasado nada.', { felicidad: 2, delito: 'coche' }], [2, 'Una patrulla os ha parado en el segundo semáforo.', { felicidad: -8, detenido: 'coche' }]],
    ['Negarte y marcharte', [1, 'Has visto las luces azules desde la parada. A él sí le han parado.', { felicidad: 3 }]],
    ['Convencerle de que lo devuelva', [1, 'Lo ha dejado donde estaba, con el depósito más vacío.', { felicidad: 4, reputacion: 1 }]],
  ], { peso: 0.8 }),
  elige('j-tienda-reto', 14, 18, 'Tus amigos te retan a llevarte algo de una tienda sin pagar.', [
    ['Aceptar el reto', [2, 'Has salido con un pintalabios que no querías y las manos heladas.', { felicidad: -1, delito: 'hurto' }], [1, 'El vigilante te estaba esperando en la puerta. Han llamado a la policía.', { felicidad: -9, reputacion: -4, detenido: 'hurto' }]],
    ['Decir que no', [1, 'Se han burlado cinco minutos. Después han hablado de otra cosa.', { felicidad: 1 }]],
    ['Pagarlo a escondidas y fingir', [1, 'Eres la única persona que ha robado algo con tique.', { felicidad: 5 }]],
  ]),
  elige('j-piso', 18, 28, 'Tu compañero de piso lleva un mes sin fregar. Los platos ya tienen vida propia.', [
    ['Hablarlo con calma', [1, 'Habéis hecho un horario con colores. Ha durado diez días.', { felicidad: 3 }]],
    ['Meter los platos en su cama', [1, 'Ha funcionado. También os ha costado dejar de cenar juntos.', { felicidad: 4 }]],
    ['Fregarlo todo tú', [1, 'Has tardado una tarde. En el fondo había una cuchara de tu abuela.', { felicidad: -2, energia: -5 }]],
  ], { si: 'alquila' }),
  elige('j-beca-extranjero', 18, 25, 'Te ofrecen pasar unos meses estudiando en otro país.', [
    ['Irte', [2, 'Has vuelto con amigos en cuatro idiomas y una maleta menos.', { felicidad: 11, atributos: { carisma: 2, inteligencia: 1 } }], [1, 'Has pasado frío y te ha pesado la soledad. También eso te lo traes.', { felicidad: -2, atributos: { disciplina: 2 } }]],
    ['Quedarte', [1, 'Has seguido con tu vida. Las fotos de los demás las has visto deprisa.', { felicidad: -1 }]],
    ['Preguntar si se puede el año que viene', [1, 'Han dicho que ya verán. Todos sabemos lo que significa.', { felicidad: 1 }]],
  ], { si: 'superior', peso: 1.3 }),
  elige('j-protesta', 16, 30, 'Van a cerrar el centro donde pasaste la infancia y la gente ha organizado una protesta.', [
    ['Hablar por el megáfono', [2, 'Se te ha quebrado la voz en el mejor momento. No lo cierran.', { felicidad: 9, reputacion: 4 }], [1, 'El megáfono no tenía pilas. Has gritado igual.', { felicidad: 5, reputacion: 2 }]],
    ['Ir con una pancarta', [1, 'Tu pancarta tenía una falta. Ha salido en el periódico.', { felicidad: 4, reputacion: 1 }]],
    ['Mirarlo desde casa', [1, 'Lo has visto pasar por la ventana. Te ha llamado alguien desde abajo.', { felicidad: -2 }]],
  ]),
  elige('j-paquete-aeropuerto', 18, 35, 'En el aeropuerto, un desconocido te pide que le lleves una bolsa «hasta el otro lado».', [
    ['Llevársela', [1, 'Has cruzado y te ha dado las gracias. No quieres saber qué era. Has tenido suerte: no volverás a hacerlo.', { felicidad: -2 }], [2, 'El perro del control se ha sentado delante de ti. En la bolsa había algo prohibido y la llevabas tú.', { felicidad: -14, detenido: 'trafico' }]],
    ['Decir que no', [1, 'Ha desaparecido entre la gente antes de que terminaras la frase.', { felicidad: 2 }]],
    ['Avisar a seguridad', [1, 'Han cerrado media terminal. Has perdido el vuelo y has dormido con la conciencia tranquila.', { felicidad: 3, reputacion: 3 }]],
  ], { momentos: ['viaje'], peso: 0.7 }),
];
