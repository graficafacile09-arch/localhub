/**
 * Ricettario tradizionale calabrese di Pino.
 *
 * Fonte primaria, chiusa e verificata: quando l'utente apre la scheda di un
 * alimento o chiede una ricetta calabrese, Pino non improvvisa più. La ricetta
 * arriva da qui — ingredienti veri, dosi per 4 persone, tecnica di casa — e il
 * modello può solo arricchirla con i link reali del catalogo.
 *
 * Ogni ricetta è collegata ai prodotti del catalogo tramite
 * `paroleChiaveIngrediente`: è così che «Caciocavallo di Ciminà» trova il
 * caciocavallo alla piastra e non una ricetta a caso. Il modulo è puro (nessuna
 * dipendenza, nessun I/O) per poter essere usato dal prompt, dai fallback e dai
 * test senza toccare il database.
 *
 * REGOLA GASTRONOMICA: caciocavallo, pecorino, caprino, cacioricotta, butirro e
 * ricotta affumicata sono FORMAGGI. Mai carne. `REGOLA_FORMAGGI_PINO` entra nel
 * system prompt e `contieneErroreCarneDiCavalloPino` blocca l'errore opposto.
 */

export type TipologiaVinoRicettaPino =
  | "bianco"
  | "rosato"
  | "rosso"
  | "dolce-passito";

export type RicettaTradizionaleCalabrese = {
  /** Identificativo stabile: serve per la rotazione e per i test. */
  id: string;
  titolo: string;
  /** Zona di origine: Pollino, Sila, Aspromonte, Tropea, Sibari, Reggino… */
  territorio: string;
  /**
   * Parole con cui la ricetta si aggancia ai prodotti reali del catalogo
   * (caciocavallo, cipolla bianca, nduja, fileja, pecorino…).
   */
  paroleChiaveIngrediente: string[];
  /** Ingredienti completi e realistici per 4 persone. */
  ingredienti: string[];
  /** 3-4 passaggi chiari e fedeli alla tradizione. */
  preparazione: string[];
  tipologiaVinoConsigliata: TipologiaVinoRicettaPino;
  /** Perché quel vino calabrese esalta il piatto. */
  notaSommelier: string;
};

/**
 * Regola gastronomica non negoziabile, iniettata nel system prompt e usata dai
 * test: i latticini calabresi non sono carne e il caciocavallo non è un equino.
 */
export const REGOLA_FORMAGGI_PINO = [
  "REGOLE GASTRONOMICHE NON NEGOZIABILI:",
  "- Caciocavallo (Silano DOP, di Ciminà), Pecorino (del Pollino PAT, Crotonese DOP), Caprino d'Aspromonte, Cacioricotta, Butirro e Ricotta affumicata sono FORMAGGI (latticini): mai carne, mai ragù, mai spezzatino.",
  "- Il Caciocavallo non ha nulla a che vedere con il cavallo: è latte vaccino a pasta filata. Mai scrivere «carne di cavallo», «cavallo al forno» o simili.",
  "- 'Nduja, Soppressata, Capocollo e Salsiccia sono SALUMI di suino: si usano come condimento o secondo, mai come formaggio.",
  "- Quando ricevi <ricetta_tradizionale>, quella è la ricetta ufficiale: usa i suoi ingredienti, le sue dosi e la sua tecnica. Puoi solo trasformare in link i prodotti reali del catalogo.",
].join("\n");

/** Normalizza testo italiano per il confronto (minuscolo, senza accenti). */
function normalizza(testo: string): string {
  return String(testo ?? "")
    .toLowerCase()
    .replace(/[’‘`´]/g, "'")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Ricettario. Ogni voce è una ricetta di casa, con la sua zona e il suo vino.
 * L'ordine conta: a parità di pertinenza vince la ricetta più in alto, quindi i
 * piatti più iconici stanno prima.
 */
export const RICETTARIO_CALABRESE: readonly RicettaTradizionaleCalabrese[] = [
  {
    id: "fileja-nduja-tropea",
    titolo: "Fileja con 'nduja e cipolla di Tropea",
    territorio: "Tropea e Piana di Gioia Tauro",
    paroleChiaveIngrediente: [
      "fileja",
      "fileie",
      "'nduja",
      "nduja",
      "cipolla rossa",
      "cipolla di tropea",
      "pomodoro",
    ],
    ingredienti: [
      "400 g di fileja (o fileie) calabresi",
      "150 g di 'nduja di Spilinga",
      "1 cipolla rossa di Tropea",
      "400 g di passata di pomodoro",
      "4 cucchiai di olio extravergine d'oliva",
      "50 g di pecorino grattugiato",
      "sale",
    ],
    preparazione: [
      "Affetta la cipolla di Tropea sottile e falla appassire nell'olio a fuoco dolce per 10 minuti, senza farla colorire.",
      "Aggiungi la 'nduja a cucchiaiate e mescola finché si scioglie nel soffritto, poi versa la passata e cuoci 20 minuti a fuoco basso.",
      "Lessa la fileja in acqua salata, scolala al dente e saltala nel sugo con un mestolo di acqua di cottura.",
      "Spegni, manteca con il pecorino e servi subito, con un filo d'olio crudo.",
    ],
    tipologiaVinoConsigliata: "rosso",
    notaSommelier:
      "Il Cirò Rosso Classico, con il suo Gaglioppo dal tannino morbido, sostiene la grassezza della 'nduja e la dolcezza della cipolla senza amplificare il piccante: il frutto rosso maturo fa da contrappunto alla sapidità del salume.",
  },
  {
    id: "maccheroni-ferretto-ragu-suino-nero",
    titolo: "Maccheroni al ferretto con ragù di suino nero",
    territorio: "Sila e Presila cosentina",
    paroleChiaveIngrediente: [
      "maccheroni",
      "maccheroni al ferretto",
      "suino nero",
      "caciocavallo",
      "caciocavallo silano",
      "pomodoro",
    ],
    ingredienti: [
      "400 g di maccheroni al ferretto",
      "400 g di polpa di suino nero calabrese",
      "1 cipolla bianca",
      "1 carota",
      "1 costa di sedano",
      "500 g di passata di pomodoro",
      "1 bicchiere di vino rosso calabrese",
      "60 g di Caciocavallo Silano DOP grattugiato",
      "olio extravergine d'oliva, sale, pepe",
    ],
    preparazione: [
      "Prepara il battuto di cipolla, carota e sedano e fallo soffriggere nell'olio; aggiungi la carne a pezzi e rosolala bene su tutti i lati.",
      "Sfuma con il vino rosso, lascia evaporare, poi unisci la passata, sale e pepe e cuoci coperto per almeno 2 ore a fuoco bassissimo.",
      "Lessa i maccheroni al ferretto in abbondante acqua salata e scolali al dente.",
      "Condiscili con il ragù e il Caciocavallo Silano grattugiato, mantecando con un mestolo di acqua di cottura.",
    ],
    tipologiaVinoConsigliata: "rosso",
    notaSommelier:
      "Un Magliocco o un Terre di Cosenza Rosso: il ragù lungo e il formaggio grattugiato chiedono tannino e calore alcolico, che il Magliocco possiede, mentre l'acidità del Gaglioppo sgrasserebbe troppo la suino nero.",
  },
  {
    id: "pasta-mpacchiuse-caciocavallo",
    titolo: "Pasta 'mpacchiuse con caciocavallo",
    territorio: "Cosenza e Sila",
    paroleChiaveIngrediente: [
      "caciocavallo",
      "caciocavallo silano",
      "caciocavallo di cimina",
      "pasta",
      "patate",
    ],
    ingredienti: [
      "400 g di pasta corta (o patate e pasta mista)",
      "250 g di Caciocavallo Silano DOP a fette sottili",
      "2 patate medie",
      "1 cipolla bianca",
      "4 cucchiai di olio extravergine d'oliva",
      "pepe nero, sale",
    ],
    preparazione: [
      "Fai rosolare la cipolla affettata nell'olio, aggiungi le patate a tocchetti e lasciale dorare per 10 minuti.",
      "Cuoci la pasta in acqua salata e scolala molto al dente, tenendo da parte un mestolo di acqua.",
      "Versa la pasta nel tegame con le patate, aggiungi il caciocavallo a fette e un po' di acqua di cottura: mescola finché il formaggio fila e la pasta si «mpacchiuse», cioè si compatta.",
      "Macina pepe nero e servi subito, ben caldo.",
    ],
    tipologiaVinoConsigliata: "bianco",
    notaSommelier:
      "Un Greco Bianco del Pollino o un Mantonico: la pasta filata e le patate sono grasse e morbide, e un bianco di montagna con buona sapidità pulisce il palato senza sovrastare il lattico dolce del caciocavallo.",
  },
  {
    id: "lagane-e-ceci",
    titolo: "Lagane e ceci",
    territorio: "Pollino e Castrovillari",
    paroleChiaveIngrediente: [
      "lagane",
      "ceci",
      "pasta",
      "peperoncino",
      "olio extravergine",
    ],
    ingredienti: [
      "300 g di lagane (o 250 g di ceci secchi e 200 g di pasta)",
      "300 g di ceci secchi",
      "2 spicchi d'aglio",
      "1 rametto di rosmarino",
      "1 peperoncino secco di Calabria",
      "5 cucchiai di olio extravergine d'oliva",
      "sale",
    ],
    preparazione: [
      "Metti i ceci in ammollo la sera prima, poi lessali in acqua non salata con il rosmarino per circa un'ora, finché sono teneri.",
      "Frulla un mestolo di ceci con un po' di acqua di cottura per dare cremosità al piatto.",
      "Soffriggi l'aglio schiacciato e il peperoncino nell'olio, unisci i ceci con la loro acqua e porta a bollore.",
      "Cuoci le lagane direttamente nel brodo di ceci, mescolando spesso, e servi con un filo d'olio crudo e pepe.",
    ],
    tipologiaVinoConsigliata: "rosato",
    notaSommelier:
      "Un Terre di Cosenza DOC Pollino Rosato: la freschezza del rosato regge la cremosità del legume e il peperoncino, restando più leggero di un rosso strutturato che appesantirebbe la zuppa.",
  },
  {
    id: "pasta-e-patate-sila",
    titolo: "Pasta e patate della Sila",
    territorio: "Sila",
    paroleChiaveIngrediente: [
      "patate",
      "patata della sila",
      "pasta",
      "pecorino",
      "cipolla",
    ],
    ingredienti: [
      "300 g di pasta mista o tubetti",
      "600 g di Patata della Sila IGP",
      "1 cipolla bianca",
      "1 costa di sedano",
      "80 g di pecorino del Pollino grattugiato",
      "4 cucchiai di olio extravergine d'oliva",
      "sale, pepe",
    ],
    preparazione: [
      "Soffriggi cipolla e sedano tritati nell'olio, poi aggiungi le patate a cubetti e falli insaporire per qualche minuto.",
      "Copri d'acqua calda e cuoci finché le patate sono quasi tenere, schiacciandone qualcuna contro il bordo per addensare.",
      "Butta la pasta nello stesso tegame e portala a cottura nel brodo di patate, mescolando.",
      "Fuori dal fuoco manteca con il pecorino, abbondante pepe nero e un filo d'olio crudo.",
    ],
    tipologiaVinoConsigliata: "bianco",
    notaSommelier:
      "Un Mantonico o un Pecorello giovane: la pasta e patate è un piatto dolce e cremoso, e un bianco calabrese profumato e poco alcolico lo accompagna senza coprire il sapore delicato della patata della Sila.",
  },
  {
    id: "pasta-pappaluni",
    titolo: "Pasta e fagioli con i pappaluni",
    territorio: "Aspromonte tirrenico",
    paroleChiaveIngrediente: [
      "pappaluni",
      "pappaluni d'aspromonte",
      "fagioli",
      "fagiolo",
      "tagliatelle",
      "cotenna",
    ],
    ingredienti: [
      "300 g di pappaluni d'Aspromonte secchi",
      "250 g di tagliatelle corte o pasta mista",
      "1 cipolla",
      "1 carota",
      "1 costa di sedano",
      "100 g di cotenna di maiale (facoltativa)",
      "1 peperoncino",
      "olio extravergine d'oliva, sale",
    ],
    preparazione: [
      "Ammolla i pappaluni per una notte intera: sono fagioli grandi e hanno bisogno di tempo.",
      "Soffriggi il battuto di cipolla, carota e sedano nell'olio, aggiungi la cotenna a striscioline e falla rosolare.",
      "Unisci i fagioli scolati, copri d'acqua e cuoci a fuoco basso per circa un'ora e mezza, finché sono farinosi ma interi.",
      "Cuoci la pasta nel brodo di fagioli, aggiungi il peperoncino e lascia restringere: deve risultare densa, non brodosa.",
    ],
    tipologiaVinoConsigliata: "rosso",
    notaSommelier:
      "Un Savuto o un Bivongi Rosso giovane: la farinosità del pappaluno e la cotenna chiedono un rosso di medio corpo con acidità viva, che il Savuto dà con il Magliocco e il Greco nero.",
  },
  {
    id: "minestra-pappaluni-borragine",
    titolo: "Minestra di pappaluni e borragine",
    territorio: "Aspromonte",
    paroleChiaveIngrediente: [
      "pappaluni",
      "pappaluni d'aspromonte",
      "borragine",
      "fagioli",
      "pasta",
    ],
    ingredienti: [
      "250 g di pappaluni d'Aspromonte secchi",
      "300 g di borragine selvatica",
      "150 g di pasta corta",
      "2 spicchi d'aglio",
      "1 peperoncino",
      "5 cucchiai di olio extravergine d'oliva",
      "sale",
    ],
    preparazione: [
      "Ammolla i fagioli una notte, lessali in acqua abbondante finché sono teneri e conserva la loro acqua.",
      "Monda la borragine, eliminando i gambi più duri, e lavala più volte.",
      "Soffriggi aglio e peperoncino nell'olio, aggiungi la borragine e falla appassire, poi unisci i fagioli con la loro acqua.",
      "Cuoci la pasta nella minestra, aggiusta di sale e servi con olio crudo: è un piatto di recupero contadino, denso e profumato.",
    ],
    tipologiaVinoConsigliata: "rosato",
    notaSommelier:
      "Un rosato del Pollino o un Cirò Rosato: l'amaro leggero della borragine e la dolcezza del fagiolo si incontrano in un rosato fresco, più adatto di un bianco aromatico che coprirebbe le erbe.",
  },
  {
    id: "struncatura-alici",
    titolo: "Struncatura con alici, aglio e peperoncino",
    territorio: "Reggino e Piana di Gioia Tauro",
    paroleChiaveIngrediente: [
      "struncatura",
      "alici",
      "aglio",
      "peperoncino",
      "olio extravergine",
      "pane",
    ],
    ingredienti: [
      "400 g di struncatura (o spaghetti integrali ruvidi)",
      "300 g di alici fresche",
      "3 spicchi d'aglio",
      "1 peperoncino di Calabria",
      "80 g di mollica di pane raffermo",
      "6 cucchiai di olio extravergine d'oliva",
      "prezzemolo, sale",
    ],
    preparazione: [
      "Pulisci le alici, togli la lisca e tagliale a pezzetti; tieni da parte.",
      "Tosta la mollica sbriciolata in una padella con un cucchiaio d'olio finché è dorata e croccante.",
      "Soffriggi aglio a fettine e peperoncino nell'olio, aggiungi le alici e cuocile pochi minuti finché si sfaldano.",
      "Lessa la pasta, saltala nel condimento con un mestolo di acqua, poi completa con la mollica tostata e il prezzemolo.",
    ],
    tipologiaVinoConsigliata: "bianco",
    notaSommelier:
      "Un Greco Bianco o un Pecorello del Cirò: la sapidità delle alici e il piccante chiedono un bianco secco con acidità sostenuta e note agrumate, che pulisce la bocca senza aggiungere legno.",
  },
  {
    id: "pasta-mollica-peperoncino",
    titolo: "Pasta con la mollica e peperoncino",
    territorio: "Sibari e Crotonese",
    paroleChiaveIngrediente: [
      "mollica",
      "pane",
      "peperoncino",
      "pasta",
      "olio extravergine",
      "aglio",
    ],
    ingredienti: [
      "400 g di spaghetti o bucatini",
      "150 g di pane raffermo",
      "4 cucchiai di olio extravergine d'oliva",
      "2 spicchi d'aglio",
      "1 peperoncino secco",
      "1 mazzetto di prezzemolo",
      "sale",
    ],
    preparazione: [
      "Riduci il pane raffermo a mollica grossolana e tostala in forno o in padella asciutta finché è croccante.",
      "Scalda l'olio con l'aglio schiacciato e il peperoncino, facendo profumare senza bruciare.",
      "Lessa la pasta in acqua salata e scolala al dente, tenendo un mestolo di acqua.",
      "Salta la pasta nell'olio aromatico, aggiungi la mollica e il prezzemolo tritato: è il piatto dei giorni senza sugo, e deve restare asciutto e croccante.",
    ],
    tipologiaVinoConsigliata: "bianco",
    notaSommelier:
      "Un Cirò Bianco giovane: la mollica tostata dà note di pane e il peperoncino scalda, quindi serve un bianco secco e diretto, senza legno, che rinfreschi senza competere con la tostatura.",
  },
  {
    id: "pasta-broccoli-nduja",
    titolo: "Pasta con i broccoli e 'nduja",
    territorio: "Catanzarese e Presila",
    paroleChiaveIngrediente: [
      "broccoli",
      "broccolo",
      "'nduja",
      "nduja",
      "pasta",
      "peperoncino",
    ],
    ingredienti: [
      "400 g di pasta corta",
      "1 broccolo grande (circa 600 g)",
      "100 g di 'nduja di Spilinga",
      "2 spicchi d'aglio",
      "4 cucchiai di olio extravergine d'oliva",
      "pecorino grattugiato",
      "sale",
    ],
    preparazione: [
      "Monda il broccolo e lessalo in acqua salata per 8 minuti, tenendo le cimette intere; conserva l'acqua di cottura.",
      "Soffriggi l'aglio nell'olio, aggiungi la 'nduja e falla sciogliere a fuoco dolce.",
      "Unisci il broccolo e schiaccialo grossolanamente con il cucchiaio, poi aggiungi un mestolo di acqua di cottura.",
      "Lessa la pasta nella stessa acqua, saltala nel condimento e completa con pecorino e un filo d'olio.",
    ],
    tipologiaVinoConsigliata: "rosso",
    notaSommelier:
      "Un Gaglioppo giovane o un Cirò Rosso: il broccolo ha note amare e la 'nduja piccante, e il Gaglioppo con tannino leggero e frutto croccante li unisce senza diventare pesante.",
  },
  {
    id: "tagliatelle-porcini-sila",
    titolo: "Tagliatelle ai porcini della Sila",
    territorio: "Sila",
    paroleChiaveIngrediente: [
      "funghi",
      "porcini",
      "tagliatelle",
      "aglio",
      "prezzemolo",
      "pecorino",
    ],
    ingredienti: [
      "350 g di tagliatelle all'uovo",
      "400 g di porcini freschi (o 60 g secchi)",
      "2 spicchi d'aglio",
      "1 mazzetto di prezzemolo",
      "50 g di pecorino grattugiato",
      "5 cucchiai di olio extravergine d'oliva",
      "sale, pepe",
    ],
    preparazione: [
      "Pulisci i porcini con un panno umido, tagliali a fette e falli saltare in padella con olio e aglio finché perdono l'acqua.",
      "Sfuma con un goccio di vino bianco, sala, pepa e cuoci altri 5 minuti: i funghi devono restare sodi.",
      "Lessa le tagliatelle in acqua salata, scolale al dente e versale nel tegame dei funghi.",
      "Manteca con il pecorino e il prezzemolo tritato, aggiungendo poca acqua di cottura se serve.",
    ],
    tipologiaVinoConsigliata: "rosso",
    notaSommelier:
      "Un Terre di Cosenza Rosso o un Magliocco: il porcino ha una texture carnosa che chiede un rosso di media struttura, e il Magliocco con le sue note di sottobosco prolunga il profumo del fungo.",
  },
  {
    id: "pasta-pomodorino-siccagno-ricotta-affumicata",
    titolo: "Pasta con pomodorino siccagno e ricotta affumicata",
    territorio: "Zagarise e Sila catanzarese",
    paroleChiaveIngrediente: [
      "pomodorino siccagno",
      "pomodorini",
      "pomodorino",
      "ricotta affumicata",
      "pasta",
      "aglio",
    ],
    ingredienti: [
      "400 g di pasta corta o fileja",
      "500 g di pomodorino siccagno di Zagarise",
      "100 g di ricotta affumicata grattugiata",
      "2 spicchi d'aglio",
      "4 cucchiai di olio extravergine d'oliva",
      "basilico, sale",
    ],
    preparazione: [
      "Lava i pomodorini e tagliali a metà; falli cuocere in padella con olio e aglio per 15 minuti, finché si sfaldano e il sugo si restringe.",
      "Togli l'aglio, sala e aggiungi qualche foglia di basilico.",
      "Lessa la pasta in acqua salata e scolala al dente.",
      "Saltala nel sugo di pomodorino e completa fuori dal fuoco con la ricotta affumicata grattugiata: il fumo del latticino è il segno del piatto.",
    ],
    tipologiaVinoConsigliata: "rosso",
    notaSommelier:
      "Un Cirò Rosso o un Bivongi: l'affumicato della ricotta e la concentrazione dolce-amara del siccagno reggono un rosso di medio corpo, meglio di un bianco che il fumo coprirebbe.",
  },
  {
    id: "caciocavallo-piastra-miele",
    titolo: "Caciocavallo alla piastra con miele di castagno e noci",
    territorio: "Sila e Pollino",
    paroleChiaveIngrediente: [
      "caciocavallo",
      "caciocavallo silano",
      "caciocavallo di cimina",
      "miele",
      "noci",
      "formaggio",
    ],
    ingredienti: [
      "500 g di Caciocavallo Silano DOP (o di Ciminà) stagionato",
      "3 cucchiai di miele di castagno del Pollino",
      "80 g di noci sgusciate",
      "1 rametto di rosmarino",
      "pane casereccio abbrustolito",
      "pepe nero",
    ],
    preparazione: [
      "Taglia il caciocavallo a fette spesse un dito e lascialo a temperatura ambiente per 15 minuti.",
      "Scalda bene una piastra di ghisa e cuoci le fette 2 minuti per lato: devono fare le righe e iniziare a filare, non sciogliersi del tutto.",
      "Disponi le fette sul pane abbrustolito, cospargi con noci spezzate e rosmarino tritato.",
      "Finisci con il miele di castagno a filo e una macinata di pepe nero.",
    ],
    tipologiaVinoConsigliata: "bianco",
    notaSommelier:
      "Un Moscato al governo di Saracena, servito fresco ma non freddo: la sua dolcezza ossidativa e le note di fico secco sposano il miele amaro di castagno e la sapidità del formaggio, in concordanza più che in contrasto.",
  },
  {
    id: "caciocavallo-impiccato",
    titolo: "Caciocavallo impiccato",
    territorio: "Sila e Aspromonte",
    paroleChiaveIngrediente: [
      "caciocavallo",
      "caciocavallo silano",
      "caciocavallo di cimina",
      "formaggio",
      "pane",
    ],
    ingredienti: [
      "1 caciocavallo intero stagionato da circa 700 g",
      "pane casereccio calabrese",
      "1 peperoncino secco",
      "olio extravergine d'oliva",
      "sale",
    ],
    preparazione: [
      "Lega il caciocavallo con uno spago alimentare e appendilo a circa 20 cm dalla brace, non dalla fiamma viva.",
      "Fallo ruotare lentamente per 15-20 minuti: la superficie deve dorarsi e ammorbidirsi, senza colare.",
      "Con un coltello taglia le fette esterne man mano che sono pronte, lasciando il cuore sul fuoco.",
      "Servi le fette calde sul pane, con un filo d'olio e una spolverata di peperoncino.",
    ],
    tipologiaVinoConsigliata: "rosso",
    notaSommelier:
      "Un Savuto Rosso: la crosta tostata e il cuore filante sono grassezza e sapidità, e il Savuto con il suo tannino fine e la nota speziata tiene testa al formaggio senza coprirlo.",
  },
  {
    id: "caprini-aspromonte-piastra",
    titolo: "Caprini d'Aspromonte alla piastra con origano",
    territorio: "Aspromonte",
    paroleChiaveIngrediente: [
      "caprini",
      "caprino",
      "caprini d'aspromonte",
      "formaggio",
      "origano",
      "miele",
    ],
    ingredienti: [
      "400 g di Caprini d'Aspromonte stagionati",
      "1 cucchiaino di origano selvatico",
      "2 cucchiai di miele millefiori",
      "4 cucchiai di olio extravergine d'oliva",
      "pane casereccio",
      "pepe nero",
    ],
    preparazione: [
      "Taglia i caprini a fette di mezzo dito e ungili appena con l'olio.",
      "Cuocili su piastra rovente un minuto per lato: devono appena ammorbidirsi e fare le righe.",
      "Disponili sul pane abbrustolito e cospargi con origano sbriciolato e pepe.",
      "Finisci con il miele a filo e un ultimo giro d'olio crudo.",
    ],
    tipologiaVinoConsigliata: "bianco",
    notaSommelier:
      "Un Greco di Bianco secco o un Pecorello: la capra stagionata è sapida e piccante, e un bianco calabrese con acidità viva e note di erbe di montagna la equilibra, mentre il miele addolcisce il finale.",
  },
  {
    id: "pecorino-pollino-forno-miele",
    titolo: "Pecorino del Pollino al forno con miele e noci",
    territorio: "Pollino",
    paroleChiaveIngrediente: [
      "pecorino",
      "pecorino del pollino",
      "pecorino crotonese",
      "formaggio",
      "miele",
      "noci",
    ],
    ingredienti: [
      "400 g di Pecorino del Pollino stagionato",
      "3 cucchiai di miele di castagno",
      "60 g di noci",
      "1 rametto di timo",
      "pane casereccio",
      "pepe nero",
    ],
    preparazione: [
      "Taglia il pecorino a fette spesse e disponile in una teglia foderata, senza sovrapporle.",
      "Passa in forno già caldo a 200 °C per 5-6 minuti, finché il formaggio si ammorbidisce e i bordi dorano.",
      "Sforna, cospargi con noci spezzate e timo, poi lascia cadere il miele a filo.",
      "Servi con pane abbrustolito e pepe nero macinato al momento.",
    ],
    tipologiaVinoConsigliata: "dolce-passito",
    notaSommelier:
      "Un Greco di Bianco DOC passito: la dolcezza e l'acidità del passito fanno contrappunto alla sapidità intensa del pecorino stagionato, e le note di agrumi canditi puliscono il palato dalla grassezza.",
  },
  {
    id: "cacioricotta-piastra-pomodorini",
    titolo: "Cacioricotta alla piastra con pomodorini",
    territorio: "Pollino",
    paroleChiaveIngrediente: [
      "cacioricotta",
      "formaggio",
      "pomodorini",
      "pomodoro",
      "origano",
      "olio extravergine",
    ],
    ingredienti: [
      "400 g di cacioricotta del Pollino",
      "300 g di pomodorini",
      "1 cucchiaino di origano",
      "4 cucchiai di olio extravergine d'oliva",
      "basilico",
      "sale, pepe",
    ],
    preparazione: [
      "Taglia i pomodorini a metà e condiscili con olio, origano, sale e basilico: lasciali marinare 10 minuti.",
      "Taglia il cacioricotta a fette e passalo sulla piastra rovente un minuto per lato.",
      "Disponi le fette nei piatti e copri con i pomodorini marinati e il loro succo.",
      "Completa con un filo d'olio crudo e pepe nero; si serve tiepido, come antipasto o secondo rustico.",
    ],
    tipologiaVinoConsigliata: "rosato",
    notaSommelier:
      "Un Cirò Rosato: il cacioricotta è sapido e leggermente acido, i pomodorini aggiungono freschezza, e un rosato giovane con frutto rosso leggero unisce i due senza peso.",
  },
  {
    id: "butirro-pane-miele",
    titolo: "Butirro sciolto con pane abbrustolito e miele",
    territorio: "Sila e Presila",
    paroleChiaveIngrediente: [
      "butirro",
      "butirro calabrese",
      "formaggio",
      "miele",
      "pane",
    ],
    ingredienti: [
      "300 g di butirro calabrese (caciocavallo con burro)",
      "4 fette di pane casereccio",
      "2 cucchiai di miele millefiori",
      "1 rametto di rosmarino",
      "pepe nero",
    ],
    preparazione: [
      "Taglia il butirro a fette spesse e mettilo in un tegamino a fuoco bassissimo, finché il cuore diventa cremoso.",
      "Abbrustolisci il pane sulla piastra o nel forno, finché la crosta è croccante.",
      "Versa il butirro sciolto sul pane caldo, cospargi di rosmarino tritato e pepe.",
      "Finisci con il miele a filo e servi subito: il contrasto caldo-freddo è parte del piatto.",
    ],
    tipologiaVinoConsigliata: "bianco",
    notaSommelier:
      "Un Mantonico fermo: la grassezza del butirro chiede un bianco con corpo e morbidezza, e il Mantonico calabrese ha la struttura giusta per sostenere il lattico senza aggredirlo.",
  },
  {
    id: "patate-soppressata",
    titolo: "Patate e soppressata in tegame",
    territorio: "Pollino e Presila",
    paroleChiaveIngrediente: [
      "soppressata",
      "soppressata di calabria",
      "patate",
      "cipolla",
      "peperoncino",
    ],
    ingredienti: [
      "600 g di patate",
      "150 g di Soppressata di Calabria DOP",
      "1 cipolla rossa",
      "3 cucchiai di olio extravergine d'oliva",
      "1 peperoncino",
      "sale, pepe",
    ],
    preparazione: [
      "Taglia le patate a tocchetti e la soppressata a striscioline spesse.",
      "Soffriggi la cipolla affettata nell'olio, aggiungi le patate e lasciale rosolare 10 minuti a fuoco medio.",
      "Unisci la soppressata e il peperoncino, bagna con poca acqua calda, copri e cuoci 15 minuti finché le patate sono tenere.",
      "Scopri e lascia restringere il fondo: si serve caldo, con pane per la scarpetta.",
    ],
    tipologiaVinoConsigliata: "rosso",
    notaSommelier:
      "Un Magliocco o un Cirò Rosso: la soppressata è grassa e speziata, le patate assorbono, e un rosso caldo con tannino morbido fa da ponte tra il pepe del salume e la dolcezza del tubero.",
  },
  {
    id: "fagioli-capocollo",
    titolo: "Fagioli e capocollo in umido",
    territorio: "Pollino e Crotonese",
    paroleChiaveIngrediente: [
      "capocollo",
      "fagioli",
      "fagiolo",
      "cipolla",
      "pomodoro",
    ],
    ingredienti: [
      "400 g di fagioli secchi (meglio poverello bianco)",
      "150 g di capocollo di Calabria",
      "1 cipolla",
      "1 carota",
      "1 costa di sedano",
      "300 g di passata di pomodoro",
      "olio extravergine d'oliva, sale, pepe",
    ],
    preparazione: [
      "Ammolla i fagioli una notte, poi lessali in acqua non salata finché sono teneri.",
      "Soffriggi il battuto di cipolla, carota e sedano con il capocollo a cubetti, finché il salume rilascia il suo grasso.",
      "Aggiungi la passata e cuoci 15 minuti, poi unisci i fagioli con poca acqua di cottura.",
      "Lascia sobbollire altri 10 minuti, aggiusta di sale e pepe e servi con un filo d'olio crudo.",
    ],
    tipologiaVinoConsigliata: "rosso",
    notaSommelier:
      "Un Bivongi Rosso o un Savuto: il capocollo stagionato dà sapidità e grassezza, i fagioli cremosità, e serve un rosso di medio corpo con acidità viva per non appesantire il piatto.",
  },
  {
    id: "salsiccia-peperoni",
    titolo: "Salsiccia e peperoni in padella",
    territorio: "Catanzarese e Vibonese",
    paroleChiaveIngrediente: [
      "salsiccia",
      "peperoni",
      "peperone",
      "cipolla",
      "peperoncino",
    ],
    ingredienti: [
      "600 g di salsiccia calabrese",
      "2 peperoni (meglio se di Rocca Imperiale)",
      "1 cipolla bianca",
      "3 cucchiai di olio extravergine d'oliva",
      "1 peperoncino",
      "sale",
    ],
    preparazione: [
      "Bucherella la salsiccia con una forchetta e falla rosolare intera in padella con l'olio, finché è dorata.",
      "Togli la salsiccia, aggiungi la cipolla affettata e i peperoni a striscioline, e falli cuocere 10 minuti.",
      "Rimetti la salsiccia, aggiungi il peperoncino e un mestolo d'acqua, copri e cuoci 15 minuti a fuoco basso.",
      "Scopri, alza la fiamma per restringere il sugo e servi con pane casereccio.",
    ],
    tipologiaVinoConsigliata: "rosso",
    notaSommelier:
      "Un Cirò Rosso o un Gaglioppo giovane: la salsiccia è grassa e il peperone dolce, e un rosso con tannino leggero e frutto maturo pulisce il palato senza accendere troppo il piccante.",
  },
  {
    id: "capretto-forno-patate",
    titolo: "Capretto al forno con patate",
    territorio: "Pollino e Aspromonte",
    paroleChiaveIngrediente: [
      "capretto",
      "agnello",
      "patate",
      "rosmarino",
      "aglio",
    ],
    ingredienti: [
      "1,2 kg di capretto a pezzi",
      "800 g di patate",
      "4 spicchi d'aglio",
      "2 rametti di rosmarino",
      "1 bicchiere di vino bianco",
      "5 cucchiai di olio extravergine d'oliva",
      "sale, pepe",
    ],
    preparazione: [
      "Massaggia il capretto con aglio, rosmarino, sale e pepe e lascialo insaporire mezz'ora.",
      "Disponilo in teglia con l'olio e le patate a pezzi, bagna con il vino bianco.",
      "Cuoci in forno a 180 °C per circa un'ora e mezza, girando la carne e le patate a metà cottura.",
      "Se il fondo si asciuga, aggiungi poca acqua calda: il capretto deve risultare morbido e le patate dorate.",
    ],
    tipologiaVinoConsigliata: "rosso",
    notaSommelier:
      "Un Magliocco o un Terre di Cosenza Rosso riserva: la carne di capretto è intensa e leggermente selvatica, e un rosso caldo con tannino pieno e note speziate la accompagna senza coprirla.",
  },
  {
    id: "stocco-mammolese",
    titolo: "Stocco alla mammolese",
    territorio: "Mammola e Reggino",
    paroleChiaveIngrediente: [
      "stocco",
      "baccala",
      "patate",
      "pomodoro",
      "cipolla",
      "olive",
    ],
    ingredienti: [
      "800 g di stocco ammollato",
      "500 g di patate",
      "300 g di pomodori maturi",
      "1 cipolla rossa",
      "50 g di olive nere",
      "4 cucchiai di olio extravergine d'oliva",
      "peperoncino, sale",
    ],
    preparazione: [
      "Dissala lo stocco cambiando l'acqua per almeno due giorni, poi lessalo brevemente e sfaldalo a pezzi grossi.",
      "Soffriggi la cipolla nell'olio, aggiungi i pomodori a pezzi e il peperoncino e cuoci 15 minuti.",
      "Unisci le patate a fette e lo stocco, copri d'acqua e cuoci 20 minuti a fuoco basso.",
      "Aggiungi le olive negli ultimi 5 minuti e servi quando le patate sono tenere e il brodo ristretto.",
    ],
    tipologiaVinoConsigliata: "bianco",
    notaSommelier:
      "Un Greco Bianco o un Mantonico: lo stocco è sapido e strutturato, il pomodoro dà acidità, e un bianco calabrese con corpo e note di agrumi sostiene il piatto meglio di un rosso tannico.",
  },
  {
    id: "baccala-patate",
    titolo: "Baccalà in umido con patate",
    territorio: "Crotonese",
    paroleChiaveIngrediente: [
      "baccala",
      "stocco",
      "patate",
      "pomodoro",
      "cipolla",
    ],
    ingredienti: [
      "800 g di baccalà ammollato",
      "600 g di patate",
      "400 g di pomodori pelati",
      "1 cipolla",
      "1 spicchio d'aglio",
      "4 cucchiai di olio extravergine d'oliva",
      "prezzemolo, sale, pepe",
    ],
    preparazione: [
      "Dissala il baccalà per 24-48 ore, cambiando l'acqua spesso, poi asciugalo e taglialo a pezzi.",
      "Soffriggi cipolla e aglio nell'olio, aggiungi i pelati e cuoci 10 minuti.",
      "Unisci le patate a tocchetti e un bicchiere d'acqua, copri e cuoci 15 minuti.",
      "Adagia il baccalà nel sugo e cuoci altri 10 minuti senza mescolare troppo, per non romperlo; completa con prezzemolo.",
    ],
    tipologiaVinoConsigliata: "bianco",
    notaSommelier:
      "Un Pecorello o un Cirò Bianco: la sapidità del baccalà e il pomodoro chiedono un bianco secco con buona acidità, che rinfreschi senza aggiungere aromi invadenti.",
  },
  {
    id: "alici-arraganate",
    titolo: "Alici arraganate",
    territorio: "Reggino e Costa Viola",
    paroleChiaveIngrediente: [
      "alici",
      "pane",
      "mollica",
      "origano",
      "limone",
      "olio extravergine",
    ],
    ingredienti: [
      "800 g di alici fresche",
      "100 g di mollica di pane",
      "2 cucchiai di origano",
      "1 limone",
      "4 cucchiai di olio extravergine d'oliva",
      "prezzemolo, sale, pepe",
    ],
    preparazione: [
      "Pulisci le alici, togli la testa e la lisca interna lasciando la coda, e aprile a libro.",
      "Mescola la mollica con origano, prezzemolo, sale, pepe e la scorza grattugiata del limone.",
      "Disponi le alici in teglia a strati, cospargendo ogni strato con il composto di mollica e qualche goccia di limone.",
      "Bagna con l'olio e cuoci in forno a 180 °C per 15-20 minuti, finché la superficie è dorata.",
    ],
    tipologiaVinoConsigliata: "bianco",
    notaSommelier:
      "Un Greco Bianco del Pollino o un Pecorello: le alici al forno sono sapide e l'agrume del condimento chiede un bianco secco e profumato, con acidità che ripulisce la mollica tostata.",
  },
  {
    id: "pesce-spada-origano-limone",
    titolo: "Pesce spada alla calabrese con origano e limone",
    territorio: "Bagnara Calabra e Scilla",
    paroleChiaveIngrediente: [
      "pesce spada",
      "pesce",
      "limone",
      "origano",
      "aglio",
      "olio extravergine",
    ],
    ingredienti: [
      "4 fette di pesce spada (circa 800 g)",
      "2 limoni",
      "1 cucchiaio di origano",
      "2 spicchi d'aglio",
      "5 cucchiai di olio extravergine d'oliva",
      "prezzemolo, sale, pepe",
    ],
    preparazione: [
      "Prepara una marinata con olio, succo di un limone, aglio tritato, origano, sale e pepe.",
      "Adagia le fette di pesce spada e lasciale marinare 20 minuti, girandole una volta.",
      "Cuocile su piastra o griglia ben calda 3-4 minuti per lato, spennellando con la marinata.",
      "Servi con fette di limone, prezzemolo e un filo d'olio crudo: la carne deve restare rosata al cuore.",
    ],
    tipologiaVinoConsigliata: "bianco",
    notaSommelier:
      "Un Cirò Bianco o un Mantonico: il pesce spada è una carne ittica compatta, e un bianco calabrese di media struttura con acidità agrumata ne esalta la grigliatura senza coprire l'origano.",
  },
  {
    id: "melanzane-ripiene-calabresi",
    titolo: "Melanzane ripiene alla calabrese",
    territorio: "Crotonese e Reggino",
    paroleChiaveIngrediente: [
      "melanzana",
      "melanzane",
      "pane",
      "mollica",
      "pecorino",
      "soppressata",
      "pomodoro",
    ],
    ingredienti: [
      "4 melanzane medie",
      "150 g di mollica di pane",
      "80 g di pecorino grattugiato",
      "100 g di soppressata a cubetti",
      "2 uova",
      "300 g di passata di pomodoro",
      "olio extravergine d'oliva, basilico, sale, pepe",
    ],
    preparazione: [
      "Taglia le melanzane a metà per il lungo, svuotale con un cucchiaio e lessa le barchette in acqua salata 5 minuti.",
      "Soffriggi la polpa a cubetti con l'olio, poi uniscila alla mollica, al pecorino, alla soppressata e alle uova sbattute.",
      "Farcisci le barchette, disponile in teglia su un velo di passata e copri con altra passata e basilico.",
      "Cuoci in forno a 180 °C per 35-40 minuti, finché la superficie è dorata e la melanzana tenera.",
    ],
    tipologiaVinoConsigliata: "rosso",
    notaSommelier:
      "Un Cirò Rosso o un Savuto: la melanzana fritta assorbe olio e la soppressata aggiunge sapidità, quindi serve un rosso con acidità e tannino leggero che sgrassi il palato.",
  },
  {
    id: "melanzane-violetta-longobardi",
    titolo: "Melanzane violetta di Longobardi ripiene al forno",
    territorio: "Longobardi e Tirreno cosentino",
    paroleChiaveIngrediente: [
      "melanzana violetta",
      "melanzana",
      "melanzane",
      "pecorino",
      "pane",
      "pomodorini",
    ],
    ingredienti: [
      "4 melanzane violetta di Longobardi",
      "120 g di mollica di pane",
      "80 g di pecorino del Pollino",
      "300 g di pomodorini",
      "2 spicchi d'aglio",
      "olio extravergine d'oliva, basilico, sale",
    ],
    preparazione: [
      "Dividi le melanzane a metà, incidi la polpa a griglia e cuocile in forno a 200 °C per 20 minuti.",
      "Svuotale lasciando un bordo consistente e trita la polpa con mollica, pecorino, aglio e basilico.",
      "Farcisci le barchette e completa con i pomodorini tagliati a metà.",
      "Irrora con olio e rimetti in forno 20 minuti, finché i pomodorini sono appassiti e la superficie dorata.",
    ],
    tipologiaVinoConsigliata: "rosato",
    notaSommelier:
      "Un Terre di Cosenza Pollino Rosato: la violetta di Longobardi è dolce e poco amara, e un rosato fresco con note di ciliegia accompagna il ripieno di pane e pecorino senza appesantirlo.",
  },
  {
    id: "parmigiana-melanzane-calabrese",
    titolo: "Parmigiana di melanzane calabrese",
    territorio: "Reggino e Piana di Gioia Tauro",
    paroleChiaveIngrediente: [
      "melanzana",
      "melanzane",
      "soppressata",
      "pecorino crotonese",
      "pecorino",
      "pomodoro",
    ],
    ingredienti: [
      "1 kg di melanzane",
      "400 g di passata di pomodoro",
      "150 g di soppressata a fette sottili",
      "200 g di pecorino Crotonese DOP grattugiato",
      "1 cipolla",
      "olio extravergine d'oliva (o per friggere)",
      "basilico, sale",
    ],
    preparazione: [
      "Affetta le melanzane, salale e lasciale perdere l'acqua amara per 20 minuti, poi asciugale e friggile o cuocile alla piastra.",
      "Prepara il sugo con cipolla, passata e basilico, cuocendo 20 minuti.",
      "In teglia alterna sugo, melanzane, soppressata e pecorino, ripetendo per tre strati e chiudendo con sugo e formaggio.",
      "Cuoci a 180 °C per 30 minuti e lascia riposare 10 minuti prima di servire: la parmigiana calabrese si taglia meglio tiepida.",
    ],
    tipologiaVinoConsigliata: "rosso",
    notaSommelier:
      "Un Magliocco o un Gaglioppo: la parmigiana è ricca di grasso e formaggio piccante, e un rosso con tannino e acidità vivi la rende più digeribile, mentre il frutto rosso accompagna il pomodoro cotto.",
  },
  {
    id: "frittata-cipolla-castrovillari",
    titolo: "Frittata con cipolla bianca di Castrovillari e pecorino",
    territorio: "Castrovillari e Pollino",
    paroleChiaveIngrediente: [
      "cipolla bianca",
      "cipolla bianca di castrovillari",
      "cipolla",
      "pecorino",
      "uova",
    ],
    ingredienti: [
      "6 uova",
      "2 cipolle bianche di Castrovillari",
      "80 g di Pecorino del Pollino grattugiato",
      "3 cucchiai di olio extravergine d'oliva",
      "sale, pepe",
    ],
    preparazione: [
      "Affetta le cipolle sottilissime e falle appassire nell'olio a fuoco basso per 20 minuti, finché sono dolci e trasparenti.",
      "Sbatti le uova con il pecorino, sale e pepe, poi versale sulle cipolle.",
      "Cuoci a fuoco basso con il coperchio per 8-10 minuti, finché i bordi si staccano.",
      "Gira la frittata con l'aiuto di un piatto o finiscila sotto il grill, e servila tiepida.",
    ],
    tipologiaVinoConsigliata: "bianco",
    notaSommelier:
      "Un Mantonico o un Greco Bianco: la cipolla di Castrovillari è dolce e poco pungente, e un bianco calabrese morbido con acidità moderata ne esalta la dolcezza senza sovrastare le uova.",
  },
  {
    id: "cipolle-ripiene-castrovillari",
    titolo: "Cipolle bianche di Castrovillari ripiene al forno",
    territorio: "Castrovillari e Pollino",
    paroleChiaveIngrediente: [
      "cipolla bianca",
      "cipolla bianca di castrovillari",
      "cipolla",
      "pane",
      "pecorino",
      "pomodoro",
    ],
    ingredienti: [
      "4 cipolle bianche di Castrovillari grandi",
      "120 g di mollica di pane",
      "80 g di pecorino grattugiato",
      "200 g di pomodorini",
      "1 uovo",
      "olio extravergine d'oliva, prezzemolo, sale, pepe",
    ],
    preparazione: [
      "Sbollenta le cipolle intere e pelate per 10 minuti, poi scavale dalla parte della radice lasciando intatte le pareti esterne.",
      "Trita la polpa e mescolala con mollica, pecorino, uovo, prezzemolo, sale e pepe.",
      "Farcisci le cipolle, adagiale in teglia e circondale con i pomodorini a metà.",
      "Irrora con olio e cuoci a 180 °C per 30 minuti, bagnando con un po' d'acqua se il fondo si asciuga.",
    ],
    tipologiaVinoConsigliata: "bianco",
    notaSommelier:
      "Un Cirò Bianco: il ripieno di pane e pecorino è sapido, la cipolla dolce, e un bianco secco con acidità viva tiene insieme il piatto senza coprire la delicatezza del bulbo.",
  },
  {
    id: "peperoni-ripieni-crotonese",
    titolo: "Peperoni ripieni alla crotonese",
    territorio: "Crotonese",
    paroleChiaveIngrediente: [
      "peperoni",
      "peperone",
      "peperoncino",
      "pane",
      "mollica",
      "pecorino crotonese",
      "olive",
    ],
    ingredienti: [
      "4 peperoni rotondi",
      "150 g di mollica di pane",
      "80 g di pecorino Crotonese DOP",
      "50 g di olive nere",
      "1 cucchiaio di capperi",
      "1 peperoncino",
      "olio extravergine d'oliva, sale",
    ],
    preparazione: [
      "Taglia la calotta ai peperoni, svuotali dai semi e dai filamenti bianchi.",
      "Mescola mollica, pecorino, olive tritate, capperi, peperoncino e olio quanto basta per legare.",
      "Farcisci i peperoni, richiudi con la calotta e disponili in teglia con un filo d'olio.",
      "Cuoci a 180 °C per 40 minuti, finché la buccia è morbida e il ripieno dorato.",
    ],
    tipologiaVinoConsigliata: "rosso",
    notaSommelier:
      "Un Bivongi Rosso o un Cirò Rosso: il ripieno di pecorino e olive è sapido e il peperone dolce, e un rosso di medio corpo con tannino fine equilibra la sapidità del formaggio.",
  },
  {
    id: "trota-silana",
    titolo: "Trota alla silana",
    territorio: "Sila",
    paroleChiaveIngrediente: [
      "trota",
      "pesce",
      "limone",
      "prezzemolo",
      "burro",
      "aglio",
    ],
    ingredienti: [
      "2 trote intere (circa 800 g)",
      "1 limone",
      "1 mazzetto di prezzemolo",
      "1 spicchio d'aglio",
      "40 g di burro",
      "2 cucchiai di olio extravergine d'oliva",
      "sale, pepe",
    ],
    preparazione: [
      "Pulisci le trote, asciugale e riempile con fette di limone, prezzemolo e aglio.",
      "Scalda olio e burro in una padella larga e adagia le trote, cuocendo 4-5 minuti per lato a fuoco medio.",
      "Bagnale con il loro fondo e con un po' di succo di limone, aggiustando di sale e pepe.",
      "Servi con il fondo di cottura e prezzemolo fresco: la trota di torrente ha carne delicata, non va strapazzata.",
    ],
    tipologiaVinoConsigliata: "bianco",
    notaSommelier:
      "Un Greco Bianco del Pollino: la trota è delicata e il limone dà acidità, quindi un bianco secco con note di erbe di montagna e acidità viva è l'abbinamento più rispettoso.",
  },
  {
    id: "pollo-nduja",
    titolo: "Pollo alla 'nduja",
    territorio: "Vibonese e Piana di Gioia Tauro",
    paroleChiaveIngrediente: [
      "pollo",
      "'nduja",
      "nduja",
      "patate",
      "cipolla",
      "peperoncino",
    ],
    ingredienti: [
      "1 pollo ruspante a pezzi (circa 1,2 kg)",
      "120 g di 'nduja di Spilinga",
      "600 g di patate",
      "1 cipolla rossa",
      "4 cucchiai di olio extravergine d'oliva",
      "sale, pepe",
    ],
    preparazione: [
      "Rosola il pollo nell'olio con la cipolla affettata, finché la pelle è dorata su tutti i lati.",
      "Aggiungi la 'nduja sciolta in poca acqua calda e mescola per condire tutta la carne.",
      "Unisci le patate a tocchetti, sala poco (la 'nduja è già sapida), copri e cuoci 30 minuti a fuoco basso.",
      "Scopri negli ultimi 10 minuti per restringere il sugo e servire con crosta di pane.",
    ],
    tipologiaVinoConsigliata: "rosso",
    notaSommelier:
      "Un Cirò Rosso o un Magliocco: il pollo arrosto e la 'nduja piccante chiedono un rosso con frutto maturo e tannino morbido, che ammorbidisce il piccante invece di sommarlo.",
  },
  {
    id: "spaghetti-aglio-rosa-nicastro",
    titolo: "Spaghetti con aglio rosa di Nicastro, olio e peperoncino",
    territorio: "Nicastro e Lamezia Terme",
    paroleChiaveIngrediente: [
      "aglio rosa",
      "aglio rosa di nicastro",
      "aglio",
      "olio extravergine",
      "peperoncino",
      "peperoncino di calabria",
      "pasta",
    ],
    ingredienti: [
      "400 g di spaghetti",
      "3 spicchi di aglio rosa di Nicastro",
      "1 peperoncino di Calabria",
      "6 cucchiai di olio extravergine d'oliva",
      "1 mazzetto di prezzemolo",
      "sale",
    ],
    preparazione: [
      "Metti a scaldare l'olio in una padella larga con l'aglio a fettine sottili e il peperoncino spezzettato.",
      "Lascia profumare a fuoco dolce: l'aglio rosa di Nicastro è più dolce e aromatico, non deve brunire.",
      "Lessa gli spaghetti in acqua salata e scolali molto al dente, tenendo un mestolo di acqua.",
      "Versali nella padella con l'acqua di cottura, salta energicamente per creare l'emulsione e completa con prezzemolo tritato.",
    ],
    tipologiaVinoConsigliata: "bianco",
    notaSommelier:
      "Un Cirò Bianco giovane: l'aglio rosa è delicato e aromatico, il peperoncino scalda, e un bianco secco con acidità viva e note agrumate rinfresca senza coprire l'aroma dell'aglio.",
  },
  {
    id: "patate-mpacchiuse-olio-geracese",
    titolo: "Patate 'mpacchiuse all'olio nuovo geracese",
    territorio: "Gerace e Locride",
    paroleChiaveIngrediente: [
      "olio extravergine",
      "oliva geracese",
      "olio geracese",
      "patate",
      "cipolla",
    ],
    ingredienti: [
      "800 g di patate",
      "1 cipolla rossa",
      "5 cucchiai di olio extravergine di Oliva geracese",
      "1 rametto di rosmarino",
      "sale, pepe",
    ],
    preparazione: [
      "Taglia le patate a tocchetti e lessale 5 minuti in acqua salata, poi scolatele bene.",
      "Scalda l'olio geracese in una padella ampia con la cipolla affettata e il rosmarino.",
      "Versa le patate e lasciale «mpacchiuse» (appiccicate) sul fondo, girandole solo quando si staccano da sole.",
      "Cuoci 15 minuti finché sono dorate fuori e morbide dentro, poi sala, pepa e servi con l'olio crudo.",
    ],
    tipologiaVinoConsigliata: "rosato",
    notaSommelier:
      "Un Cirò Rosato: le patate dorate nell'olio nuovo sono grasse e dolci, e un rosato giovane con acidità e frutto leggero pulisce il palato lasciando in evidenza il fruttato dell'olio geracese.",
  },
  {
    id: "ciambotta",
    titolo: "Ciambotta calabrese",
    territorio: "Reggino e Locride",
    paroleChiaveIngrediente: [
      "melanzane",
      "peperoni",
      "patate",
      "pomodoro",
      "cipolla",
      "zucchine",
    ],
    ingredienti: [
      "2 melanzane",
      "2 peperoni",
      "3 patate",
      "2 zucchine",
      "400 g di pomodori maturi",
      "1 cipolla",
      "olio extravergine d'oliva, basilico, sale",
    ],
    preparazione: [
      "Taglia tutte le verdure a pezzi regolari e tieni separate quelle più tenere.",
      "Soffriggi la cipolla nell'olio, aggiungi patate e peperoni e cuoci 10 minuti con poca acqua.",
      "Unisci melanzane e zucchine, poi i pomodori a pezzi e il basilico.",
      "Cuoci altri 20 minuti a fuoco medio, mescolando poco: la ciambotta deve restare a pezzi, non diventare una purea.",
    ],
    tipologiaVinoConsigliata: "rosato",
    notaSommelier:
      "Un Terre di Cosenza Pollino Rosato o un Cirò Rosato: la ciambotta è un piatto di verdure dolci e olio, e un rosato fresco con acidità viva lo rende leggero anche d'estate.",
  },
  {
    id: "fagioli-poverello-cotiche",
    titolo: "Fagioli poverello con le cotiche",
    territorio: "Rotonda e Pollino",
    paroleChiaveIngrediente: [
      "fagiolo poverello",
      "fagioli",
      "fagiolo",
      "cotenna",
      "cotiche",
      "pomodoro",
    ],
    ingredienti: [
      "400 g di Fagiolo Poverello di Rotonda DOP secchi",
      "200 g di cotenne di maiale",
      "1 cipolla",
      "1 carota",
      "1 costa di sedano",
      "300 g di passata di pomodoro",
      "olio extravergine d'oliva, peperoncino, sale",
    ],
    preparazione: [
      "Ammolla i fagioli una notte; lessa le cotenne in acqua con una foglia di alloro per 40 minuti, poi tagliale a striscioline.",
      "Soffriggi il battuto di cipolla, carota e sedano, aggiungi le cotenne e la passata e cuoci 15 minuti.",
      "Unisci i fagioli scolati e un po' della loro acqua, aggiungi il peperoncino e cuoci a fuoco basso 40 minuti.",
      "Il piatto è pronto quando il fondo è cremoso: lascialo riposare qualche minuto prima di servire, è ancora meglio il giorno dopo.",
    ],
    tipologiaVinoConsigliata: "rosso",
    notaSommelier:
      "Un Savuto o un Bivongi Rosso: la cotenna è grassa e collosa, il poverello farinoso, e serve un rosso con acidità e tannino leggero che tagli la grassezza senza coprire il legume.",
  },
  {
    id: "minestra-castagne-fagioli",
    titolo: "Minestra di castagne e fagioli",
    territorio: "Sila",
    paroleChiaveIngrediente: [
      "castagne",
      "fagioli",
      "fagiolo",
      "rosmarino",
      "patate",
    ],
    ingredienti: [
      "300 g di castagne secche",
      "250 g di fagioli secchi",
      "2 patate",
      "1 cipolla",
      "1 rametto di rosmarino",
      "olio extravergine d'oliva, sale, pepe",
    ],
    preparazione: [
      "Ammolla castagne e fagioli separatamente per una notte.",
      "Soffriggi la cipolla nell'olio con il rosmarino, poi aggiungi i fagioli e cuoci 40 minuti.",
      "Unisci le castagne e le patate a tocchetti e prosegui la cottura altri 30 minuti, finché tutto è morbido.",
      "Schiaccia qualche castagna per addensare, aggiusta di sale e pepe e servi con olio crudo.",
    ],
    tipologiaVinoConsigliata: "bianco",
    notaSommelier:
      "Un Mantonico o un Moscato secco di Saracena: la castagna è dolce e farinosa e il fagiolo cremoso, e un bianco calabrese morbido con note di frutta secca accompagna senza aggiungere tannino.",
  },
  {
    id: "funghi-trifolati",
    titolo: "Funghi porcini trifolati",
    territorio: "Sila e Pollino",
    paroleChiaveIngrediente: [
      "funghi",
      "porcini",
      "aglio",
      "prezzemolo",
      "olio extravergine",
    ],
    ingredienti: [
      "700 g di porcini freschi",
      "2 spicchi d'aglio",
      "1 mazzetto di prezzemolo",
      "5 cucchiai di olio extravergine d'oliva",
      "1 peperoncino",
      "sale",
    ],
    preparazione: [
      "Pulisci i funghi con un panno umido e tagliali a fette non troppo sottili.",
      "Scalda l'olio con l'aglio schiacciato e il peperoncino, poi elimina l'aglio.",
      "Aggiungi i funghi e cuocili a fuoco vivo 8-10 minuti, finché l'acqua evapora e iniziano a dorare.",
      "Sala, aggiungi il prezzemolo tritato e servi come contorno o su una fetta di pane abbrustolito.",
    ],
    tipologiaVinoConsigliata: "rosso",
    notaSommelier:
      "Un Magliocco o un Terre di Cosenza Rosso: il porcino trifolato ha profumo di sottobosco e consistenza carnosa, e un rosso calabrese con tannino morbido ne prolunga l'aroma.",
  },
  {
    id: "insalata-arance-cipolla",
    titolo: "Insalata di arance bionde tardive e cipolla rossa",
    territorio: "Trebisacce e Sibari",
    paroleChiaveIngrediente: [
      "arancia",
      "arance",
      "arancia bionda",
      "cipolla rossa",
      "olive",
      "olio extravergine",
    ],
    ingredienti: [
      "4 arance bionde tardive di Trebisacce",
      "1 cipolla rossa di Tropea",
      "80 g di olive nere",
      "4 cucchiai di olio extravergine d'oliva",
      "1 cucchiaio di aceto di vino",
      "origano, sale, pepe",
    ],
    preparazione: [
      "Pela le arance a vivo, eliminando la pellicina bianca, e tagliale a rondelle.",
      "Affetta la cipolla sottilissima e lasciala 10 minuti in acqua e aceto per addolcirla.",
      "Disponi arance e cipolla in un piatto di portata, aggiungi le olive e condisci con olio, origano, sale e pepe.",
      "Lascia riposare 15 minuti prima di servire: è il contorno d'inverno della cucina calabrese, fresco e agrodolce.",
    ],
    tipologiaVinoConsigliata: "bianco",
    notaSommelier:
      "Un Greco di Bianco secco o un Pecorello: l'acidità dell'arancia e la dolcezza della cipolla chiedono un bianco secco e profumato, che rinfresca senza aggiungere dolcezza.",
  },
  {
    id: "cicoria-padella",
    titolo: "Cicoria ripassata in padella",
    territorio: "Pollino e Sibari",
    paroleChiaveIngrediente: [
      "cicoria",
      "aglio",
      "peperoncino",
      "olio extravergine",
    ],
    ingredienti: [
      "1 kg di cicoria selvatica",
      "3 spicchi d'aglio",
      "1 peperoncino",
      "5 cucchiai di olio extravergine d'oliva",
      "sale",
    ],
    preparazione: [
      "Monda la cicoria, lavala più volte e lessala in abbondante acqua salata per 10 minuti.",
      "Scolala, strizzala bene e tagliala a pezzi grossi.",
      "Scalda l'olio con l'aglio a fettine e il peperoncino, aggiungi la cicoria e falla insaporire 10 minuti a fuoco vivo.",
      "Aggiusta di sale e servila calda, come contorno o sopra una fetta di pane casereccio.",
    ],
    tipologiaVinoConsigliata: "rosato",
    notaSommelier:
      "Un Cirò Rosato: l'amaro della cicoria e il piccante chiedono un rosato fresco e poco tannico, che bilancia la verdura senza coprirne il gusto deciso.",
  },
  {
    id: "pomodori-ripieni-riso",
    titolo: "Pomodori ripieni di riso",
    territorio: "Sibari e Crotonese",
    paroleChiaveIngrediente: [
      "pomodori",
      "pomodoro",
      "riso",
      "basilico",
      "pecorino",
    ],
    ingredienti: [
      "8 pomodori maturi ma sodi",
      "200 g di riso",
      "80 g di pecorino grattugiato",
      "1 mazzetto di basilico",
      "2 spicchi d'aglio",
      "olio extravergine d'oliva, sale, pepe",
    ],
    preparazione: [
      "Taglia la calotta ai pomodori e svuotali, conservando la polpa e il succo.",
      "Mescola il riso crudo con la polpa tritata, pecorino, basilico, aglio tritato, olio, sale e pepe.",
      "Farcisci i pomodori senza comprimere troppo il riso, che deve avere spazio per gonfiare.",
      "Disponili in teglia, irrora con olio e cuoci a 180 °C per 45 minuti, coprendo con un foglio di alluminio a metà cottura.",
    ],
    tipologiaVinoConsigliata: "rosato",
    notaSommelier:
      "Un Terre di Cosenza Rosato: il pomodoro cotto è dolce e acidulo, il riso assorbe olio e formaggio, e un rosato di media freschezza tiene insieme il piatto senza pesantezza.",
  },
  {
    id: "zucchine-ripiene",
    titolo: "Zucchine ripiene alla calabrese",
    territorio: "Catanzarese",
    paroleChiaveIngrediente: [
      "zucchine",
      "zucchina",
      "pane",
      "mollica",
      "pecorino",
      "pomodoro",
    ],
    ingredienti: [
      "6 zucchine romanesche",
      "120 g di mollica di pane",
      "80 g di pecorino grattugiato",
      "2 uova",
      "200 g di pomodorini",
      "olio extravergine d'oliva, basilico, sale, pepe",
    ],
    preparazione: [
      "Lessa le zucchine intere 5 minuti, poi tagliale a metà e svuotale con un cucchiaino.",
      "Trita la polpa e mescolala con mollica, pecorino, uova, basilico, sale e pepe.",
      "Farcisci le zucchine, disponile in teglia con i pomodorini a metà e irrora con olio.",
      "Cuoci a 180 °C per 30 minuti, finché il ripieno è dorato e le zucchine tenere.",
    ],
    tipologiaVinoConsigliata: "bianco",
    notaSommelier:
      "Un Cirò Bianco o un Mantonico: la zucchina è delicata e dolce, il ripieno sapido, e un bianco calabrese secco con acidità moderata accompagna senza coprire il sapore vegetale.",
  },
  {
    id: "fichi-secchi-mandorle-miele",
    titolo: "Fichi secchi ripieni di mandorle e miele",
    territorio: "Pollino e Sibari",
    paroleChiaveIngrediente: [
      "fichi",
      "fichi secchi",
      "mandorle",
      "miele",
      "scorza di limone",
    ],
    ingredienti: [
      "300 g di fichi secchi di Calabria",
      "100 g di mandorle pelate",
      "2 cucchiai di miele millefiori",
      "1 limone (scorza)",
      "1 cucchiaino di cannella",
      "foglie di alloro per la teglia",
    ],
    preparazione: [
      "Apri i fichi secchi a libro e togli il picciolo, senza dividerli completamente.",
      "Inserisci una mandorla in ogni fico e richiudilo leggermente.",
      "Disponi i fichi su foglie di alloro in una teglia, cospargi con scorza di limone e cannella.",
      "Passa in forno a 160 °C per 8 minuti, poi sfila e pennella con il miele: si conservano in un barattolo chiuso per settimane.",
    ],
    tipologiaVinoConsigliata: "dolce-passito",
    notaSommelier:
      "Un Greco di Bianco DOC passito: la dolcezza del fico e del miele chiede un passito con acidità e note di agrumi canditi, che evita l'effetto stucchevole e allunga il finale sulla mandorla.",
  },
  {
    id: "crostata-pruna-di-frati",
    titolo: "Crostata di pruna di frati",
    territorio: "Terranova Sappo Minulio e Piana di Gioia Tauro",
    paroleChiaveIngrediente: [
      "pruna di frati",
      "prugne",
      "susine",
      "farina",
      "burro",
      "miele",
    ],
    ingredienti: [
      "800 g di pruna di frati (o susine mature)",
      "300 g di farina 00",
      "150 g di burro freddo",
      "100 g di zucchero",
      "2 uova",
      "1 cucchiaio di miele",
      "1 limone (scorza), sale",
    ],
    preparazione: [
      "Impasta farina, burro a cubetti, zucchero, uova, scorza di limone e un pizzico di sale, poi lascia riposare la frolla in frigo 30 minuti.",
      "Denocciola le prugne e cuocile in padella con il miele per 15 minuti, finché la composta si addensa.",
      "Stendi due terzi della frolla in una teglia, versa la composta e copri con strisce di pasta.",
      "Cuoci a 180 °C per 35 minuti e lascia raffreddare prima di tagliare: la pruna di frati è dolce ma acidula, e la crostata esprime al meglio il suo profumo.",
    ],
    tipologiaVinoConsigliata: "dolce-passito",
    notaSommelier:
      "Un Moscato al governo di Saracena: le note di fico secco e miele del vino dialogano con la prugna cotta, e l'acidità del mosto governo tiene il finale fresco sulla frolla.",
  },
  {
    id: "sorbetto-bergamotto",
    titolo: "Sorbetto al bergamotto",
    territorio: "Reggino e Costa Viola",
    paroleChiaveIngrediente: [
      "bergamotto",
      "limone",
      "zucchero",
      "acqua",
    ],
    ingredienti: [
      "4 bergamotti non trattati",
      "200 g di zucchero",
      "400 ml di acqua",
      "1 albume (facoltativo)",
      "foglie di menta",
    ],
    preparazione: [
      "Prepara uno sciroppo con acqua e zucchero, facendolo bollire 3 minuti e poi raffreddare.",
      "Spremi i bergamotti e filtra il succo, grattando solo la scorza gialla di uno.",
      "Unisci succo e scorza allo sciroppo e metti in freezer, mescolando ogni 30 minuti per 3-4 ore.",
      "Se vuoi una consistenza più soffice, incorpora l'albume appena montato a metà congelamento; servi con una foglia di menta.",
    ],
    tipologiaVinoConsigliata: "dolce-passito",
    notaSommelier:
      "Un Greco di Bianco DOC passito servito molto freddo: l'amaro agrumato del bergamotto e la dolcezza del passito si incontrano in contrapposizione, con l'acidità che pulisce il palato.",
  },
  {
    id: "granita-limone",
    titolo: "Granita al limone calabrese",
    territorio: "Reggino e Locride",
    paroleChiaveIngrediente: [
      "limone",
      "limoni",
      "zucchero",
      "acqua",
    ],
    ingredienti: [
      "5 limoni non trattati",
      "200 g di zucchero",
      "500 ml di acqua",
      "foglie di menta",
      "1 pizzico di sale",
    ],
    preparazione: [
      "Sciogli lo zucchero nell'acqua a fuoco dolce, poi lascia raffreddare completamente.",
      "Spremi i limoni e unisci il succo filtrato allo sciroppo con la scorza di due limoni.",
      "Versa in una teglia larga e metti in freezer, grattando con la forchetta ogni 30 minuti per 3 ore.",
      "Servi in bicchieri freddi con una foglia di menta: deve restare granulosa, non un blocco di ghiaccio.",
    ],
    tipologiaVinoConsigliata: "dolce-passito",
    notaSommelier:
      "Un Moscato al governo di Saracena servito fresco: la dolcezza ossidativa del vino ammorbidisce l'acidità del limone, in un finale agrumato che ricorda la tradizione delle conserve reggine.",
  },
];

/** Indice per id, usato dalla rotazione e dai test. */
const RICETTE_PER_ID = new Map(
  RICETTARIO_CALABRESE.map((ricetta) => [ricetta.id, ricetta])
);

/** Vero se la domanda chiede esplicitamente «un'altra» ricetta o una generica. */
const RE_ALTRA_RICETTA =
  /\b(?:un'?altra|altra|un'?altra volta|diversa|differente)\b[^.?!]*\bricett|\b(?:ricetta|ricette)\b[^.?!]*\b(?:diversa|altra)\b/;

/** Vero se la domanda è una richiesta di rotazione («un'altra ricetta»). */
export function richiedeAltraRicettaPino(testo: string): boolean {
  return RE_ALTRA_RICETTA.test(normalizza(testo ?? ""));
}

/**
 * Normalizza un testo di conversazione per confrontarlo con i titoli delle
 * ricette: toglie i link markdown (l'auto-linker li inserisce anche DENTRO il
 * titolo), gli URL e la punteggiatura, ma conserva lettere, numeri e apostrofi.
 */
function normalizzaRicettaTesto(testo: string): string {
  return normalizza(
    String(testo ?? "")
      .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
      .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/https?:\/\/\S+/gi, " ")
      .replace(/\/prodotto\/[\w-]+/gi, " ")
      .replace(/[*_`~#>|]+/g, " ")
      .replace(/[^\p{L}\p{N}'\s]+/gu, " ")
  );
}

/** Parole troppo comuni per identificare una ricetta da sole. */
const PAROLE_NON_DISTINTIVE = new Set([
  "della", "dello", "delle", "degli", "dei", "del", "con", "senza",
  "alla", "alle", "allo", "agli", "nel", "nella", "nelle", "negli",
  "sulla", "sulle", "sullo", "sugli", "dal", "dalla", "dalle", "dagli",
  "questo", "questa", "questi", "queste", "come", "anche", "dopo",
  "prima", "quando", "sono", "essere", "fare", "fatto", "poi", "gia",
  "solo", "ogni", "tutti", "tutte", "molto", "poco", "calabrese",
  "calabresi", "tradizione", "tradizionale", "ricetta", "ricette",
  "piatto", "piatti", "cucina", "cucinare", "preparare", "preparazione",
]);

/** Token significativi di un titolo o di una risposta. */
function tokensDistintivi(testo: string): string[] {
  return normalizzaRicettaTesto(testo)
    .split(/[^\p{L}\p{N}]+/u)
    .filter((token) => token.length >= 4 && !PAROLE_NON_DISTINTIVE.has(token));
}

/** Parole che spostano la scelta su mare, montagna o dolce. */
const GRUPPI_RICETTA: { forma: RegExp; parole: string[] }[] = [
  {
    forma: /\b(?:mare|pesce|alici|stocco|baccala|spada|frutti di mare|costiera)\b/,
    parole: ["pesce", "alici", "stocco", "baccala", "pesce spada", "mare"],
  },
  {
    forma: /\b(?:montagna|sila|bosco|funghi|castagne|formaggio|latticini)\b/,
    parole: ["funghi", "castagne", "formaggio", "patate", "caciocavallo"],
  },
  {
    forma: /\b(?:dolce|dessert|dessert|sorbetto|granita|frutta)\b/,
    parole: ["fichi", "prugne", "bergamotto", "limone", "miele"],
  },
  {
    forma: /\b(?:vegetarian[oa]|senza carne|verdure|contorno)\b/,
    parole: ["melanzane", "zucchine", "cicoria", "peperoni", "patate"],
  },
];

/**
 * Punteggio di una ricetta rispetto al prodotto aperto e alla domanda.
 * Il prodotto pesa più della domanda: se la scheda è aperta, la ricetta deve
 * parlare di quel prodotto.
 */
function punteggioRicetta(
  ricetta: RicettaTradizionaleCalabrese,
  nomeProdotto: string,
  domanda: string
): number {
  let punteggio = 0;
  const titolo = normalizza(ricetta.titolo);
  const territorio = normalizza(ricetta.territorio);
  for (const chiaveGrezza of ricetta.paroleChiaveIngrediente) {
    const chiave = normalizza(chiaveGrezza);
    if (chiave.length < 3) continue;
    if (nomeProdotto && nomeProdotto.includes(chiave)) {
      // La chiave è contenuta nel nome del prodotto: più è specifica, più pesa.
      punteggio += 10 + chiave.length;
    } else if (
      nomeProdotto.length >= 4 &&
      chiave.includes(nomeProdotto)
    ) {
      punteggio += 8 + nomeProdotto.length;
    } else if (domanda.includes(chiave)) {
      punteggio += 4 + Math.min(chiave.length, 12);
    }
  }
  if (nomeProdotto && titolo.includes(nomeProdotto)) punteggio += 6;
  if (domanda && territorio.split(" ").some((parola) => parola.length > 4 && domanda.includes(parola))) {
    punteggio += 2;
  }
  for (const gruppo of GRUPPI_RICETTA) {
    if (!gruppo.forma.test(domanda)) continue;
    if (gruppo.parole.some((parola) => ricetta.paroleChiaveIngrediente.includes(parola))) {
      punteggio += 2;
    }
  }
  return punteggio;
}

type VoceRicetta = {
  ricetta: RicettaTradizionaleCalabrese;
  indice: number;
  punteggio: number;
};

/**
 * Sceglie la ricetta tradizionale più pertinente.
 *
 * - Con un prodotto aperto, vince la ricetta che lo cita davvero (mai una
 *   ricetta a caso: per il caciocavallo non esce la carne).
 * - Con «un'altra ricetta», `esclusiIds` elimina quelle già proposte e la scelta
 *   ruota sulle successive; quando sono finite, riparte dall'inizio.
 * - Senza prodotto né indizi, restituisce la prima ricetta non ancora usata.
 */
export function cercaRicettaTradizionaleCalabrese(
  query: string,
  nomeProdottoCorrente?: string | null,
  esclusiIds: readonly string[] = []
): RicettaTradizionaleCalabrese | null {
  if (RICETTARIO_CALABRESE.length === 0) return null;
  const esclusi = new Set(esclusiIds.filter(Boolean));
  const domanda = normalizza(query ?? "");
  const nomeProdotto = normalizza(nomeProdottoCorrente ?? "");

  const valuta = (ricetta: RicettaTradizionaleCalabrese, indice: number) => ({
    ricetta,
    indice,
    punteggio: punteggioRicetta(ricetta, nomeProdotto, domanda),
  });
  const perPertinenza = (a: VoceRicetta, b: VoceRicetta) =>
    b.punteggio - a.punteggio || a.indice - b.indice;

  // Le ricette già proposte escono PRIMA dello scoring: non possono più
  // vincere per punteggio né essere ripescate per errore.
  const disponibili = RICETTARIO_CALABRESE.map(valuta).filter(
    (voce) => !esclusi.has(voce.ricetta.id)
  );
  const pertinenti = disponibili
    .filter((voce) => voce.punteggio > 0)
    .sort(perPertinenza);

  // Prodotto riconosciuto: vince la ricetta disponibile che lo cita davvero.
  if (nomeProdotto && pertinenti.length > 0) return pertinenti[0].ricetta;

  // Richiesta esplicita di un'altra ricetta: si scorre il ricettario.
  if (esclusi.size > 0 || RE_ALTRA_RICETTA.test(domanda)) {
    if (pertinenti.length > 0) return pertinenti[0].ricetta;
    if (disponibili.length > 0) return disponibili[0].ricetta;
    // Tutte già proposte: solo ora si riparte dalla più pertinente.
    const tutte = RICETTARIO_CALABRESE.map(valuta).sort(perPertinenza);
    return (tutte.find((voce) => voce.punteggio > 0) ?? tutte[0]).ricetta;
  }

  // Domanda generica di cucina: la ricetta disponibile più pertinente.
  if (pertinenti.length > 0) return pertinenti[0].ricetta;
  if (disponibili.length > 0) return disponibili[0].ricetta;
  return RICETTARIO_CALABRESE[0];
}

/** Tutte le ricette dedicate a un prodotto del catalogo, in ordine di priorità. */
export function ricettePerProdotto(
  nomeProdotto: string
): RicettaTradizionaleCalabrese[] {
  const nome = normalizza(nomeProdotto);
  if (!nome) return [];
  return RICETTARIO_CALABRESE.map((ricetta, indice) => ({
    ricetta,
    indice,
    punteggio: punteggioRicetta(ricetta, nome, ""),
  }))
    .filter((voce) => voce.punteggio >= 10)
    .sort((a, b) => b.punteggio - a.punteggio || a.indice - b.indice)
    .map((voce) => voce.ricetta);
}

/** Vero se la ricetta parla davvero del prodotto indicato. */
export function ricettaDedicataAlProdotto(
  ricetta: RicettaTradizionaleCalabrese,
  nomeProdotto: string
): boolean {
  const nome = normalizza(nomeProdotto);
  if (!nome) return false;
  return punteggioRicetta(ricetta, nome, "") >= 10;
}

/** Ricetta per id, o `null`. */
export function ricettaTradizionalePerId(
  id: string
): RicettaTradizionaleCalabrese | null {
  return RICETTE_PER_ID.get(id) ?? null;
}

/**
 * Id delle ricette già proposte nella conversazione: si riconoscono dal titolo
 * nel testo. Serve alla rotazione di «un'altra ricetta» senza stato esterno.
 */
export function idsRicetteGiaPropostePino(testo: string): string[] {
  const normalizzato = normalizzaRicettaTesto(testo ?? "");
  if (!normalizzato) return [];
  const vocabolario = new Set(tokensDistintivi(normalizzato));
  return RICETTARIO_CALABRESE.filter((ricetta) => {
    const titolo = normalizzaRicettaTesto(ricetta.titolo);
    // Titolo esatto (con link markdown già rimossi).
    if (titolo && normalizzato.includes(titolo)) return true;
    // Titolo parafrasato o spezzato dai link: bastano i token distintivi.
    const tokens = tokensDistintivi(ricetta.titolo);
    if (tokens.length === 0) return false;
    const trovati = tokens.filter((token) => vocabolario.has(token)).length;
    return trovati >= Math.max(2, Math.ceil(tokens.length * 0.6));
  }).map((ricetta) => ricetta.id);
}

/**
 * Blocco da passare al modello come fonte primaria obbligatoria. Non contiene
 * link: l'auto-linker li aggiunge dopo sui prodotti reali del catalogo.
 */
export function formattaRicettaTradizionalePerPrompt(
  ricetta: RicettaTradizionaleCalabrese
): string {
  return [
    "<ricetta_tradizionale>",
    "RICETTA UFFICIALE DEL RICETTARIO CALABRESE — FONTE PRIMARIA OBBLIGATORIA:",
    `Titolo: ${ricetta.titolo}`,
    `Territorio: ${ricetta.territorio}`,
    `Ingredienti (4 persone): ${ricetta.ingredienti.join("; ")}.`,
    `Preparazione: ${ricetta.preparazione
      .map((passo, indice) => `${indice + 1}) ${passo}`)
      .join(" ")}`,
    `Vino consigliato: ${ricetta.tipologiaVinoConsigliata} — ${ricetta.notaSommelier}`,
    "Usa questa ricetta così com'è: ingredienti, dosi e tecnica non si cambiano. Puoi solo trasformare in link [Nome Esatto](/prodotto/slug) i prodotti che compaiono davvero in <suggerimenti_catalogo>. Non inventare altre ricette, non sostituire il formaggio con carne.",
    "</ricetta_tradizionale>",
  ].join("\n");
}

/**
 * Testo deterministico di riserva: una ricetta completa e pronta da mostrare
 * quando il modello non risponde (rate limit, timeout, risposta vuota).
 * La sezione vino ufficiale la aggiunge `garantisciVinoAbbinatoPino` con una
 * bottiglia reale del catalogo, quindi qui il vino resta una nota da sommelier.
 */
export function componiRicettaTradizionalePino(
  ricetta: RicettaTradizionaleCalabrese
): string {
  return [
    `**1. La Ricetta: ${ricetta.titolo}**`,
    `- *Ingredienti (4 pers.):* ${ricetta.ingredienti.join(", ")}.`,
    `- *Preparazione:* ${ricetta.preparazione
      .map((passo, indice) => `${indice + 1}) ${passo}`)
      .join(" ")}`,
    `**Da sommelier:** ${ricetta.notaSommelier}`,
  ].join("\n");
}

/**
 * Riconosce l'errore gastronomico che ha generato il caso «caciocavallo =
 * carne»: una preparazione a base di carne di cavallo o equina. Il controllo è
 * volutamente stretto, così «caciocavallo alla piastra» non viene toccato.
 */
export function contieneErroreCarneDiCavalloPino(testo: string): boolean {
  const t = normalizza(testo ?? "");
  return (
    /\b(?:carne|polpa|ragu|ragù|spezzatino|arrosto|bistecca|stufato|coscia|filetto)\s+(?:di\s+)?cavall[oi]\b/.test(
      t
    ) ||
    /\bcavall[oi]\s+(?:al forno|in umido|alla piastra|arrosto|in spezzatino|in padella)\b/.test(
      t
    ) ||
    /\bcarne equina\b/.test(t)
  );
}
