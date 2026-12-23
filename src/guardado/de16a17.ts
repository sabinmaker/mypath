import { oficioPorId } from '../datos/oficios';
import { vidaDeportivaVacia } from '../sistemas/atleta';
import { iniciarDeportes } from '../sistemas/deportes';

/** El mundo del deporte y tu carrera deportiva. Quien ya vivía del deporte recibe club o circuito al pasar el año. */
export function de16a17(mundo: any): any {
  const { datos } = mundo, suelto = (x: any) => oficioPorId(x.oficio).aparte !== 'deporte';
  datos.atleta = vidaDeportivaVacia();
  iniciarDeportes(mundo, mundo.personas[mundo.protagonistaId].sexo);
  // A los clubes ya no se entra echando el currículum.
  datos.trabajo.ofertas = datos.trabajo.ofertas.filter(suelto);
  return mundo;
}
