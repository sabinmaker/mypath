import { fichero, type Pais } from './tipos';

const p = fichero('Oceanía', { sanidad: ['publica', 0.95], escuela: 'britanica' });
const isla = fichero('Oceanía', { sanidad: ['publica', 0.62], escuela: 'britanica', universidad: [700, 1800], recorte: 0.6, pension: 0.35, ayudas: 0.15, leyes: { trabajar: 15, jubilacion: 60, conducir: 17, visado: 1 } });

/** Valores: precios, sueldos, alquiler, venta, abanico de sueldos, paro y esperanza de vida. */
export const OCEANIA: Pais[] = [
  p('au', 'Australia', ['Dólar australiano', '$'], 'inglés', { inglesa: 74, irlandesa: 6, italiana: 4, griega: 2, china: 6, india: 5, vietnamita: 2, polinesia: 1 }, [1.35, 1.95, 17, 4500, 1, 4.2, 83], { zonas: ['trastasman'], universidad: [6500, 15_000], leyes: { trabajar: 15, bodaIgualitaria: true, jubilacion: 67, escolar: 17, nacionalidad: 4 } },
    'Sídney 5450 1.65 c; Melbourne 5200 1.2 c; Brisbane 2700 1.25 c; Perth 2310 1.2 c; Adelaida 1450 1.05 c; Gold Coast 720 1.35 c; Canberra 470 1.2; Newcastle de Australia 510 1.05 c; Hobart 250 0.95 c; Darwin 150 1 c; Cairns 160 0.95 c; Geelong 300 0.95 c; Townsville 185 0.8 c; Bendigo 103 0.8; Alice Springs 26 0.95; Byron Bay 10 2 c'),
  p('nz', 'Nueva Zelanda', ['Dólar neozelandés', '$'], 'inglés', { inglesa: 70, polinesia: 20, china: 5, india: 5 }, [1.25, 1.4, 14, 3900, 1, 5, 82], { zonas: ['trastasman'], universidad: [4300, 9000], sanidad: ['publica', 0.93], leyes: { trabajar: 15, conducir: 16, bodaIgualitaria: true } },
    'Auckland 1530 1.4 c; Christchurch 395 1 c; Wellington 215 1.3 c; Hamilton de Waikato 185 1; Tauranga 160 1.15 c; Dunedin 132 0.8 c; Palmerston North 90 0.8; Napier 67 0.95 c; Nelson 55 1 c; Rotorua 58 0.85; Queenstown 30 1.75 m; Invercargill 51 0.6 c'),
  isla('pg', 'Papúa Nueva Guinea', ['Kina', 'K'], 'inglés', { pacifica: 1 }, [0.75, 0.2, 5, 900, 1.6, 2.8, 66], { sanidad: ['publica', 0.45], leyes: { nacionalidad: 8 } },
    'Puerto Moresby 365 1.6 c; Lae 150 1 c; Monte Hagen 47 0.7 m; Madang 29 0.7 c; Kokopo 26 0.7 c; Goroka 25 0.65 m'),
  isla('fj', 'Fiyi', ['Dólar fiyiano', '$'], 'inglés', { pacifica: 60, india: 38, polinesia: 2 }, [0.65, 0.3, 5, 950, 1.3, 4.5, 68], { leyes: { jubilacion: 55 } },
    'Suva 93 1.2 c; Nadi 71 1.05 c; Lautoka 71 0.85 c; Labasa 28 0.65 c; Nausori 57 0.75; Savusavu 7 0.95 c'),
  isla('ws', 'Samoa', ['Tala', '$'], 'inglés', { polinesia: 1 }, [0.65, 0.26, 4, 750, 1.25, 5, 73], {},
    'Apia 36 1.1 c; Vaitele 8 0.85; Salelologa 5 0.7 c; Lalomanu 1 0.75 c'),
  isla('vu', 'Vanuatu', ['Vatu', 'Vt'], 'inglés', { pacifica: 1 }, [0.78, 0.24, 5, 900, 1.3, 5, 70], { leyes: { nacionalidad: 10 } },
    'Port Vila 49 1.2 c; Luganville 18 0.85 c; Isangel 2 0.6 c; Norsup 3 0.55 c'),
  isla('sb', 'Islas Salomón', ['Dólar salomonense', '$'], 'inglés', { pacifica: 97, polinesia: 3 }, [0.78, 0.2, 5, 850, 1.4, 2, 70], { sanidad: ['publica', 0.5], leyes: { nacionalidad: 10 } },
    'Honiara 95 1.3 c; Auki 7 0.75 c; Gizo 7 0.85 c; Noro 5 0.75 c; Kirakira 2 0.6 c'),
  isla('fm', 'Micronesia', ['Dólar estadounidense', '$'], 'inglés', { micronesia: 97, filipina: 3 }, [0.85, 0.3, 5, 850, 1.3, 9, 71], { escuela: 'estadounidense', sanidad: ['publica', 0.56], leyes: { conducir: 16 } },
    'Palikir 6 1 c; Weno 14 0.95 c; Kolonia 6 1 c; Colonia 3 1 c; Tofol 2 0.85 c'),
  isla('mh', 'Islas Marshall', ['Dólar estadounidense', '$'], 'inglés', { micronesia: 98, filipina: 2 }, [0.9, 0.34, 5.5, 900, 1.25, 7, 66], { escuela: 'estadounidense', sanidad: ['publica', 0.5], leyes: { conducir: 16 } },
    'Majuro 23 1.05 c; Ebeye 9 0.85 c; Jabor 1 0.75 c; Wotje 1 0.6 c'),
  isla('pw', 'Palaos', ['Dólar estadounidense', '$'], 'inglés', { micronesia: 78, filipina: 19, china: 3 }, [0.95, 0.5, 8, 1300, 1.25, 2, 73], { escuela: 'estadounidense', sanidad: ['publica', 0.66], leyes: { conducir: 16, jubilacion: 62, visado: 2, nacionalidad: 25 } },
    'Koror 11 1.1 c; Airai 3 0.95 c; Ngerulmud 1 0.85; Melekeok 1 0.8 c'),
  isla('ki', 'Kiribati', ['Dólar australiano', '$'], 'inglés', { micronesia: 1 }, [0.8, 0.22, 4, 700, 1.25, 9, 67], { sanidad: ['publica', 0.47], leyes: { nacionalidad: 7 } },
    'Tarawa Sur 63 1.1 c; Betio 18 1 c; Kiritimati 7 0.8 c; Bikenibeu 7 0.95 c'),
  isla('nr', 'Nauru', ['Dólar australiano', '$'], 'inglés', { micronesia: 93, pacifica: 4, china: 3 }, [1.05, 0.5, 6, 950, 1.2, 14, 64], { sanidad: ['publica', 0.52], leyes: { nacionalidad: 10 } },
    'Yaren 1 1 c; Denigomodu 2 1 c; Meneng 2 0.95 c; Aiwo 1 0.95 c'),
  isla('to', 'Tonga', ['Paʻanga', '$'], 'inglés', { polinesia: 98, china: 2 }, [0.78, 0.28, 4.5, 800, 1.25, 3, 72], {},
    'Nukuʻalofa 23 1.15 c; Neiafu 4 0.85 c; Pangai 1 0.7 c; ʻOhonua 1 0.7 c'),
  isla('tv', 'Tuvalu', ['Dólar australiano', '$'], 'inglés', { polinesia: 94, micronesia: 6 }, [0.88, 0.28, 4.5, 700, 1.15, 8, 68], { sanidad: ['publica', 0.5], leyes: { nacionalidad: 7 } },
    'Funafuti 6 1 c; Vaitupu 1 0.7 c; Nanumea 1 0.6 c'),
];
