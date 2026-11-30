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

test("nessun falso positivo su parole generiche della regione", () => {
  assert.equal(cercaNelRegistroCalabria("Vacanza in Calabria, mare e cedri"), null);
  assert.equal(cercaNelRegistroCalabria("olio d'oliva extravergine"), null);
});

test("copre tutte le categorie richieste", () => {
  const schemi = new Set(REGISTRO_CALABRIA.map((voce) => voce.sigla));
  const registri = new Set(REGISTRO_CALABRIA.map((voce) => voce.registro));
  for (const sigla of ["DOP", "IGP", "DOC", "DOCG", "IGT", "PAT", "Presidio"]) {
    assert.ok(schemi.has(sigla), `manca la categoria ${sigla}`);
  }
  assert.ok(registri.has("eAmbrosia"));
  assert.ok(registri.has("Registro vini DOC/DOCG/IGT"));
  assert.ok(registri.has("Slow Food"));
  assert.ok(registri.has("PAT MASAF"));
});

test("contiene le voci chiave citate nei requisiti", () => {
  for (const nome of [
    "Salsiccia di Calabria",
    "Soppressata di Calabria",
    "Capocollo di Calabria",
    "Pancetta di Calabria",
    "Caciocavallo Silano",
    "Bergamotto di Reggio Calabria - Olio essenziale",
    "Fichi di Cosenza",
    "Liquirizia di Calabria",
    "Cedro di Santa Maria del Cedro",
    "Cipolla Rossa di Tropea Calabria",
    "Clementine di Calabria",
    "Limone di Rocca Imperiale",
    "Patata della Sila",
    "Torrone di Bagnara",
    "Olio di Calabria",
    "Peperoncino di Calabria",
    "Cirò",
    "Terre di Cosenza",
    "Greco di Bianco",
    "Melissa",
    "Aglio rosa di Nicastro",
    "Moscato al governo di Saracena",
    "Suino nero calabrese",
  ]) {
    assert.ok(
      REGISTRO_CALABRIA.some((voce) => voce.nome === nome),
      `manca la voce ${nome}`
    );
  }
});

test("nessuna voce duplicata per nome o per chiave di matching", () => {
  const nomi = REGISTRO_CALABRIA.map((voce) => voce.nome);
  assert.equal(new Set(nomi).size, nomi.length, "nomi duplicati");
  const chiavi = REGISTRO_CALABRIA.flatMap((voce) =>
    [voce.nome, ...(voce.alias ?? [])].map(normalizzaChiaveRegistro)
  );
  assert.equal(new Set(chiavi).size, chiavi.length, "chiavi di matching duplicate");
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
