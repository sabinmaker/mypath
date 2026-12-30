import { expect, test } from 'vitest';
import type { Cambios } from '../../src/interfaz/cambios';
import type { Momento } from '../../src/interfaz/momentos';
import { sonidoDe } from '../../src/interfaz/sonidos';

const cuadro = (x: Partial<Momento>): Momento => ({ tema: 'La vida', titulo: 'Algo', frase: '', lugar: 'salon', gente: [], datos: [], ...x });
const cara = (gesto: Cambios['gesto']): Cambios => ({ lista: [], gesto, tuyo: null, quien: '', vez: 0 });

test('cada cuadro suena como lo que cuenta', () => {
  const es: [Partial<Momento>, string][] = [
    [{ titulo: 'Ha muerto tu padre', lugar: 'despedida', gesto: 'triste' }, 'triste'], [{ titulo: 'Adiós a Coral', tema: 'Mascotas' }, 'triste'],
    [{ titulo: 'Tu boda con Ana', lugar: 'boda' }, 'grande'], [{ titulo: 'Has terminado Primaria', lugar: 'graduacion' }, 'grande'], [{ titulo: '¡Te ha tocado la lotería!', tema: 'Dinero' }, 'grande'],
    [{ titulo: 'Campeones', copa: 'oro' }, 'grande'], [{ titulo: 'No te han aceptado', lugar: 'aula' }, 'mal'], [{ titulo: 'Has suspendido' }, 'mal'], [{ titulo: 'Entras en prisión' }, 'mal'],
    [{ titulo: 'Tu primera casa', tema: 'Dinero' }, 'dinero'], [{ titulo: 'Has vendido un cuadro', tema: 'Arte' }, 'dinero'], [{}, 'cuadro'],
  ];
  for (const [x, suena] of es) expect(sonidoDe(cuadro(x), null), x.titulo).toBe(suena);
  expect(sonidoDe(cuadro({}), cara('bien'))).toBe('bien');
  expect(sonidoDe(cuadro({}), cara('enfado'))).toBe('mal');
});
