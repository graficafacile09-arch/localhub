/**
 * Che cosa è il prodotto di cui si parla.
 *
 * Pino incontra tre famiglie molto diverse e non può trattarle allo stesso modo:
 *   - VINO / BEVANDA: si consiglia un piatto calabrese da abbinare;
 *   - DOLCE / PRODOTTO FINITO PRONTO AL CONSUMO (Piparelle, Torrone di Bagnara,
 *     Bocconotti, Pitta 'mpigliata, Ciotaredda, Cannaritoli, miele, confetture,
 *     liquori): non si cucina e non si trasforma in ricette, si abbina soltanto;
 *   - ALIMENTO DA CUCINARE (ortaggi, legumi, paste, formaggi, salumi): ricetta
 *     completa con dosi per 4 e abbinamento da sommelier.
 *
 * Le tre famiglie sono riconosciute dal nome e dalla categoria del prodotto con
 * parole chiave esplicite: così la domanda automatica della scheda prodotto e
 * le istruzioni del prompt restano coerenti tra loro.
 */

/** Famiglia del prodotto, nell'ordine in cui va verificata. */
export type CategoriaProdottoPino = "dolce" | "vino" | "alimento";

/** Normalizza nome e categoria per il confronto (minuscolo, apostrofi dritti). */
function normalizza(testo: string): string {
  return String(testo ?? "")
    .toLowerCase()
    .replace(/[’‘`´]/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Dolci e prodotti finiti pronti al consumo: non si cucinano. `liquor` e
 * `amaro` stanno qui (e non tra le bevande) perché per Pino sono chiusure da
 * abbinare a un dolce o a un passito, non piatti da consigliare.
 */
const RE_DOLCE_FINITO =
  /\b(?:piparell\w*|torron\w*|bocconott\w*|pitta\s*'?\s*mpigliata|ciotare[dt]d[ae]|cannarit[oi]l[oi]|mostacciol\w*|biscott\w*|dolc\w*|miele|confettur\w*|marmellat\w*|liquor\w*|amar[oi])\b/;

/**
 * Vino o bevanda: in questi casi si chiede il piatto da abbinare. Niente
 * «rosso», «bianco» o «rosato» da soli: sono anche i colori di una cipolla o
 * di una melanzana, e «Cipolla bianca di Castrovillari» deve restare un
 * alimento da cucinare.
 */
const RE_BEVANDA =
  /\b(vin[oi]|vitign[oi]|cir[oò]|gaglioppo|magliocco|mantonico|montonico|greco|aglianico|savuto|bivongi|verbicaro|pecorello|moscato|grappa|distillat\w*|birra|spumante|passito|doc)(?![a-zà-ü])/;

/** Vero per un dolce o un prodotto finito pronto al consumo. */
export function eProdottoFinitoPino(nome: string): boolean {
  return RE_DOLCE_FINITO.test(normalizza(nome));
}

/**
 * Prodotti finiti pronti da degustazione (formaggi stagionati e freschi, salumi,
 * miele, conserve, sott'oli, dolci pronti). Non si cucinano: si degustano, con
 * tagliere e abbinamento. Usato dalla scheda prodotto per la domanda automatica.
 */
const RE_PRODOTTO_FINITO_DEGUSTAZIONE =
  /\b(?:pecorin\w*|caciocavall\w*|caprin\w*|cacioricott\w*|ricott\w*|felciat\w*|formaggi\w*|soppressat\w*|salsicc\w*|capocoll\w*|pancett\w*|gammun\w*|guanciale|vuccalar\w*|salumi?|miele|confettur\w*|marmellat\w*|sott'?oli|sottoli|conserv\w*|torron\w*|bocconott\w*|piparell\w*|ciotare[dt]d[ae]|pitta\s*'?\s*mpigliata|mostacciol\w*|biscott\w*|dolc\w*|liquor\w*|amar[oi]|grappa)\b/;

/**
 * Ingredienti da cucinare: paste, legumi, ortaggi, 'nduja, stocco, farine, riso.
 * Hanno la precedenza sul "finito" solo quando il nome non ha già un termine
 * di prodotto finito (es. «Crema di peperoncino» resta un condimento da cucina).
 */
const RE_INGREDIENTE_DA_CUCINARE =
  /\b(?:past[ae]|fileja|fusilli|maccheron\w*|lagan\w*|tagliatell\w*|legum\w*|fagiol\w*|ceci|lenticchi\w*|cipoll\w*|patat\w*|melanzan\w*|finocchi\w*|pomodor\w*|peperoncin\w*|peperon\w*|zucchin\w*|cavol\w*|carciof\w*|'?nduja|nduja|stocc\w*|farin\w*|ris[oi]|riso)\b/;

/** Classe gastronomica di un prodotto: prodotto finito da degustazione o ingrediente da cucinare. */
export type ClasseGastronomicaPino = "finito" | "cucina";

/**
 * Classificazione deterministica del prodotto per la scheda. Nome, categoria e
 * descrizione sono letti insieme: la categoria "Formaggi" o "Salumi" basta da
 * sola a rendere il prodotto finito, mentre una pasta o un ortaggio restano
 * ingredienti da cucinare anche se la descrizione nomina un formaggio.
 */
export function classificaProdottoGastronomiaPino(
  nomeProdotto: string,
  categoria = "",
  descrizione = ""
): ClasseGastronomicaPino {
  const nome = normalizza(nomeProdotto);
  const cat = normalizza(categoria);
  const desc = normalizza(descrizione);
  // Il nome decide prima della categoria: «Cipolla rossa di Tropea» in una
  // categoria generica resta un ortaggio, non un prodotto finito.
  if (RE_INGREDIENTE_DA_CUCINARE.test(nome)) return "cucina";
  if (RE_PRODOTTO_FINITO_DEGUSTAZIONE.test(nome)) return "finito";
  if (/\b(?:formaggi\w*|salumi?|miele|confettur\w*|marmellat\w*|sott'?oli|conserv\w*|dolci|liquor\w*|amar[oi]|grappa)\b/.test(cat)) {
    return "finito";
  }
  if (RE_INGREDIENTE_DA_CUCINARE.test(cat)) return "cucina";
  if (RE_PRODOTTO_FINITO_DEGUSTAZIONE.test(desc) && !/\b(?:ricett\w*|cucin\w*|ingredient\w*)\b/.test(desc)) {
    return "finito";
  }
  return "cucina";
}

/** Vero per un vino o una bevanda. */
export function eBevandaProdottoPino(nome: string): boolean {
  return RE_BEVANDA.test(normalizza(nome));
}

/**
 * Ortaggi e legumi restano sempre alimenti da cucinare: senza questo controllo
 * «Cipolla bianca di Castrovillari» rischiava di finire tra i vini per via di
 * «bianca» (e «cipolla dolce» tra i dolci per via di «dolce»).
 */
const RE_ORTOGGI_LEGUMI =
  /\b(cipoll\w*|patat\w*|melanzan\w*|pomodor\w*|peperon\w*|fagiol\w*|ceci|lenticchi\w*|zucchin\w*|zucc\w*|cavol\w*|carciof\w*|asparag\w*|broccol\w*|spinac\w*|bietol\w*|cicori\w*|radicchi\w*|finocchi[oi])\b/;

/** Preparati a base di ortaggi (liquori, confetture) che non sono da cucinare. */
const RE_PREPARATO_ORTOGGIO = /\b(liquor\w*|amar[oi]|confettur\w*|marmellat\w*)\b/;

/**
 * Famiglia del prodotto. Ortaggi e legumi vengono riconosciuti per primi, poi
 * il dolce: «liquore al bergamotto» e «amaro calabrese» sono chiusure da
 * abbinare, non piatti.
 */
export function categoriaProdottoPino(
  nome: string,
  categoria = ""
): CategoriaProdottoPino {
  const testo = `${nome} ${categoria}`;
  const nomeNormalizzato = normalizza(nome);
  // La categoria «Vini» vince sul nome: «Dolcedorme» è un rosè, non un dolce.
  if (/\bvin[oi]\b/.test(normalizza(categoria))) return "vino";
  if (
    RE_ORTOGGI_LEGUMI.test(nomeNormalizzato) &&
    !RE_PREPARATO_ORTOGGIO.test(normalizza(testo))
  ) {
    return "alimento";
  }
  if (eProdottoFinitoPino(testo)) return "dolce";
  if (eBevandaProdottoPino(testo)) return "vino";
  return "alimento";
}

/** Vero per un liquore o un amaro: chiusura da abbinare, non piatto da cucinare. */
const RE_LIQUORE = /\b(liquor\w*|amar[oi]|grappa|distillat\w*)\b/;

export function eLiquoreProdottoPino(nome: string, categoria = ""): boolean {
  return RE_LIQUORE.test(normalizza(`${nome} ${categoria}`));
}

/**
 * Vero per un prodotto che si beve e che può chiudere un abbinamento: vini,
 * passiti, spumanti e liquori/amari. È la classificazione unica usata dalla
 * garanzia del vino e dalle card: un formaggio DOP non passa più per una
 * bottiglia solo perché la descrizione o l'istruzione nominano il vino.
 */
export function eBevandaDaAbbinarePino(nome: string, categoria = ""): boolean {
  return categoriaProdottoPino(nome, categoria) === "vino" || eLiquoreProdottoPino(nome, categoria);
}

/**
 * Domanda precompilata della scheda prodotto. Per i dolci e i prodotti finiti
 * chiede SOLO l'abbinamento enologico: niente ricette, nemmeno come spunto.
 */
export function domandaProdottoPino(nome: string, categoria = "", descrizione = ""): string {
  // Un prodotto finito da degustazione (formaggio, salume, miele, dolce...) non
  // è mai un ingrediente da cucinare: la domanda chiede tagliere e abbinamento.
  if (classificaProdottoGastronomiaPino(nome, categoria, descrizione) === "finito" && categoriaProdottoPino(nome, categoria) !== "vino") {
    return `Come si degusta al meglio «${nome}»? Proponi un tagliere o una degustazione tradizionale calabrese con prodotti complementari della filiera, un filo di olio EVO, pane casereccio e il vino calabrese DOC/IGT abbinato, senza inventare ricette`;
  }
  switch (categoriaProdottoPino(nome, categoria)) {
    case "dolce":
      return `Consigliami l'abbinamento enologico calabrese perfetto (vino passito, dolce o liquore artigianale) per gustare al meglio «${nome}», senza proporre ricette di cucina`;
    case "vino":
      return `Consigliami un piatto tradizionale calabrese da cucinare e quali prodotti tipici abbinare a «${nome}»`;
    default:
      return `Dammi una ricetta tradizionale calabrese con «${nome}» e consigliami il vino calabrese ideale da abbinare`;
  }
}

type AbbinamentoDolcePino = {
  /** Espressioni che identificano il dolce nella domanda normalizzata. */
  forme: RegExp;
  /** Vini passiti e liquori calabresi indicati. */
  vini: string[];
  /** Perché l'abbinamento funziona, in una riga. */
  nota: string;
};

/**
 * Abbinamenti da sommelier per i dolci calabresi. La tabella è chiusa e
 * contiene solo vini passiti, dolci e liquori della regione.
 */
const ABBINAMENTI_DOLCI: readonly AbbinamentoDolcePino[] = [
  {
    forme: /\bpiparell\w*/,
    vini: ["Moscato al Governo di Saracena", "Greco di Bianco DOC"],
    nota: "mandorla tostata e spezie chiedono la dolcezza aromatica del Moscato, con l'acidità del Greco a pulire il palato",
  },
  {
    forme: /\btorron\w*/,
    vini: ["Greco di Bianco DOC", "Moscato al Governo di Saracena"],
    nota: "la tostatura di mandorle e miele trova equilibrio nell'acidità e negli aromi di zagara del passito",
  },
  {
    forme: /\bbocconott\w*/,
    vini: ["Moscato al Governo di Saracena", "Magliocco Dolce"],
    nota: "il ripieno di mandorle, cacao e mosto cotto si sposa con il Moscato, mentre il Magliocco Dolce regge il cacao",
  },
  {
    forme: /\bpitta\s*'?\s*mpigliata/,
    vini: ["Greco di Bianco DOC", "Moscato al Governo di Saracena"],
    nota: "miele, noci e uvetta vogliono un passito aromatico con acidità viva, non un vino stucchevole",
  },
  {
    forme: /\bciotare[dt]d[ae]/,
    vini: ["Moscato al Governo di Saracena", "Mantonico"],
    nota: "la sfoglia croccante e il ripieno di mosto cotto si alleggeriscono con la freschezza del Mantonico",
  },
  {
    forme: /\bcannarit[oi]l[oi]/,
    vini: ["Greco di Bianco DOC", "Mantonico"],
    nota: "la frittura e il miele richiedono acidità e profumo, che il Greco di Bianco porta naturalmente in tavola",
  },
  {
    forme: /\bmostacciol\w*/,
    vini: ["Magliocco Dolce", "Greco di Bianco DOC"],
    nota: "le spezie e il cacao del mostacciolo trovano nel Magliocco Dolce un abbinamento per concordanza",
  },
  {
    forme: /\b(?:biscott\w*|dolc\w*)/,
    vini: ["Moscato al Governo di Saracena", "Greco di Bianco DOC", "Magliocco Dolce"],
    nota: "dolcezza e aromi del passito accompagnano la pasta biscottata senza coprirla",
  },
  {
    forme: /\bmiele\b/,
    vini: ["Moscato al Governo di Saracena", "Greco di Bianco DOC"],
    nota: "il miele chiama un passito aromatico: stessa dolcezza, ma con acidità e profumo che evitano l'effetto piatto",
  },
  {
    forme: /\b(?:confettur\w*|marmellat\w*)/,
    vini: ["Greco di Bianco DOC", "Mantonico"],
    nota: "l'acidità della frutta vuole un passito fresco, non troppo alcolico, per restare equilibrato",
  },
  {
    forme: /\b(?:liquor\w*|amar[oi])\b/,
    vini: ["liquori artigianali calabresi (amaro al bergamotto, liquore alla liquirizia)", "Moscato al Governo di Saracena"],
    nota: "il liquore si serve a fine pasto, freddo, accanto a un passito o a un dolce secco per chiudere senza coprire gli aromi",
  },
];

/** Abbinamenti indicati per il dolce riconosciuto nella domanda. */
export function abbinamentiDolcePino(query: string): AbbinamentoDolcePino | null {
  const testo = normalizza(query);
  return ABBINAMENTI_DOLCI.find((voce) => voce.forme.test(testo)) ?? null;
}

/** Vini passiti e liquori calabresi da citare per il dolce. */
export function viniDolcePino(query: string): string[] {
  const abbinamento = abbinamentiDolcePino(query);
  if (abbinamento) return [...abbinamento.vini];
  return ["Moscato al Governo di Saracena", "Greco di Bianco DOC", "Magliocco Dolce"];
}

/** Termini con cui cercare nel catalogo passiti e liquori calabresi. */
export function terminiRicercaDolcePino(query: string): string[] {
  const abbinamento = abbinamentiDolcePino(query);
  if (abbinamento) {
    return abbinamento.vini
      .map((vino) => normalizza(vino).replace(/\(.*?\)/g, "").trim())
      .filter(Boolean)
      .map((vino) => (vino.includes("moscato") ? "moscato" : vino));
  }
  return ["moscato", "greco di bianco", "passito", "liquore"];
}

/**
 * Blocco di istruzioni per dolci e prodotti finiti: tutta la risposta è
 * abbinamento da sommelier, con il divieto esplicito di ricette e cotture.
 * Restituisce una stringa vuota quando la domanda non riguarda un dolce.
 */
export function bloccoDolceFinitoPino(query: string): string {
  if (!eProdottoFinitoPino(query)) return "";

  const abbinamento = abbinamentiDolcePino(query);
  const vini = viniDolcePino(query);

  return [
    "DOLCE O PRODOTTO FINITO PRONTO AL CONSUMO — SOLO ABBINAMENTO, NIENTE RICETTE:",
    "- Questo prodotto è già pronto e si mangia così com'è: NON spiegare come cucinarlo, NON proporre ricette, impasti, cotture, farciture o trasformazioni in altri piatti, nemmeno se l'utente le chiede.",
    "- Non descrivere il prodotto con una scheda organolettica generica: dedica tutta la risposta all'abbinamento da sommelier.",
    `- Abbinamenti calabresi indicati: ${vini.join(", ")}.`,
    abbinamento
      ? `- Perché funziona: ${abbinamento.nota}.`
      : "- Spiega l'equilibrio tra dolcezza, spezie, mandorle e tostatura, acidità e aromaticità: il passito deve accompagnare il dolce, non coprirlo.",
    "- Indica la temperatura di servizio (passito e vino dolce 10-12 °C, liquore freddo) e il perché tecnico dell'abbinamento, dicendo se è concordanza o contrapposizione.",
    "- Cita le bottiglie reali presenti in <suggerimenti_catalogo> con il link /prodotto/[slug] copiato da quel blocco, con prezzo; se il catalogo non ha l'etichetta, indica comunque il vino o il liquore senza inventare schede.",
    "- Non chiudere con domande o rinvii: la risposta è completa e auto-sufficiente.",
  ].join("\n");
}

/** Tipologia del vino aperto: determina il piatto e l'abbinamento. */
export type TipologiaVinoPino = "bianco" | "rosato" | "rosso" | "dolce-passito";

/**
 * Tipologia del vino dal nome e dalla descrizione. I passiti, il moscato e i
 * liquori hanno la precedenza sul colore; poi rosato, rosso e bianco.
 */
export function tipologiaVinoPino(nome: string, descrizione = ""): TipologiaVinoPino {
  const testo = normalizza(`${nome} ${descrizione}`);
  if (/(?:^|[^a-zà-ü])(passit\w*|moscat\w*|governo|liquor\w*|dolce|vendemmia tardiva)(?![a-zà-ü])/.test(testo)) return "dolce-passito";
  if (/(?:^|[^a-zà-ü])(rosat\w*|rose)(?![a-zà-ü])/.test(testo)) return "rosato";
  if (/(?:^|[^a-zà-ü])(rossi?|riserva|ciro|cir[oò]|nero|aglianico|gaglioppo|magliocco)(?![a-zà-ü])/.test(testo)) return "rosso";
  return "bianco";
}

/** Piatto e abbinamento calibrati sulla tipologia del vino. */
const ABBINAMENTI_VINO_PINO: Record<TipologiaVinoPino, { piatto: string; abbinamenti: string }> = {
  bianco: {
    piatto: "un piatto di mare o delicato, es. Linguine con alici di Scilla, mollica tostata e finocchietto, oppure Baccalà alla cosentina",
    abbinamenti: "alicette, olio extravergine d'oliva, formaggi freschi",
  },
  rosato: {
    piatto: "un piatto versatile e saporito, es. Fileja con cipolla rossa di Tropea, 'nduja dolce e ricotta affumicata, oppure Polpette di melanzane calabresi",
    abbinamenti: "salumi, formaggi e conserve compatibili",
  },
  rosso: {
    piatto: "un piatto ricco e strutturato, es. Maccheroni al ferretto con ragù di suino nero calabrese e Caciocavallo Silano DOP, oppure Tagliere di Soppressata di Calabria DOP, Capocollo e Pecorino Crotonese stagionato",
    abbinamenti: "salumi e formaggi stagionati",
  },
  "dolce-passito": {
    piatto: "nessun piatto salato: l'abbinamento è con i dolci tipici calabresi, es. Piparelle di Villa San Giovanni, Bocconotti di Mormanno, Pitta 'mpigliata o Fichi di Cosenza DOP",
    abbinamenti: "dolci tipici presenti nel catalogo",
  },
};

/**
 * Blocco per un vino o una bevanda aperta: vietato abbinare altri vini o
 * liquori; il piatto e i cibi del catalogo dipendono dalla tipologia del vino.
 * Restituisce una stringa vuota quando la domanda non riguarda un vino.
 */
export function bloccoVinoProdottoPino(query: string, descrizione = ""): string {
  if (eProdottoFinitoPino(query) || !eBevandaProdottoPino(query)) return "";

  const tipo = tipologiaVinoPino(query, descrizione);
  const regole = ABBINAMENTI_VINO_PINO[tipo];
  return [
    `QUESTO È UN VINO (${tipo.toUpperCase()}) — DIVIETO ASSOLUTO DI ABBINARE ALTRI VINI:`,
    "- NON abbinare mai un altro vino o liquore: niente altre etichette, passiti, amari o liquori come abbinamento.",
    `- Proponi ${regole.piatto}.`,
    `- Abbina esclusivamente prodotti gastronomici dal catalogo (${regole.abbinamenti}), linkati con /prodotto/[slug] da <suggerimenti_catalogo>.`,
  ].join("\n");
}

/** Ricetta calabrese di riserva per ogni tipologia di vino, mai la frittata di cipolla. */
const RICETTE_VINO_PINO: Record<TipologiaVinoPino, { nome: string; ingredienti: string; preparazione: string }> = {
  bianco: {
    nome: "Linguine con alici di Scilla, mollica tostata e finocchietto",
    ingredienti: "320 g di linguine, 300 g di alici fresche, 80 g di mollica di pane tostata, 1 mazzetto di finocchietto selvatico, 1 spicchio d'aglio, olio extravergine, peperoncino, sale.",
    preparazione: "Pulisci le alici e falle sfumare con aglio e olio. Lessa le linguine, saltale con le alici, il finocchietto tritato e un pizzico di peperoncino. Completa con la mollica tostata.",
  },
  rosato: {
    nome: "Polpette di melanzane calabresi",
    ingredienti: "4 melanzane lunghe, 100 g di pane raffermo, 80 g di pecorino grattugiato, 2 uova, 1 spicchio d'aglio, basilico, olio per friggere, sale.",
    preparazione: "Cuoci le melanzane al vapore e schiacciale. Unisci pane ammollato e strizzato, pecorino, uova, aglio tritato, basilico e sale. Forma le polpette, infarinale e friggile.",
  },
  rosso: {
    nome: "Maccheroni al ferretto con ragù di suino nero calabrese",
    ingredienti: "400 g di maccheroni al ferretto, 400 g di polpa di suino nero calabrese, 1 cipolla, 1 carota, 1 costa di sedano, 500 g di passata di pomodoro, vino rosso, Caciocavallo Silano DOP grattugiato, olio, sale, pepe.",
    preparazione: "Rosola la carne nell'olio con il battuto di cipolla, carota e sedano. Sfuma con il vino, aggiungi la passata e cuoci per almeno 2 ore a fuoco basso. Lessa i maccheroni, condiscili con il ragù e il Caciocavallo grattugiato.",
  },
  "dolce-passito": {
    nome: "Abbinamento con dolci tipici calabresi",
    ingredienti: "Piparelle di Villa San Giovanni, Bocconotti di Mormanno o Pitta 'mpigliata, Fichi di Cosenza DOP.",
    preparazione: "Nessuna cottura: servi il vino a temperatura adeguata con i dolci tipici, scegliendo tra i dolci presenti nel catalogo.",
  },
};

/**
 * Paracadute per una scheda vino quando il modello non risponde: restituisce la
 * ricetta della tipologia giusta, con i prodotti gastronomici reali del catalogo.
 * Mai la frittata di cipolla: quella resta solo per gli alimenti.
 */
export function ricettaFallbackPerVino(
  nomeVino: string,
  descrizioneVino: string,
  suggerimentiCatalogo: { nome: string; slug: string }[]
): string {
  const tipo = tipologiaVinoPino(nomeVino, descrizioneVino);
  const ricetta = RICETTE_VINO_PINO[tipo];
  const cibi = suggerimentiCatalogo
    // Per un passito si linkano i dolci del catalogo; per gli altri vini, cibi salati.
    .filter((s) => !eBevandaProdottoPino(s.nome))
    .filter((s) => (tipo === "dolce-passito" ? eProdottoFinitoPino(s.nome) : !eProdottoFinitoPino(s.nome)))
    .slice(0, 3)
    .map((s) => `[${s.nome}](/prodotto/${s.slug})`);
  return [
    `**1. La Ricetta: ${ricetta.nome}**`,
    `- *Ingredienti (4 pers.):* ${ricetta.ingredienti}`,
    `- *Preparazione:* ${ricetta.preparazione}`,
    cibi.length > 0 ? `**Prodotti dal catalogo da abbinare:** ${cibi.join(", ")}.` : "",
  ].filter(Boolean).join("\n");
}

/**
 * Blocco di istruzioni per gli alimenti da cucinare: una ricetta completa e un
 * vino concreto, mai una descrizione organolettica o un consiglio soft.
 */
export function bloccoAlimentoDaCucinarePino(query: string): string {
  if (eProdottoFinitoPino(query)) return "";

  return [
    "ALIMENTO DA CUCINARE — RISPOSTA IN DUE SEZIONI, NIENTE DESCRIZIONI GENERICHE:",
    "- È vietato limitarsi a una descrizione organolettica del prodotto o a consigli soft e generici («si può usare in insalata o nei soffritti», «ottimo con i formaggi»).",
    "- LIMITE FERREO: massimo 150-180 parole totali, senza introduzioni né chiacchiere organolettiche.",
    "- REGOLA #1: prima scrivi SEMPRE la ricetta, poi il vino. Mai la sezione vino senza la ricetta.",
    "- Schema obbligatorio, in quest'ordine:",
    "  **1. La Ricetta: [Titolo]**",
    "  - *Ingredienti (4 pers.):* elenco sintetico su 1-2 righe.",
    "  - *Preparazione:* massimo 3-4 righe chiare e pratiche.",
    "  **2. Il Vino Abbinato**",
    "  - Un vino calabrese scelto tra quelli in <suggerimenti_catalogo>, linkato [Nome Esatto](/prodotto/slug); se nessun vino è in catalogo, in testo normale.",
    "  - 2 righe sul perché sensoriale e sulla temperatura di servizio.",
    "- Se il catalogo non ha una ricetta specifica del prodotto, NON dire «non ho trovato ricette»: scegli subito una ricetta tradizionale calabrese collaudata, per esempio Frittata calabrese con Cipolla bianca di Castrovillari e Pecorino del Pollino, Cipolle bianche di Castrovillari ripiene al forno oppure Spaghetti con cipolla bianca stufata e guanciale.",
    "- Non chiudere con domande o rinvii: la risposta è completa e auto-sufficiente.",
  ].join("\n");
}
