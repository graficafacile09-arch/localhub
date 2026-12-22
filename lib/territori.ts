/**
 * TERRITORI — dati editoriali della sezione Territorio.
 *
 * Demo a consultazione ristretta: le fotografie sono reali e provengono da
 * Wikimedia Commons, con autore e licenza indicati in didascalia.
 * I prodotti sono quelli del catalogo Radici Calabria (tabella `prodotti`), mai un
 * secondo catalogo: qui si conserva solo lo slug e il riconoscimento da
 * mostrare come simbolo sulla scheda.
 */

export type GruppoTerritorio = "Parchi" | "Aree territoriali" | "Comuni";

export type Riconoscimento = "DOP" | "IGP" | "STG" | "PAT" | "DE.CO.";

export type ProdottoTerritorio = {
  /** slug del prodotto nel catalogo Supabase */
  slug: string;
  /** simbolo del riconoscimento mostrato sulla scheda */
  riconoscimento: Riconoscimento | null;
};

export type Territorio = {
  slug: string;
  nome: string;
  gruppo: GruppoTerritorio;
  /** posizione nel menu, 1-based, dentro il gruppo */
  ordine: number;
  sommario: string;
  racconto: string[];
  riconoscimenti: { sigla: Riconoscimento; descrizione: string }[];
  /** badge in cima alla scheda: solo per alcuni comuni dell'Area Interna SNAI */
  badge?: { testo: string; capofila: boolean };
  prodotti: ProdottoTerritorio[];
  immagine: {
    src: string;
    alt: string;
    credito: string;
    /** licenza d'uso, se nota (vuota per le foto concesse dal titolare) */
    licenza: string;
    /** dove è stata presa la fotografia */
    fonte: string;
  };
};

/**
 * Loghi ufficiali dei riconoscimenti già presenti nel sito (pagina home).
 * DE.CO. non ha un logo unico nazionale: resta la sigla in chiaro.
 */
export const LOGHI_RICONOSCIMENTO: Partial<
  Record<Riconoscimento, { src: string; alt: string }>
> = {
  DOP: { src: "/loghi/dop.png", alt: "DOP — Denominazione di Origine Protetta" },
  IGP: { src: "/loghi/igp.png", alt: "IGP — Indicazione Geografica Protetta" },
  PAT: { src: "/loghi/pat.png", alt: "PAT — Prodotti Agroalimentari Tradizionali Italiani" },
};

export const GRUPPI_TERRITORI: {
  titolo: GruppoTerritorio;
  descrizione: string;
}[] = [
  {
    titolo: "Parchi",
    descrizione: "Aree protette e massicci che definiscono il paesaggio calabrese.",
  },
  {
    titolo: "Aree territoriali",
    descrizione: "Comprensori geografici e storici tra costa e pianura.",
  },
  {
    titolo: "Comuni",
    descrizione: "Centri che custodiscono produzioni e tradizioni del territorio.",
  },
];

export const TERRITORI: Territorio[] = [
  // ─────────────────────────────── PARCHI ───────────────────────────────
  {
    slug: "pollino",
    nome: "Pollino",
    gruppo: "Parchi",
    ordine: 1,
    sommario:
      "Pascoli d'alta quota, castagneti e legumi: il Pollino è una dispensa di formaggi PAT e di sapori di montagna.",
    racconto: [
      "Il Pollino è un massiccio calcareo che sale dai fondovalle fin quasi a duemila metri: sulle rupi il suolo è sottile, nei piani di Campotenese e del Mercure diventa terra profonda e fertile. L'altitudine governa il clima, con estati fresche, inverni lunghi, forti escursioni tra giorno e notte e piogge che alimentano sorgenti, fiumi e torrenti che irrigano i pascoli.",
      "Nei piani si coltivano lenticchie, fagioli e cereali; alle quote medie resistono castagneti secolari, oliveti terrazzati e orti domestici. La pastorizia transumante muove ancora le greggi tra i pascoli d'alta quota, dove i casari lavorano il latte in pecorino e cacioricotta, mentre dal bosco arrivano miele di castagno, funghi e erbe officinali raccolte a mano dai contadini del comprensorio.",
      "Il Pecorino del Pollino e il Cacioricotta del Pollino sono PAT, formaggi di latte crudo stagionati su tavole di legno e in grotte naturali. Accanto a loro la soppressata, la pitta 'mpigliata e i legumi di Mormanno compongono una dispensa di montagna che tiene insieme allevatori, norcini e contadini dello stesso comprensorio, con il pane del forno a legna.",
    ],
    riconoscimenti: [
      {
        sigla: "PAT",
        descrizione:
          "Pecorino e Cacioricotta del Pollino sono PAT, formaggi di latte crudo stagionati su tavole di legno e in grotte.",
      },
    ],
    prodotti: [
      { slug: "cacioricotta-pollino", riconoscimento: "PAT" },
      { slug: "pecorino-pollino-pat", riconoscimento: "PAT" },
      { slug: "olio-evo-pollino", riconoscimento: null },
      { slug: "miele-castagno-pollino", riconoscimento: null },
    ],
    immagine: {
      src: "/territorio/pollino.jpg",
      alt: "Escursionisti tra i prati fioriti ai piedi del massiccio del Pollino",
      credito: "Archivio Radici Calabria",
      licenza: "",
      fonte: "Radici Calabria",
    },
  },
  {
    slug: "sila",
    nome: "Sila",
    gruppo: "Parchi",
    ordine: 2,
    sommario:
      "Altopiano granitico di patate IGP e caciocavallo DOP, tra pascoli, faggete e caseifici di montagna.",
    racconto: [
      "La Sila è un altopiano granitico che si apre tra i mille e i duemila metri, con suoli acidi, ricchi di humus sotto i boschi e poveri sulle creste. Il clima è fresco e piovoso, con inverni rigidi e gelate tardive che rallentano la vegetazione e concentrano gli zuccheri nei tuberi e nei frutti.",
      "Sui pianori si alternano pascoli, patate, cereali e piccoli frutteti; il pino laricio e il faggio coprono gran parte del territorio e danno legname, funghi, castagne e piccoli frutti. Gli allevatori lavorano il latte in caciocavallo e provole, mentre i norcini insaccano la carne dei maiali allevati allo stato semibrado.",
      "La Patata della Sila IGP è il simbolo dell'altopiano, coltivata in rotazione con i cereali e raccolta a fine estate; il Caciocavallo Silano DOP nasce negli stessi caseifici, con latte di vacca lavorato a mano. Funghi porcini, miele millefiori e biscotti di farina locale completano una filiera corta che vive di stagioni brevi e di lavoro familiare.",
    ],
    riconoscimenti: [
      {
        sigla: "DOP",
        descrizione:
          "Il Caciocavallo Silano DOP nasce nei caseifici dell'altopiano, con latte di vacca lavorato a mano.",
      },
      {
        sigla: "IGP",
        descrizione: "La Patata della Sila IGP è coltivata sui pianori dell'altopiano, in rotazione con i cereali.",
      },
    ],
    prodotti: [
      { slug: "caciocavallo-silano-dop", riconoscimento: "DOP" },
      { slug: "funghi-porcini-del-pollino", riconoscimento: "IGP" },
      { slug: "miele-millefiori-500g", riconoscimento: null },
      { slug: "biscotti-calabresi-tradizionali-500g", riconoscimento: null },
    ],
    immagine: {
      src: "/territorio/sila.jpg",
      alt: "Torrente tra i faggi nel bosco autunnale della Sila",
      credito: "Archivio Radici Calabria",
      licenza: "",
      fonte: "Radici Calabria",
    },
  },

  {
    slug: "aspromonte",
    nome: "Aspromonte",
    gruppo: "Parchi",
    ordine: 3,
    sommario:
      "Granito, terrazze e agrumi: l'Aspromonte produce bergamotto DOP, olio, castagne e formaggi di alpeggio.",
    racconto: [
      "L'Aspromonte è un massiccio di granito e gneiss che scende ripido verso lo Stretto di Messina, con terrazze strappate al pendio e suoli sabbiosi nei fondovalle. L'escursione termica tra la montagna e il mare è forte: le notti fresche d'alta quota e l'aria umida della costa danno profumo agli agrumi e acidità agli oli.",
      "Sulle fasce più basse crescono bergamotto, limoni e oliveti, spesso su muretti a secco; più in alto dominano castagneti, querceti e pascoli magri. Pastori e casari trasformano il latte di capra e pecora in formaggi di alpeggio, mentre le aziende familiari lavorano conserve, miele e torrone. Molte aziende vendono direttamente in azienda, con cassette preparate a mano e consegne settimanali nei paesi.",
      "Il Bergamotto di Reggio Calabria DOP è l'eccellenza più nota: dalla buccia si estrae l'olio essenziale che alimenta profumeria e pasticceria. Il Torrone mielato di Bagnara Calabra è PAT, e accanto ai due marchi resistono la 'nduja di capra, i fichi secchi e le marmellate di agrumi che raccontano l'incontro tra montagna e mare.",
    ],
    riconoscimenti: [
      {
        sigla: "DOP",
        descrizione:
          "Il Bergamotto di Reggio Calabria DOP si coltiva nella fascia costiera, dove il clima umido concentra l'olio essenziale nella buccia.",
      },
      {
        sigla: "PAT",
        descrizione:
          "Il Torrone mielato di Bagnara Calabra è un dolce di miele e mandorle iscritto tra i PAT della Calabria.",
      },
    ],
    prodotti: [
      { slug: "dop-bergamotto-olio-essenziale", riconoscimento: "DOP" },
      { slug: "miele-al-bergamotto-250g", riconoscimento: null },
      { slug: "marmellata-di-bergamotto-200g", riconoscimento: null },
      { slug: "torrone-mielato-bagnara-500g", riconoscimento: "PAT" },
    ],
    immagine: {
      src: "/territorio/aspromonte.jpg",
      alt: "Paesaggio dell'Aspromonte lungo la strada di Pentedattilo, nel comune di Melito di Porto Salvo",
      credito: "Benjamin Smith",
      licenza: "CC BY-SA 4.0",
      fonte: "Wikimedia Commons",
    },
  },

  // ────────────────────────── AREE TERRITORIALI ──────────────────────────
  {
    slug: "costa-degli-dei",
    nome: "Costa degli Dei",
    gruppo: "Aree territoriali",
    ordine: 1,
    sommario:
      "Terrazze sul Tirreno tra cipolla rossa IGP, pecorino DOP e 'nduja PAT: la dispensa della costa.",
    racconto: [
      "La Costa degli Dei è una fascia tirrenica di poco più di cinquanta chilometri, dove le colline terrazzate scendono al mare su sabbie chiare e granito rosa. Il clima è mite tutto l'anno, mitigato dalle brezze marine e dalle correnti calde, e le piogge autunnali ricaricano le falde che irrigano gli orti costieri.",
      "Nei terrazzamenti si coltivano cipolla rossa, olivi, agrumi, fichi e vitigni a bacca bianca; l'entroterra alleva pecore e maiali che danno latte, formaggi e salumi piccanti. Le famiglie contadine tramandano la legatura dei bulbi, la spremitura a freddo e la lavorazione della 'nduja in modo ancora artigianale, con strumenti di legno.",
      "La Cipolla Rossa di Tropea Calabria IGP è il prodotto guida, dolce e croccante, raccolta tra primavera ed estate; il Pecorino del Monte Poro DOP arriva dai pascoli collinari e la 'Nduja di Spilinga è PAT. Fileja, conserve di pomodoro e liquori di finocchietto completano la tavola di questa costa.",
    ],
    riconoscimenti: [
      {
        sigla: "IGP",
        descrizione:
          "La Cipolla Rossa di Tropea Calabria IGP è coltivata nelle piane costiere e raccolta a mano tra primavera ed estate.",
      },
      {
        sigla: "DOP",
        descrizione: "Il Pecorino del Monte Poro DOP nasce dai pascoli collinari dell'entroterra vibonese.",
      },
      {
        sigla: "PAT",
        descrizione:
          "La 'Nduja di Spilinga è un salume piccante di carne e peperoncino, lavorato ancora a mano e iscritto tra i PAT.",
      },
    ],
    prodotti: [
      { slug: "fileja-di-tropea-500g", riconoscimento: null },
      { slug: "nduja-di-spilinga-350g", riconoscimento: "PAT" },
      { slug: "pecorino-monte-poro-12kg", riconoscimento: "DOP" },
      { slug: "liquore-di-finocchietto-selvatico", riconoscimento: null },
    ],
    immagine: {
      src: "/territorio/costa-degli-dei.jpg",
      alt: "Spiaggia di Tropea vista dall'alto con il borgo sulla falesia",
      credito: "",
      licenza: "",
      fonte: "",
    },
  },
  {
    slug: "piana-di-crotone",
    nome: "Piana di Crotone",
    gruppo: "Aree territoriali",
    ordine: 2,
    sommario:
      "Pianura ionica di cereali e oliveti, con Pecorino Crotonese DOP, olio DOP e finocchio IGP.",
    racconto: [
      "La piana di Crotone si stende tra la foce dell'Esaro e il mare Ionio, con terreni alluvionali profondi alternati alle argille del Marchesato, incise dai calanchi. L'acqua del Neto e del Tacina sostiene l'irrigazione, mentre l'estate lunga e secca concentra i sapori di ortaggi, olive e uve.",
      "Cereali, ortaggi, uliveti e vigneti coprono la pianura, con frutteti e agrumeti nelle zone meglio esposte. Nell'entroterra collinare le greggi pascolano sulle stoppie e i caseifici lavorano il latte in pecorino, mentre i frantoi spremono olive raccolte a mano e a macchia.",
      "Il Pecorino Crotonese DOP e l'Olio EVO Alto Crotonese DOP sono i due marchi del comprensorio, affiancati dal Finocchio di Isola Capo Rizzuto IGP e dall'Olio di Calabria IGP. La cucina locale unisce legumi, sardella e conserve di peperoni, in una filiera che va dal campo al frantoio, senza passaggi intermedi.",
    ],
    riconoscimenti: [
      {
        sigla: "DOP",
        descrizione:
          "Pecorino Crotonese DOP e Olio EVO Alto Crotonese DOP nascono da greggi e oliveti del comprensorio.",
      },
      {
        sigla: "IGP",
        descrizione: "Il Finocchio di Isola Capo Rizzuto IGP cresce nelle terre rosse della costa crotonese.",
      },
    ],
    prodotti: [
      { slug: "dop-pecorino-crotonese", riconoscimento: "DOP" },
      { slug: "dop-olio-alto-crotonese", riconoscimento: "DOP" },
      { slug: "igp-finocchio-isola-capo-rizzuto", riconoscimento: "IGP" },
      { slug: "igp-olio-calabria", riconoscimento: "IGP" },
    ],
    immagine: {
      src: "/territorio/piana-di-crotone.jpg",
      alt: "Campagna della Piana di Crotone tra uliveti e colline",
      credito: "Radici Calabria",
      licenza: "",
      fonte: "immagine fornita per la demo",
    },
  },
  {
    slug: "piana-di-sibari",
    nome: "Piana di Sibari",
    gruppo: "Aree territoriali",
    ordine: 3,
    sommario:
      "Alluvioni del Crati e del Coscile: riso, agrumi, clementine IGP e ortaggi tra canali e sole.",
    racconto: [
      "La Piana di Sibari è una distesa alluvionale costruita dai fiumi Crati e Coscile, con terre profonde, ricche di limo e facili da irrigare. Il clima ionico, caldo e luminoso, e la grande disponibilità d'acqua rendono questa pianura una delle aree agricole più produttive della Calabria.",
      "Nelle maglie regolari dei campi si alternano riso, agrumi, ortaggi, cereali e piccoli frutteti; le aziende lavorano il prodotto in loco, con essiccatoi e frantoi. La risicoltura, introdotta nella seconda metà del Novecento, è diventata una delle produzioni più riconoscibili.",
      "Le Clementine di Calabria IGP e il Limone di Rocca Imperiale IGP sono i marchi principali, insieme al riso delle varietà Carnaroli e Arborio coltivato tra i canali. Le conserve vegetali, i legumi e l'olio extravergine completano un paniere che unisce acqua, sole e lavoro contadino.",
    ],
    riconoscimenti: [
      {
        sigla: "IGP",
        descrizione:
          "Le Clementine di Calabria IGP maturano negli agrumeti della piana, tra canali e mare.",
      },
    ],
    prodotti: [
      { slug: "riso-carnaroli-della-piana-di-sibari", riconoscimento: null },
      { slug: "riso-artigianale-gange-di-sibari-1-kg-magisa", riconoscimento: null },
      { slug: "igp-clementine-calabria", riconoscimento: "IGP" },
      { slug: "igp-limone-rocca-imperiale", riconoscimento: "IGP" },
    ],
    immagine: {
      src: "/territorio/piana-di-sibari.jpg",
      alt: "La Piana di Sibari con gli agrumeti e il mare sullo sfondo",
      credito: "Favella",
      licenza: "",
      fonte: "favella.it",
    },
  },

  // ─────────────────────────────── COMUNI ───────────────────────────────
  {
    slug: "castrovillari",
    nome: "Castrovillari",
    gruppo: "Comuni",
    ordine: 1,
    sommario:
      "La conca del Coscile e la sua cipolla bianca De.Co., tra orti, oliveti e conserve contadine.",
    racconto: [
      "Castrovillari sorge su uno sperone di roccia che domina la conca del Coscile, dove i terreni alluvionali si mescolano a ciottoli. L'aria che scende dal Pollino porta escursioni termiche marcate, con notti fresche anche in estate: un clima che dà dolcezza alle cipolle e profumo ai vini.",
      "Nella piana si coltivano cipolla bianca, ortaggi, cereali e foraggio, mentre sulle colline crescono oliveti e vigneti allevati a spalliera. Le aziende lavorano il prodotto in conserve, sottaceti e confetture, e i norcini insaccano la carne dei maiali allevati in zona.",
      "La Cipolla Bianca di Castrovillari De.Co. è il simbolo della città, dolce e digeribile, celebrata anche dalla Ciotaredda PAT, una torta rustica di pasta e cipolla. La dolcezza e i filetti di cipolla, insieme all'olio del Pollino, raccontano una filiera orticola che resiste alla distribuzione.",
    ],
    riconoscimenti: [
      {
        sigla: "PAT",
        descrizione:
          "La Ciotaredda è una torta rustica di pasta e cipolla, iscritta tra i PAT della Calabria.",
      },
      {
        sigla: "DE.CO.",
        descrizione:
          "La Cipolla Bianca di Castrovillari De.Co. è dolce e digeribile, tutelata da una Denominazione Comunale di Origine.",
      },
    ],
    prodotti: [
      { slug: "ciotaredda-castrovillari", riconoscimento: "PAT" },
      { slug: "cipolla-bianca-castrovillari", riconoscimento: "DE.CO." },
      { slug: "dolcezza-cipolla-bianca", riconoscimento: "DE.CO." },
      { slug: "filetti-cipolla-bianca", riconoscimento: "DE.CO." },
    ],
    immagine: {
      src: "/territorio/castrovillari.jpg",
      alt: "Vigneto con grappoli d'uva nera in primo piano tra i filari",
      credito: "Archivio Radici Calabria",
      licenza: "",
      fonte: "Radici Calabria",
    },
  },
  {
    slug: "morano-calabro",
    nome: "Morano Calabro",
    badge: { testo: "Ente Capofila Area SNAI", capofila: true },
    gruppo: "Comuni",
    ordine: 2,
    sommario:
      "Borgo a gradoni del Pollino: orti, oliveti, caprini e pitta 'mpigliata tra i muretti a secco.",
    racconto: [
      "Morano Calabro si arrampica a gradoni su un colle conico ai piedi del Pollino, tra terrazze sostenute da muretti a secco e suoli ricchi di scheletro. L'altitudine e l'esposizione a sud garantiscono sole durante il giorno e notti fresche, condizioni ideali per ortaggi, olive e frutta.",
      "Gli orti familiari producono fagioli, pomodori, peperoni e cavoli; più in alto si incontrano oliveti, castagneti e pascoli magri. Le capre e le pecore danno il latte per i formaggi di malga, mentre i maiali allevati allo stato brado alimentano la norcineria locale. Le castagne secche e le noci si conservano per l'inverno.",
      "La Felciata di Morano e la Pitta 'mpigliata sono PAT: la prima è una frittata di uova e felci raccolte in primavera, la seconda un dolce di pasta sfoglia con miele, noci e uvetta. Caprino di Morano e soppressata del Pollino completano una dispensa di montagna fatta di gesti ripetuti ogni anno.",
    ],
    riconoscimenti: [
      {
        sigla: "PAT",
        descrizione:
          "La Felciata di Morano e la Pitta 'mpigliata sono PAT, preparate con felci di primavera, miele e noci.",
      },
    ],
    prodotti: [
      { slug: "felciata-di-morano-pat", riconoscimento: "PAT" },
      { slug: "caprino-di-morano", riconoscimento: null },
      { slug: "pitta-mpigliata-pollino", riconoscimento: "PAT" },
      { slug: "soppressata-del-pollino", riconoscimento: null },
    ],
    immagine: {
      src: "/territorio/morano-calabro.jpg",
      alt: "Panorama di Morano Calabro ai piedi del Pollino",
      credito: "Marcus 1756",
      licenza: "CC BY-SA 3.0",
      fonte: "Wikimedia Commons",
    },
  },
  {
    slug: "mormanno",
    nome: "Mormanno",
    badge: {
      testo: "Ente Area SNAI",
      capofila: false,
    },
    gruppo: "Comuni",
    ordine: 3,
    sommario:
      "Altopiano del Pollino tra lenticchie, fagioli e pecorino PAT, con il bocconotto come dolce simbolo.",
    racconto: [
      "Mormanno si trova a quasi novecento metri, su un pianoro che guarda la valle del Mercure e le pendici del Monte Cerviero. I suoli sono sciolti e ben drenati, il clima è fresco e ventilato, con forti escursioni che favoriscono la maturazione lenta dei legumi e delle patate.",
      "Lenticchie, fagioli e ceci sono le colture storiche, seminate a mano in piccoli appezzamenti e raccolte quando le piante sono secche. Attorno ai campi pascolano le greggi, e i casari producono pecorino e ricotta; gli apicoltori collocano le arnie sui prati di sulla in fiore. In autunno si raccolgono anche le castagne, che si essiccano nei metati.",
      "Il Bocconotto di Mormanno e il Pecorino del Pollino sono PAT, dolce di pasta frolla con ripieno di cioccolato e confettura il primo, formaggio stagionato il secondo. Le lenticchie e i «poverelli bianchi» restano il cuore della tavola locale, con il miele di sulla a chiudere il pasto.",
    ],
    riconoscimenti: [
      {
        sigla: "PAT",
        descrizione:
          "Il Bocconotto di Mormanno e il Pecorino del Pollino sono PAT: frolla al cioccolato e formaggio stagionato.",
      },
    ],
    prodotti: [
      { slug: "bocconotto-di-mormanno", riconoscimento: "PAT" },
      { slug: "lenticchia-di-mormanno", riconoscimento: null },
      { slug: "pecorino-pollino-pat", riconoscimento: "PAT" },
      { slug: "miele-di-sulla-pollino", riconoscimento: null },
    ],
    immagine: {
      src: "/territorio/mormanno.jpg",
      alt: "Lago con riva erbosa e staccionata in legno nel territorio di Mormanno",
      credito: "Archivio Radici Calabria",
      licenza: "",
      fonte: "Radici Calabria",
    },
  },
  {
    slug: "rotonda",
    nome: "Rotonda",
    gruppo: "Comuni",
    ordine: 4,
    sommario:
      "Orti del Mercure con Fagioli Bianchi e Melanzana Rossa DOP, peperone di Senise e conserve.",
    racconto: [
      "Rotonda sorge a circa seicento metri, nella valle del Mercure, su terreni alluvionali che trattengono l'umidità e sulle prime pendici argillose del Pollino. L'acqua del fiume e le escursioni termiche creano l'ambiente giusto per gli ortaggi delicati.",
      "Nelle campagne si coltivano fagioli, melanzane, peperoni e pomodori, spesso in rotazione con cereali e foraggio; le famiglie conservano i semi delle varietà locali e lavorano il raccolto in conserve. Accanto agli orti resistono piccoli frutteti e pascoli per le greggi.",
      "I Fagioli Bianchi di Rotonda DOP, nelle varietà Fagiolo Bianco e Tondino, e la Melanzana Rossa di Rotonda DOP sono le due eccellenze riconosciute. Il Peperone di Senise IGP e il Crusco di Senise arrivano dalla vicina area lucana e completano una tradizione orticola di confine.",
    ],
    riconoscimenti: [
      {
        sigla: "DOP",
        descrizione:
          "Fagioli Bianchi di Rotonda DOP, dagli ecotipi Fagiolo Bianco e Tondino, coltivati nella valle del Mercure.",
      },
      {
        sigla: "DOP",
        descrizione:
          "Melanzana Rossa di Rotonda DOP, coltivata negli orti della valle tra Rotonda e Viggianello.",
      },
      {
        sigla: "IGP",
        descrizione:
          "Peperone di Senise e Crusco di Senise sono IGP della vicina area lucana del Pollino.",
      },
    ],
    prodotti: [
      { slug: "fagioli-bianchi-rotonda-dop", riconoscimento: "DOP" },
      { slug: "melanzana-rossa-rotonda-dop", riconoscimento: "DOP" },
      { slug: "peperone-di-senise-igp-fresco", riconoscimento: "IGP" },
      { slug: "crusco-di-senise-in-polvere", riconoscimento: "IGP" },
    ],
    immagine: {
      src: "/territorio/rotonda.jpg",
      alt: "Veduta di Rotonda ai piedi del Pollino",
      credito: "Raimondi Luca",
      licenza: "CC BY-SA 3.0",
      fonte: "Wikimedia Commons",
    },
  },
  {
    slug: "saracena",
    nome: "Saracena",
    badge: {
      testo: "Ente Area SNAI",
      capofila: false,
    },
    gruppo: "Comuni",
    ordine: 5,
    sommario:
      "Moscato al governo Presidio Slow Food, fichi e olio: la dispensa del borgo ai piedi del Pollino.",
    racconto: [
      "Saracena si distende sulle pendici del Pollino, dove la valle scende verso la Piana di Sibari tra rilievi calcarei e terre rosse. L'esposizione a mezzogiorno e le notti fresche d'autunno danno l'escursione termica che matura le uve e essicca i fichi.",
      "Nei terrazzamenti si coltivano olivi, fichi, vitigni e cereali, con orti di legumi e pomodori accanto alle case. La vendemmia tardiva e l'appassimento delle uve sono gesti tramandati di generazione in generazione, ancora fatti a mano in piccole partite.",
      "Il Moscato al governo di Saracena nasce da uve fatte appassire e poi rifermentate con mosto fresco: un vino dolce e aromatico, Presidio Slow Food, che racconta la pazienza dei contadini del Pollino. Fichi secchi, olio e conserve chiudono la dispensa del borgo.",
    ],
    riconoscimenti: [],
    prodotti: [{ slug: "moscato-al-governo-di-saracena", riconoscimento: null }],
    immagine: {
      src: "/territorio/castrovillari.jpg",
      alt: "Paesaggio del Pollino cosentino",
      credito: "Archivio Radici Calabria",
      licenza: "",
      fonte: "Radici Calabria",
    },
  },
  {
    slug: "acquaformosa",
    nome: "Acquaformosa",
    badge: {
      testo: "Ente Area SNAI",
      capofila: false,
    },
    gruppo: "Comuni",
    ordine: 10,
    sommario:
      "Borgo arbëreshë ai piedi del Pollino: oliveti, formaggi, salumi e miele di montagna.",
    racconto: [
      "Acquaformosa sorge su un pendio ai piedi delle rocce del Pollino, vicino a Lungro. È un borgo arbëreshë, abitato da famiglie di lingua albanese arrivate in Calabria nel Cinquecento. Le case si stringono intorno alla chiesa di San Giovanni Battista.",
      "Sui terrazzamenti si coltivano olivi, viti e alberi da frutto. Più in alto si trovano pascoli per le greggi e boschi di castagno. Non mancano orti familiari e piccoli allevamenti di maiali.",
      "La dispensa del borgo unisce l'olio extravergine del Pollino, il formaggio di pecora e capra, i salumi e il miele millefiori. A tavola la tradizione arbëreshë incontra quella contadina: pane fatto in casa, verdure selvatiche e formaggi stagionati.",
    ],
    riconoscimenti: [],
    prodotti: [
      { slug: "olio-evo-pollino", riconoscimento: null },
      { slug: "pecorino-pollino-pat", riconoscimento: "PAT" },
      { slug: "cacioricotta-pollino", riconoscimento: "PAT" },
      { slug: "miele-millefiori-pollino", riconoscimento: null },
    ],
    immagine: {
      src: "/territorio/acquaformosa.jpg",
      alt: "Facciata della chiesa di San Giovanni Battista ad Acquaformosa",
      credito: "Archivio Radici Calabria",
      licenza: "",
      fonte: "Radici Calabria",
    },
  },
  {
    slug: "aieta",
    nome: "Aieta",
    badge: {
      testo: "Ente Area SNAI",
      capofila: false,
    },
    gruppo: "Comuni",
    ordine: 11,
    sommario:
      "Borgo di pietra tra il Pollino e il mare: oliveti, fichi, noci e olio extravergine.",
    racconto: [
      "Aieta sorge su un colle tra le cime del Pollino e la costa tirrenica. Il centro storico è fatto di case di pietra addossate l'una all'altra, con scalinate strette, il castello e le chiese di San Nicola e dell'Annunziata.",
      "Intorno al borgo crescono olivi, viti e fichi, su terrazze piccole strappate alla montagna. Nei boschi più alti si raccolgono castagne e noci. Qualche famiglia alleva ancora pecore, capre e maiali.",
      "L'olio extravergine del Pollino è il prodotto più importante, insieme alle confetture di frutti del territorio. Noci, miele e castagne completano una dispensa semplice, fatta di raccolto e di pazienza.",
    ],
    riconoscimenti: [],
    prodotti: [
      { slug: "olio-evo-pollino", riconoscimento: null },
      { slug: "confetture-del-pollino", riconoscimento: null },
      { slug: "noci-del-pollino", riconoscimento: null },
      { slug: "miele-castagno-pollino", riconoscimento: null },
    ],
    immagine: {
      src: "/territorio/aieta.jpg",
      alt: "Panorama di Aieta con le case arroccate sul colle",
      credito: "Velvet",
      licenza: "CC BY-SA 3.0",
      fonte: "Wikimedia Commons",
    },
  },
  {
    slug: "buonvicino",
    nome: "Buonvicino",
    badge: {
      testo: "Ente Area SNAI",
      capofila: false,
    },
    gruppo: "Comuni",
    ordine: 12,
    sommario:
      "Paese di terrazze sul Tirreno: olivi, olive da tavola, confetture e miele.",
    racconto: [
      "Buonvicino sorge su un crinale terrazzato, a pochi minuti dal mare di Diamante e di Belvedere Marittimo. Le case guardano la valle e la costa, tra muri a secco e scalinate.",
      "Le terrazze sono coltivate a olivo, viti e alberi da frutto. Nei boschi più in alto si raccolgono castagne e funghi. Le greggi e i piccoli allevamenti danno latte, formaggi e salumi.",
      "L'olio extravergine del Pollino e le olive nere in salamoia sono i prodotti tipici. Confetture e miele millefiori chiudono la dispensa di questo paese di mare e di montagna.",
    ],
    riconoscimenti: [],
    prodotti: [
      { slug: "olio-evo-pollino", riconoscimento: null },
      { slug: "olive-nere-salamoia-pollino", riconoscimento: null },
      { slug: "confetture-del-pollino", riconoscimento: null },
      { slug: "miele-millefiori-pollino", riconoscimento: null },
    ],
    immagine: {
      src: "/territorio/buonvicino.jpg",
      alt: "Campanile e piazzale della chiesa al tramonto a Buonvicino",
      credito: "Archivio Radici Calabria",
      licenza: "",
      fonte: "Radici Calabria",
    },
  },
  {
    slug: "firmo",
    nome: "Firmo",
    badge: {
      testo: "Ente Area SNAI",
      capofila: false,
    },
    gruppo: "Comuni",
    ordine: 13,
    sommario:
      "Borgo arbëreshë su un colle tra Altomonte e Lungro: olio, salumi, confetture e miele.",
    racconto: [
      "Firmo è un paese arbëreshë su un colle, tra Altomonte e Lungro. Le case formano un grappolo di pietra e calce che si vede da lontano, tra gli oliveti e i boschi.",
      "Intorno al borgo crescono olivi, viti e alberi da frutto. Gli orti familiari danno verdure per la tavola, mentre i boschi offrono castagne, funghi e legna. Restano piccoli allevamenti di maiali e di pecore.",
      "La dispensa del paese mette insieme l'olio extravergine del Pollino, il capocollo, le confetture e il miele millefiori. La lingua e i canti arbëreshë tengono viva la memoria della comunità.",
    ],
    riconoscimenti: [],
    prodotti: [
      { slug: "olio-evo-pollino", riconoscimento: null },
      { slug: "capocollo-del-pollino", riconoscimento: null },
      { slug: "confetture-del-pollino", riconoscimento: null },
      { slug: "miele-millefiori-pollino", riconoscimento: null },
    ],
    immagine: {
      src: "/territorio/firmo.webp",
      alt: "Panorama di Firmo con le case sul colle tra gli oliveti",
      credito: "Archivio Radici Calabria",
      licenza: "",
      fonte: "Radici Calabria",
    },
  },
  {
    slug: "grisolia",
    nome: "Grisolia",
    badge: {
      testo: "Ente Area SNAI",
      capofila: false,
    },
    gruppo: "Comuni",
    ordine: 14,
    sommario:
      "Borgo su un colle tra il Lao e il mare: olio, salumi, confetture e miele.",
    racconto: [
      "Grisolia sorge su un colle tra la valle del Fiume Lao e il mare, vicino a Scalea e a Santa Maria del Cedro. Il paese domina la costa e le colline coperte di ulivi.",
      "I terrazzamenti scendono verso il mare e sono coltivati a olivo, viti e agrumi. Più in alto crescono i boschi. Le famiglie allevano ancora maiali per i salumi e tengono qualche arnia.",
      "L'olio extravergine del Pollino è il prodotto principale. Salsiccia del Pollino, confetture e miele millefiori completano la dispensa del borgo.",
    ],
    riconoscimenti: [],
    prodotti: [
      { slug: "olio-evo-pollino", riconoscimento: null },
      { slug: "salsiccia-del-pollino", riconoscimento: null },
      { slug: "confetture-del-pollino", riconoscimento: null },
      { slug: "miele-millefiori-pollino", riconoscimento: null },
    ],
    immagine: {
      src: "/territorio/grisolia.webp",
      alt: "Veduta di Grisolia con le case raccolte intorno alla chiesa",
      credito: "Archivio Radici Calabria",
      licenza: "",
      fonte: "Radici Calabria",
    },
  },
  {
    slug: "laino-borgo",
    nome: "Laino Borgo",
    badge: {
      testo: "Ente Area SNAI",
      capofila: false,
    },
    gruppo: "Comuni",
    ordine: 15,
    sommario:
      "Porta del Pollino sul Fiume Lao: castagne, farina di castagne, olio e carne di capra.",
    racconto: [
      "Laino Borgo sorge vicino al Fiume Lao, all'ingresso del Parco Nazionale del Pollino. Il borgo è fatto di case di pietra raccolte intorno alla chiesa e al castello.",
      "Sulle pendici crescono castagni secolari, olivi e viti. I pascoli danno foraggio per pecore e capre. Sul Fiume Lao si scende con raft e gommoni, una presenza fissa per chi visita il parco.",
      "Le castagne e la farina di castagne sono il prodotto del bosco. Olio extravergine del Pollino, capretto e carne di capra completano la dispensa di montagna.",
    ],
    riconoscimenti: [],
    prodotti: [
      { slug: "castagne-del-pollino", riconoscimento: null },
      { slug: "farina-di-castagne-del-pollino", riconoscimento: null },
      { slug: "olio-evo-pollino", riconoscimento: null },
      { slug: "capretto-del-pollino", riconoscimento: null },
    ],
    immagine: {
      src: "/territorio/laino-borgo.jpg",
      alt: "Veduta aerea di Laino Borgo con le case e la chiesa tra gli alberi",
      credito: "Archivio Radici Calabria",
      licenza: "",
      fonte: "Radici Calabria",
    },
  },
  {
    slug: "laino-castello",
    nome: "Laino Castello",
    badge: {
      testo: "Ente Area SNAI",
      capofila: false,
    },
    gruppo: "Comuni",
    ordine: 16,
    sommario:
      "Borgo antico e paese nuovo nel Pollino: funghi porcini, castagne e farina di castagne.",
    racconto: [
      "Laino Castello ha due anime: il borgo antico di pietra, sulla collina, e il paese nuovo, più in basso. Il centro storico è stato abbandonato negli anni Ottanta e oggi le sue case vuote raccontano la vita di un tempo.",
      "Intorno crescono castagni, faggi e querce. Nei boschi si raccolgono funghi porcini, castagne e frutti di sottobosco. Pochi allevamenti custodiscono la tradizione dei pascoli.",
      "Funghi porcini del Pollino, castagne e farina di castagne sono il cuore della dispensa. Un tempo da questi paesi partiva il carbone di legna che scendeva verso la valle.",
    ],
    riconoscimenti: [],
    prodotti: [
      { slug: "funghi-porcini-del-pollino", riconoscimento: null },
      { slug: "castagne-del-pollino", riconoscimento: null },
      { slug: "farina-di-castagne-del-pollino", riconoscimento: null },
    ],
    immagine: {
      src: "/territorio/laino-castello.jpg",
      alt: "Veduta aerea del borgo antico di Laino Castello tra i boschi",
      credito: "Archivio Radici Calabria",
      licenza: "",
      fonte: "Radici Calabria",
    },
  },
  {
    slug: "lungro",
    nome: "Lungro",
    badge: {
      testo: "Ente Area SNAI",
      capofila: false,
    },
    gruppo: "Comuni",
    ordine: 17,
    sommario:
      "Cuore arbëreshë del Pollino: soppressata, pecorino, olio e miele di sulla.",
    racconto: [
      "Lungro sorge su un pendio ai piedi del Pollino. È il centro più importante della comunità arbëreshë della Calabria e sede della diocesi di rito italo-albanese.",
      "Sulle colline crescono olivi, fichi e viti; più in alto si trovano pascoli e boschi. Pecore, capre e maiali alimentano la filiera dei formaggi e dei salumi. Le api trovano abbondanza sulla fioritura della sulla.",
      "La soppressata del Pollino e il pecorino del Pollino PAT sono i salumi e i formaggi del paese. Olio extravergine e miele di sulla completano la tavola, insieme ai piatti della tradizione arbëreshë.",
    ],
    riconoscimenti: [],
    prodotti: [
      { slug: "soppressata-del-pollino", riconoscimento: null },
      { slug: "pecorino-pollino-pat", riconoscimento: "PAT" },
      { slug: "olio-evo-pollino", riconoscimento: null },
      { slug: "miele-di-sulla-pollino", riconoscimento: null },
    ],
    immagine: {
      src: "/territorio/lungro.jpg",
      alt: "Panorama di Lungro con le case addossate sulla collina",
      credito: "Archivio Radici Calabria",
      licenza: "",
      fonte: "Radici Calabria",
    },
  },
  {
    slug: "maiera",
    nome: "Maierà",
    badge: {
      testo: "Ente Area SNAI",
      capofila: false,
    },
    gruppo: "Comuni",
    ordine: 18,
    sommario:
      "Borgo tra i boschi sopra Diamante: olio, olive in salamoia, confetture e capocollo.",
    racconto: [
      "Maierà sorge su un colle tra i boschi, a pochi chilometri da Diamante. Il paese custodisce chiese antiche e un centro storico di case di pietra, con una vista aperta sulla valle.",
      "Intorno al borgo crescono olivi, viti e alberi da frutto. I boschi danno castagne e funghi, mentre gli orti familiari danno verdure per la tavola. Restano piccoli allevamenti di maiali.",
      "L'olio extravergine del Pollino e le olive nere in salamoia sono i prodotti del paese. Capocollo del Pollino e confetture del Pollino completano la dispensa.",
    ],
    riconoscimenti: [],
    prodotti: [
      { slug: "olio-evo-pollino", riconoscimento: null },
      { slug: "olive-nere-salamoia-pollino", riconoscimento: null },
      { slug: "capocollo-del-pollino", riconoscimento: null },
      { slug: "confetture-del-pollino", riconoscimento: null },
    ],
    immagine: {
      src: "/territorio/maiera.jpg",
      alt: "Veduta di Maierà con le case e il campanile tra le montagne verdi",
      credito: "Archivio Radici Calabria",
      licenza: "",
      fonte: "Radici Calabria",
    },
  },
  {
    slug: "orsomarso",
    nome: "Orsomarso",
    badge: {
      testo: "Ente Area SNAI",
      capofila: false,
    },
    gruppo: "Comuni",
    ordine: 19,
    sommario:
      "Borgo davanti alle cime del Pollino: castagne, noci, funghi porcini e cinghiale.",
    racconto: [
      "Orsomarso sorge su un colle davanti alle cime del Pollino. Il suo territorio è fatto di montagne, boschi e gole, e arriva fino alla Valle dell'Orso e al Fiume Lao.",
      "I castagneti danno castagne e farina, i noci frutti per tutto l'inverno. Nei boschi si raccolgono funghi porcini e si caccia il cinghiale, animale simbolo della montagna. Poche famiglie allevano ancora pecore e capre.",
      "Castagne del Pollino, noci del Pollino e funghi porcini sono i prodotti del bosco. La carne di cinghiale, spesso lavorata in salumi, completa la dispensa di montagna.",
    ],
    riconoscimenti: [],
    prodotti: [
      { slug: "castagne-del-pollino", riconoscimento: null },
      { slug: "noci-del-pollino", riconoscimento: null },
      { slug: "funghi-porcini-del-pollino", riconoscimento: null },
      { slug: "cinghiale-del-pollino", riconoscimento: null },
    ],
    immagine: {
      src: "/territorio/orsomarso.jpg",
      alt: "Panorama di Orsomarso sul colle con le montagne innevate sullo sfondo",
      credito: "Archivio Radici Calabria",
      licenza: "",
      fonte: "Radici Calabria",
    },
  },
  {
    slug: "papasidero",
    nome: "Papasidero",
    badge: {
      testo: "Ente Area SNAI",
      capofila: false,
    },
    gruppo: "Comuni",
    ordine: 20,
    sommario:
      "Borgo di roccia sopra il Lao, vicino alla Grotta del Romito: noci, castagne, olio e capretto.",
    racconto: [
      "Papasidero sorge su un colle di roccia sopra il Fiume Lao. Nel suo territorio si trova la Grotta del Romito, con le incisioni rupestri lasciate dall'uomo preistorico e il celebre graffito del toro.",
      "Sulle pendici crescono olivi, castagni e noci. I pascoli danno foraggio per capre e pecore, e la montagna offre funghi e legna. La vita del paese segue ancora il ritmo delle stagioni.",
      "Noci del Pollino, castagne e olio extravergine sono i prodotti del paese. La carne di capretto, tipica delle feste, completa la dispensa di questo borgo di pietra.",
    ],
    riconoscimenti: [],
    prodotti: [
      { slug: "noci-del-pollino", riconoscimento: null },
      { slug: "castagne-del-pollino", riconoscimento: null },
      { slug: "olio-evo-pollino", riconoscimento: null },
      { slug: "capretto-del-pollino", riconoscimento: null },
    ],
    immagine: {
      src: "/territorio/papasidero.jpg",
      alt: "Veduta di Papasidero con le case sul colle tra il verde della valle",
      credito: "Archivio Radici Calabria",
      licenza: "",
      fonte: "Radici Calabria",
    },
  },
  {
    slug: "san-basile",
    nome: "San Basile",
    badge: {
      testo: "Ente Area SNAI",
      capofila: false,
    },
    gruppo: "Comuni",
    ordine: 21,
    sommario:
      "Borgo arbëreshë sul Pollino: cacioricotta, pecorino PAT e carne di capretto.",
    racconto: [
      "San Basile è un paese arbëreshë su un colle tra il Pollino e la piana di Castrovillari. Le case si affacciano sulla piazza e sulle vie strette del centro storico.",
      "Intorno al borgo si stendono pascoli magri e boschi. Le pecore e le capre danno il latte per i formaggi, mentre gli orti familiari danno verdure e legumi. La transumanza ha segnato per secoli la vita del paese.",
      "Il cacioricotta del Pollino e il pecorino del Pollino PAT sono i formaggi del borgo. La carne di capretto, arrostita nelle feste, completa una dispensa fatta di latte, pascolo e fuoco.",
    ],
    riconoscimenti: [],
    prodotti: [
      { slug: "cacioricotta-pollino", riconoscimento: "PAT" },
      { slug: "pecorino-pollino-pat", riconoscimento: "PAT" },
      { slug: "capretto-del-pollino", riconoscimento: null },
    ],
    immagine: {
      src: "/territorio/san-basile.jpg",
      alt: "Veduta aerea di San Basile con i tetti del paese e la piazza",
      credito: "Archivio Radici Calabria",
      licenza: "",
      fonte: "Radici Calabria",
    },
  },
  {
    slug: "san-donato-di-ninea",
    nome: "San Donato di Ninea",
    badge: {
      testo: "Ente Area SNAI",
      capofila: false,
    },
    gruppo: "Comuni",
    ordine: 22,
    sommario:
      "Paese in alta collina tra i boschi: funghi porcini, castagne, farina di castagne e cinghiale.",
    racconto: [
      "San Donato di Ninea sorge in alta collina tra i boschi del Pollino. Il territorio è tra i più estesi della zona e comprende anche la frazione di Policastrello.",
      "I boschi danno castagne, funghi porcini e legna. Nei pascoli si allevano pecore e capre, mentre il cinghiale popola le selve più fitte. Gli orti familiari integrano quello che la montagna offre.",
      "Funghi porcini del Pollino, castagne e farina di castagne sono i prodotti del paese. La carne di cinghiale, lavorata in salumi, chiude la dispensa di questo borgo di alta collina.",
    ],
    riconoscimenti: [],
    prodotti: [
      { slug: "funghi-porcini-del-pollino", riconoscimento: null },
      { slug: "castagne-del-pollino", riconoscimento: null },
      { slug: "farina-di-castagne-del-pollino", riconoscimento: null },
      { slug: "cinghiale-del-pollino", riconoscimento: null },
    ],
    immagine: {
      src: "/territorio/san-donato-di-ninea.webp",
      alt: "Veduta aerea di San Donato di Ninea con le case sulla collina",
      credito: "Archivio Radici Calabria",
      licenza: "",
      fonte: "Radici Calabria",
    },
  },
  {
    slug: "santa-domenica-talao",
    nome: "Santa Domenica Talao",
    badge: {
      testo: "Ente Area SNAI",
      capofila: false,
    },
    gruppo: "Comuni",
    ordine: 23,
    sommario:
      "Borgo sopra Scalea, tra uliveti e boschi: olio, noci, confetture e capocollo.",
    racconto: [
      "Santa Domenica Talao sorge su un colle nel verde, sopra Scalea. Dal paese lo sguardo arriva al mare e alle montagne del Pollino.",
      "Intorno crescono olivi, noci e alberi da frutto, tra boschi e terrazze. Gli orti familiari danno verdure per la tavola. Poche famiglie allevano maiali e pecore, come un tempo.",
      "L'olio extravergine del Pollino è il prodotto principale. Noci del Pollino, confetture e capocollo completano la dispensa del borgo.",
    ],
    riconoscimenti: [],
    prodotti: [
      { slug: "olio-evo-pollino", riconoscimento: null },
      { slug: "noci-del-pollino", riconoscimento: null },
      { slug: "confetture-del-pollino", riconoscimento: null },
      { slug: "capocollo-del-pollino", riconoscimento: null },
    ],
    immagine: {
      src: "/territorio/santa-domenica-talao.jpg",
      alt: "Panorama di Santa Domenica Talao tra gli alberi con le montagne sullo sfondo",
      credito: "Archivio Radici Calabria",
      licenza: "",
      fonte: "Radici Calabria",
    },
  },
  {
    slug: "verbicaro",
    nome: "Verbicaro",
    badge: {
      testo: "Ente Area SNAI",
      capofila: false,
    },
    gruppo: "Comuni",
    ordine: 24,
    sommario:
      "Paese del vino sul Pollino: Magliocco, olio, soppressata, pecorino e miele di castagno.",
    racconto: [
      "Verbicaro sorge su un colle tra le colline del Pollino, a qualche chilometro dal mare di Scalea. Le case si allargano sui versanti, tra vigne, oliveti e boschi.",
      "La vite è da sempre la coltura del paese: dai vitigni locali nasce il vino Verbicaro. Accanto alle vigne crescono olivi, castagni e alberi da frutto. Pecore e maiali danno latte e salumi, mentre le api producono miele di castagno.",
      "Il vino rosso Magliocco e l'olio extravergine del Pollino sono i prodotti del paese. Soppressata del Pollino, pecorino PAT e miele di castagno completano la dispensa.",
    ],
    riconoscimenti: [],
    prodotti: [
      { slug: "magliocco-pollino", riconoscimento: null },
      { slug: "olio-evo-pollino", riconoscimento: null },
      { slug: "soppressata-del-pollino", riconoscimento: null },
      { slug: "pecorino-pollino-pat", riconoscimento: "PAT" },
    ],
    immagine: {
      src: "/territorio/verbicaro.jpg",
      alt: "Panorama di Verbicaro con le case tra le colline verdi",
      credito: "Archivio Radici Calabria",
      licenza: "",
      fonte: "Radici Calabria",
    },
  },
  {
    slug: "civita",
    nome: "Civita",
    gruppo: "Comuni",
    ordine: 6,
    sommario:
      "Borgo arbëreshë del Pollino: cereali, legumi, formaggi di capra e salumi dell'agricoltura di montagna.",
    racconto: [
      "Civita è un borgo arbëreshë aggrappato a una rupe nel cuore del Pollino, con terreni magri e ripidi, spesso raggiungibili solo a piedi. L'altitudine e l'ombra delle pareti calcaree rendono il clima fresco, con inverni nevosi e estati brevi che scandiscono semine e raccolte.",
      "Nei piccoli appezzamenti si coltivano cereali, legumi, patate e ortaggi da serbo; gli ulivi e i castagni segnano i confini delle proprietà. Le famiglie allevano capre e pecore per il latte e lavorano il maiale in salumi da conservare tutto l'anno, secondo riti che accompagnano le feste.",
      "La cucina arbëreshë unisce pane cotto nel forno a legna, formaggi di capra, salumi e dolci di miele e noci; il vino locale accompagna i piatti delle feste. Le Gole del Raganello restano il confine naturale di un'agricoltura di montagna che resiste con fatica.",
    ],
    riconoscimenti: [],
    prodotti: [],
    immagine: {
      src: "/territorio/pollino.jpg",
      alt: "Veduta del Parco Nazionale del Pollino",
      credito: "Archivio Radici Calabria",
      licenza: "",
      fonte: "Radici Calabria",
    },
  },
  {
    slug: "rocca-imperiale",
    nome: "Rocca Imperiale",
    gruppo: "Comuni",
    ordine: 7,
    sommario:
      "Agrumeti sul mare Ionio: il Limone di Rocca Imperiale IGP tra oliveti, orti e conserve di famiglia.",
    racconto: [
      "Rocca Imperiale si allunga su un promontorio sul Mar Ionio, con terreni sciolti che scendono verso la costa. Il clima mite, le brezze marine e l'esposizione a sud creano le condizioni ideali per gli agrumi.",
      "Gli agrumeti si alternano a oliveti e piccoli orti, spesso su terrazze sostenute da muretti a secco; l'acqua è poca e va governata con cura. I contadini raccolgono a mano e consegnano i frutti freschi ai mercati.",
      "Il Limone di Rocca Imperiale IGP è il simbolo del paese, coltivato lungo la costa ionica con un disciplinare che tutela il metodo tradizionale. Oli, conserve e liquori di limone chiudono la filiera.",
    ],
    riconoscimenti: [
      {
        sigla: "IGP",
        descrizione: "Limone di Rocca Imperiale IGP: agrumeto costiero dell'Alto Ionio cosentino, raccolto a mano.",
      },
    ],
    prodotti: [{ slug: "igp-limone-rocca-imperiale", riconoscimento: "IGP" }],
    immagine: {
      src: "/territorio/piana-di-sibari.jpg",
      alt: "Costa e agrumeti della Piana di Sibari",
      credito: "Archivio Radici Calabria",
      licenza: "",
      fonte: "Radici Calabria",
    },
  },
  {
    slug: "corigliano-rossano",
    nome: "Corigliano-Rossano",
    gruppo: "Comuni",
    ordine: 8,
    sommario:
      "Piana di Sibari tra agrumeti, risaie e Liquirizia di Calabria DOP, con le clementine IGP e l'olio.",
    racconto: [
      "Corigliano-Rossano occupa il cuore della Piana di Sibari, dove i terreni alluvionali del Crati e del Coscile arrivano al mare. L'acqua abbondante e il clima caldo rendono fertili anche le parcelle più piccole.",
      "Nelle campagne si alternano agrumeti, oliveti, risaie e orti, con aziende familiari che trasformano in loco. La liquirizia cresce lungo i fossi e viene raccolta ed essiccata per ricavarne estratti e confetti.",
      "La Liquirizia di Calabria DOP è il marchio più antico del comprensorio, affiancato dalle Clementine di Calabria IGP e dall'olio della piana. Agrumi, riso e radici compongono un paniere tra industria e agricoltura.",
    ],
    riconoscimenti: [
      {
        sigla: "DOP",
        descrizione:
          "La Liquirizia di Calabria DOP nasce dalla radice coltivata lungo i fossi della piana, essiccata e lavorata in estratti.",
      },
      {
        sigla: "IGP",
        descrizione: "Le Clementine di Calabria IGP maturano negli agrumeti della Piana di Sibari.",
      },
    ],
    prodotti: [{ slug: "liquirizia-calabria-dop-100g", riconoscimento: "DOP" }],
    immagine: {
      src: "/territorio/piana-di-sibari.jpg",
      alt: "Piana di Sibari con campi e agrumeti",
      credito: "Archivio Radici Calabria",
      licenza: "",
      fonte: "Radici Calabria",
    },
  },
  {
    slug: "tropea",
    nome: "Tropea",
    gruppo: "Comuni",
    ordine: 9,
    sommario:
      "La rupe della Cipolla Rossa IGP: orti, oliveti e fichi tra il mare e la piana costiera coltivata.",
    racconto: [
      "Tropea si affaccia dalla rupe sulla Costa degli Dei, tra terreni sabbiosi e terrazzamenti sul mare. Il clima mite e le brezze costanti accompagnano le colture, e le piogge ricaricano le falde.",
      "Nella piana costiera crescono cipolla rossa, olivi, agrumi e fichi, con orti di pomodori e peperoni; la raccolta è quasi manuale. Le famiglie lavorano conserve e liquori, e la pesca completa la tavola.",
      "La Cipolla Rossa di Tropea IGP è il simbolo della città, dolce e croccante, tutelata da un disciplinare che regola la zona. Olio, fichi secchi e conserve raccontano una filiera breve tra mare e terra.",
    ],
    riconoscimenti: [
      {
        sigla: "IGP",
        descrizione:
          "La Cipolla Rossa di Tropea Calabria IGP è coltivata nelle piane costiere e raccolta a mano tra primavera ed estate.",
      },
    ],
    prodotti: [{ slug: "cipolla-di-tropea", riconoscimento: "IGP" }],
    immagine: {
      src: "/territorio/costa-degli-dei.jpg",
      alt: "Costa degli Dei a Tropea",
      credito: "Archivio Radici Calabria",
      licenza: "",
      fonte: "Radici Calabria",
    },
  },
];

/**
 * Riconoscimento per slug di prodotto: l'unica fonte è l'elenco esplicito
 * scritto nei territori qui sopra. Nessuna inferenza dal nome o dalla
 * categoria: un prodotto senza riconoscimento dichiarato resta senza marchio.
 */
const RICONOSCIMENTO_PER_SLUG: Record<string, Riconoscimento> = Object.fromEntries(
  TERRITORI.flatMap((territorio) => territorio.prodotti)
    .filter(
      (prodotto): prodotto is { slug: string; riconoscimento: Riconoscimento } =>
        Boolean(prodotto.riconoscimento)
    )
    .map((prodotto) => [prodotto.slug, prodotto.riconoscimento])
);

export function riconoscimentoProdotto(
  slug: string | null | undefined
): Riconoscimento | null {
  if (!slug) return null;
  return RICONOSCIMENTO_PER_SLUG[slug] ?? null;
}

export function getTerritorio(slug: string): Territorio | undefined {
  return TERRITORI.find((t) => t.slug === slug);
}

export function territoriPerGruppo(gruppo: GruppoTerritorio): Territorio[] {
  return TERRITORI.filter((t) => t.gruppo === gruppo).sort((a, b) => a.ordine - b.ordine);
}

/**
 * ORDINE UNICO DI PRESENTAZIONE — condiviso da homepage e sezione /territorio.
 * I gruppi vanno nell'ordine Parchi → Aree territoriali → Comuni e, dentro
 * ogni gruppo, i territori in ordine alfabetico. Un'unica fonte evita che le
 * due viste mostrino nomi o sequenze diverse.
 */
export const ORDINE_GRUPPI: GruppoTerritorio[] = ["Parchi", "Aree territoriali", "Comuni"];

export function territoriDelGruppo(gruppo: GruppoTerritorio): Territorio[] {
  return TERRITORI.filter((t) => t.gruppo === gruppo).sort((a, b) =>
    a.nome.localeCompare(b.nome, "it")
  );
}

export const TERRITORI_ORDINATI: Territorio[] = ORDINE_GRUPPI.flatMap((gruppo) =>
  territoriDelGruppo(gruppo)
);

export const SLUG_TERRITORI = TERRITORI.map((t) => t.slug);
