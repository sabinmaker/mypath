import { useEffect, useState } from 'react';
import { ESPACIOS, mirarEspacio, type Espacio, type EstadoEspacio } from '../guardado/almacen';
import type { ResumenPartida } from '../guardado/formato';
import { enAnios } from './textos';
import { almacen } from './plataforma';

const fecha = new Intl.DateTimeFormat('es-ES', { dateStyle: 'medium', timeStyle: 'short' });

/** `vuelta` cambia cuando hay que volver a mirarlos. */
export function useEspacios(vuelta = 0): Record<Espacio, EstadoEspacio> | null {
  const [espacios, setEspacios] = useState<Record<Espacio, EstadoEspacio> | null>(null);
  useEffect(() => {
    let vigente = true;
    void Promise.all(ESPACIOS.map((e) => mirarEspacio(almacen, e))).then((estados) => {
      if (vigente) setEspacios(Object.fromEntries(ESPACIOS.map((e, i) => [e, estados[i]!])) as Record<Espacio, EstadoEspacio>);
    });
    return () => { vigente = false; };
  }, [vuelta]);
  return espacios;
}

export function DatosPartida({ resumen }: { resumen: ResumenPartida }) {
  return (
    <>
      <strong>{resumen.nombre}</strong>
      <span>{resumen.viva ? `${enAnios(resumen.edad)}, en ${resumen.anio}` : `Vivió ${resumen.edad === 1 ? '1 año' : `${resumen.edad} años`}, hasta ${resumen.anio}`}</span>
      <small>Guardada el {fecha.format(new Date(resumen.guardadaEn))}</small>
    </>
  );
}
