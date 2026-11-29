/**
 * Itinerari naturalistici e del gusto reali della Calabria.
 *
 * Sono la fonte primaria di Pino quando l'utente chiede un'escursione, un
 * trekking, un weekend nei parchi o un giro tra borghi e coste: tappe
 * concrete, territori del portale (`lib/territori.ts`) e prodotti tipici che
 * l'auto-linker trasforma in link `/prodotto/[slug]` con le relative card.
 *
 * Nessun dato inventato: i sentieri, i laghi e i borghi elencati esistono e
 * restano volutamente sintetici (niente dislivelli o tempi sparati a caso).
 */
import { isPharmacyQuery, isWeatherQuery } from "./local-intents";

export type AreaItinerarioCalabrese =
  | "pollino"
  | "sila"
  | "aspromonte"
  | "costa-pianura";

export type DifficoltaItinerarioCalabrese =
  | "Facile / Famiglie"
  | "Escursionistico";

export type ItinerarioNaturalisticoCalabrese = {
  id: string;
  titolo: string;
  area: AreaItinerarioCalabrese;
  /** Costa o mare: sceglie i percorsi giusti quando l'utente chiede «al mare». */
  mare?: boolean;
  durata: string;
  difficolta: DifficoltaItinerarioCalabrese;
  tappeNaturalistiche: string[];
  consiglioPratico: string;
  /** Percorsi reali del portale, nella forma `/territorio/[slug]`. */
  territoriCollegati: string[];
  /** Nomi dei prodotti tipici delle tappe, linkati dall'auto-linker. */
  paroleChiaveProdotti: string[];
};

export const ITINERARI_NATURALISTICI_CALABRESI: readonly ItinerarioNaturalisticoCalabrese[] =
  [
    {
      id: "gole-raganello-civita",
      titolo: "Gole del Raganello e Civita",
      area: "pollino",
      durata: "1 giorno",
      difficolta: "Escursionistico",
      tappeNaturalistiche: [
        "Belvedere della Timpa del Demanio, sopra il canyon del Raganello",
        "Sentiero del Ponte del Diavolo tra le pareti delle Gole del Raganello",
        "Civita, borgo arbëreshë con le case a schiera e i costumi tradizionali",
        "Sosta finale al torrente Raganello, dove l'acqua resta fredda anche d'estate",
      ],
      consiglioPratico:
        "Meglio da maggio a settembre con scarpe da trekking chiuse; dentro le gole serve acqua, casco e una guida per il torrentismo. Evita i temporali: il torrente si alza in pochi minuti.",
      territoriCollegati: ["/territorio/pollino", "/territorio/civita", "/territorio/castrovillari"],
      paroleChiaveProdotti: [
        "Pecorino del Pollino",
        "Caciocavallo Silano DOP",
        "Cipolla Bianca di Castrovillari",
        "Miele di castagno",
      ],
    },
    {
      id: "pini-loricati-piano-ruggio-dolcedorme",
      titolo: "Pini Loricati di Piano Ruggio e Serra Dolcedorme",
      area: "pollino",
      durata: "Weekend 2 giorni",
      difficolta: "Escursionistico",
      tappeNaturalistiche: [
        "Piano Ruggio e il bosco dei Pini Loricati, alberi millenari del Pollino",
        "Piani di Vacquarro, pascoli d'alta quota con vista sulla valle del Raganello",
        "Serra Dolcedorme, la vetta più alta del Pollino (2.267 m)",
        "Rifugio e sorgenti del Frido sulla strada di ritorno",
      ],
      consiglioPratico:
        "Da giugno a ottobre, partenza all'alba per la vetta: dislivello importante e vento forte in cresta. Servono scarponi, strati caldi e almeno 2 litri d'acqua a testa.",
      territoriCollegati: ["/territorio/pollino", "/territorio/castrovillari", "/territorio/morano-calabro"],
      paroleChiaveProdotti: [
        "Pecorino del Pollino",
        "Cacioricotta del Pollino",
        "Miele di sulla del Pollino",
        "Funghi porcini",
      ],
    },
    {
      id: "anello-borghi-pollino",
      titolo: "Borghi del Pollino: Castrovillari, Morano, Mormanno e Rotonda",
      area: "pollino",
      durata: "Weekend 2 giorni",
      difficolta: "Facile / Famiglie",
      tappeNaturalistiche: [
        "Castrovillari: Castello Aragonese e centro storico ai piedi del Pollino",
        "Morano Calabro: borgo a terrazze con il castello normanno-svevo",
        "Mormanno e il belvedere sull'alta valle del Lao",
        "Rotonda: piazza, portali in pietra e panorama sul Pollino",
      ],
      consiglioPratico:
        "Tutto l'anno, ideale in primavera e autunno. Borghi in salita: scarpe comode. Nei weekend di ottobre prenota per le sagre del peperone e del fagiolo.",
      territoriCollegati: [
        "/territorio/pollino",
        "/territorio/castrovillari",
        "/territorio/morano-calabro",
        "/territorio/mormanno",
        "/territorio/rotonda",
        "/territorio/saracena",
      ],
      paroleChiaveProdotti: [
        "Cipolla Bianca di Castrovillari",
        "Fagioli Bianchi di Rotonda DOP",
        "Melanzana Rossa di Rotonda DOP",
        "Peperone di Senise IGP",
        "Soppressata del Pollino",
      ],
    },
    {
      id: "saracena-orsomarso",
      titolo: "Saracena e le montagne dell'Orsomarso",
      area: "pollino",
      durata: "1 giorno",
      difficolta: "Escursionistico",
      tappeNaturalistiche: [
        "Saracena, borgo delle cantine scavate nella pietra e del Moscato al governo",
        "Riserva naturale Valle del Fiume Argentino, boschi e gole dell'Orsomarso",
        "Orsomarso, paese di pietra all'ingresso del parco",
        "Belvedere sulla valle del Lao verso la costa tirrenica",
      ],
      consiglioPratico:
        "Primavera e inizio autunno per il foliage; sentieri ombrosi ma scivolosi dopo la pioggia. Scarpe da trekking e giacca antivento, anche d'estate in quota.",
      territoriCollegati: ["/territorio/pollino", "/territorio/saracena", "/territorio/mormanno"],
      paroleChiaveProdotti: [
        "Moscato al Governo di Saracena",
        "Pecorino del Pollino",
        "Miele di castagno",
        "Olio EVO del Pollino",
      ],
    },
    {
      id: "giganti-fallistro-camigliatello-cecita",
      titolo: "Giganti di Fallistro, Camigliatello e Lago Cecita",
      area: "sila",
      durata: "1 giorno",
      difficolta: "Facile / Famiglie",
      tappeNaturalistiche: [
        "Riserva naturale biogenetica dei Giganti di Fallistro, pini larici secolari",
        "Camigliatello Silano, passeggiata tra i negozi di artigianato e i rifugi",
        "Lago Cecita, sponde attrezzate e osservazione degli uccelli migratori",
        "Bosco della Fossiata, faggete e sentieri pianeggianti",
      ],
      consiglioPratico:
        "Tutto l'anno: d'inverno con la neve servono scarpe impermeabili, d'estate il bosco è fresco anche a mezzogiorno. Nella riserva si cammina solo sui sentieri segnati.",
      territoriCollegati: ["/territorio/sila", "/territorio/corigliano-rossano"],
      paroleChiaveProdotti: [
        "Patata della Sila",
        "Caciocavallo Silano DOP",
        "Funghi porcini",
        "Biscotti calabresi tradizionali",
      ],
    },
    {
      id: "lorica-lago-arvo-faggete",
      titolo: "Lorica, Lago Arvo e le faggete dell'altopiano silano",
      area: "sila",
      durata: "Weekend 2 giorni",
      difficolta: "Escursionistico",
      tappeNaturalistiche: [
        "Lorica e le rive del Lago Arvo, con il lungolago e i boschi di faggio",
        "Sentiero delle faggete dell'altopiano, tra tronchi coperti di muschio",
        "Monte Botte Donato, la cima più alta della Sila (1.928 m)",
        "Riserva naturale di Macchia Sacra e le sorgenti del Neto",
      ],
      consiglioPratico:
        "Da maggio a ottobre per i sentieri; in inverno la zona è innevata e adatta alle ciaspole. Nebbia frequente: mappa cartacea e strati caldi sempre nello zaino.",
      territoriCollegati: ["/territorio/sila"],
      paroleChiaveProdotti: [
        "Patata della Sila",
        "Caciocavallo Silano DOP",
        "Miele di millefiori",
        "Liquore di finocchietto selvatico",
      ],
    },
    {
      id: "serra-san-bruno-certosa-marchesale",
      titolo: "Serra San Bruno, Certosa e Riserva Marchesale",
      area: "sila",
      durata: "1 giorno",
      difficolta: "Facile / Famiglie",
      tappeNaturalistiche: [
        "Certosa di Serra San Bruno, fondata da San Bruno di Colonia",
        "Riserva naturale Marchesale, faggete e abeti tra i sentieri del monaco",
        "Centro storico di Serra San Bruno e le botteghe artigiane",
        "Fontana e sentiero delle Valli, passeggiata ombrosa per famiglie",
      ],
      consiglioPratico:
        "Primavera, estate e autunno. Percorso breve ma su terra battuta: scarpe chiuse. Visita la Certosa nelle ore di apertura e vesti in modo sobrio.",
      territoriCollegati: ["/territorio/sila"],
      paroleChiaveProdotti: [
        "Caciocavallo Silano DOP",
        "Patata della Sila",
        "Funghi porcini",
        "Miele di castagno",
      ],
    },
    {
      id: "pietra-cappa-valle-grandi-pietre-gerace",
      titolo: "Pietra Cappa, Valle delle Grandi Pietre e Gerace",
      area: "aspromonte",
      durata: "1 giorno",
      difficolta: "Escursionistico",
      tappeNaturalistiche: [
        "Pietra Cappa, il monolite più grande d'Europa tra le faggete",
        "Valle delle Grandi Pietre, sentiero tra Pietra Lunga e Pietra Cappa",
        "Gerace, borgo medievale con la cattedrale normanna",
        "Santuario di San Nicodemo, eremo tra i boschi sopra Mammola",
      ],
      consiglioPratico:
        "Da aprile a ottobre, evitando le ore centrali d'estate. Sentiero con tratti esposti e roccia scivolosa: scarponi, acqua e giacca antivento.",
      territoriCollegati: ["/territorio/aspromonte"],
      paroleChiaveProdotti: [
        "Pecorino del Monte Poro DOP",
        "Bergamotto di Reggio Calabria",
        "Miele al bergamotto",
        "Torrone mielato di Bagnara",
      ],
    },
    {
      id: "sentieri-aspromonte-cascate-grecanici-gelsomini",
      titolo: "Aspromonte: cascate, borghi grecanici e Costa dei Gelsomini",
      area: "aspromonte",
      durata: "Weekend 2 giorni",
      difficolta: "Escursionistico",
      tappeNaturalistiche: [
        "Cascate del Marmarico, tra le più alte dell'Aspromonte, nel territorio di Bivongi",
        "Bova, borgo grecanico con il castello e i vicoli a picco",
        "Gallicianò, ultimo avamposto della lingua grecanica",
        "Fiumara dell'Amendolea e la costa dei Gelsomini fino ad Amendolea",
      ],
      consiglioPratico:
        "Primavera e autunno: d'estate la fiumara è asciutta e le cascate hanno poca acqua. Scarpe da trekking, costume per il bagno alle cascate e repellente per insetti.",
      territoriCollegati: ["/territorio/aspromonte", "/territorio/costa-degli-dei"],
      paroleChiaveProdotti: [
        "Bergamotto di Reggio Calabria",
        "Pecorino del Monte Poro DOP",
        "Miele al bergamotto",
        "Liquore di finocchietto selvatico",
      ],
    },
    {
      id: "gambarie-montalto-lago-rumia",
      titolo: "Gambarie, Montalto e Lago Rumia",
      area: "aspromonte",
      durata: "1 giorno",
      difficolta: "Escursionistico",
      tappeNaturalistiche: [
        "Gambarie, porta dell'Aspromonte con i suoi viali alberati",
        "Monte Montalto (1.955 m), la cima più alta dell'Aspromonte",
        "Lago Rumia, specchio d'acqua tra i pini larici",
        "Santo Stefano in Aspromonte e i sentieri delle faggete",
      ],
      consiglioPratico:
        "Da giugno a settembre per la vetta; d'inverno Gambarie è raggiungibile ma i sentieri vanno con ciaspole e guida. Vento e nebbia improvvise: strati caldi e torcia.",
      territoriCollegati: ["/territorio/aspromonte"],
      paroleChiaveProdotti: [
        "Pecorino del Monte Poro DOP",
        "Bergamotto di Reggio Calabria",
        "Funghi porcini",
        "Miele di castagno",
      ],
    },
    {
      id: "piana-sibari-rocca-imperiale",
      titolo: "Alto Ionio Cosentino: Rocca Imperiale e le dune della Piana di Sibari",
      area: "costa-pianura",
      mare: true,
      durata: "1 giorno",
      difficolta: "Facile / Famiglie",
      tappeNaturalistiche: [
        "Parco archeologico di Sibari e la piana alluvionale tra i due fiumi",
        "Dune costiere e pinete della Piana di Sibari, tra mare e agrumeti",
        "Agrumeti e risaie della Piana di Sibari, tra clementine IGP e riso",
        "Rocca Imperiale, borgo con il castello svevo e i limoneti terrazzati sul Mar Ionio",
      ],
      consiglioPratico:
        "Da ottobre a maggio, la stagione degli agrumi e del riso. Percorso pianeggiante e adatto ai bambini; cappello d'estate, scarpe comode tutto l'anno.",
      territoriCollegati: [
        "/territorio/piana-di-sibari",
        "/territorio/rocca-imperiale",
        "/territorio/corigliano-rossano",
      ],
      paroleChiaveProdotti: [
        "Clementine di Calabria IGP",
        "Limone di Rocca Imperiale IGP",
        "Riso di Sibari",
        "Olio EVO di Calabria IGP",
      ],
    },
    {
      id: "costa-degli-dei-tropea-falesie",
      titolo:
        "Costa degli Dei: da Tropea a Capo Vaticano tra falesie granitiche e calette cristalline",
      area: "costa-pianura",
      mare: true,
      durata: "Weekend 2 giorni",
      difficolta: "Facile / Famiglie",
      tappeNaturalistiche: [
        "Tropea, il centro storico a picco sulla falesia e Santa Maria dell'Isola",
        "Spiagge e terrazzamenti di Tropea, tra cipolla rossa e ulivi",
        "Capo Vaticano, faro e belvedere sul Tirreno",
        "Grotticelle e la costa di Ricadi, calette raggiungibili a piedi",
      ],
      consiglioPratico:
        "Da maggio a settembre per il mare, con scarpe da scoglio per le calette. Fuori stagione i sentieri costieri sono liberi e freschi: ideale per camminare.",
      territoriCollegati: ["/territorio/costa-degli-dei", "/territorio/tropea"],
      paroleChiaveProdotti: [
        "Cipolla Rossa di Tropea",
        "Fileja di Tropea",
        "'Nduja di Spilinga",
        "Pecorino del Monte Poro DOP",
      ],
    },
    {
      id: "corigliano-rossano-sila-greca",
      titolo: "Corigliano-Rossano e la Sila Greca: uliveti secolari e liquirizia DOP",
      area: "costa-pianura",
      durata: "1 giorno",
      difficolta: "Facile / Famiglie",
      tappeNaturalistiche: [
        "Rossano: centro storico, Museo diocesano e Codex Purpureus",
        "Corigliano Calabro e il castello ducale con vista sulla piana",
        "Longobucco e i boschi della Sila Greca, tra castagni e faggete",
        "Uliveti secolari e laboratori della liquirizia di Rossano",
      ],
      consiglioPratico:
        "Primavera e autunno per camminare tra gli ulivi; d'estate meglio la mattina presto. Borghi in salita, scarpe comode e acqua sempre con te.",
      territoriCollegati: [
        "/territorio/corigliano-rossano",
        "/territorio/sila",
        "/territorio/piana-di-sibari",
      ],
      paroleChiaveProdotti: [
        "Liquirizia di Calabria DOP",
        "Olio EVO di Calabria IGP",
        "Caciocavallo Silano DOP",
        "Funghi porcini",
      ],
    },
    {
      id: "altopiano-crotonese-vigneti-ciro",
      titolo: "Altopiano del Crotonese e vigneti del Cirò",
      area: "costa-pianura",
      durata: "Weekend 2 giorni",
      difficolta: "Facile / Famiglie",
      tappeNaturalistiche: [
        "Cirò, borgo collinare con il castello e le cantine storiche",
        "Vigneti del Cirò DOC tra le colline che scendono allo Ionio",
        "Cirò Marina e la costa dei Saraceni, tra pinete e spiagge",
        "Santa Severina, borgo con il castello e il battistero bizantino",
      ],
      consiglioPratico:
        "Fine estate per la vendemmia e la costa ancora mite. Percorso collinare ma su strade bianche: scarpe comode, cappello e acqua; in cantina meglio prenotare.",
      territoriCollegati: ["/territorio/piana-di-crotone", "/territorio/costa-degli-dei"],
      paroleChiaveProdotti: [
        "Cirò DOC",
        "Pecorino Crotonese DOP",
        "Olio EVO dell'Alto Crotonese DOP",
        "Finocchio di Isola Capo Rizzuto IGP",
      ],
    },
    {
      id: "costa-viola-scilla-chianalea",
      titolo: "Costa Viola: Scilla, Chianalea e i terrazzamenti a picco sullo Stretto",
      area: "costa-pianura",
      mare: true,
      durata: "1 giorno",
      difficolta: "Facile / Famiglie",
      tappeNaturalistiche: [
        "Scilla, il borgo di pescatori e il castello Ruffo sul promontorio",
        "Chianalea, le case sull'acqua e i vicoli che scendono allo Stretto",
        "Marina Grande e le calette di scoglio sotto il castello",
        "Belvedere di Villa San Giovanni sui terrazzamenti di ulivi e bergamotto",
      ],
      consiglioPratico:
        "Da maggio a settembre per il bagno, ma Chianalea è bella anche d'inverno. Scarpe comode per le scale del borgo e maschera per le calette di scoglio.",
      territoriCollegati: ["/territorio/aspromonte", "/territorio/costa-degli-dei"],
      paroleChiaveProdotti: [
        "Bergamotto di Reggio Calabria DOP",
        "'Nduja di Spilinga",
        "Pesce spada dello Stretto",
        "Olio EVO di Calabria IGP",
      ],
    },
    {
      id: "capo-rizzuto-le-castella",
      titolo:
        "Area Marina Protetta di Capo Rizzuto e Le Castella tra fondali e castello aragonese",
      area: "costa-pianura",
      mare: true,
      durata: "Weekend 2 giorni",
      difficolta: "Facile / Famiglie",
      tappeNaturalistiche: [
        "Le Castella, il castello aragonese sull'isolotto e la baia turchese",
        "Area Marina Protetta di Capo Rizzuto, fondali e pinete costiere",
        "Capo Rizzuto e il faro, tra scogliere basse e cale riparate",
        "Le spiagge di Isola di Capo Rizzuto, da Praialonga a Campolongo",
      ],
      consiglioPratico:
        "Giugno e settembre per mare caldo e meno folla; maschera e pinne per i fondali protetti, cappello e crema per le spiagge senza ombra.",
      territoriCollegati: ["/territorio/piana-di-crotone"],
      paroleChiaveProdotti: [
        "Finocchio di Isola Capo Rizzuto IGP",
        "Pecorino Crotonese DOP",
        "Olio EVO dell'Alto Crotonese DOP",
        "Ricotta di pecora",
      ],
    },
    {
      id: "costa-degli-aranci-caminia-staletti",
      titolo: "Costa degli Aranci: Caminia, Pietragrande e le scogliere di Stalettì",
      area: "costa-pianura",
      mare: true,
      durata: "1 giorno",
      difficolta: "Facile / Famiglie",
      tappeNaturalistiche: [
        "Caminia, la baia tra i faraglioni e la scala che scende alla spiaggia",
        "Pietragrande, spiaggia bianca e scogliere a picco sul Golfo di Squillace",
        "Stalettì, il borgo sul promontorio e il belvedere sul mare",
        "Copanello e le calette della costa catanzarese tra macchia mediterranea",
      ],
      consiglioPratico:
        "Da giugno a settembre per il mare; la discesa a Caminia è ripida, meglio scarpe chiuse e acqua. Mattina presto per trovare posto nelle calette.",
      territoriCollegati: ["/territorio/piana-di-crotone"],
      paroleChiaveProdotti: [
        "Sardella di Catanzaro",
        "Olio EVO di Calabria IGP",
        "Bergamotto di Reggio Calabria DOP",
        "Fichi d'India",
      ],
    },
    {
      id: "riviera-dei-cedri-diamante-arcomagno",
      titolo: "Riviera dei Cedri: da Diamante all'Isola di Dino e Arcomagno",
      area: "costa-pianura",
      mare: true,
      durata: "Weekend 2 giorni",
      difficolta: "Facile / Famiglie",
      tappeNaturalistiche: [
        "Diamante, il lungomare dei murales e le spiagge di ciottoli",
        "Belvedere di Cirella e l'Isola di Dino, tra grotte marine e macchia",
        "Arcomagno a San Nicola Arcella, la baia nascosta tra le falesie",
        "Santa Maria del Cedro e i terrazzamenti di cedro sulla costa",
      ],
      consiglioPratico:
        "Da maggio a settembre per il mare; ad Arcomagno si arriva a piedi dal belvedere, con scarpe chiuse. Maschera per le grotte dell'Isola di Dino.",
      territoriCollegati: ["/territorio/pollino", "/territorio/castrovillari"],
      paroleChiaveProdotti: [
        "Cedro di Santa Maria del Cedro IGP",
        "Liquirizia di Calabria DOP",
        "Fichi di Cosenza DOP",
        "Olio EVO di Calabria IGP",
      ],
    },
  ];

const ITINERARI_PER_ID = new Map(
  ITINERARI_NATURALISTICI_CALABRESI.map((itinerario) => [itinerario.id, itinerario])
);

/** Riga di regole per il system prompt: come raccontare un itinerario reale. */
export const REGOLA_ITINERARI_PINO = [
  "GUIDA NATURALISTICA CALABRESE (Sila, Pollino, Aspromonte, coste e borghi):",
  "- Quando arriva il blocco <itinerario_naturalistico>, quello è l'itinerario ufficiale del turno: usa il suo titolo, le sue tappe reali nell'ordine dato, la durata e la difficoltà, senza inventare sentieri, dislivelli, rifugi, tempi o punti di ristoro.",
  "- Usa SEMPRE lo stesso identico formato professionale, per la Sila come per Pollino, Aspromonte e Mare: (1) **titolo dell'itinerario**; (2) **Durata e Difficoltà:** (es. 1 giorno · Facile / Famiglie); (3) **Tappe dell'itinerario:** elenco numerato di 3–4 tappe concrete con luoghi reali, tempi indicativi e cosa si vede; (4) **Sosta del gusto:** prodotti tipici con link /prodotto/[slug] e scheda territorio /territorio/[slug]; (5) **Consiglio pratico:** periodo migliore e attrezzatura. Nessuna variante, nessuna introduzione lunga.",
  "- DIVIETO ASSOLUTO di ripetere o parafrasare le schede descrittive dei territori del sito: niente brani, sommari o racconti copiati da /territorio/[slug]. Il territorio si cita solo come link e, al massimo, con un aggettivo geografico (es. «il massiccio del Pollino», «la costa tirrenica»).",
  "- Linka sempre i territori con gli slug reali indicati nel blocco (es. /territorio/pollino, /territorio/sila, /territorio/aspromonte, /territorio/tropea) e i prodotti tipici delle tappe con /prodotto/[slug] quando compaiono in <suggerimenti_catalogo>. Mai slug o URL inventati.",
  "- Se l'utente chiede il mare («itinerario al mare», «spiaggia», «coste», «calette», «Tirreno», «Ionio») usa l'itinerario costiero del blocco: mai Sila, Pollino o Aspromonte come alternativa di montagna.",
  "- Se la richiesta è un itinerario naturalistico puro non aggiungere ricette né abbinamenti vino: il vino entra solo quando l'utente parla esplicitamente di cibo, degustazioni o prodotti da comprare.",
  "- Rispetta la geografia reale: non unire Sila, Pollino e Aspromonte nella stessa giornata. Se l'utente chiede più aree, distribuisci una tappa per area su un weekend e dillo chiaramente.",
].join("\n");

function normalizza(testo: string): string {
  return String(testo ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’']/g, "'");
}

const RE_ALTRO_ITINERARIO =
  /\b(?:un\s*)?altr[oa]\s+(?:itinerari\w*|escursion\w*|percors\w*|giro|trekk\w*|passeggiat\w*|propost\w*|weekend)\b/;

const RE_ITINERARIO_ESPLICITO =
  /\b(?:itinerari\w*|escursion\w*|trekk\w*|sentier\w*|passeggiat\w*|camminat\w*|weekend|percors\w*|hiking|trails?|itinerar(?:y|ies))\b/;

/**
 * Visita generica: da sola non basta, perché «cosa vedere a Castrovillari» è la
 * scheda del borgo. Diventa itinerario solo se riguarda la Calabria intera o un
 * contesto naturale già riconosciuto da `RE_NATURA`.
 */
const RE_VISITA_GENERICA =
  /\b(?:luoghi da (?:visitare|vedere)|cosa (?:visitare|vedere)|giro|tour)\b/;

const RE_NATURA =
  /\b(?:natura|naturalistic\w*|parco nazionale|parchi nazionali|sila|silan\w*|pollino|aspromonte|bosch\w*|fagget\w*|cascat\w*|montagn\w*|rifug\w*|riserva natural\w*|gole|sentiero|lag[oi]|lagh\w*|fiume|fiumi|fiumar\w*|nature|waterfalls?|woods?|mountains?|lakes?|trails?)\b/;

/** Luoghi di mare riconoscibili anche da soli, senza «itinerario» accanto. */
const RE_MARE_LUOGO =
  /\b(?:capo vaticano|tropea|scilla|chianalea|caminia|pietragrande|staletti|le castella|capo rizzuto|riviera dei cedri|diamante|arcomagno|isola di dino|costa degli dei|costa viola|costa degli aranci|alto ionio)\b/;

/** Parole marine generiche: valgono come itinerario solo con un intento di viaggio. */
const RE_MARE =
  /\b(?:mare|spiagg\w*|coste?|costier\w*|calett\w*|scoglier\w*|ionio|tirreno|bai[ae]|litoral\w*|promontori\w*|falesi\w*|dune|snorkeling)\b/;

const RE_CONTESTO_CALABRIA =
  /\b(?:calabri\w*|calabria|cosenza|crotone|catanzaro|reggio calabria|vibo|tropea|castrovillari|sibari|corigliano|rossano|sila|pollino|aspromonte)\b/;

/** Domande che restano sui loro percorsi: meteo, farmacie, parcheggi, orari. */
const RE_NON_ITINERARIO =
  /\b(?:meteo|previsioni|che tempo|piove|piover\w*|nevica|temperatur\w*|farmaci[ae]|farmacie|parcheggi\w*|orari[oi]?|apertura|aperto|chiuso|chiusi|bigliett\w*|prenotazion\w*|bus|tren[oi]|benzina|distributore)\b/;

/** Un itinerario parla anche di cibo: lì il vino e i prodotti tornano utili. */
const RE_CIBO_ITINERARIO =
  /\b(?:cibo|cucin\w*|mangi\w*|pranz\w*|cena|cene|degustazion\w*|prodott[oi] tipic\w*|ricett\w*|vin[oi]|abbinament\w*|ristorant\w*|sagre?|formagg\w*|salum\w*|dolc\w*|street food)\b/;

/**
 * Vero quando la richiesta vuole un itinerario al mare o sulla costa. Meteo,
 * farmacie, parcheggi e orari restano esclusi come per gli altri itinerari.
 */
export function richiedeItinerarioMarinoPino(testo: string): boolean {
  const q = normalizza(testo);
  if (!q) return false;
  if (isWeatherQuery(q) || isPharmacyQuery(q)) return false;
  if (RE_NON_ITINERARIO.test(q)) return false;
  if (RE_MARE_LUOGO.test(q)) return true;
  return (
    RE_MARE.test(q) &&
    (RE_ITINERARIO_ESPLICITO.test(q) ||
      RE_VISITA_GENERICA.test(q) ||
      RE_CONTESTO_CALABRIA.test(q))
  );
}

/**
 * Vero quando la richiesta vuole un itinerario tra natura, parchi, sentieri o
 * luoghi calabresi da visitare. Meteo, farmacie, parcheggi e orari restano
 * esclusi: quelli hanno i loro canali deterministici.
 */
export function richiedeItinerarioNaturalisticoPino(testo: string): boolean {
  const q = normalizza(testo);
  if (!q) return false;
  if (isWeatherQuery(q) || isPharmacyQuery(q)) return false;
  if (RE_NON_ITINERARIO.test(q)) return false;
  if (RE_ALTRO_ITINERARIO.test(q)) return true;
  if (RE_NATURA.test(q)) return true;
  if (richiedeItinerarioMarinoPino(q)) return true;
  if (RE_VISITA_GENERICA.test(q) && /\bcalabria\b/.test(q)) return true;
  return RE_ITINERARIO_ESPLICITO.test(q) && RE_CONTESTO_CALABRIA.test(q);
}

/** «Un altro itinerario», «un'altra escursione»: rotazione sullo stesso tema. */
export function richiedeAltroItinerarioPino(testo: string): boolean {
  return RE_ALTRO_ITINERARIO.test(normalizza(testo));
}

/** L'itinerario prevede anche tappe del gusto? */
export function itinerarioVuoleCibo(query: string): boolean {
  return RE_CIBO_ITINERARIO.test(normalizza(query));
}

export function itinerarioNaturalisticoPerId(
  id: string
): ItinerarioNaturalisticoCalabrese | undefined {
  return ITINERARI_PER_ID.get(id);
}

export function itinerariPerArea(
  area: AreaItinerarioCalabrese
): ItinerarioNaturalisticoCalabrese[] {
  return ITINERARI_NATURALISTICI_CALABRESI.filter((itinerario) => itinerario.area === area);
}

const PAROLE_AREA: { area: AreaItinerarioCalabrese; forma: RegExp }[] = [
  {
    area: "pollino",
    forma:
      /\b(?:pollino|raganello|civita|castrovillari|morano|mormanno|rotonda|saracena|orsomarso|dolcedorme|ruggio|loricat\w*)\b/,
  },
  {
    area: "sila",
    forma:
      /\b(?:sila|silan\w*|camigliatello|lorica|arvo|cecita|fallistro|botte donato|serra san bruno|silano)\b/,
  },
  {
    area: "aspromonte",
    forma:
      /\b(?:aspromonte|aspromont\w*|gambarie|montalto|bova|gerace|pietra cappa|gelsomini|grecanic\w*|marmarico)\b/,
  },
  {
    area: "costa-pianura",
    forma:
      /\b(?:tropea|costa degli dei|capo vaticano|sibari|rocca imperiale|corigliano|rossano|liquirizia|cir[oò]|crotonese|clementin\w*|bergamotto|piana|spilinga|monte poro|mare|costa|coste|costier\w*|spiagg\w*|calett\w*|scoglier\w*|falesi\w*|bai[ae]|ionio|tirreno|litoral\w*|scilla|chianalea|caminia|pietragrande|staletti|le castella|capo rizzuto|riviera dei cedri|diamante|arcomagno|isola di dino|dune)\b/,
  },
];

function areaDellaQuery(query: string): AreaItinerarioCalabrese | null {
  for (const { area, forma } of PAROLE_AREA) {
    if (forma.test(query)) return area;
  }
  return null;
}

const PAROLE_NON_DISTINTIVE = new Set([
  "del",
  "della",
  "dei",
  "degli",
  "delle",
  "di",
  "e",
  "ed",
  "il",
  "lo",
  "la",
  "i",
  "gli",
  "le",
  "un",
  "una",
  "tra",
  "fra",
  "con",
  "per",
  "su",
  "al",
  "alla",
  "ai",
  "alle",
  "dal",
  "dalla",
  "nel",
  "nella",
  "sul",
  "sulla",
  "in",
  "a",
  "da",
  "o",
]);

function tokensDistintivi(testo: string): string[] {
  return normalizza(testo)
    .split(/[^a-z0-9àèéìòù']+/)
    .map((token) => token.replace(/^'+|'+$/g, ""))
    .filter((token) => token.length >= 3 && !PAROLE_NON_DISTINTIVE.has(token));
}

function punteggioItinerario(
  itinerario: ItinerarioNaturalisticoCalabrese,
  query: string,
  areaRichiesta: AreaItinerarioCalabrese | null
): number {
  let punteggio = 0;
  if (areaRichiesta && itinerario.area === areaRichiesta) punteggio += 40;
  const testo = normalizza(
    [
      itinerario.titolo,
      itinerario.area,
      itinerario.tappeNaturalistiche.join(" "),
      itinerario.paroleChiaveProdotti.join(" "),
      itinerario.consiglioPratico,
      itinerario.durata,
      itinerario.difficolta,
    ].join(" ")
  );
  for (const token of new Set(tokensDistintivi(query))) {
    if (token.length >= 4 && testo.includes(token)) punteggio += 6;
  }
  if (/\b(?:weekend|due giorni|2 giorni|sabato e domenica)\b/.test(query) && /weekend/i.test(itinerario.durata)) {
    punteggio += 8;
  }
  if (
    /\b(?:famigli[ae]|bambin\w*|facile|comodo|senza fatica|passeggiata)\b/.test(query) &&
    itinerario.difficolta === "Facile / Famiglie"
  ) {
    punteggio += 10;
  }
  if (
    /\b(?:trekk\w*|escursion\w*|sentier\w*|difficile|dislivello|hiking|vetta|cima)\b/.test(query) &&
    itinerario.difficolta === "Escursionistico"
  ) {
    punteggio += 10;
  }
  return punteggio;
}

/**
 * Sceglie l'itinerario più adatto alla richiesta.
 *
 * Gli `esclusiIds` (itinerari già raccontati in chat) vengono filtrati PRIMA
 * dello scoring, così «un altro itinerario» non ripropone la stessa proposta;
 * si torna a pescare tra quelli già usati solo quando non ne resta nessuno
 * disponibile per l'area richiesta.
 */
export function cercaItinerarioNaturalisticoCalabrese(
  query: string,
  esclusiIds: readonly string[] = []
): ItinerarioNaturalisticoCalabrese | null {
  const q = normalizza(query);
  const esclusi = new Set(esclusiIds ?? []);
  // Richiesta di mare: i candidati sono SOLO i percorsi costieri. Senza questo
  // filtro la ricerca cadeva sui montani (la Sila è il primo itinerario) e
  // «un itinerario al mare» riceveva un trekking sull'altopiano.
  const vuoleMare = richiedeItinerarioMarinoPino(query);
  const marini = ITINERARI_NATURALISTICI_CALABRESI.filter((itinerario) => itinerario.mare);
  const pool = vuoleMare ? marini : ITINERARI_NATURALISTICI_CALABRESI;
  const disponibili = pool.filter((itinerario) => !esclusi.has(itinerario.id));
  if (disponibili.length === 0) {
    // Tutti già raccontati: si riparte dallo stesso pool, mai dalla montagna
    // quando l'utente ha chiesto il mare.
    return pool[0] ?? null;
  }
  const areaRichiesta = areaDellaQuery(q);
  const perArea = areaRichiesta
    ? disponibili.filter((itinerario) => itinerario.area === areaRichiesta)
    : [];
  const candidati = perArea.length > 0 ? perArea : disponibili;
  const ordine = new Map(
    ITINERARI_NATURALISTICI_CALABRESI.map((itinerario, indice) => [itinerario.id, indice])
  );
  const ordinati = [...candidati].sort((a, b) => {
    const differenza =
      punteggioItinerario(b, q, areaRichiesta) - punteggioItinerario(a, q, areaRichiesta);
    return differenza !== 0 ? differenza : (ordine.get(a.id) ?? 0) - (ordine.get(b.id) ?? 0);
  });
  return ordinati[0] ?? null;
}

function normalizzaTitoloItinerario(testo: string): string {
  return normalizza(testo)
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/\/prodotto\/[a-z0-9-]+|\/territorio\/[a-z0-9-]+/g, " ")
    .replace(/[*_#>`]/g, " ")
    .replace(/[^\p{L}\p{N}\s']/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Id degli itinerari già comparsi in chat. L'auto-linker può infilare link
 * markdown dentro il testo e il modello può parafrasare il titolo: si accetta
 * il titolo normalizzato oppure una quota dei suoi token distintivi.
 */
export function idsItinerariGiaPropostiPino(testo: string): string[] {
  const testoNormalizzato = normalizzaTitoloItinerario(testo);
  if (!testoNormalizzato) return [];
  const ids: string[] = [];
  for (const itinerario of ITINERARI_NATURALISTICI_CALABRESI) {
    const titolo = normalizzaTitoloItinerario(itinerario.titolo);
    if (titolo && testoNormalizzato.includes(titolo)) {
      ids.push(itinerario.id);
      continue;
    }
    const token = tokensDistintivi(itinerario.titolo);
    if (token.length === 0) continue;
    const trovati = token.filter((t) => testoNormalizzato.includes(t)).length;
    if (trovati >= Math.max(2, Math.ceil(token.length * 0.6))) ids.push(itinerario.id);
  }
  return ids;
}

function elencoTappe(itinerario: ItinerarioNaturalisticoCalabrese): string {
  return itinerario.tappeNaturalistiche
    .map((tappa, indice) => `${indice + 1}. ${tappa}`)
    .join("\n");
}

function nomeTerritorio(percorso: string): string {
  return percorso
    .replace(/^\/territorio\//, "")
    .split("-")
    .map((parte) => parte.charAt(0).toUpperCase() + parte.slice(1))
    .join(" ");
}

function elencoTerritori(itinerario: ItinerarioNaturalisticoCalabrese): string {
  return itinerario.territoriCollegati
    .map((percorso) => `[${nomeTerritorio(percorso)}](${percorso})`)
    .join(" · ");
}

/**
 * Toglie le schede descrittive dei territori dal contesto del turno.
 *
 * `<conoscenza_territorio>` contiene i paragrafi di `lib/territori.ts`: se
 * finiscono nel prompt, il modello li ricopia parola per parola invece di
 * comporre l'itinerario. Su un turno di itinerario restano solo gli slug/link.
 */
export function contestoSenzaSchedeTerritorio(contesto: string): string {
  return String(contesto ?? "")
    .replace(/<conoscenza_territorio>[\s\S]*?<\/conoscenza_territorio>/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** Testo deterministico (e fonte nel prompt) di un itinerario reale. */
export function formattaItinerarioNaturalisticoRisposta(
  itinerario: ItinerarioNaturalisticoCalabrese
): string {
  const sapori = itinerario.paroleChiaveProdotti.join(", ");
  return [
    `## ${itinerario.titolo}`,
    `**Durata e Difficoltà:** ${itinerario.durata} · ${itinerario.difficolta}`,
    "",
    `**Tappe dell'itinerario**`,
    elencoTappe(itinerario),
    "",
    `**Sosta del gusto:** ${sapori} · ${elencoTerritori(itinerario)}`,
    "",
    `**Consiglio pratico:** ${itinerario.consiglioPratico}`,
  ].join("\n");
}

/** Blocco strutturato passato a Pino come fonte primaria obbligatoria. */
export function formattaItinerarioNaturalisticoPerPrompt(
  itinerario: ItinerarioNaturalisticoCalabrese
): string {
  return [
    "<itinerario_naturalistico>",
    `Titolo: ${itinerario.titolo}`,
    `Area: ${itinerario.area}${itinerario.mare ? " (mare/costa)" : ""}`,
    `Durata: ${itinerario.durata}`,
    `Difficoltà: ${itinerario.difficolta}`,
    "Tappe reali:",
    ...itinerario.tappeNaturalistiche.map((tappa) => `- ${tappa}`),
    `Consiglio pratico: ${itinerario.consiglioPratico}`,
    `Territori da linkare (solo link, senza descriverli): ${itinerario.territoriCollegati
      .map((percorso) => `[${nomeTerritorio(percorso)}](${percorso})`)
      .join(", ")}`,
    `Prodotti tipici da citare e linkare (Sosta del gusto): ${itinerario.paroleChiaveProdotti.join(", ")}`,
    "Formato obbligatorio: titolo, Durata e Difficoltà, Tappe dell'itinerario, Sosta del gusto, Consiglio pratico.",
    "</itinerario_naturalistico>",
  ].join("\n");
}
