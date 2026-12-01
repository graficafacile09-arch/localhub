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
  classificaProdottoGastronomiaPino,
  domandaProdottoPino,
} from "../lib/assistente/prodotti-pino.ts";
import {
  costruisciSystemPromptPino,
  dominioPromptPino,
  filtraStoricoPerDominio,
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
