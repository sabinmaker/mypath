import { useState, type ReactNode } from 'react';

const ANCHO = 720, ALTO = 210, IZQ = 84, DER = 14, ARRIBA = 12, ABAJO = 30;

/** Cortes redondos para el eje. */
function cortes(min: number, max: number): number[] {
  const ancho = Math.max(max - min, 0.01) / 4, base = 10 ** Math.floor(Math.log10(ancho)), paso = [1, 2, 5, 10].map((n) => n * base).find((p) => p >= ancho) ?? base * 10;
  const lista: number[] = [];
  for (let n = Math.floor(min / paso); n * paso < max + paso; n++) lista.push(Number((n * paso).toPrecision(8)));
  return lista;
}
const corto = (n: number) => (Math.abs(n) >= 1e6 ? `${(n / 1e6).toLocaleString('es-ES')} M` : Math.abs(n) >= 1000 ? `${(n / 1000).toLocaleString('es-ES')} mil` : n.toLocaleString('es-ES'));

/** Una cantidad año a año. Se puede recorrer con el dedo, el ratón o las flechas. */
export function GraficoAnual({ puntos, nombre, cuenta, desdeCero = true }: { puntos: { anio: number; valor: number }[]; nombre: string; cuenta: (p: { anio: number; valor: number }) => { antes: ReactNode; valor: string }; desdeCero?: boolean }) {
  const [marcado, setMarcado] = useState<number | null>(null);
  const valores = puntos.map((h) => h.valor), ultimo = puntos.length - 1;
  const ejes = cortes(desdeCero ? Math.min(0, ...valores) : Math.min(...valores), Math.max(...valores, desdeCero ? 500 : Math.min(...valores) + 0.02));
  const [bajo, alto] = [ejes[0]!, ejes.at(-1)!];
  const x = (i: number) => IZQ + (i / ultimo) * (ANCHO - IZQ - DER);
  const y = (v: number) => ARRIBA + ((alto - v) / (alto - bajo)) * (ALTO - ARRIBA - ABAJO);
  const i = Math.min(marcado ?? ultimo, ultimo), elegido = puntos[i]!, dicho = cuenta(elegido);
  const buscar = (clientX: number, caja: DOMRect) => {
    const px = ((clientX - caja.left) / caja.width) * ANCHO;
    setMarcado(Math.max(0, Math.min(ultimo, Math.round(((px - IZQ) / (ANCHO - IZQ - DER)) * ultimo))));
  };
  return (
    <figure className="saldo">
      <figcaption aria-live="polite">{dicho.antes}: <b>{dicho.valor}</b></figcaption>
      <svg viewBox={`0 0 ${ANCHO} ${ALTO}`} role="slider" tabIndex={0} aria-label={nombre} aria-valuemin={puntos[0]!.anio} aria-valuemax={puntos[ultimo]!.anio}
        aria-valuenow={elegido.anio} aria-valuetext={`${elegido.anio}: ${dicho.valor}`}
        onPointerMove={(e) => buscar(e.clientX, e.currentTarget.getBoundingClientRect())} onPointerDown={(e) => buscar(e.clientX, e.currentTarget.getBoundingClientRect())}
        onPointerLeave={() => setMarcado(null)} onBlur={() => setMarcado(null)}
        onKeyDown={(e) => {
          const paso = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
          if (paso) { e.preventDefault(); setMarcado(Math.max(0, Math.min(ultimo, i + paso))); }
        }}>
        {ejes.map((v) => (
          <g key={v}>
            <line x1={IZQ} x2={ANCHO - DER} y1={y(v)} y2={y(v)} className={v === 0 ? 'cero' : 'eje'} />
            <text x={IZQ - 9} y={y(v) + 5} textAnchor="end">{corto(v)}</text>
          </g>
        ))}
        {[0, ultimo].map((n) => <text key={n} x={x(n)} y={ALTO - 4} textAnchor={n ? 'end' : 'start'}>{puntos[n]!.anio}</text>)}
        <polyline points={valores.map((v, n) => `${x(n)},${y(v)}`).join(' ')} />
        {marcado !== null && <line x1={x(i)} x2={x(i)} y1={ARRIBA} y2={ALTO - ABAJO} className="guia" />}
        <circle cx={x(i)} cy={y(elegido.valor)} r={5} />
      </svg>
    </figure>
  );
}
