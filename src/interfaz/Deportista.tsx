/** Tu personaje compitiendo, delante de su campo. */
import { useEffect, useRef } from 'react';
import type { DeporteId } from '../datos/deportes/deportes';
import { coloresSeleccion } from '../datos/deportes/selecciones';
import { persona } from '../motor/consultas';
import type { Mundo } from '../motor/tipos';
import { clubPorId, hayClub } from '../sistemas/deportes';
import { nombreEquipo } from '../sistemas/seleccion';
import { componer, hojasDe, type Deportista as Datos } from './cuerpoEntero';
import type { VistaClub } from './Equipacion';
import { figura } from './escenas/Escenario';
import type { Gesto } from './retratos/gestos';

const RUTAS = import.meta.glob<string>('../dibujos/deportistas/*.webp', { eager: true, query: '?url', import: 'default' });
const hojas = new Map<string, Promise<ImageData>>();
/** Cada hoja se abre una vez; si falla, se vuelve a intentar la próxima. */
function hoja(nombre: string): Promise<ImageData> {
  const ya = hojas.get(nombre);
  if (ya) return ya;
  const nueva = (async () => {
    const img = new Image();
    img.src = RUTAS[`../dibujos/deportistas/${nombre}.webp`]!;
    await img.decode();
    const l = document.createElement('canvas'); l.width = img.naturalWidth; l.height = img.naturalHeight;
    const c = l.getContext('2d', { willReadFrequently: true })!; c.drawImage(img, 0, 0);
    return c.getImageData(0, 0, l.width, l.height);
  })();
  hojas.set(nombre, nueva);
  nueva.catch(() => hojas.delete(nombre));
  return nueva;
}

/** Con qué camiseta juegas ahora: la de tu país si vas convocado, o la de tu club. */
function camiseta(mundo: Mundo, deporte: DeporteId): VistaClub | undefined {
  const { seleccion, equipo } = mundo.datos.atleta, id = equipo?.clubId;
  if (seleccion?.enJuego) return { id: `sel-${seleccion.pais}`, nombre: nombreEquipo(seleccion.pais, deporte, seleccion.enJuego.id), colores: coloresSeleccion(seleccion.pais), deporte };
  return id && hayClub(mundo, id) ? clubPorId(mundo, id) : undefined;
}

const F = 1.5;
export function Deportista({ mundo, deporte, gesto }: { mundo: Mundo; deporte: DeporteId; gesto: Gesto | null }) {
  const lienzo = useRef<HTMLCanvasElement>(null), yo = figura(mundo, mundo.protagonistaId), p = persona(mundo, mundo.protagonistaId), pais = mundo.datos.atleta.seleccion?.pais ?? mundo.datos.residencia.nacionalidades[0] ?? p.paisId;
  const datos: Datos | null = yo && { aspecto: yo.aspecto, sexo: yo.sexo, edad: yo.edad, apellido: p.apellidos.split(' ').find((x) => /^\p{Lu}/u.test(x)) ?? p.nombre, deporte, club: camiseta(mundo, deporte), pais: coloresSeleccion(pais), semilla: yo.aspecto.semilla, gesto };
  const clave = JSON.stringify(datos);
  // `clave` resume todo lo demás.
  useEffect(() => {
    if (!datos) return;
    let sigue = true;
    const nombres = hojasDe(deporte, datos.sexo);
    void Promise.all([...nombres.map(hoja), document.fonts.ready]).then((todas) => {
      const c = lienzo.current?.getContext('2d');
      if (!sigue || !c) return;
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 960 * F, 540 * F);
      componer(c, F, datos, Object.fromEntries(nombres.map((n, i) => [n, todas[i] as ImageData])));
      lienzo.current!.dataset.listo = 'true';
    }).catch(() => { /* Sin la figura se ve el campo, y se puede seguir jugando. */ });
    return () => { sigue = false; };
  }, [clave]);
  return datos && <canvas ref={lienzo} className="deportista" width={960 * F} height={540 * F} aria-hidden />;
}
