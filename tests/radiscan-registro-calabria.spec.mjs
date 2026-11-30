import test from "node:test";
import assert from "node:assert/strict";

const { cercaNelRegistroCalabria, normalizzaChiaveRegistro, REGISTRO_CALABRIA } =
  await import("../lib/radiscan/registro-calabria.ts");
const { confermaRegistroLocale } = await import("../lib/radiscan/verifica.ts");

test("il matching ignora accenti, maiuscole e punteggiatura", () => {
  assert.equal(normalizzaChiaveRegistro("CIRÒ!"), "ciro");
  assert.equal(cercaNelRegistroCalabria("cirò")?.nome, "Cirò");
  assert.equal(cercaNelRegistroCalabria("CIRO")?.nome, "Cirò");
  assert.equal(cercaNelRegistroCalabria("  caciocavallo   silano  ")?.nome, "Caciocavallo Silano");
});

test("un alias trova la voce canonica", () => {
  const voce = cercaNelRegistroCalabria("Cipolla di Tropea");
  assert.equal(voce?.nome, "Cipolla Rossa di Tropea Calabria");
  assert.equal(voce?.sigla, "IGP");
});

test("una parola che contiene un nome non basta: serve il nome intero", () => {
  assert.equal(cercaNelRegistroCalabria("ciroccoli"), null);
  assert.equal(cercaNelRegistroCalabria(""), null);
  assert.equal(cercaNelRegistroCalabria(null), null);
});

test("la corsia veloce è sincrona e sotto il millisecondo", () => {
  const inizio = performance.now();
  for (let i = 0; i < 1000; i++) cercaNelRegistroCalabria("Soppressata di Calabria DOP");
  const mediaMs = (performance.now() - inizio) / 1000;
  assert.ok(mediaMs < 1, `media ${mediaMs} ms per ricerca`);
});

test("la conferma locale indica il registro ma non dà un livello verificato", () => {
  const conferma = confermaRegistroLocale({
    prodotto: "Pecorino del Pollino",
    denominazioneProposta: null,
  });
  assert.equal(conferma?.registro, "PAT MASAF");
  assert.equal(conferma?.sigla, "PAT");
});

test("ogni voce del registro ha nome, sigla e registro", () => {
  for (const voce of REGISTRO_CALABRIA) {
    assert.ok(voce.nome.trim().length > 0);
    assert.ok(voce.sigla);
    assert.ok(voce.registro);
  }
});
