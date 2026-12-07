/**
 * Registro de equipos y ligas para las páginas de aterrizaje (/equipo/[slug] y /liga/[slug]).
 *
 * Los nombres que llegan desde el catálogo son los del proveedor, en español
 * ("Camiseta local de Real Madrid 2026-27..."), así que la coincidencia se hace
 * sobre el nombre normalizado (sin acentos, minúsculas). Cada equipo declara sus
 * alias y, opcionalmente, patrones de exclusión para evitar falsos positivos
 * (por ejemplo "milan" no debe capturar "Inter de Milán").
 */

export type LeagueSlug =
  | "liga-mx"
  | "la-liga"
  | "premier-league"
  | "serie-a"
  | "bundesliga"
  | "ligue-1"
  | "selecciones"
  | "clubes-internacionales";

export type League = {
  slug: LeagueSlug;
  name: string;
  country: string;
  shortName: string;
  /** H1 de la página de la liga; se escribe completo porque el artículo cambia según el nombre. */
  h1: string;
  intro: string;
};

export type Team = {
  slug: string;
  name: string;
  league: LeagueSlug;
  country: string;
  city?: string;
  colors?: string[];
  aliases: string[];
  exclude?: string[];
  note?: string;
};

export const LEAGUES: League[] = [
  {
    slug: "liga-mx",
    name: "Liga MX",
    shortName: "Liga MX",
    h1: "Camisetas de la Liga MX",
    country: "México",
    intro:
      "La Liga MX es el torneo de fútbol más seguido en México. Aquí reunimos las camisetas de los clubes mexicanos, desde las ediciones de local y visitante de la temporada en curso hasta las retro y de aniversario.",
  },
  {
    slug: "la-liga",
    name: "LaLiga",
    shortName: "LaLiga",
    h1: "Camisetas de LaLiga",
    country: "España",
    intro:
      "LaLiga reúne a los clubes más reconocidos de España y es una de las ligas con más hinchas en México. Estas son las camisetas de sus equipos, en edición jugador y en tallas de S a 4XL.",
  },
  {
    slug: "premier-league",
    name: "Premier League",
    shortName: "Premier League",
    h1: "Camisetas de la Premier League",
    country: "Inglaterra",
    intro:
      "La Premier League es la liga con más audiencia del mundo y sus camisetas se ven en todas las canchas de México. Encuentra las de tu equipo en edición de local, visitante y retro.",
  },
  {
    slug: "serie-a",
    name: "Serie A",
    shortName: "Serie A",
    h1: "Camisetas de la Serie A",
    country: "Italia",
    intro:
      "La Serie A italiana tiene una historia llena de clásicos y camisetas inconfundibles. Aquí están las de los equipos italianos, con ediciones actuales y retro.",
  },
  {
    slug: "bundesliga",
    name: "Bundesliga",
    shortName: "Bundesliga",
    h1: "Camisetas de la Bundesliga",
    country: "Alemania",
    intro:
      "La Bundesliga combina estadios llenos y un fútbol directo. Reunimos las camisetas de los clubes alemanes que más buscan los hinchas mexicanos.",
  },
  {
    slug: "ligue-1",
    name: "Ligue 1",
    shortName: "Ligue 1",
    h1: "Camisetas de la Ligue 1",
    country: "Francia",
    intro:
      "La Ligue 1 francesa es la casa de algunos de los clubes más mediáticos de Europa. Estas son sus camisetas, de local, visitante y ediciones especiales.",
  },
  {
    slug: "selecciones",
    name: "Selecciones nacionales",
    shortName: "Selecciones",
    h1: "Camisetas de selecciones nacionales",
    country: "Internacional",
    intro:
      "Camisetas de selecciones nacionales para vivir cada torneo: la Selección Mexicana, las potencias sudamericanas, europeas y las selecciones africanas y asiáticas.",
  },
  {
    slug: "clubes-internacionales",
    name: "Clubes internacionales",
    shortName: "Clubes",
    h1: "Camisetas de clubes internacionales",
    country: "Internacional",
    intro:
      "Clubes de Portugal, Países Bajos, Turquía, Arabia Saudita, Sudamérica y la MLS. Camisetas de equipos con hinchadas enormes fuera de las cinco grandes ligas europeas.",
  },
];

const TEAM_LIST: Team[] = [
  // ── Liga MX ───────────────────────────────────────────────────────────────
  {
    slug: "america",
    name: "América",
    league: "liga-mx",
    country: "México",
    city: "Ciudad de México",
    colors: ["amarillo", "azul"],
    aliases: ["america"],
    exclude: ["copa america", "estados unidos de america"],
    note: "El Club América es el equipo con más títulos de la Liga MX. Sus camisetas amarillas y azules son de las más pedidas por los hinchas mexicanos, sobre todo en las ediciones de aniversario y visitante.",
  },
  {
    slug: "chivas",
    name: "Chivas",
    league: "liga-mx",
    country: "México",
    city: "Guadalajara",
    colors: ["rojo", "blanco"],
    aliases: ["chivas", "guadalajara"],
    note: "Chivas es el único club de la Liga MX que juega únicamente con futbolistas mexicanos. El rojo y blanco de Guadalajara es una de las camisetas más reconocibles del fútbol nacional.",
  },
  {
    slug: "cruz-azul",
    name: "Cruz Azul",
    league: "liga-mx",
    country: "México",
    city: "Ciudad de México",
    colors: ["azul"],
    aliases: ["cruz azul"],
    note: "La Máquina Cementera es uno de los cuatro grandes del fútbol mexicano. Su camiseta azul se busca tanto en la versión de local como en la segunda equipación y en las ediciones de aniversario.",
  },
  {
    slug: "tigres",
    name: "Tigres UANL",
    league: "liga-mx",
    country: "México",
    city: "Monterrey",
    colors: ["amarillo", "azul"],
    aliases: ["tigres"],
    note: "Los Tigres de la UANL dominaron la Liga MX en la última década y su amarillo es inconfundible en el estadio Universitario. Hay ediciones de local, visitante, alternativa y retro.",
  },
  {
    slug: "monterrey",
    name: "Rayados de Monterrey",
    league: "liga-mx",
    country: "México",
    city: "Monterrey",
    colors: ["azul", "blanco"],
    aliases: ["monterrey"],
    note: "Rayados es el otro gigante de Monterrey. Sus camisetas azules y blancas se piden mucho en temporada regular y en las ediciones especiales de aniversario.",
  },
  {
    slug: "toluca",
    name: "Deportivo Toluca",
    league: "liga-mx",
    country: "México",
    city: "Toluca",
    colors: ["rojo"],
    aliases: ["toluca"],
    note: "Los Diablos Rojos del Toluca son uno de los clubes con más títulos del fútbol mexicano. El rojo se combina con detalles blancos y negros en sus distintas equipaciones.",
  },
  {
    slug: "pumas",
    name: "Pumas UNAM",
    league: "liga-mx",
    country: "México",
    city: "Ciudad de México",
    colors: ["azul", "dorado"],
    aliases: ["pumas"],
    note: "Pumas UNAM representa a la Universidad Nacional y su hinchada es una de las más fieles del país. Su camiseta azul con detalles dorados es un clásico del fútbol universitario.",
  },
  {
    slug: "atlas",
    name: "Atlas FC",
    league: "liga-mx",
    country: "México",
    city: "Guadalajara",
    colors: ["rojo", "negro"],
    aliases: ["atlas"],
    note: "Atlas es el otro equipo de Guadalajara y bicampeón de la Liga MX en 2021 y 2022. Sus camisetas rojinegras tienen una identidad muy marcada.",
  },
  {
    slug: "leon",
    name: "León",
    league: "liga-mx",
    country: "México",
    city: "León",
    colors: ["verde"],
    aliases: ["leon"],
    note: "El Club León es conocido como La Fiera y ha ganado varios títulos de Liga MX. Su verde esmeralda es uno de los colores más distintivos del torneo.",
  },
  {
    slug: "necaxa",
    name: "Necaxa",
    league: "liga-mx",
    country: "México",
    city: "Aguascalientes",
    colors: ["rojo", "blanco"],
    aliases: ["necaxa"],
    note: "Los Rayos del Necaxa juegan en Aguascalientes y tienen una historia larga en el fútbol mexicano. Sus equipaciones rojas y blancas se buscan sobre todo en versión local y visitante.",
  },
  {
    slug: "atlante",
    name: "Atlante",
    league: "liga-mx",
    country: "México",
    city: "Cancún",
    colors: ["azul", "rojo"],
    aliases: ["atlante"],
    note: "Atlante es uno de los clubes históricos del fútbol mexicano y hoy juega en Cancún. Sus camisetas azules y rojas son un clásico para coleccionistas.",
  },
  {
    slug: "pachuca",
    name: "Pachuca",
    league: "liga-mx",
    country: "México",
    city: "Pachuca",
    colors: ["blanco", "azul"],
    aliases: ["pachuca"],
    note: "Los Tuzos del Pachuca son un referente de la formación de jugadores en México. Su camiseta blanca con detalles azules es sencilla y muy buscada.",
  },
  {
    slug: "puebla",
    name: "Puebla",
    league: "liga-mx",
    country: "México",
    city: "Puebla",
    colors: ["blanco", "azul"],
    aliases: ["puebla"],
    note: "El Club Puebla, la Franja, es uno de los equipos más antiguos del país. El blanco con la franja azul es su seña de identidad.",
  },
  {
    slug: "tijuana",
    name: "Xolos de Tijuana",
    league: "liga-mx",
    country: "México",
    city: "Tijuana",
    colors: ["rojo", "negro"],
    aliases: ["tijuana", "xolos"],
    note: "Los Xolos de Tijuana son el equipo fronterizo de la Liga MX y su camiseta roja y negra tiene una hinchada muy activa en Baja California.",
  },
  {
    slug: "mazatlan",
    name: "Mazatlán FC",
    league: "liga-mx",
    country: "México",
    city: "Mazatlán",
    colors: ["morado", "negro"],
    aliases: ["mazatlan"],
    note: "Mazatlán FC es el club más joven de la Liga MX y su camiseta morada y negra se volvió rápidamente un artículo buscado en Sinaloa.",
  },

  // ── LaLiga ────────────────────────────────────────────────────────────────
  {
    slug: "real-madrid",
    name: "Real Madrid",
    league: "la-liga",
    country: "España",
    city: "Madrid",
    colors: ["blanco"],
    aliases: ["real madrid"],
    note: "El Real Madrid es el club con más títulos de Europa. Su camiseta blanca es la más vendida del mundo y aquí está disponible en versión local, visitante, retro y ediciones especiales.",
  },
  {
    slug: "barcelona",
    name: "Barcelona",
    league: "la-liga",
    country: "España",
    city: "Barcelona",
    colors: ["azulgrana"],
    aliases: ["barcelona"],
    note: "El FC Barcelona y su azulgrana son un símbolo del fútbol ofensivo. La camiseta blaugrana se busca en versión local, visitante, retro y en las ediciones conmemorativas de cada temporada.",
  },
  {
    slug: "atletico-madrid",
    name: "Atlético de Madrid",
    league: "la-liga",
    country: "España",
    city: "Madrid",
    colors: ["rojo", "blanco"],
    aliases: ["atletico"],
    note: "El Atlético de Madrid y sus rayas rojiblancas tienen una de las hinchadas más pasionales de España. La camiseta del Atleti se pide mucho en edición de local y en versión retro.",
  },
  {
    slug: "betis",
    name: "Real Betis",
    league: "la-liga",
    country: "España",
    city: "Sevilla",
    colors: ["verde", "blanco"],
    aliases: ["betis"],
    note: "El Real Betis es el equipo verdiblanco de Sevilla y uno de los clubes con más seguidores de Andalucía. Sus camisetas de rayas verdes y blancas son un clásico.",
  },
  {
    slug: "athletic-bilbao",
    name: "Athletic Club",
    league: "la-liga",
    country: "España",
    city: "Bilbao",
    colors: ["rojo", "blanco"],
    aliases: ["athletic"],
    note: "El Athletic Club de Bilbao es conocido por su política de jugadores formados en casa. Su camiseta rojiblanca es una de las más antiguas del fútbol español.",
  },
  {
    slug: "valencia",
    name: "Valencia CF",
    league: "la-liga",
    country: "España",
    city: "Valencia",
    colors: ["blanco", "naranja"],
    aliases: ["valencia"],
    note: "El Valencia CF, los Che, es uno de los clubes históricos de España. Su camiseta blanca con detalles naranjas y negros se asocia a Mestalla.",
  },

  // ── Premier League ────────────────────────────────────────────────────────
  {
    slug: "manchester-united",
    name: "Manchester United",
    league: "premier-league",
    country: "Inglaterra",
    city: "Manchester",
    colors: ["rojo"],
    aliases: ["manchester united"],
    note: "Manchester United es uno de los clubes más seguidos del mundo y tiene una hinchada enorme en México. El rojo de Old Trafford se busca en local, visitante y en las retro de los años 90 y 2000.",
  },
  {
    slug: "liverpool",
    name: "Liverpool",
    league: "premier-league",
    country: "Inglaterra",
    city: "Liverpool",
    colors: ["rojo"],
    aliases: ["liverpool"],
    note: "El Liverpool FC y su himno en Anfield son historia del fútbol. Su camiseta roja es la más vendida de la Premier League después de la del United y hay versiones retro muy buscadas.",
  },
  {
    slug: "arsenal",
    name: "Arsenal",
    league: "premier-league",
    country: "Inglaterra",
    city: "Londres",
    colors: ["rojo", "blanco"],
    aliases: ["arsenal"],
    note: "Los Gunners del Arsenal juegan en el Emirates con su clásica camiseta roja y mangas blancas. Es una de las equipaciones más reconocibles de Londres.",
  },
  {
    slug: "chelsea",
    name: "Chelsea",
    league: "premier-league",
    country: "Inglaterra",
    city: "Londres",
    colors: ["azul"],
    aliases: ["chelsea"],
    note: "El Chelsea FC y su azul de Stamford Bridge tienen una de las hinchadas más grandes de Inglaterra. La camiseta azul se pide en local, visitante y en versiones retro de los 2000.",
  },
  {
    slug: "manchester-city",
    name: "Manchester City",
    league: "premier-league",
    country: "Inglaterra",
    city: "Manchester",
    colors: ["celeste"],
    aliases: ["manchester city"],
    note: "Manchester City domina la Premier League de la última década y su celeste es inconfundible. Hay ediciones de local, visitante y alternativas en todos los tonos.",
  },
  {
    slug: "newcastle",
    name: "Newcastle United",
    league: "premier-league",
    country: "Inglaterra",
    city: "Newcastle",
    colors: ["negro", "blanco"],
    aliases: ["newcastle"],
    note: "Las urracas del Newcastle United juegan con rayas negras y blancas en St James' Park. Es una camiseta con mucha personalidad y muy buscada en versión retro.",
  },
  {
    slug: "tottenham",
    name: "Tottenham Hotspur",
    league: "premier-league",
    country: "Inglaterra",
    city: "Londres",
    colors: ["blanco"],
    aliases: ["tottenham"],
    note: "El Tottenham Hotspur juega de blanco en su nuevo estadio y tiene una hinchada fiel en Londres. Su camiseta blanca con detalles azules se busca en local y visitante.",
  },
  {
    slug: "west-ham",
    name: "West Ham United",
    league: "premier-league",
    country: "Inglaterra",
    city: "Londres",
    colors: ["burdeos", "celeste"],
    aliases: ["west ham"],
    note: "Los Hammers del West Ham juegan con burdeos y celeste, una combinación única en la Premier League. Su camiseta es un clásico entre coleccionistas.",
  },
  {
    slug: "leeds",
    name: "Leeds United",
    league: "premier-league",
    country: "Inglaterra",
    city: "Leeds",
    colors: ["blanco"],
    aliases: ["leeds"],
    note: "El Leeds United y su blanco total son recordados por la generación de los 90 y 2000. La camiseta se busca sobre todo en versión retro.",
  },
  {
    slug: "aston-villa",
    name: "Aston Villa",
    league: "premier-league",
    country: "Inglaterra",
    city: "Birmingham",
    colors: ["burdeos", "celeste"],
    aliases: ["aston villa"],
    note: "El Aston Villa es uno de los fundadores de la Football League. Su camiseta burdeos con mangas celestes es un clásico inglés.",
  },
  {
    slug: "everton",
    name: "Everton",
    league: "premier-league",
    country: "Inglaterra",
    city: "Liverpool",
    colors: ["azul"],
    aliases: ["everton"],
    note: "El Everton FC es el otro club de Liverpool y uno de los más antiguos de Inglaterra. Su azul real es su seña de identidad.",
  },
  {
    slug: "brighton",
    name: "Brighton",
    league: "premier-league",
    country: "Inglaterra",
    city: "Brighton",
    colors: ["azul", "blanco"],
    aliases: ["brighton"],
    note: "Las gaviotas del Brighton & Hove Albion juegan con rayas azules y blancas y se ganaron un lugar en la Premier League por su fútbol ofensivo.",
  },
  {
    slug: "crystal-palace",
    name: "Crystal Palace",
    league: "premier-league",
    country: "Inglaterra",
    city: "Londres",
    colors: ["azul", "rojo"],
    aliases: ["crystal palace"],
    note: "El Crystal Palace es el club del sur de Londres y juega con rayas azules y rojas. Su camiseta tiene una identidad muy marcada.",
  },
  {
    slug: "wolves",
    name: "Wolverhampton",
    league: "premier-league",
    country: "Inglaterra",
    city: "Wolverhampton",
    colors: ["dorado", "negro"],
    aliases: ["wolves", "wolverhampton"],
    note: "Los Wolves del Wolverhampton juegan de dorado y negro, una combinación poco habitual en la Premier League. Su camiseta se busca en local y en ediciones retro.",
  },

  // ── Serie A ───────────────────────────────────────────────────────────────
  {
    slug: "ac-milan",
    name: "AC Milan",
    league: "serie-a",
    country: "Italia",
    city: "Milán",
    colors: ["rojo", "negro"],
    aliases: ["ac milan"],
    note: "El AC Milan y sus rayas rojinegras son historia de la Champions League. La camiseta rossonera se busca en versión local, visitante y en las retro de los años 90.",
  },
  {
    slug: "inter-milan",
    name: "Inter de Milán",
    league: "serie-a",
    country: "Italia",
    city: "Milán",
    colors: ["azul", "negro"],
    aliases: ["inter de milan", "inter milan", "internazionale"],
    note: "El Inter de Milán, el Nerazzurri, comparte ciudad con el Milan y juega con rayas azules y negras. Su camiseta es una de las más vendidas de Italia.",
  },
  {
    slug: "roma",
    name: "Roma",
    league: "serie-a",
    country: "Italia",
    city: "Roma",
    colors: ["rojo", "amarillo"],
    aliases: ["roma"],
    exclude: ["rumania"],
    note: "La AS Roma y su rojo con detalles amarillos representan a la capital italiana. La camiseta de la Loba es un clásico de la Serie A.",
  },
  {
    slug: "juventus",
    name: "Juventus",
    league: "serie-a",
    country: "Italia",
    city: "Turín",
    colors: ["blanco", "negro"],
    aliases: ["juventus"],
    note: "La Juventus y sus rayas blancas y negras son un símbolo del fútbol italiano. La camiseta bianconera se busca en local, visitante y en ediciones retro.",
  },
  {
    slug: "napoles",
    name: "Napoli",
    league: "serie-a",
    country: "Italia",
    city: "Nápoles",
    colors: ["celeste"],
    aliases: ["napoles", "napoli"],
    note: "El Napoli y su celeste son inseparables de la figura de Maradona. La camiseta azzurra se busca tanto en la versión actual como en las retro de los años 80.",
  },
  {
    slug: "lazio",
    name: "Lazio",
    league: "serie-a",
    country: "Italia",
    city: "Roma",
    colors: ["celeste", "blanco"],
    aliases: ["lazio"],
    note: "La Lazio comparte estadio con la Roma y juega de celeste y blanco. Su camiseta tiene una hinchada muy fiel en la capital italiana.",
  },

  // ── Bundesliga ────────────────────────────────────────────────────────────
  {
    slug: "bayern",
    name: "Bayern Múnich",
    league: "bundesliga",
    country: "Alemania",
    city: "Múnich",
    colors: ["rojo"],
    aliases: ["bayern"],
    note: "El Bayern Múnich es el club más laureado de Alemania y su rojo es reconocido en todo el mundo. Hay ediciones de local, visitante, retro y de aniversario.",
  },
  {
    slug: "dortmund",
    name: "Borussia Dortmund",
    league: "bundesliga",
    country: "Alemania",
    city: "Dortmund",
    colors: ["amarillo", "negro"],
    aliases: ["dortmund", "borussia"],
    note: "El Borussia Dortmund y su Muro Amarillo son uno de los espectáculos más impresionantes del fútbol europeo. Su camiseta amarilla es única en la Bundesliga.",
  },
  {
    slug: "leverkusen",
    name: "Bayer Leverkusen",
    league: "bundesliga",
    country: "Alemania",
    city: "Leverkusen",
    colors: ["rojo", "negro"],
    aliases: ["leverkusen"],
    note: "El Bayer Leverkusen hizo historia con su temporada invicta. Sus camisetas rojas y negras se volvieron un artículo muy buscado.",
  },
  {
    slug: "rb-leipzig",
    name: "RB Leipzig",
    league: "bundesliga",
    country: "Alemania",
    city: "Leipzig",
    colors: ["blanco", "rojo"],
    aliases: ["leipzig"],
    note: "El RB Leipzig es uno de los clubes más jóvenes de la Bundesliga y se ha instalado en la parte alta de la tabla. Su camiseta blanca con rojo es fácil de reconocer.",
  },

  // ── Ligue 1 ───────────────────────────────────────────────────────────────
  {
    slug: "psg",
    name: "PSG",
    league: "ligue-1",
    country: "Francia",
    city: "París",
    colors: ["azul", "rojo"],
    aliases: ["psg", "paris saint"],
    note: "El Paris Saint-Germain es el club más mediático de Francia. Su camiseta azul con la banda roja se busca en local, visitante y en las ediciones especiales de cada temporada.",
  },
  {
    slug: "marsella",
    name: "Olympique de Marsella",
    league: "ligue-1",
    country: "Francia",
    city: "Marsella",
    colors: ["blanco", "celeste"],
    aliases: ["marsella", "marseille"],
    note: "El Olympique de Marsella es el único club francés que ganó la Champions League. Su camiseta blanca con detalles celestes tiene una hinchada enorme en el sur de Francia.",
  },
  {
    slug: "lyon",
    name: "Olympique de Lyon",
    league: "ligue-1",
    country: "Francia",
    city: "Lyon",
    colors: ["blanco", "rojo"],
    aliases: ["lyon"],
    note: "El Olympique de Lyon dominó la Ligue 1 con siete títulos consecutivos. Su camiseta blanca con rojo y azul es un clásico francés.",
  },
  {
    slug: "monaco",
    name: "Mónaco",
    league: "ligue-1",
    country: "Mónaco",
    city: "Mónaco",
    colors: ["rojo", "blanco"],
    aliases: ["monaco"],
    note: "El AS Mónaco juega en el Principado y se hizo famoso por su generación de 2017. Su camiseta roja y blanca con franjas diagonales es inconfundible.",
  },
  {
    slug: "paris-fc",
    name: "Paris FC",
    league: "ligue-1",
    country: "Francia",
    city: "París",
    colors: ["azul", "blanco"],
    aliases: ["paris fc"],
    note: "El Paris FC es el otro club de la capital francesa y ha crecido rápido en los últimos años. Su camiseta azul y blanca se volvió una alternativa para los hinchas parisinos.",
  },

  // ── Selecciones nacionales ────────────────────────────────────────────────
  {
    slug: "mexico",
    name: "Selección Mexicana",
    league: "selecciones",
    country: "México",
    colors: ["verde"],
    aliases: ["mexico"],
    exclude: ["nuevo mexico", "mexicali"],
    note: "La Selección Mexicana es el equipo más seguido del país y su camiseta verde es la más vendida en cada torneo. Hay ediciones de local, visitante, retro y de Copas del Mundo.",
  },
  {
    slug: "brasil",
    name: "Brasil",
    league: "selecciones",
    country: "Brasil",
    colors: ["amarillo", "verde"],
    aliases: ["brasil"],
    note: "La canarinha es la selección con más Copas del Mundo. Su camiseta amarilla con detalles verdes es un objeto de colección en todo el planeta.",
  },
  {
    slug: "argentina",
    name: "Argentina",
    league: "selecciones",
    country: "Argentina",
    colors: ["celeste", "blanco"],
    aliases: ["argentina"],
    note: "La albiceleste ganó el Mundial de Qatar 2022 y su camiseta de rayas celestes y blancas es una de las más buscadas del mundo.",
  },
  {
    slug: "espana",
    name: "España",
    league: "selecciones",
    country: "España",
    colors: ["rojo"],
    aliases: ["espana"],
    note: "La Roja ganó el Mundial de 2010 y dos Eurocopas seguidas. Su camiseta roja con detalles amarillos y azules se busca en local, visitante y retro.",
  },
  {
    slug: "alemania",
    name: "Alemania",
    league: "selecciones",
    country: "Alemania",
    colors: ["blanco", "negro"],
    aliases: ["alemania"],
    note: "La Mannschaft es tetracampeona del mundo y su camiseta blanca con detalles negros es un clásico de los torneos internacionales.",
  },
  {
    slug: "francia",
    name: "Francia",
    league: "selecciones",
    country: "Francia",
    colors: ["azul"],
    aliases: ["francia"],
    note: "Les Bleus ganaron el Mundial de 2018 y la Nations League. Su camiseta azul con detalles rojos y blancos es una de las más pedidas de Europa.",
  },
  {
    slug: "colombia",
    name: "Colombia",
    league: "selecciones",
    country: "Colombia",
    colors: ["amarillo"],
    aliases: ["colombia"],
    note: "La Selección Colombia y su amarillo se viven con intensidad en cada Copa América. Su camiseta es una de las más coloridas del continente.",
  },
  {
    slug: "portugal",
    name: "Portugal",
    league: "selecciones",
    country: "Portugal",
    colors: ["rojo", "verde"],
    aliases: ["portugal"],
    note: "La Seleção das Quinas ganó la Eurocopa 2016 y la Nations League. Su camiseta roja con detalles verdes se busca en versión local y retro.",
  },
  {
    slug: "inglaterra",
    name: "Inglaterra",
    league: "selecciones",
    country: "Inglaterra",
    colors: ["blanco"],
    aliases: ["inglaterra"],
    note: "Los Three Lions y su camiseta blanca con el escudo de la rosa son un símbolo del fútbol inglés. Hay ediciones retro de los años 90 muy buscadas.",
  },
  {
    slug: "japon",
    name: "Japón",
    league: "selecciones",
    country: "Japón",
    colors: ["azul"],
    aliases: ["japon"],
    note: "La Selección de Japón, los Samurai Blue, tiene camisetas con diseños muy cuidados y una hinchada que se multiplica en cada Mundial.",
  },
  {
    slug: "croacia",
    name: "Croacia",
    league: "selecciones",
    country: "Croacia",
    colors: ["rojo", "blanco"],
    aliases: ["croacia"],
    note: "Croacia llegó a la final del Mundial 2018 con su camiseta de cuadros rojos y blancos, una de las más reconocibles del fútbol europeo.",
  },
  {
    slug: "estados-unidos",
    name: "Estados Unidos",
    league: "selecciones",
    country: "Estados Unidos",
    colors: ["blanco", "azul"],
    aliases: ["estados unidos"],
    note: "La USMNT es la selección de Estados Unidos y comparte torneos con México. Sus camisetas blancas y azules se buscan en la frontera y en todo el país.",
  },
  {
    slug: "italia",
    name: "Italia",
    league: "selecciones",
    country: "Italia",
    colors: ["azul"],
    aliases: ["italia"],
    note: "La Azzurra es tetracampeona del mundo. Su camiseta azul es una de las más elegantes de los torneos internacionales.",
  },
  {
    slug: "holanda",
    name: "Países Bajos",
    league: "selecciones",
    country: "Países Bajos",
    colors: ["naranja"],
    aliases: ["holanda", "paises bajos"],
    note: "La Naranja Mecánica es una de las selecciones más queridas por su fútbol total. Su camiseta naranja es inconfundible en cualquier torneo.",
  },
  {
    slug: "belgica",
    name: "Bélgica",
    league: "selecciones",
    country: "Bélgica",
    colors: ["rojo"],
    aliases: ["belgica"],
    note: "Los Diablos Rojos de Bélgica tuvieron una generación dorada que llegó al tercer lugar del Mundial 2018. Su camiseta roja se busca en versión local y visitante.",
  },
  {
    slug: "uruguay",
    name: "Uruguay",
    league: "selecciones",
    country: "Uruguay",
    colors: ["celeste"],
    aliases: ["uruguay"],
    note: "La Celeste es la primera campeona del mundo y tiene una de las hinchadas más intensas del continente.",
  },
  {
    slug: "marruecos",
    name: "Marruecos",
    league: "selecciones",
    country: "Marruecos",
    colors: ["rojo", "verde"],
    aliases: ["marruecos"],
    note: "Marruecos hizo historia al llegar a semifinales del Mundial 2022. Su camiseta roja con detalles verdes se volvió un símbolo para África y el mundo árabe.",
  },
  {
    slug: "corea",
    name: "Corea del Sur",
    league: "selecciones",
    country: "Corea del Sur",
    colors: ["rojo"],
    aliases: ["corea"],
    note: "La Selección de Corea del Sur es una de las más competitivas de Asia y su camiseta roja tiene una hinchada muy ruidosa.",
  },
  {
    slug: "nigeria",
    name: "Nigeria",
    league: "selecciones",
    country: "Nigeria",
    colors: ["verde"],
    aliases: ["nigeria"],
    note: "Las Súper Águilas de Nigeria tienen una de las camisetas más codiciadas de África, con diseños que se agotan en cada lanzamiento.",
  },
  {
    slug: "escocia",
    name: "Escocia",
    league: "selecciones",
    country: "Escocia",
    colors: ["azul"],
    aliases: ["escocia"],
    note: "La Selección de Escocia y su camiseta azul con el tartán son un clásico del fútbol británico.",
  },
  {
    slug: "arabia-saudita",
    name: "Arabia Saudita",
    league: "selecciones",
    country: "Arabia Saudita",
    colors: ["blanco", "verde"],
    aliases: ["arabia saudita"],
    note: "La Selección de Arabia Saudita sorprendió al mundo al ganarle a Argentina en el Mundial 2022. Su camiseta blanca y verde es muy buscada en Medio Oriente.",
  },
  {
    slug: "turquia",
    name: "Turquía",
    league: "selecciones",
    country: "Turquía",
    colors: ["rojo"],
    aliases: ["turquia"],
    note: "La Selección de Turquía tiene una hinchada muy pasional y su camiseta roja con la media luna es reconocible en toda Europa.",
  },
  {
    slug: "palestina",
    name: "Palestina",
    league: "selecciones",
    country: "Palestina",
    colors: ["rojo", "verde", "blanco", "negro"],
    aliases: ["palestina"],
    note: "La Selección de Palestina juega con los colores de su bandera y su camiseta se volvió un símbolo de identidad.",
  },
  {
    slug: "canada",
    name: "Canadá",
    league: "selecciones",
    country: "Canadá",
    colors: ["rojo"],
    aliases: ["canada"],
    note: "La Selección de Canadá creció mucho de cara al Mundial de 2026, que organiza junto a México y Estados Unidos. Su camiseta roja es cada vez más buscada.",
  },
  {
    slug: "gales",
    name: "Gales",
    league: "selecciones",
    country: "Gales",
    colors: ["rojo"],
    aliases: ["gales"],
    note: "La Selección de Gales y su dragón rojo tienen una afición muy fiel. Su camiseta roja es un clásico británico.",
  },
  {
    slug: "argelia",
    name: "Argelia",
    league: "selecciones",
    country: "Argelia",
    colors: ["blanco", "verde"],
    aliases: ["argelia"],
    note: "Los Zorros del Desierto de Argelia ganaron la Copa Africana de 2019. Su camiseta blanca con detalles verdes es muy buscada en el norte de África.",
  },
  {
    slug: "costa-de-marfil",
    name: "Costa de Marfil",
    league: "selecciones",
    country: "Costa de Marfil",
    colors: ["naranja", "verde"],
    aliases: ["costa de marfil"],
    note: "Los Elefantes de Costa de Marfil son una potencia africana y su camiseta naranja es de las más coloridas del continente.",
  },
  {
    slug: "camerun",
    name: "Camerún",
    league: "selecciones",
    country: "Camerún",
    colors: ["verde", "rojo"],
    aliases: ["camerun"],
    note: "Los Leones Indomables de Camerún tienen una historia enorme en el fútbol africano. Su camiseta verde con detalles rojos y amarillos es inconfundible.",
  },
  {
    slug: "mali",
    name: "Malí",
    league: "selecciones",
    country: "Malí",
    colors: ["verde", "amarillo"],
    aliases: ["mali"],
    note: "La Selección de Malí, las Águilas, es una de las más competitivas de África Occidental. Su camiseta verde con detalles amarillos y rojos se busca entre coleccionistas.",
  },
  {
    slug: "sudafrica",
    name: "Sudáfrica",
    league: "selecciones",
    country: "Sudáfrica",
    colors: ["amarillo", "verde"],
    aliases: ["sudafrica"],
    note: "Los Bafana Bafana de Sudáfrica fueron anfitriones del Mundial 2010 y su camiseta amarilla y verde tiene mucho valor simbólico.",
  },
  {
    slug: "irak",
    name: "Irak",
    league: "selecciones",
    country: "Irak",
    colors: ["verde", "blanco"],
    aliases: ["irak"],
    note: "La Selección de Irak ganó la Copa Asiática 2007 y su camiseta verde es muy querida en Medio Oriente.",
  },
  {
    slug: "rumania",
    name: "Rumanía",
    league: "selecciones",
    country: "Rumanía",
    colors: ["amarillo"],
    aliases: ["rumania"],
    note: "La Selección de Rumanía tuvo una generación histórica en los años 90. Su camiseta amarilla con detalles azules y rojos es un clásico de Europa del Este.",
  },
  {
    slug: "cabo-verde",
    name: "Cabo Verde",
    league: "selecciones",
    country: "Cabo Verde",
    colors: ["azul", "blanco"],
    aliases: ["cabo verde"],
    note: "Los Tiburones Azules de Cabo Verde se clasificaron a su primer Mundial y su camiseta azul es una de las más nuevas del panorama internacional.",
  },
  {
    slug: "ghana",
    name: "Ghana",
    league: "selecciones",
    country: "Ghana",
    colors: ["blanco", "rojo"],
    aliases: ["ghana"],
    note: "Las Estrellas Negras de Ghana son una de las selecciones más reconocidas de África. Su camiseta blanca con detalles rojos, amarillos y verdes es muy buscada.",
  },

  // ── Clubes internacionales ────────────────────────────────────────────────
  {
    slug: "benfica",
    name: "Benfica",
    league: "clubes-internacionales",
    country: "Portugal",
    city: "Lisboa",
    colors: ["rojo"],
    aliases: ["benfica"],
    note: "El Benfica es el club con más títulos de Portugal y su camiseta roja es un símbolo de Lisboa.",
  },
  {
    slug: "porto",
    name: "FC Porto",
    league: "clubes-internacionales",
    country: "Portugal",
    city: "Oporto",
    colors: ["azul", "blanco"],
    aliases: ["porto"],
    note: "El FC Porto ganó dos Champions League y su camiseta azul y blanca es una de las más reconocidas de Portugal.",
  },
  {
    slug: "sporting",
    name: "Sporting de Lisboa",
    league: "clubes-internacionales",
    country: "Portugal",
    city: "Lisboa",
    colors: ["verde", "blanco"],
    aliases: ["sporting"],
    note: "El Sporting de Lisboa y sus rayas verdes y blancas forman parte de la historia del fútbol portugués.",
  },
  {
    slug: "ajax",
    name: "Ajax",
    league: "clubes-internacionales",
    country: "Países Bajos",
    city: "Ámsterdam",
    colors: ["blanco", "rojo"],
    aliases: ["ajax"],
    note: "El Ajax y su camiseta blanca con una franja roja vertical son un icono del fútbol total y de la escuela neerlandesa.",
  },
  {
    slug: "galatasaray",
    name: "Galatasaray",
    league: "clubes-internacionales",
    country: "Turquía",
    city: "Estambul",
    colors: ["rojo", "amarillo"],
    aliases: ["galatasaray"],
    note: "El Galatasaray es el club más laureado de Turquía y su camiseta roja y amarilla se vive con pasión en Estambul.",
  },
  {
    slug: "fenerbahce",
    name: "Fenerbahçe",
    league: "clubes-internacionales",
    country: "Turquía",
    city: "Estambul",
    colors: ["amarillo", "azul oscuro"],
    aliases: ["fenerbah"],
    note: "El Fenerbahçe y su camiseta amarilla con azul marino son uno de los grandes clásicos del fútbol turco.",
  },
  {
    slug: "ittihad",
    name: "Al-Ittihad",
    league: "clubes-internacionales",
    country: "Arabia Saudita",
    city: "Yeda",
    colors: ["negro", "amarillo"],
    aliases: ["ittihad"],
    note: "El Al-Ittihad de Yeda es uno de los clubes más antiguos de Asia y su camiseta negra con amarillo se hizo famosa con la llegada de las grandes figuras a la liga saudí.",
  },
  {
    slug: "al-hilal",
    name: "Al-Hilal",
    league: "clubes-internacionales",
    country: "Arabia Saudita",
    city: "Riad",
    colors: ["azul"],
    aliases: ["hilal"],
    note: "El Al-Hilal es el club con más títulos de Asia y su camiseta azul es la más vendida de Arabia Saudita.",
  },
  {
    slug: "al-ahli",
    name: "Al-Ahli",
    league: "clubes-internacionales",
    country: "Arabia Saudita",
    city: "Yeda",
    colors: ["blanco", "verde"],
    aliases: ["ahli"],
    note: "El Al-Ahli saudí juega con blanco y verde en Yeda y compite en la parte alta de la liga saudí.",
  },
  {
    slug: "al-nassr",
    name: "Al-Nassr",
    league: "clubes-internacionales",
    country: "Arabia Saudita",
    city: "Riad",
    colors: ["amarillo", "azul"],
    aliases: ["nassr"],
    note: "El Al-Nassr y su camiseta amarilla con azul se volvieron un fenómeno mundial en los últimos años.",
  },
  {
    slug: "river-plate",
    name: "River Plate",
    league: "clubes-internacionales",
    country: "Argentina",
    city: "Buenos Aires",
    colors: ["blanco", "rojo"],
    aliases: ["river plate"],
    note: "River Plate y su banda roja sobre blanco son un símbolo del fútbol argentino. Su camiseta se busca en local, visitante y en ediciones retro.",
  },
  {
    slug: "boca",
    name: "Boca Juniors",
    league: "clubes-internacionales",
    country: "Argentina",
    city: "Buenos Aires",
    colors: ["azul", "amarillo"],
    aliases: ["boca"],
    note: "Boca Juniors y su azul y amarillo son reconocidos en todo el continente. La Bombonera y su camiseta son parte de la cultura futbolera argentina.",
  },
  {
    slug: "flamengo",
    name: "Flamengo",
    league: "clubes-internacionales",
    country: "Brasil",
    city: "Río de Janeiro",
    colors: ["rojo", "negro"],
    aliases: ["flamengo"],
    note: "El Flamengo es el club con más hinchas de Brasil y su camiseta rojinegra se ve en todas las playas de Río.",
  },
  {
    slug: "corinthians",
    name: "Corinthians",
    league: "clubes-internacionales",
    country: "Brasil",
    city: "São Paulo",
    colors: ["blanco", "negro"],
    aliases: ["corinthians"],
    note: "El Corinthians y su camiseta blanca con detalles negros tienen una de las hinchadas más grandes de São Paulo.",
  },
  {
    slug: "palmeiras",
    name: "Palmeiras",
    league: "clubes-internacionales",
    country: "Brasil",
    city: "São Paulo",
    colors: ["verde"],
    aliases: ["palmeiras"],
    note: "El Palmeiras es el club con más títulos de Brasil y su verde es inconfundible en el Allianz Parque.",
  },
  {
    slug: "sao-paulo",
    name: "São Paulo FC",
    league: "clubes-internacionales",
    country: "Brasil",
    city: "São Paulo",
    colors: ["blanco", "rojo", "negro"],
    aliases: ["sao paulo"],
    note: "El São Paulo FC ganó tres Mundiales de Clubes y su camiseta blanca con detalles rojos y negros es un clásico brasileño.",
  },
  {
    slug: "internacional",
    name: "Internacional",
    league: "clubes-internacionales",
    country: "Brasil",
    city: "Porto Alegre",
    colors: ["rojo"],
    aliases: ["internacional"],
    note: "El Internacional de Porto Alegre y su camiseta roja son parte de la historia del fútbol gaúcho.",
  },
  {
    slug: "vasco-da-gama",
    name: "Vasco da Gama",
    league: "clubes-internacionales",
    country: "Brasil",
    city: "Río de Janeiro",
    colors: ["negro", "blanco"],
    aliases: ["vasco"],
    note: "El Vasco da Gama y su camiseta negra con la banda diagonal blanca son un símbolo del fútbol carioca.",
  },
  {
    slug: "botafogo",
    name: "Botafogo",
    league: "clubes-internacionales",
    country: "Brasil",
    city: "Río de Janeiro",
    colors: ["negro", "blanco"],
    aliases: ["botafogo"],
    note: "El Botafogo juega con rayas negras y blancas y ganó la Copa Libertadores en 2024, lo que disparó las ventas de su camiseta.",
  },
  {
    slug: "santos",
    name: "Santos",
    league: "clubes-internacionales",
    country: "Brasil",
    city: "Santos",
    colors: ["blanco", "negro"],
    aliases: ["santos"],
    exclude: ["santos laguna"],
    note: "El Santos FC es el club de Pelé y su camiseta blanca con detalles negros es una de las más históricas del fútbol mundial.",
  },
  {
    slug: "celtic",
    name: "Celtic",
    league: "clubes-internacionales",
    country: "Escocia",
    city: "Glasgow",
    colors: ["verde", "blanco"],
    aliases: ["celtic"],
    note: "El Celtic de Glasgow y sus rayas verdes y blancas tienen una de las hinchadas más grandes de Europa.",
  },
  {
    slug: "rangers",
    name: "Rangers",
    league: "clubes-internacionales",
    country: "Escocia",
    city: "Glasgow",
    colors: ["azul"],
    aliases: ["rangers"],
    note: "El Rangers es el otro gigante de Glasgow y su camiseta azul protagoniza el Old Firm, uno de los clásicos más intensos del mundo.",
  },
  {
    slug: "inter-miami",
    name: "Inter Miami",
    league: "clubes-internacionales",
    country: "Estados Unidos",
    city: "Miami",
    colors: ["rosa"],
    aliases: ["inter miami"],
    note: "El Inter Miami y su camiseta rosa se volvieron un fenómeno global. Es el club de la MLS con más seguidores fuera de Estados Unidos.",
  },
  {
    slug: "la-galaxy",
    name: "LA Galaxy",
    league: "clubes-internacionales",
    country: "Estados Unidos",
    city: "Los Ángeles",
    colors: ["blanco", "azul"],
    aliases: ["la galaxy"],
    note: "El LA Galaxy es el club más laureado de la MLS y su camiseta blanca con detalles azules y dorados es un clásico de la liga.",
  },
  {
    slug: "deportivo-la-coruna",
    name: "Deportivo La Coruña",
    league: "clubes-internacionales",
    country: "España",
    city: "La Coruña",
    colors: ["azul", "blanco"],
    aliases: ["deportivo la coruna"],
    note: "El Deportivo de La Coruña y sus rayas azules y blancas vivieron una época dorada en los años 90 y 2000.",
  },
];

export const TEAMS: Team[] = TEAM_LIST;

export function normalizeForMatch(value: string | null | undefined): string {
  return (value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/（[^）]*）/g, " ")
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const NORMALIZED = TEAMS.map((team) => ({
  team,
  aliases: team.aliases.map(normalizeForMatch),
  exclude: (team.exclude ?? []).map(normalizeForMatch),
}));

/** Devuelve el slug del equipo al que pertenece un producto, o null si no coincide con ninguno. */
export function matchTeamSlug(productName: string | null | undefined): string | null {
  const haystack = normalizeForMatch(productName);
  if (!haystack) return null;
  for (const entry of NORMALIZED) {
    if (entry.exclude.some((pattern) => haystack.includes(pattern))) continue;
    if (entry.aliases.some((alias) => haystack.includes(alias))) return entry.team.slug;
  }
  return null;
}

export function teamBySlug(slug: string): Team | undefined {
  const target = normalizeForMatch(slug).replace(/\s+/g, "-");
  return TEAMS.find((team) => team.slug === slug || team.slug === target);
}

export function leagueBySlug(slug: string): League | undefined {
  return LEAGUES.find((league) => league.slug === slug);
}

export function teamsOfLeague(league: LeagueSlug): Team[] {
  return TEAMS.filter((team) => team.league === league);
}

export function leagueName(slug: LeagueSlug): string {
  return leagueBySlug(slug)?.name ?? "Clubes internacionales";
}

/** Ruta pública del equipo (equipos de selección usan el mismo esquema). */
export function teamPath(slug: string): string {
  return `/equipo/${slug}`;
}

export function leaguePath(slug: LeagueSlug): string {
  return `/liga/${slug}`;
}

type IntroTemplate = (team: Team, count: number, sizeText: string) => string;

const INTRO_TEMPLATES: IntroTemplate[] = [
  (team, count, sizeText) =>
    `En LNC SPORTS tenemos ${count} ${count === 1 ? "modelo" : "modelos"} de camisetas de ${team.name} en edición jugador. Encontrarás la de local, la de visitante, las alternativas y las versiones retro, en tallas ${sizeText}, con envío con seguimiento a todo México.`,
  (team, count) =>
    `Comprar una camiseta de ${team.name} es fácil aquí: ${count} ${count === 1 ? "modelo disponible" : "modelos disponibles"} entre local, visitante, alternativa y retro. Todas son edición jugador, con tela ligera y transpirable, y las enviamos a cualquier estado de la República.`,
  (team, count, sizeText) =>
    `Tenemos ${count} ${count === 1 ? "modelo" : "modelos"} de la camiseta de ${team.name} para elegir, desde la equipación de esta temporada hasta las retro que marcaron época, en tallas ${sizeText}. Cada ficha indica temporada, color y disponibilidad.`,
  (team, count) =>
    `Si buscas la camiseta de ${team.name}, aquí tienes ${count} ${count === 1 ? "opción" : "opciones"} de edición jugador: local, visitante, tercera equipación y retro. Revisa la guía de tallas antes de comprar y recibe tu pedido en 9 a 15 días en cualquier parte de México.`,
];

export function teamIntro(team: Team, count: number, sizes: string[] = []): string {
  const hash = [...team.slug].reduce((total, char) => total + char.charCodeAt(0), 0);
  const template = INTRO_TEMPLATES[hash % INTRO_TEMPLATES.length];
  const sizeText = sizes.length > 1 ? `${sizes[0]} a ${sizes[sizes.length - 1]}` : "S a 4XL";
  const base = template(team, count, sizeText);
  return team.note ? `${team.note} ${base}` : base;
}

export function teamColorsText(team: Team): string {
  if (!team.colors?.length) return "";
  if (team.colors.length === 1) return `en ${team.colors[0]}`;
  return `en ${team.colors.slice(0, -1).join(", ")} y ${team.colors[team.colors.length - 1]}`;
}
