import { test } from "node:test";
import assert from "node:assert/strict";
import {
  bloccoVinoProdottoPino,
  ricettaFallbackPerVino,
  tipologiaVinoPino,
} from "../lib/assistente/prodotti-pino.ts";
import { selezionaProdottiSuggeritiPino } from "../lib/assistente/suggerimenti-catalogo.ts";
import { categoriaProdottoPino } from "../lib/assistente/prodotti-pino.ts";
import { ricettaCalabreseDiRiserva, estraiNomeProdottoPulito } from "../lib/assistente/suggerimenti-catalogo.ts";

test("peperoncino e spezie sono alimenti da cucinare, con ricetta dedicata", () => {
  assert.equal(categoriaProdottoPino("Peperoncino di Calabria IGP"), "alimento");
  assert.equal(categoriaProdottoPino("Crusco di Senise in polvere"), "alimento");
  const ricetta = ricettaCalabreseDiRiserva("Peperoncino di Calabria IGP");
  assert.match(ricetta, /La Ricetta/);
  assert.match(ricetta, /Spaghetti aglio, olio e Peperoncino di Calabria IGP/);
  assert.ok(!/frittata/i.test(ricetta), "peperoncino con frittata di cipolla");
});

test("la domanda intera non finisce mai tra gli ingredienti della ricetta", () => {
  const domanda = "Dammi una ricetta calabrese tradizionale con «Peperoncino di Calabria IGP» e consigliami il vino calabrese giusto da abbinare";
  const ricetta = ricettaCalabreseDiRiserva(domanda);
  const ingredienti = ricetta.split("\n").find((r) => /Ingredienti/.test(r)) ?? "";
  assert.match(ricetta, /Peperoncino di Calabria IGP/);
  assert.ok(!/dammi una ricetta/i.test(ricetta), "la domanda compare nella ricetta");
  assert.ok(!/consigliami/i.test(ricetta), "la domanda compare nella ricetta");
  assert.ok(!/dammi una ricetta/i.test(ingredienti));
});

test("estraiNomeProdottoPulito toglie i prefissi senza prodotto tra virgolette", () => {
  assert.equal(estraiNomeProdottoPulito("Dammi una ricetta con Pecorino del Pollino"), "Pecorino del Pollino");
  assert.equal(estraiNomeProdottoPulito("Come cucinare la cipolla bianca di Castrovillari?"), "cipolla bianca di Castrovillari");
});

const CATALOGO = [
  { nome: "Pecorino del Pollino", slug: "pecorino-pollino", categoria: "Formaggi" },
  { nome: "Soppressata di Calabria DOP", slug: "soppressata-dop", categoria: "Salumi" },
  { nome: "Montonico IGP Calabria 2023", slug: "montonico", categoria: "Vino" },
  { nome: "CIRÒ DOC Rosso Classico", slug: "ciro", categoria: "Vino" },
  { nome: "Moscato al governo di Saracena", slug: "moscato", categoria: "Vino" },
  { nome: "Piparelle di Villa San Giovanni", slug: "piparelle", categoria: "Dolci" },
];

test("tipologia del vino: bianco, rosato, rosso e dolce-passito", () => {
  assert.equal(tipologiaVinoPino("Montonico IGP Calabria 2023 (bianco)"), "bianco");
  assert.equal(tipologiaVinoPino("Terre di Cosenza DOC Pollino Rosato"), "rosato");
  assert.equal(tipologiaVinoPino("CIRÒ DOC Rosso Classico"), "rosso");
  assert.equal(tipologiaVinoPino("Moscato al governo di Saracena"), "dolce-passito");
});

test("ogni tipologia di vino ha un piatto proprio, mai la frittata di cipolla", () => {
  const casi = {
    "Montonico IGP Calabria 2023 (bianco)": "Linguine con alici di Scilla",
    "Terre di Cosenza DOC Pollino Rosato": "Polpette di melanzane calabresi",
    "CIRÒ DOC Rosso Classico": "Maccheroni al ferretto",
    "Moscato al governo di Saracena": "Abbinamento con dolci tipici calabresi",
  };
  for (const [vino, piatto] of Object.entries(casi)) {
    const testo = ricettaFallbackPerVino(vino, "", CATALOGO);
    assert.ok(testo.includes(piatto), `${vino}: manca il piatto ${piatto}`);
    assert.ok(!/frittata|cipolla bianca/i.test(testo), `${vino}: frittata di cipolla nel vino`);
  }
});

test("il paracadute vino linka solo cibi del catalogo, zero altri vini", () => {
  for (const vino of ["Montonico IGP Calabria 2023 (bianco)", "CIRÒ DOC Rosso Classico"]) {
    const testo = ricettaFallbackPerVino(vino, "", CATALOGO);
    assert.ok(!/\/prodotto\/(montonico|ciro|moscato)/.test(testo), `${vino}: vino consigliato`);
    assert.ok(/\/prodotto\/pecorino-pollino|\/prodotto\/soppressata-dop/.test(testo), `${vino}: nessun cibo`);
  }
});

test("il prompt del vino elenca il piatto della sua tipologia", () => {
  const blocco = bloccoVinoProdottoPino("CIRÒ DOC Rosso Classico");
  assert.match(blocco, /ROSSO/);
  assert.match(blocco, /Caciocavallo Silano|Capocollo/);
  assert.match(blocco, /DIVIETO ASSOLUTO/);
});

test("selezione prodotti per vino: zero vini suggeriti", () => {
  const scelti = selezionaProdottiSuggeritiPino(
    CATALOGO.map((c) => ({ ...c, negozio: null, prezzo: null })),
    "Montonico IGP Calabria 2023",
    3,
    "vino"
  ).map((p) => p.nome);
  assert.ok(scelti.every((n) => !/montonico|cir[oò]|moscato/i.test(n)), `vini suggeriti: ${scelti}`);
});
