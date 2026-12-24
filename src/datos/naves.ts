/** Barcos, helicópteros y aviones. Marcas y modelos inventados, como los de los coches. */
import type { ClaseVehiculo, Fila } from './vehiculos';

export type MarcaNave =
  | 'Airbal' | 'Astil' | 'Augustia' | 'Azimar' | 'Baylor' | 'Belmar' | 'Bencraft' | 'Beneta' | 'Benetia' | 'Bombardel' | 'Boreal' | 'Bostoner' | 'Canalia' | 'Cesnia' | 'Cirral' | 'Cristal Marina' | 'Dasol' | 'Diamar' | 'Duglas'
  | 'Embrasur' | 'Estirman' | 'Extrel' | 'Feadmar' | 'Ferrati' | 'Golfstrom' | 'Grobel' | 'Guimbra' | 'Halberg' | 'Havilan' | 'Ikono' | 'Jeanval' | 'Laguna' | 'Lirjet' | 'Lurgen' | 'Magnia' | 'Marlano' | 'Oceania' | 'Perinea'
  | 'Pilatos' | 'Pipero' | 'Pipistral' | 'Prinsea' | 'Quiksil' | 'Rivara' | 'Robson' | 'Sidur' | 'Sikorna' | 'Solmarine' | 'Soquet' | 'Tecnal' | 'Walia' | 'Zodiar';

export const CLASES_BARCO = ['Motos de agua', 'Lanchas', 'Pesca y paseo', 'Veleros', 'Yates', 'Megayates', 'Barcos clásicos'] as const;
export const CLASES_HELICOPTERO = ['Helicópteros ligeros', 'Helicópteros grandes'] as const;
export const CLASES_AVION = ['Ultraligeros', 'Avionetas', 'Hidroaviones', 'Turbohélices', 'Reactores privados', 'Aviones clásicos'] as const;

/** El gasto de cada año ya incluye el amarre o el hangar y, en los grandes, la tripulación. */
export const NAVES: [ClaseVehiculo, Fila[]][] = [
  ['Motos de agua', [
    ['yamura-ola', 'Yamura', 'Ola', 'Moto de agua ligera', 9500, 520, 0.84, 6],
    ['kawaru-marea', 'Kawaru', 'Marea', 'Moto de agua deportiva', 14_800, 760, 0.76, 7],
    ['sidur-tornado', 'Sidur', 'Tornado', 'Moto de agua de tres plazas', 19_900, 880, 0.79, 8],
    ['sidur-chispa', 'Sidur', 'Chispa', 'Moto de agua eléctrica', 22_500, 340, 0.85, 7],
  ]],
  ['Lanchas', [
    ['zodiar-mini', 'Zodiar', 'Mini', 'Neumática pequeña con remos', 650, 25, 0.8, 3, { carnet: null }],
    ['zodiar-costa', 'Zodiar', 'Costa', 'Neumática con motor', 16_500, 1100, 0.82, 6],
    ['bostoner-bahia', 'Bostoner', 'Bahía', 'Lancha abierta', 29_500, 1900, 0.86, 7],
    ['baylor-verano', 'Baylor', 'Verano', 'Lancha familiar', 43_000, 2500, 0.8, 8],
    ['baylor-esqui', 'Baylor', 'Estela', 'Lancha para esquí acuático', 82_000, 4100, 0.82, 9],
    ['marlano-flecha', 'Marlano', 'Flecha', 'Lancha de carreras', 215_000, 13_500, 0.62, 12],
  ]],
  ['Pesca y paseo', [
    ['astil-ribera', 'Astil', 'Ribera', 'Barca de remos', 900, 20, 0.9, 3, { carnet: null }],
    ['jeanval-merlu', 'Jeanval', 'Merlú', 'Barco de paseo con cabina', 52_000, 2900, 0.84, 7],
    ['bostoner-pescador', 'Bostoner', 'Pescador', 'Barco de pesca deportiva', 96_000, 5200, 0.85, 8],
    ['canalia-estrecha', 'Canalia', 'Estrecha', 'Barcaza de canal', 78_000, 3600, 0.78, 8],
    ['canalia-reposo', 'Canalia', 'Reposo', 'Casa flotante', 164_000, 5800, 0.8, 9],
  ]],
  ['Veleros', [
    ['laguna-playa', 'Laguna', 'Playa', 'Catamarán de playa', 7600, 320, 0.88, 6],
    ['jeanval-brisa', 'Jeanval', 'Brisa', 'Velero pequeño', 19_500, 1300, 0.85, 7],
    ['beneta-oceano', 'Beneta', 'Océano', 'Velero de crucero', 142_000, 8200, 0.83, 10],
    ['laguna-dos', 'Laguna', 'Cuarenta y Dos', 'Catamarán de crucero', 395_000, 19_000, 0.82, 12],
    ['halberg-norte', 'Halberg', 'Norte', 'Velero para dar la vuelta al mundo', 460_000, 21_000, 0.92, 12],
    ['walia-regata', 'Walia', 'Regata', 'Velero de competición', 920_000, 52_000, 0.7, 14],
    ['perinea-halcon', 'Perinea', 'Tres Palos', 'Gran velero de tres palos', 26_000_000, 1_350_000, 0.86, 20],
  ]],
  ['Yates', [
    ['azimar-34', 'Azimar', 'Treinta y Cuatro', 'Yate de un día', 260_000, 14_500, 0.8, 11],
    ['prinsea-42', 'Prinsea', 'Cuarenta y Dos', 'Yate con dos camarotes', 610_000, 34_000, 0.83, 12],
    ['laguna-motor', 'Laguna', 'Energía', 'Catamarán a motor', 1_150_000, 56_000, 0.84, 13],
    ['solmarine-cazador', 'Solmarine', 'Cazador', 'Yate deportivo', 1_450_000, 88_000, 0.76, 15],
    ['ferrati-60', 'Ferrati', 'Sesenta', 'Yate con puente superior', 2_700_000, 150_000, 0.82, 16],
    ['solmarine-noventa', 'Solmarine', 'Noventa', 'Yate de tres cubiertas', 6_800_000, 390_000, 0.83, 18],
  ]],
  ['Megayates', [
    ['benetia-cuarenta', 'Benetia', 'Cuarenta Metros', 'Megayate con tripulación', 18_500_000, 1_050_000, 0.85, 19],
    ['feadmar-silencio', 'Feadmar', 'Silencio', 'Megayate de líneas clásicas', 39_000_000, 2_100_000, 0.9, 20],
    ['lurgen-explorador', 'Lurgen', 'Explorador', 'Megayate de exploración', 47_000_000, 2_500_000, 0.9, 20],
    ['lurgen-aurora', 'Lurgen', 'Aurora', 'Megayate con helipuerto', 68_000_000, 3_700_000, 0.88, 21],
    ['oceania-titan', 'Oceania', 'Titán', 'Megayate de cien metros', 125_000_000, 7_200_000, 0.88, 22],
  ]],
  ['Barcos clásicos', [
    ['cristal-paseo', 'Cristal Marina', 'Paseo', 'Lancha de madera de los cincuenta', 98_000, 5200, 0.6, 11],
    ['rivara-acuaria', 'Rivara', 'Acuaria', 'Lancha de caoba de los sesenta', 410_000, 14_000, 0.64, 15],
    ['astil-llaut', 'Astil', 'Llaut', 'Barca de pesca tradicional', 36_000, 2100, 0.72, 8],
    ['astil-goleta', 'Astil', 'Goleta', 'Goleta de madera', 690_000, 38_000, 0.66, 16],
  ]],
  ['Helicópteros ligeros', [
    ['magnia-libelula', 'Magnia', 'Libélula', 'Autogiro de dos plazas', 84_000, 5200, 0.8, 10],
    ['robson-dos', 'Robson', 'Veintidós', 'Helicóptero de dos plazas', 320_000, 26_000, 0.78, 13],
    ['guimbra-cabra', 'Guimbra', 'Cabra', 'Helicóptero de escuela', 430_000, 30_000, 0.86, 13],
    ['robson-cuatro', 'Robson', 'Cuarenta y Cuatro', 'Helicóptero de cuatro plazas', 520_000, 39_000, 0.8, 14],
    ['belmar-cinco', 'Belmar', 'Quinientos Cinco', 'Helicóptero ligero de turbina', 1_600_000, 98_000, 0.86, 16],
  ]],
  ['Helicópteros grandes', [
    ['airbal-ardilla', 'Airbal', 'Ardilla', 'Helicóptero de montaña', 3_100_000, 190_000, 0.88, 17],
    ['belmar-largo', 'Belmar', 'Larguero', 'Helicóptero de siete plazas', 3_700_000, 215_000, 0.88, 17],
    ['augustia-gran', 'Augustia', 'Gran Nueve', 'Helicóptero de lujo', 6_900_000, 400_000, 0.84, 19],
    ['airbal-delfin', 'Airbal', 'Delfín', 'Helicóptero de dos motores', 9_400_000, 520_000, 0.9, 19],
    ['sikorna-senador', 'Sikorna', 'Senador', 'Helicóptero de ejecutivos', 13_500_000, 760_000, 0.88, 20],
  ]],
  ['Ultraligeros', [
    ['quiksil-pluma', 'Quiksil', 'Pluma', 'Ala con motor', 18_500, 950, 0.72, 8],
    ['tecnal-eco', 'Tecnal', 'Eco', 'Ultraligero de ala alta', 102_000, 5400, 0.84, 11],
    ['pipistral-ventolera', 'Pipistral', 'Ventolera', 'Ultraligero de fibra', 148_000, 6200, 0.86, 11],
    ['pipistral-electro', 'Pipistral', 'Electro', 'Avioneta eléctrica', 195_000, 4200, 0.85, 12],
    ['grobel-planeo', 'Grobel', 'Planeo', 'Planeador con motor', 172_000, 5600, 0.88, 12],
  ]],
  ['Avionetas', [
    ['pipero-cachorro', 'Pipero', 'Cachorro', 'Avioneta de campo', 215_000, 11_000, 0.82, 12],
    ['cesnia-gavilan', 'Cesnia', 'Gavilán', 'Avioneta de cuatro plazas', 410_000, 19_000, 0.9, 13],
    ['extrel-pirueta', 'Extrel', 'Pirueta', 'Avioneta acrobática', 440_000, 24_000, 0.74, 15],
    ['diamar-gemela', 'Diamar', 'Gemela', 'Avioneta de dos motores', 1_050_000, 52_000, 0.87, 15],
    ['cirral-dos', 'Cirral', 'Veintidós', 'Avioneta rápida con paracaídas', 980_000, 44_000, 0.9, 15],
  ]],
  ['Hidroaviones', [
    ['ikono-cinco', 'Ikono', 'Cinco', 'Hidroavión de dos plazas', 390_000, 17_000, 0.82, 14],
    ['havilan-castor', 'Havilan', 'Castor', 'Hidroavión con flotadores', 720_000, 41_000, 0.8, 15],
    ['havilan-nutria', 'Havilan', 'Nutria', 'Hidroavión de dos motores', 5_200_000, 310_000, 0.88, 17],
  ]],
  ['Turbohélices', [
    ['soquet-trescientos', 'Soquet', 'Trescientos', 'Turbohélice rápido', 4_500_000, 240_000, 0.89, 17],
    ['pilatos-doce', 'Pilatos', 'Doce', 'Turbohélice de nueve plazas', 5_600_000, 290_000, 0.93, 17],
    ['bencraft-monarca', 'Bencraft', 'Monarca', 'Turbohélice de dos motores', 7_600_000, 430_000, 0.9, 18],
  ]],
  ['Reactores privados', [
    ['cirral-vision', 'Cirral', 'Visión', 'Reactor de un motor', 3_300_000, 180_000, 0.87, 17],
    ['lirjet-dardo', 'Lirjet', 'Dardo', 'Reactor ligero', 9_900_000, 620_000, 0.85, 19],
    ['embrasur-prodigio', 'Embrasur', 'Prodigio', 'Reactor de ocho plazas', 11_500_000, 690_000, 0.9, 19],
    ['bombardel-retador', 'Bombardel', 'Retador', 'Reactor de largo alcance', 27_000_000, 1_600_000, 0.9, 20],
    ['dasol-halcon', 'Dasol', 'Halcón', 'Reactor de tres motores', 48_000_000, 2_500_000, 0.91, 21],
    ['golfstrom-continente', 'Golfstrom', 'Continente', 'Reactor para cruzar océanos', 71_000_000, 3_600_000, 0.92, 22],
    ['boreal-palacio', 'Boreal', 'Palacio', 'Avión de pasajeros convertido en casa', 118_000_000, 7_400_000, 0.9, 23],
  ]],
  ['Aviones clásicos', [
    ['estirman-domingo', 'Estirman', 'Domingo', 'Biplano de los cuarenta', 152_000, 9800, 0.62, 14],
    ['pipero-amarillo', 'Pipero', 'Amarillo', 'Avioneta de tela de los cuarenta', 74_000, 4800, 0.7, 12],
    ['duglas-plata', 'Duglas', 'Plata', 'Bimotor de los cuarenta', 860_000, 74_000, 0.6, 17],
  ]],
];
