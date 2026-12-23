/** Lo que se hereda del cuerpo. Inclina la balanza; nunca decide por sí solo. */
export const GENES = ['corazon', 'metabolismo', 'defensas', 'respiracion', 'nervios', 'huesos', 'celulas', 'resistencia', 'vejez'] as const;
export type Gen = (typeof GENES)[number];

export const NOMBRE_GEN: Record<Gen, [nombre: string, que: string]> = {
  corazon: ['Corazón', 'Infartos, tensión y circulación'],
  metabolismo: ['Metabolismo', 'Diabetes, colesterol y tiroides'],
  defensas: ['Defensas', 'Infecciones, alergias y enfermedades autoinmunes'],
  respiracion: ['Pulmones', 'Asma, bronquitis y neumonías'],
  nervios: ['Sistema nervioso', 'Migrañas, memoria y ánimo'],
  huesos: ['Huesos y articulaciones', 'Artrosis, fracturas y espalda'],
  celulas: ['Riesgo de cáncer', 'Lo que tu cuerpo repara por su cuenta'],
  resistencia: ['Resistencia', 'Aguante y recuperación de lesiones'],
  vejez: ['Envejecimiento', 'Cómo te tratan los años'],
};

const DE_GEN: Partial<Record<Gen, string>> = {
  corazon: 'infarto ictus corazon tension miocardiopatia arritmia',
  metabolismo: 'diabetes1 diabetes2 colesterol tiroides gota higado rinon piedra pancreas',
  defensas: 'crohn artritis lupus psoriasis celiaquia alergia alimentos esclerosis meningitis gripe estomago otitis varicela anginas covid resfriado orina dermatitis',
  respiracion: 'asma epoc bronquitis neumonia apnea',
  nervios: 'demencia parkinson ela migrana epilepsia ansiedad depresion insomnio',
  huesos: 'artrosis osteoporosis lumbar fractura esguince espalda cadera rodilla muscular',
  celulas: 'mama prostata pulmon colon estomago-c vejiga ovario garganta rinon-c piel leucemia linfoma cerebro',
  vejez: 'cataratas macular oido',
};
/** El gen que más pesa en cada enfermedad. */
export const GEN_DE = new Map(Object.entries(DE_GEN).flatMap(([g, ids]) => ids.split(' ').map((id) => [id, g as Gen] as const)));
