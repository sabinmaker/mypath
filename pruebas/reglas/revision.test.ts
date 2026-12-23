import { describe, expect, it } from 'vitest';
import { INVITADOS } from '../../src/datos/deportes/competiciones';
import { paisPorId } from '../../src/datos/paises';
import * as juego from '../../src/sistemas';
import { paisDeClub } from '../../src/sistemas/deportes';
import { rellenar } from '../../src/sistemas/textos';

describe('revisión general', () => {
  const m = juego.nuevaVida(5, 2026, {});
  it('de todos los clubes se sabe el país, también de los invitados a Europa', () => {
    const clubes = Object.values(m.datos.deportes.clubes);
    expect(clubes.filter((c) => c.id.startsWith('invitado:'))).toHaveLength(INVITADOS.length);
    for (const c of clubes) expect(paisPorId(paisDeClub(c)).nombre, c.nombre).toBeTruthy();
  });
  it('los textos dicen «del» y «al», sin tocar los nombres propios', () => {
    expect(rellenar('Tratamiento de el asma. Te presentas a el examen.', m)).toBe('Tratamiento del asma. Te presentas al examen.');
    expect(rellenar('Vienes de El Salvador y vas a El Cairo.', m)).toBe('Vienes de El Salvador y vas a El Cairo.');
  });
});
