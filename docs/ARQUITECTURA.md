# Arquitectura

Estructura técnica del juego y comunicación entre sistemas. Los motivos de cada elección están en `DECISIONES.md`.

Última actualización: 22 de diciembre de 2026. Las fases 2 a 7 ya siguen este diseño.

## 1. Regla central

**El motor del juego no sabe que existen las pantallas.** Las pantallas muestran el estado y envían las decisiones del jugador; el motor aplica las reglas.

Esto permite simular muchas vidas sin abrir el juego y cambiar el diseño sin tocar las reglas.

## 2. Tecnologías

| Pieza | Tecnología | Para qué sirve |
|---|---|---|
| Lenguaje | TypeScript | Detecta muchos errores antes de ejecutar |
| Pantallas | React + Vite | Construye la interfaz para PC y móvil |
| Retratos | Three.js | Hace las fotos de los personajes a partir de un modelo en 3D |
| Programa de PC | Electron | Convierte el juego en una aplicación de Windows |
| iPhone | Pendiente de decidir (ver `DECISIONES.md`) | Instalar el juego en el móvil |
| Pruebas | Vitest y Playwright | Comprueban las reglas y las pantallas |

## 3. Carpetas

```
(carpeta del proyecto)
├── docs/           Documentación
├── src/
│   ├── motor/      Tiempo, azar, eventos y estado del mundo
│   ├── sistemas/   Un archivo por sistema: salud, familias, vínculos...
│   ├── datos/      Países, trabajos, equipos, sucesos históricos
│   ├── guardado/   Guardar, cargar y actualizar partidas
│   └── interfaz/   Pantallas, componentes y estilos
├── plataformas/    Lo específico de PC y de iPhone
└── pruebas/        Pruebas automáticas
```

Dependencias permitidas:

- `motor` no depende de ninguna otra carpeta.
- `sistemas` usa `motor` y `datos`.
- `guardado` usa `motor`, sin conocer la interfaz.
- `interfaz` usa las demás, pero nunca cambia el estado directamente.
- Lo específico de cada dispositivo queda en `plataformas`.

## 4. Comunicación entre sistemas

Cada sistema es dueño de sus datos y es el único que los modifica. Cuando ocurre algo importante lo anuncia mediante un evento, y los demás reaccionan.

Ejemplo:

1. Empleo anuncia que una persona ha sido despedida.
2. Economía deja de pagarle el sueldo.
3. Relaciones aumenta la tensión con su pareja.
4. Diario registra el suceso.

Los sistemas pueden leer datos de otros, pero no cambiarlos.

Hay dos excepciones controladas, para lo que necesita respuesta inmediata:

- **Altas y bajas:** `ctx.nacer` y `ctx.olvidar` avisan en el acto a todos los sistemas, para que nadie quede a medias.
- **Funciones del dueño:** un sistema puede ofrecer funciones que cambian sus propios datos, como `crearPersona`, `emparejar` o `tenerHijo`. Los demás las llaman en lugar de tocar los datos.

Al empezar una vida, todos los sistemas preparan primero sus datos vacíos (`iniciar`) y después crean el mundo (`poblar`).

## 5. Avance de un año

Los sistemas actúan siempre en este orden:

1. Mundo.
2. Personas.
3. Hábitos (por dentro, sin pantalla propia), salud, enfermedades, atención médica, vista (`vista.ts`), estrés, bienestar y ánimo.
4. Estudios, formación y trabajo.
5. Mercados, viviendas, bienes, inversiones, empresas y dinero.
6. Familias, gente del pasado, lazos entre los demás, vínculos con el protagonista, romance, descendencia, riqueza de los demás y herencias.
7. Ocio, madurez, apariencia, mascotas, reputación, redes sociales, popularidad, suerte y energía.
8. Crónica, justicia, sucesos, sitios habituales, propuestas, normas del país, apuros en la escuela y servicio militar.
9. Diario.
10. Resumen del año.

Las noticias se resuelven justo después de los mercados. La crónica va casi al final, porque cuenta lo que ya ha pasado en los demás sistemas.

El orden fijo hace que los resultados se puedan repetir y que los errores sean más fáciles de localizar.

## 6. Personas

El protagonista es una persona como las demás, marcada como controlada por el jugador. Cambiar de generación consiste en mover esa marca; el mundo continúa.

Hay tres niveles de detalle:

| Nivel | Quiénes | Simulación |
|---|---|---|
| Cercanos | Familia, pareja, amigos | Vida completa |
| Conocidos y figuras públicas | Compañeros, famosos, deportistas | Vida simplificada con los hechos importantes |
| Población | Todos los demás | Estadísticas |

Una persona puede cambiar de nivel sin perder su historia.

Sistemas que describen a una persona:

| Sistema | Qué guarda |
|---|---|
| `personas` | Nombre, nacimiento, progenitores y fallecimiento |
| `caracter` | Atributos con su potencial, rasgos, talentos ocultos, habilidades y experiencia |
| `madurez` | Hacia dónde empuja lo que se vive, y los rasgos que ya han cambiado |
| `estres` | El estrés de cada persona. Sus causas se calculan al momento |
| `aspecto` | Los rasgos del retrato, las raíces, los genes de color y la altura, que se heredan, y los cambios de imagen con el año de cada uno |
| `apariencia` | No guarda nada: calcula la apariencia y aplica los cambios de imagen |
| `familias` | Parejas e hijos de toda la familia, sin intervención del jugador |
| `vinculos` | Cercanía de cada persona con el protagonista, acciones, planes en grupo y papel (profesor, jefe, compañero). Quien deja de coincidir pasa a `pasado` |
| `pasado` | Personas a las que ya no se ve, resumidas, y los hechos importantes de cada uno |
| `sociedad` | Amistades, rivalidades y distancias entre dos personas que no son el protagonista |
| `sitios` | Sitios habituales, su dueño, su gente y cómo les va |
| `propuestas` | Lo que otros piden u ofrecen, lo aceptado sin terminar y las respuestas |
| `linaje` | Las vidas anteriores de la partida y el paso de una a otra |
| `relevo` | No es un sistema: convierte al protagonista que sigue vivo en una persona más, con su `riqueza`, su `ocupaciones` y sus lazos. Lo llama `linaje.despide` |
| `ocupaciones` | Estudios y trabajo de todos los demás, y el paro del país |
| `estudios` | Curso, notas y titulaciones del protagonista |
| `trabajo` | Empleo, ofertas, paro, cotización y jubilación del protagonista |
| `dinero` | La cuenta, vivienda, préstamos, historial de pagos, movimientos importantes y cuentas de cada año |
| `mercado` | Si la economía crece, se frena o está en crisis; vivienda, intereses y las empresas de la bolsa |
| `viviendas` | Casas del protagonista, hipotecas, reformas, alquileres y ofertas |
| `bienes` | Vehículos, carnés y objetos de valor, con su estado |
| `inversiones` | Lo que el protagonista tiene invertido |
| `empresas` | Sus empresas, directores, socios, sucursales y grupos, y las que están en venta. Las decisiones del año van en `consejo.ts` |
| `oportunidades` | Ofertas por lo que tienes, proyectos en los que invertir, averías y herencias inesperadas |
| `loteria` | Boletos comprados, premios y último sorteo |
| `casino` | Mano de blackjack abierta, última tirada y saldo de toda la vida |
| `citas` | Preferencias, gente que ves, coincidencias y cita en marcha |
| `colegio` | Grupo de amigos, acoso, faltas, expulsiones y baile |
| `despedidas` | Tumbas y disputas por la herencia. El orden de las decisiones tras una muerte: entierro, deudas y casa |
| `riqueza` | Ahorros, casa, coche, deudas y acciones de los demás |
| `herencias` | Testamento, régimen del matrimonio y repartos |
| `habitos` | Ejercicio, alimentación, sueño y adicciones del protagonista |
| `enfermedades` | Enfermedades, diagnósticos, tratamientos, secuelas y bajas de todos |
| `ocio` | Aficiones, planes y viajes. Las reglas de los viajes están en `viajes.ts` |
| `noches` | La noche de fiesta en curso (compañía, sitio, entrada, copas) y cuántas llevas. Va encadenando decisiones con `ya` en `decision.plantear` |
| `vista` | Cómo ves sin y con corrección, la última revisión y la prueba en curso |
| `energia` | La energía de este año, de qué depende y cuántas veces se ha hecho cada cosa. Las formas de descansar están en `datos/descanso.ts` y `sistemas/descanso.ts`, que no guarda nada propio |
| `sucesos` | Decisión pendiente, registro de decisiones, huellas y consecuencias aplazadas |
| `suerte` | La de toda la vida y la de este año |
| `reputacion` | Lo que se piensa del protagonista |
| `noticias` | Lo que está en marcha, conflictos, leyes de cada país, cómo les va a otros países y archivo de lo publicado |
| `limites` | Normas que han cambiado en cada país y lo que se aprende por cuenta propia |
| `resumen` | Comparación del año que termina con el anterior |
| `mascotas` | Los animales de casa, con su raza, carácter, salud, bienestar y persona favorita, y los que se recuerdan |
| `redes` | Tus cuentas, los creadores que conoces, los temas del año y con quién se puede colaborar |
| `popularidad` | Lo conocida que es cada persona |
| `epoca` | La época en la que empezó la vida |
| `cuna` | La situación de la familia al nacer y la de ahora |
| `permisos` | Lo que te dejan hacer en casa siendo menor y lo que has pedido que te compren |
| `emigracion` | Quién vive fuera por su cuenta, de dónde salió y la consulta pendiente |
| `residencia` | Nacionalidades, permiso, idiomas, sitios donde se ha vivido y ciudades propias |

El dinero solo cambia mediante el evento `dinero.mueve`, que apunta el concepto; así las cuentas del año siempre cuadran. Los oficios, las titulaciones y los precios están en `datos/oficios.ts`, `datos/titulos.ts` y `datos/precios.ts`. No hay impuestos: `loQueLlega`, en `sistemas/lugar.ts`, pasa de los sueldos de referencia a lo que se cobra.

La parte del protagonista en una empresa no se guarda: es lo que falta hasta el total al sumar las de los socios (`parteEmpresa`). Así los porcentajes siempre suman cien.

Cuando no se puede pagar, `sistemas/embargo.ts` decide qué se vende primero. El patrimonio total no se guarda: `patrimonioNeto` lo suma de los demás sistemas.

El parentesco no se guarda: se calcula a partir de los progenitores, así que no puede contradecirse. Para que el mundo no crezca sin fin, los parientes más lejanos no tienen hijos y los conocidos que se enfrían pasan al recuerdo.

### Gente del pasado

- `archivar` guarda a una persona y a los suyos con su identidad, carácter, aspecto, trabajo, dinero, salud y lazos, y los retira de los demás sistemas. No se archiva a la familia ni a quien tiene algo a medias con el protagonista.
- Cada año se calcula su vida por encima, con las mismas reglas de trabajo y mortalidad que los demás.
- `traer` devuelve a la misma persona, con el mismo identificador. `yaExisten` busca candidatos antes de crear a alguien nuevo en clase, trabajo, sitios o parejas.
- Quien está archivado se comparte entre copias del mundo para no copiarlo en cada acción. Antes de cambiarle algo hay que llamar a `recordadaParaCambiar`; las pruebas lo congelan para detectar olvidos.

### Familia de cada persona

`allegados.ts` responde quién es la pareja y quiénes son los hijos de cualquiera (`familiaDe`). La familia y las amistades tienen parejas e hijos completos. De los demás se guarda solo nombre, edad y oficio en `vinculo.vida` (`con` y `suyos`), que pasan a ser personas completas, las mismas, al hacerse amigos (`conocerFamilia`). `completarVida` los crea con un azar propio de cada persona, para no alterar el de la partida.

### Relaciones personales

| Pieza | Qué lleva |
|---|---|
| `trato` | Confianza, cercanía emocional, respeto, roces y contacto de cada vínculo |
| `preferencias` | Gustos, valores, objetivos, hijos deseados y compatibilidad, calculados a partir del carácter |
| `vinculos` | Qué se puede hacer con cada persona y cómo sale |
| `romance` | Promesa, boda, acuerdos de convivencia, separación, infidelidades y bloqueos |
| `descendencia` | Embarazo, adopción, custodia y huella de la crianza |
| `datos/familia` | Precios, regímenes, requisitos y tipos de familia |

Conexiones: la boda, los gastos y la pensión de los hijos pasan por `dinero`; el divorcio y la casa común, por `herencias`; las tareas, los hijos y el embarazo gastan `energia`; una mudanza respeta la custodia.

Las decisiones que plantean los sistemas hacen cola en `sucesos`: se responden de una en una y ninguna se pierde.

### Cambio de protagonista

`motor.continuar` avisa con `despide`, mueve la marca de protagonista, vuelve a iniciar los sistemas marcados como `propio` (los que solo guardan datos del protagonista) y llama a `continua`. Los datos de todas las demás personas no se tocan. `linaje` guarda la vida que termina y monta la del siguiente a partir de lo que ya tenía como personaje secundario.

### Aprender

Cualquier sistema que enseñe algo emite `persona.aprende`, con la habilidad o el atributo y los puntos. `caracter` decide cuánto se aprovecha: el talento acelera, la constancia suma y el potencial de esa habilidad pone el techo. El mismo evento da pistas sobre el talento, que se revela al practicar lo suficiente: cuanto mayor es, antes se nota. Los sistemas futuros (deportes, redes, política) solo tienen que emitirlo.

Las acciones empujan la forma de ser con `caracter.vive`. Los rasgos, talentos y rarezas están en `datos/caracter.ts`; los empujones, en `datos/madurez.ts`.

`sistemas/creacion.ts` propone lugares, nombres y personas completas para las tres formas de empezar.

### Retratos

La partida solo guarda una ficha corta de cada persona (`aspecto`): raíces, genes, altura, tono, colores, peinado y rasgos. Los retratos no se guardan; se dibujan al necesitarlos, en unas milésimas de segundo, en `src/interfaz/retratos`:

| Archivo | Qué hace |
|---|---|
| `pose.ts` | Traduce ficha, sexo y edad: arrugas, canas, calvicie, ropa y peinado propio de la edad |
| `pincel.ts` | Curvas, manchas difuminadas y pinceladas que usan los demás |
| `cara.ts` | Proporciones según edad, sexo, origen y rasgos; piel, ojos, cejas, nariz, boca, orejas y gafas |
| `pelo.ts` | Peinados y barbas: masas de color y mechones que siguen su caída |
| `ropa.ts` | Cuello, hombros y prendas |
| `dibujo.ts` | Une todo, de atrás adelante |

No hay modelos ni imágenes: todo es código propio. La ciudad, la casa, las escenas, el álbum y las salas están en `src/interfaz/escenas/`: `formas.ts` tiene las piezas, `decorados.ts` los lugares y `lugares.ts` decide dónde ocurre cada decisión y qué fotos lleva el álbum. `coches.ts` dibuja cada vehículo a partir de una silueta y sus detalles, `logos.ts` tiene los logos de las marcas y `casas.ts` las fachadas, varias por tipo. El paisaje del inicio está en `src/interfaz/paisaje.ts` y los colores de cada edad, en `src/interfaz/luz.ts`.

El apartado «Patrimonio» es `pantallas/TusBienes.tsx`; el apartado interno `'patrimonio'` de `App.tsx` es «Dinero» (cuentas, préstamos, subastas y herencia). `patrimonio/Casa.tsx`, `Inversion.tsx` y `Loteria.tsx` se abren desde `Actividades.tsx`, y `Negocios.tsx` desde `VidaProfesional.tsx`; `irADinero` de `App.tsx` lleva a cada una (`SitioDinero`). `patrimonio/Vehiculos.tsx` y `actividades/Compras.tsx` guardan la tienda y las acciones de cada cosa, que comparten los dos sitios.

Los modelos están en `datos/vehiculos.ts` (tierra) y `datos/naves.ts` (agua y aire), y el campo `medio` los separa. `datos/concesionarios.ts` calcula qué tiendas hay y qué exponen a partir de la semilla, la ciudad y el año: no se guarda nada. `datos/cuidados.ts` tiene cuánto se gasta cada objeto y qué se puede hacer con él; las reglas están en `sistemas/bienes.ts`. El valor real de un objeto es siempre `valorObjeto(o)`, nunca `o.valor`.

En el casino el resultado lo decide el motor antes de la animación: `useJugada` (`actividades/Casino.tsx`) retiene el mundo nuevo y lo entrega cuando la bola se para o la banca termina.

Las imágenes pequeñas están en `src/interfaz/estampas/`: un archivo por tema y `tablas.ts`, que dice cuál lleva cada plan, sector, grupo de vehículos, delito… Se pintan con `<Estampa de="…" />`. `pruebas/reglas/estampas.test.ts` avisa si algo nuevo se queda sin la suya. Los iconos de los botones de la gente están en `src/interfaz/BotonIcono.tsx`. Los de los sectores están en `estampas/sectores.ts`: ya vienen sombreados y no pasan por el realce.

El volumen lo pone `escenas/realce.ts`: `realzar` da a cada pieza degradado, cantos de luz y sombra. Se pide con `<Dibujo bulto={BULTO.…} />` y el resultado se pinta como imagen aparte, porque los nombres de sus degradados se repiten entre dibujos. Pintar ese volumen es caro, así que `escenas/revelado.ts` lo hace una sola vez por dibujo, de uno en uno y después de enseñar la pantalla, y guarda la foto en memoria; mientras tanto se ve el dibujo plano. `prepararCiudad` adelanta los edificios desde la portada. Los edificios de la ciudad están en `escenas/edificios.ts`.

Cada vivienda guarda `construida`, su año de construcción. `anioConstruccion` lo saca de la propia casa sin gastar azar, y `guardado/de31a32.ts` lo añade a las partidas anteriores.

### Acciones y energía

Toda actividad describe lo que pide con una ficha `Requisitos`: `clave`, `energia`, `fisica`, `coste`, `edad` y `porAnio`.

1. `motivoNoHacer(mundo, requisitos)` dice por qué no se puede, o `null`. La pantalla lo muestra y la acción lo vuelve a comprobar.
2. `hacer(ctx, requisitos)` gasta la energía, cuenta la vez y devuelve cuánto rinde según las repeticiones.
3. El evento `actividad.hecha` avisa de qué se ha hecho y en qué `momentos` (viaje, restaurante, deporte, fiesta, trabajo...). Con eso, `sucesos` decide si surge un imprevisto.

Una actividad futura, como un mitin o un partido, solo necesita su ficha y ese aviso: el motor no se toca. Los valores se ajustan en `datos/energia.ts`.

### Educación

- `datos/lugares/escuelas.ts` guarda el modelo de cada país. Un país nuevo elige un modelo y, si hace falta, sus diferencias en `PROPIO`.
- `sistemas/estudios.ts` lleva el curso, el acceso, las becas y el centro. `rendimiento.ts` calcula de qué depende la nota. `formacion.ts` lleva las acciones del curso, los cursos cortos y los idiomas.
- `valorFormacion` es la única conexión con el trabajo.

### Salud

- `salud.ts`: estado, genes, envejecimiento y riesgo de morir. Los genes son una lista de nueve números en el orden de `GENES` (`datos/genes.ts`).
- `enfermedades.ts`: quién enferma, cómo evoluciona y con qué tratamiento. Es igual para todas las personas.
- `atencion.ts`: lo que hace el protagonista con la sanidad (cobertura, pruebas, operaciones y lesiones). `parteTuya` decide qué parte del precio paga.
- `bienestar.ts`: cansancio emocional y cuidados. `habitos.ts`: costumbres, su historial y las dependencias.
- Para provocar un accidente desde otro sistema basta con emitir `salud.accidente`. Lo que requiere esfuerzo físico ya se bloquea solo en `motivoNoHacer`.

### Trabajo y carreras

- `datos/oficios.ts` es el catálogo; `datos/condiciones.ts`, lo habitual en cada sector; `datos/lugares/laboral.ts`, lo que cambia en cada país.
- `sistemas/trabajo.ts` lleva el empleo del protagonista: ofertas, candidaturas, rendimiento, despidos y pensión. Es el único que da y quita puestos.
- `condiciones.ts` calcula satisfacción, ambiente y experiencia. `carrera.ts` lleva las acciones, el prestigio y las ofertas de otras empresas.
- `ejercito.ts` y `politica.ts` son caminos aparte (`aparte` en el oficio). Piden los cambios de puesto con `trabajo.entra`, `trabajo.sube` y `trabajo.deja`.
- `partidos.ts` guarda los partidos y las elecciones del país, participe o no el protagonista.
- `autonomo.ts` lleva el trabajo por cuenta propia, que se puede compaginar con un empleo.
- `datos/faenas.ts` tiene las tres funciones de cada oficio y `sistemas/faenas.ts` las resuelve. Un oficio nuevo necesita las suyas: una prueba lo comprueba.
- `sistemas/obras.ts` lleva las obras, las audiciones, las críticas y la gala anual. La fama que dan la suma `popularidad.ts`.

### Identidad, procedencia y títulos

- `sistemas/identidad.ts` guarda nombres anteriores, tatuajes y operaciones. Lo operado va en `aspecto` como retoques con la edad en que se hicieron, aparte de los rasgos que se heredan.
- `sistemas/procedencias.ts` deduce el origen y los estudios de cualquiera a partir de lo ya guardado: no guarda nada.
- `sistemas/titulosVida.ts` elige el título con la primera regla que se cumple. La colección se guarda en el aparato (`mi-vida-titulos`), fuera de la partida.

### Deportes
- `datos/deportes/` guarda clubes, competiciones, disciplinas y encuentros. Añadir un deporte es añadir su ficha.
- `sistemas/deportes.ts` lleva el mundo del deporte: plantillas ligeras, temporadas, copas, rankings y premios. Usa su propio azar, así que no altera el del resto de la vida.
- `sistemas/atleta.ts` lleva tu carrera: entrenamiento, pruebas, ofertas, encuentros y retirada. El empleo lo sigue dando `trabajo` y la mudanza `residencia`, por eventos.
- Los partidos pendientes esperan en `sucesos` con `origen: 'deporte'` y no impiden otros acontecimientos del año.
- La copia de `deportes` es superficial: un club, una liga o un ranking se sustituye (`tocarClub`, `tocarCircuito`…), nunca se modifica en su sitio.

### Equipos de los centros

`sistemas/escolares.ts` calcula qué equipos tiene un centro a partir de su nombre y de la semilla, así que no se guardan. Las costumbres de cada país están en `datos/deportes/escolares.ts`. Competir por el centro es ser aficionado con la marca `escolar` en `atleta.equipo` o `atleta.individual`; al cambiar de centro, `revisarEscolar` la quita.

### Actividades

- **Planes** (`datos/planes.ts`): cada ficha dice su categoría, edad, precio, energía, textos y riesgo. Añadir uno no exige tocar reglas ni pantallas.
- **Compañía:** una persona o un grupo (`grupo:amigos`, `grupo:familia`…). Quién va de verdad lo decide `acompanantes`.
- **Invitaciones:** son un tipo más de `propuestas` y usan los mismos planes y viajes.
- **Compras** (`datos/objetos.ts`): lo comprado vive en `bienes`. El anillo llega a `vinculos` como `objeto` de la acción `casarse`.
- **Viajes** (`datos/viajes.ts`): el jugador elige país, compañía, transporte, clase y alojamiento; `vivirViaje` decide el resto. No toca la residencia.
- **Mascotas** (`datos/mascotas.ts`): sus efectos en la familia usan `vinculo.cambia` y `persona.efecto`.
- **Pantallas:** una por parte en `interfaz/pantallas/actividades/`.

### Redes sociales y popularidad
Datos en `datos/redes.ts`; cálculos en `sistemas/redes.ts` y `sistemas/popularidad.ts`. Los logotipos están en `public/redes`, con su procedencia; no se pide nada a internet.

**Calidad de lo publicado (0 a 100):** saber del tema (36 %), creatividad (24 %), carisma (20 %), inteligencia (8 %), hasta 12 puntos por experiencia, hasta 6 por dedicarse a ello y hasta 3 por ser fiel a un tema. Cada publicación varía al azar alrededor de eso.

**Crecimiento de una publicación:**
- Gente nueva: `105·e^(calidad/15)`, por rodaje (llega al máximo con 24 publicaciones), gancho oculto de la cuenta, popularidad y verificación, más `0,5·seguidores^0,86`. Se multiplica por el formato, la tendencia del año (1,4; 2 en TikTok) y el azar.
- Viral: alrededor del 1 % en YouTube y el doble en TikTok; entre 9 y 45 veces más gente nueva.
- Se queda una parte pequeña (0,3 % a 1,3 %; en directos, 19 % de los espectadores nuevos). Lo flojo y las polémicas hacen perder.
- Cada año se pierde un 3 %; 13 % si no se publica y 18 % si la cuenta está abandonada.

**Cobrar** (con 18 años):

| Red | Público | Publicaciones | Visualizaciones |
|---|---|---|---|
| YouTube | 1.000 | 4 | 10.000 |
| Twitch | 500 | 4 | |
| Instagram | 10.000 | 8 | |
| TikTok | 10.000 | 6 | 100.000 |
| X y Facebook | 5.000 | 8 | |

El importe sale de las visualizaciones (4 € por mil en YouTube, 0,12 € por espectador en Twitch, menos de 1 € por mil en el resto), del tema y, desde 20.000 seguidores, de una marca de vez en cuando. Se ingresa con `dinero.mueve` al publicar.

**Popularidad:** la guarda `popularidad.de` para cualquiera. Cada año se acerca a una meta: la mayor fuente más un 35 % de la otra. Sube un 40 % de lo que falta y baja un 14 %. Las fuentes son el puesto en oficios públicos (`FAMA_OFICIO`) y la audiencia: `(log10(público) − 5)·28`, más hasta 8 por trayectoria y 4 por verificación. Desde 40 te reconocen y desde 60 eres famoso. Influye en entrevistas de arte y comunicación, conocer gente, clientes, elecciones, patrocinios y acontecimientos.

**Verificación:** una petición al año por cuenta.

| Red | Popularidad | Público | Años | Publicaciones |
|---|---|---|---|---|
| YouTube | 34 | 250.000 | 2 | 14 |
| Twitch | 30 | 80.000 | 2 | 16 |
| Instagram | 46 | 60.000 | 1 | 12 |
| TikTok | 42 | 150.000 | 1 | 12 |
| X | 38 | 25.000 | 1 | 15 |
| Facebook | 44 | 30.000 | 2 | 12 |

Además: reputación de 30, tu cara en la foto y no haber cambiado de nombre ese año. Cumplirlo da entre un 10 % y un 90 % de posibilidades. Se pierde por mala reputación, cuatro años sin publicar, popularidad muy baja o cambiar de nombre de usuario.

**Otros creadores:** `redes.creadores` guarda solo cómo les va cada año. Los acontecimientos son fichas normales (`datos/sucesos/redes.ts`) con los efectos `seguidores`, `popularidad`, `campana`, `colabora` y `oferta`.

### Noticias

**Cómo se generan.** Hay dos fuentes y un solo archivo:
- `noticias` decide lo que pasa: sortea fichas del catálogo (`datos/noticias/fichas.ts`) según lugar, entorno, economía, años desde la última vez y tema, y nunca dos del mismo tema seguidas.
- `cronica` cuenta lo que ya ha ocurrido en otros sistemas, leyendo sus datos: elecciones, competiciones, bolsa, tipos, vivienda, paro, tu empresa y tu gente. También hace nacer las leyes, según la ideología de quien gobierna.
- Cualquier sistema puede publicar con el evento `noticia.publicar`.

**Cómo evolucionan.** Cada ficha dice cuánto dura y qué puede venir después (`luego`). Un conflicto pasa por fases: tensión, sanciones, ruptura, guerra, negociación y paz o calma, con probabilidades en `datos/noticias/conflictos.ts`; a los seis años en la misma fase se negocia. Hay dos como mucho a la vez.

**Cómo se aplican las consecuencias.** No hay mecánicas nuevas:
- `efectoMundo(mundo, que)` suma lo activo que afecta a donde vives, los conflictos (el triple en tu zona) y las leyes. Lo consultan empleo, viajes, ocio, demanda de los negocios, contagios, energía, salud y ánimo.
- `porLey(mundo, pais, que)` da lo que cambian las leyes. Está en `legislacion.ts`, que solo lee.
- `economia.golpe` empuja tipos, un sector de la bolsa o la recesión; lo resuelve `mercado`.
- `suceso.encargar` lleva una decisión al sistema de sucesos.
- `destinoCerrado`, `sinFiestas` y `marchaDe` limitan viajes, fiestas y emigración.

### Normas de cada país

- `datos/lugares/normas.ts` dice qué normas tiene cada país, a quién afectan y qué planes, aficiones, oficios y textos quedan fuera.
- `sistemas/normas.ts` solo lee: `hayNorma`, `teAfecta`, `leAfecta` y los motivos que se muestran al bloquear algo. Lo consultan estudios, trabajo, ocupaciones, ocio, viajes, residencia, romance, política, deporte y sucesos.
- `sistemas/limites.ts` guarda lo que cambia: normas levantadas y aprendizaje por cuenta propia.

### Servicio militar, escuela y justicia

- `datos/lugares/servicio.ts` y `sistemas/servicio.ts`: a quién llaman en cada país y qué pasa mientras dura.
- `sistemas/apuros.ts`: dejar la escuela por dinero, parar un año y volver.
- `datos/justicia.ts`: delitos, gravedad, abogados y dureza de cada país. `sistemas/justicia.ts`: casos sin descubrir, detención, sentencia, prisión, antecedentes y los demás personajes.
- Un robo o atraco con `modo` pasa por `preparar` (cómplice e imprevisto) antes de `cometer`. Lo robado espera en `botin` hasta venderse o devolverse.
- `sistemas/ausencia.ts` solo lee: dice si estás en prisión o en filas, qué no puedes hacer y si tus antecedentes te lo impiden. Lo consultan los demás sistemas.
- `sistemas/soltar.ts` deja de golpe trabajo, cargo, equipo y estudios.
- `sistemas/secuelas.ts` decide si un delito trae cola, cuál encaja (`datos/sucesos/delitos.ts`) y cada cuánto (`SECUELAS` en `datos/justicia.ts`). Los efectos `rastro` y `descubren` cambian las pruebas de ese caso con `justicia.rastro`.
- Otros sistemas meten al protagonista en un caso con `justicia.implicar`; los sucesos, con `delito`, `detenido` y `acusado`.
- `sistemas/prision.ts` (vida dentro, visitas y fuga), `sistemas/banda.ts`, `sistemas/demandas.ts` y `sistemas/vecinos.ts` tienen cada uno sus datos y sus fichas en `datos/`. Las escenas con decisión que comparten están en `sistemas/lances.ts`.
- `sistemas/corona.ts` solo lee: quién es de la familia real, el orden para heredar, el título y la asignación. Lo consultan los demás sistemas. `sistemas/realeza.ts` cambia los datos: actos, boda, trono, votación y abdicación. `sistemas/casareal.ts` lleva la agenda, lo que hace quien reina, el palacio, preparar a los hijos y los encargos; `sistemas/gala.ts`, la gala por momentos. Fichas en `datos/realeza.ts`, `datos/agenda.ts` y `datos/gala.ts`.
- `sistemas/coleccion.ts` (lotes, pujas, piezas) y `sistemas/concursos.ts` (casting, rondas, premios) son del protagonista y empiezan de cero al seguir con un hijo, salvo las piezas heredadas, que reparte `linaje.ts`.
- Las opciones de una decisión admiten `detalle` y `no`, el motivo por el que ahora no se puede elegir.

### Acontecimientos

Las fichas están en `datos/sucesos` y la frecuencia, en `datos/sucesos/ritmo.ts`. Cada una puede indicar:

| Campo | Para qué |
|---|---|
| `categoria` | Cotidiano, importante o extraordinario |
| `momentos` | Solo surge durante esas actividades |
| `claves` | Y, además, solo con esas aficiones concretas |
| `si`, `con`, `edad`, `desde` | Situación, persona, edad y época en que puede ocurrir |
| `deja` y `quita` | Huellas que actúan cada año durante un tiempo |
| `luego` | Otro acontecimiento que llegará entre tantos y tantos años después |
| `tras` | Solo ocurre si hace años se eligió cierta opción |

Al envejecer, `leToca` decide si esa vida tendrá ese acontecimiento y desde qué edad, a partir de la semilla de la partida. Los ajustes son `noTocan`, `retraso` y `suficientes`. No afecta a los que surgen haciendo algo ni a los que son consecuencia de otro.

Todo acontecimiento con decisión necesita su título en `datos/sucesos/titulos.ts`; una prueba lo comprueba. El tema, el título de lo que plantean los demás sistemas y los medidores se deciden en `interfaz/temas.ts`.

### Cuadros de lo importante

`interfaz/momentos.ts` compara la vida antes y después de cada cambio y devuelve los cuadros que tocan, cuatro como mucho. No guarda nada. Para añadir uno basta con otra función en `MIRADAS`. Si no hay nada importante, `trato` cuenta lo que acabas de hacer con alguien: lo reconoce porque su clave (`con:`, `quedar:`, `pedir:`, `vecino:`…) ha subido en `energia.veces`.

## 7. Lugares, contenido y épocas

### Lugares

Cada país es una ficha en `datos/lugares`, un archivo por continente, con sus ciudades. Para añadir uno basta con escribir su ficha: ningún sistema menciona países concretos.

Los sistemas no leen la ficha por su cuenta. Piden a `sistemas/lugar.ts` el precio, el sueldo o la ley de donde se vive, partiendo de un valor base que es el de España.

**Por qué se cambió la arquitectura:** antes, cada sistema usaba directamente los precios y leyes de España. Con más de cien países habría hecho falta una condición en cada sitio. Ahora hay un único punto por el que pasan todos.

Las banderas están en `public/banderas`, una por país. Al añadir un país se copian con `node plataformas/banderas.mjs`.

### Población y aspecto

Cómo se llama alguien y qué aspecto tiene son cosas separadas:

| Archivo | Qué dice |
|---|---|
| `datos/lugares/culturas.ts`, `masNombres.ts` | Nombres y apellidos |
| `datos/clases.ts` | Alumnos por aula en cada etapa, cuántos siguen contigo y tamaño de los equipos de trabajo |
| `datos/lugares/raices.ts` | Las poblaciones: tono, pelo, ojos, facciones, complexión y altura habituales |
| `datos/lugares/poblacion.ts` | Quién vive en cada sitio y de qué poblaciones desciende. Manda la ciudad; después, el país; después, lo corriente de esa cultura |
| `sistemas/aspecto.ts` | Sortea a cada persona y calcula la herencia |

Cada persona guarda dos genes de pelo y dos de ojos; se ve el más oscuro y pasa uno al azar a cada hijo. El tono, la altura y las facciones son el punto medio de los padres con variación propia.

Una ciudad escrita a mano lleva sus datos dentro de su propio identificador, así que funciona como cualquier otra y no puede perderse.

Mudarse es el evento `residencia.cambia`. Trabajo, estudios, vivienda y relaciones lo escuchan y resuelven su parte.

Los demás se mudan desde `sistemas/emigracion.ts`, siempre por hogares completos para que ninguna pareja ni ningún menor quede separado. `ocupaciones` y `riqueza` ofrecen las funciones que cambian su trabajo y su casa. Las probabilidades están en `datos/emigracion.ts`.

### Contenido y épocas

El contenido se escribe en fichas separadas de las reglas. Un trabajo, por ejemplo, indica país, años de validez, requisitos y sueldo.

Las épocas se resuelven con esas fechas: un trabajo o una tecnología solo aparece durante sus años válidos. Las épocas y los años de aparición están en `datos/epocas.ts`. Una ficha de país admite valores distintos para otros años (`cambios`). Hoy solo se juega la época actual.

Las fichas se validan automáticamente para detectar datos incompletos o contradictorios.

## 8. Añadir un sistema nuevo

1. Crear su carpeta en `sistemas`.
2. Definir sus datos, los eventos que anuncia y los que escucha.
3. Registrarlo en el orden del año. Si sus datos son solo del protagonista, marcarlo como `propio`.
4. Añadir sus fichas, su pantalla y sus pruebas.
5. Indicar cómo se actualizan las partidas anteriores.

## 9. Guardado

- Tres ranuras por dispositivo, con guardado manual. En la ranura de la propia vida se guarda sin preguntar; en otra ocupada se confirma.
- **Escritura segura:** se escribe una copia, se verifica y después se sustituye la anterior.
- **Versión:** cada partida indica con qué versión se creó, para poder convertirla cuando el juego crezca. La actual es la 29; hay una partida de ejemplo de cada versión en `pruebas/partidas`.
- **Azar:** se guarda su estado. Recargar y repetir las mismas decisiones produce el mismo resultado.
- **Copia en un archivo:** `interfaz/copia.ts` usa el mismo formato que los espacios. Al abrirla se comprueba y se convierte igual que una partida guardada.
- **Aviso al salir** cuando haya cambios sin guardar.
- El formato es el mismo en PC y iPhone. Solo cambia dónde se escribe: en PC, en archivos (`%APPDATA%\Mi Vida\partidas`), donde también queda el guardado anterior por si el último se daña; en iPhone, según la vía de instalación elegida. En el navegador se guarda comprimida, porque hay poco sitio.

## 10. Pruebas

| Tipo | Qué comprueba |
|---|---|
| Reglas | Casos concretos, como que nadie trabaje después de morir |
| Vidas masivas | Cientos de vidas automáticas en busca de errores y resultados absurdos, y dos en cada país |
| Partidas antiguas | Que las partidas de versiones anteriores sigan cargando |
| Pantallas | Recorridos reales en tamaño de PC y de móvil |

Se prueba lo que cambia y, al cerrar cada fase, una única comprobación general. Solo se repite lo que falle.

Órdenes, desde la carpeta del proyecto:

| Orden | Qué hace |
|---|---|
| `npm test` | Reglas, partidas antiguas, 200 vidas en España y dos en cada país |
| `npm run mil-vidas` | Mil vidas en ocho lotes a la vez, y la comparación entre cuidarse y descuidarse (solo si hace falta afinar porcentajes) |
| `npm run empaquetar` | Crea el programa de Windows en `programa/`. Con el juego abierto no se puede sustituir: se le da otra carpeta y se prueba con `MYPATH_PROGRAMA` |
| `npm run pantallas` | Recorridos en PC, tamaño iPhone y programa de Windows (exige empaquetar antes) |
| `npm run comprobar` | Todo lo anterior seguido |

Cada versión del formato de guardado añade una partida a `pruebas/partidas`. Esas partidas no se regeneran nunca. `pareja.json`, `estudiante.json`, `salud.json`, `autonomo.json`, `militar.json`, `artista.json` y `ultimo.json` son aparte: partidas preparadas para los recorridos de pantallas.

## 11. Riesgos

| Riesgo | Solución prevista |
|---|---|
| Alcance muy grande | Fases pequeñas y siempre jugables |
| Sucesos repetitivos | Textos variables según personalidad, época e historial |
| Economía desequilibrada | Ajuste mediante vidas masivas |
| Partidas lentas o pesadas | Niveles de detalle y resumen de datos antiguos |
| Nacer hoy obliga a simular décadas futuras | Futuro ficticio y moderado |
| Ligas que aún no existían en algunas épocas | Fechas de creación y alternativas de época |
| Pérdida de partidas en iPhone | Se resolverá al elegir la vía de instalación, ahora aplazada |

### Trato y fondo (0.37.0)
- `src/sistemas/sintonia.ts`: cómo se caen dos personas (`sintonia`), qué le gusta a cada una (`gustoPor`), lo deprisa que coge confianza (`abre`) y lo que le duele un mal rato (`sentida`). Sale de la semilla y de los ids: ni gasta azar ni se guarda. Los gustos por carácter están en `src/datos/gustosTrato.ts`.
- `src/interfaz/fondo.ts` pone `data-fondo` en `<html>` y lo recuerda en `localStorage`. `src/interfaz/noche/noche.css` cambia solo colores bajo `[data-fondo=oscuro]`; el cielo y el horizonte son dos SVG estáticos.

### Lo que se descuida (0.38.0)
- `vinculos.anual` resta a la cercanía a la que tiende cada amigo o pareja según los años sin hacer nada juntos (`DESCUIDO`). `seAcaba` plantea el fin de una amistad por debajo de `FIN_AMISTAD`; el año queda en `Vinculo.fin`, opcional, y se borra al volver a ser amigos.
- `romance.anual` empieza por `teDeja`: la pareja ya no rompe en silencio, siempre es una decisión.
- `accionesCon` deja pasar solo «Pedirle ser amigos» cuando `agotadas` dice que el año está completo.

### Empezar, entrenar y ganar en el deporte (0.39.0)
- `caracter.ts`: `atleticoEn` junta talento, forma física y práctica (`habilidades.deporte`); no se guarda, se calcula.
- `atleta.ts`: `perfilDe` da a cada habilidad su ventaja según la huella de la persona, el deporte y el puesto; `mano` es lo que se le da ese deporte. De ahí salen el nivel inicial, el tope (`techoTecnica`) y el ritmo. `posibilidadEmpezar` y `puestoQueTeDan` deciden la prueba; el resultado queda en `atleta.acceso` (opcional) y el cuadro lo saca `momentos.ts`. `separarHabilidades` arregla una vez las partidas antiguas.
- Entrenar usa la clave `atleta:<tipo>:<habilidad>`, con una vez al año y sin coste.
- `datos/deportes/premios.ts`: nombre y criterio de cada premio. `repartirPremios` los da al cerrar el año; `Premio.id` es opcional por las partidas antiguas.

### Selección y dopaje (0.40.0)
- `datos/deportes/selecciones.ts`: fuerza de cada selección, torneos con su año, sus plazas y sus sedes.
- `sistemas/seleccion.ts` actúa al cerrar la temporada (`deportes.cerrado`): convoca, juega y reparte el resto de torneos. Lo tuyo está en `atleta.seleccion` y los campeones en `deportes.selecciones`. Un torneo a medias queda en `enJuego` hasta que se responde.
- `sistemas/dopaje.ts`: los números están juntos en `DOPAJE`. `dosis` guarda lo que sube cada habilidad para poder quitarlo. `sancionado`, en `atleta.ts`, cierra todas las formas de competir.
- Todos estos datos son opcionales, así que el guardado sigue en la versión 32.

### Familia, empresas y trabajos por dentro (0.41.0)
- `celebraciones.ts`, `hijos.ts` y `consulta.ts`: celebraciones, adopción e independencia, y compra de casa con la pareja. Todo son decisiones con `espera`; siempre queda una opción sin `no`.
- `rivales.ts`, `anfitrion.ts` y `podcast.ts`, con sus textos en `datos/`.
- `plantilla.ts` y `datos/propio.ts`: catálogo, ideas, encargos y personal de cada negocio. Los platos están en `datos/cocina.ts` y sus dibujos en `estampas/platos.ts`.
- `trato-equipo.ts`: relación con el personal. `Trabajador.trato` mientras solo es un nombre; `Trabajador.id` cuando ya es una persona del mundo. `Empleo.como` guarda su puesto y hace que `ocupaciones` no le cambie de trabajo.
- `armario.ts` y `datos/armario.ts`: orientación visible y quién te lo cuenta. `campus.ts`: estudios de los hijos; `costeCampus` entra en `gastosAnuales`. Los dos usan azar propio (`aparte`) y datos opcionales, así que el guardado sigue en la 32.
- `aventuras.ts`: lo que sigue a un rollo (`rollo.luego`) y a una aventura. `romance.noche` guarda lo que no sabe la pareja de la otra persona y `suPareja(mundo, id)` dice con quién está.
- `acuerdos.ts` (líos, trío y relación abierta), `celos.ts` y `espectaculo.ts` con `datos/espectaculo.ts`: también con azar propio y datos opcionales. `romance.lio` guarda lo que tu pareja no sabe y `abierta(mundo)` dice si hay relación abierta. Un oficio puede tener edad mínima (`desde`) y empresas propias (`empresas`).
- `PASOS_FINALES` (`vinculos.ts`): pasos que no gastan sitio del año. `FichaAccion.duele`: baja la relación aunque salga regular. `colorNivel` (`Medidor.tsx`) da el color de todas las barras. `colegio.pelea` lleva la pelea al expediente. `datos/pelea.ts` tiene golpes, zonas y motivos; la decisión pasa por `golpe`, `zona` y `pelea` en `vinculos.ts`, y `buscan` en `colegio.ts`. `dibujoDeOpcion` (`estampas/tablas.ts`) da el dibujo de cada opción. `veraneo.ts`: viajes que organizan tus padres, sobre `vivirViaje`. `refugio.ts`: los animales en adopción de cada año.
- `src/interfaz/sonidos.ts`: los ocho sonidos. `escucharToques` atiende todos los botones; el que lleva `data-suena` tiene el suyo. `sonidoDe` elige el de cada cuadro. `suena` espera a que acabe el anterior.
- `morada.ts`: la casa que eliges al mudarte. `verLlegada` calcula la vida recién llegado sin guardarla, para enseñar las casas de allí; `emigrar` con `casa` hace el viaje y luego la elección. `residencia.elige` marca que te han trasladado y falta elegir.
- `visitas.ts`: a quién ver de los tuyos cuando viajas a donde viven. `DecisionPendiente.varias`: lista de la que se puede marcar a más de una persona; el cuadro la enseña con casillas.
- `interfaz/momentos.ts`: `amistad` y `carrera` sacan los cuadros nuevos.
- `casos.ts` con `datos/casos.ts` y `datos/juicios.ts`: un caso al año por oficio.
- `destinos.ts`: teletrabajo (ventaja `remoto`) y traslados. `conserva` guarda la antigüedad mientras dura la mudanza.
- `misiones.ts`: astronauta y espía, con los pasos como decisiones encadenadas.
- `partidas.ts`, `datos/ajedrez.ts`, `datos/poker.ts` y `datos/practico.ts`: las reglas de cada juego, separadas de su pantalla.
- `aparte.ts`: azar propio para lo que ocurre sin el jugador, para no alterar el resto de la vida.
- Todos los datos nuevos son opcionales, así que el guardado sigue en la versión 32.

### Aficiones, arte, música y moda (0.59.0)
- `datos/variantes.ts`: instrumentos, estilos y cinturones. `ocio.niveles` guarda cada variante con la clave `afición:variante`; `ocio.cinturones`, el grado, el dan, la barra y los años.
- `datos/escena.ts`: vocaciones, escalones del artista, discográficas, agencias y marcas. `sistemas/vocacion.ts` da el nivel de cada una y dice si puedes dedicarte; `pintor.ts`, `musico.ts` y `modelo.ts` llevan cada carrera, y `escena.ts` hace la pregunta al llegar a un nivel. Todo está en `datos.escena`.
- Canciones, discos y papeles siguen en `obras.ts`.
- Pantallas en `pantallas/escena/` y `pantallas/actividades/Aficiones.tsx`. `escenas/pinturas.tsx` pinta los cuadros y la galería, con uno por tema.
- El guardado pasa a la versión 33 (`guardado/de32a33.ts`).

## Los deportistas

Cada figura es una hoja en `src/dibujos/deportistas`: arriba, qué zona es cada punto (piel, camiseta, manga, pantalón, medias, detalle o color fijo) y cuánta sombra lleva; abajo, su color o su sitio en la tela. `medidas.json` dice dónde van la cabeza y los pies, en metros. `src/interfaz/cuerpoEntero.ts` la tiñe con la piel del personaje y los colores del club, pinta el escudo y le pone la cabeza; `Deportista.tsx` la enseña sobre el campo.

Para cambiar una postura o añadir un deporte: `docs/disenos-aprobados/deportistas/figuras.mjs`. Después se compila `figura.cs` con el compilador de C# de Windows y se ejecuta `hacer.mjs`, que vuelve a crear las hojas y las medidas.

### Ligas y sueldos (0.60.0)
- Añadir una liga real: `clubes.ts`, `estilos.ts`, `competiciones.ts` (`LIGAS`, `COPAS`, `DESCENSOS`, `SUELDOS_LIGA`), `DE_LIGA` y `DE_PAIS` en `sistemas/deportes.ts` y `LIGAS_FIJAS` en `Deportes.tsx`. Cada club necesita una ciudad que exista en `datos/lugares`.
- `sueldoPro` usa la tabla de la liga en la que juega el club; sin tabla, la fórmula general.
- El guardado pasa a la versión 34 (`guardado/de33a34.ts`), que llama a `anadirLigas`.

### Permisos y material (0.61.0)
- `datos/material.ts` dice qué afición pide permiso, cuál es peligrosa y qué objeto sirve para cada una. `sistemas/material.ts` (sin estado) elige el tuyo, calcula lo que cunde y lo gasta.
- `sistemas/permisos.ts` guarda cada permiso por afición, o por `clases:…` si solo hacía falta para las clases. `faltaPermiso` y `materialPara` los consultan `ocio` y `atleta`.
- `estudios.curso.ultima` es la nota del último curso hecho, aunque se suspendiera.
- El guardado pasa a la versión 35 (`guardado/de34a35.ts`).

### Duelo y depresión (0.62.0)
- `sistemas/duelo.ts`: lo que duele cada muerte (`penaPor`), el duelo y la probabilidad de depresión (`riesgoDepresion`). El duelo se guarda en `animo[protagonista].duelo`, que es opcional: no cambia la versión del guardado.
- `animo` aplica la pena y frena la mejora; `enfermedades` usa `riesgoDepresion` en lugar de la tasa por edad.
