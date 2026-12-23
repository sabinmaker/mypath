import { elige, pasa, type FichaSuceso } from './fichas';

/** Lo que pasa cuando publicas o cuando la gente sabe quién eres. */
export const SUCESOS_REDES: FichaSuceso[] = [
  // Con tu audiencia
  pasa('redes-antigua', 15, 85, 'Una publicación tuya de hace años ha vuelto a circular por {red}. Llevas un peinado que habías conseguido olvidar.', { si: 'creador', seguidores: 0.12, popularidad: 0.6, felicidad: 3, repetirTras: 9, peso: 1.2 }),
  pasa('redes-profe', 15, 40, 'Han puesto algo tuyo en una clase como ejemplo. No han dicho de qué.', { si: 'creador', seguidores: 0.03, felicidad: 2 }),
  pasa('redes-carta', 16, 90, 'Alguien te ha escrito para contarte que lo que publicas le ayudó en un mal año. Lo has leído tres veces.', { si: 'creador', felicidad: 6, repetirTras: 14 }),
  elige('redes-marca', 18, 80, 'Una marca de sartenes quiere una campaña contigo en {red}. Paga {campana}. Las sartenes se pegan un poco.', [
    ['Aceptar y decir que son maravillosas', [2, 'Has cobrado {campana}. Dos personas te han mandado fotos de sus huevos rotos.', { campana: 1, seguidores: -0.03, felicidad: 2, reputacion: -2 }], [1, 'Has cobrado {campana} y la campaña ha gustado. Tienes sartenes para tres casas.', { campana: 1, popularidad: 1.5, felicidad: 4 }]],
    [{ texto: 'Aceptar, pero contando la verdad', prueba: { de: 'carisma', dificultad: 52 } }, [1, 'Has cobrado {campana} y tu sinceridad ha hecho más gracia que la sartén. La marca, sorprendentemente, encantada.', { campana: 1, seguidores: 0.06, popularidad: 2, reputacion: 2, felicidad: 6 }], [1, 'La marca ha retirado la campaña antes de pagar. La sartén te la has quedado.', { reputacion: 1, felicidad: -1 }]],
    ['Decir que no', [1, 'Has dicho que no. Tu público no lo sabrá nunca, y tú sí.', { reputacion: 1.5, felicidad: 1 }]],
  ], { si: 'creadorConocido', repetirTras: 5, peso: 1.8 }),
  elige('redes-campana', 18, 80, 'Una campaña grande de una marca de viajes te ofrece {campana} por ser su imagen este año.', [
    ['Firmar', [3, 'Has cobrado {campana}. Tu cara está en una marquesina y tu madre le ha hecho una foto a la marquesina.', { campana: 1, popularidad: 3, felicidad: 5 }], [1, 'Has cobrado {campana}, pero el anuncio era tan malo que se ha hecho famoso por eso.', { campana: 1, popularidad: 3, reputacion: -3, felicidad: -1 }]],
    [{ texto: 'Pedir más', prueba: { de: 'negocios', dificultad: 34 } }, [1, 'Han aceptado pagar bastante más. Has tosido para disimular la alegría.', { campana: 1.5, popularidad: 3, felicidad: 7 }], [1, 'Han llamado a otra persona. Era la siguiente de la lista y estaba al lado del teléfono.', { felicidad: -4 }]],
    ['Rechazarla para no cansar a tu público', [1, 'Has dicho que no y lo has contado. Lo han agradecido.', { seguidores: 0.03, reputacion: 2 }]],
  ], { si: 'creadorGrande', repetirTras: 6, peso: 1.6 }),
  elige('redes-critica', 15, 85, 'Un comentario tuyo sacado de contexto corre por {red}. Hay gente muy enfadada por algo que no dijiste del todo así.', [
    ['Pedir disculpas y explicarte', [3, 'Lo has explicado bien y casi todos han pasado a enfadarse con otra persona.', { seguidores: -0.02, reputacion: 1, felicidad: -2 }], [1, 'La disculpa ha durado once minutos. Ahora también hay quejas de la disculpa.', { seguidores: -0.06, reputacion: -2, felicidad: -4 }]],
    [{ texto: 'Responder con humor', prueba: { de: 'carisma', dificultad: 58 } }, [1, 'La broma ha funcionado. Hasta quienes te criticaban la han compartido.', { seguidores: 0.08, popularidad: 2, felicidad: 5 }], [1, 'No era el momento de la broma. Tampoco era la broma.', { seguidores: -0.08, reputacion: -5, felicidad: -6 }]],
    ['No decir nada y esperar', [2, 'En una semana ya nadie se acordaba.', { seguidores: -0.03, felicidad: -2 }], [1, 'Tu silencio se ha interpretado de cuatro maneras, todas malas.', { seguidores: -0.07, reputacion: -3, felicidad: -4 }]],
  ], { si: 'creadorConocido', repetirTras: 6, peso: 1.5 }),
  elige('redes-copia', 16, 80, 'Una cuenta enorme de {red} ha copiado tu idea palabra por palabra. Hasta el chiste malo.', [
    ['Contarlo en público', [2, 'Tu público ha hecho de detective y la otra cuenta ha tenido que reconocerlo.', { seguidores: 0.1, popularidad: 1.5, felicidad: 4 }], [1, 'Se ha convertido en una pelea larguísima que ha aburrido a todo el mundo.', { seguidores: -0.04, reputacion: -2, felicidad: -4 }]],
    ['Escribirle en privado', [1, 'Ha pedido perdón y te ha mencionado. Con letra pequeña, pero te ha mencionado.', { seguidores: 0.05, felicidad: 2 }], [1, 'No ha contestado. Al día siguiente ha copiado otra.', { felicidad: -3 }]],
    ['Tomártelo como un elogio', [1, 'Has hecho otra mejor. Te ha costado una noche y un termo de café.', { atributos: { creatividad: 1 }, felicidad: 2, energia: -4 }]],
  ], { si: 'creador', repetirTras: 12 }),
  elige('redes-propone', 14, 80, '{persona} crea contenido y te propone hacer algo juntos en {red}. Trae la idea escrita en una servilleta.', [
    ['Hacerlo', [1, 'Habéis grabado entre risas y con la servilleta delante.', { colabora: true, felicidad: 4, cercania: 5 }]],
    ['Proponerle otra idea', [2, 'Tu idea le ha gustado más que la suya. La servilleta la guardas tú.', { colabora: true, felicidad: 5, cercania: 6 }], [1, 'Ha dicho que lo pensaría. Las servilletas no se piensan.', { cercania: -3 }]],
    ['Decir que no', [1, 'Le has dicho que ahora no puedes. Ha doblado la servilleta con mucha dignidad.', { cercania: -4 }]],
  ], { si: 'creador', con: 'creador', repetirTras: 4, peso: 2 }),
  elige('redes-conocido', 15, 75, '{persona}, que lleva años publicando y tiene mucha más gente que tú, te escribe: le gusta lo que haces y quiere que hagáis algo juntos.', [
    ['Aceptar antes de que se arrepienta', [1, 'Has contestado en cuatro segundos. Ha quedado poco elegante y muy sincero.', { colabora: true, popularidad: 1.5, felicidad: 7, cercania: 6 }]],
    ['Aceptar y prepararlo a fondo', [1, 'Has llegado con un guion de nueve páginas. Habéis usado dos.', { colabora: true, popularidad: 2, felicidad: 5, cercania: 8, energia: -6 }]],
    ['Dejarlo pasar', [1, 'Le has dado las gracias y has seguido a lo tuyo. Aún lo piensas en la ducha.', { felicidad: -1 }]],
  ], { si: 'creador', conoce: 32, repetirTras: 12, peso: 0.9 }),
  elige('redes-agotado', 18, 70, 'Llevas meses pensando en qué publicar mientras cenas, mientras duermes y mientras te hablan.', [
    ['Parar un mes entero', [1, 'Has vuelto con ideas y con ojeras más claras. Casi todos seguían ahí.', { seguidores: -0.03, felicidad: 7, salud: 1 }]],
    ['Ponerte un horario', [1, 'A las ocho se apaga el teléfono. A las ocho y diez lo miras, pero cada día un poco menos.', { felicidad: 3, atributos: { disciplina: 1 } }]],
    ['Seguir, que ahora va bien', [1, 'Los números suben. Tú, no tanto.', { seguidores: 0.05, felicidad: -6, salud: -1 }]],
  ], { si: 'creadorConocido', repetirTras: 9 }),
  elige('redes-familia', 18, 80, 'Has contado una anécdota de tu familia en {red}. {persona} no recordaba haber dado permiso.', [
    ['Borrarla y disculparte', [1, 'La has borrado. Te ha perdonado y ha pedido ver cuánta gente la había visto.', { cercania: 5, seguidores: -0.005 }]],
    ['Dejarla, que está gustando mucho', [2, 'Ha gustado a todo el mundo menos a quien salía en ella.', { cercania: -14, seguidores: 0.06, trato: { roce: 10 } }], [1, 'Ha acabado firmando autógrafos en la panadería. Ya no quiere que la borres.', { cercania: 6, seguidores: 0.06, felicidad: 4 }]],
    ['Preguntar si quiere salir en la próxima', [1, 'Ha dicho que ni hablar mientras se peinaba.', { cercania: 4, felicidad: 3 }]],
  ], { si: 'creador', con: 'familiar', repetirTras: 10 }),

  // Mientras publicas
  pasa('publicar-gato', 14, 90, 'Un gato que no es tuyo se ha colado en plena grabación. Es lo que más ha gustado.', { momentos: ['redes'], seguidores: 0.02, felicidad: 4, repetirTras: 12 }),
  pasa('publicar-mudo', 14, 90, 'Has grabado cuarenta minutos con el micrófono apagado. Han sido, seguro, los mejores de tu vida.', { momentos: ['redes'], felicidad: -2, repetirTras: 10 }),
  elige('publicar-reto', 15, 45, 'Mientras preparas algo para {red}, te piden que te sumes al reto de moda: un baile imposible con un cubo en la cabeza.', [
    ['Hacerlo', [2, 'Te ha salido fatal y eso ha sido lo bueno.', { seguidores: 0.07, felicidad: 4 }], [1, 'El cubo no salía. Has tenido que ir así hasta casa de la vecina.', { seguidores: 0.04, felicidad: -1, reputacion: -1 }]],
    ['Hacer tu propia versión', [1, 'Has cambiado el cubo por una sopera. Hay quien dice que es arte.', { seguidores: 0.05, atributos: { creatividad: 0.8 }, felicidad: 3 }]],
    ['Pasar del reto', [1, 'En dos semanas nadie recordaba el reto, y tú conservas el cubo para fregar.', { felicidad: 1 }]],
  ], { momentos: ['redes'], repetirTras: 9 }),

  // Cuando la gente sabe quién eres, publiques o no
  pasa('fama-foto', 16, 95, 'Te han pedido una foto por la calle. Has salido con los ojos cerrados y no te has atrevido a pedir otra.', { si: 'conocido', felicidad: 4, repetirTras: 7, peso: 1.5 }),
  pasa('fama-parecido', 16, 95, 'Te han dicho que te pareces mucho a ti. Has dicho que te lo dicen bastante.', { si: 'conocido', felicidad: 3, repetirTras: 15 }),
  elige('fama-entrevista', 16, 90, 'Un programa de entrevistas de {ciudad} quiere que vayas. En directo.', [
    [{ texto: 'Ir y ser tú', prueba: { de: 'carisma', dificultad: 50 } }, [1, 'Has estado gracios[o|a], natural y un poco despeinad[o|a]. Te han pedido que vuelvas.', { popularidad: 4, seguidores: 0.05, reputacion: 2, felicidad: 7 }], [1, 'Te has quedado en blanco nueve segundos. En la televisión, nueve segundos son una mudanza.', { popularidad: 1.5, felicidad: -4 }]],
    ['Ir con las respuestas preparadas', [1, 'Has contestado muy bien a preguntas que no te habían hecho.', { popularidad: 2, felicidad: 2 }]],
    ['No ir', [1, 'Lo has visto desde el sofá. Han llevado a un señor que imita trenes, y era buenísimo.', { felicidad: 1 }]],
  ], { si: 'conocido', repetirTras: 6, peso: 1.6 }),
  elige('fama-evento', 18, 90, 'Te invitan a la inauguración de un festival. Alfombra, focos y canapés diminutos.', [
    ['Ir a lucirte', [2, 'Has salido en todas las fotos, en algunas masticando.', { popularidad: 2.5, felicidad: 5, dinero: ['Ropa para un evento', -180] }], [1, 'Has saludado con mucho cariño a alguien a quien has confundido con otra persona.', { popularidad: 1, felicidad: 2, dinero: ['Ropa para un evento', -180] }]],
    ['Ir a hacer contactos', [1, 'Has conocido a media profesión y te has comido once canapés, que equivalen a uno.', { popularidad: 1.5, prestigio: 2, felicidad: 3 }]],
    ['Quedarte en casa', [1, 'Has cenado sentad[o|a], con cubiertos y en cantidad.', { felicidad: 2 }]],
  ], { si: 'conocido', repetirTras: 7 }),
  elige('fama-television', 18, 65, 'Una cadena de televisión busca caras conocidas y ha pensado en ti para un programa de humor.', [
    ['Pedir la oferta por escrito', [1, 'Ha llegado: la tienes entre tus ofertas de trabajo. La silla es giratoria.', { oferta: 'comico', felicidad: 5 }]],
    ['Decir que tú lo que quieres es actuar', [1, 'Han llamado a la planta de arriba, donde hacen las series. Tienes la prueba entre tus ofertas de trabajo.', { oferta: 'actor', felicidad: 4 }]],
    ['Decir que no te interesa', [1, 'Han preguntado si conocías a alguien parecido a ti, pero que sí.', { felicidad: 1 }]],
  ], { si: 'conocido', repetirTras: 9, peso: 1.3 }),
  elige('fama-pelicula', 18, 60, 'Una directora te ha visto y cree que tienes cara de película. No ha dicho de qué género.', [
    ['Presentarte a la prueba', [1, 'La productora te espera: tienes la entrevista entre tus ofertas de trabajo.', { oferta: 'actor', felicidad: 7 }]],
    ['Hacer solo una aparición corta', [1, 'Sales ocho segundos llevando una bandeja. Hay quien ha pausado la película.', { dinero: ['Una aparición en el cine', 900], popularidad: 3, felicidad: 6 }]],
    ['Seguir con lo tuyo', [1, 'La película ha ido regular. El de la bandeja, muy bien.', { felicidad: 1 }]],
  ], { si: 'famoso', repetirTras: 12, peso: 1.2 }),
  elige('fama-intimidad', 18, 90, 'Alguien ha publicado una foto tuya en la frutería, en pijama y comparando dos lechugas.', [
    ['Reírte y compartirla', [1, 'Has preguntado cuál de las dos deberías haber elegido. Ha votado medio país.', { popularidad: 1.5, reputacion: 2, felicidad: 3 }]],
    ['Pedir que la retiren', [2, 'La han retirado con una disculpa.', { felicidad: -1 }], [1, 'Al pedirlo, la ha visto el triple de gente.', { popularidad: 2, felicidad: -4 }]],
    ['Salir menos una temporada', [1, 'Has pasado un mes tranquilo y con muy mala lechuga.', { felicidad: -4, popularidad: -1 }]],
  ], { si: 'famoso', repetirTras: 8 }),
  elige('fama-interes', 18, 90, 'Desde que te conoce tanta gente, {persona} te llama más. Hoy te ha pedido que hables bien de su negocio de velas.', [
    ['Hacerle el favor', [2, 'Ha vendido todas las velas y te ha dado las gracias con una vela.', { cercania: 8, felicidad: 2 }], [1, 'Las velas olían a goma quemada. Ahora la gente cree que te gusta.', { cercania: 4, reputacion: -2 }]],
    ['Decirle que prefieres separar las cosas', [1, 'Lo ha entendido, después de un silencio con olor a lavanda.', { cercania: -2, felicidad: 1 }]],
    ['Preguntarle si solo te llama por eso', [1, 'Se ha quedado de piedra. Luego habéis hablado de verdad por primera vez en meses.', { cercania: 6, trato: { confianza: 5 } }], [1, 'Ha colgado sin despedirse. La vela sigue en la puerta.', { cercania: -12, felicidad: -3 }]],
  ], { si: 'conocido', con: 'conocido', repetirTras: 9 }),
];
