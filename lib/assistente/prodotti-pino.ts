/**
 * Che cosa è il prodotto di cui si parla.
 *
 * Pino incontra tre famiglie molto diverse e non può trattarle allo stesso modo:
 *   - VINO / BEVANDA: si consiglia un piatto calabrese da abbinare;
 *   - DOLCE / PRODOTTO FINITO PRONTO AL CONSUMO (Piparelle, Torrone di Bagnara,
 *     Bocconotti, Pitta 'mpigliata, Ciotaredda, Cannaritoli, miele, confetture,
 *     liquori): si porta in tavola così com'è e si abbina a un vino o a un dolce;
 *   - ALIMENTO DA CUCINARE (ortaggi, legumi, paste, formaggi, salumi): ricetta
 *     completa con dosi per 4 e abbinamento da sommelier.
 *
 * Le tre famiglie sono riconosciute dal nome e dalla categoria del prodotto con
 * parole chiave esplicite: così la domanda automatica della scheda prodotto e
 * le istruzioni del prompt restano coerenti tra loro.
 */

import {
  cercaRicettaTradizionaleCalabrese,
  formattaRicetteIngredientePerPrompt,
  ricettePerProdotto,
} from "./ricettario-calabrese";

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
 * Dolci e prodotti finiti pronti al consumo: si gustano così come sono. `liquor` e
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
  /\b(vin[oi]|vitign[oi]|cir[oò]|gaglioppo|magliocco|mantonico|montonico|greco|aglianico|savuto|bivongi|verbicaro|pecorello|moscato|ferrocinto|grappa|distillat\w*|birra|spumante|passito|doc)(?![a-zà-ü])/;

/** Vero per un dolce o un prodotto finito pronto al consumo. */
export function eProdottoFinitoPino(nome: string): boolean {
  return RE_DOLCE_FINITO.test(normalizza(nome));
}

/** Le cinque categorie gastronomiche: ognuna ha una risposta diversa. */
export type CategoriaGastronomicaPino =
  | "vino_abbinamento"
  | "finito_tagliere"
  | "finito_dolce_dispensa"
  | "condimento_spezia"
  | "ingrediente_cucina";

/**
 * Formaggi, salumi, sott'oli, giardiniere, olive, paté e conserve salate:
 * conserve salate. Si portano in tavola così come sono.
 */
const RE_FINITO_TAGLIERE =
  /\b(?:pecorin\w*|caciocavall\w*|caprin\w*|cacioricott\w*|butirr\w*|ricott\w*|felciat\w*|formaggi\w*|soppressat\w*|salsicc\w*|capocoll\w*|pancett\w*|gammun\w*|guanciale|vuccalar\w*|salumi?|sott'?oli\w*|sottoli|sott'?acet\w*|sottacet\w*|sotto aceto|sotto olio|in agrodolce|nell'?olio|in olio|giardinier\w*|carciofin\w*|olive|pat[eé]|bruschett\w*|conserv\w*|pomodor\w* secch\w*|pomodorin\w* secch\w*|tarall\w*)\b/;

/**
 * Finito dolce o dispensa: miele, confetture, liquori, dolci pronti, fichi secchi
 * lavorati. Degustazione e abbinamento, niente cottura.
 */
const RE_FINITO_DOLCE_DISPENSA =
  /\b(?:miel[ei]|confettur\w*|marmellat\w*|torron\w*|bocconott\w*|piparell\w*|ciotare[dt]d[ae]|cannarit[oi]l[oi]|pitta\s*'?\s*mpigliata|mostacciol\w*|biscott\w*|dolc\w*|liquor\w*|amar[oi]|grappa|fich\w* secch\w*)\b/;

/**
 * Condimento e spezia: polveri, spezie, aromi, olio extravergine. Si usano a
 * crudo o a fine cottura, non sono un piatto.
 */
const RE_CONDIMENTO_SPEZIA =
  /\b(?:crusc\w*|polver\w*|peperoncin\w* (?:macinat\w*|in polvere)|origan\w*|spezi\w*|aromi\w*|olio)\b/

/**
 * Ingredienti da cucinare: paste, legumi, ortaggi freschi, 'nduja, stocco, alici,
 * bottarga, farine, riso, funghi e tartufo. Il nome decide prima della categoria.
 */
const RE_INGREDIENTE_DA_CUCINARE =
  /\b(?:past[ae]|fileja|fusilli|maccheron\w*|stroncatur\w*|struncatur\w*|lagan\w*|tagliatell\w*|linguin\w*|legum\w*|fagiol\w*|ceci|lenticchi\w*|cipoll\w*|patat\w*|melanzan\w*|finocchi\w*|pomodor\w*|peperon\w*|zucchin\w*|cavol\w*|carciof\w*|'?nduja|nduja|stocc\w*|alic[ei]|bottarg\w*|liquirizi\w*|farin\w*|ris[oi]|riso|funghi|porcin\w*|tartufo)\b/;

/** Classe gastronomica di un prodotto: finito (da degustazione) o ingrediente da cucinare. */
export type ClasseGastronomicaPino = "finito" | "cucina";

/**
 * Categoria gastronomica del prodotto. Il nome decide per primo: «Cipolla rossa
 * di Tropea» resta un ingrediente anche se la categoria è generica. Solo dopo
 * si guarda la categoria del catalogo e infine la descrizione.
 */
export function categoriaGastronomicaPino(
  nomeProdotto: string,
  categoria = "",
  descrizione = ""
): CategoriaGastronomicaPino {
  const nome = normalizza(nomeProdotto);
  const cat = normalizza(categoria);
  const desc = normalizza(descrizione);
  // Un vino accompagna il piatto e non entra nella ricetta: la categoria «Vini» e i vitigni del nome
  // vincono anche su «Dolcedorme» (che contiene «dolce») e sul Moscato.
  if (categoriaProdottoPino(nome, categoria) === "vino") return "vino_abbinamento";
  // Il nome decide prima: sott'oli e salumi restano finiti anche se citano un ortaggio,
  // le polveri (crusco, peperoncino macinato) sono condimenti anche se citano un peperone.
  if (RE_FINITO_TAGLIERE.test(nome)) return "finito_tagliere";
  // Una conserva del catalogo (categoria «Conserve») è sempre un prodotto pronto,
  // anche se il nome cita un ortaggio o un pesce: Filetti di cipolla, Alicette al peperoncino.
  if (/\bconserv\w*/.test(cat) && !RE_FINITO_DOLCE_DISPENSA.test(nome)) return "finito_tagliere";
  if (RE_CONDIMENTO_SPEZIA.test(nome)) return "condimento_spezia";
  // Un liquore resta una chiusura da abbinare anche quando il nome cita un ortaggio
  // («Liquore di finocchietto selvatico»): non è un ingrediente da cucinare.
  if (eLiquoreProdottoPino(nome, categoria)) return "finito_dolce_dispensa";
  if (RE_INGREDIENTE_DA_CUCINARE.test(nome)) return "ingrediente_cucina";
  if (RE_FINITO_DOLCE_DISPENSA.test(nome)) return "finito_dolce_dispensa";
  if (/\b(?:formaggi\w*|salumi?|sott'?oli|giardinier\w*|conserv\w*)\b/.test(cat)) return "finito_tagliere";
  if (/\b(?:dolci|miele|confettur\w*|marmellat\w*|liquor\w*|amar[oi]|grappa)\b/.test(cat)) return "finito_dolce_dispensa";
  if (/\b(?:spezi\w*|aromi\w*|polver\w*|condiment\w*)\b/.test(cat)) return "condimento_spezia";
  if (RE_INGREDIENTE_DA_CUCINARE.test(cat)) return "ingrediente_cucina";
  if (RE_FINITO_TAGLIERE.test(desc) && !/\b(?:ricett\w*|cucin\w*|ingredient\w*)\b/.test(desc)) return "finito_tagliere";
  return "ingrediente_cucina";
}

/** Vero per un prodotto finito (tagliere o dispensa): si gusta così com'è. */
export function classificaProdottoGastronomiaPino(
  nomeProdotto: string,
  categoria = "",
  descrizione = ""
): ClasseGastronomicaPino {
  const c = categoriaGastronomicaPino(nomeProdotto, categoria, descrizione);
  return c === "finito_tagliere" || c === "finito_dolce_dispensa" ? "finito" : "cucina";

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
  // Il vino viene prima del dolce: «Moscato», «Magliocco Dolce» e «Ferrocinto —
  // Dolcedorme» sono bottiglie, non prodotti da dispensa.
  if (eBevandaProdottoPino(testo)) return "vino";
  if (eProdottoFinitoPino(testo)) return "dolce";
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
  // Formaggio, salume, miele o dolce si gustano in tavola: la domanda chiede
  // il tagliere e l'abbinamento.
  if (RE_MIELE_CONFETTURA.test(normalizza(nome)) && categoriaProdottoPino(nome, categoria) !== "vino") {
    return `Come si gusta al meglio «${nome}»? Proponi abbinamenti in tagliere con formaggi calabresi stagionati e freschi, salumi della tradizione su pane casereccio tostato, la colazione con yogurt o dolci tipici, e il vino calabrese DOC/IGT abbinato, senza inventare ricette`;
  }
  if (eLiquoreProdottoPino(nome, categoria) && categoriaProdottoPino(nome, categoria) !== "vino") {
    return `Come si serve al meglio «${nome}»? Proponi l'abbinamento di fine pasto con dolci secchi calabresi o formaggi stagionati e il momento giusto per servirlo, senza inventare ricette`;
  }
  if (classificaProdottoGastronomiaPino(nome, categoria, descrizione) === "finito" && categoriaProdottoPino(nome, categoria) !== "vino") {
    return `Come si degusta al meglio «${nome}»? Proponi un tagliere o una degustazione tradizionale calabrese con prodotti complementari della filiera, un filo di olio EVO, pane casereccio e il vino calabrese DOC/IGT abbinato, senza inventare ricette`;
  }
  switch (categoriaProdottoPino(nome, categoria)) {
    case "dolce":
      return `Consigliami l'abbinamento enologico calabrese perfetto (vino passito, dolce o liquore artigianale) per gustare al meglio «${nome}», senza proporre ricette di cucina`;
    case "vino":
      return `Quali piatti e prodotti tipici calabresi abbinare a «${nome}»? Proponi l'abbinamento gastronomico ideale e il servizio, senza ricette che cucinano il vino`;
    default:
      return `Dammi una ricetta tradizionale calabrese con «${nome}» e consigliami il vino calabrese ideale da abbinare`;
  }
}

/**
 * Paracadute deterministico per miele e confetture: se il modello non risponde,
 * l'utente riceve comunque tagliere, colazione e vino abbinato. Null per gli altri prodotti.
 */
export function rispostaFallbackMielePino(nome: string, categoria = ""): string | null {
  if (categoriaGastronomicaPino(nome, categoria) === "finito_tagliere") {
    return `«${nome}» si porta in tavola così com'è, come antipasto. Mettila al centro di un tagliere con Soppressata di Calabria DOP o Capocollo di Calabria DOP, Pecorino del Pollino o Caciocavallo Silano, Ricotta affumicata e pane casereccio tostato, con un filo d'olio a crudo. Per accompagnare, un vino calabrese DOC/IGT come un rosso del Pollino o un Cirò, che regge la sapidità delle conserve.`;
  }
  if (!RE_MIELE_CONFETTURA.test(normalizza(nome))) return null;
  if (categoriaProdottoPino(nome, categoria) === "vino") return null;
  return `«${nome}» fa il suo lavoro in due gesti: un cucchiaino su un tagliere di Pecorino del Pollino o Caciocavallo Silano, con Soppressata di Calabria DOP o Capocollo di Calabria DOP, pane casereccio tostato e noci; oppure a colazione, sul pane caldo. Per chiudere, un vino calabrese come il Moscato al Governo di Saracena, dolce e aromatico, che accompagna il miele senza coprirlo.`;
}

/** Conserve salate pronte: si portano in tavola così come sono. */
const RE_CONSERVA_PRONTA =
  /\b(?:sott'?oli\w*|sottoli|sott'?acet\w*|sottacet\w*|sotto aceto|sotto olio|in agrodolce|nell'?olio|in olio|giardinier\w*|pomodor\w* secch\w*|pomodorin\w* secch\w*|olive|pat[eé]|bruschett\w*|conserv\w*)\b/;

/**
 * Formaggi e latticini di ogni tipo. Il nome decide per primo: «Cacioricotta del
 * Pollino» e «Butirro» non sono conserve, e non devono mai attivare il testo del
 * barattolo qualunque sia la categoria del catalogo.
 */
const RE_FORMAGGIO_LATTICINO_PINO =
  /\b(?:formagg\w*|cacioricott\w*|caciotta|casciotta|caciocavall\w*|pecorin\w*|ricott\w*|caprin\w*|felciat\w*|butirr\w*|provol\w*|scamorz\w*|toma|mozzarell\w*|giuncat\w*|primo sale|primosale|robiol\w*|gorgonzol\w*|grana|parmigian\w*)\b/;

/** Latticini freschi tipici da degustazione al naturale. */
const RE_LATTICINO_FRESCO = /\b(?:felciat\w*|ricotta fresca|ricotta normale)\b/;

/** Miele e confetture: si gustano così come sono, in tagliere, a colazione o con un vino. */
const RE_MIELE_CONFETTURA = /\b(?:miel[ei]|confettur\w*|marmellat\w*)\b/;

/** Regola dedicata al miele e alle confetture: tagliere con formaggi e salumi, colazione, vino. */
const ISTRUZIONI_MIELE_CONFETTURA = [
  "Abbinamenti classici del catalogo calabrese: 1) tagliere di formaggi stagionati e semi-stagionati (Pecorino del Pollino PAT, Pecorino Crotonese DOP, Pecorino del Monte Poro DOP, Caciocavallo Silano DOP) e formaggi freschi o affumicati (Ricotta affumicata del Pollino, Caprino di Morano, Felciata): la dolcezza e la nota amara del miele contrastano la sapidità del formaggio; 2) tagliere rustico con Soppressata di Calabria DOP, Capocollo di Calabria DOP o Pancetta su pane casereccio caldo tostato e noci; 3) colazione o dessert su pane tostato, yogurt o dolci tipici (ciotaredda, pitta 'mpigliata), accompagnato da un vino calabrese: Moscato al Governo di Saracena per la dolcezza o un rosso strutturato del Pollino o Cirò per il tagliere.",
  "Spiega sempre il perché sensoriale dell'abbinamento (contrasto o concordanza). Non rispondere mai che non sai come abbinarlo: l'abbinamento è in questo blocco.",
].join("\n");

/**
 * Blocco gastronomico da iniettare nel prompt per il prodotto della domanda.
 * Per un ingrediente da cucinare porta le ricette reali del ricettario che lo
 * contengono; per un prodotto finito porta le istruzioni di degustazione o di
 * uso a crudo, così il modello propone il tagliere e l'uso a crudo giusto.
 */
export function bloccoGastronomiaProdottoPino(
  nome: string,
  categoria = "",
  descrizione = ""
): string {
  const gastronomia = categoriaGastronomicaPino(nome, categoria, descrizione);
  // Vino aperto dalla scheda: solo abbinamenti gastronomici calabresi.
  if (gastronomia === "vino_abbinamento") {
    return bloccoVinoSchedaPino(nome, categoria, descrizione);
  }
  if (gastronomia === "ingrediente_cucina") {
    return formattaRicetteIngredientePerPrompt(nome, 2);
  }
  if (gastronomia === "condimento_spezia") {
    // L'olio EVO e le spezie non si trattano allo stesso modo: l'olio è un
    // condimento grasso da usare a crudo, non una polvere piccante.
    if (/\bolio\b/.test(normalizza(nome))) {
      return [
        "<condimento_spezia>",
        `«${nome}» è olio extravergine d'oliva calabrese, l'ultimo gesto del piatto: a crudo o appena spento il fuoco, per profumo e non per grasso.`,
        "Tre usi reali calabresi: 1) a crudo su pane casereccio tostato, legumi (fagioli di Rotonda, lenticchie di Mormanno) e verdure; 2) a fine cottura su patate 'mpacchiuse, frittata di cipolla e alici; 3) per conservare sott'olio melanzane, pomodori secchi e peperoncino.",
        "Spiega la differenza tra un olio dal fruttato delicato (da abbinare a pesce e verdure delicate) e uno più intenso e amaro (da abbinare a legumi, bruschette e carne).",
        "</condimento_spezia>",
      ].join("\n");
    }
    return [
      "<condimento_spezia>",
      `«${nome}» è una spezia calabrese: una spolverata a crudo o a fine cottura, e il piatto prende carattere.`,
      "Basta poco: si sente subito, senza coprire il resto degli ingredienti.",
      "Tre usi reali calabresi: 1) pasta aglio, olio e crusco in polvere; 2) patate 'mpacchiuse o uova con una spolverata; 3) vellutate di legumi e baccalà, a fine cottura.",
      "Il peperone intero è un'altra cosa: quello è ortaggio, e va cucinato.",
      "</condimento_spezia>",
    ].join("\n");
  }
  if (gastronomia === "finito_dolce_dispensa" && RE_MIELE_CONFETTURA.test(normalizza(nome))) {
    return [
      "<prodotto_finito_miele>",
      `«${nome}» si porta in tavola così com'è: un cucchiaino su un tagliere di formaggi e salumi, o a colazione sul pane tostato, con il vino calabrese che gli sta accanto.`,
      ISTRUZIONI_MIELE_CONFETTURA,
      "</prodotto_finito_miele>",
    ].join("\n");
  }
  if (gastronomia === "finito_dolce_dispensa" && RE_LIQUORE.test(normalizza(nome))) {
    return [
      "<prodotto_finito_dolce>",
      `«${nome}» è un liquore artigianale calabrese, la chiusura della tavola.`,
      "Proponi il servizio freddo a fine pasto, in bicchierino, con dolci secchi calabresi (piparelle, mostaccioli, biscotti) o con un tagliere di formaggi stagionati e cioccolato fondente; spiega in due righe il perché sensoriale.",
      "</prodotto_finito_dolce>",
    ].join("\n");
  }
  if (gastronomia === "finito_dolce_dispensa") {
    return [
      "<prodotto_finito_dolce>",
      `«${nome}» è pronto così com'è: si gusta in piccolo assaggio e si abbina a un passito o a un liquore calabrese.`,
      "Proponi la degustazione e l'abbinamento con un passito o un liquore calabrese, senza inventare ricette.",
      "</prodotto_finito_dolce>",
    ].join("\n");
  }
  const testo = normalizza(nome);
  // Formaggi e latticini prima delle conserve: nessun formaggio si apre come un barattolo.
  if (RE_FORMAGGIO_LATTICINO_PINO.test(testo)) {
    if (RE_LATTICINO_FRESCO.test(testo)) {
      return [
        "<prodotto_finito_tagliere>",
        `«${nome}» è un latticino fresco: si gusta al naturale, con il pane caldo e un filo d'olio.`,
        "Proponi come gustarlo al naturale: su pane casereccio caldo, con un filo di olio EVO calabrese e pepe nero, oppure con miele di castagno o di sulla del Pollino.",
        "Puoi citare al massimo un utilizzo tradizionale reale con la ricotta fresca (ravioli ripieni di ricotta, pasta fresca con ricotta).",
        "</prodotto_finito_tagliere>",
      ].join("\n");
    }
    return [
      "<prodotto_finito_tagliere>",
      `«${nome}» è un formaggio calabrese: si porta in tavola a temperatura ambiente, a scaglie o a fette, e si gusta con il pane casereccio e un filo d'olio.`,
      "In tagliere sta accanto ai salumi calabresi (soppressata o capocollo di Calabria DOP, salsiccia stagionata), alle conserve del catalogo (giardiniera, melanzane sott'olio, olive schiacciate) e a un cucchiaino di miele di castagno o di sulla del Pollino.",
      "In cucina, dove la tradizione lo prevede, si grattugia o si sbriciola a fine cottura su fileja, maccheroni al ferretto, lagane e ceci o pasta al sugo; i formaggi freschi si servono anche con olio, pepe e pane caldo.",
      "</prodotto_finito_tagliere>",
    ].join("\n");
  }
  if (RE_CONSERVA_PRONTA.test(testo)) {
    return [
      "<prodotto_finito_tagliere>",
      `«${nome}» si porta in tavola così com'è, come antipasto, con un filo d'olio a crudo.`,
      "Portala su un tagliere calabrese, accanto ai salumi calabresi (soppressata o capocollo di Calabria DOP, salsiccia stagionata, pancetta) e ai formaggi stagionati calabresi (Pecorino del Pollino, Pecorino Crotonese DOP, Caciocavallo Silano DOP, Ricotta affumicata), con pane casereccio tostato e un vino calabrese DOC/IGT abbinato.",
      "</prodotto_finito_tagliere>",
    ].join("\n");
  }
  return [
    "<prodotto_finito_tagliere>",
    `«${nome}» si gusta così com'è, in un tagliere calabrese con salumi, formaggi stagionati, pane casereccio e un buon bicchiere di vino.`,
    "Scegli i salumi e i formaggi del catalogo che gli stanno meglio accanto e spiega il perché sensoriale dell'abbinamento.",
    "</prodotto_finito_tagliere>",
  ].join("\n");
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
    "PER UN DOLCE GIÀ PRONTO LA RISPOSTA È L'ABBINAMENTO:",
    "- Il prodotto è già in tavola: racconta l'abbinamento, non il procedimento — niente ricette, impasti, cotture, farciture o trasformazioni in altri piatti, nemmeno se l'utente le chiede.",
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
  const nomeNormalizzato = normalizza(nome);
  // Passiti e moscati si riconoscono ovunque; «dolce» solo nel nome (Magliocco
  // Dolce), perché in descrizione è spesso un aggettivo del tannino e faceva
  // diventare passito un Verbicaro Rosso.
  if (/(?:^|[^a-zà-ü])(passit\w*|moscat\w*|governo|liquor\w*|vendemmia tardiva)(?![a-zà-ü])/.test(testo)) return "dolce-passito";
  if (/(?:^|[^a-zà-ü])dolce(?![a-zà-ü])/.test(nomeNormalizzato)) return "dolce-passito";
  if (/(?:^|[^a-zà-ü])(rosat\w*|rose)(?![a-zà-ü])/.test(testo)) return "rosato";
  if (/(?:^|[^a-zà-ü])(ross[oi]|riserva|ciro|cir[oò]|nero|aglianico|gaglioppo|magliocco|ferrocinto)(?![a-zà-ü])/.test(testo)) return "rosso";
  return "bianco";
}

/** Piatto e abbinamento calibrati sulla tipologia del vino. */
const ABBINAMENTI_VINO_PINO: Record<
  TipologiaVinoPino,
  { piatto: string; abbinamenti: string; servizio: string }
> = {
  bianco: {
    piatto: "un piatto di mare o delicato, es. Linguine con alici di Scilla, mollica tostata e finocchietto, oppure Baccalà alla cosentina",
    abbinamenti: "alicette, olio extravergine d'oliva, formaggi freschi",
    servizio: "8-10 °C in calice medio",
  },
  rosato: {
    piatto: "un piatto versatile e saporito, es. Fileja con cipolla rossa di Tropea, 'nduja dolce e ricotta affumicata, oppure Polpette di melanzane calabresi",
    abbinamenti: "salumi, formaggi e conserve compatibili",
    servizio: "10-12 °C in calice medio",
  },
  rosso: {
    piatto: "un piatto ricco e strutturato, es. Maccheroni al ferretto con ragù di suino nero calabrese e Caciocavallo Silano DOP, oppure Tagliere di Soppressata di Calabria DOP, Capocollo e Pecorino Crotonese stagionato",
    abbinamenti: "salumi e formaggi stagionati",
    servizio: "16-18 °C in calice ampio",
  },
  "dolce-passito": {
    piatto: "nessun piatto salato: l'abbinamento è con i dolci tipici calabresi, es. Piparelle di Villa San Giovanni, Bocconotti di Mormanno, Pitta 'mpigliata o Fichi di Cosenza DOP",
    abbinamenti: "dolci tipici presenti nel catalogo",
    servizio: "10-12 °C in calice piccolo",
  },
};

/**
 * Blocco per un vino che arriva dalla scheda prodotto: la risposta è tutta
 * sull'abbinamento gastronomico calabrese, mai una ricetta col vino dentro né
 * una seconda bottiglia come abbinamento. Restituisce "" per gli altri prodotti.
 */
export function bloccoVinoSchedaPino(
  nome: string,
  categoria = "",
  descrizione = ""
): string {
  if (categoriaProdottoPino(nome, categoria) !== "vino") return "";
  const tipo = tipologiaVinoPino(nome, descrizione);
  const regole = ABBINAMENTI_VINO_PINO[tipo];
  return [
    "<abbinamenti_vino>",
    `«${nome}» è un VINO (${tipo.toUpperCase()}) e non un ingrediente da cucinare: la risposta è di sola degustazione e abbinamento.`,
    "- NON proporre ricette con il vino tra gli ingredienti, NON dire di cucinarlo, NON abbinare un altro vino, un liquore, un amaro o una birra.",
    `- Abbinamento gastronomico calabrese ideale: ${regole.piatto}.`,
    `- Cibi e prodotti del catalogo da abbinare: ${regole.abbinamenti}. Se compaiono in <suggerimenti_catalogo>, linkali come [Nome Esatto](/prodotto/slug) con il prezzo reale.`,
    `- Servizio: ${regole.servizio}; spiega in due righe il perché sensoriale (acidità, tannino, dolcezza, sapidità) e se è concordanza o contrapposizione.`,
    "- Resta solo sul vino aperto: niente schede organolettiche generiche e niente domande finali.",
    "</abbinamenti_vino>",
  ].join("\n");
}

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

/** Prodotto del catalogo nella forma minima che serve alla risposta di scheda. */
export type ProdottoSchedaPino = {
  nome: string;
  slug: string;
  categoria?: string | null;
  descrizione?: string | null;
};

/** Salumi del catalogo: l'ossatura del tagliere calabrese. */
const RE_SALUME_SCHEDA_PINO =
  /\b(?:soppressat|capocoll|salsicc|pancett|guanciale|spianat|salum)\w*/;

/** Formaggi del catalogo, stagionati e freschi: la stessa lista dei latticini. */
const RE_FORMAGGIO_SCHEDA_PINO = RE_FORMAGGIO_LATTICINO_PINO;

/** Vini e liquori dolci: mieli, confetture e fine pasto. */
const RE_BEVANDA_DOLCE_SCHEDA_PINO = /(?:passit|moscat|governo|zibibbo|liquor|amar)/;

/** Vini da tavola: chiudono un tagliere o una ricetta. */
const RE_BEVANDA_SALATA_SCHEDA_PINO =
  /(?:cir[oò]|gaglioppo|magliocco|pollino|savuto|bivongi|verbicaro|rosso|rosato|doc|igp)/;

/** Servizio della bottiglia, ricavato dalla tipologia del vino. */
function servizioVinoPino(nome: string, descrizione = ""): string {
  return ABBINAMENTI_VINO_PINO[tipologiaVinoPino(nome, descrizione)].servizio;
}

/** Prodotti del catalogo che rispettano il filtro; il prodotto aperto resta fuori. */
function pescaSchedaPino(
  catalogo: readonly ProdottoSchedaPino[],
  filtro: (prodotto: ProdottoSchedaPino) => boolean,
  nomeEscluso: string,
  limite: number
): ProdottoSchedaPino[] {
  return catalogo
    .filter(
      (prodotto) =>
        Boolean(prodotto?.slug) &&
        normalizza(prodotto.nome) !== nomeEscluso &&
        filtro(prodotto)
    )
    .slice(0, limite);
}

/** Il miele calabrese del catalogo: il compagno naturale di salumi e formaggi. */
function mieleSchedaPino(
  catalogo: readonly ProdottoSchedaPino[],
  nomeEscluso: string
): ProdottoSchedaPino | null {
  return (
    pescaSchedaPino(
      catalogo,
      (prodotto) => /\bmiel/.test(normalizza(prodotto.nome)),
      nomeEscluso,
      1
    )[0] ?? null
  );
}

/** Bottiglia reale del catalogo: dolce per mieli e dessert, da tavolo per il salato. */
function vinoSchedaPino(
  catalogo: readonly ProdottoSchedaPino[],
  nomeEscluso: string,
  dolce: boolean
): ProdottoSchedaPino | null {
  const bevande = catalogo.filter(
    (prodotto) =>
      Boolean(prodotto?.slug) &&
      normalizza(prodotto.nome) !== nomeEscluso &&
      categoriaProdottoPino(prodotto.nome, prodotto.categoria ?? "") === "vino"
  );
  const preferenza = dolce ? RE_BEVANDA_DOLCE_SCHEDA_PINO : RE_BEVANDA_SALATA_SCHEDA_PINO;
  return (
    bevande.find((prodotto) =>
      preferenza.test(normalizza(`${prodotto.nome} ${prodotto.categoria ?? ""}`))
    ) ??
    bevande[0] ??
    null
  );
}

/** Il prodotto della scheda dentro il catalogo del turno, se c'è. */
export function trovaProdottoSchedaPino(
  nome: string,
  catalogo: readonly ProdottoSchedaPino[]
): ProdottoSchedaPino | null {
  const cercato = normalizza(nome);
  if (!cercato) return null;
  const esatto = catalogo.find((prodotto) => normalizza(prodotto.nome) === cercato);
  if (esatto) return esatto;
  return (
    catalogo.find((prodotto) => {
      const candidato = normalizza(prodotto.nome);
      return Boolean(candidato) && (candidato.includes(cercato) || cercato.includes(candidato));
    }) ?? null
  );
}

/**
 * Risposta della scheda prodotto scritta SENZA modello: stessa struttura e
 * stesso tono per ogni categoria gastronomica, zero invenzioni e nessuna
 * chiamata a Groq (niente timeout, niente HTTP 413). I prodotti citati arrivano
 * dal catalogo del turno; quando il catalogo non li ha restano i nomi della
 * tradizione calabrese, mai un abbinamento inventato.
 */
export function rispostaDeterministicaSchedaProdottoPino(
  nome: string,
  categoria = "",
  descrizione = "",
  catalogo: readonly ProdottoSchedaPino[] = []
): string {
  const nomePulito = String(nome ?? "").trim();
  const inCatalogo = trovaProdottoSchedaPino(nomePulito, catalogo);
  const categoriaReale = categoria || inCatalogo?.categoria || "";
  const descrizioneReale = descrizione || inCatalogo?.descrizione || "";
  const nomeEscluso = normalizza(inCatalogo?.nome ?? nomePulito);
  const gastronomia = categoriaGastronomicaPino(nomePulito, categoriaReale, descrizioneReale);
  const dolceDispensa = gastronomia === "finito_dolce_dispensa";
  const vino = vinoSchedaPino(catalogo, nomeEscluso, dolceDispensa);
  const sezioneVino = vino
    ? [
        "**Il vino abbinato**",
        `${vino.nome}, da servire a ${servizioVinoPino(vino.nome, vino.descrizione ?? "")}: ${
          dolceDispensa
            ? "la sua dolcezza raccoglie il prodotto e lo accompagna fino all'ultimo sorso."
            : "un sorso vivo, che pulisce il palato e invita al boccone successivo."
        }`,
      ].join("\n")
    : [
        "**Il vino abbinato**",
        dolceDispensa
          ? "Un Moscato al Governo di Saracena o un passito calabrese, servito fresco."
          : "Un vino calabrese DOC/IGT: un Cirò rosso per il tagliere, un rosato del Pollino per la ricetta.",
      ].join("\n");

  if (gastronomia === "finito_tagliere") {
    const nomeNormalizzato = normalizza(nomePulito);
    const salumi = pescaSchedaPino(
      catalogo,
      (prodotto) => RE_SALUME_SCHEDA_PINO.test(normalizza(prodotto.nome)),
      nomeEscluso,
      2
    );
    const formaggi = pescaSchedaPino(
      catalogo,
      (prodotto) => RE_FORMAGGIO_SCHEDA_PINO.test(normalizza(prodotto.nome)),
      nomeEscluso,
      3
    );
    const conserve = pescaSchedaPino(
      catalogo,
      (prodotto) => RE_CONSERVA_PRONTA.test(normalizza(prodotto.nome)),
      nomeEscluso,
      2
    );
    const miele = mieleSchedaPino(catalogo, nomeEscluso);
    const elencoSalumi =
      salumi.length > 0
        ? salumi.map((prodotto) => prodotto.nome).join(", ")
        : "Soppressata di Calabria DOP, Capocollo di Calabria DOP e salsiccia stagionata";
    const elencoFormaggi =
      formaggi.length > 0
        ? formaggi.map((prodotto) => prodotto.nome).join(", ")
        : "Pecorino del Pollino, Pecorino Crotonese DOP e Caciocavallo Silano DOP";
    const elencoConserve =
      conserve.length > 0
        ? conserve.map((prodotto) => prodotto.nome).join(", ")
        : "giardiniera sotto aceto, melanzane sott'olio e olive in salamoia";
    const mieleInTavola = miele
      ? miele.nome
      : "miele di castagno o di sulla delle colline calabresi";

    if (RE_SALUME_SCHEDA_PINO.test(nomeNormalizzato)) {
      return [
        `**«${nomePulito}» al centro del tagliere**`,
        "Taglialo sottile e lascialo qualche minuto fuori dal frigo: il grasso si scalda, il profumo si apre e il sapore diventa più dolce.",
        "**Il tagliere calabrese**",
        `- Formaggi: ${elencoFormaggi}, meglio se di due stagionature diverse.`,
        `- Sott'oli e giardiniera: ${elencoConserve}.`,
        `- Un cucchiaino di ${mieleInTavola}, o una confettura di cipolla: la dolcezza fa da ponte tra il salume e il formaggio.`,
        "- Pane casereccio tostato, di semola e con la crosta scura, e qualche oliva.",
        "**Come lo servo**",
        "Nel mezzo il salume, intorno i formaggi dal più fresco al più stagionato: si parte dal delicato, si chiude sul sapore più deciso e si torna al vino tra un assaggio e l'altro.",
        sezioneVino,
      ].join("\n\n");
    }

    if (RE_FORMAGGIO_SCHEDA_PINO.test(nomeNormalizzato)) {
      return [
        `**«${nomePulito}» in tagliere**`,
        "Portalo in tavola a temperatura ambiente, tagliato a scaglie non troppo sottili: così si sente la pasta e la nota che porta con sé, di latte, di erba o di legno.",
        "**Il tagliere calabrese**",
        `- Salumi: ${elencoSalumi}.`,
        `- ${mieleInTavola}: un cucchiaino sopra la scaglia, il contrasto che in Calabria si fa da sempre.`,
        "- Pane casereccio tostato e qualche oliva, per pulire il palato.",
        "**Al tagliere, e in cucina**",
        "Con i salumi, il miele e un buon calice di vino è perfetto così: ma si adatta benissimo anche ai primi piatti della tradizione calabrese, dove basta grattugiarlo o sbriciolarlo a fine cottura su una fileja, sui maccheroni al ferretto, sulle lagane e ceci o su un piatto di pasta al sugo, ed è quello che arricchisce e completa il piatto.",
        sezioneVino,
      ].join("\n\n");
    }

    // Il barattolo vale solo per una conserva: taralli, paté e prodotti da forno
    // si portano in tavola così come sono.
    const eConservaInBarattolo = RE_CONSERVA_PRONTA.test(nomeNormalizzato);
    return [
      `**«${nomePulito}» in tavola**`,
      eConservaInBarattolo
        ? "Apri il barattolo mezz'ora prima e portalo così com'è, con un filo di olio extravergine a crudo: la sapidità chiede pane, formaggio e un bicchiere di vino."
        : "Portalo in tavola così com'è, a temperatura ambiente e con del pane casereccio tostato accanto: si gusta da solo, senza cottura e senza condimenti che coprano il sapore.",
      "**Il tagliere calabrese**",
      `- Salumi: ${elencoSalumi}.`,
      `- Formaggi: ${elencoFormaggi}.`,
      `- Un cucchiaino di ${mieleInTavola}: la dolcezza smorza la sapidità e allunga il sorso.`,
      "- Pane casereccio tostato, di semola e con la crosta scura, e qualche oliva.",
      "**Come lo servo**",
      "Parti dal formaggio fresco, passa al salume, chiudi sulla conserva: ogni boccone chiama il sorso successivo, e il vino torna pulito.",
      sezioneVino,
    ].join("\n\n");
  }

  if (dolceDispensa) {
    const formaggi = pescaSchedaPino(
      catalogo,
      (prodotto) => RE_FORMAGGIO_SCHEDA_PINO.test(normalizza(prodotto.nome)),
      nomeEscluso,
      3
    );
    const elencoFormaggi =
      formaggi.length > 0
        ? formaggi.map((prodotto) => prodotto.nome).join(", ")
        : "Pecorino del Pollino, Pecorino Crotonese DOP e Caciocavallo Silano DOP";
    if (RE_MIELE_CONFETTURA.test(normalizza(nomePulito))) {
      return [
        `**«${nomePulito}» sulla tavola calabrese**`,
        "Un cucchiaio sopra una scaglia di formaggio stagionato, o sul pane tostato con la ricotta: è così che qui si apre il pasto, con il dolce che gira intorno al salato.",
        "**Con i formaggi calabresi**",
        `- ${elencoFormaggi}: la dolcezza contrasta la sapidità e la nota amara del formaggio.`,
        "- Pane casereccio tostato e noci, oppure una ricotta fresca.",
        "**A colazione**",
        "- Yogurt bianco, ricotta o pane tostato, in porzioni piccole: il miele resta il protagonista.",
        sezioneVino,
      ].join("\n\n");
    }
    return [
              `**«${nomePulito}» chiude la tavola**`,
        eLiquoreProdottoPino(nomePulito, categoriaReale)
          ? "In bicchierino piccolo, a temperatura ambiente o appena fresco: è il sorso che si beve in piedi, quando il pasto è finito e la conversazione continua."
          : "Si porta in tavola a fine pasto, al naturale, con i dolci secchi calabresi.",
      "**Come servirlo**",
      "- A fine pasto con i dolci secchi calabresi, oppure con un formaggio stagionato per chi cerca il contrasto salato.",
      sezioneVino,
    ].join("\n\n");
  }

  if (gastronomia === "condimento_spezia") {
    return [
      `**«${nomePulito}»: poche gocce, tutto il profumo**`,
      "In Calabria si dosa a occhio e si aggiunge all'ultimo, a crudo o appena spento il fuoco: il calore lungo porta via proprio quello che conta, il profumo.",
      "**Tre usi di casa**",
      "- A crudo su una bruschetta di pane casereccio tostato, con pomodoro maturo.",
      "- A fine cottura sulle 'mpacchiuse di patate, appena spente sul fuoco.",
      "- A crudo su una zuppa di fagioli bianchi di Rotonda o su verdure grigliate.",
      sezioneVino,
    ].join("\n\n");
  }

  if (gastronomia === "vino_abbinamento") {
    const tipo = tipologiaVinoPino(nomePulito, descrizioneReale);
    const abbinamento = ABBINAMENTI_VINO_PINO[tipo];
    const dalCatalogo = [
      ...pescaSchedaPino(
        catalogo,
        (prodotto) => RE_SALUME_SCHEDA_PINO.test(normalizza(prodotto.nome)),
        nomeEscluso,
        1
      ),
      ...pescaSchedaPino(
        catalogo,
        (prodotto) => RE_FORMAGGIO_SCHEDA_PINO.test(normalizza(prodotto.nome)),
        nomeEscluso,
        2
      ),
      ...pescaSchedaPino(
        catalogo,
        (prodotto) => RE_CONSERVA_PRONTA.test(normalizza(prodotto.nome)),
        nomeEscluso,
        1
      ),
    ].map((prodotto) => prodotto.nome);
    return [
      `**«${nomePulito}» in tavola**`,
      `- Servizio: ${abbinamento.servizio}.`,
      `- Abbinamenti naturali: ${abbinamento.abbinamenti}.`,
      "**Il piatto calabrese**",
      `- ${abbinamento.piatto}.`,
      dalCatalogo.length > 0 ? `- Dal catalogo: ${dalCatalogo.join(", ")}.` : "",
    ]
      .filter(Boolean)
      .join("\n\n");
  }

  const ricette = ricettePerProdotto(nomePulito);
  const ricetta = ricette[0] ?? cercaRicettaTradizionaleCalabrese(nomePulito, nomePulito);
  const bloccoRicetta = ricetta
    ? [
        `**La ricetta: ${ricetta.titolo}**`,
        `- *Ingredienti (4 persone):* ${ricetta.ingredienti.join(", ")}.`,
        `- *Preparazione:* ${ricetta.preparazione
          .map((passo, indice) => `${indice + 1}) ${passo}`)
          .join(" ")}`,
      ].join("\n")
    : [
        `**«${nomePulito}» in cucina**`,
        "Per questo la cucina calabrese non ha un piatto suo: scegli una preparazione della zona, con pochi ingredienti e niente aggiunte moderne.",
      ].join("\n");
  // Nota del sommelier della ricetta: accompagna il piatto con un vino
  // calabrese, poi la garanzia finale aggiunge la bottiglia reale del catalogo.
  const notaSommelier = ricetta ? `**Da sommelier**\n${ricetta.notaSommelier}` : "";
  return [bloccoRicetta, notaSommelier, sezioneVino].filter(Boolean).join("\n\n");
}
