/**
 * RADICISCAN — MAPPA EAMBROSIA CALABRIA E PARACADUTE DOCUMENTALE
 *
 * Nessuna rete reale: il `fetch` del registro è iniettato. I test verificano la
 * mappa ufficiale verificata (scheda, dossier, documento), il riconoscimento
 * delle denominazioni calabresi e il paracadute che, quando il registro non
 * risponde, mostra comunque il documento ufficiale senza restare vuoto.
 *
 * Comando:
 *   node --experimental-strip-types --import ./tests/support/hook-radiscan.mjs \
 *     --test tests/radiscan-eambrosia-calabria.spec.mjs
 */
import test from "node:test";
import assert from "node:assert/strict";

const { creaRicercaEAmbrosia } = await import("@/lib/radiscan");
const { EAMBROSIA_CALABRIA, VERIFICATA_IL } = await import(
  "@/lib/radiscan/eambrosia-calabria-dati"
);
const { trovaVoceEAmbrosiaCalabria, provaParacaduteCalabria } = await import(
  "@/lib/radiscan/eambrosia-calabria"
);

function riconoscimento(override = {}) {
  return {
    prodotto: "Cipolla Rossa di Tropea Calabria",
    categoria: "Ortofrutticoli",
    denominazioneProposta: "Cipolla Rossa di Tropea Calabria IGP",
    territorioProposto: "Calabria",
    schemaProposto: "IGP",
    indicatoriEtichetta: ["IGP"],
    confidenza: 88,
    note: null,
    incongruenzeRilevate: [],
    ...override,
  };
}

test("mappa: ogni denominazione calabrese ha scheda, dossier e documento ufficiali", () => {
  assert.ok(EAMBROSIA_CALABRIA.length >= 40);
  assert.match(VERIFICATA_IL, /^\d{4}-\d{2}-\d{2}$/);

  const identificativi = new Set();
  for (const voce of EAMBROSIA_CALABRIA) {
    assert.match(voce.giIdentifier, /^EUGI\d+$/);
    assert.equal(
      voce.schedaUrl,
      `https://ec.europa.eu/agriculture/eambrosia/geographical-indications-register/details/${voce.giIdentifier}`
    );
    assert.match(
      voce.codiceDossier ?? "",
      /^(PDO|PGI)-IT-[A-Z0-9]+$/,
      `dossier non valido per ${voce.nome}`
    );
    assert.ok(voce.denominazioni.length >= 1, voce.nome);
    assert.ok(voce.documentoUrl, `documento mancante per ${voce.nome}`);
    assert.match(
      voce.documentoUrl,
      /^(https:\/\/ec\.europa\.eu\/|https:\/\/eur-lex\.europa\.eu\/|https:\/\/webgate\.ec\.europa\.eu\/|https:\/\/data\.europa\.eu\/)/,
      `documento non ufficiale per ${voce.nome}`
    );
    for (const allegato of voce.allegati) {
      assert.match(allegato.url, /^https:\/\/webgate\.ec\.europa\.eu\//);
    }
    assert.equal(identificativi.has(voce.giIdentifier), false, voce.giIdentifier);
    identificativi.add(voce.giIdentifier);
  }
});

test("mappa: riconosce le denominazioni calabresi reali con il dossier UE esatto", () => {
  const attese = [
    ["Cipolla Rossa di Tropea Calabria IGP", "PGI-IT-0369"],
    ["Caciocavallo Silano DOP", "PDO-IT-0003"],
    ["Bergamotto di Reggio Calabria DOP", "PDO-IT-0105"],
    ["Cirò DOC", "PDO-IT-A0610"],
    ["Pecorino Crotonese DOP", "PDO-IT-1111"],
    ["S. Anna di Isola Capo Rizzuto", "PDO-IT-A0629"],
  ];

  for (const [nome, dossier] of attese) {
    const voce = trovaVoceEAmbrosiaCalabria({
      denominazioneProposta: nome,
      prodotto: null,
    });
    assert.ok(voce, `denominazione non riconosciuta: ${nome}`);
    assert.equal(voce.codiceDossier, dossier, nome);
  }
});

test("mappa: un termine generico non fa comparire una scheda estranea", () => {
  for (const generico of ["Cipolla", "Olio", "Vino", "Formaggio", "Pecorino"]) {
    assert.equal(
      trovaVoceEAmbrosiaCalabria({
        denominazioneProposta: generico,
        prodotto: null,
      }),
      null,
      generico
    );
  }
});

test("paracadute: la prova mostra scheda e documento ufficiali verificati", () => {
  const prova = provaParacaduteCalabria({
    denominazioneProposta: "Cipolla Rossa di Tropea Calabria IGP",
    prodotto: "Cipolla Rossa di Tropea Calabria",
  });

  assert.ok(prova);
  assert.equal(prova.tipo, "ufficiale");
  assert.equal(prova.denominazione, "Cipolla Rossa di Tropea Calabria");
  assert.equal(prova.schemaQualita, "IGP");
  assert.equal(prova.stato, "registrata");
  assert.equal(prova.url, "https://ec.europa.eu/agriculture/eambrosia/geographical-indications-register/details/EUGI00000013725");
  assert.equal(prova.consultataIl, VERIFICATA_IL);
  assert.match(prova.documentoUrl, /^https:\/\/eur-lex\.europa\.eu\//);
  assert.match(prova.estratto, /PGI-IT-0369/);
  assert.match(prova.estratto, new RegExp(`verificata il ${VERIFICATA_IL}`));
  assert.match(prova.relazione, /verificato/i);
  assert.match(prova.relazione, /non una consultazione in tempo reale/i);
});

test("paracadute: se il registro non risponde la ricerca resta ok con la prova ufficiale", async () => {
  const esito = await creaRicercaEAmbrosia({
    fetchImpl: async () => new Response("", { status: 503 }),
  }).cerca({ riconoscimento: riconoscimento() });

  assert.equal(esito.stato, "ok");
  assert.equal(esito.fonte, "eAmbrosia");
  assert.equal(esito.paracadute, true);
  assert.equal(esito.prove.length, 1);
  assert.equal(esito.prove[0].tipo, "ufficiale");
  assert.ok(esito.prove[0].documentoUrl);
  assert.equal(esito.lettura?.stato, "non_tentata");
});

test("paracadute: una risposta vuota non lascia la scheda senza prova", async () => {
  const esito = await creaRicercaEAmbrosia({
    fetchImpl: async () =>
      new Response("[]", {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
  }).cerca({
    riconoscimento: riconoscimento({
      prodotto: "Caciocavallo Silano",
      denominazioneProposta: "Caciocavallo Silano DOP",
      schemaProposto: "DOP",
    }),
  });

  assert.equal(esito.stato, "ok");
  assert.equal(esito.paracadute, true);
  assert.equal(esito.prove.length, 1);
  assert.match(esito.prove[0].estratto, /PDO-IT-0003/);
});

test("paracadute: le prove live restano prioritarie e non vengono duplicate", async () => {
  const riga = {
    giIdentifier: "EUGI00000012985",
    protectedNames: ["Caciocavallo Silano"],
    fileNumber: "PDO-IT-0003",
    countries: ["IT"],
    giType: "PDO",
    status: "registered",
    euProtectionDate: "1996-06-21",
    legalInstrument: {
      text: "Official Journal L 148, 21.06.1996",
      uri: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A31996R1107",
    },
    publications: [
      {
        text: "Official Journal L 148, 21.06.1996",
        uri: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A31996R1107",
      },
    ],
    removedFlag: false,
  };

  const esito = await creaRicercaEAmbrosia({
    fetchImpl: async () =>
      new Response(JSON.stringify([riga]), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
  }).cerca({
    riconoscimento: riconoscimento({
      prodotto: "Caciocavallo Silano",
      denominazioneProposta: "Caciocavallo Silano DOP",
      schemaProposto: "DOP",
    }),
  });

  assert.equal(esito.stato, "ok");
  assert.equal(esito.paracadute, undefined);
  assert.equal(esito.prove.length, 1);
  assert.equal(esito.prove[0].id, "eambrosia:EUGI00000012985");
});

test("paracadute: una denominazione fuori mappa resta non_disponibile", async () => {
  const esito = await creaRicercaEAmbrosia({
    fetchImpl: async () => new Response("", { status: 503 }),
  }).cerca({
    riconoscimento: riconoscimento({
      prodotto: "Parmigiano Reggiano",
      denominazioneProposta: "Parmigiano Reggiano DOP",
      territorioProposto: "Emilia-Romagna",
      schemaProposto: "DOP",
    }),
  });

  assert.equal(esito.stato, "non_disponibile");
  assert.equal(esito.paracadute, undefined);
  assert.deepEqual(esito.prove, []);
});
