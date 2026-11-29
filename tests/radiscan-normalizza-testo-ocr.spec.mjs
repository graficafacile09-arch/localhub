/**
 * RADICISCAN — RICONGIUNGIMENTO DELLE PAROLE SPEZZATE DALL'OCR
 *
 * Nessuna rete: la funzione è pura.
 */
import test from "node:test";
import assert from "node:assert/strict";

const { normalizzaNomeProdottoRadiciScan, normalizzaOggettoRisultatoRadiciScan } =
  await import("@/lib/radiscan/normalizza-testo-ocr");

test("ricongiunge Salsiccia spezzata da uno spazio", () => {
  assert.equal(
    normalizzaNomeProdottoRadiciScan("Sal siccia di Calabria DOP"),
    "Salsiccia di Calabria DOP"
  );
});

test("ricongiunge Soppressata sillabata con trattino", () => {
  assert.equal(
    normalizzaNomeProdottoRadiciScan("Soppres-sata di Calabria"),
    "Soppressata di Calabria"
  );
});

test("ricongiunge Caciocavallo spezzato da spazio", () => {
  assert.equal(
    normalizzaNomeProdottoRadiciScan("Cacioca vallo Silano"),
    "Caciocavallo Silano"
  );
});

test("ricostruisce parole con lettere saltate o doppie dall'OCR", () => {
  assert.equal(normalizzaNomeProdottoRadiciScan("Soppre ata di Calabria"), "Soppressata di Calabria");
  assert.equal(normalizzaNomeProdottoRadiciScan("Sal siccia"), "Salsiccia");
  assert.equal(normalizzaNomeProdottoRadiciScan("Salsic ia di Calabria DOP"), "Salsiccia di Calabria DOP");
  assert.equal(normalizzaNomeProdottoRadiciScan("Pan cet a"), "Pancetta");
});

test("lascia invariati i nomi già corretti e non tocca il resto del testo", () => {
  assert.equal(
    normalizzaNomeProdottoRadiciScan("Pecorino Crotonese DOP"),
    "Pecorino Crotonese DOP"
  );
});

test("riduce gli spazi multipli e i caratteri di controllo", () => {
  assert.equal(
    normalizzaNomeProdottoRadiciScan("  Sal   siccia\u0001  di Calabria "),
    "Salsiccia di Calabria"
  );
});

test("corregge le varianti OCR con lettere mancanti all'inizio del testo", () => {
  assert.equal(normalizzaNomeProdottoRadiciScan("sal iccia"), "Salsiccia");
  assert.equal(normalizzaNomeProdottoRadiciScan("sal iccia di Calabria DOP"), "Salsiccia di Calabria DOP");
  assert.equal(normalizzaNomeProdottoRadiciScan("soppre ata di Calabria"), "Soppressata di Calabria");
});

test("ricongiunge parole separate da spazi Unicode invisibili", () => {
  assert.equal(normalizzaNomeProdottoRadiciScan("sal\u00A0iccia"), "Salsiccia");
  assert.equal(normalizzaNomeProdottoRadiciScan("soppre\u200B ata"), "Soppressata");
  assert.equal(normalizzaNomeProdottoRadiciScan("Sal\uFEFFsiccia di Calabria"), "Salsiccia di Calabria");
  assert.equal(normalizzaNomeProdottoRadiciScan("Cacio\u2009cavallo Silano"), "Caciocavallo Silano");
  assert.equal(normalizzaNomeProdottoRadiciScan("N\u00A0duja"), "Nduja");
});

test("normalizza ogni campo testuale dello stato progressivo", () => {
  const stato = {
    riconoscimento: {
      prodotto: "Sal\u00A0siccia di Calabria DOP",
      produttore: "Salumificio Soppre ata",
      denominazioneProposta: "Salsiccia di Calabria",
      categoria: "salume",
      confidenza: 71,
    },
    documentale: {
      stato: "ok",
      messaggio: "Nessuna variante per Cacioca vallo",
      prove: [{ id: "p1", denominazione: "Soppre ata di Calabria", ente: "MASAF" }],
      lettura: { documenti: [{ id: "d1", titolo: "Disciplinare Sal siccia" }] },
    },
    web: {
      stato: "ok",
      motore: "tavily",
      messaggio: "Fonte su capo collo",
      fonti: [{ id: "f1", titolo: "Berga motto", dominio: "example.it" }],
    },
  };
  const pulito = normalizzaOggettoRisultatoRadiciScan(stato);
  assert.equal(pulito.riconoscimento.prodotto, "Salsiccia di Calabria DOP");
  assert.equal(pulito.riconoscimento.produttore, "Salumificio Soppressata");
  assert.equal(pulito.riconoscimento.confidenza, 71);
  assert.equal(pulito.documentale.messaggio, "Nessuna variante per Caciocavallo");
  assert.equal(pulito.documentale.prove[0].denominazione, "Soppressata di Calabria");
  assert.equal(pulito.documentale.lettura.documenti[0].titolo, "Disciplinare Salsiccia");
  // A metà frase la parola resta minuscola: non si inventano mai maiuscole.
  assert.equal(pulito.web.messaggio, "Fonte su capocollo");
  assert.equal(pulito.web.fonti[0].titolo, "Bergamotto");
  assert.equal(pulito.web.motore, "tavily");
  assert.equal(stato.riconoscimento.prodotto, "Sal\u00A0siccia di Calabria DOP");
});

test("non riscrive gli indirizzi: i link ufficiali restano validi", () => {
  const stato = {
    fonti: [
      {
        id: "f1",
        url: "https://www.salumitipiciitaliani.it/salumi-rari/77-soppressata-di-calabria-dop-bianca-dolce",
        urlUfficiale: "https://ec.europa.eu/eambrosia/salsiccia-di-calabria-dop",
        titolo: "Sal siccia di Calabria DOP",
      },
    ],
    allegato: "https://ec.europa.eu/soppressata-di-calabria-dop.pdf",
  };
  const pulito = normalizzaOggettoRisultatoRadiciScan(stato);
  assert.equal(pulito.fonti[0].url, stato.fonti[0].url);
  assert.equal(pulito.fonti[0].urlUfficiale, stato.fonti[0].urlUfficiale);
  assert.equal(pulito.allegato, stato.allegato);
  // Il titolo invece è testo letto e va ricongiunto.
  assert.equal(pulito.fonti[0].titolo, "Salsiccia di Calabria DOP");
});

test("normalizza ricorsivamente ogni stringa dell'esito senza mutarne l'originale", () => {
  const originale = {
    prodotto: "Sal siccia",
    spiegazione: "Il nome è soppre ata di Calabria",
    annidato: { lista: ["capo collo", 7, null] },
    testoOcr: "Sal siccia\nDOP",
  };
  const pulito = normalizzaOggettoRisultatoRadiciScan(originale);
  assert.equal(pulito.prodotto, "Salsiccia");
  assert.equal(pulito.spiegazione, "Il nome è soppressata di Calabria");
  assert.deepEqual(pulito.annidato.lista, ["Capocollo", 7, null]);
  assert.equal(pulito.testoOcr, "Salsiccia\nDOP");
  assert.equal(originale.prodotto, "Sal siccia");
});
