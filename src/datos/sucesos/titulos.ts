import { TITULOS_CANCHA } from './canchas';
/** El título de cada acontecimiento en el que hay que decidir. Uno por línea: `id: Título`. */
const LISTA = `
verdura: Brócoli para cenar
tobogan: El tobogán grande
bici: Sin ruedines
perro-abandonado: Un perro te sigue
jarron: El jarrón roto
abuson: Los que se burlan
tabaco: El primer cigarrillo
guitarra: La guitarra del trastero
fiesta-hora: Cinco minutos más
salto-rocas: El salto
deporte: Dos pisos y sin aire
adoptar-perro: El perro que nadie quiere
ruido-vecino: Música de madrugada
dejar-fumar: El médico frunce el ceño
huerto: Un huerto en el barrio
ayuda-calle: Alguien se desploma
comida-rapida: Cenas de pie
cometa: La cometa enganchada
viaje-tarde: El viaje de tu vida
baston: El bastón
memorias: El cuaderno en blanco
baile: Suena tu canción
p-charco: Un charco enorme
p-juguete: El camión es mío
p-supositorio: Día de vacuna
p-galletas: El estante más alto
p-disfraz: Fiesta de disfraces
p-monstruo: Debajo de la cama
p-bichos: La fila de hormigas
p-dormir-fuera: Primera noche fuera
p-tijeras: Tijeras y pelo
p-abeja: Una abeja en la mano
p-foto: Foto de familia
p-sopa: Algo verde en la sopa
p-ola: La ola y el cubo
p-regalo: El regalo que no era
p-columpio: Cola en el columpio
p-hermano-culpa: ¿Quién ha sido?
i-paga: La hucha está llena
i-nuevo: Alguien nuevo en clase
i-examen-9: Dos puntos de más
i-casa-encantada: La casa vacía
i-pajaro: Un pajarillo en el suelo
i-apodo: El mote
i-campamento: Guardia de noche
i-limonada: Se vende limonada
i-instrumento: La banda del barrio
i-diario-hermano: Un diario abierto
i-ganso: El ganso
i-carrera-sacos: Carrera de sacos
j-exposicion: La mente en blanco
j-rumor: Un rumor falso
j-coche-amigos: Quien conduce ha bebido
j-coche-robado: Un coche que no es suyo
j-tienda-reto: El reto de la tienda
j-piso: Los platos del piso
j-beca-extranjero: Unos meses en otro país
j-protesta: Van a cerrar tu centro
j-paquete-aeropuerto: La bolsa de un desconocido
a-vecina-herencia: Un regalo inesperado
a-cartera-llena: El cajero se equivoca
a-mudanza-amigo: Un quinto sin ascensor
a-soborno: Una firma, nada más
a-atropello: Un golpe en la noche
a-terapia-grupo: Los jueves, para hablar
a-hijo-secreto: Semanas sin ir a clase
a-reunion-clase: Tu antigua clase
a-timo-tejado: Los señores del tejado
a-nieto-escapa: Una mochila en la puerta
a-memorias: El archivo del barrio
a-baile-residencia: Una silla libre
partido-ultimo: El último minuto
partido-final: La final
partido-penalti: El penalti
partido-pelea: Un golpe a escondidas
partido-lesion: Sin cambios
partido-amano: Dinero por perder
partido-capitan: El brazalete
duelo-final: La final del torneo
duelo-trampa: Una bola dudosa
arte-premio: El concurso
fiesta-botella: Se calienta la fiesta
fiesta-algo: «Solo hoy»
compra-bolso: Algo sin pagar
naturaleza-perdido: Se ha hecho de noche
juego-torneo: La última partida
hermano-culpa: La ventana rota
hermano-ayuda: Un mal momento
hijo-mentira: Una mentira gorda
hijo-consejo: Su pareja no te gusta
familia-cena: La cena se calienta
rivalidad-hermano: Las comparaciones
padres-discuten: Vuelven a discutir
hermanastro-cuarto: Compartir cuarto
decision-padres: No le gusta tu camino
hermano-negocio: Un negocio a medias
hermano-reencuentro: El sitio de al lado
suegros-domingo: Visita sin avisar
hijo-estudia-fuera: Quiere irse a estudiar
hijo-puerta: Las cuatro de la mañana
hijo-elige: Ha cambiado de vida
convivencia-tareas: La lavadora
convivencia-callar: Los silencios
celos-tuyos: Alguien del trabajo
pareja-futuro: Hablar del futuro
amigo-plantado: Se te ha olvidado
amigo-secreto-roto: Tu secreto, en otra boca
amigo-pillado: Una mentira por encargo
amigo-favor: «Un par de semanas»
amigo-distancia: Meses sin hablar
amigo-critica: Se ríen a su espalda
enemigo-cruce: Frente a frente
te-piden-salir: ¿Quieres salir conmigo?
pareja-aniversario: Hoy era el aniversario
pareja-boda: De rodillas
ex-mensaje: Un mensaje de madrugada
examen-valor: Delante de todos
constancia: Esta vez sí
dinero-suelo: Una cartera en el suelo
incendio: Humo en el portal
dibujo-concurso: El mural de la plaza
relato-concurso: Esta noche se cierra
copiar: Copiar en el examen
pellas: Saltarse las clases
profe-injusto: Una nota injusta
fiesta-examen: Examen o fiesta
dudas-carrera: ¿Esto es lo tuyo?
error-trabajo: Un error sin testigos
horas-extra: Tres horas más
merito-ajeno: Se ha llevado tu mérito
formacion: Un curso por las tardes
agotamiento: Semanas sin dormir
paro-oferta: Trabajo sin contrato
piso-goteras: La gotera
amigo-pide: Un préstamo entre amigos
viaje-amigos: El viaje de la pandilla
aprender-tarde: Volver a clase
prof-conflicto: No os ponéis de acuerdo
prof-favoritismo: El mejor encargo
prof-rival: Un puesto para dos
prof-ascensor: Quien dirige, en el ascensor
prof-cliente: Un favor fuera de normas
prof-aprendiz: El error de tu equipo
prof-caza: «Solo un café»
prof-charla: Trescientas personas
prof-mal-cuerpo: Mala cara
prof-idea-robada: Demasiado parecido
auto-moroso: El cliente que no paga
mil-novato: La primera semana
pol-invita: Entrar en un partido
pol-fama: Tu nombre en una lista
pol-campana: La campaña del barrio
dep-titular: Un solo sitio
dep-concentracion: Compartir habitación
dep-critica: La bronca
dep-prensa: Rumores de vestuario
dep-racha: No te sale nada
dep-marca: Tu cara en las paradas
dep-escuela: El club de tu infancia
dep-noche: La noche antes
rival-notas: Quién saca más nota
copiar-trabajo: Tu trabajo, con otro nombre
profe-cree: Quédate un momento
quedarse-solo: Alguien come sin compañía
despacho-direccion: Al despacho de dirección
practicas-fuera: Un curso en otra universidad
dudas-estudios: Dudas a mitad de curso
demasiado: «Bien, liado»
chequeo-empresa: Reconocimiento médico
carrito-lleno: Compras de madrugada
padre-medico: Una tos que no se va
volver-a-entrenar: ¿Jugar el sábado?
copa-diaria: Una copa cada noche
beber-aviso: Todos saben por qué
apuesta-partido: La apuesta
movil: Seis horas al día
pastillas: Se acaban las pastillas
despertador: Horas robadas al sueño
veterinario: Tu mascota no come
viaje-pueblo: Una familia os invita
viaje-cartera: Una cartera en la estación
viaje-quedarse: Quedarse un tiempo
vacaciones-discusion: Discusión en vacaciones
vacaciones-hotel: No hay reserva
cena-reencuentro: En la mesa de al lado
cena-ex: Ha entrado tu ex
cena-chef: Sale la cocinera
deporte-ojeador: Una mujer con libreta
deporte-lesion: Un crujido
deporte-carrera: La carrera solidaria
fiesta-importante: Alguien importante
fiesta-pelea: Empujones
fiesta-coche: La vuelta a casa
fiesta-chispa: Toda la noche hablando
fiesta-comentario: Eso no se cuenta
compras-devuelven: Te han cobrado de más
paseo-perdido: ¿Dónde se ha metido?
trabajo-propuesta: Un cliente, aparte
trabajo-problema: Las cuentas no salen
trabajo-merito: ¿De quién fue la idea?
cultura-escenario: Buscan a alguien del público
arte-encargo: Un encargo
arte-derechos: Tu obra y un yogur
monte-perdido: Niebla en el monte
solidario-chico: Un chico brillante
redes-marca: Las sartenes
redes-campana: Una campaña grande
redes-critica: Fuera de contexto
redes-copia: Te han copiado
redes-propone: Publicar a medias
redes-conocido: Un mensaje inesperado
redes-agotado: Siempre pensando en publicar
redes-familia: Una anécdota de más
publicar-reto: El reto de moda
fama-entrevista: En directo
fama-evento: La alfombra
fama-television: Buscan caras conocidas
fama-pelicula: Cara de película
fama-intimidad: Una foto en pijama
fama-interes: Desde que te conocen
desvan-cuadro: El cuadro del desván
viral: Ocho millones de personas
hermano-perdido: Una prueba genética
testigo: Solo tú lo viste
donante: Un riñón
invento: Tu chapuza tiene futuro
refugio: Una familia sin casa
deporte-decision: Dedicarte en serio
trabajo-descubierto: Han encontrado el error
gordo-primos: Primos por todas partes
fama-asociacion: Todos han pensado en ti
fama-rumor: Verdad a medias
crisis-recorte: Bajarse el sueldo
crisis-ganga: Una furgoneta barata
negocio-inversor: Invertir en común
car-caramelo: Uno ahora o dos después
car-habitacion: Tu habitación
car-ultimo: Queda una jugada
car-delegado: La voz de la clase
car-rechazo-juego: No te han elegido
car-fiesta-sola: No conoces a nadie
car-grupo: El trabajo en grupo
car-mirar-movil: Un teléfono en la mesa
car-encargo: Dirigir algo grande
car-vuelo: Vuelo cancelado
car-derrota: Una derrota
car-noticia: Todo va a ir a peor
car-estafa: La llamada del banco
car-idea: Una idea a las tres
car-dinero-amigo: «Sin falta»
car-papeles: La caja de papeles
noticia-barro: Agua en la ciudad
noticia-desalojo: Hay que salir
noticia-epidemia: Quedarse en casa
noticia-manifestacion: Mañana, a la calle
noticia-ia: Una máquina en tu puesto
noticia-refugiados: Han llegado familias
noticia-lejos: No contesta
noticia-normas: Nuevas normas
noticia-negocio: Un reportaje sobre ti
ley-paquete: Una bolsa en tu casa
ley-negocio-raro: Dinero fácil
ley-pelea: Una noche que se tuerce
ley-confusion: No has sido tú
ley-cartera: Una cartera con dinero
ley-robo-casa: La puerta estaba abierta
ley-testigo: Has visto el robo
ley-pasado: Tu condena, en la mesa
del-sospecha: Una pregunta incómoda
del-venganza: Pintura en la puerta
del-amigos: Te están esperando
del-desahogo: No sospecha de ti
del-carta: Una carta sin rencor
del-familia-suya: A gritos en la cola
del-chantaje: El precio del silencio
del-familia-venganza: Han venido a buscarte
del-cartel: Se ofrece recompensa
del-orgullo: Una felicitación rara
del-agentes: Dos agentes en la puerta
del-imagen: Una imagen borrosa
del-inocente: Han detenido a otra persona
del-ingreso: Llaman del banco
del-testigo: La vecina de la ventana
del-insomnio: Las cuatro de la mañana
del-fotos: Un sobre con fotos
del-sillita: El pingüino de atrás
del-imitador: Alguien te copia
del-propuesta: Eres de fiar
del-arreglo: Te pasan la brocha
del-estafados: Se han encontrado
del-documental: Lo tuyo, en la tele
preso-favor: Un favor peligroso
preso-carta: Carta de casa
mili-guardia: Guardia en tu cumpleaños
gemelo-cambio: El cambiazo
gemelo-comparan: Siempre comparándoos
gemelo-separarse: Cada uno por su lado
hijos-gemelos: Nada de ir a juego
m-cumple: Tu cumpleaños
m-de-mayor: ¿Qué quieres ser?
m-excursion: Te has perdido
m-mascota-clase: El hámster de la clase
m-mentira: La piscina que no existe
m-primer-beso: Primer beso
m-suspenso: Un suspenso
m-corte-pelo: El corte de pelo
m-examen-robado: Las preguntas del examen
m-primer-trabajo: La heladería
m-banda: Un grupo en el garaje
m-cita-lluvia: Cena bajo la lluvia
m-quiere-dejarlo: Quiere dejarlo
m-declaracion: Excusas para veros
m-ronquidos: Los ronquidos
m-receta-familia: La receta de la familia
m-brindis: Unas palabras
m-hijo-primer-dia: No se suelta de tu pierna
m-mudanza-padres: Ya no se apaña igual
m-foto-antigua: Dos gotas de agua
m-amigo-boda: La despedida
m-amigo-hospital: En el hospital
m-apuesta-movil: Sin mirar el móvil
m-entrevista-rara: Una llamada extraña
m-jefe-cumple: La colecta
m-ahorros: «No puede fallar»
m-invento-oficina: Una idea que ahorra horas
m-multa: Una multa
m-regalo-caro: En el escaparate
m-dolor-muela: La muela
m-donar-sangre: Donar sangre
m-gimnasio: El gimnasio de enero
m-operacion: Una operación
m-vecina-llaves: En zapatillas y sin llaves
m-apagon: El apagón
m-reforma: Un agujero en la pared
m-globo: Un paseo en globo
m-tren-equivocado: El tren que no era
m-carta-equivocada: Una carta de amor
m-karaoke: Noche de karaoke
m-nieto-tarea: Entrevista para el colegio
m-conducir-mayor: Las llaves del coche
m-amor-tarde: Te guarda el sitio
m-ultimo-viaje: Los veranos de siempre
med-vacuna: El día de la vacuna
med-aparato: Un aparato en los dientes
med-oido: La prueba de oído
med-apendice: Un dolor en el costado
med-alergia: Algo te ha sentado mal
med-lunar: Un lunar distinto
med-sangre: La aguja
med-espalda: La espalda
med-resultados: Los resultados
med-muela: La muela del juicio
med-ensayo: Un tratamiento nuevo
med-memoria: Cinco palabras y un reloj
n-escenario: Al escenario
n-conocer: Una risa en la barra
n-ligue: En mitad de la pista
n-tentacion: Una mirada de más
n-bronca: Un empujón
n-amigo-mal: Ha bebido demasiado
n-vomitona: El suelo se mueve
n-mensaje: Un mensaje a las cuatro
n-video: Encima de una mesa
n-video-vuelve: Aquel vídeo
n-perdido: Los bolsillos vacíos
n-famoso: Una cara conocida
n-negocio: En el reservado
n-cuenta: La cuenta
n-guardia: Sin pulsera
n-ruido: Llaman al timbre
n-trago: Un vaso que no has pedido
n-amanecer: Se encienden las luces
n-conductor: Unas llaves en la mano
r-dentista: La primera visita al dentista
r-diente: Un diente que se mueve
r-disfraces: El concurso de disfraces
r-fosil: Una piedra con dibujo
r-mensaje: Una botella en la orilla
r-ciencias: La feria de ciencias
r-gol: El balón a tus pies
r-foto-clase: La foto de clase
r-bolsillo: El reloj del cajón
r-musica: La caja de música
`;
export const TITULO_SUCESO: Record<string, string> = { ...TITULOS_CANCHA, ...Object.fromEntries(LISTA.trim().split('\n').map((l) => { const i = l.indexOf(': '); return [l.slice(0, i), l.slice(i + 2)]; })) };
