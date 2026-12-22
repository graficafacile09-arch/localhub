/**
 * Le 9 filiere tecniche dell'Area SNAI Alto Tirreno Cosentino – Pollino.
 *
 * Classificazione agronomica e produttiva: ogni filiera raggruppa le produzioni
 * dell'area e ogni scheda prodotto elenca i Comuni SNAI in cui la produzione è
 * presente. Dove esiste un prodotto in vendita nel catalogo del sito, la scheda
 * riporta lo slug del prodotto (/prodotto/[slug]); altrimenti è un'eccellenza
 * identitaria con collegamento alle schede dei Comuni (?from=snai).
 *
 * Solo foto reali: immagini già presenti nel progetto (public/filiere) e foto
 * verificate da Wikimedia Commons, ottimizzate in public/filiere.
 *
 * Crediti Wikimedia Commons (licenze CC):
 * - public/filiere/cedro-santa-maria-del-cedro.jpg: "Citrus medicus fruit.jpg",
 *   Klaus Reger, CC BY-SA 3.0
 * - public/filiere/pecorino-pollino.jpg: "Fromages pecorino.jpg", Thomon, CC BY-SA 4.0
 * - public/filiere/ricotta-affumicata-pollino.jpg: "Ricotta affumicata della sila.jpg",
 *   F Ceragioli, CC BY-SA 3.0
 * - public/filiere/fagioli-poverello.jpg: "White beans.jpg", Heather Kennedy, CC BY 2.0
 * - public/filiere/lenticchia-mormanno.jpg: "Brown lentils.JPG", Illustratedjc, CC BY-SA 4.0
 * - public/filiere/peperoncino-calabrese.jpg: "'Red chilli.jpg", Arivumathi, CC0
 * - public/filiere/castagne-marroni.jpg: "2006-11-16Castanea sativa01.jpg",
 *   Wildfeuer, CC BY-SA 3.0
 * - public/filiere/funghi-porcini.jpg: "AD2009Sep13 Boletus edulis 01.jpg", Bernie,
 *   pubblico dominio
 * - public/filiere/miele-pollino.jpg: "Runny hunny.jpg", Scott Bauer (USDA ARS),
 *   pubblico dominio
 * - public/filiere/kulaci-pane-festivo.jpg: "Kulaç me miell gruri.jpg", Rrezjaediellit,
 *   CC BY-SA 4.0
 * - public/filiere/pitta-mpigliata.jpg: "Pitta 'mpigliata.jpg", Faffy87, pubblico dominio
 * - public/filiere/moscato-saracena-uva-bianca.jpg: "Chardonnay Grapes on the vine 2023",
 *   Harold Litwiler, CC BY-SA 2.0
 * - public/filiere/magliocco-pollino-uva-nera.jpg: "Grappolo d'uva Gaglioppo in Calabria.jpg",
 *   Fabio Ingrosso, CC BY 2.0
 * - public/filiere/verbicaro-vigneto-terrazzato.jpg: "Terraced vineyards above Manarola,
 *   Cinque Terre, Italy, April 2026.jpg", Mathieu Chollet, CC BY-SA 4.0
 */

export type ComuneSnai = { slug: string; nome: string };

/** I 18 Comuni dell'Area SNAI, nello stesso ordine della pagina /area-snai/comuni. */
export const COMUNI_SNAI: ComuneSnai[] = [
  { slug: "morano-calabro", nome: "Morano Calabro" },
  { slug: "acquaformosa", nome: "Acquaformosa" },
  { slug: "aieta", nome: "Aieta" },
  { slug: "buonvicino", nome: "Buonvicino" },
  { slug: "firmo", nome: "Firmo" },
  { slug: "grisolia", nome: "Grisolia" },
  { slug: "laino-borgo", nome: "Laino Borgo" },
  { slug: "laino-castello", nome: "Laino Castello" },
  { slug: "lungro", nome: "Lungro" },
  { slug: "maiera", nome: "Maierà" },
  { slug: "mormanno", nome: "Mormanno" },
  { slug: "orsomarso", nome: "Orsomarso" },
  { slug: "papasidero", nome: "Papasidero" },
  { slug: "san-basile", nome: "San Basile" },
  { slug: "san-donato-di-ninea", nome: "San Donato di Ninea" },
  { slug: "santa-domenica-talao", nome: "Santa Domenica Talao" },
  { slug: "saracena", nome: "Saracena" },
  { slug: "verbicaro", nome: "Verbicaro" },
];

const NOME_COMUNE = new Map(COMUNI_SNAI.map((c) => [c.slug, c.nome]));

export function nomeComune(slug: string): string {
  return NOME_COMUNE.get(slug) ?? slug;
}

/** Prodotto di una filiera: uno slug di catalogo per ogni scheda acquistabile. */
export type ProdottoCatalogo = { slug: string; etichetta: string };

export type ProdottoSnai = {
  nome: string;
  descrizione: string;
  /** Slug dei Comuni SNAI in cui la produzione è presente. */
  comuni: string[];
  /** Prodotti già in vendita nel catalogo del sito (/prodotto/[slug]). */
  catalogo?: ProdottoCatalogo[];
  /** Foto reale della scheda. */
  foto: string;
};

export type FilieraSnai = {
  slug: string;
  /** Nome tecnico della filiera. */
  nome: string;
  descrizione: string;
  foto: string;
  prodotti: ProdottoSnai[];
};

export const FILIERE_SNAI: FilieraSnai[] = [
  {
    slug: "viticoltura-enologia",
    nome: "Viticoltura ed Enologia Eroica",
    descrizione:
      "Vitigni autoctoni e storici del Pollino e dell'Alto Tirreno Cosentino: Magliocco, Greco bianco e Moscato governato.",
    foto: "/filiere/home-vino.jpg",
    prodotti: [
      {
        nome: "Terre di Cosenza DOP – Sottozona Verbicaro (Bianco, Rosso, Rosato)",
        descrizione:
          "Vini della sottozona di Verbicaro, su terrazzamenti collinari esposti sul Tirreno. Affinamento in acciaio e legno secondo il tipo.",
        comuni: ["verbicaro", "orsomarso", "santa-domenica-talao", "grisolia", "maiera", "buonvicino"],
        catalogo: [
          { slug: "terre-di-cosenza-doc-verbicaro-bianco", etichetta: "Terre di Cosenza DOC Verbicaro Bianco" },
          { slug: "terre-di-cosenza-doc-verbicaro-rosso", etichetta: "Terre di Cosenza DOC Verbicaro Rosso" },
        ],
        foto: "/filiere/verbicaro-vigneto-terrazzato.jpg",
      },
      {
        nome: "Terre di Cosenza DOP – Sottozona Pollino (Magliocco e Greco Bianco)",
        descrizione:
          "Vini della sottozona Pollino da Magliocco (Lagrima) e Greco bianco, vitigni coltivati sui versanti del massiccio.",
        comuni: ["morano-calabro", "saracena", "san-basile", "firmo", "lungro"],
        catalogo: [
          { slug: "terre-di-cosenza-doc-pollino-rosso", etichetta: "Terre di Cosenza DOC Pollino Rosso" },
          { slug: "terre-di-cosenza-doc-pollino-riserva", etichetta: "Terre di Cosenza DOC Pollino Riserva" },
          { slug: "terre-di-cosenza-doc-pollino-rosato", etichetta: "Terre di Cosenza DOC Pollino Rosato" },
        ],
        foto: "/filiere/magliocco-pollino-uva-nera.jpg",
      },
      {
        nome: "Moscato al Governo di Saracena (Presidio Slow Food)",
        descrizione:
          "Vino dolce ossidativo da Moscato bianco e uve bianche locali, governate con mosto cotto. Presidio Slow Food dal 2004.",
        comuni: ["saracena"],
        catalogo: [{ slug: "moscato-al-governo-di-saracena", etichetta: "Moscato al Governo di Saracena" }],
        foto: "/filiere/moscato-saracena-uva-bianca.jpg",
      },
    ],
  },
  {
    slug: "zootecnia-arte-casearia",
    nome: "Zootecnia, Pascoli d'Alta Quota e Arte Casearia",
    descrizione:
      "Allevamento ovino, caprino e bovino sui pascoli del Pollino e dell'Alto Tirreno: latte d'alpeggio e formaggi a pasta filata.",
    foto: "/filiere/home-formaggi.jpg",
    prodotti: [
      {
        nome: "Pecorino del Pollino PAT e Formaggi Ovini d'Alpeggio",
        descrizione:
          "Formaggi da latte ovino di greggi transumanti sui pascoli d'alta quota, stagionati in ambiente naturale.",
        comuni: [
          "morano-calabro",
          "mormanno",
          "saracena",
          "san-donato-di-ninea",
          "laino-borgo",
          "laino-castello",
          "acquaformosa",
          "san-basile",
        ],
        catalogo: [{ slug: "pecorino-pollino-pat", etichetta: "Pecorino del Pollino PAT" }],
        foto: "/filiere/pecorino-pollino.jpg",
      },
      {
        nome: "Caciocavallo Silano DOP e Pasta Filata Vaccina",
        descrizione:
          "Formaggio a pasta filata da latte vaccino, lavorato a mano e stagionato in corda. Denominazione di Origine Protetta.",
        comuni: [
          "morano-calabro",
          "mormanno",
          "laino-borgo",
          "laino-castello",
          "orsomarso",
          "papasidero",
          "san-donato-di-ninea",
        ],
        catalogo: [{ slug: "caciocavallo-silano-dop", etichetta: "Caciocavallo Silano DOP" }],
        foto: "/filiere/home-formaggi.jpg",
      },
      {
        nome: "Ricotta Affumicata del Pollino e Caprini dell'Alto Tirreno",
        descrizione:
          "Ricotta di latte ovino affumicata con legno di faggio, caprini freschi e stagionati della fascia tirrenica.",
        comuni: ["mormanno", "morano-calabro", "aieta", "papasidero", "orsomarso", "verbicaro"],
        catalogo: [
          { slug: "ricotta-affumicata-pollino", etichetta: "Ricotta affumicata del Pollino" },
          { slug: "caprino-di-morano", etichetta: "Caprino di Morano" },
        ],
        foto: "/filiere/ricotta-affumicata-pollino.jpg",
      },
    ],
  },
  {
    slug: "norcineria-suinicoltura",
    nome: "Norcineria Tradizionale e Suinicoltura di Montagna",
    descrizione:
      "Lavorazione del suino allevato allo stato semibrado e stagionatura dei salumi nei borghi del Pollino e del Lao.",
    foto: "/filiere/home-salumi.jpg",
    prodotti: [
      {
        nome: "Salumi di Calabria DOP (Soppressata, Salsiccia, Capocollo, Pancetta)",
        descrizione:
          "Salumi da suino macinato a grana grossa, insaporiti con peperoncino e pepe, stagionati in ambienti ventilati di montagna.",
        comuni: [
          "morano-calabro",
          "mormanno",
          "laino-borgo",
          "laino-castello",
          "orsomarso",
          "papasidero",
          "aieta",
          "san-donato-di-ninea",
          "saracena",
        ],
        catalogo: [
          { slug: "soppressata-del-pollino", etichetta: "Soppressata del Pollino" },
          { slug: "capocollo-del-pollino", etichetta: "Capocollo del Pollino" },
          { slug: "salsiccia-del-pollino", etichetta: "Salsiccia del Pollino" },
          { slug: "pancetta-del-pollino", etichetta: "Pancetta del Pollino" },
          { slug: "guanciale-del-pollino", etichetta: "Guanciale del Pollino" },
        ],
        foto: "/filiere/home-salumi.jpg",
      },
    ],
  },
  {
    slug: "cedricoltura-agrumicoltura",
    nome: "Cedricoltura e Agrumicoltura Costiero-Collinare",
    descrizione:
      "Coltivazione del cedro e degli agrumi sulle fasce costiere e collinari della Riviera dei Cedri.",
    foto: "/filiere/cedro-santa-maria-del-cedro.jpg",
    prodotti: [
      {
        nome: "Cedro di Santa Maria del Cedro DOP (Citrus medica L. var. Liscia-Diamante)",
        descrizione:
          "Cedro a buccia liscia della Riviera dei Cedri, cultivato su terreni calcarei esposti a sud.",
        comuni: [
          "aieta",
          "buonvicino",
          "grisolia",
          "maiera",
          "orsomarso",
          "papasidero",
          "santa-domenica-talao",
          "verbicaro",
        ],
        foto: "/filiere/cedro-santa-maria-del-cedro.jpg",
      },
    ],
  },
  {
    slug: "olivicoltura-pedemontana-tirrenica",
    nome: "Olivicoltura Pedemontana e Tirrenica",
    descrizione:
      "Oliveti della fascia prepollinica e dell'Alto Tirreno, con cultivar autoctone e molitura a freddo.",
    foto: "/filiere/home-olio.jpg",
    prodotti: [
      {
        nome: "Olio Extravergine di Oliva Bruzio DOP (Fascia Prepollinica e Alto Tirreno)",
        descrizione:
          "Olio extravergine da olive raccolte a invaiatura e molite a freddo entro poche ore dalla raccolta.",
        comuni: [
          "saracena",
          "firmo",
          "lungro",
          "san-basile",
          "morano-calabro",
          "buonvicino",
          "grisolia",
          "maiera",
          "santa-domenica-talao",
          "verbicaro",
          "papasidero",
          "aieta",
        ],
        catalogo: [
          { slug: "olio-evo-pollino", etichetta: "Olio Extra Vergine di Oliva del Pollino" },
          { slug: "olio-evo-monocultivar-roggianella", etichetta: "Olio EVO monocultivar Roggianella" },
        ],
        foto: "/filiere/home-olio.jpg",
      },
    ],
  },
  {
    slug: "orticoltura-valle-leguminose",
    nome: "Orticoltura di Valle e Leguminose Autoctone",
    descrizione:
      "Colture orticole delle valli del Mercure-Lao e legumi tradizionali dell'altopiano di Mormanno.",
    foto: "/filiere/fagioli-poverello.jpg",
    prodotti: [
      {
        nome: "Fagiolo Poverello Bianco PAT (Valle del Mercure-Lao)",
        descrizione:
          "Fagiolo bianco rampicante delle valli del Mercure e del Lao, coltivato su tutori di canna. Prodotto Agroalimentare Tradizionale.",
        comuni: ["mormanno", "laino-borgo", "laino-castello", "papasidero"],
        foto: "/filiere/fagioli-poverello.jpg",
      },
      {
        nome: "Lenticchia di Mormanno e Legumi d'Altura",
        descrizione:
          "Lenticchia minuta dell'altopiano di Mormanno, seminata in primavera e raccolta tra luglio e agosto.",
        comuni: ["mormanno", "morano-calabro", "laino-borgo"],
        catalogo: [{ slug: "lenticchia-di-mormanno", etichetta: "Lenticchia di Mormanno" }],
        foto: "/filiere/lenticchia-mormanno.jpg",
      },
      {
        nome: "Peperoncino Piccante Calabrese della Riviera dei Cedri",
        descrizione:
          "Cultivar piccanti locali coltivate su terrazzamenti costieri e collinari, consumate fresche, essiccate o sott'olio.",
        comuni: ["maiera", "grisolia", "buonvicino", "santa-domenica-talao", "verbicaro"],
        foto: "/filiere/peperoncino-calabrese.jpg",
      },
    ],
  },
  {
    slug: "castanicoltura-silvicoltura-sottobosco",
    nome: "Castanicoltura, Silvicoltura e Risorse del Sottobosco",
    descrizione:
      "Castagneti da frutto, boschi e raccolta dei funghi e dei tartufi del Pollino e dei Monti dell'Orsomarso.",
    foto: "/filiere/castagne-marroni.jpg",
    prodotti: [
      {
        nome: "Castagne e Marroni del Pollino e dei Monti dell'Orsomarso",
        descrizione:
          "Castagne e marroni da castagneti secolari, raccolti in autunno e conservati in ambienti asciutti.",
        comuni: [
          "san-donato-di-ninea",
          "orsomarso",
          "saracena",
          "mormanno",
          "acquaformosa",
          "lungro",
          "morano-calabro",
        ],
        catalogo: [
          { slug: "castagne-del-pollino", etichetta: "Castagne del Pollino" },
          { slug: "farina-di-castagne-del-pollino", etichetta: "Farina di castagne del Pollino" },
        ],
        foto: "/filiere/castagne-marroni.jpg",
      },
      {
        nome: "Funghi Porcini (Boletus) e Tartufo Nero del Pollino",
        descrizione:
          "Funghi porcini e tartufo nero dei boschi di faggio e quercia, raccolti in autunno.",
        comuni: [
          "mormanno",
          "morano-calabro",
          "saracena",
          "san-donato-di-ninea",
          "orsomarso",
          "papasidero",
          "laino-borgo",
          "laino-castello",
          "acquaformosa",
        ],
        catalogo: [
          { slug: "funghi-porcini-del-pollino", etichetta: "Funghi porcini del Pollino" },
          { slug: "funghi-porcini-sott-olio", etichetta: "Funghi porcini sott'olio" },
        ],
        foto: "/filiere/funghi-porcini.jpg",
      },
    ],
  },
  {
    slug: "apicoltura-montagna-macchia",
    nome: "Apicoltura di Montagna e Macchia Mediterranea",
    descrizione:
      "Apiari sui pascoli d'alta quota e nella macchia mediterranea: mieli monoflora e millefiori.",
    foto: "/filiere/miele-pollino.jpg",
    prodotti: [
      {
        nome: "Miele del Pollino e dell'Alto Tirreno (Castagno, Millefiori d'alta quota, Sulla, Agrumi)",
        descrizione:
          "Miele da fioriture di castagno, sulla, agrumi e millefiori d'alta quota, estratto a freddo e non pastorizzato.",
        comuni: [
          "morano-calabro",
          "mormanno",
          "orsomarso",
          "papasidero",
          "san-donato-di-ninea",
          "saracena",
          "laino-borgo",
          "aieta",
          "buonvicino",
        ],
        catalogo: [
          { slug: "miele-millefiori-pollino", etichetta: "Miele Millefiori del Pollino" },
          { slug: "miele-castagno-pollino", etichetta: "Miele di Castagno del Pollino" },
          { slug: "miele-di-sulla-pollino", etichetta: "Miele di sulla del Pollino" },
        ],
        foto: "/filiere/miele-pollino.jpg",
      },
    ],
  },
  {
    slug: "arte-bianca-panificazione-pasticceria",
    nome: "Arte Bianca, Panificazione Rituaria Arbëreshë e Pasticceria Storica",
    descrizione:
      "Pani rituali delle comunità arbëreshë e pasticceria tradizionale dei borghi del Pollino.",
    foto: "/filiere/kulaci-pane-festivo.jpg",
    prodotti: [
      {
        nome: "Kulaci e Pani Rituali Arbëreshë",
        descrizione:
          "Pani rituali di pasta lievitata preparati per le feste delle comunità arbëreshë, decorati a mano.",
        comuni: ["acquaformosa", "firmo", "lungro", "san-basile"],
        foto: "/filiere/kulaci-pane-festivo.jpg",
      },
      {
        nome: "Bocconotto di Mormanno PAT, Mustazzuoli e Pitta 'mpigliata",
        descrizione:
          "Dolci da forno della tradizione: il bocconotto di Mormanno (PAT) con cioccolato, noci e spezie, i mustazzuoli e la pitta 'mpigliata.",
        comuni: ["mormanno", "morano-calabro", "san-donato-di-ninea", "aieta", "saracena"],
        catalogo: [
          { slug: "bocconotto-di-mormanno", etichetta: "Bocconotto di Mormanno" },
          { slug: "pitta-mpigliata-pollino", etichetta: "Pitta 'mpigliata del Pollino" },
        ],
        foto: "/filiere/pitta-mpigliata.jpg",
      },
    ],
  },
];
