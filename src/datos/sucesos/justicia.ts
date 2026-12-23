import { elige, pasa, type FichaSuceso } from './fichas';

const KP = { paises: ['kp'] };
/** Líos con la ley que no has buscado, la vida en prisión y en el cuartel, y la infancia en Corea del Norte. */
export const JUSTICIA: FichaSuceso[] = [
  elige('ley-paquete', 16, 60, '{persona} te pide que guardes una bolsa en tu casa unos días. No quiere decirte qué hay dentro.', [
    ['Decirle que no', [1, 'Se ha ido enfadad<o|a>. A la semana te ha dado la razón sin decirlo.', { cercania: -4 }]],
    ['Guardarla sin preguntar', [2, 'Ha venido a por la bolsa y te ha dado las gracias tres veces.', { cercania: 7, felicidad: -2 }], [1, 'Ha venido a por la bolsa. Olía raro y ahora no dejas de pensar en ello.', { cercania: 5, felicidad: -4, delito: 'posesion' }]],
    ['Preguntar qué hay dentro', [1, 'No ha querido contestar. Se ha llevado la bolsa a otro sitio.', { cercania: -2 }]],
  ], { con: 'amigo', repetirTras: 20, peso: 0.8 }),
  elige('ley-negocio-raro', 18, 55, '{persona} te ofrece dinero fácil por mover una cantidad de una cuenta a otra. «Lo hace todo el mundo», dice.', [
    ['Rechazarlo', [1, 'Le has dicho que contigo no cuente. Has dormido de un tirón.', { felicidad: 2, cercania: -3 }]],
    ['Aceptar', [1, 'Ha sido cuestión de diez minutos. Te has pasado el mes mirando el móvil.', { dinero: ['Dinero de origen ilegal', 2500], felicidad: -4, delito: 'blanqueo' }]],
    ['Aconsejarle que lo deje', [2, 'Te ha escuchado más de lo que esperabas.', { cercania: 6, reputacion: 1 }], [1, 'Te ha dicho que no te metas en su vida.', { cercania: -8 }]],
  ], { con: 'conocido', repetirTras: 25, peso: 0.6 }),
  elige('ley-pelea', 16, 45, 'Una noche, alguien empuja a un amigo tuyo y la cosa se calienta.', [
    ['Separarlos', [3, 'Te has puesto en medio con las manos en alto. Ha funcionado.', { reputacion: 3, energia: -5 }], [1, 'Te has llevado un golpe que no era para ti.', { salud: -4, reputacion: 3 }]],
    ['Meterte en la pelea', [1, 'Tienes un labio partido y muy pocas ganas de contarlo en casa.', { salud: -5, felicidad: -3, delito: 'pelea' }]],
    ['Marcharte', [1, 'Has llegado a casa pronto. Al día siguiente te han contado el resto.', { felicidad: -1 }]],
  ], { repetirTras: 15, peso: 0.8 }),
  elige('ley-confusion', 18, 75, 'Alguien parecido a ti ha robado en una tienda del barrio y la cámara no se ve bien.', [
    ['Ir a aclararlo', [4, 'Has enseñado el ticket de una cafetería a la misma hora. Asunto cerrado.', { felicidad: 1 }], [1, 'No te han creído.', { acusado: 'hurto', felicidad: -5 }]],
    ['Buscar tú a quien fue', [1, 'Has dado con él en dos tardes. Se parecía a ti en el abrigo y poco más.', { felicidad: 3, energia: -8 }], [1, 'Has preguntado por medio barrio y ahora sospechan más de ti.', { felicidad: -4, reputacion: -2, energia: -8 }]],
    ['Esperar a que se aclare solo', [2, 'Han encontrado a quien fue. No se parecía tanto a ti.', { felicidad: 1 }], [1, 'No se ha aclarado solo.', { acusado: 'hurto', felicidad: -6 }]],
  ], { peso: 0.35 }),
  elige('ley-cartera', 10, 90, 'Encuentras una cartera en el suelo con dinero y una foto de carnet muy seria.', [
    ['Devolverla', [2, 'La dueña te ha dado un abrazo y una bolsa de naranjas.', { felicidad: 5, reputacion: 3 }], [1, 'Has dejado la cartera en la comisaría. Te han dado un papel con un sello.', { felicidad: 2, reputacion: 1 }]],
    ['Dejarla donde estaba', [1, 'Has seguido andando. Al volver ya no estaba.', { felicidad: -1 }]],
    ['Quedarte el dinero y dejar la cartera en un buzón', [1, 'No era mucho. La foto se te ha quedado en la cabeza.', { dinero: ['Dinero encontrado', 60], felicidad: -2 }]],
  ], { repetirTras: 25 }),
  elige('ley-robo-casa', 22, 90, 'Has vuelto a casa y la puerta estaba abierta. Faltan cosas.', [
    ['Denunciarlo', [1, 'Han encontrado a quien fue, y casi todo lo que se llevó.', { felicidad: -2 }], [2, 'Tienes una copia de la denuncia y una cerradura nueva.', { dinero: ['Robo en casa', -700], felicidad: -6 }]],
    ['Preguntar a los vecinos', [2, 'Nadie ha visto nada, pero ahora os vigiláis las puertas entre todos.', { dinero: ['Robo en casa', -700], reputacion: 2, felicidad: -3 }]],
    ['Cambiar la cerradura y pasar página', [1, 'La cerradura nueva suena como una caja fuerte.', { dinero: ['Robo en casa', -900], felicidad: -5 }]],
  ], { repetirTras: 20, peso: 0.5 }),
  pasa('ley-timo-telefono', 25, 95, 'Te ha llamado alguien que decía ser de tu banco. Has colgado cuando te ha pedido la clave. Bien hecho.', { felicidad: 1, repetirTras: 20, peso: 0.6 }),
  elige('ley-testigo', 18, 85, 'Has visto cómo robaban a alguien en la calle y la policía busca testigos.', [
    ['Declarar', [3, 'Tu declaración ha servido. La víctima te ha escrito una carta.', { reputacion: 5, felicidad: 3 }], [1, 'Has declarado y has pasado unos meses mirando hacia atrás por la calle.', { reputacion: 5, felicidad: -4 }]],
    ['Llamar sin decir quién eres', [1, 'Has contado lo que viste desde un número oculto. Algo habrá ayudado.', { felicidad: 1 }]],
    ['No meterte', [1, 'Has dicho que no viste nada. A ratos te acuerdas.', { felicidad: -3 }]],
  ], { repetirTras: 25, peso: 0.5 }),
  elige('ley-pasado', 22, 65, 'En una cena, alguien saca el tema de tu condena delante de todos.', [
    ['Contarlo tú, con calma', [2, 'Se ha hecho un silencio, y luego una conversación de las buenas.', { reputacion: 3, felicidad: 3 }], [1, 'Has contado tu parte. Dos personas se han ido pronto.', { felicidad: -4 }]],
    ['Levantarte e irte', [1, 'Has llegado a casa andando. Alguien te ha escrito para pedirte perdón.', { felicidad: -3 }]],
    ['Cambiar de tema', [1, 'Has preguntado por el postre. Nadie ha vuelto a sacarlo.', { felicidad: -2 }]],
  ], { si: 'conAntecedentes', repetirTras: 10, peso: 1.5 }),

  // En prisión
  elige('preso-favor', 18, 90, 'Otro interno te pide que escondas algo suyo en tu celda.', [
    ['Negarte', [2, 'Lo ha entendido. Aquí un no a tiempo también se respeta.', { felicidad: 1 }], [1, 'Se ha pasado un mes sin hablarte. Ha sido un mes tranquilo.', {}]],
    ['Mandarle a otra persona', [1, 'Has dicho un nombre al azar y luego te ha dado apuro.', { felicidad: -2 }]],
    ['Esconderlo', [1, 'No lo han encontrado, pero has dormido con un ojo abierto.', { felicidad: -4 }], [1, 'Lo han encontrado y has pagado tú.', { felicidad: -8, salud: -2 }]],
  ], { si: 'preso', repetirTras: 4, peso: 2 }),
  elige('preso-carta', 14, 90, 'Ha llegado una carta de casa. Es más larga de lo normal.', [
    ['Contestar esa misma noche', [1, 'Has escrito seis páginas. Has tachado solo una frase.', { felicidad: 5 }]],
    ['Leerla en voz alta', [1, 'La has leído para media galería. Han pedido que leas la siguiente.', { felicidad: 5 }]],
    ['Guardarla para un día malo', [1, 'La has leído en noviembre. Ha llegado justo a tiempo.', { felicidad: 4 }]],
  ], { si: 'preso', repetirTras: 3, peso: 2 }),
  pasa('preso-huerto', 18, 90, 'Te han dejado cuidar el huerto del patio. Has sacado once tomates.', { felicidad: 4, si: 'preso', repetirTras: 6 }),
  pasa('preso-cumple', 14, 90, 'Has cumplido años dentro. Alguien ha hecho una tarta con galletas y café.', { felicidad: 2, si: 'preso', repetirTras: 5 }),
  pasa('preso-partido', 14, 60, 'Has jugado el partido de Navidad entre módulos. Habéis perdido y habéis pedido la revancha.', { felicidad: 3, salud: 1, si: 'preso', repetirTras: 5 }),

  // En el cuartel
  elige('mili-guardia', 17, 45, 'Te toca guardia la noche de tu cumpleaños.', [
    ['Cambiarla con alguien', [2, 'Te la han cambiado por dos fines de semana. Has salido perdiendo y no te importa.', { felicidad: 2 }], [1, 'Nadie ha querido cambiarla.', { felicidad: -2 }]],
    ['Protestar', [1, 'Te han escuchado con mucha atención y te han puesto dos guardias.', { felicidad: -3 }]],
    ['Hacerla', [1, 'A las cuatro de la mañana alguien te ha traído un bollo con una cerilla encendida.', { felicidad: 4 }]],
  ], { si: 'mili', repetirTras: 3, peso: 2 }),
  pasa('mili-cocina', 17, 45, 'Te han mandado a la cocina. Has pelado patatas para trescientos.', { si: 'mili', repetirTras: 3, peso: 2, atributos: { disciplina: 0.4 } }),
  pasa('mili-carta', 17, 45, 'Un compañero no sabía qué escribir a su familia y habéis hecho la carta a medias.', { felicidad: 3, si: 'mili', repetirTras: 4, peso: 1.5 }),

  // Crecer en Corea del Norte
  pasa('kp-union', 8, 9, 'Has entrado en la Unión de Niños. Te han puesto el pañuelo rojo delante de toda la escuela y has aguantado muy quiet[o|a].', { ...KP, peso: 12, importante: true, atributos: { disciplina: 0.6 } }),
  pasa('kp-cosecha', 11, 17, 'La escuela ha cerrado los libros unas semanas y os han llevado a trabajar al campo. Has vuelto con las manos llenas de ampollas.', { ...KP, peso: 10, felicidad: -3, salud: -1, repetirTras: 2, atributos: { disciplina: 0.6 } }),
  pasa('kp-chatarra', 9, 16, 'Cada alumno tenía que llevar a la escuela su cupo de chatarra. Has buscado con tu familia hasta que se ha hecho de noche.', { ...KP, peso: 8, felicidad: -2, repetirTras: 3 }),
  pasa('kp-palacio', 8, 15, 'Te han elegido para ir por las tardes al palacio de los escolares, donde dan clases de música y de baile.', { ...KP, peso: 4, felicidad: 6, habilidad: ['musica', 4] }),
  pasa('kp-arroz', 5, 60, 'Este invierno ha faltado comida. En casa habéis mezclado el arroz con maíz para que durase más.', { ...KP, peso: 8, salud: -3, felicidad: -4, repetirTras: 4 }),
  pasa('kp-luz', 6, 70, 'La luz se va casi todas las tardes. Has aprendido a hacer los deberes junto a la ventana.', { ...KP, peso: 5, felicidad: -1, repetirTras: 8 }),
];
