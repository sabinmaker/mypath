/**
 * Cómo viste cada club y cómo es su escudo. Las equipaciones usan los colores y el dibujo por el que se le reconoce (rayas, franja, mitades...).
 * Los escudos son diseños propios, con iniciales y un símbolo sencillo: los oficiales son marcas registradas y no se copian, ni tampoco patrocinadores ni fabricantes.
 * Puesto de memoria, sin consultar la equipación de cada temporada.
 */
export type Patron = 'liso' | 'rayas' | 'finas' | 'aros' | 'franja' | 'banda' | 'mitades' | 'diagonal' | 'cuartos' | 'mangas' | 'faja' | 'cruz' | 'pico' | 'lado';
export type Forma = 'clasico' | 'punta' | 'redondo' | 'recto' | 'rombo' | 'ovalo' | 'cinta';
export type Campo = 'liso' | 'rayas' | 'partido' | 'cuartos' | 'faja' | 'banda' | 'jefe';
export type Emblema = 'balon' | 'estrella' | 'corona' | 'torre' | 'olas' | 'sol' | 'rayo' | 'alas' | 'arbol' | 'monte' | 'llama' | 'ancla' | 'barco' | 'cuernos' | 'garra' | 'flor' | 'rueda' | 'cruz' | 'pico' | 'luna';
export interface Estilo {
  patron: Patron; cuerpo: string; segundo: string; detalle: string; pantalon: string; medias: string;
  iniciales: string; emblema: Emblema; forma: Forma; campo: Campo;
}

const C: Record<string, string> = {
  r: '#c8202f', b: '#ffffff', a: '#1d4fa3', m: '#14284b', c: '#6cb4e4', n: '#1b1b1b', y: '#f6c921', v: '#12805c', g: '#7a1f3d', o: '#ee6c23', p: '#5b2d8e', s: '#a7b0b8', t: '#1f9aa3', k: '#efe6cf', d: '#c79a3b',
};
/** «id patrón cuerpo+segundo+detalle+pantalón+medias iniciales emblema forma campo» */
const leer = (liga: string, texto: string): [string, Estilo][] => texto.trim().split('\n').map((l) => {
  const [id, patron, col, iniciales, emblema, forma, campo] = l.trim().split(/\s+/) as [string, Patron, string, string, Emblema, Forma, Campo], [cuerpo, segundo, detalle, pantalon, medias] = [...col].map((x) => C[x]!) as [string, string, string, string, string];
  return [`${liga}${id.replaceAll('_', ' ')}`, { patron, cuerpo, segundo, detalle, pantalon, medias, iniciales, emblema, forma, campo }];
});

export const ESTILOS: Record<string, Estilo> = Object.fromEntries([
  ...leer('laliga-', `
    barcelona rayas agyam BAR balon ovalo cuartos
    real-madrid liso bmdbb RM estrella punta jefe
    villarreal liso yaayy VIL sol recto liso
    atletico-de-madrid rayas rbaar ATM estrella punta rayas
    real-betis rayas vbdbv BET sol clasico rayas
    celta liso cbrbc CEL cruz clasico liso
    getafe liso abraa GET alas clasico jefe
    rayo-vallecano banda brnbb RAY estrella clasico banda
    valencia liso bnonb VAL sol punta jefe
    real-sociedad rayas abdbb RS olas clasico rayas
    espanyol rayas abraa ESP sol clasico rayas
    athletic-club rayas rbnnn ATH arbol recto partido
    sevilla liso brrbn SEV torre punta partido
    alaves rayas abnaa ALA torre punta rayas
    elche franja bvvbb ELC arbol recto faja
    levante rayas agyaa LEV alas clasico partido
    osasuna liso rmmmm OSA corona clasico jefe
    racing-de-santander liso bvnnn RAC barco redondo jefe
    deportivo-de-la-coruna rayas abdaa DEP torre redondo banda
    malaga rayas cbmcc MAL ancla recto rayas`),
  ...leer('premier-', `
    arsenal mangas rbmbr ARS torre recto liso
    manchester-city liso cbmbc MC olas punta jefe
    manchester-united liso rbnbn MU rueda clasico jefe
    aston-villa mangas gcybc AV garra clasico liso
    liverpool liso rbyrr LIV llama recto jefe
    bournemouth rayas rnnnn BOU balon punta partido
    sunderland rayas rbnnr SUN rueda clasico cuartos
    brighton rayas abyab BHA olas recto liso
    brentford rayas rbnnn BRE flor redondo liso
    chelsea liso abdab CHE garra redondo liso
    fulham liso bnrnb FUL torre recto partido
    newcastle-united rayas nbcnn NEW ancla clasico rayas
    everton liso abybb EVE estrella clasico liso
    leeds-united liso baybb LEE flor clasico banda
    crystal-palace rayas aryaa CP pico redondo partido
    nottingham-forest liso rbbbr NF monte clasico liso
    tottenham liso bmmmb TOT balon ovalo jefe
    coventry-city liso cbmcc COV rueda redondo liso
    hull-city rayas onnnn HUL ancla recto liso
    ipswich-town mangas abrba IPS cuernos recto liso`),
  ...leer('seriea-', `
    inter rayas andnn INT estrella redondo liso
    napoli liso cbabc NAP sol redondo liso
    roma liso googn ROM torre clasico jefe
    como liso abdaa COM olas clasico faja
    milan rayas rnbbn MIL cruz ovalo partido
    juventus rayas nbdbb JUV cuernos recto rayas
    atalanta rayas andnn ATA flor redondo partido
    bologna rayas armba BOL torre ovalo partido
    lazio liso cbmbb LAZ alas recto jefe
    udinese rayas bnnbb UDI pico redondo partido
    sassuolo rayas vnbnv SAS monte clasico rayas
    torino liso gbdbg TOR monte clasico liso
    parma cruz bnybb PAR cruz ovalo partido
    cagliari mitades raaaa CAG olas clasico partido
    fiorentina liso pbrpp FIO torre clasico liso
    genoa mitades rmymm GEN ancla clasico partido
    lecce rayas yraay LEC sol ovalo rayas
    frosinone liso yaaaa FRO cuernos clasico jefe
    monza faja rbbrr MON corona punta liso
    venezia liso novnn VEN barco recto jefe`),
  ...leer('bundesliga-', `
    bayern-munich liso rbmrr BAY monte recto liso
    borussia-dortmund liso ynnny DOR estrella clasico jefe
    rb-leipzig liso bryrb LEI rayo clasico jefe
    stuttgart franja brrbb STU cuernos punta faja
    hoffenheim liso abbaa HOF olas clasico banda
    bayer-leverkusen liso rnnnr LEV llama redondo partido
    friburgo liso rnbnr FRE arbol clasico partido
    eintracht-francfort rayas nrbnn FRA torre recto rayas
    augsburgo liso brvbb AUG arbol clasico partido
    mainz-05 liso rbbbr MAI rueda redondo liso
    union-berlin liso rbybr UNI monte recto liso
    borussia-monchengladbach liso bnvbb MON estrella punta faja
    hamburgo liso bnrra HAM ancla recto cuartos
    colonia liso brrbr KOL torre redondo jefe
    werder-bremen liso vbbbv BRE ancla clasico liso
    schalke-04 liso abbba SCH monte clasico liso
    elversberg rayas nbbnn ELV monte recto partido
    paderborn liso annna PAD olas redondo partido`),
  ...leer('ligue1-', `
    paris-saint-germain faja mrbmm PSG luna redondo faja
    lens rayas rynnr LEN llama clasico rayas
    lille liso rmbmr LIL garra recto partido
    lyon faja bramb LYO garra recto partido
    marsella liso bcdbb MAR olas clasico jefe
    rennes liso rnnnr REN flor ovalo partido
    monaco diagonal rbdbr MON ancla clasico banda
    estrasburgo liso abraa EST pico redondo jefe
    toulouse liso pbbpp TOU cruz redondo liso
    lorient liso onnno LOR olas clasico partido
    paris-fc liso mccmm PFC luna redondo jefe
    brest liso rbbbr BRE barco clasico jefe
    angers rayas nbdnn ANG torre clasico rayas
    le-havre mitades cmbmc HAV ancla ovalo partido
    auxerre liso baabb AUX cruz recto cuartos
    niza rayas rndnn NIC pico punta rayas
    troyes liso abbaa TRO estrella recto banda
    le-mans liso ryyrr LM rueda redondo jefe`),
  ...leer('saudi-', `
    al-hilal liso abbaa HIL luna redondo liso
    al-nassr liso yaaay NAS sol punta partido
    al-ahli liso vbbvv AHL corona clasico jefe
    al-ittihad rayas ynnnn ITT garra punta rayas
    al-qadsiah liso ryyrr QAD torre recto jefe
    neom liso akkaa NEO rayo ovalo banda
    al-shabab liso bnnbb SHA estrella redondo partido
    al-ettifaq liso rvbbr ETT ancla clasico partido
    al-taawoun liso yaaay TAA alas recto liso
    al-diriyah liso gkkgg DIR torre ovalo jefe
    al-kholood franja ryyrr KHO llama redondo banda
    al-khaleej aros yvvvy KHA barco clasico faja
    al-fateh mitades avbaa FAT arbol punta partido
    al-fayha liso oaaao FAY sol rombo liso
    al-riyadh rayas rnnnr RIY arbol recto rayas
    al-hazem faja abbaa HAZ monte redondo faja
    al-faisaly liso gbbgg FAI pico punta banda
    abha diagonal abbab ABH monte clasico banda`),
  ...leer('argentina-', `
    river-plate banda brnnb RIV barco punta banda
    boca-juniors franja ayyaa BOC estrella clasico faja
    racing-club rayas cbmmc RAC estrella punta rayas
    estudiantes-de-la-plata rayas rbnnb EST pico redondo rayas
    rosario-central rayas ayyay CEN corona clasico rayas
    velez-sarsfield pico baaab VEL alas punta banda
    lanus liso gbbgg LAN torre redondo liso
    argentinos-juniors diagonal rbbrr ARG llama clasico banda
    independiente liso rbbar IND torre punta liso
    talleres rayas mbbmm TAL rueda recto rayas
    san-lorenzo rayas arbab SLO cruz clasico rayas
    belgrano liso cnnnc BEL sol redondo jefe
    huracan liso brrbb HUR alas redondo liso
    tigre faja arrab TIG garra punta faja
    platense faja bnnnb PLA pico recto faja
    union rayas rbaab UNI balon clasico rayas
    defensa-y-justicia liso yvvvy DEF pico punta partido
    independiente-rivadavia liso abbaa RIV monte clasico jefe
    newells-old-boys mitades rnnnn NEW balon punta partido
    gimnasia-de-la-plata franja bmmmb GLP rueda clasico faja
    instituto rayas rbbbr INS estrella recto rayas
    central-cordoba rayas nbbnn CCO rueda redondo rayas
    barracas-central rayas rbbbr BAR torre ovalo rayas
    deportivo-riestra liso nbbnn RIE rayo recto banda
    atletico-tucuman rayas cbbnc TUC sol clasico rayas
    banfield rayas vbbvv BAN arbol redondo rayas
    sarmiento liso vbbvv SAR sol punta jefe
    aldosivi rayas yvvvy ALD ancla clasico rayas
    gimnasia-de-mendoza rayas bnnnb GIM monte recto rayas
    estudiantes-de-rio-cuarto liso cbbcc ERC olas ovalo jefe`),
  ...leer('brasileirao-', `
    flamengo aros rnbbr FLA olas clasico faja
    palmeiras liso vbbbv PAL arbol redondo liso
    cruzeiro liso abbba CRU estrella redondo liso
    fluminense rayas gvbbb FLU flor clasico rayas
    bahia liso baraa BAH barco redondo partido
    botafogo rayas nbbnn BOT estrella punta liso
    atletico-mineiro rayas nbbnb CAM pico clasico rayas
    athletico-paranaense banda rnbnr CAP rayo recto banda
    sao-paulo franja brnbb SAO corona punta jefe
    corinthians liso bnnnb COR ancla redondo partido
    santos liso bnnbb SAN olas clasico rayas
    red-bull-bragantino liso brrbr BRA cuernos recto jefe
    vasco-da-gama diagonal nbrnn VAS barco clasico banda
    gremio rayas cnbnb GRE estrella redondo rayas
    internacional liso rbbbb INT llama redondo cuartos
    mirassol liso yvvvy MIR sol punta partido
    coritiba franja bvvnb CFC flor redondo faja
    vitoria aros rnnnn VIT garra punta faja
    remo liso mbbbm REM ancla clasico banda
    chapecoense liso vbbvv CHA monte recto jefe`),
  ...leer('nba-', `
    boston-celtics lado vbdvv BOS estrella clasico liso
    new-york-knicks lado aobaa NY torre punta jefe
    toronto-raptors pico rnsrr TOR corona punta liso
    brooklyn-nets lado nbbnn BKN torre recto liso
    detroit-pistons lado arbaa DET rueda redondo liso
    cleveland-cavaliers lado gyygg CLE estrella recto jefe
    philadelphia-76ers franja arbaa PHI estrella redondo jefe
    milwaukee-bucks lado vkkvv MIL arbol clasico liso
    chicago-bulls lado rnbrr CHI rueda punta liso
    indiana-pacers finas myymm IND rayo redondo liso
    atlanta-hawks lado rybrr ATL sol punta partido
    orlando-magic finas abnaa ORL estrella rombo liso
    charlotte-hornets finas tpbtt CHA alas punta liso
    miami-heat lado nrynn MIA olas clasico liso
    washington-wizards aros rmbrr WAS luna redondo faja
    oklahoma-city-thunder lado cobcc OKC rayo clasico jefe
    denver-nuggets franja myrmm DEN rayo clasico jefe
    minnesota-timberwolves lado mvcmm MIN luna recto liso
    portland-trail-blazers banda nrbnn POR rueda recto banda
    utah-jazz lado pcbpp UTA monte ovalo faja
    los-angeles-lakers lado ypbyy LAL olas recto liso
    phoenix-suns pico pobpp PHX sol recto banda
    los-angeles-clippers lado mrbmm LAC barco redondo jefe
    golden-state-warriors franja ayyaa GSW sol redondo liso
    sacramento-kings lado psbpp SAC corona clasico liso
    san-antonio-spurs lado nssnn SAS rueda rombo liso
    houston-rockets lado rnsrr HOU alas punta liso
    new-orleans-pelicans lado mdrmm NOP pico clasico liso
    dallas-mavericks lado asmaa DAL estrella clasico partido
    memphis-grizzlies lado mcymm MEM garra recto liso`),
  ...leer('invitado:', `
    PSV_Eindhoven rayas rbnnb PSV flor ovalo faja
    Feyenoord mitades rbnnn FEY rueda redondo partido
    Porto rayas abdaa POR torre redondo cuartos
    Sporting_CP aros vbnnv SCP garra punta liso
    Club_Brujas rayas annnn BRU corona redondo rayas
    Slavia_Praga mitades rbbbr SLA estrella redondo partido
    Galatasaray mitades yrrrr GAL luna clasico partido
    Shakhtar_Donetsk rayas onnnn SHA llama clasico partido
    Celtic aros vbbbb CEL cruz punta liso
    AEK_Atenas liso ynnny AEK pico recto liso
    LASK rayas nbbnn LSK torre recto rayas
    Viking liso mbbbm VIK barco clasico jefe
    Bodø/Glimt liso ynnyy BOD monte clasico liso
    Olympiacos rayas rbbrr OLY llama redondo rayas`),
]);

const PATRONES: Patron[] = ['liso', 'liso', 'rayas', 'rayas', 'mangas', 'franja', 'banda', 'aros', 'mitades', 'faja', 'cuartos', 'pico'];
const DE_CANCHA: Patron[] = ['lado', 'lado', 'lado', 'finas', 'franja', 'pico', 'banda'];
const EMBLEMAS: Emblema[] = ['balon', 'estrella', 'corona', 'torre', 'olas', 'sol', 'rayo', 'alas', 'arbol', 'monte', 'llama', 'ancla', 'barco', 'cuernos', 'garra', 'flor', 'rueda', 'cruz', 'pico', 'luna'];
const FORMAS: Forma[] = ['clasico', 'punta', 'redondo', 'recto', 'rombo', 'ovalo', 'cinta'];
const CAMPOS: Campo[] = ['liso', 'rayas', 'partido', 'cuartos', 'faja', 'banda', 'jefe'];
const suma = (t: string) => { let h = 2166136261; for (const x of t) h = Math.imul(h ^ x.charCodeAt(0), 16777619); h = Math.imul(h ^ (h >>> 15), 2246822507); return (h ^ (h >>> 13)) >>> 0; };
const SOBRA = /^(de|del|la|las|el|los|y|instituto|colegio|universidad)$/i;

/** El de un club de verdad, o uno propio y siempre igual para los inventados y los centros de estudios. */
export function estiloDe(club: { id: string; nombre: string; colores: [string, string]; deporte?: string }): Estilo {
  const hecho = ESTILOS[club.id];
  if (hecho) return hecho;
  const n = suma(club.id), [a, b] = club.colores, palabras = club.nombre.split(/[\s-]+/).filter((x) => x && !SOBRA.test(x) && !/^\d+$/.test(x));
  const patrones = club.deporte === 'baloncesto' || club.deporte === 'voleibol' ? DE_CANCHA : PATRONES;
  return {
    patron: patrones[n % patrones.length]!, cuerpo: a, segundo: b, detalle: b, pantalon: (n >>> 4) % 3 ? a : b, medias: (n >>> 6) % 2 ? a : b,
    iniciales: ((palabras.length > 1 ? palabras.map((x) => x[0]).join('') : palabras[0] ?? club.nombre).slice(0, 3)).toUpperCase(),
    emblema: EMBLEMAS[(n >>> 8) % EMBLEMAS.length]!, forma: FORMAS[(n >>> 13) % FORMAS.length]!, campo: CAMPOS[(n >>> 17) % CAMPOS.length]!,
  };
}
