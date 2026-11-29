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
