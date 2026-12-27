import { dibujar } from 'C:/Users/tghht/juego bitlife/src/interfaz/retratos/dibujo';
import { poseDe } from 'C:/Users/tghht/juego bitlife/src/interfaz/retratos/pose';
(window as any).pinta = (a: any, sexo: any, edad: number, gesto: any) => { const l = document.createElement('canvas'); l.width = 1120; l.height = 1000; dibujar(l.getContext('2d')!, poseDe(a, sexo, edad), 1120, 1000, true, gesto); return l.toDataURL('image/png'); };
