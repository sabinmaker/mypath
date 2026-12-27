/** Los que hay a la venta de cada raza este año: cinco, cada uno distinto. No se guardan: salen iguales todo el año. */
import { ESPECIES, natural, PERSONALIDADES, type Especie, type Personalidad } from '../datos/mascotas';
import type { Mundo } from '../motor/tipos';
import { azarDe } from './aparte';
import { limitar } from './salud';

export interface AnimalVenta {
  id: string;
  especie: Especie;
  raza: string;
  sexo: 'macho' | 'hembra';
  meses: number;
  personalidad: Personalidad;
  salud: number;
  /** De 0 a 100. */
  felicidad: number;
  inteligencia: number;
  locura: number;
  /** Lo que lo distingue de los demás. */
  descripcion: string;
  /** Respecto al precio de su raza: los mayores cuestan menos. */
  precio: number;
}

/** Cómo le ha caído quien lo mira. Van sin sexo para que sirvan a todos. */
const SENAS: Record<Personalidad, string[]> = {
  juguetona: ['Ha venido con algo en la boca y no piensa soltarlo.', 'Te ha retado a jugar antes de que dijeras hola.'],
  tranquila: ['Ha bostezado, te ha mirado y ha vuelto a tumbarse.', 'Los demás arman lío y ahí sigue, sin inmutarse.'],
  miedosa: ['Se ha escondido detrás de todos. Al rato ha asomado.', 'Ha tardado diez minutos en acercarse a tu mano.'],
  independiente: ['Te ha visto entrar y ha seguido a lo suyo.', 'Prefiere su rincón, y que se le pida permiso.'],
  cariñosa: ['Se te ha pegado a la pierna y no hay quien lo mueva de ahí.', 'Ha apoyado la cabeza en tu mano a la primera.'],
  traviesa: ['Mientras mirabas a los demás, te ha desatado un zapato.', 'Es quien ha abierto la puerta. Las tres veces.'],
  glotona: ['Ha olido el bocadillo que llevas en el bolso.', 'Ha terminado su comida y mira la de los demás.'],
  protectora: ['Se ha puesto delante de los pequeños en cuanto has entrado.', 'No te quita ojo. Luego decide que eres de fiar.'],
  curiosa: ['Ha olido tus llaves, tu móvil y la puerta por la que has venido.', 'Está mirando qué hay detrás del mostrador.'],
};
const DE_PECERA = ['Nada siempre por la misma esquina.', 'Sube a la superficie en cuanto te acercas.', 'Se lleva bien con los demás.', 'Va por libre entre las plantas.', 'No para quieto un momento.'];
const DE_TERRARIO = ['Te sigue con la mirada, muy despacio.', 'Come bien y sin ayuda.', 'Le gusta el rincón más caliente.', 'Se deja ver más que los demás.', 'Lleva una hora sin moverse. Es normal.'];

export const EN_VENTA = 5;
export function enVenta(mundo: Mundo, especie: Especie, raza: string): AnimalVenta[] {
  const f = ESPECIES[especie], azar = azarDe(mundo, `criadero:${especie}:${raza}`), llevados = mundo.datos.mascotas.acogidos ?? [], { listo, loco } = natural(especie, raza), dichas = new Set<string>(), usadas = new Set<Personalidad>();
  const vida = f.vida + (f.razas.find((r) => r.nombre === raza)?.vida ?? 0), da = (centro: number, ancho: number) => Math.round(limitar(centro + azar.entero(-ancho, ancho), 4, 99));
  return Array.from({ length: EN_VENTA }, (_, i): AnimalVenta => {
    const libres = (Object.keys(PERSONALIDADES) as Personalidad[]).filter((p) => !usadas.has(p)), personalidad = azar.elegir(libres), lista = f.trato < 0.2 ? (especie === 'peces' || especie === 'ajolote' ? DE_PECERA : DE_TERRARIO) : SENAS[personalidad];
    usadas.add(personalidad);
    const nuevas = lista.filter((x) => !dichas.has(x)), descripcion = azar.elegir(nuevas.length ? nuevas : lista);
    dichas.add(descripcion);
    // Casi todos son crías; el último suele ser alguien que ya ha crecido y espera más.
    const meses = i < 3 ? azar.entero(2, 7) : i === 3 ? azar.entero(8, 14) : Math.min(azar.entero(16, 40), Math.round(vida * 6)), lio = PERSONALIDADES[personalidad].lio;
    return {
      id: `${mundo.anio}:venta:${especie}:${raza}:${i}`, especie, raza, sexo: azar.ocurre(0.5) ? 'hembra' : 'macho', meses, personalidad, descripcion,
      salud: azar.entero(72, 98), felicidad: da(personalidad === 'miedosa' ? 52 : 70, 16), inteligencia: da(listo, 12), locura: da(loco + lio * 60 - (personalidad === 'tranquila' ? 18 : 0), 12), precio: meses < 8 ? 1 : meses < 15 ? 0.85 : 0.65,
    };
  }).filter((a) => !llevados.includes(a.id));
}
