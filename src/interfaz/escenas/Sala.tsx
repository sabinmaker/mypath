import { useMemo } from 'react';
import type { TipoPieza } from '../../datos/coleccion';
import type { TipoConcurso } from '../../datos/concursos';
import { Azar } from '../../motor/azar';
import type { Mundo } from '../../motor/tipos';
import { sortearAspecto } from '../../sistemas/aspecto';
import { Dibujo, Escenario, figura, type Figura } from './Escenario';
import { BULTO } from './realce';
import { en, pieza, r } from './formas';

/** Caras para gente sin nombre. Salen siempre las mismas con el mismo número y no tocan la partida. */
export function extras(numero: number, cuantos: number): Figura[] {
  const azar = new Azar({ azar: numero * 7919 + 17 });
  return Array.from({ length: cuantos }, (_, i) => { const sexo = azar.ocurre(0.5) ? 'hombre' : 'mujer'; return { clave: `extra${i}`, sexo, edad: azar.entero(27, 68), aspecto: sortearAspecto(azar, sexo, []) } satisfies Figura; });
}

export const DibujoPieza = ({ tipo }: { tipo: TipoPieza }) => <Dibujo clase="dibujo-pieza" vista="-60 -118 120 124" s={pieza(tipo)} bulto={BULTO.objeto} />;

/** La sala de subastas: quien ofrece levanta la pala. */
export function SalaSubasta({ mundo, lote, tipo, rondas }: { mundo: Mundo; lote: number; tipo: TipoPieza; rondas: number }) {
  const rivales = useMemo(() => extras(lote, 4), [lote]), yo = figura(mundo, mundo.protagonistaId), ofrece = rondas ? (rondas * 3 + lote) % 4 : -1;
  return (
    <Escenario lugar="subasta" clase="sala-subasta" gente={[rivales[0]!, rivales[1]!, yo, rivales[2]!, rivales[3]!]} sitios={[9, 25, 50, 75, 91]} levanta={ofrece < 0 ? undefined : ofrece < 2 ? ofrece : ofrece + 1}
      detras={<Dibujo clase="pedestal" vista="-80 -124 160 180" s={r(-62, 0, 124, 14, '#f6f1e6', 3) + r(-50, 14, 100, 60, '#e4d9c3') + en(0, 0, 1, pieza(tipo))} bulto={BULTO.objeto} />} />
  );
}

/** El plató, contigo y con quien toca en cada programa. */
export function Plato({ mundo, tipo, anio }: { mundo: Mundo; tipo: TipoConcurso; anio: number }) {
  const otros = useMemo(() => extras(anio + tipo.length, 3), [anio, tipo]), yo = figura(mundo, mundo.protagonistaId);
  return tipo === 'cocina' ? <Escenario lugar="concursoCocina" clase="marco-escena" gente={[otros[0]!, yo, otros[1]!]} />
    : tipo === 'preguntas' ? <Escenario lugar="concursoPreguntas" clase="marco-escena" gente={[yo, otros[0]!]} />
      : <Escenario lugar="concursoCasa" clase="marco-escena" gente={[otros[0]!, yo, otros[1]!, otros[2]!]} />;
}
