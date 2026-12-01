import { test } from "node:test";
import assert from "node:assert/strict";
import {
  richiestaTurismoOTerritorioPino,
  richiestaDegustazionePino,
  richiestaLocaliRistorazionePino,
  richiestaSpedizionePino,
  richiestaOfferteCatalogoPino,
  decidiDominioPino,
} from "../lib/assistente/routing-policy.ts";
import {
  bloccoGastronomiaProdottoPino,
  categoriaGastronomicaPino,
  categoriaProdottoPino,
  classificaProdottoGastronomiaPino,
  domandaProdottoPino,
  rispostaFallbackMielePino,
} from "../lib/assistente/prodotti-pino.ts";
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
  assert.match(REGOLA_DEGUSTAZIONE_PINO, /MAI RICETTE INVENTATE/);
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
  assert.match(blocco, /tagliere o una degustazione/);
  assert.match(blocco, /salumi, formaggi stagionati/);
  assert.doesNotMatch(blocco, /latticino fresco|ricotta fresca|miele di castagno/i);
  assert.match(domandaProdottoPino("Ricotta affumicata del Pollino", "Formaggi"), /tagliere|degustazione/i);
  assert.doesNotMatch(domandaProdottoPino("Ricotta affumicata del Pollino", "Formaggi"), /Dammi una ricetta/i);
});

test("sott'oli, giardiniera e pomodori secchi: conserve da tagliere, non cucinate", () => {
  for (const nome of ["Sott'oli di Calabria", "Giardiniera calabrese", "Pomodori secchi"]) {
    assert.equal(categoriaGastronomicaPino(nome), "finito_tagliere", nome);
    const blocco = bloccoGastronomiaProdottoPino(nome);
    assert.match(blocco, /<prodotto_finito_tagliere>/, nome);
    assert.match(blocco, /NON si cucina/, nome);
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
  assert.match(blocco, /Non confonderlo con il peperone intero/);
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
