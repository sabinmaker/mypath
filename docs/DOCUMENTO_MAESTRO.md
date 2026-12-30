# Documento maestro

Requisitos y funcionalidades acordadas del simulador de vida. Si algo no aparece aquí, no está acordado.

Última actualización: 26 de diciembre de 2026.

## 1. Visión

Simulador de vida profundo y realista, con muchos sistemas conectados. Se inspira en parte en BitLife, pero busca una profundidad mucho mayor.

- Es para uso personal: no se publicará ni se comercializará.
- La prioridad es que sea profundo y funcional. Cada apartado que se implemente debe tener una función real; no se aceptan botones que no hagan nada.

## 2. Plataformas

- Se jugará en **PC con Windows** y en **iPhone**.
- Es el mismo juego en ambos, con la interfaz adaptada a cada pantalla.
- No hay sincronización entre dispositivos.

## 3. Principios obligatorios

- Funcionar sin conexión a Internet.
- Guardar las partidas en el propio dispositivo.
- No usar APIs de pago, servidores propios ni servicios con costes recurrentes.
- Usar tecnologías gratuitas siempre que sea posible.
- Mantener una arquitectura modular y ampliable.
- Evitar complejidad que no aporte valor jugable.
- No eliminar ni recortar funcionalidades por ser difíciles. Se propone una alternativa que conserve su finalidad y se consulta antes de reducir el alcance.

## 4. Inicio de la vida

Toda vida comienza en el nacimiento. Hay tres modos:

- Completamente aleatoria.
- Personalizada: aparece una persona completa y se puede cambiar todo.
- Parcialmente personalizada: se elige lo que se quiera y el resto queda al azar.

**La primera versión se centra solo en la época actual** (D-22).

Quedan reservadas para una ampliación futura otras dos épocas de nacimiento:

- Entre 1970 y 1990.
- Entre 1900 y 1930.

Trabajos, tecnologías, leyes, educación, actividades y acontecimientos deben ser coherentes con cada periodo.

## 5. Ritmo de juego

- Un botón hace avanzar un año.
- Cada año hay una energía limitada para realizar varias actividades. El trato con la gente no gasta. Se recupera según la edad, la salud, el descanso y las obligaciones, y durante el año con varias formas de descansar, cada una con menos efecto que la anterior.
- Pueden surgir acontecimientos al envejecer y mientras se hace algo. Los importantes piden una decisión, con consecuencias que pueden durar años.
- La suerte y la reputación influyen, sin decidir por sí solas.
- Al terminar el año se resume lo que ha cambiado.
- El mundo y los personajes secundarios evolucionan por su cuenta.

## 6. Guardado

- Tres ranuras independientes en PC y otras tres en iPhone.
- Un guardado manual por ranura.
- Confirmación antes de sobrescribir una partida.
- Eliminar partidas desde la pantalla inicial, con confirmación (D-120).
- Copia de la partida en un archivo, para llevarla a otro aparato o conservarla.

## 7. Sistemas del juego

- 199 países con ciudades reales y bandera, y ciudades escritas por el jugador.
- Personas con aspecto, altura y complexión coherentes con su país, su región y su familia, con minorías y mezclas.
- Mudanzas eligiendo casa, permisos de residencia, nacionalidad e idiomas.
- Situación económica de la familia en la que se nace.
- Economía adaptada a cada país y ciudad, sin cambio de divisas al mudarse (D-25).
- Educación propia de cada país, a cualquier edad: escuela, formación profesional, universidad, cursos, exámenes y becas.
- Sistemas laborales.
- Familia, amistades y relaciones, también entre los demás personajes: conversaciones, parejas, bodas, divorcios, infidelidades, líos de una noche, relación abierta, celos, insultos, peleas entre hermanos o en clase, fin de una amistad, exparejas, embarazos (y decidir si seguir adelante), adopción, hijos y custodia.
- Trabajo por cuenta ajena, por cuenta propia, en el ejército o en la política, siempre con partidos inventados y sin detalles de combate.
- Sitios habituales con dueño, trabajadores y clientes.
- Salud, herencia, enfermedades, sanidad de cada país, lesiones, envejecimiento y fallecimiento.
- Bienestar emocional y dependencias, tratados de forma narrativa y sin detalles prácticos. Prueba de la vista en pantalla, con gafas o lentillas.
- Salir de fiesta con decisiones encadenadas: compañía, sitio, entrada, bebida y vuelta a casa.
- Paso del instituto a la universidad con cuadros: rama, carrera, pública o privada y quién la paga.
- Funciones propias en cada trabajo.
- Cine, música, libros y demás artes, con audiciones, obras, críticas, giras y premios inventados.
- Identidad e imagen: orientación, cambio de nombre, tatuajes y cirugía estética.
- Empresas, inversiones y patrimonio. Cada pantalla está en un solo apartado (D-151).
- Propiedades, coches, motos, barcos, helicópteros y aviones (de marcas inventadas) y objetos. Todo se gasta con los años y se puede cuidar; las tiendas cambian cada año.
- Actividades, aficiones y viajes.
- Deportes y carreras profesionales.
- Redes sociales y creación de contenido, a los 14 años o desde los 12 con permiso de los padres.
- Política y carrera militar.
- Delincuencia y consecuencias judiciales, tratadas de forma narrativa.
- Noticias y acontecimientos ficticios de la época actual, locales, nacionales, internacionales y mundiales, con un mundo que cambia solo y consecuencias en la vida del personaje. Los históricos llegarán con las otras épocas.
- Normas reales de cada país que limitan estudios, trabajo, ocio, viajes o matrimonio, con formas de salir adelante y cambios con los años.

Los sistemas deben influirse entre sí. Por ejemplo, la educación afecta a las oportunidades laborales, el patrimonio al nivel de vida y las relaciones a las decisiones personales.

## 8. Personajes

- Tienen atributos, personalidad, talentos, habilidades y potencial.
- Los atributos crecen con lo que se hace. Nacer con poca inteligencia sigue pesando, aunque estudiar mucho la sube; la disciplina crece más y puede llegar a 100 con constancia.
- Atributos de 0 a 100: felicidad, salud, inteligencia, apariencia, carisma, disciplina, creatividad, condición física, estrés y habilidades sociales.
- La personalidad es independiente de los atributos, combina varios rasgos y cambia en parte con lo que se vive.
- Los talentos están ocultos hasta que se practica. Cada persona tiene un límite distinto en cada habilidad, y la práctica no elimina esas diferencias.
- El aspecto evoluciona con la edad y se puede cambiar: peinado, color de pelo, barba, gafas y ropa.
- El talento no garantiza el éxito. También cuentan preparación, disciplina, experiencia, oportunidades, circunstancias y suerte.
- Los personajes secundarios tienen vida, relaciones, trabajo, familia y evolución propios.
- Con cada persona hay una relación propia, que mejora o empeora por lo que se hace y por lo que se deja de hacer.
- Los hijos tienen voluntad propia, y su carácter depende en parte de cómo se les trate.
- Las personas conocidas no desaparecen: siguen su vida y pueden reaparecer años después.
- La ficha de cada persona dice de dónde es, de dónde vienen sus antepasados y qué ha estudiado.
- Al morir se ve pasar la vida y se recibe un título según cómo se ha vivido. Después se puede ver el resumen, seguir con un hijo o empezar otra vida.
- También se puede cambiar a la vida de un hijo sin morir; quien dejas sigue viviendo por su cuenta (D-128).
- Las personas y los acontecimientos relevantes se conservan aunque el jugador cambie de generación.

## 9. Deportes

- Algunos colegios, institutos y universidades tienen equipos de unos cuantos deportes, según el país y el tipo de centro.
- Competiciones simuladas, decisiones en determinados partidos, estadísticas, clasificaciones, premios y evolución de equipos y deportistas.
- Equipos reales en las cinco grandes ligas europeas de fútbol, en las de Arabia Saudí, Argentina y Brasil, y todos los equipos reales de la NBA.
- Otras ligas pueden usar equipos ficticios.
- Equipos y deportistas tienen niveles de fuerza que afectan a su probabilidad de ganar. Barcelona y Real Madrid superan a clubes más modestos cuando corresponda.
- La fuerza se muestra con indicadores segmentados de color verde.
- El tenis también tiene valoraciones de nivel y fuerza.
- Carrera completa en fútbol, baloncesto, tenis, boxeo y artes marciales mixtas, y simplificada en otros diez deportes. Boxeo y artes marciales, sin violencia gráfica.
- No todo el mundo llega a profesional. Cuentan talento, entrenamiento, edad, lesiones y oportunidades.
- Selección nacional con sus torneos y los Juegos Olímpicos (D-166).
- Dopaje, con controles, sanciones y consecuencias, sin decir nunca qué se toma ni cómo (D-167 y D-168).

### Justicia

- Delitos leves, graves y muy graves, que se eligen o llegan por lo que pasa. También los cometen los demás.
- Muchos se pueden cometer al azar o contra alguien concreto, y de vez en cuando traen acontecimientos después (D-122 y D-123).
- No todo se descubre. Cuentan la gravedad, las pruebas y el país.
- Un buen abogado ayuda cuando hay dudas; no salva lo muy grave con pruebas.
- La condena afecta al trabajo, al dinero, a la reputación y a cada relación por separado. Después se puede rehacer la vida.
- Todo es breve y narrativo, sin procedimientos ni detalles gráficos.
- Robos y atracos permiten elegir el riesgo, ir con alguien, reaccionar a imprevistos, vender o devolver lo robado y entregarse.

### Gemelos, despedidas, colegio, citas y casino

- Puede haber gemelos idénticos y mellizos en cualquier familia.
- Cuando muere alguien cercano hay despedida, y su tumba se puede visitar.
- En el colegio hay grupos, travesuras, acoso y baile de fin de curso.
- Desde los 18 años se puede ligar por una aplicación o a ciegas, y jugar al casino donde sea legal, con una ruleta que gira y cartas que se reparten.
- El examen teórico de conducir y las entrevistas de trabajo tienen preguntas.
- Hay vida dentro de la cárcel, bandas criminales, demandas y vecinos con los que tratar.
- En los países con monarquía se puede nacer en una familia real inventada, casarse con alguien de ella, reinar y abdicar.
- Hay subastas con piezas auténticas y copias, y una colección propia que se puede vender, exponer y heredar.
- Hay tres concursos de televisión: preguntas, cocina y convivencia.
- Los acontecimientos cambian de una vida a otra, y lo que se decide en ellos tiene consecuencias.

### Familia, empresas y trabajos por dentro
- Las bodas tienen despedida y luna de miel, y los bebés, bienvenida con padrinos.
- Un hijo se puede dar en adopción, con lo que diga tu pareja. Los hijos adultos se van de casa cada uno a su edad.
- Casados, comprar casa se puede consultar o no con la pareja, con sus consecuencias.
- Las enemistades fuertes duran y pueden seguirte al trabajo. En casa se dan fiestas con lista de invitados.
- Cada negocio tiene catálogo, personal con rendimiento e ideas propias. Si quiebra, se puede empezar de cero.
- Con el personal se puede conversar y hacerle cumplidos, y acabar en amistad o en pareja (D-186).
- Al hacerte amigo de alguien sale un cuadro (D-185).
- La orientación de cada persona se ve en su ficha, y hijos, hermanos, amigos o padres pueden contártela y esperar tu respuesta (D-187 y D-188).
- Los hijos dicen qué quieren estudiar y decides si les pagas la universidad (D-189).
- Cada oficio trae un caso al año que resolver; el juez, juicios con pruebas.
- Se puede trabajar desde casa, trasladarse con la empresa, ser astronauta o espía y tener un pódcast.
- Hay póker, dardos, ajedrez y un examen práctico de conducir que se juegan.

### Aficiones, arte, fama e imagen
- Cada afición tiene su ficha y un solo nivel, que también cuenta en Trabajo. Nada se vuelve trabajo sin decidirlo (D-284).
- Las artes marciales van por cinturones, con examen (D-285).
- Se puede vivir de pintar, de la música, de actuar, de escribir, del humor, del baile o de la moda, cada cosa con su camino (D-286 a D-288).
- La fama y la imagen tienen su edificio (D-282 y D-283).
- Hasta los 18 hace falta permiso en casa para apuntarse a algo o dar clases (D-291).
- Los instrumentos, la bici, el telescopio y la mesa de DJ hay que tenerlos; se gastan y se reparan (D-292).
- Un talento como mucho por persona (D-281). Se descubre practicando (D-290). Los delitos no tienen tope al año (D-280).

## 10. Interfaz

- Moderna, atractiva, intuitiva y con aspecto de videojuego comercial.
- La imagen aportada es inspiración, no un diseño que haya que copiar. Hay libertad para mejorarla y reorganizarla.
- El juego se ve dibujado: ciudad, casa por dentro, decisiones como escenas, álbum de fotos, subasta y plató, con los personajes de siempre.
- Navegación principal: Este año, Gente, Actividades, Trabajo y dinero, Patrimonio, y Tú, con Envejecer siempre a mano (en prueba, D-109 y D-141).
- El diario está dentro de Tú.
- Lo importante sale en un cuadro con su tema, su dibujo y sus datos, y cada decisión también. Lo que haces con alguien, también (D-124).
- «Volver» lleva al inicio para cambiar de partida.
- El diseño es propio, no una copia de la imagen. De ella se conservan las fotos de cada persona, el resumen del personaje y el botón destacado de envejecer.
- El personaje es el centro: ocupa un lado de la pantalla, delante del número de su edad, y el color de todo el juego cambia con los años.
- Los personajes están dibujados por el propio juego y son variados: muchos colores de pelo y de ojos, peinados, barbas, rasgos y tonos de piel. Envejecen y se parecen a su familia.
- El inicio se centra en el año en curso: primero las decisiones pendientes y los sucesos.
- Envejecer está siempre visible, también en el móvil.
- En el móvil, el menú va en la parte inferior.

## 11. Forma de trabajo

- El desarrollo va por fases (ver `PROGRESO.md`).
- Cada fase define objetivos, funcionalidades, dependencias, criterios de cierre, pruebas y comprobación de que lo anterior sigue funcionando.
- No se pasa de fase si la anterior tiene errores importantes.
- Se prueba lo necesario para saber que no hay errores, sin repetir las mismas pruebas muchas veces.
- Los avances se explican sin dar por sabidos conceptos de programación.
- Se consultan las decisiones que afecten al resultado final.
- Los cuatro documentos se actualizan al completar una fase o cambiar una decisión.
