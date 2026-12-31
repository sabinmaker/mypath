# Decisiones

Decisiones importantes del proyecto. Solo figura como aprobado lo que ha aprobado el usuario.

## Aprobadas el 22 de diciembre de 2026

### D-01. TypeScript, React y Vite
Permiten usar el mismo juego en PC y móvil y encajan con una interfaz de menús, tarjetas y texto.
**Descartado:** Godot y Unity, más orientados a gráficos y acción.

### D-02. Electron para PC
Crea una aplicación de Windows que guarda en archivos.
**Descartado:** Tauri, que ocupa menos pero exige instalar más herramientas; y usar solo una página web en PC, porque el navegador puede borrar las partidas.

### D-03. Motor separado de la interfaz
Las reglas funcionan sin pantallas, lo que permite probarlas de forma masiva.

### D-04. Sistemas comunicados mediante eventos
Cada sistema modifica solo sus datos y anuncia lo importante. Así se añaden sistemas sin rehacer los existentes.

### D-05. Tres niveles de detalle para los personajes
Cercanos, conocidos y población. Mantiene un mundo autónomo sin volver lento el juego.

### D-06. El protagonista es una persona más
Facilita cambiar de generación conservando el mundo.

### D-07. Contenido en fichas con país y fechas
Permite añadir contenido y épocas sin cambiar las reglas.

### D-08. Guardado seguro, con versión y azar guardado
Protege las partidas y permite conservarlas cuando el juego crezca. Recargar y repetir las mismas decisiones da el mismo resultado.

### D-09. Empezar por España en la época actual
Los demás países se añadieron en la fase 7. Las otras épocas quedan para una ampliación futura (D-22).

### D-10. Doce fases de desarrollo
El orden está en `PROGRESO.md`.

### D-11. Cambios sobre la imagen de inspiración
Inicio centrado en el año en curso, Envejecer siempre visible y menú inferior en móvil.

### D-12. Plataformas: PC con Windows y iPhone
Indicado por el usuario. Las partidas son independientes en cada dispositivo.
**Efecto:** Capacitor, propuesto antes de saber que el móvil era un iPhone, queda en suspenso. Instalar así una aplicación de forma estable suele requerir un Mac y una cuenta de pago de Apple.

### D-13. No publicar nada por ahora
Indicado por el usuario. El proyecto se queda en su PC: no se sube a GitHub, a Claude ni a ningún otro servicio.
**Efecto:** la instalación en iPhone (P-01) queda aplazada. Mientras tanto, la versión móvil se prueba en el PC con tamaño de iPhone.

### D-14. Talentos ocultos
El talento se descubre practicando. Ayuda, pero la constancia pesa tanto o más.

### D-15. Una acción por persona y año
Da valor a cada elección y evita repetir la misma acción para subir la cercanía.

### D-16. Las relaciones se enfrían si no se cuidan
Las amistades pueden perderse. La familia se enfría, pero no desaparece.

## Pedidas por el usuario al probar la fase 3

### D-17. Retratos realistas en lugar de dibujos
**Sustituida por D-72.**
El usuario pidió personajes más realistas, trabajados y variados. Cada cara sale de un modelo en tres dimensiones con piel fotográfica, y el pelo se genera hebra a hebra. El resultado se muestra como una foto fija.
- **Variedad:** 25 colores de pelo, 16 de ojos, 38 peinados, 4 texturas, 7 barbas, 9 tonos de piel, 4 gafas y 27 rasgos de cara.
- **Descartado:** fotos hechas por inteligencia artificial, porque no pueden envejecer ni heredar rasgos sin conexión; y peinados ya hechos, porque parecían de plástico.
- **Licencias:** modelo, pieles y ropa de MakeHuman mediante `ara3d-data` (CC0, uso libre); `three` (MIT); tipografía Mona Sans (OFL). Todo va dentro del juego y funciona sin conexión.
- **Coste:** unos 5 MB más. Las fotos se hacen en segundo plano y se ve una silueta hasta que están listas.

### D-18. Diseño propio
El usuario pidió que el diseño no copiara la imagen y la mejorara. Sustituye al del paisaje y el menú lateral de la fase 2.
- **Idea:** una vida es un día. Cada edad tiene su luz, del rosa del amanecer al violeta de la noche, y tiñe todo el juego.
- El personaje aparece en grande delante del número de su edad. Al abrir la ficha de otra persona, ocupa ese lugar.
- **Perfil** muestra la misma cara en distintas edades; el resumen final, la vida entera.
- En la creación se ve al personaje a cualquier edad. Si se elige la cara, padres y abuelos se le parecen.

## Detalles de la fase 2, aceptados por el usuario al darla por buena

- **Nombre «Mi Vida»:** provisional, tomado de la imagen de inspiración. **Sustituido por D-99.**
- **Felicidad** junto a la salud, para que las decisiones tengan más consecuencias que las físicas.
- **Huellas:** consecuencias duraderas, como fumar o tener perro, que influyen cada año.
- **Un suceso no mata por sí solo:** empeora la salud y eso aumenta el riesgo de morir.
- **Paisaje que envejece:** sustituido por D-18, que conserva la idea del amanecer a la noche.
- **Diario básico en Perfil** desde esta fase; se ampliará en la 3.

## Detalles de la fase 3, aceptados por el usuario al darla por buena

- **Romance y edades:** solo entre adultos, o entre adolescentes de 14 a 17 años con dos de diferencia como mucho. Convivir, casarse y tener hijos, desde los 18.
- **Orientación:** el jugador nunca tiene límites; los demás personajes tienen la suya, oculta, y pueden decir que no por ese motivo.
- **Conocer gente:** un intento al año, además de los encuentros casuales, con un máximo de 14 amistades y conocidos activos.
- **Hasta tres rasgos** por persona. Algunos abren opciones propias en las decisiones.
- **Adopción:** un proceso que puede tardar varios años.
- **Diario:** los detalles del día a día se borran a los tres años; lo importante queda siempre.
- **Romper y cortar el contacto** piden confirmación.

### D-19. Dinero realista
Aprobado por el usuario con la fase 4: con un sueldo bajo cuesta llegar a fin de mes e independizarse es un esfuerzo.

## Detalles de la fase 4, aceptados por el usuario al darla por buena

- **Precios sin inflación:** todo se expresa en euros de 2026, también dentro de décadas, para que un sueldo se entienda siempre igual.
- **Impuestos:** sustituido por D-51. El juego ya no tiene ninguno.
- **Tres entrevistas al año**, y una sola petición a la empresa (aumento o ascenso).
- **Tres niveles de vida:** ajustado, normal y holgado. Afectan al ánimo, y en números rojos solo cabe el ajustado.
- **Pareja que convive:** cada uno tiene sus cuentas y los gastos comunes se reparten según lo que gana.
- **Deudas:** si no puedes pagar, vuelves con tus padres o a una habitación. En el peor caso, un juez cancela la deuda y ningún banco te presta en años.
- **Jubilación:** a los 65 o 67 años según lo cotizado, anticipada desde los 63 con 35 años cotizados, y obligatoria a los 70.
- **En el móvil**, los apartados Vida profesional y Patrimonio se abrevian como «Trabajo» y «Dinero» para que quepan.

### D-20. Salud realista
Aprobado por el usuario con la fase 5: lo grave es poco frecuente, pero puede tocarle a cualquiera, también si es joven o se cuida.

## Detalles de la fase 5

- **Huecos de tiempo libre (sustituidos por la energía, D-23):** 3 al año de niño y 5 después. Trabajar a jornada completa, estudiar, esforzarse a fondo, tener hijos menores de 10 años, entrenar en serio o estar enfermo quitan uno cada uno; jubilarse o dormir poco dan uno.
- **Los síntomas pueden aparecer antes que el diagnóstico.** Una revisión lo adelanta; la privada acierta más.
- **Sanidad pública o privada:** la pública es gratis y solo pierde eficacia el primer año, por la espera. Lo crónico se trata sin preguntar.
- **Baja e incapacidad:** de baja se cobra el 75 % del sueldo. Dos años seguidos muy enfermo dan derecho a una pensión por incapacidad.
- **Adicciones:** tabaco, alcohol, apuestas, tranquilizantes y pantallas. Se puede intentar dejarlas una vez al año y hay riesgo de recaer durante cinco.
- **Hasta los 18 años paga la familia** las aficiones y los planes, y decide sobre las mascotas.
- **En el móvil** y en ventanas estrechas de PC, «Vida profesional» y «Patrimonio» se abrevian para que quepan los seis apartados.

### D-21. Negocios e inversiones realistas
Aprobado por el usuario con la fase 6: se puede ganar mucho y también perderlo, y hacerse rico es raro.

## Detalles de la fase 6

- **Vivienda:** entrada mínima del 20 %, un 10 % de gastos de compraventa al comprar y un 4 % de gastos al vender. El banco mira cuánto ganas. Si dejas de poder pagar, antes de perder la casa se venden inversiones, objetos, otras casas y vehículos.
- **Los menores** no pagan los gastos de lo que heredan.
- **Hipoteca de quien muere joven:** antes de los 75 años, un seguro de vida la cancela.
- **Vehículos:** sin marcas reales. Llevarlos al taller cuesta más de lo que sube su precio, para que arreglar y revender no sea un negocio.
- **Inversiones:** todas menos los depósitos pueden tener años malos. Los fondos mundiales crecen de media, con caídas fuertes algunos años. Las empresas y monedas son inventadas.
- **Negocios:** cuanto menos tiempo les dedicas, peor van. Los trabajadores y el alquiler se pagan aunque se venda poco.
- **Herencias:** los hijos tienen derecho a dos tercios y el testamento solo decide el resto. Sin hijos, decides todo.
- **Matrimonio:** al casarse se elige entre compartir lo que se gane o mantener cuentas separadas. Eso decide el reparto al separarse.
- **Referencias usadas para ajustar las cifras:** [precio de la vivienda usada](https://www.idealista.com/news/etiquetas/precio-vivienda-usada), [hipotecas, INE](https://www.ine.es/dyngs/Prensa/H0826.pdf), [supervivencia de empresas, INE](https://ine.es/dyngs/Prensa/DAE2024.pdf) y [riqueza de los hogares, CaixaBank Research](https://www.caixabankresearch.com/es/economia-y-mercados/mercado-laboral-y-demografia/encuesta-financiera-familias-espana-no-pais-0).

### D-22. Primera versión solo en la época actual
Decidido por el usuario: las épocas de 1970-1990 y 1900-1930 se dejan para una ampliación futura. La estructura sigue preparada para añadirlas (D-07).

### D-23. La energía sustituye a los huecos de tiempo libre
Encargada por el usuario en «Fase 2: motor central de simulación y sistema de tiempo». Va de 0 a 100. Mantener además los huecos limitaría dos veces lo mismo, así que desaparecen.

### D-24. Tres clases de acontecimientos
Encargadas por el usuario: cotidianos, importantes y extraordinarios. Los importantes ofrecen entre 3 y 5 opciones. Los pequeños van en el resultado y no interrumpen.

## Detalles del motor central

Elegidos al construirlo; el usuario puede cambiarlos.

- **Repetir en el mismo año:** una afición hasta tres veces; con cada persona, tres cosas distintas; los planes, según cada uno. Cada repetición enseña y alegra menos.
- **Descansar** devuelve 15 de energía una vez al año.
- **Hasta los 5 años** no se eligen actividades.
- **Reputación:** nueva, de 0 a 100. Empieza en 50 y con los años vuelve poco a poco hacia ahí. Se ve en Perfil desde los 12 años. Influye en entrevistas, relaciones y algunos acontecimientos.
- **Suerte:** hay una parte fija de cada vida y otra que cambia cada año. No se muestra como número, solo en el resumen del año cuando destaca. Inclina los resultados sin decidirlos.
- **Noticias:** inventadas y sin personas ni partidos reales. Algunas cambian precios, empleo, ánimo o salud mientras duran.
- **El año del calendario** ya no aparece junto al personaje. Sigue en el diario, donde sirve para situarse.
- **Consecuencias aplazadas:** si la persona implicada ya no está o la situación ya no encaja, no ocurren.

### D-25. Sin cambio de divisas
Encargado por el usuario: al mudarse no cambia ninguna cantidad, solo el símbolo. Para que tenga sentido, todos los países usan una escala parecida a la del euro. Con la escala real, 50.000 € serían una miseria en yenes.

### D-26. Ciudades reales y ciudades propias
Encargado por el usuario: además de la lista, se puede escribir una ciudad que no esté. Se elige su tamaño, su entorno y su nivel de vida.

### D-27. El mundo se hace solo para la época actual
Decidido por el usuario al empezar el encargo del mundo, que pedía tres épocas. Confirma D-22: las fichas quedan preparadas con fechas y ninguna pantalla enseña las otras épocas.

### D-28. Los demás también emigran
Encargado por el usuario al revisar el mundo: hermanos, amigos y otros personajes pueden irse a otro país por su cuenta, sin que el jugador se mude.

### D-29. Todos los países, con bandera
El usuario pidió añadir todos los países, aunque alguno tenga una sola ciudad, y dejó a criterio técnico las banderas. Se incluyen: ocupan unos 120 KB en total y funcionan sin conexión. Vienen del paquete `country-flag-icons`, de licencia libre (MIT), que se guarda junto a ellas.

### D-30. Diversidad demográfica
Encargo del usuario «Generación de personajes y diversidad demográfica». El aspecto depende del país, la región y la familia, con tendencias y nunca reglas absolutas: hay minorías, inmigración y familias mixtas, y los hijos se parecen a sus padres sin copiarlos.

### D-31. Amistades sin límite y clases completas
Petición del usuario. No hay tope de conocidos ni de amigos, y se puede salir a conocer gente las veces que se quiera: solo frena la energía. Cada etapa de estudios tiene una clase entera, con una cantidad de alumnos realista. Se añaden planes en grupo para poder cuidar muchas amistades a la vez.

### D-32. Nombres variados
Petición del usuario. Los compañeros pueden parecerse de una vida a otra, pero no llamarse siempre igual. Se amplían las listas de todas las culturas y se evita repetir nombre entre la gente que ya conoces.

### D-33. Las amistades hay que ganárselas
Petición del usuario. Nadie se hace amigo por el paso del tiempo ni por un suceso con alguien a quien nunca has tratado. Hay dos caminos: tratarse hasta llegar a 55 de cercanía, o pedirlo desde 25 y que la otra persona acepte. Cuanto mejor os lleváis, más fácil es que diga que sí.

## Detalles del mundo

Elegidos al construirlo; el usuario puede cambiarlos.

- **Permisos:** quien es de una zona común vive en ella sin pedirlos. Los demás pueden ir con trabajo, estudios (hasta los 35 años), pareja, ahorros o por su cuenta (D-213). A los 5 años llega la residencia permanente.
- **Mudarse** cuesta dinero, más cuanto más lejos, y no gasta energía (D-214). La pareja puede negarse si la relación no es fuerte.
- **Buscar trabajo fuera** se puede hacer hasta 3 veces al año, antes de mudarse.
- **Menores:** no pueden mudarse por su cuenta hasta los 18 años.
- **La familia en la que naces no se elige.** Limita las actividades que se pueden permitir en casa, y puede mejorar o empeorar con los años.
- **Países:** 199 (D-29).

## Encargo «Creación del personaje, atributos, personalidad y talentos»

### D-34. Límites distintos para cada persona y habilidad
Pedido por el usuario. Cada habilidad tiene un techo que depende del talento, con un pequeño matiz propio en cada actividad. La práctica acerca al techo, pero no lo sube. El juego avisa de un talento al descubrirlo y no dice cuánto falta para saberlo.

### D-35. Personalidad que cambia en parte
Pedido por el usuario. Lo que se hace a menudo acaba formando un rasgo nuevo, que puede sustituir a otro. El primer rasgo, el fondo de cada uno, no se pierde nunca.

### D-62. Redes sociales
Decidido por el usuario: las seis redes, sus logotipos oficiales, verificación difícil, ingresos en el momento de publicar y sin desglose, sin pago de fin de año, sin mensajes privados ni publicaciones ajenas.

Elegido al construirlo: una cuenta por red, desde los 14 años; se cobra desde los 18; entre 8 y 18 publicaciones al año por red, según te dediques a esto.

### D-63. Popularidad
Decidido por el usuario: es una característica general, distinta de los seguidores y de la reputación, y baja con el tiempo. Elegido al construirlo: cien mil seguidores todavía no dan fama; un millón da algo; diez millones, mucha.

### D-64. Creador de contenidos
Elegido al construirlo: la profesión que ya existía por cuenta propia pasa a exigir una cuenta que gane dinero, y ya no paga a fin de año. En partidas anteriores se crea una cuenta con su público.

### D-65. Países reales e inventados en las noticias
Decidido por el usuario: ni políticos ni gobiernos reales como protagonistas, ni hechos reales actuales. Elegido al construirlo: los conflictos, y también las elecciones, constituciones y protestas de fuera, ocurren en países inventados. Los países reales aparecen en economía, naturaleza, salud, ciencia, deporte y acuerdos neutros. La política del país donde vives usa los partidos ficticios de siempre.

### D-66. Cuántas noticias
Elegido al construirlo: entre tres y seis al año de media, más las que tienen que ver contigo. Lo pequeño se olvida a los doce años; lo importante y lo tuyo se conserva.

### D-67. Leyes
Elegido al construirlo: cada ley cambia una sola cosa que ya existía en el juego. Solo hay una vigente por asunto y no se vuelve a tocar hasta seis años después. Ninguna habla de impuestos.

### D-68. Normas reales de cada país
Aprobado por el usuario: que el juego refleje las restricciones reales, sobre todo en África y Asia, contadas con respeto. Elegido al construirlo:
- Son las de finales de 2026, simplificadas. No se nombran gobiernos ni movimientos.
- Donde decide un familiar, depende de cómo os llevéis: con una relación de 45 o más, da el visto bueno.
- Cada norma tiene un 0,6 % de probabilidad al año de levantarse; una levantada, un 2 % de volver.
- Lo aprendido por cuenta propia no da título hasta que se vive donde se puede estudiar.
- El asilo se concede entre el 39 % y el 60 % de las veces, según el país. Es una cifra del juego, no un dato real.

**Fuentes, consultadas el 23 de diciembre de 2026:** ONU Mujeres (Afganistán), informe de Human Rights Watch de 2023 sobre tutela masculina en Oriente Medio y el norte de África, datos del Banco Mundial en Our World in Data (trabajo de las mujeres) y Wikipedia (próximas elecciones). **De conocimiento general, sin comprobar en esa consulta:** prohibición del alcohol, clases separadas, visto bueno para casarse, países sin partidos, acompañante y música en Afganistán, y los nombres de los exámenes.

### D-69. Dónde se llama bachillerato
Pedido por el usuario. Se conserva en España, Colombia, Ecuador, El Salvador, Guinea Ecuatorial, Honduras y Uruguay.

### D-70. Servicio militar obligatorio y dejar la escuela por dinero
Pedido por el usuario. Elegido al construirlo:
- Hay servicio en 64 países. Se aplaza por estudios hasta los 27 años, y se puede ir, pedir la exención, hacer el servicio civil donde existe o negarse, que es delito.
- Donde existe en la ley pero no se llama a nadie, o el dato no estaba claro (Venezuela, Libia, China, Chile), no aparece.
- Dejar la escuela solo puede surgir en países pobres y en familias con apuros. Es más probable al acabar primaria. Hasta los 18 años se puede volver.

**Fuentes, consultadas el 23 de diciembre de 2026:** Wikipedia, «Military service», «Conscription in North Korea», «Education in North Korea», «Human rights in North Korea», «Internet in North Korea» y «Human rights in Eritrea». **Sin confirmar:** la edad de llamada, el servicio civil y, sobre todo, qué parte de los jóvenes es llamada en cada país. Son estimaciones.

### D-71. Delitos y justicia
Pedido por el usuario: delitos de ocho clases, investigación, abogado gratuito o uno de tres, sentencia, prisión y antecedentes, todo breve y sin procedimientos técnicos. Elegido al construirlo:
- Una detención se resuelve en el mismo año con dos decisiones: quién te defiende y qué declaras.
- Lo muy grave con pruebas de 70 o más sobre 100 acaba en condena al menos el 97 % de las veces, con cualquier abogado.
- Lo leve se paga con multa o trabajos para la comunidad, y solo lleva a prisión si se repite. Una condena de hasta dos años sin antecedentes puede no cumplirse dentro.
- Los delitos se pueden cometer desde los 14 años y los más graves desde los 18. A los menores les toca un centro de menores, siguen estudiando y no les quedan antecedentes.
- Los antecedentes duran 2, 6 o 15 años desde el final de la condena, según la gravedad.
- La dureza, las sustancias y la pena máxima cambian por países de forma aproximada. Son cifras del juego, no códigos penales.
- **Fuera a propósito:** delitos sexuales, víctimas menores, violencia contra la pareja, fraude fiscal (no hay impuestos), pena de muerte y cadena perpetua.

## Detalles de ese encargo

Aceptados por el usuario al dar por buena la versión 0.8.0.

- **Rasgos:** hasta 4 por persona, sin contrarios a la vez. Entre dos cambios pasan al menos 7 años.
- **Talentos elegidos al crear:** 3 como máximo, y nacen ocultos igualmente.
- **Estrés:** cuando es alto (desde 48 a 58, según lo que toque) afecta al ánimo, la salud, el aprendizaje, las notas y el trabajo.
- **Apariencia:** depende de los rasgos, la edad, la salud, la forma física y los cuidados. Nunca del tono de piel ni del origen.
- **Cambio de imagen:** hay edades mínimas para teñirse y se paga, salvo que lo pague la familia.
- **Avatar:** hasta la cintura.

## Encargo «Personajes secundarios, autonomía del mundo y generación de NPC»

### D-36. Nadie que hayas conocido desaparece
Pedido por el usuario. Quien deja de coincidir contigo ya no se olvida: se conserva resumido, su vida sigue y puede volver.

### D-37. Seguir la partida con un hijo
Pedido por el usuario. Al morir se puede elegir a cualquier hijo vivo, biológico o adoptado y de cualquier edad. El mundo no se reinicia.

### D-38. Familia y trabajo de todos a la vista
Pedido por el usuario al aprobar la 0.9.0. De cada personaje se ve si está casado, con quién, quiénes son sus hijos y de qué trabaja, igual que con la familia. Los sobrinos y los nietos salen en Relaciones con su propio apartado.

## Detalles de ese encargo

Elegidos al construirlo y aceptados por el usuario al dar por buena la versión 0.9.0.

- **Propuestas:** como mucho una al año y no todos los años. No se repite el mismo motivo hasta pasados entre 2 y 6 años.
- **Decir que no** enfría un poco la relación, salvo en trabajo y reencuentros.
- **Sitios:** se vuelven habituales a la segunda visita. Tras 3 años sin ir se pierde el trato, y al volver están quienes sigan allí.
- **Amistades:** se mantiene D-33. Coincidir en un sitio no hace amigos por sí solo.
- **Herencia al seguir con un hijo:** la casa o el negocio forman parte de lo heredado, no se suman a ello.
- **Amistades de tus padres:** el hijo las conoce de nombre, no son amigas suyas.

## Encargo «Familia, amistades y relaciones personales»

### D-39. Relación individual y sin selector de crianza
Con cada persona hay afinidad, confianza, cercanía emocional, respeto, roces sin resolver y contacto. Una conversación es una sola acción con resultado inmediato. No se elige un estilo de crianza: cuenta lo que haces con cada hijo. **Origen:** encargo del usuario.

## Detalles de ese encargo

Elegidos al construirlo y aceptados por el usuario al dar por buena la versión 0.10.0.

- **Planes al año:** 5 con la pareja y cada hijo, 3 con los demás.
- **Tipo de familia al nacer:** padres juntos 74 %, separados 11 %, un solo progenitor 7 %, reconstituida 8 %. Se puede elegir.
- **Régimen de la boda:** compartidos, separación o mixto. En el mixto se compensa la mitad de la diferencia.
- **Custodia:** los hermanos no se separan. Desde los 12 años cuenta lo que quieren.
- **Adopción:** desde los 25 años (30 en solitario en algunos países) hasta los 55, con evaluación, tasas y espera de 1 a 5 años.
- **Intimidad:** solo entre adultos, de mutuo acuerdo y sin descripciones.
- **Embarazo:** se decide si criarlo en pareja, por separado, no hacerse cargo o darlo en adopción. No existe la opción de interrumpirlo por decisión propia.
- **Interrupción espontánea del embarazo:** acontecimiento aleatorio, pedido por el usuario. Es más probable con la edad y con mala salud. Baja la felicidad de los dos, o solo la de la madre si el padre se había desentendido.
- **D-33 se mantiene:** nadie se hace amigo tuyo sin que hagas nada.

## Encargo «Educación y salud»

### D-40. Lo heredado inclina, no decide
Cada persona tiene nueve predisposiciones, parecidas a las de sus padres. Suben o bajan el riesgo de enfermar, la resistencia y cómo se envejece, pero nadie está condenado ni a salvo. No hay edad de muerte fijada.

### D-41. Lo cotidiano no es una enfermedad
Estrés, ansiedad, ánimo y cansancio emocional suben y bajan con lo que vives. Solo es un diagnóstico cuando lo pone el sistema de enfermedades.

### D-42. Dependencias sin detalles
Se cuentan sus consecuencias y cómo se dejan. Nunca hay instrucciones ni descripciones gráficas, tampoco en accidentes y operaciones.

## Detalles de ese encargo

Elegidos al construirlo y aceptados por el usuario al pasar al siguiente encargo con la versión 0.11.0.

- **Escuela de cada país:** edades, etapas, nombres, examen de acceso y duración aproximados, no leyes exactas.
- **Ayuda de lo que estudias aparte:** suma como mucho 1,2 puntos a la nota del curso.
- **Suspender:** con una nota cercana al aprobado se puede recuperar antes de repetir.
- **Dejar unos estudios:** los cursos aprobados se guardan. Con los años o en otro país se reconocen algo menos.
- **Mudanza en familia:** de niño, una probabilidad del 1,2 % al año entre los 4 y los 15 años.
- **Hábitos:** el 40 % del efecto es lo que haces hoy y el 60 %, lo que llevas haciendo años.
- **Lesiones:** impiden el esfuerzo físico hasta recuperarte bastante. La rehabilitación acorta el plazo.
- **Sanidad:** hay seguro completo en todos los países. Estar sin seguro solo es posible donde hace falta uno.
- **Operaciones:** en la vía normal, un año de lista de espera desde que empieza el tratamiento.

## Encargo «Trabajos y carreras profesionales»

### D-43. Primero la candidatura, después la entrevista
Presentarse no asegura que llamen. Cuenta lo que piden, tu experiencia, tu prestigio, los contactos, el paro del país y cuánta gente quiere el puesto. En el ejército, la política y los puestos públicos se entra por su propio camino.

### D-44. Ejército sin combate
Se cuentan la instrucción, la especialidad, los rangos, los destinos y las misiones de ayuda. No hay instrucciones tácticas, operativas ni detalles de combate.

### D-45. Partidos siempre inventados
Cada país tiene los suyos, con nombres que no existen. Una prueba compara los nombres con una lista de partidos reales. Los cargos dependen de cómo se gobierna cada país.

### D-46. Autónomos sin sistema empresarial
Trabajar por tu cuenta es clientela, precios y gastos. Las empresas y la bolsa completas llegaron en la versión 0.14.0.

## Detalles de ese encargo

Elegidos al construirlo. Aceptados por el usuario al dar por buena la versión 0.12.0.

- **Límites del año:** siete candidaturas y tres entrevistas.
- **Media jornada:** para quien tiene hijos menores de 12 años o ha cumplido 55, con contrato indefinido.
- **Jubilarte y seguir unas horas:** hasta los 75 años, con la parte de la pensión que permite cada país. Con un cargo político a jornada completa, la pensión queda en suspenso.
- **Salario mínimo:** ningún recorte ni oferta baja de él.
- **Ejército:** contratos de cuatro años y plaza permanente a los doce de servicio. No se puede estar a la vez en un partido.
- **Política:** llegar a jefe de gobierno es muy raro. Los países sin elecciones nombran los cargos.
- **Condiciones de cada país:** horas, vacaciones, permisos y años para la pensión son aproximados, no leyes exactas.

## Encargo «Deportes y carreras deportivas»

### D-47. Clubes reales, personas inventadas
Los clubes de las cinco grandes ligas y de la NBA son reales. Jugadores, entrenadores y rivales son inventados, porque el juego avanza décadas. Sin selecciones nacionales. Los escudos se dibujan con formas y colores, sin usar los oficiales.

### D-48. Dos entrenamientos
Solo físico y técnico, como pidió el usuario. Cada uno permite elegir qué trabajar.

### D-49. Combates sin violencia gráfica
Boxeo y artes marciales se resuelven con decisiones generales, sin describir daño ni enseñar a causarlo.

### D-50. Fichar fuera es mudarse
La mudanza es automática. La pareja y los hijos no se mudan siempre: depende de su vida y de lo que decidas.

## Detalles de ese encargo

Elegidos al construirlo. Aceptados por el usuario al dar por buena la versión 0.13.0.

- **Contratos profesionales** desde los 18 años.
- **Competiciones** solo del sexo del protagonista.
- **Ligas inventadas** solo en el país donde se vive, además de las segundas divisiones de las grandes. Arabia Saudí, Argentina y Brasil tienen liga real desde D-289.
- **Quien asciende** se refuerza hasta quedar algo por debajo de los que se salvaron.

**Fuentes, consultadas el 22 de diciembre de 2026:** equipos de las cinco ligas y de la NBA, participantes de la Champions 2026-27, puntos de los torneos de tenis de 500 y 1000, y primas de la UFC. Sin consultar: organizaciones y pesos del boxeo, calendarios de los deportes simplificados y colores de los clubes.

### D-51. Sin impuestos
El juego no tiene impuestos de ningún tipo, tampoco al heredar. Los sueldos que se ven son lo que llega al bolsillo, a la misma altura que antes, para que la vida no cueste más ni menos.

### D-52. Sin gastos cotidianos
No existen la compra del supermercado, los recibos ni el transporte público. Quedan la vivienda, los hijos, los vehículos, las cuotas, los seguros y el nivel de vida elegido.

### D-53. Una sola cuenta y un número que no cambia
Hay una única cuenta abstracta. Al mudarse cambia el símbolo, no la cantidad: 50.000 € pasan a ser 50.000 $. Los sueldos y precios sí son los de cada país.

### D-54. El dinero de la empresa no es tuyo
Cada empresa tiene su caja. Solo pasa a tu cuenta lo que se reparte y solo pasa a la empresa lo que pones.

### D-55. Bolsa y empresas ficticias
Ningún nombre de la bolsa corresponde a una empresa real.

### D-56. Al cambiar de generación no desaparece nada
Las casas, las empresas y las inversiones pasan a los herederos. Las empresas se reparten en porcentajes.

### D-57. Lotería
Pedida por el usuario: boletos de 20 en todos los países, probabilidades de lotería de verdad y premios inventados, no solo el grande.

Elegido al construirla: desde los 18 años, sorteo al momento, hasta 1.000 boletos de una vez y premios que devuelven cerca de la mitad de lo jugado. La tabla está en `src/datos/loteria.ts`.

## Detalles del encargo de economía

Elegidos al construirlo. Pendientes de que el usuario dé por buena la versión 0.14.0.

- **Quién manda:** decide quien tiene la mitad o más. Con menos, solo cobras tu parte.
- **Negocios pequeños:** rara vez dan para pagar a un director. El juego avisa antes de contratarlo.
- **Bolsa:** 30 empresas de 10 sectores. Como mucho se puede comprar el 49 % de una, para no tener que dirigirla.
- **Impagos:** el primer año hay recargo y aviso; el segundo se venden bienes. Si no basta, un juez perdona el resto y ningún banco presta en seis años.
- **Préstamos entre conocidos:** sin intereses. Pueden decir que no y pueden no devolverlo.

## Encargo «Actividades, ocio, viajes y mascotas»

### D-58. Qué se puede comprar
Decidido por el usuario: instrumentos, regalos, artículos de lujo, coleccionables y accesorios de valor. Ni ropa ni tecnología. Los aparatos comprados en partidas anteriores se conservan, pero ya no se venden.

### D-59. El anillo
Decidido por el usuario: un anillo comprado antes sirve para pedir matrimonio. Elegido al construirlo: ayuda a que acepte, pasa a ser de tu pareja si dice que sí y te lo quedas si dice que no. También se puede pedir sin anillo.

### D-60. Viajes
Decidido por el usuario: se elige país, compañía, transporte, clase del vuelo y alojamiento, y solo se pagan transporte y alojamiento. Ciudad, duración y experiencias son automáticas.

### D-61. Mascotas
Decidido por el usuario: adopción o compra, animales comunes y exóticos, y cuidados generales, no diarios. Elegido al construirlo: 26 especies, hasta cinco mascotas a la vez, y lo básico de cada día se paga solo una vez al año.

## Detalles de ese encargo
- Los animales difíciles de encontrar aparecen unos años sí y otros no.
- Los grandes o silvestres piden una casa propia. Los requisitos legales reales de cada país no se simulan.
- Un regalo perecedero se pierde si no se entrega.
- Cada cuidado se hace una vez al año por mascota.

### D-72. Personajes dibujados por el propio juego
Al probar la 0.19.0, al usuario le parecieron feos los personajes hechos con un modelo descargado y pidió bases propias. Cara, pelo, barba, gafas y ropa se dibujan ahora desde cero con código, con volumen y luz pero con rasgos ilustrados.
- **Se conserva todo:** los mismos colores, peinados, barbas, gafas, prendas y rasgos. Las partidas guardadas siguen valiendo; cada persona mantiene su ficha y cambia solo cómo se ve.
- **Se elimina:** el modelo, las pieles y la ropa de MakeHuman, `ara3d-data` y `three`. El juego pesa unos 5 MB menos y los retratos salen al instante, sin silueta de espera.

### D-73. El inicio no muestra personas
**Sustituida por D-131.**
El usuario no quería personajes en la pantalla de inicio. En su lugar hay un paisaje que va del amanecer a la noche, con un árbol que crece del brote a la vejez: la idea de D-18 y el motivo del icono.

### D-74. La familia se ordena por el lado del que viene
Al probar la 0.20.0, el usuario no podía saber si un tío era de parte de padre o de madre. La familia extensa se reparte ahora en «Por parte de tu madre», «Por parte de tu padre» y la familia política. Cada tarjeta y cada ficha dicen el parentesco exacto («Hermano de tu madre, Carmen») y la ficha enseña también a los hermanos, con lo que cada uno es de ti. Las partidas no cambian: sale de los datos que ya había.

### D-75. Si una pantalla falla, la partida sigue
En la revisión general se vio que un fallo al dibujar una sola pantalla dejaba el juego entero en blanco. Ahora falla solo esa pantalla: sale un aviso, el resto de apartados sigue funcionando y se puede guardar.

### D-76. Gemelos y mellizos
Pedido por el usuario. Al crear la vida se puede elegir o dejar al azar. Los idénticos comparten sexo y rasgos; los mellizos se parecen como cualquier hermano.

### D-77. Funerales
Pedido por el usuario. Solo se decide sobre la gente cercana, para que una vida larga no se llene de entierros. Las deudas y la casa se deciden después del entierro.

### D-78. Vida de colegio
Pedido por el usuario. El acoso se trata con cuidado: pedir ayuda es lo que mejor funciona y nunca se muestra violencia gráfica. Quien se mete con alguien puede pedir perdón.

### D-79. Citas
Pedido por el usuario. Desde los 18 años y según las normas de cada país. Sin contenido sexual.

### D-80. Juegos con reglas dentro del juego
Pedido por el usuario. Casino desde los 18 y solo donde es legal; la banca tiene ventaja y jugar mucho engancha. El teórico de conducir se aprueba con 4 de 5. En la entrevista las respuestas influyen, pero no lo deciden todo.

### D-81. Robos y atracos
El usuario pidió más tipos de robo y dio permiso para cambiar esa parte. Los atracos son un apartado propio, desde los 18 años. Se elige cuánto arriesgar y con quién; lo robado que no es dinero se vende después. Sigue vigente D-71: no se explica cómo se hace nada y no hay heridos.

### D-82. Diez ideas nuevas, en dos tandas
El usuario las aprobó el 23-12-2026. Primera tanda (0.22.0): banda criminal, vida en la cárcel, demandas y vecinos. Segunda, cuando haya probado la primera: realeza (solo países con monarquía y con familia inventada), subastas y coleccionismo, y concursos de televisión. Aplazadas a otra versión: casas con historia y retos de vida. Descartada: secretos de familia.

### D-83. Banda y cárcel sin instrucciones ni violencia gráfica
Sigue vigente D-71: encargos, peleas, trapicheos y fugas se cuentan, pero no se explica cómo se hace nada. Los nombres de las bandas son inventados.

### D-84. Demandas
Nacen de algo que ha pasado de verdad en la partida: un despido, una operación que salió mal, un accidente o un vecino. Se puede dejar, pactar o ir a juicio, y también te pueden demandar a ti.

### D-85. Cada vida tiene sus propios acontecimientos
Pedido por el usuario: siempre salía el brócoli a los 2 años. A cada vida le tocan solo algunos acontecimientos y cada uno puede llegar a una edad distinta. Con pocos donde elegir, es más fácil que ese año no pase nada.

### D-86. Lo que decides en una actividad cambia el resultado
Pedido por el usuario. En un partido se decide si se gana, si se llega a la final y si se gana la liga. Algunas decisiones acaban en detención.

### D-87. Botón de volver
Pedido por el usuario: «Volver» lleva al inicio desde cualquier momento, para cambiar entre las dos partidas. Si hay cambios sin guardar, pregunta antes.

### D-88. Realeza
Aprobada por el usuario. Solo en países que hoy tienen monarquía, y siempre con una familia inventada: nombres, casa y sucesos no salen de ninguna familia real de verdad.
- Se puede nacer en ella en «Vida a medida», o entrar por matrimonio tras conocer a alguien en una gala.
- La corona pasa por orden de nacimiento, sin distinguir entre hombres y mujeres, en todos los países. Es una simplificación.
- Quien hereda siendo menor espera con una regencia. Con poco cariño, el país puede votar si quiere corona.
- Mientras se reina no se puede tener otro trabajo, y mudarse a otro país hace perder la corona.
- Está en Trabajo, en el apartado «Realeza».

### D-89. Subastas y colección
Aprobadas por el usuario. Están en Dinero, en «Subastas». Hay copias entre los lotes, y consultar a una experta ayuda sin acertar siempre. La colección cuenta en el patrimonio, se hereda y se pierde en un embargo.

### D-90. Concursos de televisión
Aprobados por el usuario. Están en Ocio, en «Concursos»: preguntas, cocina y convivencia. Los programas son inventados. Quien gana uno no puede volver a él: al medirlo, una persona que acertaba casi todo ganaba cuatro en una vida.

### D-91. El juego, dibujado
Aprobado por el usuario (era P-04), todo a la vez y con los personajes y colores de siempre: Ocio se abre con la ciudad, Patrimonio y la ciudad llevan a la casa por dentro, cada decisión ocurre en un sitio, Perfil empieza con el álbum, y subastas y concursos tienen su sala. El álbum se monta con el diario: no guarda nada nuevo y pone como mucho una foto por año.

### D-92. Más maneras de tratar a la gente
Pedidas por el usuario. Hay 32 acciones nuevas, repartidas en conversar, hacer algo juntos, salir, tener un detalle, como su familia y malas maneras. Para que se puedan usar, el tope al año pasa de 3 a 4 cosas por persona y de 5 a 6 con la pareja y los hijos.

### D-93. Redes sociales desde los 12 con permiso
Decisión del usuario: la edad sigue siendo 14, y desde los 12 con permiso de los padres. Se pide una vez al año, y la respuesta depende del trato, la confianza y la forma de ser.

### D-94. Los atributos crecen con lo que haces
Pedido por el usuario. Cada atributo tiene su propio alcance por encima de lo que se traía al nacer: la inteligencia hasta 24 puntos, la disciplina hasta 100, y los demás entre 32 y 40. Cuanto más cerca del tope, más despacio. Lo que se deja de trabajar dos años baja poco a poco hasta lo de nacimiento. Los números están en `src/datos/crecimiento.ts`.

## Encargo «Recuperar energía»

### D-95. Más formas de recuperar energía
Elegidas por el usuario (23-12-2026) entre las propuestas, todas menos desconectar del móvil: dormir mejor unas semanas, siesta, meditar o yoga suave, tarde con alguien querido, tarde con tu mascota, masaje, escapada de fin de semana y días libres en el trabajo. Se suman a descansar unos días. Cada descanso del mismo año devuelve menos que el anterior, para que la energía siga siendo limitada. Los días libres no se cobran. En prisión solo valen los que se hacen sin salir.

### D-96. Deporte y estudios gastan menos, y ser profesional no es más fácil
El usuario pidió que gastaran menos y que se comprobara que eso no facilitaba llegar a profesional. Las aficiones deportivas gastan un 16 % menos, entrenar pasa de 15 y 13 a 13 y 11, y las acciones de estudio y el propio curso también bajan. A cambio, en los deportes de equipo:
- Para un primer contrato se pide un nivel mínimo: 50, o el nivel medio de los clubes del país si es más bajo. A quien sale de una cantera se le perdonan 5 puntos.
- Ir a los entrenamientos del equipo sin entrenar por tu cuenta enseña la mitad.

### D-97. Icono: un dado con un corazón
Elegido por el usuario (23-12-2026) entre cuatro propuestas, que están en `docs/propuesta-icono/`. Sustituye al árbol en el programa de Windows y es el que sale al añadir el juego a la pantalla de inicio del iPhone. Se dibuja con `plataformas/icono.mjs`.

### D-98. Los personajes se quedan como están
Sustituida por D-318.

El usuario valoró pasar a personajes 3D al estilo de su imagen de referencia y decidió dejar los actuales (23-12-2026).

### D-99. El juego se llama MyPath
Elegido por el usuario (23-12-2026). Por dentro se conservan la carpeta de partidas y las claves con el nombre anterior, para que nada guardado se pierda.

### D-100. El juego se publica en GitHub
Pedido por el usuario (23-12-2026). Sustituye a D-13 y resuelve P-01. El código es público en `github.com/sabinmaker/mypath` y se juega en `sabinmaker.github.io/mypath`. Las partidas no salen del dispositivo. Cada subida a `main` publica la versión nueva sola. La primera visita guarda el juego entero para usarlo sin conexión.

### D-101. A los mayores de la familia, por su parentesco
Pedido por el usuario (23-12-2026). Los textos dicen «tu madre», «tu abuela» o «tu tío» en vez del nombre. Con padres, abuelos, bisabuelos y tíos. Hermanos, primos, hijos, pareja y amistades siguen por su nombre. Si algo ocurre y tienes dos abuelas o varios tíos, se añade el nombre para saber de quién se habla. Lo ya escrito en el diario no cambia.

### D-102. El final de una vida y su título
Pedido por el usuario (24-12-2026). Al morir se ve pasar la vida y se hace de noche. Después aparece un título según cómo se ha vivido, y se elige entre ver el resumen, seguir con un hijo o empezar otra vida. Los títulos conseguidos se coleccionan en cada aparato. No hay logros.

### D-103. Copia de la partida en un archivo
Aprobado por el usuario (24-12-2026). Resuelve P-02. Se saca desde «Guardar» y se abre desde el inicio. Al abrirla no se sobrescribe ningún espacio. No es una sincronización.

### D-104. Cada trabajo tiene sus propias funciones
Pedido por el usuario (24-12-2026). Tres por oficio, una vez al año cada una. Deportistas, militares y políticos conservan las que ya tenían en su apartado. El cine, la música y las demás artes tienen obras, audiciones, críticas, giras y premios inventados. El restaurante a fondo queda para más adelante.

### D-105. Identidad e imagen
Pedido por el usuario (24-12-2026). Orientación desde los 13 años; cambio de nombre y cirugía estética, de adultos. Los tatuajes no se dibujan en el retrato. Lo operado no se hereda ni cambia las fotos anteriores.

### D-106. Origen y estudios de cada persona
Pedido por el usuario (24-12-2026). La ficha dice dónde nació cada uno, de dónde vienen sus antepasados y qué ha estudiado.

### D-107. Testamento con reparto y peleas
Pedido por el usuario (24-12-2026). Eliges cuánto deja tu testamento a cada uno; al abrirlo, quien recibe menos de lo que esperaba se duele y puede pelearse con quien sale ganando.

### D-108. Tratar con la gente no gasta energía
Pedido por el usuario (24-12-2026). Hablar, abrazar, quedar y todo lo demás que se hace con alguien no cuesta energía. Se mantiene el límite de veces al año. Salir a conocer gente nueva sí gasta.

### D-109. Menú de cinco sitios
Pedido por el usuario para ver cómo queda (24-12-2026): Este año, Gente, Ocio, Trabajo y dinero, y Tú. Nada sale dos veces; Trabajo y Perfil tienen partes plegadas; Gente se divide en familia, amigos y otros, con buscador; la ficha de cada persona enseña seis acciones recomendadas y el resto en «Ver todas». Falta que el usuario diga si se queda.

### D-110. Decidir si se tiene el bebé
Pedido por el usuario (24-12-2026). Ante un embarazo se puede elegir no tenerlo. Si lo espera el protagonista, decide el jugador; si lo espera la otra persona, puede decirle lo que prefiere y la última palabra es de ella. Se cuenta sin detalles.

### D-111. Cuadros con dibujo y datos
Pedido por el usuario con imágenes de ejemplo (24-12-2026). Lo importante sale en un cuadro con tema, título, dibujo y datos: estudios, trabajo, ascensos, fichajes (con la equipación y el contrato), títulos, hijos, boda, casa, coche, negocio, país nuevo, cargo, jubilación y condena. Cada decisión lleva también su tema, su título, su dibujo y lo que cuenta en ella. Las equipaciones son inventadas, con los colores del club.

### D-112. Más acontecimientos
Pedido por el usuario (24-12-2026). 49 acontecimientos con decisión de todos los estilos, entre ellos los dos de sus ejemplos: el primer beso y la pareja que quiere dejarlo.

### D-113. Equipos deportivos en los centros de estudios
Pedido por el usuario (24-12-2026). Solo algunos colegios, institutos y universidades tienen equipos, y cada uno de unos cuantos deportes, nunca de todos. En Estados Unidos es lo normal; en España y casi toda Europa, sobre todo en los privados. Los porcentajes de cada grupo de países son aproximaciones propias, no datos oficiales. De niños entra todo el mundo; después hay que ganarse el sitio. En las universidades de Estados Unidos y Canadá, jugar bien paga la matrícula y puede traer ofertas.

### D-114. Escudos y equipaciones
Pedido por el usuario (24-12-2026). Los 140 clubes de verdad (LaLiga, Premier, Serie A, Bundesliga, Ligue 1, NBA e invitados europeos) visten con sus colores y su dibujo de camiseta. Los escudos son **diseños propios**, con iniciales y un símbolo sencillo: los oficiales son marcas registradas y no se copian, y se evitan el símbolo y la silueta más reconocibles de cada club. Tampoco salen patrocinadores ni marcas de ropa. Los clubes inventados y los centros de estudios tienen el suyo, siempre igual. Todo se busca por el club al dibujarlo, así que vale también para partidas ya empezadas. Los colores y dibujos se han puesto sin consultar cada temporada.

### D-115. Fuera los hábitos
Pedido por el usuario (24-12-2026). Se quitan de la pantalla Ejercicio, Alimentación, Sueño e Higiene. El ejercicio sale ahora de lo que se hace: gimnasio, aficiones de cuerpo o competir. Los otros tres vuelven solos a lo normal cada año; los acontecimientos pueden moverlos mientras tanto.

### D-116. La vista y más médicos
Pedido por el usuario (24-12-2026). La prueba de la vista se hace en pantalla: cinco letras cada vez más pequeñas y más borrosas cuanto peor se ve. Con menos de cuatro aciertos hay que elegir gafas o, desde los 14 años, lentillas. Sale a los 7 años en el colegio y después de vez en cuando, y también se puede pedir desde Salud una vez al año. Es una prueba de juego, no una medición real. Además hay 12 acontecimientos médicos.

### D-117. Salir de fiesta
Pedido por el usuario (24-12-2026). Se decide con quién, a qué sitio (ocho tipos), entrada normal, VIP o colarse, y cuánto beber; según eso surgen 19 acontecimientos y una vuelta a casa. Desde los 16 años, sin alcohol hasta la edad legal de cada país. Conducir bebido tiene consecuencias serias. Colarse se cuenta sin decir cómo se hace. El plan «Discoteca» pasa a ser uno de los tipos de fiesta.

### D-118. Del instituto a la universidad
Pedido por el usuario (24-12-2026). Al acabar el último curso, con el nombre que tenga en cada país, sale un cuadro y después el examen de acceso, la rama, la carrera y la universidad. La privada se puede pagar o pedírsela a los padres, que deciden según su dinero y la relación. «Decidir más tarde» lo vuelve a preguntar al año siguiente, y se puede abrir desde los estudios.

### D-119. Menos dinero al jubilarse
Pedido por el usuario (24-12-2026): en España se llegaba a los 65 con demasiado. Al ganar más se gasta más, y quien tiene muchos ahorros vive algo mejor y ahorra menos. El premio gordo de la lotería sale bastante menos. Con una vida corriente, el patrimonio a los 65 baja de unos 433.000 a unos 314.000 € de mediana. Quien se hace rico con empresas o inversiones puede seguir haciéndolo.

### D-120. Eliminar partidas
Pedido por el usuario (24-12-2026). Cada ranura ocupada o dañada tiene «Eliminar» en la pantalla inicial. Pregunta siempre antes, enseña de quién es la partida y borra también su copia anterior.

### D-121. «Ocio» pasa a llamarse «Actividades»
Pedido por el usuario (24-12-2026). Dentro están «Qué hacer» y «Redes sociales».

### D-122. Elegir a quién en los delitos
Pedido por el usuario (24-12-2026). Donde tiene sentido se elige «Al azar» o a una persona de tu vida, con los enemigos primero. Siguen fuera los niños y la pareja, y nunca se cuenta cómo se hace nada (D-71).

### D-123. Un delito puede traer cola, de vez en cuando
Pedido por el usuario (24-12-2026): más acontecimientos por cometer delitos, pero no siempre. Hay 22, según el delito y según si la víctima sabe que fuiste tú. Pueden salir en el momento o años después, con al menos dos años entre uno y otro. Lo que se decide acerca o aleja a la policía.

### D-124. Lo que haces con alguien sale en un cuadro
Pedido por el usuario (24-12-2026). Cada interacción (abrazos, charlas, planes, vecinos, dinero, conocer gente) sale en su cuadro, con las dos personas, lo que ha pasado y cómo queda la relación. En la ficha ya no se va llenando una caja: queda en «Vuestra historia». El cuadro no se guarda; se deduce comparando la partida antes y después.

### D-125. Cumplidos
Pedido por el usuario (24-12-2026). «Hacerle un cumplido» está siempre a la vista en la ficha y deja elegir entre cinco, más uno solo para la pareja.

### D-126. Pasar tiempo con todos
Pedido por el usuario (24-12-2026). Un botón en Familia y otro en Amigos mejora la relación con todos a la vez, hasta dos veces al año. Quien vive lejos se apunta por videollamada y mejora algo menos. No vienen quienes están peleados contigo ni quienes están en prisión.

### D-127. Pedir dinero: regalo o deuda
Pedido por el usuario (24-12-2026). Se pide desde la ficha de cada persona. Decide ella: los padres y los abuelos casi nunca lo cuentan como deuda; otros familiares, a veces; los amigos, según su carácter, lo cercanos que seáis y la cantidad. El cuadro dice si hay que devolverlo. Desde los 10 años se puede pedir a los mayores de la familia, y de menor nunca se debe nada.

### D-128. Cambiar a la vida de un hijo sin morir
Pedido por el usuario (24-12-2026). Desde la ficha del hijo o en «Tú». Se confirma siempre, porque no se puede volver. Quien dejas no muere ni deja herencia: conserva casa, coche, dinero, negocio principal, trabajo y amistades, y la relación entre los dos es la que había. Hay que esperar si hay una decisión pendiente, un embarazo o una adopción en curso.

### D-129. País al nacer
Pedido por el usuario (24-12-2026). El diario dice la ciudad y el país donde naces.

### D-130. El inicio, paso a paso y con tres ranuras
Pedido por el usuario (24-12-2026). «Iniciar» lleva a «Continuar partida» y «Nueva partida»; después se elige la ranura, y ahora hay tres. Si la ranura está ocupada, avisa: la partida que hay sigue ahí hasta que se guarda la nueva. Al guardar en la ranura de tu vida no se pregunta; en otra ocupada, sí.

### D-131. Portada «Una ventana, una vida»
Elegida por el usuario (24-12-2026) entre tres, que están en `docs/propuesta-portada/`. Un edificio de noche con una persona distinta en cada ventana, que cambian cada vez que se abre el juego. Sustituye al paisaje con el árbol.

### D-132. Gestos en las caras
Propuesta 3, elegida por el usuario (24-12-2026). La cara sonríe, se entristece, se enfada o se sorprende según lo que acaba de pasar, en la ficha y en el cuadro de cada interacción. Es el mismo personaje de siempre: solo se mueven cejas, ojos y boca.

### D-133. Los cambios, a la vista
Propuesta 5, elegida por el usuario. Al hacer algo sale lo que ha sumado o restado, y en cada medidor un tramo rayado. **Al envejecer un año no se enseña**, por petición expresa: solo tras interactuar o hacer una actividad. Tampoco al cargar una partida ni al cambiar de personaje.

### D-134. Tu mundo
Propuesta 8, elegida por el usuario. En Viajes, un mapa con los países donde se ha vivido y a los que se ha viajado, y una postal de los últimos viajes. Sale de los datos que ya se guardaban. El mapa y sus listas de países se quitaron en D-155; quedan las postales, junto a la lista de viajes.

### D-135. Comprar o vivir de alquiler
Pedido por el usuario. Las casas anunciadas se compran o se alquilan, y se elige entre todas las propias en cuál vivir. El presupuesto acaba en el precio final: lo que se paga al firmar más todas las cuotas. Las casas en muy mal estado solo se venden. Cada casa tiene su fachada, según tipo, zona y estado.

### D-136. Joyería nueva cada año
Pedido por el usuario. Las joyas se combinan por estilo, metal y gema, y el escaparate cambia cada año; dentro del año es el mismo. Todos los objetos llevan dibujo. Las joyas ya compradas se conservan.

### D-137. Mascotas por categorías y razas
Pedido por el usuario. Las categorías van en vertical y con dibujo; dentro, cada animal, y al elegirlo, sus razas dibujadas. Hay más razas de todos los animales; de perro, 45. Al adoptar en una protectora no se elige raza, como antes.

### D-138. Imágenes por todo el juego
Pedido por el usuario: cada cosa que era solo texto lleva una imagen pequeña, siempre que mejore. Las tienen los planes, las aficiones, los deportes, los descansos, los viajes, los concursos, los estudios y sus acciones, los cursos, los carnés, los vehículos, los negocios, las inversiones, la salud, la cirugía, el ejército, la política, las profesiones por tu cuenta, los delitos, la prisión, la banda, el patio y las noticias. Son dibujos propios en código, sin emojis. Solo adornan: el nombre va siempre escrito al lado.

### D-139. Una imagen por sector
Pedido por el usuario: los trabajos no tienen dibujo propio, sino el de su sector, igual en las ofertas, en la lista de oficios, en las oposiciones y en tu puesto. Las carreras y ciclos usan el de su campo.

### D-140. Iconos en los botones de la gente
Pedido por el usuario, según `docs/propuestas-visuales/4-acciones-reales.png`: cuadrado de color por grupo, icono, nombre corto y precio. El nombre completo se conserva para quien usa lector de pantalla y al pasar el ratón. Se puso a prueba en la 0.33.0 y el usuario ha decidido que se quedan.

### D-141. Apartado «Patrimonio»
Pedido por el usuario: sexto sitio del menú, entre Trabajo y Tú. Reúne con su imagen las casas, los vehículos, las joyas y todo lo comprado, regalado, heredado o ganado en subasta; al tocar algo se abre con lo que se puede hacer. Las cuentas, los préstamos, la bolsa y las empresas siguen en Trabajo → Dinero, y desde aquí se llega a ellas. Cambia el número de sitios de D-109.

### D-142. Vehículos en Compras
Pedido por el usuario: los vehículos y los carnés están también en Actividades → Compras → Coches y motos. Es la misma tienda que en Dinero → Bienes.

### D-143. Los cumplidos se notan
Pedido por el usuario: si gustan suben más del doble que antes, también con quien ya te llevas muy bien; si sientan mal, restan. Por coherencia suben un poco felicitar, agradecer, aconsejar, abrazar y hacerse una foto.

### D-144. Marcas de vehículos inventadas, con su logo
Pedido por el usuario: mucha más variedad, varios superdeportivos y marcas ficticias que recuerden a las reales. Hay 106 modelos (75 coches, 12 de ellos superdeportivos) de 52 marcas. Ni los nombres ni los logos copian los de verdad, con el mismo criterio que los escudos (D-114). Cada modelo tiene su propio dibujo. Los coches se buscan por clase y hay 14 anuncios de segunda mano, casi todos asequibles. Los identificadores antiguos se conservan, así que las partidas guardadas siguen valiendo.

### D-145. Casas distintas dentro de cada tipo
Pedido por el usuario: que dos casas del mismo tipo no se vean siempre iguales. Hay 28 fachadas para ocho tipos, y cada casa conserva siempre la suya. Tipos nuevos: dúplex, casa de campo y mansión. Salen 12 anuncios al año, siempre con algún chalet o mansión. La oferta es la misma en países ricos y pobres; solo cambia el precio.

### D-146. Nombre de las mascotas
Pedido por el usuario: el nombre se escribe al adoptar, comprar o pedir la mascota, y se puede cambiar después. Si se deja en blanco se elige al azar, como antes.

### D-147. Barcos, helicópteros y aviones
Pedido por el usuario: mucha variedad, con dibujo propio y logo como los coches, y marcas inventadas con el criterio de D-144. Se guardan aparte: garaje, puerto y hangar tienen cada uno sus plazas. Hay carné de barco, licencia de helicóptero y licencia de avión, con su examen teórico. Las naves pequeñas que en la realidad no lo piden se llevan sin carné.

### D-148. Concesionarios que cambian cada año
Pedido por el usuario: dos concesionarios de coches y motos, uno normal y otro de gama alta, con nombres inventados que cambian cada año. Solo exponen una parte de los modelos y van rotando, de modo que ninguno se queda sin salir nunca. Los barcos y las aeronaves tienen cada uno su tienda, con la misma regla. La segunda mano se renueva entera: no repite los modelos del año anterior.

### D-149. Las cosas se gastan
Pedido por el usuario: vehículos, joyas, anillos, relojes, instrumentos, coleccionables y demás objetos pierden estado con los años, y con él valor. Se pueden limpiar, arreglar, usar o lucir, y guardar para que se gasten menos. Los vehículos se lavan, se revisan, se reparan y se sacan a pasear, a solas o con alguien. Ir con alguien no gasta energía, como todo lo que se hace con personas. Arreglar algo para revenderlo nunca da dinero.

### D-150. Ruleta y blackjack que se juegan
Pedido por el usuario: la ruleta es una rueda que gira y la bola cae en el número que sale; se apuesta tocando el tapete. En el blackjack las cartas se reparten y la banca descubre las suyas una a una. Las probabilidades y los premios no han cambiado. Con las animaciones desactivadas en el dispositivo, el resultado sale al momento.

### D-151. Cada cosa en un solo apartado
Pedido por el usuario: ninguna pantalla sale en dos sitios. Cambia en parte D-141 y D-142.
- «Actividades»: Tu casa (por dentro y con su gestión), Inversiones (antes Bolsa) y Lotería, cada una con su edificio en la ciudad.
- «Trabajo y estudios»: las empresas, como «Montar empresa» o «Tus empresas» si ya tienes alguna.
- «Dinero»: solo Cuentas, Préstamos, Subastas y Herencia.
- Desaparece «Bienes»: lo tuyo está en «Patrimonio», y los vehículos se compran en Compras.
- La casa de la ciudad ya no enseña a nadie en la ventana.

### D-152. Dibujos de los sectores
Elegidos por el usuario entre las dos propuestas de `docs/propuesta-sectores/`: la A en todos, salvo Comunicación y periodismo (B, el periódico) y Ciencia e investigación (B, el matraz).

### D-153. Años de cada casa
Pedido por el usuario: junto a los metros sale cuánto hace que se construyó cada casa, en los anuncios, en la propia y en la de alquiler. Las casas de partidas anteriores reciben también su año. Es un dato: no cambia el precio.

### D-154. Todos los dibujos, con volumen
Aprobado por el usuario tras ver las láminas de `docs/propuesta-dibujos/` («me gustan todos los dibujos»). Los edificios de «¿A dónde vas?» son nuevos; el resto son los mismos dibujos con luz, relieve y sombra. No afecta a los personajes.

### D-155. Sin mapa de tu mundo
Pedido por el usuario, porque el juego iba más lento (25-12-2026). Se quitan el mapa y las listas de países donde se ha vivido o viajado. Al medirlo se vio que lo que más pesaba eran los dibujos con volumen de D-154: ahora cada uno se prepara una sola vez, sin cambiar su aspecto.

### D-156. Relaciones que no empiezan todas igual
Pedido por el usuario: con abuelos, hermanos, compañeros y demás, el nivel inicial era casi siempre el mismo. Ahora cada persona cae mejor o peor de entrada, y cada parentesco tiene su margen: los padres casi siempre están cerca; con abuelos y hermanos puede haber mucha cercanía o muy poca. Es siempre igual dentro de una partida y distinto en cada vida.

### D-157. Cada persona reacciona a su manera
Pedido por el usuario: la misma interacción sumaba lo mismo a todos. Ahora depende del carácter y las manías de la otra persona, de lo deprisa que coge confianza, del carácter propio y de la suerte. Puede sumar mucho, poco o restar. También en los planes en grupo, donde alguno puede irse a disgusto.

### D-158. Fondo oscuro con diseño
Pedido por el usuario: oscuro, «pero que no sea oscuro sin más». Es un cielo nocturno con cosas de una vida en constelaciones (casa, corazón, barco, birrete, avión, llave, árbol) y un horizonte de casas con alguna luz. El juego se abre así; el fondo claro sigue disponible en el menú de inicio y con un botón dentro de la partida. La elección se recuerda en el aparato, no en la partida.

### D-159. Pedir ser amigos acerca, y siempre se puede pedir
Pedido por el usuario. Si la otra persona acepta, la relación sube siempre, a unos más que a otros. La opción sigue saliendo aunque ya se hayan agotado las demás interacciones del año con esa persona. Se pregunta una vez al año.

### D-160. Lo que se descuida se acaba
Pedido por el usuario. Los años sin hacer nada juntos enfrían cada vez más la relación con amigos y pareja. Cuando baja mucho sale como acontecimiento: el amigo dice que ya no lo sois, o la pareja rompe contigo. Se puede aceptar, pedir otra oportunidad (sale pocas veces) o reprochárselo. Una despedida de amigos al año como mucho. No afecta a la familia.

### D-161. Entrenar es gratis y cada habilidad, una vez al año
Pedido por el usuario, para todos los deportes. Cada habilidad técnica y física tiene su propio botón. Lo único que gasta es energía.

### D-162. Cada persona sirve para unas cosas y no para otras
Pedido por el usuario: todas las habilidades de un deporte salían al mismo nivel, y pasaba en los quince. Ahora cada una empieza, crece y termina distinta según la persona, el deporte y el puesto; las del puesto son las más altas. Si un deporte se le da bien no se sabe hasta probarlo. En las partidas de antes las habilidades se separan sin que cambie el nivel conjunto.

### D-163. Para empezar un deporte hay que pasar una prueba
Pedido por el usuario. Hay tres finales en los deportes con posiciones (no te aceptan, te aceptan en otra o en la que pediste) y dos en los demás. Cuenta sobre todo lo atlético que se es, más la mano para ese deporte y lo practicado como afición. Si no te aceptan, se puede volver al año siguiente. Quien ya lo practicó no repite la prueba.

### D-164. «Atlético» en vez de «Deporte»
Pedido por el usuario. (La lista «Tus capacidades» se quitó en D-290.) Junta lo que se trae de nacimiento, la forma física y la práctica, así que sube con cualquier deporte o actividad física.

### D-165. Premios individuales reales, con sus criterios
Pedido por el usuario. Los quince deportes tienen los suyos en `datos/deportes/premios.ts`, con el criterio de cada uno: unos salen de los números y otros de una votación con requisitos (65 partidos en la NBA, menos de 21 años en el Kopa, primera temporada en los de novato). Donde la liga del país no tiene un premio con nombre propio conocido, se llama «Mejor jugador de…» o «Máximo goleador de…».

### D-166. Selección nacional
Pedido por el usuario (antes P-07). Te llaman si tu nivel está a la altura de tu país, así que cuesta más en los países fuertes. Con varias nacionalidades se elige, y al debutar con los mayores ya no se cambia. Cada torneo sale en su año: Mundiales, Eurocopa, Copa América, los demás continentales, Seis Naciones, Copa Davis, Juegos Olímpicos de verano e invierno y otros. En los grandes decides cómo afrontarlos y qué haces en los momentos clave. En fútbol masculino, los Juegos son hasta los 23 años. También se ve quién gana los que se juegan sin ti.
**Límites conocidos:** la fuerza de cada selección es una estimación fija, y los calendarios posteriores a 2028 repiten la cadencia actual. Artes marciales, automovilismo y motociclismo no tienen selección.

### D-167. Dopaje
Pedido y aprobado por el usuario (antes P-09). Desde los 18 años y compitiendo. Sube todas las habilidades una temporada y luego se pierde casi todo; cuesta dinero, salud y estrés. Controles al año: 5 % si eres aficionado, 30 % si eres profesional y 60 % en la élite o tras ganar un título. Dopado, el control da positivo el 70 % de las veces, y 10 puntos más por cada año seguido. La primera sanción es de 4 años y la segunda, de 8 o para siempre. Se pierden el contrato y los títulos de esa temporada. Años después puede descubrirse. Nunca se nombra ninguna sustancia ni se dice cómo se hace.

### D-168. Cuatro respuestas al control, con varios desenlaces cada una
Pedido por el usuario. Pasar el control, negarse, confesar o falsificar la prueba. Falsificarla puede colar, acabar en chantaje, obligar a repetirla o traer una sanción mayor.

### D-169. Celebraciones de la familia
Pedido por el usuario. Despedida antes de la boda, luna de miel después y bienvenida de cada bebé (con padrinos hasta D-316). Todas tienen una opción gratis, para que la falta de dinero no bloquee la partida.

### D-170. Dar en adopción a un hijo
Pedido por el usuario. Si hay pareja, se puede hablar con ella o hacerlo a escondidas, y puede acabar en discusión, en ruptura o en que se lleve al niño. El hijo puede buscarte de mayor.

### D-171. Comprar casa estando casados
Pedido por el usuario, y solo para casas y pisos. Se puede preguntar a la pareja o comprar sin preguntar. Pesa cuánto dinero queda, el estado de la casa y la relación.

### D-172. Los hijos se independizan
Pedido por el usuario. Desde los 18, cada uno a una edad distinta según trabajo, dinero, pareja y carácter. Pueden volver.

### D-173. Rivales de por vida
Pedido por el usuario. Una enemistad fuerte puede durar décadas y reaparecer en tu trabajo.

### D-174. Fiestas en casa
Pedido por el usuario. Se elige a cada invitado, y quién se junta con quién cambia la noche.

### D-175. Cada empresa, con sus funciones
Pedido por el usuario. Los 30 negocios tienen catálogo, ideas y encargos propios. En los restaurantes hay ocho cocinas con 15 platos dibujados y se ve lo que vende y deja cada uno. El personal tiene nombre, sueldo y una línea de rendimiento, con acciones de jefe y no de amistad. Subir el sueldo suele mejorar el rendimiento.

### D-176. Quebrar y empezar de cero
Pedido por el usuario. Un negocio quebrado se puede refundar durante 8 años por la mitad de lo que costó. También se puede pedir la quiebra personal cuando no se pueden pagar las deudas.

### D-177. Trabajos con decisiones
Pedido por el usuario. Cada oficio tiene un caso al año con datos y varias respuestas. El juez tiene juicios con pruebas y elige a quién condenar y con qué pena.

### D-178. Teletrabajo y traslados
Pedido por el usuario. Se pide trabajar desde casa unos días o siempre, y la empresa puede ofrecerte otra ciudad o país. Si te vas y tu pareja se queda con los niños, vienen con ella cuando se reúne contigo.

### D-179. Astronauta y espía
Pedido por el usuario. Con requisitos, pruebas de acceso y misiones por pasos. El espionaje no tiene violencia.

### D-180. Pódcast
Pedido por el usuario. Tema, invitados y episodios, con público y patrocinadores.

### D-181. Minijuegos
Pedido por el usuario. Póker en el casino, dardos y ajedrez con conocidos y práctico de conducir. El ajedrez cumple todas las reglas. El dibujo del práctico se puede recorrer paso a paso, sin prisa.

### D-182. Motivar al personal
Pedido por el usuario. A cada persona se la motiva con un reto, un horario más cómodo o una prima; a cada una le mueve una cosa, que se descubre preguntándole o acertando. Al equipo entero, con una charla, una comida o una prima por objetivos. Una vez al año cada cosa.

### D-183. Sin insomnio tras un delito
Pedido por el usuario. Se retira ese acontecimiento. Tras un homicidio sin resolver puede venir la familia de la víctima a vengarse, o un chantaje.

### D-184. Teórico de tres preguntas
Pedido por el usuario. Antes eran cinco. Se aprueba con dos aciertos, y vale para todos los carnés y licencias.

### D-185. Cuadro al hacerse amigos
Pedido por el usuario. Sale cuando alguien pasa a ser amigo, se le haya pedido o no, y al recuperar una amistad perdida. Un bache pequeño no lo repite.

### D-186. Tratar al personal como personas
Pedido por el usuario. Se añaden solo «Conversar» y «Hacerle un cumplido», una vez al año cada una. Las acciones de gestión se quedan. Al llegar a amistad, el empleado pasa a ser una persona de verdad en «Gente», sin dejar la empresa. Si hay atracción mutua y nadie tiene pareja, puede declararse.

### D-187. Orientación visible
Pedido por el usuario. Sale junto a la personalidad desde los 13 años. De quien no te lo ha contado no se delata nada: «No habla de quién le gusta», que también pone alguna gente heterosexual, para que no sirva de pista.

### D-188. Que te lo cuenten
Pedido por el usuario. Hijos, hermanos, amigos y padres, con respuestas distintas según quién sea, su edad, dónde viva y el país. Rechazar nunca cambia a nadie: solo hace daño. Quien lo hizo mal puede arreglarlo más adelante, con tres intentos como mucho. Una conversación así al año como máximo. Sin nada sexual.

### D-189. La universidad de los hijos
Pedido por el usuario. Al terminar el instituto, y otra vez antes de un máster, el hijo dice qué quiere estudiar. Se puede pagar entera, la mitad, una privada, dejar que se la pague, proponer otra carrera o negarse. Si es gratis o tiene beca, cambian las opciones. Se paga cada año y sale en la previsión de gastos.

### D-190. Sin romance con quien fue pareja de tus padres
Fallo corregido. Quien es o fue pareja de tu padre o tu madre no puede ser tu pareja, ni al revés. También se corrige que una pareja empezara a convivir viviendo en dos ciudades.

### D-191. Lío de una noche
Pedido por el usuario. Va dentro de las tentaciones de fiesta, con alguien adulto, libre y que se atrae contigo. A la mañana siguiente se decide si sigue, si queda ahí o si se cuenta. Con pareja es una infidelidad: puede descubrirse durante cinco años o confesarse. Se cuenta en una frase, sin detalles.

### D-192. Proponer un trío
Pedido por el usuario. Solo entre adultos. Si tu pareja acepta, puede uniros, quedar en anécdota o traer algo en los años siguientes: celos, mensajes, sentimientos, repetir o que se sepa. Si lo rechaza, baja la relación, hay discusión y podéis dejarlo. Se puede proponer cada dos años. La tercera persona también puede negarse.

### D-193. Relación abierta
Pedido por el usuario. Funciona igual que el trío, y tu pareja también puede proponerla, pocas veces. Se elige una regla: contarlo todo, no preguntar o con nadie conocido. Saltársela cuenta como infidelidad. Se puede cerrar cuando quieras.

### D-194. Celos por una amistad
Pedido por el usuario, «pero que no ocurra siempre». Hace falta una amistad muy cercana que pudiera gustarte. La probabilidad anual ronda el 5 %, sube si tu pareja es desconfiada y baja si es tranquila. Después descansa seis años.

### D-195. Dinero prestado que no vuelve
Pedido por el usuario. Al vencer un préstamo sin pagar se decide: pedírselo, darle más tiempo una sola vez, perdonarlo, contarlo delante de todos o dejar de hablarle.

### D-196. Bailarín o bailarina exótica
Pedido por el usuario. Desde los 18 años para cualquiera, y no existe donde las normas prohíben la música, el alcohol o los partidos. Sale en las ofertas o con una prueba. Tiene nombre artístico, público, números de cuatro estilos, noches grandes, despedidas, clientes, compañeros, normas propias y contarlo en casa. Nunca se describe lo que pasa en escena.

### D-197. Sin noches con quien fue pareja de tus padres
Fallo corregido. Quedaba un hueco de D-190.

### D-198. Dejar de ser amigos y romper
Pedido por el usuario. Los dos botones están siempre a la vista en la ficha, fuera de «Ver todas», y se pueden usar aunque ya no quepan más planes ese año. Quien deja de ser tu amigo puede entenderlo, dolerse o enfadarse. Con alguien de clase o del trabajo seguís coincidiendo. Romper ya existía, pero estaba escondido.

### D-199. Barras de colores
Pedido por el usuario. Todas las barras de nivel usan verde (75 o más), amarillo (50), naranja (25) y rojo. En las que lo malo es que estén altas, como el estrés, va al revés. Tus casas tienen ahora barra de estado.

### D-200. Afinidad en familia y hasta 100
Pedido por el usuario. Un día con toda la familia, o con todos los amigos, sube la afinidad con cada uno, salvo con quien siga muy enfadado, y el cuadro lo enseña. Un buen rato suma como poco 2,5 puntos, también por encima de 90.

### D-201. Insultar y pegarse
Pedido por el usuario. Se puede insultar a cualquiera, también a tu personal, y siempre baja la relación. Pegarse solo se puede con hermanos y con gente de tu clase, desde los 4 años, y nunca un adulto con un menor (en un mismo curso se admite un año de diferencia). Después se decide qué hacer. En el colegio cuenta como falta y puede acabar en expulsión; en la universidad, en expediente. Se cuenta en una frase, sin detalles.

### D-202. Peleas que surgen en clase
Pedido por el usuario. Alguien de clase puede buscarte: un 9 % de probabilidad al año en el colegio y el instituto, y un 2,5 % en estudios superiores. Se puede ir uno, hablarlo, avisar o pegarse. Si se pega, se elige con qué (puñetazo, patada, rodillazo, codazo, bofetada o empujón) y dónde, y hasta el último momento se puede parar. Vale también para las peleas que empieza el jugador, con hermanos o con gente de clase. Los menores de 10 años no tienen codazo ni rodillazo. Cada opción lleva su dibujo. Un golpe en la cara trae más castigo. Todo se cuenta en una frase, sin heridas a la vista.

### D-203. Con quién se hacen los planes
Pedido por el usuario. En Planes, la compañía solo ofrece familia, pareja, amigos y conocidos. La gente de clase y del trabajo no sale, ni suelta ni en «Con todo el mundo», salvo que ya sea amiga.

### D-204. Tus padres os llevan de viaje
Pedido por el usuario, sin que sea frecuente. Entre los 4 y los 17 años, solo si en casa se vive con holgura: un 5,5 % cada año y al menos cuatro años entre viaje y viaje. Se elige entre dos destinos o el propio país; desde los 12 se puede no ir. Lo pagan ellos. Van los padres (o uno, si no siguen juntos) y los hermanos menores, y al volver sale un cuadro.

### D-205. Comprar o adoptar una mascota
Pedido por el usuario. Son dos partes separadas. Al comprarla, o al pedirla en casa de pequeño, se eligen el animal, la raza y el nombre. Al adoptar se ven animales concretos de la protectora: especie, sexo, edad en meses o años, carácter, salud y si es de raza, mezcla o sin raza. La lista dura un año, sale de la semilla y no se guarda; solo se apunta a quién te has llevado. En casa pueden decir que no a ese animal (y se puede pedir otro ese año) o que no quieren ninguno; cuanto más se insiste, antes se cierra el tema.

### D-206. Mejores amigos
Pedido por el usuario. Con 75 o más de afinidad se puede pedir a un amigo que seáis mejores amigos, o te lo puede pedir él (un 10 % al año si hay alguien así). Si se acepta, sube la relación; si se rechaza, baja. Máximo dos. Se deja de serlo si la afinidad cae de 60 o se acaba la amistad. Antes la etiqueta salía sola con 80: ahora ahí pone «gran amigo».

### D-207. El diario se queda como lo dejes
Pedido por el usuario. En Tú, si se pliega el diario, sigue plegado al volver. Se recuerda en el navegador, no en la partida.

### D-208. Qué pesa en las notas
Elegido por el usuario. La inteligencia pesa poco en primaria, más en el instituto y, en la universidad, según lo difícil que sea la carrera. Esforzarse lleva al notable; por encima del 8 cada décima cuesta más, salvo con mucha inteligencia o con talento para el estudio y disciplina, que llevan al 9 sin problema.

### D-209. Seguidores comprados
Pedido por el usuario. Cinco cantidades, de 1.000 a 1.000.000, por entre 15 y 4.500 € a precios de España, hasta tres veces al año por red. Suben al momento, no ven lo que publicas y no cuentan como público de verdad ni para las marcas. Al acabar el año no pasa nada o la red cierra la cuenta: el riesgo crece con lo comprado y baja con los seguidores reales. Con la cuenta cerrada se empieza de cero al año siguiente.

### D-210. Cambiar de cantera
Pedido por el usuario. Desde una cantera se puede hacer la prueba con otros clubes, con la misma dificultad que para entrar. Si dicen que no, sigues en la tuya. El año en que entras en una no se puede cambiar.

### D-211. Las mascotas, en Familia
Pedido por el usuario. Las tuyas se ven y se cuidan en Gente, en Familia. En Actividades queda comprar, pedir y adoptar.

### D-212. Cuadro de acontecimiento en la competición académica
Pedido por el usuario, que llama así a los cuadros de los momentos importantes. Al participar sale un cuadro con la competición y hasta dónde llegas: primer, segundo o tercer puesto, semifinales, segunda o primera ronda. Las opciones de ganar son las de antes.

### D-213. Mudarse sin trabajo y sin idioma
Pedido por el usuario. No tener trabajo o no hablar el idioma ya no impide irse a ningún país, ni buscar trabajo allí desde aquí. Quien se va por su cuenta busca al llegar y, mientras, gasta lo que tenga. Quedarse sin trabajo tampoco obliga a volver. Siguen contando: tener 18 años, el dinero de la mudanza, una al año, salud, antecedentes graves (salvo con pareja de allí o libre circulación) y los países de los que no dejan salir. No hablar el idioma hace más difícil encontrar trabajo, y los puestos con título piden hablarlo bien.

### D-214. Mudarse no gasta energía
Pedido por el usuario. Ni la pide ni la gasta. Buscar trabajo fuera antes de irse sí la sigue gastando.

### D-215. Apartado de idiomas
Pedido por el usuario. En Actividades hay un edificio de Idiomas donde se estudia cualquiera de los que se hablan en el juego: por tu cuenta, gratis y más despacio, o con un curso de pago, dos veces al año. Sustituye a los cursos de idiomas de «Cursos sueltos», a la afición de idiomas y al selector de Lugar.

### D-216. El idioma cuenta según el trabajo
Pedido por el usuario. Cada trabajo mira lo mejor de tres cosas: el idioma del país, el inglés en la medida en que sirve en ese sector y si apenas hace falta hablar. En informática y ciencia basta el inglés; en derecho o la atención al público pesa el idioma del país; en el campo, la obra, las fábricas o la limpieza se puede empezar sin él. El inglés sirve más donde es oficial o se usa en las empresas (Pakistán, India, Filipinas) y donde casi todos lo hablan (Países Bajos, los nórdicos). Los valores están en `src/datos/idiomas.ts`.

### D-217. Cómo es cada persona, con números
Pedido por el usuario. La ficha de cualquier persona enseña de 0 a 100 su apariencia, inteligencia, sentido del humor, carisma, disciplina y forma física. La apariencia se ve siempre; lo demás, desde 25 de cercanía o si es de tu familia, igual que su carácter. El sentido del humor no se guarda: sale del carácter, los rasgos y un toque propio de cada persona.

### D-218. La energía depende de la edad y de la salud
Pedido por el usuario; sustituye a P-11. Sano, se empieza el año con 100 hasta los 30, 92 a los 40, 85 a los 50, 78 a los 60, 70 a los 70 y 65 desde los 80. Estudiar, trabajar, tener hijos o un embarazo no restan nada a quien es joven y está sano; desde los 30 empiezan a notarse y restan 10 como mucho entre todo. Enfermedad, lesión, adicción, dormir poco, estrés y acabar el año agotado restan a cualquier edad. Sin enfermedad grave nunca se empieza por debajo de 60; con ella, nunca por debajo de 35. Descansando se llega a 100 a cualquier edad. Efecto medido: con más energía se hace más por el trabajo, y una vida corriente en España llega a los 65 con unos 414.000 € en vez de unos 306.000 € (39 y 47 vidas).

### D-219. Las mascotas no gastan energía
Pedido por el usuario. Jugar, pasear, asear, alimentar y llevar al veterinario no gastan; siguen siendo una vez al año por mascota.

### D-220. Cuánto tiempo lleváis
Pedido por el usuario. La ficha dice desde qué año sois amigos, o desde cuándo estáis juntos si es tu pareja, y cuántos años hace. Si una amistad se rompe y se retoma, cuenta desde que se retoma. En las partidas antiguas la fecha sale del diario y, si no está, del año en que os conocisteis.

### D-221. Las redes sociales no gastan energía
Pedido por el usuario. Publicar en cualquier red, colaborar con otro creador y grabar el pódcast no gastan. Siguen teniendo su límite de veces al año.

### D-222. Los seguidores suben o bajan al pasar el año
Pedido por el usuario. Cada cuenta cambia en proporción a la gente que tiene, entre un 25 % menos y un 35 % más, según lo a menudo que publicas, lo que gusta, si venía creciendo, su tamaño y sus años. Una cuenta pequeña y no abandonada siempre gana entre un 15 % y un 35 %. La que se descuida pierde cada año más. Los seguidores falsos no cuentan y se van borrando.

### D-223. Ir al médico no gasta energía
Pedido por el usuario: si surge una operación y no te queda energía, tienes que poder hacerla. Consultas, pruebas, seguimientos, operaciones y rehabilitación no gastan. Siguen costando dinero y con su límite al año. La terapia y la cirugía estética, que no son urgentes, sí gastan.

### D-224. Gastos reales, sin nivel de vida
Pedido por el usuario: se quita «Cómo vives» y el gasto «Nivel de vida», que se llevaba hasta el 60 % del sueldo. Ahora se paga lo que haces y lo que tienes: alquiler, casa, hijos, mascotas, coche, deudas. El gasto de la casa se estima por personas (1.800 € de casa y 6.000 € por persona adulta al año, según el país; con pareja se reparte): lo que se gasta de media en España sin vivienda, vehículos, ropa, viajes ni ocio, que se pagan al hacerlos. No cambia por cobrar más; con muy poco dinero se vive con menos. Quien no gasta en nada más acumula bastante: en vidas corrientes que no gastan en ocio, la mediana a los 65 pasa de 414.000 a 1.130.000 €. Con los padres solo se ayuda en casa: desde los 18, si se cobra, y como mucho el 12 %.

### D-225. Más cuadros: lotería y fin de temporada
Ganar la lotería (200 € o más, o los premios de los acontecimientos) y acabar una temporada salen en su cuadro. El de la temporada enseña el puesto y lo que has hecho; si hay título, sale el del título. Vale para profesionales, aficionados y equipos del centro.

### D-226. Un solo nivel por deporte
Si has empezado un deporte, la afición enseña ese mismo nivel. Jugar por gusto lo sube despacio y solo hasta 40; entrenar y tener equipo, más deprisa y hasta tu límite. Quien solo lo tenía como afición empieza el deporte con lo que ya sabía.

### D-227. Equipos de hombres o de mujeres
En los deportes de equipo tus compañeros son de tu sexo; quien entrena puede ser cualquiera. En los individuales, quien trabaja contigo también. En una partida empezada se corrige al pasar el año.

### D-228. Profesional desde los 16
Con nivel de profesional se puede firmar con 16 o 17 años si la ley del país deja trabajar. En combate, motor y ciclismo, a los 18. Los menores solo fichan en su país y siguen viviendo en casa: a los 18 se van a la ciudad de su club.

### D-229. Opciones de deportista
En «Trabajo», un profesional del deporte ve las de su equipo (minutos, consejo, cena, representante, patrocinio) y las vacaciones. No hay horario, propuestas, ascensos ni proyectos, ni acontecimientos de oficina.

### D-230. De dónde sale la fama
La fama de un deportista profesional depende de cuánto se sigue su deporte, de la liga y el club (o el ranking) y de su nivel. La de los demás sale de su oficio público, de sus obras o de sus seguidores. Sin nada de eso se puede ser popular entre los tuyos, pero no pasar de 34: nunca se llega a famoso.

### D-231. La barra de fama
Es dorada, con una ⭐ pedida por el usuario, y solo sale desde 40 de fama, debajo de las demás barras. También en la ficha de los demás. La primera vez que te reconocen y la primera vez que eres famoso sale un cuadro.

### D-232. Citas con gente famosa
Se abren con 40 de fama. Son personajes inventados con oficios públicos. A alguien mucho más famoso que tú le gustas menos.

### D-233. Citas con su propio aspecto
Es la única sección con colores y letra propios, iguales en claro y en oscuro. El perfil enseña apariencia, humor, forma de ser, gustos y si encajáis, antes de decidir.

### D-234. Trabajo y deporte juntos
Quien vive del deporte lo tiene todo en «Trabajo»: contrato, sueldo, nivel y liga arriba, y plegados el entrenamiento, el vestuario, la selección, las competiciones y lo demás. «Deporte», en Actividades, queda para quien aún no es profesional.

### D-235. Redes y pódcast
Por petición del usuario, las redes se abren desde su edificio en la ciudad de Actividades. La pestaña «Redes sociales» que había arriba se quitó, también por petición suya. El pódcast es una plataforma más, junto a las redes, con un logotipo dibujado para el juego.

### D-236. Quien no puede pagarlo
Por petición del usuario. En los planes de 90 € o más por persona (precio de España) y en todos los viajes, cada acompañante mira lo que gana y lo que tiene ahorrado; si no le llega, no va y sale una decisión: pagar su parte, invitar a todo el mundo, ir sin esa persona o dejarlo. A quien depende de su casa se lo pagan en casa. Si marcas «Invito yo», no se pregunta. Los viajes admiten «toda tu familia» (padres, hermanos y demás), no solo pareja e hijos.

### D-237. Cruceros
Por petición del usuario. En Viajes se elige entre ir a un país o ir de crucero: diez rutas y cinco camarotes, del interior a la suite de lujo. El precio incluye traslado, camarote y comidas. Es un viaje más: cuenta para los países visitados, tiene sus propios imprevistos y sirve lo de invitar a quien no puede pagarlo (D-236).

### D-238. El año, a la vista
Por petición del usuario, el título de la pantalla principal dice «Este año, 2060». El menú dice solo «Este año», también por petición suya.

### D-239. Idiomas según su dificultad
Por petición del usuario, los idiomas se aprenden más despacio y cada uno a su ritmo: fácil, de dificultad media, difícil o muy difícil (chino, japonés, coreano y árabe). Depende también de los que ya hablas: uno parecido cuesta menos, y uno europeo cuesta algo más a quien no habla ninguno. Viviendo en el país la dificultad pesa la mitad, y antes de los 12 años, nada. La pantalla dice cómo de difícil es para ti.

### D-240. El estado, con una barra
Por petición del usuario, el estado de casas y vehículos se ve con la misma barra que la salud, también en los anuncios y al comprar. Sube con revisiones, cuidados y reformas, como antes.

### D-241. Barra de dinero
Por petición del usuario, tu personaje y cada persona tienen una barra «Dinero» junto a la salud o la afinidad. Es el dinero a mano, sin casas ni coches, comparado con lo que valen las cosas donde vive. De los demás solo se ve la barra y su color, porque saber la cantidad no sería realista. La excepción es tu cónyuge si os casasteis con el dinero compartido. La tuya ya está junto a tu nombre.

### D-242. A prisión, solo por algo que decides
Por petición del usuario: responder mal a un acontecimiento puede acabar en prisión; un viaje o algo que el personaje hace sin preguntar, no. Llevar la bolsa de un desconocido solo tiene consecuencias en el momento, nunca años después. La detención dice de qué acontecimiento viene. A quien no lo hizo casi siempre le absuelven, con cualquier abogado. Quien estuviera en prisión por aquella bolsa sale al año siguiente, sin antecedentes.

### D-243. La fama trae seguidores
Por petición del usuario: con cualquier fama (obras, deporte, trabajo), cada cuenta abierta se acerca cada año a los seguidores que le tocan por lo famoso que eres, aunque no publiques. Mientras la fama aguante, no pierde gente.

### D-244. Cada red paga a su manera
YouTube paga por anuncios; Twitch, sobre todo por suscripciones; Facebook, poco; X, casi nada y con muchos requisitos. TikTok e Instagram no pagan por publicar. En todas hay promociones de marcas inventadas desde 2.000 seguidores de verdad; las que no pegan contigo o se repiten hacen perder seguidores. El usuario pidió que TikTok no pague nada. Las cifras son aproximadas.

### D-247. Cada publicación, su cuadro
Por petición del usuario: todo lo que se publica en redes, también promociones, colaboraciones y episodios de pódcast, sale en un cuadro de acontecimiento con sus cifras.

### D-245. Lo que se lleva no se dice
Ya no se enseña qué tema está de moda. Sigue ayudando, pero menos que antes.

### D-246. Los seguidores dependen de tu forma de ser
Cuentan los rasgos, el carisma y el trato con la gente, y cada red encaja mejor con unos rasgos. En las estadísticas se dice si encajas o no.

### D-248. Trabajo y estudios chocan
Con clases presenciales solo se puede trabajar a media jornada o en verano. Si coinciden las dos cosas, el juego obliga a elegir; seguir con ambas es posible, con mucho más estrés y peores notas. No se añade estudiar a distancia ni de noche (lo descartó el usuario).

### D-249. Ofertas de trabajo ordenadas por lo que te falta
Primero las que encajan y después las demás, diciendo qué falta. Se puede buscar un trabajo concreto y dejar el currículum. La entrevista va directa a las preguntas.

### D-250. El ayuntamiento y el hospital
El ayuntamiento reúne nacionalidad, carnets, nombre, boda, divorcio y testamento. La boda y el divorcio siguen también en Gente, por petición del usuario. La salud pasa de «Tú» al hospital. Las redes vuelven a su pestaña y dejan de tener edificio.

### D-251. Nacionalidad por vías
Años de residencia, matrimonio, padres o abuelos, o inversión donde el país lo permite. Se enseña lo que falta en cada país. El examen es corto.

### D-252. Un coche sin carnet
Se puede comprar, pero no usar. Tampoco lo conduce la pareja.

### D-253. Regalos
Desaparece el regalo genérico: se da algo tuyo o se compra en el momento, y cuentan los gustos de quien lo recibe.

### D-254. Redes: público que te sigue, monetización e insignia
Quien ya tiene público en una red empieza la siguiente con parte de él. Cada tema pide unas cualidades y se dicen. La monetización se solicita y se puede rechazar, con los requisitos a la vista. En la verificación no se dice qué falta. Las cuentas que ya cobraban siguen cobrando.

### D-255. Aficiones con recompensa y sin tope a la vista
No se enseña hasta dónde se puede llegar; solo si se te da bien y si llevas tiempo sin mejorar. Cada afición abre cosas que hacer según el nivel (`src/datos/frutos.ts`), una vez al año cada una.

### D-256. El precio del alquiler lo pones tú
Entre un mínimo y un máximo que salen de la casa, la ciudad y el mercado. Pedir mucho da más dinero algún año y muchos meses vacía. Una ley de alquileres baja el máximo. El precio se cambia una vez al año. Los inquilinos siguen sin nombre (P-10).

### D-257. Dibujos con volumen, uno por cosa
Animales, vehículos, joyas, instrumentos, regalos, casas y estampas se dibujan de nuevo en `src/dibujos`, con luz y sombra. Los animales van de perfil y de cuerpo entero (los gatos, sentados). Las caras de los personajes y los iconos de los botones no cambian. Los diseños aprobados quedan en `docs/disenos-aprobados`.

### D-258. Cada cosa que haces sale en su cuadro
Toda decisión, acción o interacción enseña un cuadro con su sitio, su objeto y lo que cambia. Si hay un objeto importante, el objeto es el protagonista. Varias cosas de una misma acción van en un cuadro. Los ajustes pequeños no lo sacan.

### D-259. Mejoras en tus casas
Cada mejora se hace una vez, cuesta dinero y sube el valor. Las de fuera (piscina, jardín, garaje, porche, placas) se ven en el dibujo.

### D-260. Tu casa por dentro
Las habitaciones salen de los metros y de quién vive contigo. Comodidad, decoración y espacio influyen poco a poco en la felicidad y el estrés. Lo que haces con los tuyos no gasta energía; entrenar sí. De alquiler, el dueño puede negarse a las obras; con tus padres solo decides en tu cuarto. Las fiestas se preparan desde el salón y ya no están en Planes.

### D-261. Cada destino, su paisaje
Las ciudades más conocidas tienen su propia vista; las demás, un paisaje según el país, el terreno y la época. El mismo viaje da siempre la misma imagen.

### D-262. La fertilidad de cada uno
Cada persona nace con la suya, que sale de su identificador y no cambia; luego cuentan la edad, la salud y las adicciones. Para tener un hijo se multiplican las dos, también entre los demás. No se enseña hasta hacerse la prueba, que es voluntaria. La probabilidad de un año se reparte en tres intentos: hacer los tres da lo mismo que daba antes uno.

### D-263. Hijos con donante
`donante` guarda de quién es la sangre: solo se hereda de esa persona, pero los dos son sus padres. No cuenta como adopción.

### D-264. El nombre del bebé
Nace ya con un nombre y unos apellidos, y si no eliges otros se queda con esos: así nunca hay nadie sin nombre. Los apellidos posibles son el tuyo, el de la otra persona o los dos; lo habitual sale de la cultura de la familia. Los hermanos llevan los mismos salvo que se cambien.

### D-265. Apellidos al casarse
La opinión de la pareja se ve antes de decidir y no cambia al volver a mirar. Si no quiere cambiarse el suyo, no se lo cambia. Tras un divorcio decides si recuperas el tuyo; la otra persona casi siempre lo recupera.

### D-266. Los partidos se juegan eligiendo
Cuatro o cinco jugadas por partido, sin prisas ni reflejos. Cada opción dice qué habilidad cuenta y lo fácil que es. La dificultad compara esa habilidad con el nivel del rival, así que contra gente de tu altura nada es seguro. Repetir lo mismo se paga. «Que se juegue solo» elige siempre lo más seguro.

### D-267. Vivir del deporte en cuatro partes
Tu temporada, Entrenar, Tu club (o Tu equipo) y El mundo. Otros trabajos, donde has trabajado y retirarse quedan abajo.

### D-268. Pedir el traspaso
Se pide desde la ficha del otro equipo. Cuentan tu nivel, el suyo y quién juega en tu puesto; con contrato, tu club también tiene que aceptar. Dos veces al año.

### D-269. Escudos, camisetas y copas propios
Con relieve y pliegues, inventados. El estadio de cada equipo también tiene nombre inventado.

### D-270. Cinco finales de temporada
Campeón, segundo, ascenso, descenso y fin de temporada, cada uno con su cuadro.

### D-271. Acontecimientos propios de cada deporte
Al menos 25 posibles por deporte. Los propios no se repiten hasta pasados 11 años y salen con su cancha de fondo (`src/datos/sucesos/canchas.ts`). Quien juega sale dibujado delante (D-279).

### D-272. Los concursos por dentro
«La última respuesta» tiene diez preguntas, más de 300 en el banco (con tema) y tres ayudas, una de ellas llamar a alguien de tu vida, que acierta según su inteligencia y te dice lo segura que está. Lo que das por última respuesta queda guardado en la partida (`dicha`): no se puede cambiar saliendo de la pantalla. Los castings se pagan aunque no te cojan. En los otros dos programas salen cuatro pruebas al azar de veinte y la final, contra seis rivales con cara; a quien va en cabeza no se le echa.

### D-273. Empresas: tamaño, precios, calidad, anuncios y competencia con nombre

Todo son campos opcionales de la empresa: una partida anterior funciona igual que antes. Cada artículo aguanta una subida de precio distinta, que no se dice y se descubre con las ventas. La previsión es un margen, más estrecho cuanto más se sabe de negocios. Al cerrar el año se compara cada cosa con lo corriente y se cuentan las que más han pesado. Los competidores salen de una semilla propia hasta que cambian. No hay franquicias ni bolsa.

### D-274. Política por etapas

Partido (el tuyo o uno que ya existe), candidatura con primarias, campaña de cinco semanas, noche electoral y gobernar. Prometer da votos y al acabar el mandato se repasa lo cumplido. Sin mayoría hay que pactar. Las leyes salen o no según la mayoría y las ideas de cada uno. Todos los partidos son inventados.

### D-275. El ejército y la guerra

Cada especialidad tiene sus tareas; hay veinte misiones y en cada una se decide algo. Con rango mandas a cinco personas con nombre y cara. Solo se va a la guerra si tu país participa en un conflicto inventado, y te llaman más o menos según tu especialidad y tu rango. El tablero siempre tiene un camino seguro (se comprueba al crearlo). Al tercer aviso te sacan de allí con una secuela o no vuelves. Si dejas pasar el año sin jugarlo se resuelve solo y ahí nunca se muere: morir solo pasa por algo que haces tú. Negarse quita rango o cuesta el puesto. No se describe ningún combate.

### D-276. Astronauta e inteligencia

Doce misiones de cada uno; tres forman una historia y van por orden («Camino de Marte» y «Golondrina»). Para entrar hay tres pruebas. Quien va al espacio entrena cuatro cosas y se lleva mejor o peor con su tripulación. Quien trabaja en inteligencia elige nombre y oficio falsos, cuida contactos y tiene una barra de sospechas: si sube mucho, preguntan por él. Todo lo que ayuda o falta se dice al lado de cada misión.

### D-277. La familia real es tu puesto principal

Si eres de la familia real, tu vida en palacio está dentro de «Trabajo», arriba del todo, con cuatro apartados: agenda, reinar, la Casa y tu familia. Si además tienes un empleo, sale debajo. La pestaña aparte solo queda para quien conoce a la familia sin ser de ella. Cada año llegan seis propuestas y hay sitio para tres; dos más las puede hacer alguien de la familia, a cambio de la mitad del cariño. Lo que se gasta en la Casa no sale de tu dinero, salvo arreglar el palacio: se paga en cariño.

### D-278. La gala se juega por momentos

La gala benéfica ya no es un botón con resultado: son tres momentos con opciones que dicen qué cuenta, y puedes irte a casa en cualquiera. La persona que conoces existe desde el principio, pero solo se queda en tu vida si acabáis bien; si no, se borra. Que sea de la familia real no se dice hasta el final. Quien ya es de la familia organiza la suya.

### D-279. Tu personaje, de cuerpo entero en cada deporte

El usuario eligió el estilo 4 (28-12-2026): la cara y el pelo del personaje de siempre sobre un cuerpo plano, sin volumen, con el escudo del club grande. Hay uno de hombre y otro de mujer en los catorce deportes; el motociclismo se queda con sus motos. En los deportes de equipo se lleva la camiseta del club, o la de la selección si se juega con ella; en los individuales, los colores del país; el coche y la bici, los de un equipo inventado. No se copia ninguna equipación ni marca de verdad.

### D-280. Delitos sin tope al año
Se pueden cometer los que se quiera mientras quede energía. Que te pillen depende de la gravedad, de cuántos llevas, de tu maña y de una suerte propia de cada partida: a unos los pillan a la primera y a otros nunca.

### D-281. Un talento como mucho, y capacidades que se aprenden
Una de cada diez personas nace con un talento; una de cada cuatro si lo tiene su padre o su madre. Hay ocho. Las capacidades empiezan en cero y son solo lo aprendido. «Habilidades sociales» desaparece, porque lo recoge el carisma, y entra «Humor». La inteligencia puede subir hasta 15 puntos sobre la de nacimiento.

### D-282. La fama tiene su edificio
La barra sale cuando ya eres famoso y mide de 0 a 100. El edificio Fama abre entonces: campañas, televisión, revistas, libro, documental, producto propio, autógrafos, alfombra roja, acto solidario, representante y rumores. Lo que sale mal la baja.

### D-283. Edificio Imagen, regalar casas y guardado a elegir
Peluquería, ropa, tatuajes y cirugía están en Actividades; «Tú» ya no los repite. Una casa que no sea la tuya y sin hipoteca se puede regalar. El guardado puede ser automático (cada año y al salir) o manual, con un punto rojo si hay algo sin guardar.

### D-284. Un solo nivel en Aficiones y en Trabajo
La lista enseña dibujo, barra y flecha; al entrar sale tu personaje con su fondo y las cuatro maneras de practicar. Hay veinte instrumentos, cada uno con su barra, y estilos en siete aficiones. Lo que se practica cuenta en Trabajo, pero nada se vuelve trabajo sin decidirlo: al llegar a un nivel se pregunta una vez.

### D-285. Artes marciales por cinturones
Cada arte tiene su orden de colores y su ritmo (`src/datos/variantes.ts`). La barra lleva el color del cinturón; llena, permite el examen, y suspender obliga a esperar un año. Tras el negro vienen los danes. En muay thai son brazaletes; boxeo y lucha siguen con la barra normal. Se pide el azul para competir y el negro para dar clases.

### D-286. Artista por escalones
Aficionado, emergente, reconocido y consagrado. «Tu nombre en el arte» sustituye a los años: sube al vender, exponer, gustar a la crítica o ganar premios y baja si no sacas nada. Los cuadros son piezas que se venden o se guardan, y las guardadas valen más si tu nombre crece. El gran museo invita, no se pide.

### D-287. Música: banda o solista
Las bandas buscan un puesto concreto y se entra según el nivel con ese instrumento. Sin talento el público tiene un techo de salas pequeñas, salvo con muchísimos años de práctica. Discográficas, bandas y listas son inventadas. Las canciones y los discos siguen siendo obras del sistema de siempre.

### D-288. Moda desde los 18
Se empieza por una agencia, que pide apariencia y forma física. Hay catálogos, pasarela, portadas, campañas y desfiles fuera. Desde los 40 llaman menos, salvo para campañas de esa edad. Todas las marcas son inventadas.

### D-289. Ligas de Arabia Saudí, Argentina y Brasil, y sueldos según la liga
Pedido por el usuario (28-12-2026). Equipos reales de 2026 (18, 30 y 20) con escudo propio, segunda división, copa y descensos (3, 2 y 4). Existen vivas donde vivas, así que pueden ficharte desde fuera.
- **Sueldos:** cada liga real tiene su propia tabla (`SUELDOS_LIGA`), calculada con cifras publicadas y pasada a neto. La saudí paga muchísimo más; la argentina, poco. Francia, Argentina y la NBA son estimaciones.
- **Elegido al construirlo:** los cinco grandes saudíes van a por jugadores mejores que su equipo; en Argentina se juega una sola vuelta; no hay Libertadores ni Champions asiática.
- **Partidas empezadas:** quien jugaba en la liga inventada de uno de esos países sigue en su equipo, contra los de verdad, y los contratos por debajo de lo que paga la liga se ponen al día.

### D-290. Fuera «Tus capacidades»; los talentos se descubren practicando
Pedido por el usuario (29-12-2026). La ficha ya no enseña la lista de capacidades. En «Tu talento» salen siempre los ocho posibles, cada uno como «Sin probar» hasta que se practica; después dice cómo se te da y si aprendes rápido o despacio. Nunca se dice que has nacido sin ninguno. La probabilidad sigue como en D-281. Con esto, la P-12 deja de hacer falta.

### D-291. Permiso de los padres hasta los 18
Pedido por el usuario. Por tu cuenta se puede dibujar, leer, cantar, correr, jugar al fútbol o cocinar sin permiso. Para lo que hay que apuntarse y pagar, para las clases y para entrar en un deporte de competición, hay que pedirlo en casa.
- **Respuesta:** cuentan el dinero, cómo os lleváis, tus notas y el peligro. Puede ser sí, no o «si apruebas». Un no dura ese año. El permiso se conserva, pero se puede perder si suspendes o si falta dinero.
- **Elegido al construirlo:** pedir no gasta energía; no se quita el permiso del deporte en el que compites.

### D-292. Instrumentos y material de aficiones
Pedido por el usuario. Para tocar, montar en bici, mirar las estrellas o pinchar hay que tener lo necesario. Sin instrumento solo se puede en clases, con uno prestado y aprendiendo más despacio.
- Empiezan en 100 y se gastan con el uso y con el tiempo; los buenos aguantan más. Gastados enseñan menos y rotos no se pueden usar. Reparar cuesta más cuanto peor estén.
- De menor se piden en casa: al momento, para el cumpleaños o si apruebas. Desde los 14 también se compran. Hasta los 14 las reparaciones las paga la familia.
- Descartado por el usuario: prestarlos y comprarlos de segunda mano. La cámara y los videojuegos no hacen falta para practicar.
- **Partidas empezadas:** se conserva lo que ya se practicaba, con su permiso y con el modelo más sencillo de lo que hiciera falta.

### D-293. Aficiones sin clases y aficiones sin permiso
Pedido por el usuario (29-12-2026). Lectura, videojuegos, observar aves y vender cosas no tienen clases: se aprenden haciéndolas. Atletismo, yoga, senderismo y pesca no piden permiso por tu cuenta; sí para las clases y para competir. El béisbol lo pide siempre. Los permisos ya dados siguen valiendo.

### D-294. Perder a alguien
Pedido por el usuario (29-12-2026). La pena depende de quién era y de la afinidad. Con 90, 50 y 20 de afinidad quita 35, 15 y 3 si es un abuelo, tío, primo o amigo; 45, 20 y 5 si es madre, padre, hermano o mejor amigo; 60, 30 y 10 si es la pareja o un hijo. Sale en su cuadro con el motivo.
- Ese año no se recupera nada. Después hay duelo de uno a tres años, en los que la felicidad sube tres veces más despacio. Los buenos ratos con tu gente lo acortan (hasta medio año cada año) y la terapia también.
- En el entierro nada sube la felicidad. Hablar une más a la familia que queda. No ir, si estabais unidos, quita 5 más.
- Las mascotas siguen como estaban.

### D-295. La depresión según la felicidad
Cifras del usuario: por encima de 35 es imposible, entre 10 y 20 es 1 de cada 4 al año y por debajo de 10, 1 de cada 2. Entre 20 y 35 pidió que fuera poco probable: 1 de cada 10. Desde los 12 años, solo para el protagonista; la de los demás sigue por edad. Se sabe desde el primer momento y sale en su cuadro con la causa.

### D-296. Los murales no se pintan porque sí
El usuario vio que un mural para la ciudad daba demasiado dinero sin más. Ahora hace falta una pared: te la encargan (de 3 a 24 de cada 100 años, según el escalón) o la pides, una vez al año a cada uno. Aceptan más o menos 6 de cada 10 comercios, 4 de cada 10 colegios (desde emergente) y 2 de cada 10 ayuntamientos (desde reconocido), y ayudan el dibujo, la creatividad y el nombre. Para que se pueda vivir de pintar subiendo de nivel, los cuadros pasan de 4 a 6 al año; los murales siguen en 2. La paga se pacta antes y ya no depende de la fama. La pared dura hasta el final del año siguiente y se pierde si te mudas. El usuario descartó restar el material y que el ayuntamiento saque un concurso.

### D-297. En un mural se elige qué pintar
Pedido por el usuario. Ni pedir la pared ni pintarla gasta energía. Al aceptarte (o encargártelo) llegan tres ideas al azar, una sencilla, una normal y una grande, de doce por cliente, y cada una se paga a su precio. Cada escalón de más suma 17 puntos a la probabilidad: un artista reconocido lo tiene más fácil en un colegio que uno emergente. Las paredes de partidas anteriores, sin ideas, se siguen pintando por lo pactado.

### D-298. Lo que paga la fama es un intervalo
Marcas y apariciones enseñan entre qué cifras se cobra (de 0,7 a 1,35 veces lo normal) y lo exacto se sabe al hacerlo. El libro tiene el intervalo más ancho, porque depende de si se vende.

### D-299. Lugar de nacimiento en vez de origen
En las fichas ya no salen los antepasados: solo la ciudad y el país donde nació. Las raíces siguen existiendo por dentro para los rasgos de la cara.

### D-300. Recuerdos que no se venden
Pedido por el usuario. Algunos acontecimientos dejan un objeto que no está en ninguna tienda (grupo `Recuerdos` de `datos/objetos.ts`). Se cuidan, regalan y venden como los demás, y cualquier objeto se puede tirar. No se embargan.

### D-301. Años en familia
Todo lo que tienes enseña los años que lleva en la familia (`aniosEnFamilia`), y al heredarlo sigue la cuenta. Las casas enseñan además los años que llevan construidas, y los vehículos, los que tienen desde que se fabricaron.

### D-302. Rey o reina del baile
Tras el baile de fin de curso hay votación. Cuentan la apariencia, el carisma o el humor según lo que se elija, y el trato con la clase. Quien gana se lleva la corona. El baile no sale siempre: en cuatro de cada diez vidas que llegan al último curso (pedido por el usuario).

### D-303. Tener un rollo, solo entre mayores de 18
Con una amistad la opción se llama «Tener un rollo»; si te rechaza, baja la relación. El usuario pidió abrirlo desde los 15 y permitir hacer el amor entre menores: no se hace, ni con la misma edad. Tampoco hay acontecimientos nuevos de padres jóvenes, que descartó.

### D-304. Visitar a tu gente cuando viajas
Pedido por el usuario. Si viajas a un sitio donde viven familiares, tu pareja o amistades, se pregunta a quién vas a ver: a todos, a quienes marques o a nadie. Mejora la relación con cada persona visitada; no pasar a ver a quien te quiere mucho la baja un poco. Los conocidos no cuentan. Si te llevan tus padres, a la familia se la visita sin preguntar. Está en `sistemas/visitas.ts`. Una decisión con `varias` se contesta `ver:` y los elegidos.

### D-305. Verificar una cuenta sube la fama
Pedido por el usuario. La primera vez que verifican cada cuenta, la fama sube un poco en el momento, y cada cuenta verificada la sostiene los años siguientes, con un tope (`INSIGNIA` en `sistemas/redes.ts`).

### D-306. Las ideas de mural se eligen a ciegas
Pedido por el usuario. Las tres ideas salen en el cuadro del centro, revueltas y sin decir cuánto paga cada una, para que no se elija siempre la mejor pagada. Se cobra al pintarlo.

### D-307. En la aplicación de citas no siempre coincidís
Pedido por el usuario. Coincidir es menos probable (como mucho, seis de cada diez). Se puede borrar a alguien con quien has coincidido, y al darte de baja desaparece toda esa gente, menos quien ya sea amistad o algo más. Quien conociste en una cita a ciegas no depende de la aplicación y se queda.

### D-308. De fiesta, conocer a alguien es la excepción
Pedido por el usuario. Cada noche se decide antes si puede aparecer alguien nuevo (menos de la mitad de las veces) y nunca más de una persona. Su cuadro enseña su apariencia, su humor, su edad, si tiene pareja (o a qué se dedica, si es por negocios) y lo que le gusta. Cuando la decisión va de otra persona no se enseñan los atributos del protagonista.

### D-309. Al mudarte eliges la casa
Pedido por el usuario. Antes el juego elegía la vivienda y cobraba su entrada. Ahora se elige antes de irse: habitación, piso corriente, una casa anunciada de alquiler o comprada, una tuya o la de tus padres. El viaje y la casa se cobran por separado y solo se paga la elegida. La entrada cuesta lo mismo que al cambiar de piso en tu ciudad. Para la hipoteca cuenta el trabajo que tengas allí. Casados, la compra tiene que gustarle a tu pareja. Con un traslado de un club o de la empresa se elige al llegar, y la entrada del alquiler no la pagas tú.

### D-310. Sonidos de madera, y campanas en lo grande
Pedido por el usuario, que eligió entre tres estilos. Todo suena a madera, tranquilo, menos los momentos grandes, que llevan campanas. Sin música ni sonidos de fondo. Se crean en el momento, sin archivos, propios y sin internet. Se apagan, o se bajan con una barra de volumen, en «Guardar», junto a cómo se guarda, y el juego lo recuerda en el aparato.

### D-311. Bodas de hasta 500 invitados
Pedido por el usuario. Antes el máximo era 180. Se añaden 300 y 500. A partir de 180 cada invitado regala menos, para que llenar la boda no sea una forma de ganar dinero.

### D-312. Dar dinero varias veces al año a la misma persona
Pedido por el usuario. Antes era una vez al año por persona. Ahora no hay límite, salvo el dinero que tengas. La relación mejora según el total regalado en el año, así que repartirlo en muchas veces no da más que darlo de una. Prestar y pedir siguen igual.

### D-313. Los hijos de quien juntó los apellidos
Fallo encontrado por el usuario. Tras una boda en la que los dos pasan a llamarse «A B», al hijo se le proponía el primero de cada uno, es decir, «A A». Ahora, si los padres llevan los mismos apellidos, el hijo lleva esos mismos («A B»), y también puede llevarlos al revés o solo uno. Si uno tomó el del otro, el hijo lleva el de la familia. Donde cada persona tiene dos apellidos, coincidir solo en el primero sigue dando «García García», como en la realidad.

Lo que se marca como «lo habitual aquí» es la costumbre del país donde vives (uno en Inglaterra, dos en España), aunque vosotros llevéis otra cosa. Pedido por el usuario.

### D-314. Un rollo con una amistad y lo que viene después
Pedido por el usuario. Hay una sola opción, «Tener un rollo»; sustituye a «Tener una aventura». Sale aunque uno o los dos tengáis pareja, entre mayores de 18. Que acepte depende de la atracción, su carácter y cómo le va en casa. Después se decide: una noche, seguir viéndoos (una aventura), contárselo a tu pareja o, si estáis libres, algo más. Con quien vive en otra ciudad, solo el año en que has ido a verle; una aventura sigue a distancia, con una vez al año y menos riesgo de que se sepa. Su pareja también puede enterarse: le deja o le perdona, puede contárselo a la tuya, y si era amigo tuyo pasa a enemigo. Una aventura que dura puede acabarse, pedir que dejes a tu pareja o amenazar con contarlo. Los hijos de 12 o más se enfadan cuando se sabe. Un hijo sale a la luz casi siempre; si se ocupa ella y sigue con su pareja, puede quedar en secreto unos años. Está en `sistemas/aventuras.ts`.

### D-315. Apuestas más altas en el casino
Pedido por el usuario. A las fichas de siempre se suman 10.000, 50.000, 200.000 y 1.000.000, en blackjack, póker y ruleta y con el cambio de cada país. Las probabilidades y los premios no cambian.

### D-316. Sin padrinos ni madrinas
Pedido por el usuario: no aportaban nada y cansaban. La bienvenida del bebé ya no pregunta quién le apadrina, y en las fichas no aparece. Las partidas antiguas siguen funcionando.

### D-317. Las casas ganan valor con los años
Pedido por el usuario. Antes solo se movían con la economía y siempre volvían al mismo precio. Ahora cada casa sube un 2 % al año desde que se compra, hasta el triple; las crisis y el deterioro siguen restando. La subida se conserva al heredarla o regalarla. Las casas en venta no se encarecen con las décadas, porque los sueldos tampoco suben. En la ficha se ve lo que costó y cuánto ha cambiado.

### D-318. Personajes nuevos, con rasgos más reales
El usuario pide aplicar la tercera versión de P-06, y solo eso: el entrenador personal (P-08) y viajar sin gastar energía (P-13) siguen guardados. Ojos más pequeños, caras más llenas, labios y rubor suaves, piel con textura, pelo más fino y algo de volumen. El fondo sigue liso. Vale para toda la gente, también en las partidas antiguas: la ficha de rasgos es la misma y solo cambia el dibujo. Respecto a la muestra, los cristales de las gafas son más transparentes para que no tapen los ojos, los poros no se pintan en las fotos pequeñas y el desenfoque se hace con sombras, porque Safari no admite filtros en los lienzos.

### D-319. Volver al año anterior
Pedido por el usuario, que eligió un botón pequeño con un signo menos al lado de «Envejecer un año». Pregunta antes y devuelve la vida al momento justo antes de cumplir el último año; lo hecho durante ese año se queda. Se puede retroceder hasta cinco años seguidos. El azar cambia, así que al envejecer de nuevo puede pasar otra cosa. Con el guardado automático, también se guarda la vuelta. Los años anteriores solo se recuerdan mientras el juego está abierto: el botón aparece al cumplir un año y no sale al cargar una partida, al seguir con un hijo ni cuando el personaje ha muerto.

## Pendientes

### Lista de la versión de las caras nuevas
Preparado por el usuario para hacerlo junto cuando él avise. Los personajes nuevos (P-06) ya están (D-318). Sin aplicar, porque el usuario pidió solo las caras: entrenador personal (P-08) y viajar sin gastar energía (P-13).

### P-13. Viajar sin gastar energía
**Estado:** aceptado para la versión de las caras nuevas, sin aplicar. Los viajes y los cruceros dejan de gastar energía (hoy, unos 20 puntos cerca y 35 lejos). Siguen el precio, una vez al año por destino y no poder viajar con mala salud. Propuesto con ello: cada viaje del mismo año alegra menos que el anterior, sin el mínimo de ahora, y business y primera clase bajan un poco el estrés en vez de ahorrar energía.

### P-12. Nombres y explicación de las capacidades
**Estado:** cerrada, la lista ya no existe (D-290). Al usuario le parecen iguales «Intelecto» e «Ingenio». Pasarían a llamarse «Conocimientos» e «Inventiva», y cada capacidad diría debajo para qué sirve y cómo se sube. Solo cambian los textos.

### P-10. Secretos e inquilinos
**Estado:** los secretos, aplazados por el usuario a una versión más lejana. Los inquilinos, explicados y sin añadir. Secretos: guardar lo que ocultas, a quién se lo cuentas y quién lo descubre. Inquilinos: personas con nombre en las casas que alquilas; hoy ya se alquilan, pero sin nadie detrás.

### P-08. Entrenador personal
**Estado:** aplazado a una versión futura, junto con los personajes de P-06. Opcional y de pago. La altura y complexión, y pedir cambio de posición, no se han elegido.

### P-06. Personajes menos infantiles
**Estado:** aplicada en la 0.69.0 (D-318). El usuario eligió la tercera versión: rasgos más reales, sin dejar de ser un dibujo de juego, y con el fondo liso de siempre, sin luces ni sombras. La lámina es `docs/propuesta-personajes/version-3.png` y el código completo está en `docs/propuesta-personajes/version-3/`. La primera (`ejemplo.png`) y la segunda (`version-2.png`) quedan descartadas.

### P-04. Propuestas visuales
**Estado:** elegidas la 3, la 5 y la 8 (D-132 a D-134). Descartadas la 1, la 2, la 6, la 7 y la 9. La 10 no se ha comentado.
La 4, iconos en los botones, se queda (D-140). Los acontecimientos propuestos no se añaden todavía.

### P-03. Interfaz nueva
**Estado:** sustituida en parte por D-109, a la espera de lo que decida el usuario.
La propuesta está en `docs/propuesta-interfaz.png` y el código de la muestra en `docs/propuesta-interfaz/`: paisaje con árbol y persona, línea de vida, familia como árbol genealógico y menú de seis apartados (Hoy, Gente, Ocio, Trabajo, Dinero y Mundo).
