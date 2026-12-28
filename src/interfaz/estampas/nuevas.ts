/** Qué se ve en cada estampa: un objeto, un sitio, un vehículo o una casa, siempre de los mismos dibujos que usa el resto del juego. */
import { casa } from '../../dibujos/casas.mjs';
import { dentro, empieza } from '../../dibujos/cosas.mjs';
import { enser } from '../../dibujos/enseres.mjs';
import { LUCES, pano } from '../../dibujos/joyas.mjs';
import { lugar, type NombreLugar } from '../../dibujos/lugares.mjs';
import { LUCES_VEHICULO, soloVehiculo } from '../escenas/coches';

/** Lo que se pinta, y la parte del lienzo que se ve. */
export interface Pinta { vista: string; hacer: () => string }
const OBJETO = '58 -4 184 184', PANOS = ['#cfdbe3', '#dcd3c6', '#c9d9cf', '#dccfc4', '#d3cfe0', '#e0d6bf'];
const colorDe = (clave: string) => PANOS[[...clave].reduce((n, x) => (n * 31 + x.charCodeAt(0)) % 9973, 7) % PANOS.length]!;
const objeto = (clave: string, hacer: () => string): Pinta => ({ vista: OBJETO, hacer: () => { empieza(); const s = hacer(); return LUCES + pano(colorDe(clave)) + s; } });
/** Un objeto propio de las estampas. */
const e = (nombre: string, color?: string) => objeto(nombre + (color ?? ''), () => enser(nombre, color));
/** Algo que también se vende en las tiendas. */
const c = (forma: string, color: string) => objeto(forma + color, () => dentro(forma, color));
/** Un sitio; `x` es por dónde se recorta. */
const l = (nombre: NombreLugar, x = 70): Pinta => ({ vista: `${x} 0 300 300`, hacer: () => lugar(nombre, 0.6) });
const rodando = (id: string, x = 62, y = 64, k = 0.55) => `${LUCES_VEHICULO}<g transform="translate(${x} ${y}) scale(${k})">${soloVehiculo(id)}</g>`;
const v = (id: string) => objeto(id, () => `<ellipse cx="150" cy="149" rx="84" ry="6" fill="#17110f" opacity=".3"/>` + rodando(id));
/** Un carné, con su vehículo en pequeño. */
const carne = (cual: string, id: string) => objeto(cual, () => enser(cual).replace('<!--v-->', rodando(id, -28, -34, 0.33)));
const k = (id: number, tipo: 'chalet' | 'rural' | 'piso', x = 76): Pinta => ({ vista: `${x} 0 250 250`, hacer: () => casa({ id, tipo, estado: 95 }) });

const AZUL = '#3a63b8', ROJO = '#c1283c', VERDE = '#3f8f63', NEGRO = '#23272e', ORO = '#d9a942', NOGAL = '#8a5433';
export const ESTAMPAS = {
  hucha: e('hucha'), documento: e('documento'), examen: e('examen'), quesito: e('quesito'), globo: c('terraqueo', AZUL), grafica: e('grafica'), chip: e('chip'), edificios: l('ciudad'), rayo: e('torre'), trigo: e('trigo'), banco: e('banco', VERDE), pastillas: e('pastillas'), antena: e('antena'),
  avion: v('dasol-halcon'), barco: v('laguna-dos'), cripto: e('cripto'), paraguas: c('paraguas', ROJO), boleto: e('boleto'), interrogacion: l('concursoPreguntas'), tele: c('televisor', NEGRO), antifaz: e('antifaz'), saco: e('saco'), cajafuerte: e('cajafuerte'), maletin: e('maletin', '#6b4226'), frasco: e('frasco'), puno: e('puno'),
  ventana: e('ventana'), cinta: e('precinto'), cama: e('cama'), palmera: l('playa'), sofa: e('sofa'), huella: e('huella'), calendario: e('calendario'), latido: e('monitor'), gota: e('tubos'), lupa: e('lupa'), radiografia: e('radiografia'), gafas: e('gafas', '#7a3e48'), gafassol: e('gafassol'), adn: e('adn'), charla: e('dialogo'),
  nariz: e('nariz'), oreja: e('oreja'), labios: e('labios'), ojo: e('ojo'), cara: e('facial'), menton: e('barbilla'), silueta: e('silueta'), pelo: e('pelo'), corona: e('corona'), hospital: l('hospital'), cascomilitar: e('cascomilitar'), ancla: e('ancla'), caza: e('caza'), apreton: e('apreton'), monopatin: e('monopatin', ROJO), mochila: c('mochila', ROJO),
  avionpapel: e('avionpapel'), reloj: e('despertador', ROJO), puerta: e('puerta', '#2f6a8a'), rana: e('rana'), campana: e('campana'), barrotes: l('celda'), candado: e('candado'), hotelazo: l('hotel'), estanteria: e('libros', '#7a4aa8'), pizarra: e('pizarra'), bombilla: e('bombilla'), plano: e('plano'), trofeo: e('trofeo'), dado: e('dado', ROJO), billetes: e('billetes'),
  mente: e('mente'), termometro: e('termometro'), tirita: e('tirita'), sobre: e('sobre'), camilla: e('camilla'), toga: e('toga'), fuego: l('hoguera'), sol: l('campo'),
  atletismo: e('zapatilla', ROJO), gimnasio: c('mancuernas', NEGRO), correr: e('zapatilla', AZUL), futbol: c('balon', NEGRO), baloncesto: e('baloncesto'), padel: e('padel'), tenis: e('tenis'), natacion: e('natacion'), ciclismo: v('bici-electrica'), artes: e('kimono', '#c98a4a'), karate: e('kimono', NEGRO), judo: e('kimono', AZUL), jiujitsu: e('kimono', '#7a4aa8'), taekwondo: e('kimono', ROJO),
  boxeo: e('guantes', ROJO), kickboxing: e('guantes', AZUL), muaythai: e('guantes', '#d9a02a'), mma: e('guantines'), lucha: e('malla'), rugby: e('rugby'), voleibol: e('voleibol'), beisbol: e('beisbol'), golf: e('golf'), karts: e('piloto', ROJO), motos: v('ducarti-corsa'), esqui: e('esqui'), yoga: c('esterilla', '#7a4aa8'), baile: e('bailar'), aire: e('bota'), medalla: e('medalla'), silbato: e('silbato'), luna: e('sofa'),
  dardos: e('diana'), fiesta: l('fiesta'), bar: e('cerveza'), encasa: c('vinilos', '#7a4aa8'), cumple: c('tarta', '#f0b6c0'), celebrar: e('brindis'), reunion: l('comedor'), privado: l('bar'), festival: l('escenario'), casino: l('casino'), cine: e('palomitas'), teatro: e('mascaras'), museo: c('cuadro', ORO), concierto: c('electrica', ROJO), opera: e('telon'), monologos: e('micro'), circo: e('carpa'), partido: l('estadio'), carreras: v('voltara-relampago'),
  comidarapida: e('hamburguesa'), economico: e('plato'), cena: l('restaurante'), italiano: e('pasta'), pizza: e('pizza'), japones: e('sushi'), chino: e('ramen'), mexicano: e('taco'), elegante: c('cristaleria', '#dfeef5'), lujo: c('vino', '#24452f'), parque: l('parque'), atracciones: e('noria'), juegos: c('juegomesa', VERDE), voluntariado: e('donativos'), spa: e('velaspa'), escalada: e('escalada'), bolos: e('bolos'), cafe: e('cafe'), cenar: c('velas', '#a3282f'), paseo: l('calle'),
  bolsa: c('cesta', '#b98050'), chef: e('chef'), maleta: e('maleta', AZUL), carpeta: e('carpeta', AZUL), monedas: c('monedas', ORO), botiquin: e('botiquin'), manos: e('manos'), birrete: e('birrete'), engranaje: e('engranaje'), portatil: c('portatil', NEGRO), fabrica: e('fabrica'), casco: e('cascoobra'), llave: e('llave'), camion: e('camion', AZUL), prensa: e('periodico'), balanza: e('balanza'), matraz: e('frasco'), tractor: e('tractor'), placa: e('placa'), ayuntamiento: e('banco', AZUL), boina: e('boina'), urna: e('urna'),
  tijeras: e('tijeras'), guitarra: c('guitarra', '#d9a45c'), paleta: c('pinturas', NOGAL), pluma: c('pluma', NEGRO), martillo: e('martillo'), camara: c('camara', NEGRO), libro: c('libro', '#7a2f3a'), ajedrez: c('ajedrez', '#a8713c'), bocadillos: e('dialogo'), mando: e('mando', AZUL), telescopio: c('telescopio', VERDE), chistera: e('chistera'), robot: e('robot'), atril: l('atril'), puesto: e('puesto'), fogata: l('hoguera', 40), bota: e('bota'), regadera: e('regadera'), pesca: e('pesca'), pajaro: e('pajaro'), paquete: e('paquete'),
  rodillo: e('rodillo'), pan: e('pan'), manzana: e('manzana'), camiseta: c('camiseta', ROJO), ramo: c('flores', AZUL), casa: k(3, 'chalet'), hotel: l('hotel', 30), hotelito: k(12, 'rural'), grua: e('cascoobra'), llaves: e('llaves'), lata: e('pintura'), movil: c('movil', NEGRO), claqueta: e('claqueta'), curriculum: e('curriculum'),
  'golpe-punetazo': e('punetazo'), 'golpe-patada': e('patada'), 'golpe-rodillazo': e('rodillazo'), 'golpe-codazo': e('codazo'), 'golpe-bofetada': e('bofetada'), 'golpe-empujon': e('empujon'),
  'zona-cara': e('zona', 'cara'), 'zona-hombro': e('zona', 'hombro'), 'zona-pecho': e('zona', 'pecho'), 'zona-barriga': e('zona', 'barriga'), 'zona-brazo': e('zona', 'brazo'), 'zona-espalda': e('zona', 'espalda'), 'zona-trasero': e('zona', 'trasero'), 'zona-pierna': e('zona', 'pierna'),
  urbano: v('urbano'), naked: v('naked'), furgoneta: v('furgoneta'), 'furgoneta-electrica': v('furgoneta-electrica'), patinete: v('patinete'), coche: v('berlina'),
  carneB: carne('carneB', 'urbano'), carneA: carne('carneA', 'naked'), carneAM: carne('carneAM', 'scooter'), carneBarco: carne('carneBarco', 'laguna-dos'), carneHelicoptero: carne('carneHelicoptero', 'robson-cuatro'), carneAvion: carne('carneAvion', 'dasol-halcon'),
  surf: e('surf'), patinaje: c('patines', AZUL), torno: e('torno'), coser: e('coser'), mezclas: e('mezclas'), silla: e('silla'),
  electrica: c('electrica', ROJO), piano: c('piano', NOGAL), teclado: c('teclado', NEGRO), bajo: c('bajo', AZUL), bateria: c('bateria', ROJO), violin: c('violin', '#a8562a'), viola: c('violin', '#7a3f1f'), violonchelo: c('chelo', '#a8562a'), contrabajo: c('chelo', '#6b3a1e'), flauta: c('flauta', '#c9d2da'), clarinete: c('clarinete', NEGRO), saxofon: c('saxofon', ORO), trompeta: c('trompeta', ORO), trombon: e('trombon'),
  acordeon: c('acordeon', ROJO), banjo: c('banjo', NOGAL), ukelele: c('ukelele', '#c98a4a'), armonica: c('armonica', ROJO), arpa: c('arpa', ORO), cajon: c('cajon', '#b07a45'), tambor: c('tambor', ROJO), xilofono: c('xilofono', AZUL),
  'cinturon-blanco': e('cinturon', '#e9edf0'), 'cinturon-amarillo': e('cinturon', '#f0c419'), 'cinturon-naranja': e('cinturon', '#ee7f1e'), 'cinturon-verde': e('cinturon', '#2f9a4d'), 'cinturon-azul': e('cinturon', '#2467c9'), 'cinturon-morado': e('cinturon', '#7b3fa8'), 'cinturon-rojo': e('cinturon', '#d2313a'), 'cinturon-marrón': e('cinturon', '#7a4a27'), 'cinturon-negro': e('cinturon', '#23262c'),
  'brazalete-blanco': e('brazalete', '#e9edf0'), 'brazalete-amarillo': e('brazalete', '#f0c419'), 'brazalete-verde': e('brazalete', '#2f9a4d'), 'brazalete-azul': e('brazalete', '#2467c9'), 'brazalete-rojo': e('brazalete', '#d2313a'), 'brazalete-negro': e('brazalete', '#23262c'),
  musica: e('cascos', ROJO), oficina: e('carpeta', '#c98a4a'), caballete: c('lienzo', AZUL),
} satisfies Record<string, Pinta>;
