export type SectorBolsa = 'tecnologia' | 'automocion' | 'energia' | 'alimentacion' | 'banca' | 'farmacia' | 'telecomunicaciones' | 'transporte' | 'industria' | 'entretenimiento';
/** `nuevas`: las que salen a bolsa cuando otra del sector desaparece. */
export const SECTORES_BOLSA: Record<SectorBolsa, { nombre: string; nuevas: string[]; bueno: string; malo: string }> = {
  tecnologia: { nombre: 'Tecnología', nuevas: ['Bit y Medio', 'Cumbre Datos', 'Tecla Libre', 'Nodo Sur'], bueno: 'ha presentado un producto que todo el mundo quiere', malo: 'ha sufrido un fallo que dejó a medio mundo sin servicio' },
  automocion: { nombre: 'Automoción', nuevas: ['Motores Quejigo', 'Rueda Libre', 'Eje Motor', 'Cigüeñal'], bueno: 'ha lanzado un coche con lista de espera de un año', malo: 'ha tenido que llamar a revisión a miles de coches' },
  energia: { nombre: 'Energía', nuevas: ['Viento de Levante', 'Chispa', 'Turbina Azul', 'Solana Energía'], bueno: 'ha ganado el mayor contrato de su historia', malo: 'ha tenido una avería que la ha dejado meses parada' },
  alimentacion: { nombre: 'Alimentación', nuevas: ['Despensa Mayor', 'La Alacena', 'Buen Provecho', 'Huerto Grande'], bueno: 'ha dado con un aperitivo que está en todas las casas', malo: 'ha tenido que retirar un producto de las tiendas' },
  banca: { nombre: 'Banca', nuevas: ['Banco del Puerto', 'Crédito Alameda', 'Caja Serrana', 'Banco Umbral'], bueno: 'ha tenido su mejor año en mucho tiempo', malo: 'ha reconocido que muchos préstamos no se van a cobrar' },
  farmacia: { nombre: 'Farmacéuticas', nuevas: ['Remedia', 'Laboratorios Tilo', 'Genoma Claro', 'Alivia'], bueno: 'ha conseguido que aprueben su medicina más esperada', malo: 'ha visto fracasar el ensayo de su gran medicina' },
  telecomunicaciones: { nombre: 'Telecomunicaciones', nuevas: ['Hilo Directo', 'Antena Norte', 'Red Marina', 'Voz Clara'], bueno: 'ha sumado más clientes que nunca', malo: 'ha perdido clientes en una guerra de precios' },
  transporte: { nombre: 'Transporte', nuevas: ['Rumbo Cargo', 'Estela Líneas', 'Andén Central', 'Portes Atlas'], bueno: 'ha abierto rutas nuevas y van llenas', malo: 'ha pasado medio año entre huelgas y retrasos' },
  industria: { nombre: 'Industria', nuevas: ['Forja Nueva', 'Remache', 'Cemento Real', 'Hilaturas del Mar'], bueno: 'ha recibido un pedido enorme del extranjero', malo: 'ha perdido a su mayor cliente' },
  entretenimiento: { nombre: 'Entretenimiento', nuevas: ['Butaca Roja', 'Mundo Pixel', 'Carrusel', 'Bis Producciones'], bueno: 'ha estrenado el mayor éxito del año', malo: 'ha gastado una fortuna en un estreno que nadie ha visto' },
};
/** Lo que se cuenta de una empresa cuando sube o baja más de lo normal, además de lo propio de su sector. */
export const NOTICIAS_BOLSA = {
  bien: ['ha ganado mucho más de lo previsto', 'ha contratado a una nueva directora y ha gustado', 'ha comprado a un competidor pequeño'],
  mal: ['ha anunciado pérdidas', 'ha perdido a su director de golpe', 'está en los tribunales por unas cuentas que no cuadraban'],
};
/** Tamaño de cada empresa al empezar, en millones: a partir de aquí se sabe qué parte es tuya. */
export const TAMANOS: Record<string, number> = {
  nimbo: 2400, cobalto: 9000, 'faro-datos': 700, albor: 6200, voltia: 1500, rodal: 420, 'solaria-del-sur': 3800, cauce: 5200, petrel: 7600, olivar: 1900, trigal: 640, dulzor: 210,
  'banco-meseta': 14_000, 'caja-litoral': 1300, amparo: 4100, biogenia: 160, salvia: 3300, curalia: 850, navea: 8800, 'onda-clara': 950, satelia: 320, 'ruta-aerea': 1100, 'mar-abierto': 780, 'via-norte': 1700,
  pilar: 2600, telar: 11_000, aceros: 530, telon: 380, 'partida-doble': 90, 'feria-grande': 460,
};
/** Desde esta parte del capital se te escucha. */
export const PARTICIPACION_GRANDE = 0.05;
export const PARTICIPACION_MAXIMA = 0.49;
