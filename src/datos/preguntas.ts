import type { Pregunta } from './examenes';

export interface PreguntaTele extends Pregunta { tema: string }
/** Cada tema con sus tres niveles. Una pregunta por línea: texto | buena | mala | mala | mala. */
const TEXTO = `
# Geografía 0
¿En qué continente está Brasil?|América|África|Asia|Europa
¿Cuál es la capital de Italia?|Roma|Milán|Venecia|Nápoles
¿Qué país tiene forma de bota?|Italia|Grecia|Portugal|Croacia
¿En qué país están las pirámides de Guiza?|Egipto|México|Marruecos|Turquía
¿Cuál es la capital de Portugal?|Lisboa|Oporto|Braga|Coímbra
¿Qué desierto ocupa buena parte del norte de África?|El Sáhara|El Gobi|El de Atacama|El Kalahari
¿Qué país tiene más habitantes de los cuatro?|India|Francia|Canadá|Argentina
¿Dónde está la torre Eiffel?|En París|En Londres|En Bruselas|En Berlín
¿Qué mar baña las islas griegas?|El Mediterráneo|El Báltico|El Caribe|El mar del Norte
# Geografía 1
¿Cuál es la capital de Canadá?|Ottawa|Toronto|Montreal|Vancouver
¿Qué país es a la vez isla y continente?|Australia|Islandia|Madagascar|Japón
¿Cuál es la montaña más alta del mundo?|El Everest|El K2|El Aconcagua|El Kilimanjaro
¿Por qué ciudad pasa el Támesis?|Londres|Dublín|Ámsterdam|Edimburgo
¿Qué canal une el Atlántico con el Pacífico?|El de Panamá|El de Suez|El de Corinto|El de la Mancha
¿Cuál es la capital de Turquía?|Ankara|Estambul|Esmirna|Antalya
¿Qué país tiene más husos horarios contando sus territorios?|Francia|Rusia|China|Estados Unidos
¿En qué país está Machu Picchu?|Perú|Bolivia|Ecuador|Colombia
¿Cuál es el país más pequeño del mundo?|El Vaticano|Mónaco|San Marino|Malta
¿Qué estrecho separa España de Marruecos?|El de Gibraltar|El Bósforo|El de Magallanes|El de Bering
# Geografía 2
¿Cuál es la capital de Nueva Zelanda?|Wellington|Auckland|Christchurch|Dunedin
¿Cuál es la capital de Kazajistán?|Astaná|Almaty|Taskent|Bakú
¿Qué país africano está rodeado por completo por Sudáfrica?|Lesoto|Esuatini|Botsuana|Malaui
¿En qué país está la ciudad de Tombuctú?|Malí|Níger|Chad|Senegal
¿Qué río pasa por Bagdad?|El Tigris|El Éufrates|El Jordán|El Indo
¿Cuál es la capital de Birmania?|Naipyidó|Rangún|Mandalay|Vientián
¿Qué mar no tiene costas?|El de los Sargazos|El de Mármara|El de Aral|El de Azov
¿Cuál es la isla más grande del mundo?|Groenlandia|Nueva Guinea|Borneo|Madagascar
¿Qué país tiene la costa más larga?|Canadá|Rusia|Indonesia|Australia
¿Cuál es la capital de Brasil?|Brasilia|Río de Janeiro|São Paulo|Salvador
# Historia 0
¿Quién llegó a América en 1492?|Cristóbal Colón|Marco Polo|Fernando de Magallanes|Vasco da Gama
¿Cómo se llamaban los reyes del antiguo Egipto?|Faraones|Césares|Zares|Sultanes
¿Qué muro cayó en 1989?|El de Berlín|El de Adriano|La Gran Muralla|El de Varsovia
¿Qué llevaban los caballeros medievales para protegerse?|Armadura|Toga|Kimono|Sotana
¿En qué ciudad vivían los emperadores romanos?|En Roma|En Atenas|En Cartago|En Troya
¿Con qué construían los egipcios sus pirámides?|Con piedra|Con madera|Con hierro|Con hielo
¿Cómo se llamaba el barco que chocó con un iceberg en 1912?|Titanic|Lusitania|Mayflower|Santa María
# Historia 1
¿En qué año empezó la Revolución francesa?|1789|1689|1815|1848
¿Quién fue la reina de Egipto que conoció a Julio César?|Cleopatra|Nefertiti|Hatshepsut|Zenobia
¿Qué volcán enterró Pompeya?|El Vesubio|El Etna|El Estrómboli|El Teide
¿Qué civilización construyó Chichén Itzá?|La maya|La inca|La olmeca|La mapuche
¿En qué año terminó la Segunda Guerra Mundial?|1945|1918|1939|1950
¿Qué imperio gobernó Moctezuma?|El azteca|El inca|El maya|El otomano
¿Qué enfermedad arrasó Europa a mediados del siglo XIV?|La peste negra|El cólera|La gripe|La viruela
¿Quién inventó la imprenta de tipos móviles en Europa?|Gutenberg|Galileo|Da Vinci|Newton
¿Qué ruta comercial unía China con Europa?|La de la Seda|La del Ámbar|La de la Sal|La del Té
¿Quién fue la primera mujer en ganar un Nobel?|Marie Curie|Ada Lovelace|Rosalind Franklin|Florence Nightingale
# Historia 2
¿Qué tratado dio fin a la guerra de los Treinta Años?|La paz de Westfalia|El de Versalles|El de Utrecht|El de Tordesillas
¿Qué ciudad se llamó antes Constantinopla?|Estambul|Atenas|Alejandría|Damasco
¿En qué batalla fue derrotado Napoleón para siempre?|Waterloo|Austerlitz|Trafalgar|Borodinó
¿Qué faraón tenía una tumba casi intacta, hallada en 1922?|Tutankamón|Ramsés II|Keops|Akenatón
¿Qué rey inglés tuvo seis esposas?|Enrique VIII|Ricardo III|Jorge III|Carlos I
¿Qué pueblo fundó Cartago?|Los fenicios|Los griegos|Los romanos|Los persas
¿En qué siglo cayó el Imperio romano de Occidente?|En el V|En el III|En el VII|En el IX
¿Quién dirigió la primera vuelta al mundo hasta el final?|Juan Sebastián Elcano|Fernando de Magallanes|Francis Drake|James Cook
¿Qué escritura permitió descifrar la piedra de Rosetta?|La jeroglífica|La cuneiforme|La maya|La rúnica
# Ciencia 0
¿De qué está hecho el hielo?|De agua|De aire|De sal|De arena
¿Qué planeta es el nuestro?|La Tierra|Marte|Júpiter|Venus
¿Qué fuerza hace que las cosas caigan?|La gravedad|El viento|La electricidad|El magnetismo
¿A cuántos grados hierve el agua al nivel del mar?|A 100|A 50|A 80|A 150
¿Qué necesita un imán para atraer algo?|Que tenga hierro|Que sea rojo|Que esté mojado|Que sea redondo
¿Con qué se ven las estrellas de cerca?|Con un telescopio|Con un microscopio|Con un termómetro|Con un periscopio
¿Qué sale cuando mezclas azul y amarillo?|Verde|Morado|Naranja|Marrón
¿Qué gira alrededor de la Tierra?|La Luna|El Sol|Marte|La estrella polar
# Ciencia 1
¿Cuál es el gas más abundante del aire?|El nitrógeno|El oxígeno|El dióxido de carbono|El argón
¿Cuál es el símbolo químico del oro?|Au|Or|Ag|Go
¿Qué planeta es el más grande del sistema solar?|Júpiter|Saturno|Neptuno|La Tierra
¿Quién propuso la teoría de la relatividad?|Albert Einstein|Isaac Newton|Niels Bohr|Nikola Tesla
¿Qué mide un barómetro?|La presión del aire|La lluvia|La humedad|El ruido
¿Qué planeta está más cerca del Sol?|Mercurio|Venus|Marte|La Tierra
¿Qué partícula tiene carga negativa?|El electrón|El protón|El neutrón|El fotón
¿Cómo se llama el paso de sólido a gas sin ser líquido?|Sublimación|Evaporación|Fusión|Condensación
¿Quién propuso la evolución por selección natural?|Charles Darwin|Gregor Mendel|Louis Pasteur|Carlos Linneo
¿Cuánto tarda la luz del Sol en llegar a la Tierra?|Unos ocho minutos|Un segundo|Una hora|Un día
# Ciencia 2
¿Qué elemento tiene el número atómico 1?|El hidrógeno|El helio|El oxígeno|El carbono
¿Qué unidad mide la resistencia eléctrica?|El ohmio|El voltio|El amperio|El vatio
¿Qué científico descubrió la penicilina?|Alexander Fleming|Louis Pasteur|Robert Koch|Edward Jenner
¿Cuál es el planeta más caliente del sistema solar?|Venus|Mercurio|Marte|Júpiter
¿Cuál es el material natural más duro?|El diamante|El cuarzo|El granito|El hierro
¿Qué galaxia grande es la más cercana a la nuestra?|Andrómeda|El Sombrero|El Remolino|El Triángulo
¿Qué significa la «D» del ADN?|Desoxirribonucleico|Doble|Dinámico|Diferencial
¿Qué escala mide la dureza de los minerales?|La de Mohs|La de Richter|La de Beaufort|La de Kelvin
¿Qué partícula lleva la luz?|El fotón|El gluon|El neutrino|El protón
¿Quién formuló las tres leyes del movimiento de los planetas?|Johannes Kepler|Galileo Galilei|Nicolás Copérnico|Tycho Brahe
# Naturaleza 0
¿Qué come sobre todo un panda?|Bambú|Peces|Miel|Hormigas
¿Qué ave no vuela, pero nada muy bien?|El pingüino|El águila|La gaviota|El loro
¿Cómo se llama la cría del caballo?|Potro|Ternero|Cordero|Cachorro
¿Qué animal cambia de color para esconderse?|El camaleón|El caballo|El conejo|El cisne
¿Cuántas patas tiene una araña?|Ocho|Seis|Diez|Cuatro
¿De qué animal sale la lana?|De la oveja|Del cerdo|De la gallina|Del pato
¿En qué se convierte una oruga?|En mariposa|En araña|En lombriz|En escarabajo
¿Qué animal es el rey de la selva, según se dice?|El león|El tigre|El gorila|El oso
# Naturaleza 1
¿Cuál es el animal más grande del mundo?|La ballena azul|El elefante africano|El tiburón ballena|La jirafa
¿Cuál es el animal terrestre más rápido?|El guepardo|El león|El galgo|La gacela
¿Qué mamífero puede volar de verdad?|El murciélago|La ardilla voladora|El colugo|El canguro
¿Dónde viven los osos polares?|En el Ártico|En la Antártida|En los Andes|En Siberia central
¿Qué insecto se ilumina de noche?|La luciérnaga|La libélula|El grillo|La polilla
¿De qué árbol sale la bellota?|De la encina|Del pino|Del olivo|Del abeto
¿Cómo se llama un grupo de lobos?|Manada|Bandada|Enjambre|Banco
¿Qué comen los koalas?|Hojas de eucalipto|Bambú|Fruta madura|Insectos
¿Cómo duermen los delfines?|Con medio cerebro cada vez|Colgados de las algas|No duermen nunca|Enterrados en la arena
# Naturaleza 2
¿Qué animal pone huevos y es mamífero?|El ornitorrinco|El canguro|El armadillo|El castor
¿De qué color es la piel del oso polar bajo el pelo?|Negra|Blanca|Rosa|Gris
¿Cuál es el ave más grande que existe?|El avestruz|El cóndor|El albatros|El emú
¿Qué árbol es el más alto del mundo?|La secuoya roja|El baobab|El eucalipto azul|El cedro del Líbano
¿Cómo se llama la ciencia que estudia los insectos?|Entomología|Ornitología|Etología|Ictiología
¿Cuántas cámaras tiene el estómago de una vaca?|Cuatro|Una|Dos|Siete
¿Qué pez es famoso porque el macho lleva los huevos?|El caballito de mar|El salmón|El atún|El pez globo
¿Qué felino no puede esconder del todo las uñas?|El guepardo|El lince|El puma|El leopardo
¿Qué animal tiene la gestación más larga entre los terrestres?|El elefante|El rinoceronte|La jirafa|El camello
# Cuerpo humano 0
¿Con qué se oye?|Con los oídos|Con la nariz|Con la lengua|Con los ojos
¿Cuántos dedos tenemos entre las dos manos?|Diez|Ocho|Doce|Veinte
¿Qué protege el cráneo?|El cerebro|El corazón|Los pulmones|El estómago
¿Qué líquido rojo circula por las venas?|La sangre|La saliva|El sudor|La bilis
¿Dónde está la rótula?|En la rodilla|En el codo|En el hombro|En el tobillo
¿Con qué respiramos?|Con los pulmones|Con el hígado|Con los riñones|Con el bazo
# Cuerpo humano 1
¿Cuál es el órgano más grande del cuerpo?|La piel|El hígado|El intestino|El cerebro
¿Cuántos dientes tiene normalmente una persona adulta?|32|28|24|36
¿Qué hueso es el más largo?|El fémur|La tibia|El húmero|El radio
¿Qué grupo sanguíneo puede donar glóbulos rojos a casi todo el mundo?|0 negativo|AB positivo|A positivo|B negativo
¿Qué filtran los riñones?|La sangre|El aire|La comida|La grasa
¿Qué órgano produce la insulina?|El páncreas|El hígado|El bazo|La vesícula
¿Cómo se llaman los vasos que salen del corazón?|Arterias|Venas|Capilares|Nervios
¿Qué parte del ojo le da su color?|El iris|La córnea|La retina|El cristalino
# Cuerpo humano 2
¿Cuántas vértebras cervicales tenemos?|Siete|Cinco|Doce|Nueve
¿Dónde están los músculos gemelos?|En la pantorrilla|En el antebrazo|En la espalda|En el cuello
¿Qué células defienden el cuerpo de las infecciones?|Los glóbulos blancos|Los glóbulos rojos|Las plaquetas|Las neuronas
¿Cuál es el único hueso que no se une a ningún otro?|El hioides|El coxis|El vómer|La clavícula
¿Qué glándula está en la base del cerebro?|La hipófisis|El tiroides|El timo|La suprarrenal
¿Cómo se llama la articulación del hombro con el brazo?|Glenohumeral|Coxofemoral|Radiocarpiana|Temporomandibular
¿Qué sustancia da color a la piel?|La melanina|La queratina|El colágeno|La hemoglobina
# Arte 0
¿Quién pintó la «Mona Lisa»?|Leonardo da Vinci|Pablo Picasso|Francisco de Goya|Diego Velázquez
¿Con qué trabaja un escultor?|Con piedra, madera o barro|Con partituras|Con telas y botones|Con harina
¿Cómo se llama un cuadro que uno pinta de sí mismo?|Autorretrato|Bodegón|Paisaje|Boceto
¿Dónde se exponen los cuadros famosos?|En un museo|En un taller mecánico|En una farmacia|En una biblioteca
¿Cuáles son los tres colores primarios de toda la vida?|Rojo, amarillo y azul|Verde, rosa y gris|Blanco, negro y rojo|Naranja, verde y morado
¿Qué artista se cortó parte de una oreja?|Van Gogh|Picasso|Dalí|Monet
# Arte 1
¿Quién pintó «Las meninas»?|Diego Velázquez|El Greco|Murillo|Zurbarán
¿Quién pintó el «Guernica»?|Pablo Picasso|Joan Miró|Salvador Dalí|Juan Gris
¿Qué pintor es famoso por sus relojes derretidos?|Salvador Dalí|René Magritte|Max Ernst|Paul Klee
¿Quién esculpió el «David» de mármol de Florencia?|Miguel Ángel|Donatello|Bernini|Rodin
¿Qué arquitecto empezó a construir la Sagrada Familia y le dio su aspecto?|Antoni Gaudí|Le Corbusier|Santiago Calatrava|Rafael Moneo
¿Qué pintora mexicana es famosa por sus autorretratos?|Frida Kahlo|Remedios Varo|Tamara de Lempicka|Leonora Carrington
¿En qué ciudad está el museo del Louvre?|En París|En Londres|En Madrid|En Viena
¿Quién pintó «El grito»?|Edvard Munch|Gustav Klimt|Egon Schiele|Paul Gauguin
¿Quién esculpió «El pensador»?|Auguste Rodin|Constantin Brancusi|Alberto Giacometti|Henry Moore
# Arte 2
¿Quién pintó «El beso», lleno de dorados?|Gustav Klimt|Egon Schiele|Alfons Mucha|Edvard Munch
¿Quién pintó «La joven de la perla»?|Johannes Vermeer|Rembrandt|Frans Hals|Jan van Eyck
¿Qué movimiento fundó Claude Monet con otros pintores?|El impresionismo|El cubismo|El surrealismo|El romanticismo
¿Quién pintó «El jardín de las delicias»?|El Bosco|Brueghel el Viejo|Durero|Tiziano
¿Qué técnica pinta sobre yeso todavía húmedo?|El fresco|El óleo|La acuarela|El grabado
¿Quién pintó «El nacimiento de Venus»?|Botticelli|Rafael|Tiziano|Caravaggio
¿Quién pintó la «Ronda de noche»?|Rembrandt|Vermeer|Rubens|Van Dyck
¿Qué estilo tiene la catedral de Notre Dame de París?|Gótico|Barroco|Románico|Neoclásico
# Música 0
¿Cuántas teclas blancas y negras tiene más o menos un piano?|88|40|150|24
¿Cuántas notas hay de do a si?|Siete|Cinco|Diez|Doce
¿Con qué se toca un violín?|Con un arco|Con baquetas|Con una púa|Con un martillo
¿Quién dirige una orquesta?|Quien lleva la batuta|Quien toca el piano|Quien vende las entradas|Quien toca el bombo
¿Qué instrumento tiene pedales, bombo y platillos?|La batería|El arpa|La flauta|El violonchelo
¿Qué grupo de Liverpool cantaba «Yellow Submarine»?|The Beatles|The Rolling Stones|Queen|ABBA
# Música 1
¿Qué compositor siguió escribiendo música cuando se quedó sordo?|Beethoven|Mozart|Chopin|Verdi
¿De qué país es el grupo ABBA?|Suecia|Noruega|Dinamarca|Países Bajos
¿Quién compuso «La flauta mágica»?|Mozart|Verdi|Wagner|Rossini
¿Dónde nació el tango?|En el Río de la Plata|En Andalucía|En Cuba|En Nápoles
¿A qué familia pertenece el saxofón?|A la de viento madera|A la de viento metal|A la de cuerda|A la de percusión
¿Quién cantaba en Queen?|Freddie Mercury|David Bowie|Mick Jagger|Elton John
¿Cuántas líneas tiene un pentagrama?|Cinco|Cuatro|Seis|Siete
¿En qué ciudad nació el jazz?|En Nueva Orleans|En Chicago|En Nueva York|En Memphis
# Música 2
¿Quién compuso «El anillo del nibelungo»?|Richard Wagner|Richard Strauss|Gustav Mahler|Franz Liszt
¿Quién compuso el «Bolero» que repite la misma melodía?|Maurice Ravel|Claude Debussy|Erik Satie|Georges Bizet
¿Qué ópera cuenta la historia de una cigarrera de Sevilla?|«Carmen»|«Tosca»|«Aida»|«Norma»
¿Cuántas sinfonías completó Beethoven?|Nueve|Siete|Doce|Cuarenta y una
¿Quién compuso «El lago de los cisnes»?|Chaikovski|Stravinski|Prokófiev|Rimski-Kórsakov
¿Qué indica «allegro» en una partitura?|Que se toca rápido|Que se toca muy flojo|Que se repite|Que canta un coro
¿Qué instrumento tocaba Louis Armstrong?|La trompeta|El piano|El saxofón|El contrabajo
¿Quién compuso el «Concierto de Aranjuez»?|Joaquín Rodrigo|Manuel de Falla|Isaac Albéniz|Enrique Granados
# Literatura 0
¿Quién robaba a los ricos para dárselo a los pobres?|Robin Hood|Simbad|Peter Pan|Gulliver
¿Qué perdió Cenicienta en el baile?|Un zapato|Un anillo|Un guante|Un pendiente
¿A quién le crece la nariz cuando miente?|A Pinocho|A Pulgarcito|A Peter Pan|A Aladino
¿Quién escribió «Romeo y Julieta»?|William Shakespeare|Charles Dickens|Oscar Wilde|Molière
¿Contra qué lucha don Quijote creyendo que son gigantes?|Contra molinos|Contra árboles|Contra torres|Contra barcos
¿Cuántos enanitos viven en la casa de Blancanieves?|Siete|Seis|Ocho|Doce
¿Qué animal se comió a la abuela de Caperucita?|El lobo|El oso|El zorro|El león
# Literatura 1
¿Quién escribió «Cien años de soledad»?|Gabriel García Márquez|Mario Vargas Llosa|Julio Cortázar|Pablo Neruda
¿Quién escribió «El principito»?|Antoine de Saint-Exupéry|Julio Verne|Albert Camus|Victor Hugo
¿Quién creó a Sherlock Holmes?|Arthur Conan Doyle|Agatha Christie|Edgar Allan Poe|G. K. Chesterton
¿Quién escribió «La vuelta al mundo en ochenta días»?|Julio Verne|Emilio Salgari|H. G. Wells|Alejandro Dumas
¿Quién escribió «La casa de Bernarda Alba»?|Federico García Lorca|Antonio Machado|Ramón del Valle-Inclán|Miguel Mihura
¿Cómo se llama la ballena que persigue el capitán Ahab?|Moby Dick|Nautilus|Leviatán|Pequod
¿Quién escribió «Orgullo y prejuicio»?|Jane Austen|Emily Brontë|Virginia Woolf|George Eliot
¿En qué obra dice un príncipe «ser o no ser»?|En «Hamlet»|En «Macbeth»|En «Otelo»|En «El rey Lear»
¿Quién escribió «Drácula»?|Bram Stoker|Mary Shelley|Robert L. Stevenson|Oscar Wilde
# Literatura 2
¿Quién escribió «La metamorfosis», con Gregorio Samsa?|Franz Kafka|Thomas Mann|Hermann Hesse|Stefan Zweig
¿Quién escribió «Crimen y castigo»?|Fiódor Dostoievski|León Tolstói|Antón Chéjov|Nikolái Gógol
¿Quién escribió «La Regenta»?|Leopoldo Alas, Clarín|Benito Pérez Galdós|Emilia Pardo Bazán|Juan Valera
¿Quién guía a Dante por el infierno en la «Divina comedia»?|Virgilio|Homero|Ovidio|Petrarca
¿Qué autora escribió «Al faro»?|Virginia Woolf|Sylvia Plath|Doris Lessing|Katherine Mansfield
¿Quién escribió «Rayuela»?|Julio Cortázar|Jorge Luis Borges|Ernesto Sabato|Adolfo Bioy Casares
¿Cuántos versos tiene un soneto?|Catorce|Doce|Diez|Dieciséis
¿Quién escribió «En busca del tiempo perdido»?|Marcel Proust|Gustave Flaubert|Émile Zola|André Gide
# Deporte 0
¿Cuántos jugadores tiene un equipo de fútbol en el campo?|Once|Diez|Nueve|Doce
¿Con qué se juega al tenis?|Con una raqueta|Con un bate|Con un palo|Con un taco
¿Cada cuántos años son los Juegos Olímpicos de verano?|Cada cuatro|Cada dos|Cada cinco|Cada año
¿Qué se usa para nadar más rápido en los pies?|Aletas|Patines|Raquetas|Botas
¿De qué color es la medalla de quien gana?|De oro|De plata|De bronce|De cobre
¿En qué deporte se encesta?|En el baloncesto|En el balonmano|En el rugby|En el voleibol
# Deporte 1
¿Cuántos anillos tiene la bandera olímpica?|Cinco|Cuatro|Seis|Siete
¿Cuántos kilómetros, más o menos, tiene una maratón?|42|36|50|21
¿En qué deporte se hace un «home run»?|En el béisbol|En el críquet|En el golf|En el hockey
¿Cuántos puntos vale un triple en baloncesto?|Tres|Dos|Uno|Cuatro
¿De qué color es el maillot de quien va líder en el Tour?|Amarillo|Rosa|Verde|Rojo
¿Cuántos jugadores tiene un equipo de voleibol en pista?|Seis|Cinco|Siete|Ocho
¿En qué superficie se juega Roland Garros?|En tierra batida|En hierba|En pista rápida|En moqueta
¿Dónde nació el judo?|En Japón|En China|En Corea|En Tailandia
# Deporte 2
¿Dónde se celebraron los primeros Juegos Olímpicos modernos?|En Atenas|En París|En Londres|En Roma
¿Cuántas pruebas tiene un decatlón?|Diez|Siete|Cinco|Doce
¿Cómo se llama quedar un golpe por debajo del par en golf?|Birdie|Eagle|Bogey|Albatros
¿Cuántos jugadores tiene un equipo de rugby a quince en el campo, contando todos?|Quince|Trece|Once|Dieciocho
¿Qué país ganó el primer Mundial de fútbol, en 1930?|Uruguay|Argentina|Brasil|Italia
¿Qué arma de esgrima solo puntúa con la punta y en todo el cuerpo?|La espada|El florete|El sable|El estoque
¿Cuántos bolos hay que tirar para hacer un pleno?|Diez|Nueve|Doce|Ocho
# Cine y televisión 0
¿Qué animal es Dumbo?|Un elefante|Un ratón|Un perro|Un ciervo
¿De qué color son los pitufos?|Azules|Verdes|Rojos|Amarillos
¿Dónde vive Bob Esponja?|En una piña|En un castillo|En un árbol|En un barco
¿Qué se lleva a la boca quien va al cine, casi siempre?|Palomitas|Lentejas|Sopa|Turrón
¿Qué animal es Simba, de «El rey león»?|Un león|Un tigre|Un guepardo|Un jabalí
¿Qué animal era King Kong?|Un gorila|Un oso|Un dinosaurio|Un tigre
¿Qué estatuilla dorada se entrega en Hollywood?|El Óscar|El León|La Palma|El Oso
# Cine y televisión 1
¿Quién dirigió «Psicosis»?|Alfred Hitchcock|Stanley Kubrick|Orson Welles|Billy Wilder
¿En qué película sale un barco y una canción de Céline Dion?|En «Titanic»|En «Náufrago»|En «Tiburón»|En «Piratas del Caribe»
¿Quién dirigió «E. T.»?|Steven Spielberg|George Lucas|James Cameron|Ridley Scott
¿Qué actor del cine mudo llevaba bombín y bastón?|Charles Chaplin|Buster Keaton|Harold Lloyd|Oliver Hardy
¿En qué festival se entrega la Palma de Oro?|En Cannes|En Venecia|En Berlín|En San Sebastián
¿De qué color es la pastilla que toma Neo en «Matrix»?|Roja|Azul|Verde|Blanca
¿Quién dirigió «Mujeres al borde de un ataque de nervios»?|Pedro Almodóvar|Luis García Berlanga|Carlos Saura|Fernando Trueba
¿A qué saga pertenece Darth Vader?|«La guerra de las galaxias»|«Star Trek»|«Alien»|«Dune»
# Cine y televisión 2
¿Quién dirigió «Ciudadano Kane»?|Orson Welles|John Ford|Frank Capra|Howard Hawks
¿Qué hermanos proyectaron una de las primeras películas en 1895?|Los Lumière|Los Marx|Los Wright|Los Grimm
¿Quién dirigió «Un perro andaluz» con ideas de Dalí?|Luis Buñuel|Jean Cocteau|Man Ray|Federico Fellini
¿Quién dirigió «Los siete samuráis»?|Akira Kurosawa|Yasujiro Ozu|Hayao Miyazaki|Kenji Mizoguchi
¿Quién dirigió «La dolce vita»?|Federico Fellini|Vittorio De Sica|Luchino Visconti|Roberto Rossellini
¿Quién compuso la música de «El bueno, el feo y el malo»?|Ennio Morricone|Nino Rota|John Williams|Henry Mancini
¿En qué ciudad ocurre «Casablanca»?|En Casablanca|En Tánger|En El Cairo|En Argel
# Cocina 0
¿Qué lleva siempre una tortilla francesa?|Huevo|Patata|Arroz|Pan
¿De qué fruta sale el vino?|De la uva|De la manzana|De la naranja|De la ciruela
¿Con qué se hace el pan?|Con harina|Con azúcar|Con patata|Con queso
¿De qué país es la pizza?|Italia|Francia|Grecia|Suiza
¿Qué ingrediente hace llorar al cortarlo?|La cebolla|El pepino|El tomate|La lechuga
¿Qué se saca de la aceituna?|Aceite|Vinagre|Mostaza|Azúcar
¿Qué lleva el guacamole?|Aguacate|Berenjena|Calabaza|Remolacha
# Cocina 1
¿Qué legumbre es la base del humus?|El garbanzo|La lenteja|La alubia|La soja
¿Con qué cereal se hace la polenta?|Con maíz|Con trigo|Con arroz|Con avena
¿Qué especia da el color amarillo a la paella?|El azafrán|La canela|El comino|El clavo
¿De qué leche es la mozzarella tradicional de Campania?|De búfala|De cabra|De oveja|De yegua
¿Cómo se llama cocinar con agua sin que hierva, a temperatura muy controlada y en bolsa?|Al vacío|A la brasa|Al vapor|Salteado
¿De qué país es originario el cuscús?|De la zona del Magreb|De Japón|De Suecia|De México
¿Qué fruta seca es una ciruela pasa?|Una ciruela|Una uva|Un higo|Un albaricoque
¿Con qué se hace el tofu?|Con soja|Con arroz|Con leche|Con huevo
# Cocina 2
¿Cuál es la especia más cara por su peso?|El azafrán|La vainilla|El cardamomo|La nuez moscada
¿De qué planta sale la vainilla?|De una orquídea|De un cactus|De una palmera|De un rosal
¿Qué salsa lleva yema, mantequilla y limón?|La holandesa|La bechamel|La velouté|La española
¿De qué pescado sale el caviar más famoso?|Del esturión|Del salmón|De la trucha|Del bacalao
¿Qué unidad mide el picante?|La Scoville|La Richter|La Baumé|La Brix
¿Qué se le hace a una carne «al punto»?|Se deja rosada por dentro|Se hierve|Se sirve cruda|Se quema por fuera
¿Qué queso azul es francés y de leche de oveja?|El roquefort|El gorgonzola|El stilton|El cabrales
# Lengua 0
¿Cuántas letras tiene la palabra «casa»?|Cuatro|Tres|Cinco|Seis
¿Cuál es lo contrario de «frío»?|Caliente|Mojado|Oscuro|Blando
¿Qué letra va después de la P en español?|La Q|La R|La O|La S
¿Qué signo cierra una pregunta?|?|!|;|:
¿Cómo se dice «gracias» en inglés?|Thank you|Please|Good morning|Sorry
¿Cuántas vocales hay en español?|Cinco|Seis|Cuatro|Siete
# Lengua 1
¿Qué idioma se habla en Brasil?|Portugués|Español|Francés|Italiano
¿Cómo se llama una palabra que se lee igual al revés?|Palíndromo|Sinónimo|Anagrama|Acrónimo
¿Qué idioma tiene más hablantes nativos?|El chino mandarín|El inglés|El árabe|El francés
¿Cómo se dice «hola» en italiano?|Ciao|Hallo|Hej|Olá
¿Qué palabra es esdrújula?|Pájaro|Camión|Mesa|Reloj
¿De qué lengua viene el español?|Del latín|Del griego|Del árabe|Del celta
¿Qué alfabeto usa el ruso?|El cirílico|El latino|El griego|El hebreo
# Lengua 2
¿De qué lengua viene la palabra «almohada»?|Del árabe|Del vasco|Del griego|Del alemán
¿Qué lengua de Europa no tiene ningún pariente vivo conocido?|El euskera|El húngaro|El gaélico|El finés
¿Cómo se llama un sonido imitado con una palabra, como «tictac»?|Onomatopeya|Metáfora|Hipérbole|Anáfora
¿Qué es un neologismo?|Una palabra nueva|Una palabra muy larga|Un insulto antiguo|Un error de imprenta
¿De qué lengua viene la palabra «robot»?|Del checo|Del inglés|Del japonés|Del ruso
¿Cuántos casos tiene el latín clásico, contando el vocativo?|Seis|Cuatro|Ocho|Tres
¿De qué lengua viene la palabra «chocolate»?|Del náhuatl|Del quechua|Del guaraní|Del maya yucateco
# Matemáticas 0
¿Cuánto es siete por ocho?|56|54|48|63
¿Cuál es la mitad de cien?|50|25|40|60
¿Cuántos lados tiene un triángulo?|Tres|Cuatro|Cinco|Dos
¿Cuántas unidades hay en una docena?|Doce|Diez|Quince|Veinte
¿Cuánto es la cuarta parte de ochenta?|20|40|25|16
¿Qué figura no tiene esquinas?|El círculo|El cuadrado|El rombo|El trapecio
# Matemáticas 1
¿Cuánto suman los ángulos de un triángulo?|180 grados|90 grados|360 grados|270 grados
¿Cuál es la raíz cuadrada de 144?|12|14|11|16
¿Cuánto es el 15 % de 200?|30|15|20|45
¿Cuál es el único número primo par?|El 2|El 4|El 6|No hay ninguno
¿Cuántos ceros tiene un millón?|Seis|Cinco|Siete|Nueve
¿Cómo se llama un polígono de ocho lados?|Octógono|Heptágono|Decágono|Eneágono
¿Cuánto es dos elevado a diez?|1024|512|1000|2048
# Matemáticas 2
¿Cuáles son las primeras cifras de pi?|3,1415|3,1514|3,4115|3,1451
¿Qué número romano es MCMXC?|1990|1890|2010|1960
¿Cuál es el siguiente de la serie 1, 1, 2, 3, 5, 8…?|13|11|12|16
¿Cuántas caras tiene un icosaedro?|Veinte|Doce|Ocho|Treinta
¿Cómo se llama el lado más largo de un triángulo rectángulo?|Hipotenusa|Cateto|Mediana|Bisectriz
¿Cuánto suman los números del 1 al 100?|5050|5000|1010|10.100
¿A qué número se acerca la proporción áurea?|1,618|1,414|2,718|1,732
# Mitología 0
¿Quién lleva regalos en trineo en Navidad, según el cuento?|Papá Noel|El Ratoncito Pérez|El hombre del saco|Merlín
¿Qué echan por la boca los dragones de los cuentos?|Fuego|Agua|Miel|Flores
¿Qué tiene un unicornio en la frente?|Un cuerno|Una estrella|Un ojo|Una corona
¿Con qué dispara Cupido?|Con un arco|Con una honda|Con un cañón|Con una espada
¿Qué tienen las sirenas en vez de piernas?|Cola de pez|Alas|Tentáculos|Ruedas
# Mitología 1
¿Quién es el dios griego de los mares?|Poseidón|Hades|Apolo|Ares
¿Qué dios nórdico lleva un martillo?|Thor|Odín|Loki|Balder
¿Qué tenía Medusa en la cabeza?|Serpientes|Cuernos|Fuego|Plumas
¿Qué animal metieron los griegos en Troya?|Un caballo de madera|Un toro de bronce|Un elefante|Un león de piedra
¿Quién es la diosa romana del amor?|Venus|Minerva|Juno|Diana
¿Cuál era el punto débil de Aquiles?|El talón|El codo|La nuca|El corazón
¿En qué monte vivían los dioses griegos?|En el Olimpo|En el Parnaso|En el Etna|En el Ida
# Mitología 2
¿Quién encontró la salida del laberinto con un hilo?|Teseo|Perseo|Jasón|Ulises
¿Qué dios egipcio tiene cabeza de chacal?|Anubis|Horus|Ra|Seth
¿Cómo se llama el perro de tres cabezas del inframundo?|Cerbero|Argos|Fenrir|Ortro
¿Quién tejía de día y destejía de noche esperando a Ulises?|Penélope|Circe|Calipso|Helena
¿Cuántos trabajos tuvo que hacer Hércules?|Doce|Diez|Siete|Veinte
¿Cómo se llama el árbol de la vida nórdico?|Yggdrasil|Valhalla|Bifröst|Asgard
¿Quién robó el fuego a los dioses?|Prometeo|Sísifo|Tántalo|Ícaro
# Tecnología 0
¿Qué se usa para mover la flecha en la pantalla?|El ratón|La impresora|El altavoz|La batería
¿Qué aparato hace fotos?|La cámara|La radio|La nevera|El ventilador
¿Qué necesita un móvil cada poco?|Cargarse|Regarse|Afinarse|Lavarse con jabón
¿Dónde se escribe una dirección que empieza por www?|En el navegador|En la calculadora|En la agenda|En el despertador
¿Qué guarda la comida fría?|La nevera|El horno|La tostadora|La plancha
# Tecnología 1
¿Quién perfeccionó la bombilla y fundó una compañía eléctrica con su nombre?|Thomas Edison|Alexander Graham Bell|Guglielmo Marconi|James Watt
¿Qué hermanos volaron por primera vez con un avión a motor?|Los Wright|Los Montgolfier|Los Lumière|Los Grimm
¿Cuántos bits tiene un byte?|Ocho|Diez|Dieciséis|Cuatro
¿Qué máquina mejoró James Watt?|La de vapor|La de escribir|La de coser|La de fotos
¿Para qué sirve el wifi?|Para conectarse sin cables|Para cargar la batería|Para hacer fotos|Para enfriar el ordenador
¿Qué país puso en órbita el primer satélite?|La Unión Soviética|Estados Unidos|Francia|China
# Tecnología 2
¿Cómo se llamó el primer satélite artificial?|Sputnik|Apolo|Explorer|Vostok
¿Quién fue la primera persona en viajar al espacio?|Yuri Gagarin|Neil Armstrong|John Glenn|Valentina Tereshkova
¿Quién ideó la World Wide Web?|Tim Berners-Lee|Alan Turing|Ada Lovelace|Vint Cerf
¿Quién descifró códigos en Bletchley Park y da nombre a una prueba de máquinas?|Alan Turing|John von Neumann|Claude Shannon|Charles Babbage
¿Qué material es la base de casi todos los chips?|El silicio|El cobre|El plomo|El grafito
¿Qué inventó Johannes Gutenberg a la vez que la prensa, para imprimir?|Los tipos móviles de metal|El papel|La tinta china|El lápiz
`;
/** De fáciles a difíciles. */
export const POR_NIVEL: PreguntaTele[][] = [[], [], []];
{
  let tema = '', nivel = 0;
  for (const l of TEXTO.trim().split('\n')) {
    if (l.startsWith('# ')) { nivel = Number(l.at(-1)); tema = l.slice(2, -2); continue; }
    const [texto, buena, ...otras] = l.split('|') as [string, string, string, string, string];
    POR_NIVEL[nivel]!.push({ texto, opciones: [buena, ...otras], tema });
  }
}
