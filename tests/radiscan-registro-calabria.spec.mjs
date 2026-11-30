import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const {
  cercaNelRegistroCalabria,
  cercaDicituraCertificazione,
  normalizzaChiaveRegistro,
  REGISTRO_CALABRIA,
} = await import("../lib/radiscan/registro-calabria.ts");
const { confermaRegistroLocale } = await import("../lib/radiscan/verifica.ts");
const { emblemaCertificazione, normalizzaSiglaCertificazione } = await import(
  "../lib/radiscan/loghi-certificazione.ts"
);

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

test("le denominazioni eAmbrosia portano il codice ufficiale del file number", () => {
  const attesi = {
    "Salsiccia di Calabria": "PDO-IT-1568",
    "Soppressata di Calabria": "PDO-IT-1569",
    "Capocollo di Calabria": "PDO-IT-1570",
    "Pancetta di Calabria": "PDO-IT-1567",
    "Caciocavallo Silano": "PDO-IT-0003",
  };
  for (const [nome, codice] of Object.entries(attesi)) {
    assert.equal(cercaNelRegistroCalabria(nome)?.codiceEAmbrosia, codice, nome);
  }

  // Un codice presente deve avere forma verosimile; l'assenza resta ammessa
  // per le voci non confermate su eAmbrosia (vini, Olio Alto Crotonese, PAT).
  for (const voce of REGISTRO_CALABRIA) {
    if (voce.codiceEAmbrosia === undefined) continue;
    assert.match(voce.codiceEAmbrosia, /^(PDO|PGI|TSG)-IT-\d{4,5}$/, voce.nome);
  }
});

test("riconosce gli alias d'etichetta di Slow Food, PAT e vini", () => {
  const casi = [
    ["Aglio di Nicastro", "Aglio rosa di Nicastro", "Presidio"],
    ["Aglio rosa", "Aglio rosa di Nicastro", "Presidio"],
    ["Moscato di Saracena", "Moscato al governo di Saracena", "Presidio"],
    ["Piparelle Villa San Giovanni", "Piparelle di Villa San Giovanni", "Presidio"],
    ["Melanzana violetta", "Melanzana violetta di Longobardi", "Presidio"],
    ["Pomodorino siccagno", "Pomodorino siccagno di Zagarise", "Presidio"],
    ["Fagioli Pappaluni", "Fagioli Pappaluni d'Aspromonte", "Presidio"],
    ["'Nduja di Spilinga", "'Nduja di Spilinga", "PAT"],
    ["Nduja", "'Nduja di Spilinga", "PAT"],
    ["Pecorino del Pollino", "Pecorino del Pollino", "PAT"],
    ["Caciocavallo Cimina", "Caciocavallo di Ciminà", "PAT"],
    ["Cacioricotta del Pollino", "Cacioricotta del Pollino", "PAT"],
    ["Butirro della Sila", "Butirro della Sila", "PAT"],
    ["Fileja", "Fileja", "PAT"],
    ["Pitta 'mpigliata", "Pitta 'mpigliata", "PAT"],
    ["Ciotaredda", "Ciotaredda", "PAT"],
    ["Stocco di Mammola", "Stocco di Mammola", "PAT"],
    ["Peperone crusco di Senise", "Peperone crusco di Senise", "PAT"],
    ["Terre di Cosenza", "Terre di Cosenza", "DOC"],
    ["Cirò Classico", "Cirò Classico", "DOCG"],
    ["Val di Neto", "Val di Neto", "IGT"],
  ];
  for (const [testo, nome, sigla] of casi) {
    const voce = cercaNelRegistroCalabria(testo);
    assert.equal(voce?.nome, nome, `alias non risolto: ${testo}`);
    assert.equal(voce?.sigla, sigla, `sigla errata per ${testo}`);
  }
});

test("cerca combinando prodotto, denominazione, certificazioni e testo OCR", () => {
  assert.equal(
    cercaNelRegistroCalabria({
      prodotto: "Insaccato artigianale",
      denominazioneProposta: "'Nduja di Spilinga",
    })?.sigla,
    "PAT"
  );
  assert.equal(
    cercaNelRegistroCalabria({
      prodotto: "Confettura",
      certificazioni: ["Presidio Slow Food — Aglio di Nicastro"],
    })?.nome,
    "Aglio rosa di Nicastro"
  );
  assert.equal(
    cercaNelRegistroCalabria({
      prodotto: "Formaggio",
      testoOcr: "INGREDIENTI: latte, sale\nDENOMINAZIONE: pecorino del pollino",
    })?.sigla,
    "PAT"
  );
  // Il nome prodotto ha priorità sulle diciture generiche del resto del testo.
  assert.equal(
    cercaNelRegistroCalabria({
      prodotto: "Salsiccia di Calabria",
      testoOcr: "Prodotto Agroalimentare Tradizionale",
    })?.sigla,
    "DOP"
  );
});

test("riconosce le diciture generiche lette in etichetta", () => {
  assert.equal(cercaDicituraCertificazione("Presidio Slow Food"), "PRESIDIO");
  assert.equal(cercaDicituraCertificazione("Prodotto Agroalimentare Tradizionale"), "PAT");
  assert.equal(cercaDicituraCertificazione("PAT"), "PAT");
  assert.equal(cercaDicituraCertificazione("Agricoltura Biologica"), "BIO");
  assert.equal(cercaDicituraCertificazione("BIO"), "BIO");
  assert.equal(cercaDicituraCertificazione("De.Co."), "DECO");
  assert.equal(cercaDicituraCertificazione("Denominazione Comunale"), "DECO");
  assert.equal(cercaDicituraCertificazione("prodotto biodinamico"), null);
  assert.equal(cercaDicituraCertificazione("Biosfera"), null);
});

test("ogni certificazione ha un logo ufficiale o un sigillo", () => {
  const conLogo = ["DOP", "IGP", "IGT", "BIO", "PAT", "PRESIDIO"];
  for (const sigla of conLogo) {
    const emblema = emblemaCertificazione(sigla);
    assert.equal(emblema?.tipo, "logo", `manca il logo per ${sigla}`);
    assert.match(emblema.src, /^\/loghi\/.+\.(png|svg)$/);
    assert.ok(
      fs.existsSync(new URL(`../public${emblema.src}`, import.meta.url)),
      `file logo assente: ${emblema.src}`
    );
  }

  const conSigillo = ["DOC", "DOCG", "STG", "DECO"];
  for (const sigla of conSigillo) {
    const emblema = emblemaCertificazione(sigla);
    assert.equal(emblema?.tipo, "sigillo", `manca il sigillo per ${sigla}`);
    assert.equal(emblema.sigla, sigla);
    assert.match(emblema.colore, /^#[0-9a-f]{6}$/i);
    assert.match(emblema.oro, /^#[0-9a-f]{6}$/i);
    assert.ok(emblema.etichetta.length > 3);
  }

  // DOC/DOCG bordeaux, De.Co. blu, STG azzurro.
  assert.equal(emblemaCertificazione("DOC")?.colore, "#7b1f2b");
  assert.equal(emblemaCertificazione("DOCG")?.colore, "#6b1723");
  assert.equal(emblemaCertificazione("DECO")?.colore, "#1e3a8a");
  assert.equal(emblemaCertificazione("STG")?.colore, "#0e7490");
});

test("normalizza le varianti di sigla usate dai dati", () => {
  assert.equal(normalizzaSiglaCertificazione("SLOW_FOOD"), "PRESIDIO");
  assert.equal(normalizzaSiglaCertificazione("Slow Food"), "PRESIDIO");
  assert.equal(normalizzaSiglaCertificazione("Presidio"), "PRESIDIO");
  assert.equal(normalizzaSiglaCertificazione("De.Co."), "DECO");
  assert.equal(normalizzaSiglaCertificazione("Denominazione Comunale"), "DECO");
  assert.equal(normalizzaSiglaCertificazione("PDO"), "DOP");
  assert.equal(normalizzaSiglaCertificazione("PGI"), "IGP");
  assert.equal(normalizzaSiglaCertificazione("TSG"), "STG");
  assert.equal(normalizzaSiglaCertificazione("sconosciuta"), null);
});

test("tutte le sigle del registro hanno un emblema", () => {
  for (const voce of REGISTRO_CALABRIA) {
    const emblema = emblemaCertificazione(voce.sigla);
    assert.ok(emblema, `nessun emblema per ${voce.nome} (${voce.sigla})`);
  }
});
