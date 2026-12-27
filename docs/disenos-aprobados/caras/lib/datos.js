// src/datos/mascotas.ts
var CATEGORIAS_MASCOTA = [
	"De casa",
	"Pequeñas",
	"Aves y peces",
	"Reptiles",
	"Exóticas"
];
var e = (categoria, nombre, uno, [vida, adoptar, comprar, coste, animo], llega, razas, fijo) => ({
	categoria,
	nombre,
	uno,
	vida,
	adoptar,
	comprar,
	coste,
	animo,
	llega,
	salud: 0,
	edad: 7,
	rara: 0,
	...fijo,
	razas: razas.map((r) => typeof r === "string" ? {
		nombre: r,
		precio: 1
	} : {
		nombre: r[0],
		precio: r[1],
		...r[2] && { vida: r[2] }
	})
});
var ESPECIES = {
	perro: e("De casa", "Perro", "un perro", [
		13,
		150,
		750,
		780,
		2
	], "Ha elegido tu sofá en menos de un minuto.", [
		[
			"Mestizo",
			.3,
			1
		],
		"Labrador",
		[
			"Pastor alemán",
			1.1,
			-1
		],
		[
			"Caniche",
			1.1,
			2
		],
		[
			"Bulldog francés",
			2,
			-2
		],
		"Golden retriever",
		"Beagle",
		[
			"Border collie",
			1,
			1
		],
		[
			"Yorkshire",
			1,
			2
		],
		["Husky", 1.3],
		[
			"Chihuahua",
			.9,
			3
		],
		"Dálmata",
		["Galgo", .7],
		[
			"Mastín",
			1.1,
			-3
		],
		[
			"Bodeguero andaluz",
			.7,
			2
		],
		["Cocker spaniel", 1],
		[
			"Jack Russell",
			.9,
			2
		],
		[
			"Teckel",
			1.1,
			1
		],
		["Podenco", .5],
		["Perro de agua", 1],
		[
			"Bóxer",
			1.2,
			-2
		],
		[
			"Schnauzer",
			1.1,
			1
		],
		[
			"Carlino",
			1.4,
			0
		],
		[
			"Shih tzu",
			1.1,
			1
		],
		[
			"Bichón maltés",
			1.1,
			2
		],
		[
			"Pomerania",
			1.6,
			1
		],
		[
			"Papillón",
			1.4,
			2
		],
		["Corgi", 1.9],
		[
			"Shiba inu",
			1.9,
			1
		],
		[
			"Akita",
			1.7,
			-2
		],
		["Samoyedo", 1.9],
		[
			"Chow chow",
			1.8,
			-2
		],
		[
			"Pastor australiano",
			1.4,
			1
		],
		["Pastor belga", 1.2],
		["Setter irlandés", 1.1],
		[
			"Basset hound",
			1.3,
			-1
		],
		[
			"Bull terrier",
			1.4,
			-1
		],
		["Pit bull", .9],
		[
			"Rottweiler",
			1.3,
			-3
		],
		[
			"Dóberman",
			1.5,
			-2
		],
		[
			"Bulldog inglés",
			2.4,
			-4
		],
		[
			"Boyero de Berna",
			1.9,
			-5
		],
		[
			"San Bernardo",
			1.6,
			-4
		],
		[
			"Terranova",
			1.7,
			-3
		],
		[
			"Gran danés",
			1.6,
			-5
		]
	], {
		salud: .8,
		trato: 1,
		pasea: true,
		crias: .14
	}),
	gato: e("De casa", "Gato", "un gato", [
		16,
		100,
		520,
		520,
		1.8
	], "Ha inspeccionado la casa y ha decidido que es suya.", [
		[
			"Común europeo",
			.3,
			1
		],
		"Siamés",
		[
			"Persa",
			1.4,
			-1
		],
		[
			"Maine coon",
			2,
			-2
		],
		["Bengalí", 2.4],
		[
			"Esfinge",
			2.2,
			-2
		],
		["Ragdoll", 1.8],
		[
			"Azul ruso",
			1.6,
			1
		],
		[
			"Naranja",
			.3,
			1
		],
		[
			"Esmoquin",
			.3,
			1
		],
		[
			"Calicó",
			.3,
			1
		],
		["Británico de pelo corto", 1.8],
		[
			"Scottish fold",
			1.9,
			-2
		],
		["Abisinio", 1.5],
		["Sagrado de Birmania", 1.6],
		[
			"Bosque de Noruega",
			1.7,
			-1
		],
		["Siberiano", 1.7],
		["Angora turco", 1.5],
		["Bombay", 1.4],
		[
			"Devon rex",
			1.9,
			-1
		],
		[
			"Savannah",
			5,
			1
		]
	], {
		trato: .85,
		crias: .16
	}),
	conejo: e("De casa", "Conejo", "un conejo", [
		9,
		50,
		60,
		320,
		1.2
	], "Lo primero que ha probado es el cable del cargador.", [
		"Enano",
		"Belier",
		["Cabeza de león", 1.3],
		[
			"Gigante de Flandes",
			2,
			-2
		],
		"Holandés",
		["Rex", 1.4],
		[
			"Angora",
			1.6,
			-1
		],
		["Mariposa inglés", 1.3],
		["Californiano", 1.1]
	], {
		trato: .6,
		crias: .3
	}),
	hamster: e("Pequeñas", "Hámster", "un hámster", [
		3,
		15,
		18,
		110,
		.8
	], "La rueda no ha dejado de girar en toda la noche.", [
		"Sirio",
		"Ruso",
		["Roborovski", 1.3],
		["Chino", 1.1],
		["Sirio blanco", 1.1],
		["Panda", 1.4]
	], {
		trato: .45,
		crias: .35
	}),
	cobaya: e("Pequeñas", "Cobaya", "una cobaya", [
		6,
		20,
		30,
		190,
		1
	], "Ha silbado en cuanto ha oído abrirse la nevera.", [
		"Americana",
		["Abisinia", 1.2],
		["Peruana", 1.5],
		["Teddy", 1.4],
		["Himalaya", 1.2],
		[
			"Skinny, sin pelo",
			2.6,
			-1
		]
	], {
		trato: .6,
		crias: .25
	}),
	chinchilla: e("Pequeñas", "Chinchilla", "una chinchilla", [
		14,
		60,
		160,
		240,
		1.1
	], "Se ha dado un baño de arena y ha dejado otro en el suelo.", [
		"Gris",
		["Blanca", 1.5],
		["Terciopelo negro", 1.8],
		["Beige", 1.4],
		["Violeta", 2.2]
	], {
		trato: .5,
		crias: .12,
		rara: .2
	}),
	huron: e("Pequeñas", "Hurón", "un hurón", [
		7,
		60,
		180,
		360,
		1.3
	], "Ha desaparecido detrás de un armario con un calcetín tuyo.", [
		"Sable",
		["Albino", 1.1],
		["Canela", 1.3],
		["Champán", 1.3],
		["Pelo largo", 1.8]
	], {
		trato: .7,
		pasea: true,
		crias: .08,
		rara: .15,
		edad: 12
	}),
	pajaro: e("Aves y peces", "Pájaro", "un pájaro", [
		9,
		35,
		40,
		130,
		.9
	], "Canta a las siete de la mañana, llueva o truene.", [
		"Canario",
		["Periquito", .6],
		[
			"Agapornis",
			1.6,
			3
		],
		[
			"Ninfa",
			2,
			6
		],
		[
			"Diamante mandarín",
			.5,
			-3
		],
		["Periquito azul", .7],
		["Canario rojo", 1.4],
		[
			"Jilguero",
			1.8,
			1
		],
		[
			"Diamante de Gould",
			2.4,
			-2
		],
		[
			"Cotorra",
			1.5,
			8
		]
	], {
		trato: .45,
		crias: .2
	}),
	peces: e("Aves y peces", "Peces", "unos peces", [
		5,
		null,
		70,
		120,
		.6
	], "Pasas más rato del que admites mirando la pecera.", [
		"Guppys",
		[
			"Carpas doradas",
			.6,
			4
		],
		[
			"Betta",
			.7,
			-2
		],
		["Peces payaso", 3],
		[
			"Peces disco",
			4,
			3
		],
		[
			"Tetras neón",
			.6,
			-1
		],
		[
			"Escalares",
			1.4,
			3
		],
		[
			"Betta blanco",
			1.1,
			-2
		],
		[
			"Carpas koi",
			5,
			15
		]
	], {
		trato: .1,
		crias: .3
	}),
	gallina: e("Aves y peces", "Gallina", "una gallina", [
		8,
		15,
		25,
		120,
		1
	], "El primer huevo ha aparecido dentro de una maceta.", [
		"Castellana negra",
		["Sedosa", 1.8],
		["Brahma", 1.6],
		["Leghorn", .9],
		["Rhode Island", 1],
		["Araucana", 1.7]
	], {
		trato: .4,
		crias: 0,
		espacio: "terreno"
	}),
	loro: e("Aves y peces", "Loro", "un loro", [
		48,
		180,
		1300,
		420,
		1.6
	], "Ya imita el timbre. Has abierto la puerta cuatro veces.", [
		"Yaco",
		["Amazona", .8],
		[
			"Cacatúa",
			1.4,
			5
		],
		[
			"Guacamayo azul",
			2.2,
			5
		],
		[
			"Guacamayo rojo",
			2.4,
			5
		],
		["Cacatúa galah", 1.6],
		[
			"Eclectus",
			1.5,
			-12
		],
		[
			"Loro senegalés",
			.7,
			-20
		]
	], {
		trato: .8,
		crias: .03,
		rara: .35,
		edad: 16
	}),
	tortuga: e("Reptiles", "Tortuga", "una tortuga", [
		40,
		40,
		90,
		110,
		.7
	], "Te ha mirado muy despacio.", [
		"De tierra",
		[
			"De agua",
			.5,
			-12
		],
		[
			"Leopardo",
			3,
			8
		],
		["Rusa", 1.2],
		[
			"Mediterránea",
			1.4,
			5
		],
		[
			"Estrellada",
			6,
			6
		]
	], {
		trato: .25,
		crias: .04
	}),
	gecko: e("Reptiles", "Gecko", "un gecko", [
		14,
		40,
		80,
		160,
		.8
	], "Se ha quedado pegado al cristal, mirándote, durante una hora.", [
		"Leopardo",
		["Crestado", 1.3],
		[
			"Tokay",
			1.1,
			-3
		],
		[
			"De cola gorda",
			1.4,
			1
		],
		[
			"Diurno de Madagascar",
			1.5,
			-4
		]
	], {
		trato: .3,
		crias: .1,
		rara: .1,
		edad: 12
	}),
	dragon: e("Reptiles", "Dragón barbudo", "un dragón barbudo", [
		11,
		60,
		130,
		260,
		1
	], "Ha inflado la barba para impresionarte. Ha funcionado.", [
		"Clásico",
		["Citrus", 1.8],
		["Lomo de cuero", 1.6],
		["Rojo", 2.2],
		["Blanco", 2.8]
	], {
		trato: .5,
		crias: .1,
		rara: .15,
		edad: 12
	}),
	camaleon: e("Reptiles", "Camaleón", "un camaleón", [
		6,
		null,
		220,
		290,
		.9
	], "Llevas diez minutos buscándolo. Está delante.", [
		"Velado",
		["Pantera", 2],
		[
			"De Jackson",
			1.6,
			1
		],
		["Pantera rosa", 2.8]
	], {
		trato: .15,
		crias: .08,
		rara: .3,
		edad: 16
	}),
	iguana: e("Reptiles", "Iguana", "una iguana", [
		16,
		50,
		140,
		340,
		.9
	], "Ha ocupado el sitio más soleado de la casa. Era el tuyo.", [
		"Verde",
		["Azul", 2.5],
		["Roja", 2.2],
		[
			"Rinoceronte",
			5,
			2
		],
		["Albina", 6]
	], {
		trato: .3,
		crias: .04,
		rara: .2,
		edad: 16
	}),
	serpiente: e("Reptiles", "Serpiente", "una serpiente", [
		20,
		60,
		170,
		190,
		.8
	], "Las visitas han decidido quedarse en el pasillo.", [
		"Del maíz",
		[
			"Pitón bola",
			1.4,
			5
		],
		[
			"Falsa coral",
			1.2,
			-4
		],
		["Rey de California", 1.1],
		[
			"Boa constrictor",
			1.7,
			4
		],
		["Pitón verde", 3],
		[
			"Pitón albina",
			3.4,
			4
		]
	], {
		trato: .2,
		crias: .05,
		rara: .15,
		edad: 18
	}),
	erizo: e("Exóticas", "Erizo africano", "un erizo africano", [
		5,
		60,
		190,
		190,
		1.1
	], "Se ha hecho una bola. Al rato ha asomado la nariz.", [
		"Sal y pimienta",
		["Canela", 1.3],
		["Chocolate", 1.4],
		["Albino", 1.7]
	], {
		trato: .45,
		crias: .1,
		rara: .3,
		edad: 14
	}),
	petauro: e("Exóticas", "Petauro del azúcar", "un petauro del azúcar", [
		11,
		null,
		380,
		300,
		1.4
	], "Ha planeado desde la estantería hasta tu cabeza.", [
		"Gris clásico",
		["Leucístico", 3.5],
		["Platino", 2.6],
		["Mosaico", 4.5]
	], {
		trato: .75,
		crias: .08,
		rara: .45,
		edad: 18
	}),
	ajolote: e("Exóticas", "Ajolote", "un ajolote", [
		12,
		null,
		95,
		170,
		1
	], "Sonríe. O tiene la boca así, no está claro.", [
		"Rosa",
		["Silvestre", .8],
		["Dorado", 1.5],
		["Azul", 1.8],
		["Negro", 1.6]
	], {
		trato: .15,
		crias: .12,
		rara: .3,
		edad: 14
	}),
	tarantula: e("Exóticas", "Tarántula", "una tarántula", [
		17,
		null,
		75,
		60,
		.6
	], "Has comprobado tres veces que la tapa cierra bien.", [
		"De rodillas rojas",
		["Azul cobalto", 2.2],
		["Rosa chilena", .8],
		["De rayas blancas", 1.3],
		["Verde y naranja", 1.8]
	], {
		trato: .05,
		crias: .02,
		rara: .25,
		edad: 18
	}),
	cerdito: e("Exóticas", "Cerdo vietnamita", "un cerdo vietnamita", [
		15,
		90,
		260,
		540,
		1.7
	], "Ha aprendido a abrir la nevera antes que a venir cuando lo llaman.", [
		"Negro",
		["Manchado", 1.2],
		["Rosa", 1.1],
		["Rojizo", 1.3]
	], {
		trato: .9,
		pasea: true,
		crias: .1,
		rara: .3,
		espacio: "terreno",
		edad: 18
	}),
	caballo: e("Exóticas", "Caballo", "un caballo", [
		27,
		700,
		3800,
		3900,
		2.2
	], "Ha apoyado la cabeza en tu hombro como si te conociera de antes.", [
		["Cruzado", .5],
		"Hispano-bretón",
		["Pura raza española", 2.6],
		["Árabe", 2.9],
		[
			"Poni",
			.6,
			3
		],
		["Palomino", 1.8],
		["Pinto americano", 1.7],
		["Appaloosa", 1.9],
		[
			"Frisón",
			3.4,
			-6
		]
	], {
		salud: .8,
		trato: .9,
		pasea: true,
		crias: .05,
		rara: .2,
		espacio: "terreno",
		edad: 18
	}),
	fenec: e("Exóticas", "Fénec", "un fénec", [
		12,
		null,
		2100,
		620,
		1.7
	], "Oye abrirse una bolsa a tres habitaciones de distancia.", ["Zorro del desierto"], {
		trato: .55,
		crias: .03,
		rara: .75,
		espacio: "terreno",
		edad: 21
	}),
	capibara: e("Exóticas", "Capibara", "un capibara", [
		10,
		null,
		2900,
		1500,
		2.1
	], "Se ha metido en el agua y no ha tenido prisa por salir. Nadie ha tenido prisa.", ["Capibara mayor"], {
		trato: .85,
		crias: .06,
		rara: .8,
		espacio: "terreno",
		edad: 21
	}),
	lemur: e("Exóticas", "Lémur de cola anillada", "un lémur de cola anillada", [
		19,
		null,
		4200,
		1700,
		1.8
	], "Ha tomado el sol con los brazos abiertos. Los vecinos han hecho fotos.", ["Criado en cautividad, con permisos"], {
		trato: .6,
		crias: .02,
		rara: .88,
		espacio: "terreno",
		edad: 25
	})
};
/** Los que no son de ninguna raza. */
var SIN_RAZA = /* @__PURE__ */ new Set([
	"Mestizo",
	"Común europeo",
	"Naranja",
	"Esmoquin",
	"Calicó",
	"Cruzado"
]);
var IDS_ESPECIE = Object.keys(ESPECIES);
/** `apego`, cuánto crece el cariño; `lio`, lo que se mete en problemas; `cambio`, cómo lleva las novedades. */
var PERSONALIDADES = {
	juguetona: {
		apego: 1.15,
		lio: .12,
		cambio: 1,
		detalle: "Siempre quiere más"
	},
	tranquila: {
		apego: 1,
		lio: .02,
		cambio: 1.3,
		detalle: "Nada le quita el sueño"
	},
	miedosa: {
		apego: .9,
		lio: .05,
		cambio: -1.4,
		detalle: "Los cambios le cuestan"
	},
	independiente: {
		apego: .7,
		lio: .06,
		cambio: -.4,
		detalle: "Te quiere, a su manera"
	},
	cariñosa: {
		apego: 1.35,
		lio: .03,
		cambio: .6,
		detalle: "No se separa de ti"
	},
	traviesa: {
		apego: 1,
		lio: .3,
		cambio: .8,
		detalle: "Algo está tramando"
	},
	glotona: {
		apego: 1.05,
		lio: .12,
		cambio: .8,
		detalle: "Hay que vigilar la comida"
	},
	protectora: {
		apego: 1.2,
		lio: .05,
		cambio: -.7,
		detalle: "Vigila la puerta y a los suyos"
	},
	curiosa: {
		apego: 1,
		lio: .14,
		cambio: 1.4,
		detalle: "Todo le interesa"
	}
};
var TRAVESURAS = [
	"{mascota} se ha comido medio sofá. La otra mitad la ha dejado para mañana.",
	"{mascota} ha tirado un jarrón y ha mirado a otro lado.",
	"{mascota} se ha escapado dos horas. Ha vuelto con cara de no haber hecho nada.",
	"{mascota} ha encontrado la comida de Navidad antes que los invitados."
];
var CUIDADOS = {
	jugar: {
		nombre: "Jugar y pasar tiempo",
		detalle: "Lo que más os une",
		coste: 0,
		salud: 0,
		bienestar: 9,
		carino: 9,
		textos: ["Has pasado más tiempo con {mascota}. Ya te reconoce por los pasos.", "{mascota} y tú habéis inventado un juego. Las reglas solo las entiende ella."]
	},
	pasear: {
		nombre: "Dar buenos paseos",
		detalle: "Le sienta bien, y a ti también",
		coste: 0,
		salud: 5,
		bienestar: 10,
		carino: 6,
		textos: ["{mascota} y tú os habéis aficionado a los paseos largos.", "Has descubierto medio barrio detrás de {mascota}."]
	},
	alimentar: {
		nombre: "Mejorar su alimentación",
		detalle: "Vivirá más y mejor",
		coste: 90,
		salud: 7,
		bienestar: 4,
		carino: 1,
		textos: ["Has cambiado la comida de {mascota} por una mejor. Lo ha notado antes que tú la factura."]
	},
	higiene: {
		nombre: "Aseo e higiene",
		detalle: "Baño, limpieza y uñas",
		coste: 25,
		salud: 4,
		bienestar: 5,
		carino: 0,
		textos: ["Has aseado a {mascota}. Has terminado tú con más agua encima.", "Todo limpio en el rincón de {mascota}. Durará un par de horas."]
	},
	revision: {
		nombre: "Revisión en el veterinario",
		detalle: "Previene y detecta a tiempo",
		coste: 65,
		salud: 6,
		bienestar: -2,
		carino: -1,
		textos: ["{mascota} ha pasado su revisión. El veterinario ha necesitado ayuda y una toalla."]
	},
	tratar: {
		nombre: "Tratamiento veterinario",
		detalle: "Para curar lo que tiene",
		coste: 0,
		salud: 0,
		bienestar: 0,
		carino: 2,
		textos: []
	}
};
/** `grave`, de 1 a 3: lo que cuesta curarlo y lo que puede pasar si no se cura. */
var MALES = [
	{
		nombre: "una infección",
		grave: 1,
		peso: 4
	},
	{
		nombre: "problemas de estómago",
		grave: 1,
		peso: 4
	},
	{
		nombre: "un problema de piel",
		grave: 1,
		peso: 3
	},
	{
		nombre: "una herida que no cierra",
		grave: 1,
		peso: 2
	},
	{
		nombre: "problemas en las articulaciones",
		grave: 2,
		peso: 3,
		desde: .5
	},
	{
		nombre: "un problema de riñón",
		grave: 2,
		peso: 2,
		desde: .4
	},
	{
		nombre: "problemas de respiración",
		grave: 2,
		peso: 2
	},
	{
		nombre: "el corazón delicado",
		grave: 3,
		peso: 1.5,
		desde: .55
	},
	{
		nombre: "un tumor",
		grave: 3,
		peso: 1.2,
		desde: .45
	}
];
var COSTE_MAL = [
	0,
	110,
	360,
	950
];
var NOMBRES_MASCOTA = [
	"Luna",
	"Coco",
	"Nala",
	"Max",
	"Simba",
	"Kira",
	"Thor",
	"Lola",
	"Rocky",
	"Mía",
	"Toby",
	"Nube",
	"Churro",
	"Canela",
	"Pipa",
	"Zeus",
	"Lenteja",
	"Trufa",
	"Bruno",
	"Gala",
	"Pancho",
	"Miga",
	"Olivia",
	"Turrón",
	"Chispa",
	"Noa",
	"Golfo",
	"Croqueta",
	"Brasa",
	"Pixel",
	"Mochi",
	"Tango",
	"Ginebra",
	"Bizcocho",
	"Ulises",
	"Perla",
	"Garbanzo",
	"Dora",
	"Kiwi",
	"Romeo"
];
export { CATEGORIAS_MASCOTA, COSTE_MAL, CUIDADOS, ESPECIES, IDS_ESPECIE, MALES, NOMBRES_MASCOTA, PERSONALIDADES, SIN_RAZA, TRAVESURAS };
