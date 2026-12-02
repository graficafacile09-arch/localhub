import { test } from "node:test";
import assert from "node:assert/strict";
import {
  canonicalizzaChipPino,
  isRichiestaChefSommelierOTerritorio,
  richiestaTurismoOTerritorioPino,
  richiestaDegustazionePino,
  richiestaLocaliRistorazionePino,
  richiestaSpedizionePino,
  richiestaOfferteCatalogoPino,
  decidiDominioPino,
  richiestaItinerarioGuidaPino,
  richiestaStagionalitaPino,
  strumentoTerritorioFilierePino,
} from "../lib/assistente/routing-policy.ts";
import {
  bloccoGastronomiaProdottoPino,
  categoriaGastronomicaPino,
  categoriaProdottoPino,
  classificaProdottoGastronomiaPino,
  domandaProdottoPino,
  rispostaDeterministicaSchedaProdottoPino,
  rispostaFallbackMielePino,
  tipologiaVinoPino,
} from "../lib/assistente/prodotti-pino.ts";
import { chatConAssistente } from "../lib/assistente/index.ts";
import {
  caricaSchedeVerificatePino,
  rispostaMemoriaProdottoPino,
  trovaSchedaVerificataPino,
} from "../lib/assistente/memoria-prodotti-pino.ts";
import { applicaLinkCatalogoInRisposta } from "../lib/assistente/auto-linker-testo.ts";
import {
  RICETTARIO_CALABRESE,
  cercaRicettaTradizionaleCalabrese,
  formattaRicetteIngredientePerPrompt,
  ricettaDedicataAlProdotto,
  ricettePerProdotto,
} from "../lib/assistente/ricettario-calabrese.ts";
import {
  costruisciSystemPromptPino,
  dominioPromptPino,
  filtraStoricoPerDominio,
  filtraStoricoPerProdotto,
  nomeProdottoDaDomandaScheda,
  REGOLA_DEGUSTAZIONE_PINO,
} from "../lib/assistente/prompt.ts";
import { estraiNomeProdottoPulito } from "../lib/assistente/suggerimenti-catalogo.ts";
import { cercaItinerarioNaturalisticoCalabrese } from "../lib/assistente/itinerari-calabresi.ts";
import { NOMI_MESI, meseCorrente } from "../lib/stagionalita/calendario.ts";
import { DIZIONARIO } from "../lib/i18n/dictionary.ts";
import { DIZIONARIO_FR } from "../lib/i18n/dictionary-fr.ts";
import { DIZIONARIO_DE } from "../lib/i18n/dictionary-de.ts";
import { DIZIONARIO_ES } from "../lib/i18n/dictionary-es.ts";

test("turismo: comuni calabresi con intento di visita vanno alla guida", () => {
  assert.equal(richiestaTurismoOTerritorioPino("voglio andare a castrovillari"), true);
  assert.equal(richiestaTurismoOTerritorioPino("cosa vedere a tropea"), true);
  assert.equal(richiestaTurismoOTerritorioPino("gita in Sila"), true);
});

test("turismo: una richiesta di cibo o acquisto resta fuori", () => {
  assert.equal(richiestaTurismoOTerritorioPino("ricetta con la cipolla rossa di tropea"), false);
  assert.equal(richiestaTurismoOTerritorioPino("dove compro il pecorino di castrovillari"), false);
});

test("turismo: il prompt per una visita non contiene Chef o Sommelier", () => {
  const dominio = dominioPromptPino("voglio andare a castrovillari");
  assert.equal(dominio, "turismo");
  const prompt = costruisciSystemPromptPino(dominio);
  assert.match(prompt, /GUIDA TURISTICA/);
  assert.doesNotMatch(prompt, /RUOLO CHEF|CHEF E SOMMELIER|Sommelier/);
});

test("degustazione: ricetta con formaggio o salume va al tagliere, non alla ricetta", () => {
  assert.equal(richiestaDegustazionePino("ricetta con un formaggio pecorino"), true);
  assert.equal(richiestaDegustazionePino("cosa posso fare con la soppressata"), true);
  assert.equal(richiestaDegustazionePino("ricetta con la cipolla rossa di tropea"), false);
  assert.match(REGOLA_DEGUSTAZIONE_PINO, /TAGLIERE, DEGUSTAZIONE E ABBINAMENTO/);
  assert.doesNotMatch(
    REGOLA_DEGUSTAZIONE_PINO,
    /non si cucin|mai cucinat|prodotto finito da tagliere|non un piatto|al naturale, mai/i
  );
});

test("ristorazione, logistica e offerte hanno un instradamento proprio", () => {
  assert.equal(richiestaLocaliRistorazionePino("dove mangiare a tropea, un ristorante"), true);
  assert.equal(richiestaSpedizionePino("quali sono i tempi di consegna del corriere"), true);
  assert.equal(richiestaOfferteCatalogoPino("quali offerte ci sono"), true);
  assert.equal(richiestaOfferteCatalogoPino("sconti sul miele"), true);
});

test("routing: un comune con intento di visita non finisce più senza dominio", () => {
  assert.deepEqual(decidiDominioPino("voglio andare a castrovillari"), {
    dominio: "attrazioni",
    motivo: "turismo_territorio",
  });
});

test("storico: i turni di ricetta non entrano in una domanda turistica", () => {
  const storico = [
    { role: "user", content: "ricetta con la cipolla rossa di tropea" },
    { role: "assistant", content: "Fileja con cipolla..." },
    { role: "user", content: "voglio andare a castrovillari" },
  ];
  const filtrato = filtraStoricoPerDominio(storico, "turismo");
  assert.equal(filtrato.length, 1);
  assert.equal(filtrato[0].content, "voglio andare a castrovillari");
});

test("scheda prodotto: Ricette e abbinamenti su un formaggio DOP non chiede una ricetta", () => {
  const domanda = domandaProdottoPino("Pecorino del Pollino PAT", "Formaggi");
  assert.equal(classificaProdottoGastronomiaPino("Pecorino del Pollino PAT", "Formaggi"), "finito");
  assert.match(domanda, /tagliere|degustazione/i);
  assert.doesNotMatch(domanda, /ricetta tradizionale|Dammi una ricetta/i);
});

test("scheda prodotto: Ricette e abbinamenti su un salume DOP non chiede una ricetta", () => {
  const domanda = domandaProdottoPino("Soppressata di Calabria DOP", "Salumi");
  assert.equal(classificaProdottoGastronomiaPino("Soppressata di Calabria DOP", "Salumi"), "finito");
  assert.match(domanda, /tagliere|degustazione/i);
  assert.doesNotMatch(domanda, /Dammi una ricetta/i);
});

test("scheda prodotto: Cipolla Rossa di Tropea IGP resta un ingrediente con ricetta tradizionale", () => {
  const domanda = domandaProdottoPino("Cipolla Rossa di Tropea IGP", "Ortaggi");
  assert.equal(classificaProdottoGastronomiaPino("Cipolla Rossa di Tropea IGP", "Ortaggi"), "cucina");
  assert.match(domanda, /Dammi una ricetta tradizionale calabrese/);
});

test("scheda prodotto: Fileja resta un ingrediente con ricetta tradizionale", () => {
  const domanda = domandaProdottoPino("Fileja calabrese", "Pasta");
  assert.equal(classificaProdottoGastronomiaPino("Fileja calabrese", "Pasta"), "cucina");
  assert.match(domanda, /Dammi una ricetta tradizionale calabrese/);
});

test("ricettario: almeno 105 ricette reali con ID unici e ripiene", () => {
  assert.ok(
    RICETTARIO_CALABRESE.length >= 105,
    `ricette trovate: ${RICETTARIO_CALABRESE.length}`
  );
  const ids = RICETTARIO_CALABRESE.map((ricetta) => ricetta.id);
  assert.equal(new Set(ids).size, ids.length, "ci sono ID duplicati nel ricettario");
  for (const ricetta of RICETTARIO_CALABRESE) {
    assert.match(ricetta.id, /^[a-z0-9-]+$/, `ID non valido: ${ricetta.id}`);
    assert.ok(ricetta.titolo.length > 3, `titolo mancante in ${ricetta.id}`);
    assert.ok(ricetta.ingredienti.length >= 3, `ingredienti scarsi in ${ricetta.id}`);
    assert.ok(ricetta.preparazione.length >= 2, `preparazione scarna in ${ricetta.id}`);
    assert.ok(ricetta.notaSommelier.length > 10, `nota sommelier mancante in ${ricetta.id}`);
    for (const ingrediente of ricetta.ingredienti) {
      assert.doesNotMatch(
        ingrediente,
        /[\u0400-\u04FF]/,
        `carattere cirillico in ${ricetta.id}: ${ingrediente}`
      );
    }
  }
});

test("ricettario: copre le filiere del catalogo", () => {
  const testi = RICETTARIO_CALABRESE.map((ricetta) =>
    [...ricetta.paroleChiaveIngrediente, ...ricetta.ingredienti, ricetta.titolo]
      .join(" ")
      .toLowerCase()
  );
  for (const parola of [
    "lenticchie di mormanno",
    "fagioli bianchi di rotonda",
    "felciata",
    "patata della sila",
    "cipolla rossa di tropea",
    "crusco",
    "nduja",
    "stocco",
  ]) {
    assert.ok(
      testi.some((testo) => testo.includes(parola)),
      `nessuna ricetta copre «${parola}»`
    );
  }
});

test("felciata di Morano: degustazione al naturale, mai stroncatura con le alici", () => {
  assert.equal(categoriaGastronomicaPino("Felciata di Morano"), "finito_tagliere");
  const blocco = bloccoGastronomiaProdottoPino("Felciata di Morano");
  assert.match(blocco, /<prodotto_finito_tagliere>/);
  assert.match(blocco, /pane casereccio caldo/);
  assert.match(blocco, /olio EVO/);
  assert.match(blocco, /miele di castagno o di sulla/);
  assert.doesNotMatch(blocco, /alici|pesce|acciughe/i);
  assert.doesNotMatch(blocco, /Dammi una ricetta tradizionale/);
  const ricette = ricettePerProdotto("Felciata di Morano");
  assert.ok(ricette.length >= 1, "la felciata deve avere almeno una modalità d'uso reale");
});

test("ricotta fresca: degustazione al naturale e ricette con ricotta, zero alici", () => {
  assert.equal(categoriaGastronomicaPino("Ricotta fresca"), "finito_tagliere");
  const blocco = bloccoGastronomiaProdottoPino("Ricotta fresca");
  assert.match(blocco, /<prodotto_finito_tagliere>/);
  assert.match(blocco, /pane casereccio caldo/);
  assert.match(blocco, /pepe nero/);
  assert.match(blocco, /miele di castagno o di sulla/);
  assert.match(blocco, /un utilizzo tradizionale reale con la ricotta fresca/);
  assert.doesNotMatch(blocco, /alici|pesce|acciughe/i);
  const ricette = ricettePerProdotto("Ricotta fresca").filter((ricetta) =>
    ricettaDedicataAlProdotto(ricetta, "Ricotta fresca")
  );
  assert.ok(ricette.length >= 1, "servono ricette reali con la ricotta fresca");
  for (const ricetta of ricette) {
    assert.match(
      [...ricetta.ingredienti, ...ricetta.paroleChiaveIngrediente].join(" ").toLowerCase(),
      /ricott/,
      `ricetta senza ricotta: ${ricetta.id}`
    );
  }
});

test("ricotta affumicata del Pollino: resta un prodotto finito da tagliere", () => {
  assert.equal(categoriaGastronomicaPino("Ricotta affumicata del Pollino"), "finito_tagliere");
  const blocco = bloccoGastronomiaProdottoPino("Ricotta affumicata del Pollino");
  assert.match(blocco, /<prodotto_finito_tagliere>/);
  // La ricotta affumicata è un latticino: si porta in tavola come un formaggio,
  // mai come una conserva da aprire.
  assert.match(blocco, /formaggio calabrese/);
  assert.match(blocco, /tagliere/i);
  assert.doesNotMatch(blocco, /barattol/i);
  assert.doesNotMatch(blocco, /non si cucina|prodotto da tagliere/i);
  assert.doesNotMatch(blocco, /latticino fresco|ricotta fresca/i);
  assert.match(domandaProdottoPino("Ricotta affumicata del Pollino", "Formaggi"), /tagliere|degustazione/i);
  assert.doesNotMatch(domandaProdottoPino("Ricotta affumicata del Pollino", "Formaggi"), /Dammi una ricetta/i);
});

test("sott'oli, giardiniera e pomodori secchi: conserve da tagliere, non cucinate", () => {
  for (const nome of ["Sott'oli di Calabria", "Giardiniera calabrese", "Pomodori secchi"]) {
    assert.equal(categoriaGastronomicaPino(nome), "finito_tagliere", nome);
    const blocco = bloccoGastronomiaProdottoPino(nome);
    assert.match(blocco, /<prodotto_finito_tagliere>/, nome);
    assert.match(blocco, /si porta in tavola così com'è|si gusta così com'è/, nome);
    assert.match(blocco, /tagliere/i, nome);
    assert.doesNotMatch(blocco, /non si cucina|NON si cucina|prodotto da tagliere/i, nome);
    assert.match(blocco, /soppressata o capocollo/, nome);
    assert.match(blocco, /formaggi stagionati/, nome);
    assert.match(blocco, /pane casereccio tostato/, nome);
    assert.match(blocco, /DOC\/IGT/, nome);
    assert.doesNotMatch(blocco, /Dammi una ricetta tradizionale/, nome);
  }
});

test("crusco di Senise in polvere: condimento a crudo, non ortaggio intero", () => {
  assert.equal(categoriaGastronomicaPino("Crusco di Senise in polvere"), "condimento_spezia");
  const blocco = bloccoGastronomiaProdottoPino("Crusco di Senise in polvere");
  assert.match(blocco, /<condimento_spezia>/);
  assert.match(blocco, /a crudo o a fine cottura/);
  assert.match(blocco, /pasta aglio, olio e crusco in polvere/);
  assert.match(blocco, /patate 'mpacchiuse o uova/);
  assert.match(blocco, /vellutate di legumi e baccalà/);
  assert.match(blocco, /Il peperone intero è un'altra cosa/);
  assert.doesNotMatch(blocco, /Dammi una ricetta tradizionale/);
});

test("lenticchia di Mormanno: ricette reali iniettate nel prompt", () => {
  assert.equal(categoriaGastronomicaPino("Lenticchia di Mormanno PAT"), "ingrediente_cucina");
  const ricette = ricettePerProdotto("Lenticchia di Mormanno PAT");
  assert.ok(ricette.length >= 2, `ricette trovate: ${ricette.length}`);
  for (const ricetta of ricette) {
    assert.ok(
      ricettaDedicataAlProdotto(ricetta, "Lenticchia di Mormanno PAT"),
      `ricetta non dedicata: ${ricetta.id}`
    );
    assert.match(
      [...ricetta.ingredienti, ...ricetta.paroleChiaveIngrediente].join(" ").toLowerCase(),
      /lenticchi/,
      `ricetta senza lenticchie: ${ricetta.id}`
    );
  }
  const blocco = bloccoGastronomiaProdottoPino("Lenticchia di Mormanno PAT");
  assert.match(blocco, /<ricette_prodotto>/);
  assert.match(blocco, /RICETTE REALI CON «Lenticchia di Mormanno PAT»/);
  assert.match(blocco, /lenticchie di Mormanno/i);
  assert.match(blocco, /OBBLIGO: ogni ricetta o piatto che proponi deve contenere/);
  assert.doesNotMatch(blocco, /alici|pesce/i);
});

test("formattazione ricette prodotto: il blocco impone l'ingrediente", () => {
  const blocco = formattaRicetteIngredientePerPrompt("Patata della Sila IGP", 2);
  assert.match(blocco, /<ricette_prodotto>/);
  assert.match(blocco, /Patata della Sila IGP/);
  assert.match(blocco, /OBBLIGO: ogni ricetta o piatto che proponi deve contenere «Patata della Sila IGP»/);
  assert.equal(formattaRicetteIngredientePerPrompt(""), "");
  assert.equal(formattaRicetteIngredientePerPrompt("prodotto inesistente xyz"), "");
});

for (const nomeMiele of ["Miele di Castagno del Pollino", "Miele di sulla del Pollino"]) {
  test(`${nomeMiele}: tagliere con formaggi e salumi, mai evasivo`, () => {
    assert.equal(classificaProdottoGastronomiaPino(nomeMiele), "finito");
    const domanda = domandaProdottoPino(nomeMiele);
    assert.match(domanda, /tagliere/i);
    assert.match(domanda, /formaggi/i);
    assert.match(domanda, /salumi/i);
    assert.doesNotMatch(domanda, /non so|non saprei/i);
    const blocco = bloccoGastronomiaProdottoPino(nomeMiele);
    assert.match(blocco, /<prodotto_finito_miele>/);
    assert.match(blocco, /Pecorino del Pollino/);
    assert.match(blocco, /Caciocavallo Silano/);
    assert.match(blocco, /Soppressata di Calabria DOP/);
    assert.match(blocco, /Capocollo di Calabria DOP/);
    assert.match(blocco, /Moscato al Governo di Saracena/);
    assert.match(blocco, /colazione|yogurt/i);
    assert.doesNotMatch(blocco, /non so|non saprei/i);
  });
}

test("miele: se il modello non risponde, il paracadute dà tagliere e vino, mai il messaggio generico", () => {
  const testo = rispostaFallbackMielePino("Miele di Castagno del Pollino", "Alimentari");
  assert.ok(testo);
  assert.match(testo, /Pecorino del Pollino|Caciocavallo Silano/);
  assert.match(testo, /Soppressata|Capocollo/);
  assert.match(testo, /Moscato al Governo di Saracena/);
  assert.doesNotMatch(testo, /Non riesco a rispondere/);
  assert.equal(rispostaFallbackMielePino("Cipolla Rossa di Tropea IGP", "Alimentari"), null);
});

test("cipolla rossa di Tropea IGP resta alimento e riceve la ricetta del ricettario", () => {
  assert.equal(categoriaProdottoPino("Cipolla Rossa di Tropea IGP", "Alimentari"), "alimento");
  const blocco = bloccoGastronomiaProdottoPino("Cipolla Rossa di Tropea IGP", "Alimentari");
  assert.match(blocco, /<ricette_prodotto>/);
  assert.match(blocco, /Tropea/);
});

test("scheda prodotto: la history di un altro prodotto non entra nel turno nuovo", () => {
  const domandaNuova = domandaProdottoPino("Stroncatura calabrese", "Alimentari");
  assert.equal(nomeProdottoDaDomandaScheda(domandaNuova), "Stroncatura calabrese");
  const storico = [
    { role: "user", content: domandaProdottoPino("Triglie fresche", "Alimentari") },
    { role: "assistant", content: "**1. La Ricetta: Triglie al forno con patate** con triglie e patate." },
    { role: "user", content: "un'altra ricetta" },
    { role: "assistant", content: "Triglie in guazzetto con pomodorini." },
    { role: "user", content: domandaNuova },
  ];
  const filtrato = filtraStoricoPerProdotto(storico, nomeProdottoDaDomandaScheda(domandaNuova));
  assert.equal(filtrato.length, 1);
  assert.equal(filtrato[0].content, domandaNuova);
  assert.doesNotMatch(filtrato.map((m) => m.content).join("\n"), /trigl/i);
  // Chat libera (nessun prodotto tra caporali): la history resta intatta.
  assert.deepEqual(filtraStoricoPerProdotto(storico, null), storico);
});

test("liquirizia di Calabria DOP: pasta e risotto con liquirizia e vino bianco, mai «non trovo ricette»", () => {
  const nome = "Liquirizia di Calabria DOP";
  assert.equal(categoriaProdottoPino(nome, "Alimentari"), "alimento");
  const titoli = ricettePerProdotto(nome).map((r) => r.titolo);
  assert.ok(titoli.some((t) => /tagliolini|fileja/i.test(t)));
  assert.ok(titoli.some((t) => /risotto/i.test(t)));
  for (const ricetta of ricettePerProdotto(nome)) {
    assert.match(ricetta.titolo, /liquirizia/i);
    assert.ok(ricetta.paroleChiaveIngrediente.includes("liquirizia"));
    assert.equal(ricetta.tipologiaVinoConsigliata, "bianco");
  }
  const ricetta = cercaRicettaTradizionaleCalabrese(domandaProdottoPino(nome, "Alimentari"), nome, []);
  assert.ok(ricetta && /liquirizia/i.test(ricetta.titolo));
  assert.match(ricetta.notaSommelier, /Montonico|Cirò Bianco/i);
  const blocco = bloccoGastronomiaProdottoPino(nome, "Alimentari");
  assert.match(blocco, /<ricette_prodotto>/);
  assert.match(blocco, /liquirizia/i);
  assert.doesNotMatch(blocco, /non trovo|non ho trovato|non so/i);
});

test("stroncatura calabrese: ricette reggine con alici e mollica tostata, zero triglie", () => {
  const nome = "Stroncatura calabrese";
  const ricette = ricettePerProdotto(nome);
  assert.ok(ricette.length >= 2);
  assert.ok(ricette.some((r) => /alici/i.test(r.titolo) && r.ingredienti.some((i) => /mollica|pane/i.test(i))));
  assert.ok(ricette.some((r) => /'nduja/i.test(r.titolo)));
  for (const ricetta of ricette) {
    assert.doesNotMatch([ricetta.titolo, ...ricetta.ingredienti].join(" "), /trigl/i);
  }
  const ricetta = cercaRicettaTradizionaleCalabrese(domandaProdottoPino(nome, "Alimentari"), nome, []);
  assert.match(ricetta.titolo, /stroncatura/i);
  assert.match(ricetta.titolo, /alici/i);
  const blocco = bloccoGastronomiaProdottoPino(nome, "Alimentari");
  assert.match(blocco, /alici/i);
  assert.doesNotMatch(blocco, /trigl/i);
});

test("fette di bottarga di tonno: primo e antipasto con bottarga, zero triglie", () => {
  const nome = "Fette di bottarga di tonno";
  const ricette = ricettePerProdotto(nome);
  assert.ok(ricette.length >= 2);
  assert.ok(ricette.some((r) => /fileja|spaghetti/i.test(r.titolo)));
  assert.ok(ricette.some((r) => /antipasto|fette/i.test(r.titolo)));
  for (const ricetta of ricette) {
    assert.match(ricetta.titolo, /bottarga/i);
    assert.doesNotMatch([ricetta.titolo, ...ricetta.ingredienti].join(" "), /trigl/i);
  }
  const blocco = bloccoGastronomiaProdottoPino(nome, "Alimentari");
  assert.match(blocco, /bottarga/i);
  assert.doesNotMatch(blocco, /trigl/i);
});
test("vini calabresi: scheda in sola degustazione con abbinamenti, mai ricette", () => {
  const casi = [
    ["CIRÒ DOC Rosso Classico Superiore Riserva \"0727\" Magnum 1,5 Litri", "rosso"],
    ["Montonico IGP Calabria 2023 (bianco)", "bianco"],
    ["Moscato al governo di Saracena", "dolce-passito"],
    ["Terre di Cosenza DOC Pollino Rosato", "rosato"],
    ["Terre di Cosenza DOC Verbicaro Rosso", "rosso"],
    ["Ferrocinto Marmellone Rosso", "rosso"],
  ];
  for (const [nome, tipologia] of casi) {
    assert.equal(categoriaGastronomicaPino(nome, "Vini", "Vino calabrese."), "vino_abbinamento");
    assert.equal(tipologiaVinoPino(nome), tipologia);
    const blocco = bloccoGastronomiaProdottoPino(nome, "Vini", "Vino calabrese.");
    assert.match(blocco, /<abbinamenti_vino>/);
    assert.match(blocco, /abbinamento gastronomico calabrese ideale/i);
    assert.doesNotMatch(blocco, /<ricette_prodotto>/);
    const domanda = domandaProdottoPino(nome, "Vini", "Vino calabrese.");
    assert.match(domanda, /abbinare/i);
    assert.doesNotMatch(domanda, /ricetta tradizionale calabrese con/i);
  }
  // Descrizione che elogia un tannino «dolce» non deve trasformare un rosso in passito.
  assert.equal(tipologiaVinoPino("Terre di Cosenza DOC Verbicaro Rosso", "Rosso dal tannino dolce."), "rosso");
  assert.equal(tipologiaVinoPino("Vino Magliocco Dolce"), "dolce-passito");
});

test("liquore di finocchietto: prodotto finito da servire, non ingrediente", () => {
  const nome = "Liquore di finocchietto selvatico";
  assert.notEqual(categoriaGastronomicaPino(nome, "Alimenti", "Liquore artigianale."), "ingrediente_cucina");
  assert.equal(categoriaGastronomicaPino(nome, "Alimenti", "Liquore artigianale."), "finito_dolce_dispensa");
  const blocco = bloccoGastronomiaProdottoPino(nome, "Alimenti");
  assert.match(blocco, /<prodotto_finito_dolce>/);
  assert.match(blocco, /liquore artigianale calabrese/i);
  assert.doesNotMatch(blocco, /<ricette_prodotto>/);
  assert.match(domandaProdottoPino(nome, "Alimenti"), /Come si serve al meglio/i);
});

test("taralli e cannaritoli: prodotti finiti da tagliere e dispensa, non ingredienti", () => {
  for (const nome of ["Taralli calabresi", "Cannaritoli di Castrovillari"]) {
    const gastronomia = categoriaGastronomicaPino(nome, "Alimentari", "Prodotto da forno tipico.");
    assert.notEqual(gastronomia, "ingrediente_cucina");
    const blocco = bloccoGastronomiaProdottoPino(nome, "Alimentari");
    assert.match(blocco, /<prodotto_finito/);
    assert.doesNotMatch(blocco, /<ricette_prodotto>/);
  }
});

test("oli: Olio di Calabria IGP è condimento, con usi da olio e non da peperoncino", () => {
  const nome = "Olio di Calabria IGP";
  assert.equal(categoriaGastronomicaPino(nome, "Alimentari", "Olio extravergine d'oliva."), "condimento_spezia");
  const blocco = bloccoGastronomiaProdottoPino(nome, "Alimentari");
  assert.match(blocco, /<condimento_spezia>/);
  assert.match(blocco, /olio extravergine d'oliva/i);
  assert.doesNotMatch(blocco, /crusco|peperone intero/i);
});

test("cedro, clementine e tartufo nero del Pollino: zero prodotti scoperti", () => {
  const casi = [
    ["Cedro di Santa Maria del Cedro DOP", "cedro"],
    ["Clementine di Calabria IGP", "clementine"],
    ["Tartufo  nero del Pollino", "tartufo"],
  ];
  for (const [nome, parola] of casi) {
    assert.equal(categoriaGastronomicaPino(nome, "Alimentari", "Prodotto tipico calabrese."), "ingrediente_cucina");
    const ricette = ricettePerProdotto(nome);
    assert.ok(ricette.length >= 1, `${nome} deve avere almeno una ricetta`);
    assert.ok(ricette.some((r) => r.paroleChiaveIngrediente.includes(parola)));
    const testo = formattaRicetteIngredientePerPrompt(nome);
    assert.ok(testo && testo.length > 0, `${nome} deve avere un blocco ricette non vuoto`);
    assert.match(testo, new RegExp(parola, "i"));
    assert.doesNotMatch(testo, /non trovo|non ho trovato/i);
  }
  const tartufo = ricettePerProdotto("Tartufo  nero del Pollino");
  assert.ok(tartufo.length >= 2);
  assert.ok(tartufo.some((r) => /tagliolini/i.test(r.titolo)));
  assert.ok(tartufo.some((r) => /risotto/i.test(r.titolo)));
});

test("prompt Pino: la quinta categoria vino_abbinamento è dichiarata al modello", () => {
  const prompt = costruisciSystemPromptPino("gastronomia");
  assert.match(prompt, /Le famiglie del prodotto/i);
  assert.match(prompt, /vino_abbinamento/);
});

test("Olive schiacciate: restano finito_tagliere senza ricette cucinate nel contesto", () => {
  const descrizione = "Olive schiacciate in stile calabrese, prodotto dimostrativo nella selezione delle eccellenze.";
  for (const nome of [
    "Olive schiacciate alla calabrese",
    "Olive condite",
    "Olive in salamoia",
    "Olive al peperoncino",
    "Paté di olive",
  ]) {
    assert.equal(categoriaGastronomicaPino(nome, "Conserve", descrizione), "finito_tagliere", nome);
  }
  const domanda = domandaProdottoPino("Olive schiacciate alla calabrese", "Conserve", descrizione);
  assert.match(domanda, /tagliere|degustazione/i);
  assert.match(domanda, /senza inventare ricette/i);
});

test("Conserve sott'olio, sott'aceto e salate: sempre finito_tagliere, mai cucinate", () => {
  const casi = [
    ["Giardiniera sotto aceto", "Conserve", "Verdure sott'aceto"],
    ["Giardiniera di verdure del Pollino", "Alimentari", "Verdure di stagione in agrodolce"],
    ["Melanzane nell'olio", "Alimentari", "Melanzane a fette conservate in olio"],
    ["Melanzane sott'olio del Pollino", "Alimentari", "Melanzane a fette conservate in olio"],
    ["Pomodori secchi sott'olio del Pollino", "Alimentari", "Pomodori essiccati e conservati in olio"],
    ["Filetti di Cipolla Bianca di Castrovillari D.E.C.O.", "Conserve", "Conserva artigianale a base di cipolla"],
    ["Pâté di olive nere", "Conserve", "Crema di olive"],
  ];
  for (const [nome, categoria, descrizione] of casi) {
    assert.equal(categoriaGastronomicaPino(nome, categoria, descrizione), "finito_tagliere", nome);
    const blocco = bloccoGastronomiaProdottoPino(nome, categoria, descrizione);
    assert.match(blocco, /si porta in tavola così com'è|si gusta così com'è/, nome);
    assert.doesNotMatch(blocco, /non si cucina|NON si cucina|prodotto da tagliere/i, nome);
    assert.match(blocco, /salumi/i, nome);
    assert.match(blocco, /formaggi/i, nome);
    const domanda = domandaProdottoPino(nome, categoria, descrizione);
    assert.match(domanda, /tagliere|degustazione/i, nome);
    assert.match(domanda, /senza inventare ricette/i, nome);
    const fallback = rispostaFallbackMielePino(nome, categoria);
    assert.ok(fallback, nome);
    assert.match(fallback, /tagliere/i, nome);
    assert.doesNotMatch(fallback, /non si cucina|prodotto da tagliere|non un piatto/i, nome);
    assert.match(fallback, /salumi|Soppressata|Capocollo/i, nome);
  }
});

test("Compattezza del prompt per una conserva: nessuna ricetta cucinata iniettata", () => {
  const blocco = bloccoGastronomiaProdottoPino("Giardiniera sotto aceto", "Conserve", "Verdure sott'aceto");
  assert.ok(blocco.length < 1200, `blocco troppo lungo: ${blocco.length}`);
  assert.doesNotMatch(blocco, /ingredienti|preparazione|dosi per/i);
});

// ── Risposta deterministica della scheda prodotto (zero modello) ─────────────

/** Catalogo minimo del turno: salumi, formaggi, due vini e il prodotto aperto. */
const CATALOGO_SCHEDA_PINO = [
  { nome: "Soppressata di Calabria DOP", slug: "soppressata-calabria-dop", categoria: "Salumi" },
  { nome: "Capocollo di Calabria DOP", slug: "capocollo-calabria-dop", categoria: "Salumi" },
  { nome: "Pecorino del Pollino", slug: "pecorino-pollino", categoria: "Formaggi" },
  { nome: "Caciocavallo Silano DOP", slug: "caciocavallo-silano-dop", categoria: "Formaggi" },
  {
    nome: "CIRÒ DOC Rosso Classico Superiore",
    slug: "ciro-doc-rosso",
    categoria: "Vini",
    descrizione: "Vino rosso calabrese.",
  },
  {
    nome: "Moscato al governo di Saracena",
    slug: "moscato-saracena",
    categoria: "Vini",
    descrizione: "Vino dolce passito.",
  },
  { nome: "Giardiniera sotto aceto", slug: "giardiniera-sotto-aceto", categoria: "Conserve" },
  { nome: "Melanzane sott'olio del Pollino", slug: "melanzane-sott-olio", categoria: "Conserve" },
  { nome: "Miele di Castagno del Pollino", slug: "miele-castagno-pollino", categoria: "Alimentari" },
];

test("scheda deterministica: Giardiniera sotto aceto è un tagliere, mai una ricetta", () => {
  const testo = rispostaDeterministicaSchedaProdottoPino(
    "Giardiniera sotto aceto",
    "Conserve",
    "Verdure sott'aceto",
    CATALOGO_SCHEDA_PINO
  );
  assert.match(testo, /«Giardiniera sotto aceto» in tavola/);
  assert.match(testo, /portalo così com'è/i);
  assert.match(testo, /Il tagliere calabrese/);
  assert.match(testo, /Soppressata di Calabria DOP/);
  assert.match(testo, /Pecorino del Pollino/);
  assert.match(testo, /pane casereccio tostato/i);
  assert.match(testo, /CIRÒ DOC Rosso Classico Superiore/);
  assert.match(testo, /16-18 °C/);
  // Il miele entra anche nel tagliere delle conserve.
  assert.match(testo, /Miele di Castagno del Pollino/);
  assert.match(testo, /Come lo servo/);
  assert.doesNotMatch(testo, /Ingredienti \(4 persone\)|Preparazione:/i);
});

test("scheda deterministica: Melanzane nell'olio vanno al tagliere, non in padella", () => {
  const testo = rispostaDeterministicaSchedaProdottoPino(
    "Melanzane nell'olio",
    "Alimentari",
    "Melanzane a fette conservate in olio",
    CATALOGO_SCHEDA_PINO
  );
  assert.match(testo, /Il tagliere calabrese/);
  assert.match(testo, /olio extravergine a crudo/i);
  assert.match(testo, /Il vino abbinato/);
  assert.doesNotMatch(testo, /Ingredienti \(4 persone\)|Preparazione:/i);
});

test("scheda deterministica: Miele con i formaggi calabresi e il Moscato", () => {
  const testo = rispostaDeterministicaSchedaProdottoPino(
    "Miele di Castagno del Pollino",
    "Alimentari",
    "",
    CATALOGO_SCHEDA_PINO
  );
  assert.match(testo, /«Miele di Castagno del Pollino» sulla tavola calabrese/);
  assert.match(testo, /Con i formaggi calabresi/);
  assert.match(testo, /Pecorino del Pollino/);
  assert.match(testo, /Moscato al governo di Saracena/);
  assert.match(testo, /10-12 °C/);
});

test("scheda deterministica: il salume apre il tagliere con formaggi, sott'oli e miele", () => {
  const testo = rispostaDeterministicaSchedaProdottoPino(
    "Soppressata di Calabria DOP",
    "Salumi",
    "",
    CATALOGO_SCHEDA_PINO
  );
  assert.match(testo, /«Soppressata di Calabria DOP» al centro del tagliere/);
  assert.match(testo, /Il tagliere calabrese/);
  assert.match(testo, /Pecorino del Pollino/);
  assert.match(testo, /Melanzane sott'olio del Pollino/);
  assert.match(testo, /Miele di Castagno del Pollino/);
  assert.match(testo, /confettura di cipolla/i);
  assert.match(testo, /pane casereccio tostato/i);
  assert.match(testo, /CIRÒ DOC Rosso Classico Superiore/);
});

test("scheda deterministica: il formaggio apre il tagliere e chiude i primi piatti", () => {
  const testo = rispostaDeterministicaSchedaProdottoPino(
    "Pecorino del Pollino",
    "Formaggi",
    "",
    CATALOGO_SCHEDA_PINO
  );
  assert.match(testo, /Il tagliere calabrese/);
  assert.match(testo, /Soppressata di Calabria DOP/);
  assert.match(testo, /Miele di Castagno del Pollino/);
  // Il tagliere resta il centro: salumi, miele e vino.
  assert.match(testo, /Con i salumi, il miele e un buon calice di vino è perfetto così/);
  assert.match(testo, /Il vino abbinato/);
  // E in cucina si adatta ai primi piatti, senza divieti.
  assert.match(testo, /grattugiarlo o sbriciolarlo a fine cottura/i);
  assert.match(testo, /fileja/i);
  assert.match(testo, /maccheroni al ferretto/i);
  assert.match(testo, /lagane e ceci/i);
  assert.match(testo, /arricchisce e completa il piatto/i);
  assert.doesNotMatch(
    testo,
    /poco e solo alla fine|non diventarne il protagonista|solo alla fine|da usare con misura/i
  );
});

test("scheda deterministica: nessuna frase robotica su «prodotto» e «cottura»", () => {
  const casi = [
    ["Giardiniera sotto aceto", "Conserve", "Verdure sott'aceto"],
    ["Soppressata di Calabria DOP", "Salumi", ""],
    ["Pecorino del Pollino", "Formaggi", ""],
    ["Miele di Castagno del Pollino", "Alimentari", ""],
    ["Olio extravergine di oliva del Pollino", "Alimentari", ""],
    ["CIRÒ DOC Rosso Classico Superiore", "Vini", ""],
    ["Fileja", "Alimentari", ""],
  ];
  for (const [nome, categoria, descrizione] of casi) {
    const testo = rispostaDeterministicaSchedaProdottoPino(
      nome,
      categoria,
      descrizione,
      CATALOGO_SCHEDA_PINO
    );
    assert.doesNotMatch(
      testo,
      /non si cucina|non va cucinat|non va trasformato in ricetta|prodotto finito da tagliere|prodotto da tagliere|mai cotto|non un piatto|non diventarne il protagonista|poco e solo alla fine|si degustano al naturale/i,
      nome
    );
    assert.ok(testo.length > 120, `${nome}: testo troppo corto`);
  }
});

test("scheda deterministica: un vino riceve servizio e piatto, mai una ricetta", () => {
  const testo = rispostaDeterministicaSchedaProdottoPino(
    "CIRÒ DOC Rosso Classico Superiore",
    "Vini",
    "Vino rosso calabrese.",
    CATALOGO_SCHEDA_PINO
  );
  assert.match(testo, /«CIRÒ DOC Rosso Classico Superiore» in tavola/);
  assert.match(testo, /Servizio: 16-18 °C/);
  assert.match(testo, /Il piatto calabrese/);
  assert.match(testo, /Soppressata di Calabria DOP/);
  assert.doesNotMatch(testo, /Ingredienti \(4 persone\)|Preparazione:/i);
});

test("scheda deterministica: i prodotti citati diventano link e card con l'auto-linker", () => {
  const testo = rispostaDeterministicaSchedaProdottoPino(
    "Giardiniera sotto aceto",
    "Conserve",
    "Verdure sott'aceto",
    CATALOGO_SCHEDA_PINO
  );
  // Nessun link cucito a mano: li crea il linker, che è anche quello che
  // restituisce i prodotti da mostrare nelle card cliccabili.
  assert.doesNotMatch(testo, /\]\(\/prodotto\//);
  const { testoArricchito, prodottiCollegati } = applicaLinkCatalogoInRisposta(
    testo,
    CATALOGO_SCHEDA_PINO,
    { slugEscluso: "giardiniera-sotto-aceto" }
  );
  assert.match(testoArricchito, /\[Soppressata di Calabria DOP\]\(\/prodotto\/soppressata-calabria-dop\)/);
  assert.match(testoArricchito, /\[Pecorino del Pollino\]\(\/prodotto\/pecorino-pollino\)/);
  const slugs = prodottiCollegati.map((p) => p.slug);
  assert.ok(slugs.includes("soppressata-calabria-dop"), String(slugs));
  assert.ok(slugs.includes("pecorino-pollino"), String(slugs));
  // Il prodotto aperto nella scheda non si auto-linka né diventa card.
  assert.ok(!slugs.includes("giardiniera-sotto-aceto"), String(slugs));
});

test("scheda deterministica: Liquirizia porta la ricetta del ricettario e il vino", () => {
  const nome = "Liquirizia di Calabria DOP";
  const testo = rispostaDeterministicaSchedaProdottoPino(nome, "Alimentari", "", CATALOGO_SCHEDA_PINO);
  const ricette = ricettePerProdotto(nome);
  assert.ok(ricette.length > 0, `ricette trovate: ${ricette.length}`);
  assert.ok(testo.includes(ricette[0].titolo), testo.slice(0, 120));
  assert.match(testo, /Ingredienti \(4 persone\)/);
  assert.match(testo, /Preparazione:/);
  assert.match(testo, /Il vino abbinato/);
});

test("scheda deterministica: Pasta e legumi, ricetta tradizionale e vino calabrese", () => {
  for (const nome of ["Fileja", "Fagioli bianchi di Rotonda"]) {
    const testo = rispostaDeterministicaSchedaProdottoPino(nome, "Alimentari", "", CATALOGO_SCHEDA_PINO);
    const ricette = ricettePerProdotto(nome);
    assert.ok(ricette.length > 0, `${nome}: ricette trovate ${ricette.length}`);
    assert.ok(testo.includes(ricette[0].titolo), `${nome}: ricetta assente`);
    assert.match(testo, /Ingredienti \(4 persone\)/, nome);
    assert.match(testo, /Il vino abbinato/, nome);
    assert.match(testo, /°C/, nome);
  }
});

test("scheda deterministica: senza catalogo restano i nomi della tradizione, mai un vino inventato", () => {
  const testo = rispostaDeterministicaSchedaProdottoPino("Giardiniera sotto aceto", "Conserve", "");
  assert.match(testo, /Soppressata di Calabria DOP/);
  assert.match(testo, /Pecorino del Pollino/);
  assert.match(testo, /Cirò/);
  assert.doesNotMatch(testo, /\/prodotto\//);
});

test("carciofini: conserva salata da tagliere, non ortaggio da cucinare", () => {
  assert.equal(categoriaGastronomicaPino("Carciofini di Calabria", "Conserve", ""), "finito_tagliere");
  assert.equal(categoriaGastronomicaPino("Carciofini sott'olio"), "finito_tagliere");
  assert.equal(categoriaGastronomicaPino("Carciofini"), "finito_tagliere");
  const bloccoCarciofini = bloccoGastronomiaProdottoPino("Carciofini");
  assert.match(bloccoCarciofini, /si gusta così com'è/);
  assert.match(bloccoCarciofini, /tagliere calabrese/i);
  assert.doesNotMatch(bloccoCarciofini, /non si cucina|prodotto da tagliere/i);
});

// ── Il turno della scheda non passa dal modello ─────────────────────────────

test("scheda prodotto: il pulsante Ricette e abbinamenti non interroga il modello", async () => {
  // Rete spenta: se il turno chiamasse Groq, la risposta cadrebbe nel paracadute
  // e perderebbe le sezioni deterministiche qui verificate.
  const fetchOriginale = globalThis.fetch;
  globalThis.fetch = async (url) => {
    throw new Error(`rete disattivata nei test Pino: ${String(url)}`);
  };
  try {
    const conserva = await chatConAssistente([
      { role: "user", content: domandaProdottoPino("Giardiniera sotto aceto", "Conserve", "Verdure sott'aceto") },
    ]);
    assert.match(conserva.risposta, /Il tagliere calabrese/);
    assert.match(conserva.risposta, /Come lo servo/);
    const vino = await chatConAssistente([
      {
        role: "user",
        content: domandaProdottoPino(
          'CIRÒ DOC Rosso Classico Superiore Riserva "0727" Magnum 1,5 Litri',
          "Vini",
          "Vino rosso."
        ),
      },
    ]);
    // Il Cirò del catalogo ha la scheda verificata in memoria (match esatto del
    // nome): la risposta parte da lì, senza definizione didascalica.
    assert.match(vino.risposta, /Come si gusta/);
    assert.match(vino.risposta, /Da tenere in tavola insieme/);
    assert.doesNotMatch(vino.risposta, /Che cos'è/);
    // Nome abbreviato, che non è quello del catalogo: niente match per
    // contenimento, resta la scheda deterministica del vino (servizio e piatto).
    const vinoBreve = await chatConAssistente([
      { role: "user", content: domandaProdottoPino("CIRÒ DOC Rosso Classico Superiore", "Vini", "Vino rosso.") },
    ]);
    assert.match(vinoBreve.risposta, /in tavola/);
    assert.match(vinoBreve.risposta, /Servizio: 16-18 °C/);
    assert.match(vinoBreve.risposta, /Il piatto calabrese/);
    assert.doesNotMatch(vinoBreve.risposta, /Che cos'è/);
  } finally {
    globalThis.fetch = fetchOriginale;
  }
});

// ── Memoria Gastronomica Verificata, prodotto per prodotto ───────────────────

const RE_FORMAGGIO_O_LATTICINO =
  /formagg|latticin|ricotta|pecorin|cacioricott|caprin|caciocavall|felciat/i;

test("memoria prodotti: ogni prodotto attivo ha una scheda verificata completa", async () => {
  const schede = await caricaSchedeVerificatePino();
  assert.ok(schede.size >= 100, `schede verificate: ${schede.size}`);
  for (const scheda of schede.values()) {
    assert.ok(scheda.naturaReale.trim().length > 20, `${scheda.nome}: natura reale assente`);
    assert.ok(scheda.comeSiGusta.trim().length > 80, `${scheda.nome}: come si gusta assente`);
    assert.doesNotMatch(
      scheda.comeSiGusta,
      /prodotto dimostrativo|eccellenza|ottimo con|ideale per ogni/i,
      `${scheda.nome}: frase da template`
    );
    assert.ok(
      scheda.abbinamentiConsigliati.prodotti.length > 0,
      `${scheda.nome}: nessun prodotto abbinato`
    );
  }
});

test("memoria prodotti: Cacioricotta del Pollino è un formaggio, zero barattolo", async () => {
  const scheda = await trovaSchedaVerificataPino("Cacioricotta del Pollino");
  assert.ok(scheda, "scheda verificata del Cacioricotta assente");
  assert.match(scheda.naturaReale, /formaggio/i);
  assert.doesNotMatch(scheda.comeSiGusta, /barattol|conserva sott'olio/i);
  const risposta = rispostaMemoriaProdottoPino(scheda, [
    { nome: "Pane Casereccio di Cerchiara", slug: "pane-casereccio-cerchiara" },
    { nome: "Terre di Cosenza DOC Pollino Rosso", slug: "pollino-rosso" },
  ]);
  assert.doesNotMatch(risposta, /barattol/i);
  assert.match(risposta, /formaggio/i);
  assert.match(risposta, /\[Pane Casereccio di Cerchiara\]\(\/prodotto\/pane-casereccio-cerchiara\)/);
  assert.match(risposta, /\[Terre di Cosenza DOC Pollino Rosso\]\(\/prodotto\/pollino-rosso\)/);
});

test("memoria prodotti: nessun formaggio o latticino parla di barattoli", async () => {
  const schede = await caricaSchedeVerificatePino();
  for (const scheda of schede.values()) {
    if (!RE_FORMAGGIO_O_LATTICINO.test(`${scheda.nome} ${scheda.naturaReale}`)) continue;
    assert.doesNotMatch(scheda.comeSiGusta, /barattol|apri il barattolo/i, scheda.nome);
  }
});

test("memoria prodotti: conserve, mieli, pasta e liquirizia hanno la scheda reale", async () => {
  const attese = new Map([
    ["Giardiniera di verdure del Pollino", /conserva.*agrodolce/i],
    ["Miele di Castagno del Pollino", /miele di castagno/i],
    ["Liquirizia di Calabria DOP", /liquirizia/i],
    ["Stroncatura calabrese", /pasta/i],
    ["Olive schiacciate alla calabrese", /conserva di olive/i],
  ]);
  for (const [nome, natura] of attese) {
    const scheda = await trovaSchedaVerificataPino(nome);
    assert.ok(scheda, `${nome}: scheda assente`);
    assert.match(scheda.naturaReale, natura, `${nome}: natura reale sbagliata`);
    assert.ok(scheda.abbinamentiConsigliati.prodotti.length > 0, `${nome}: abbinamenti assenti`);
  }
});

test("scheda Cacioricotta: la risposta arriva dalla memoria verificata, senza modello", async () => {
  const fetchOriginale = globalThis.fetch;
  globalThis.fetch = async (url) => {
    throw new Error(`rete disattivata nei test Pino: ${String(url)}`);
  };
  try {
    const risposta = await chatConAssistente([
      {
        role: "user",
        content: domandaProdottoPino(
          "Cacioricotta del Pollino",
          "Formaggi",
          "Formaggio di latte ovino e caprino della tradizione del Pollino."
        ),
      },
    ]);
    assert.doesNotMatch(risposta.risposta, /barattol/i);
    assert.doesNotMatch(risposta.risposta, /Apri il barattolo/i);
    assert.match(risposta.risposta, /Come si gusta/);
    assert.match(risposta.risposta, /formaggio/i);
  } finally {
    globalThis.fetch = fetchOriginale;
  }
});

// ── Chip in blu: percorso vivo, risposte vere dal ricettario/memoria ────────

const CHIP_RICETTA = "Qual è una ricetta tipica calabrese?";
const CHIP_STAGIONE = "Cosa c'è di stagione in Calabria questo mese?";
const CHIP_FILIERE = "Trova prodotti DOP o IGP e le loro filiere";
const CHIP_ITINERARIO = "Consigliami un itinerario tra borghi e sapori del Pollino";

async function senzaRete(fn) {
  const fetchOriginale = globalThis.fetch;
  globalThis.fetch = async (url) => {
    throw new Error(`rete disattivata nei test Pino: ${String(url)}`);
  };
  try {
    return await fn();
  } finally {
    globalThis.fetch = fetchOriginale;
  }
}

test("memoria prodotti: nessuna scheda inizia con la definizione «Che cos'è»", async () => {
  const schede = await caricaSchedeVerificatePino();
  assert.ok(schede.size > 0);
  for (const scheda of schede.values()) {
    const risposta = rispostaMemoriaProdottoPino(scheda, []);
    assert.doesNotMatch(risposta, /Che cos'è/, scheda.nome);
    assert.match(risposta, /^\*\*Come si gusta\*\*/, scheda.nome);
  }
});

test("memoria prodotti: il match è esatto, non più per sottostringa", async () => {
  assert.ok(await trovaSchedaVerificataPino("Cacioricotta del Pollino"));
  assert.equal(await trovaSchedaVerificataPino("formaggio"), null);
  assert.equal(await trovaSchedaVerificataPino("verdure"), null);
  assert.equal(await trovaSchedaVerificataPino("Cacioricotta del Pollino con miele"), null);
});

test("ingredienti da cucinare: ricetta completa dal ricettario, non la scheda memoria", async () => {
  const ingredienti = [
    "Fileja",
    "Lenticchia di Mormanno",
    "Cipolla Rossa di Tropea",
    "Liquirizia di Calabria DOP",
    "Tartufo nero",
  ];
  await senzaRete(async () => {
    for (const nome of ingredienti) {
      assert.equal(categoriaGastronomicaPino(nome, "Alimentari", ""), "ingrediente_cucina", nome);
      const attese = ricettePerProdotto(nome);
      assert.ok(attese.length > 0, `${nome}: nessuna ricetta nel ricettario`);
      const risposta = await chatConAssistente([
        { role: "user", content: domandaProdottoPino(nome, "Alimentari", "") },
      ]);
      assert.ok(
        risposta.risposta.includes(attese[0].titolo),
        `${nome}: attesa la ricetta «${attese[0].titolo}»`
      );
      assert.match(risposta.risposta, /Ingredienti \(4 persone\)/, nome);
      assert.match(risposta.risposta, /Preparazione:/, nome);
      assert.match(risposta.risposta, /Da sommelier/, nome);
      assert.match(risposta.risposta, /vino/i, nome);
      assert.doesNotMatch(risposta.risposta, /Che cos'è|Come si gusta/, nome);
    }
  });
});

test("prodotti da tagliere: scheda memoria con abbinamenti e vino, senza barattoli", async () => {
  const casi = [
    "Cacioricotta del Pollino",
    "Giardiniera di verdure del Pollino",
    "Soppressata di Calabria DOP",
  ];
  await senzaRete(async () => {
    for (const nome of casi) {
      const risposta = await chatConAssistente([
        { role: "user", content: domandaProdottoPino(nome, "Alimentari", "") },
      ]);
      const testo = risposta.risposta;
      assert.match(testo, /Come si gusta/, nome);
      assert.match(testo, /Da tenere in tavola insieme/, nome);
      assert.doesNotMatch(testo, /Che cos'è|Ingredienti \(4 persone\)/, nome);
      assert.doesNotMatch(testo, /barattol/i, nome);
    }
  });
  const formaggio = await senzaRete(() =>
    chatConAssistente([
      { role: "user", content: domandaProdottoPino("Cacioricotta del Pollino", "Alimentari", "") },
    ])
  );
  assert.match(formaggio.risposta, /Anche sui primi piatti/);
});

test("chip «Qual è una ricetta tipica calabrese»: non è un prodotto, esce la ricetta vera", async () => {
  assert.equal(estraiNomeProdottoPulito(CHIP_RICETTA), "");
  const iconica = cercaRicettaTradizionaleCalabrese("", "", []);
  assert.ok(iconica);
  const risposta = await senzaRete(() =>
    chatConAssistente([{ role: "user", content: CHIP_RICETTA }])
  );
  const testo = risposta.risposta;
  assert.ok(testo.includes(iconica.titolo), `attesa la ricetta «${iconica.titolo}»`);
  assert.match(testo, /Ingredienti \(4 pers/);
  assert.match(testo, /Preparazione:/);
  assert.doesNotMatch(testo, /Che cos'è|Non trovo risultati|Non ci sono ricette/i);
});

test("chip sulla stagionalità: calendario del mese corrente, mai «Non trovo risultati»", async () => {
  assert.equal(richiestaStagionalitaPino(CHIP_STAGIONE), true);
  const risposta = await senzaRete(() =>
    chatConAssistente([{ role: "user", content: CHIP_STAGIONE }])
  );
  const testo = risposta.risposta;
  assert.equal(risposta.motivoUscita, "stagionalita");
  // Il calendario è quello del mese in cui gira il test, non un mese fisso.
  assert.match(testo, new RegExp(NOMI_MESI[meseCorrente() - 1], "i"));
  assert.match(testo, /\[stagionalità\]\(\/stagionalita\)/i);
  assert.match(testo, /si raccoglie, si lavora o si stagiona/i);
  assert.match(testo, /\*\*[^*]+\*\*/);
  assert.doesNotMatch(testo, /Non trovo risultati|Nessun prodotto/i);
});

test("chip su DOP/IGP: ricerca le filiere, non una ricetta", async () => {
  assert.equal(strumentoTerritorioFilierePino(CHIP_FILIERE), "searchFiliere");
  const risposta = await senzaRete(() =>
    chatConAssistente([{ role: "user", content: CHIP_FILIERE }])
  );
  const testo = risposta.risposta;
  assert.match(testo, /filier/i);
  assert.doesNotMatch(testo, /Ingredienti \(4 persone\)|Non trovo risultati/i);
});

test("chip sull'itinerario del Pollino: guida territoriale con tappe reali, non prosa generica", async () => {
  assert.equal(richiestaItinerarioGuidaPino(CHIP_ITINERARIO), true);
  assert.equal(decidiDominioPino(CHIP_ITINERARIO)?.dominio, "attrazioni");
  const atteso = cercaItinerarioNaturalisticoCalabrese(CHIP_ITINERARIO);
  assert.equal(atteso?.id, "anello-borghi-pollino");
  const risposta = await senzaRete(() =>
    chatConAssistente([{ role: "user", content: CHIP_ITINERARIO }])
  );
  const testo = risposta.risposta;
  assert.equal(risposta.motivoUscita, "chef_territorio_ai");
  assert.ok(testo.includes(atteso.titolo), `atteso l'itinerario «${atteso.titolo}»`);
  assert.match(testo, /Tappe dell'itinerario/);
  assert.match(testo, /Castrovillari/);
  assert.match(testo, /Mormanno/);
  assert.match(testo, /\/territorio\/pollino/);
  assert.doesNotMatch(testo, /Non trovo risultati|Ingredienti \(4 persone\)/i);
});

// ── Chip blu tradotte: stessa lingua dell'utente, stesso percorso veloce ──

const CHIP_ITALIANE = [CHIP_RICETTA, CHIP_STAGIONE, CHIP_FILIERE, CHIP_ITINERARIO];

/** Le quattro chip come le mostra la chat nelle lingue attive. */
const CHIP_TRADOTTE = {
  en: [
    "What's a typical Calabrian recipe?",
    "What's in season in Calabria this month?",
    "Find DOP or IGP products and their supply chains",
    "Recommend an itinerary through the villages and flavours of Pollino",
  ],
  fr: [
    "Quelle est une recette typique de Calabre ?",
    "Qu'est-ce qui est de saison en Calabre ce mois-ci ?",
    "Trouve des produits DOP ou IGP et leurs filières",
    "Conseille-moi un itinéraire entre villages et saveurs du Pollino",
  ],
  de: [
    "Was ist ein typisches kalabrisches Rezept?",
    "Was ist diesen Monat in Kalabrien in Saison?",
    "Finde DOP- oder IGP-Produkte und ihre Lieferketten",
    "Empfiehl mir eine Route durch Dörfer und Aromen des Pollino",
  ],
  es: [
    "¿Cuál es una receta típica calabresa?",
    "¿Qué está de temporada en Calabria este mes?",
    "Encuentra productos DOP o IGP y sus cadenas de valor",
    "Recomiéndame un itinerario entre pueblos y sabores del Pollino",
  ],
};

test("chip tradotte: tutte e quattro sono nei dizionari di en, fr, de ed es", () => {
  const dizionari = {
    en: DIZIONARIO,
    fr: DIZIONARIO_FR,
    de: DIZIONARIO_DE,
    es: DIZIONARIO_ES,
  };
  for (const [lingua, testi] of Object.entries(CHIP_TRADOTTE)) {
    assert.equal(testi.length, CHIP_ITALIANE.length, lingua);
    testi.forEach((testo, indice) => {
      const italiano = CHIP_ITALIANE[indice];
      assert.equal(dizionari[lingua][italiano], testo, `${lingua}: chip ${indice + 1}`);
      assert.notEqual(testo, italiano, `${lingua}: chip ${indice + 1} non tradotta`);
    });
  }
});

test("chip tradotte: tornano alla formulazione italiana canonica", () => {
  for (const [lingua, testi] of Object.entries(CHIP_TRADOTTE)) {
    testi.forEach((testo, indice) => {
      assert.equal(
        canonicalizzaChipPino(testo),
        CHIP_ITALIANE[indice],
        `${lingua}: chip ${indice + 1}`
      );
    });
  }
  // Una domanda che non è una chip resta com'è: nessun testo viene riscritto.
  assert.equal(canonicalizzaChipPino(CHIP_ITALIANE[1]), CHIP_ITALIANE[1]);
  assert.equal(
    canonicalizzaChipPino("Che tempo fa a Cosenza questo fine settimana?"),
    "Che tempo fa a Cosenza questo fine settimana?"
  );
});

test("chip tradotte: attivano gli stessi predicati deterministici dell'italiano", () => {
  for (const [lingua, testi] of Object.entries(CHIP_TRADOTTE)) {
    assert.equal(richiestaStagionalitaPino(testi[1]), true, `${lingua}: stagionalità`);
    assert.equal(strumentoTerritorioFilierePino(testi[2]), "searchFiliere", `${lingua}: filiere`);
    assert.equal(richiestaItinerarioGuidaPino(testi[3]), true, `${lingua}: itinerario`);
    assert.equal(decidiDominioPino(testi[3])?.dominio, "attrazioni", `${lingua}: dominio`);
    assert.equal(
      cercaItinerarioNaturalisticoCalabrese(canonicalizzaChipPino(testi[3]))?.id,
      "anello-borghi-pollino",
      `${lingua}: itinerario reale`
    );
    assert.equal(
      isRichiestaChefSommelierOTerritorio(testi[0]),
      true,
      `${lingua}: corsia Chef`
    );
  }
});

test("chip tradotte: risposta deterministica identica a quella italiana", async () => {
  const iconica = cercaRicettaTradizionaleCalabrese("", "", []);
  assert.ok(iconica);
  const itinerarioAtteso = cercaItinerarioNaturalisticoCalabrese(CHIP_ITINERARIO);
  assert.ok(itinerarioAtteso);
  for (const [lingua, testi] of Object.entries(CHIP_TRADOTTE)) {
    // Ricetta tipica: la ricetta iconica del ricettario, non una scheda prodotto.
    const ricetta = await senzaRete(() =>
      chatConAssistente([{ role: "user", content: testi[0] }])
    );
    assert.ok(ricetta.risposta.includes(iconica.titolo), `${lingua}: ricetta «${iconica.titolo}»`);
    assert.match(ricetta.risposta, /Ingredienti \(4 pers/, `${lingua}: ingredienti`);
    assert.doesNotMatch(
      ricetta.risposta,
      /Che cos'è|Non trovo risultati|Non ci sono ricette/i,
      `${lingua}: ricetta deterministica`
    );

    // Stagionalità: calendario del mese corrente, mai «Non trovo risultati».
    const stagione = await senzaRete(() =>
      chatConAssistente([{ role: "user", content: testi[1] }])
    );
    assert.equal(stagione.motivoUscita, "stagionalita", `${lingua}: motivo stagionalità`);
    assert.match(
      stagione.risposta,
      new RegExp(NOMI_MESI[meseCorrente() - 1], "i"),
      `${lingua}: mese corrente`
    );
    assert.match(
      stagione.risposta,
      /si raccoglie, si lavora o si stagiona/i,
      `${lingua}: calendario`
    );
    assert.doesNotMatch(
      stagione.risposta,
      /Non trovo risultati|Nessun prodotto/i,
      `${lingua}: stagionalità deterministica`
    );

    // Filiere DOP/IGP: dati statici delle filiere, non una ricetta.
    const filiere = await senzaRete(() =>
      chatConAssistente([{ role: "user", content: testi[2] }])
    );
    assert.match(filiere.risposta, /filier/i, `${lingua}: filiere`);
    assert.doesNotMatch(
      filiere.risposta,
      /Ingredienti \(4 persone\)|Non trovo risultati/i,
      `${lingua}: niente ricetta sulle filiere`
    );

    // Itinerario del Pollino: guida reale con tappe, non prosa generica.
    const itinerario = await senzaRete(() =>
      chatConAssistente([{ role: "user", content: testi[3] }])
    );
    assert.equal(
      itinerario.motivoUscita,
      "chef_territorio_ai",
      `${lingua}: motivo itinerario`
    );
    assert.ok(
      itinerario.risposta.includes(itinerarioAtteso.titolo),
      `${lingua}: itinerario «${itinerarioAtteso.titolo}»`
    );
    assert.match(itinerario.risposta, /Tappe dell'itinerario/, `${lingua}: tappe`);
    assert.doesNotMatch(
      itinerario.risposta,
      /Non trovo risultati|Ingredienti \(4 persone\)/i,
      `${lingua}: itinerario deterministico`
    );
  }
});
