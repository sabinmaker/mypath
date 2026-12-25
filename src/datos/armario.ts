/** Lo que se cuenta el día que alguien te dice quién le gusta. `{n}` es su nombre, `{es}`, «es gay», y `{otro}`, su pareja. */
export type QuienLoCuenta = 'hijo' | 'padre' | 'hermano' | 'amigo';
export const DETALLE_ORIENTACION = {
  Heterosexual: 'Le gusta la gente del otro sexo', Gay: 'Le gustan los hombres', Lesbiana: 'Le gustan las mujeres', Bisexual: 'Le gustan los hombres y las mujeres',
} as const;
export const HISTORIAS: Record<QuienLoCuenta | 'padreSolo', string[]> = {
  hijo: [
    '{n} ha apagado la tele y se ha sentado enfrente de ti. Ha dado tres vueltas a una servilleta antes de hablar. Te ha dicho que {es}.',
    '{n} te ha pedido que pares el coche un momento. Mirando al frente, sin mirarte a ti, te ha dicho que {es}.',
    '{n} te ha dejado una nota debajo de la taza del desayuno. Dice que {es}, que no sabía cómo decírtelo y que está en su cuarto.',
    'Estabais fregando los platos. {n} ha dicho que {es}, tan bajito que has tenido que cerrar el grifo.',
  ],
  padre: [
    'Tu {tu} te ha llamado para hablar, y ha dicho «siéntate» de esa forma. Lleva toda la vida con ello. Te ha contado que {es}. {otro} lo sabe desde ayer.',
    'Tu {tu} ha esperado a que os quedarais a solas. Se ha quitado las gafas, se las ha vuelto a poner, y te ha dicho que {es}. Y que aún no sabe cómo seguir con {otro}.',
  ],
  padreSolo: [
    'Tu {tu} te ha invitado a comer y casi no ha probado el plato. Con el café te ha contado que {es}. «A mi edad», ha dicho, y se ha reído de los nervios.',
    'Tu {tu} te ha dicho que hay alguien a quien quiere presentarte. Y, antes de que preguntes, que {es}.',
  ],
  hermano: [
    '{n} ha entrado en tu cuarto y ha cerrado la puerta, cosa que no hace nunca. Te ha dicho que {es}, y que eres la primera persona que lo sabe.',
    '{n} lleva semanas [raro|rara]. Hoy te ha dicho por qué: {es}, y no sabe cómo contarlo en casa.',
  ],
  amigo: [
    'Volvíais andando y {n} se ha parado en mitad de la acera. Te ha dicho que {es}. Lleva tiempo queriendo contártelo.',
    '{n} te ha escrito un mensaje, lo ha borrado, y al final te ha llamado. Te ha contado que {es}.',
    'Se había ido ya todo el mundo. {n} se ha quedado recogiendo contigo y, sin dejar de secar un vaso, te ha dicho que {es}.',
  ],
};
