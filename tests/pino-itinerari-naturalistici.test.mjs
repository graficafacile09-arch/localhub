import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ITINERARI_NATURALISTICI_CALABRESI,
  REGOLA_ITINERARI_PINO,
  cercaItinerarioNaturalisticoCalabrese,
  contestoSenzaSchedeTerritorio,
  formattaItinerarioNaturalisticoPerPrompt,
  formattaItinerarioNaturalisticoRisposta,
  idsItinerariGiaPropostiPino,
  itinerariPerArea,
  itinerarioVuoleCibo,
  richiedeAltroItinerarioPino,
  richiedeItinerarioMarinoPino,
  richiedeItinerarioNaturalisticoPino,
  richiestaCiboOProdottoPino,
} from "../lib/assistente/itinerari-calabresi.ts";
import { applicaLinkCatalogoInRisposta } from "../lib/assistente/auto-linker-testo.ts";
import {
  decidiDominioPino,
  isRichiestaChefSommelierOTerritorio,
} from "../lib/assistente/routing-policy.ts";
import { TERRITORI } from "../lib/territori.ts";

const SLUG_TERRITORI = new Set(TERRITORI.map((territorio) => territorio.slug));

const CATALOGO = [
  {
    id: "p1",
    nome: "Pecorino del Pollino",
    slug: "pecorino-del-pollino",
    categoria: "Formaggi",
    prezzo: 14,
    immagine: null,
    descrizione: null,
    negozio_id: "n1",
  },
  {
    id: "p2",
    nome: "Cipolla Rossa di Tropea",
    slug: "cipolla-rossa-di-tropea",
    categoria: "Ortofrutta",
    prezzo: 3.5,
    immagine: null,
    descrizione: null,
    negozio_id: "n1",
  },
  {
    id: "p3",
    nome: "Caciocavallo Silano DOP",
    slug: "caciocavallo-silano-dop",
    categoria: "Formaggi",
    prezzo: 18,
    immagine: null,
    descrizione: null,
    negozio_id: "n1",
  },
  {
    id: "p4",
    nome: "Patata della Sila",
    slug: "patata-della-sila",
    categoria: "Ortofrutta",
    prezzo: 2.5,
    immagine: null,
    descrizione: null,
    negozio_id: "n1",
  },
  {
    id: "p5",
    nome: "Liquirizia di Calabria DOP",
    slug: "liquirizia-di-calabria-dop",
    categoria: "Dolci",
    prezzo: 4,
    immagine: null,
    descrizione: null,
    negozio_id: "n1",
  },
];

test("il database copre Pollino, Sila, Aspromonte e coste con itinerari completi", () => {
  const itinerari = ITINERARI_NATURALISTICI_CALABRESI;
  assert.ok(itinerari.length >= 18, `itinerari: ${itinerari.length}`);
  const ids = new Set();
  for (const itinerario of itinerari) {
    assert.ok(!ids.has(itinerario.id), `id duplicato: ${itinerario.id}`);
    ids.add(itinerario.id);
    assert.ok(itinerario.titolo.trim().length > 5, itinerario.id);
    assert.ok(
      itinerario.tappeNaturalistiche.length >= 3 &&
        itinerario.tappeNaturalistiche.length <= 4,
      `${itinerario.id}: tappe ${itinerario.tappeNaturalistiche.length}`
    );
    assert.ok(itinerario.consiglioPratico.trim().length > 20, itinerario.id);
    assert.ok(itinerario.paroleChiaveProdotti.length >= 3, itinerario.id);
    for (const percorso of itinerario.territoriCollegati) {
      assert.match(percorso, /^\/territorio\/[a-z0-9-]+$/, itinerario.id);
      assert.ok(
        SLUG_TERRITORI.has(percorso.replace("/territorio/", "")),
        `${itinerario.id}: territorio inesistente ${percorso}`
      );
    }
  }
  for (const area of ["pollino", "sila", "aspromonte", "costa-pianura"]) {
    assert.ok(itinerariPerArea(area).length >= 2, `area ${area} troppo povera`);
  }

  // Almeno sei percorsi marini reali tra Tirreno e Ionio, uno per costa.
  const marini = itinerari.filter((itinerario) => itinerario.mare);
  assert.ok(marini.length >= 6, `itinerari marini: ${marini.length}`);
  const titoli = marini.map((itinerario) => itinerario.titolo);
  for (const atteso of [
    /Costa degli Dei: da Tropea a Capo Vaticano/,
    /Costa Viola: Scilla/,
    /Capo Rizzuto e Le Castella/,
    /Costa degli Aranci: Caminia/,
    /Riviera dei Cedri: da Diamante/,
    /Alto Ionio Cosentino: Rocca Imperiale e le dune della Piana di Sibari/,
  ]) {
    assert.ok(titoli.some((titolo) => atteso.test(titolo)), `manca: ${atteso}`);
  }
});

test("Pollino, Sila e Aspromonte scelgono l'itinerario dell'area giusta", () => {
  const pollino = cercaItinerarioNaturalisticoCalabrese(
    "Vorrei fare un'escursione nel Parco Nazionale del Pollino"
  );
  assert.ok(pollino);
  assert.equal(pollino.area, "pollino");

  const sila = cercaItinerarioNaturalisticoCalabrese("Trekking di un giorno in Sila");
  assert.ok(sila);
  assert.equal(sila.area, "sila");

  const aspromonte = cercaItinerarioNaturalisticoCalabrese(
    "Sentieri dell'Aspromonte con le cascate"
  );
  assert.ok(aspromonte);
  assert.equal(aspromonte.area, "aspromonte");

  const generico = cercaItinerarioNaturalisticoCalabrese(
    "Proponimi un itinerario naturalistico in Calabria"
  );
  assert.ok(generico, "la richiesta generica deve comunque avere un itinerario reale");
});

test("«un altro itinerario» ruota e non ripropone lo stesso percorso", () => {
  const primo = cercaItinerarioNaturalisticoCalabrese(
    "Un itinerario naturalistico in Sila per un weekend"
  );
  assert.ok(primo);
  assert.equal(primo.area, "sila");
  const testoPrimoTurno = formattaItinerarioNaturalisticoRisposta(primo);
  const giaProposti = idsItinerariGiaPropostiPino(testoPrimoTurno);
  assert.ok(giaProposti.includes(primo.id), "il titolo dell'itinerario deve essere riconosciuto");

  const secondo = cercaItinerarioNaturalisticoCalabrese(
    `Sila un altro itinerario`,
    giaProposti
  );
  assert.ok(secondo);
  assert.notEqual(secondo.id, primo.id);
  assert.equal(secondo.area, "sila");

  // Titolo parafrasato e linkato: il riconoscimento resta tollerante.
  assert.ok(
    idsItinerariGiaPropostiPino(
      "Ecco **Civita e le Gole del Raganello**: canyon spettacolari, vicoli arbëreshë e il Ponte del Diavolo."
    ).includes("gole-raganello-civita")
  );
});

test("esauriti tutti gli itinerari si riparte, senza restituire null", () => {
  const tutti = ITINERARI_NATURALISTICI_CALABRESI.map((itinerario) => itinerario.id);
  const scelto = cercaItinerarioNaturalisticoCalabrese("Un'altra escursione in Calabria", tutti);
  assert.ok(scelto);
  assert.ok(tutti.includes(scelto.id));
});

test("«un itinerario al mare» restituisce sempre un percorso costiero", () => {
  const query = "proponimi un itinerario al mare in Calabria";
  assert.ok(richiedeItinerarioMarinoPino(query));
  const scelto = cercaItinerarioNaturalisticoCalabrese(query);
  assert.ok(scelto);
  assert.equal(scelto.mare, true, `itinerario non marino: ${scelto.id}`);
  assert.equal(scelto.area, "costa-pianura");

  for (const richiesta of [
    "Mi porti in spiaggia in Calabria?",
    "Un itinerario sulla costa tirrenica",
    "Dove andare al mare a Scilla?",
    "Un itinerario tra calette e scogliera sul Tirreno",
    "Un weekend a Capo Vaticano",
    "Le Castella e Capo Rizzuto",
    "Diamante e la Riviera dei Cedri",
    "Caminia e Stalettì",
    "Che si vede sulla Costa degli Aranci?",
  ]) {
    const itinerario = cercaItinerarioNaturalisticoCalabrese(richiesta);
    assert.ok(itinerario, richiesta);
    assert.equal(itinerario.mare, true, `${richiesta} → ${itinerario.id}`);
    assert.notEqual(itinerario.area, "sila", richiesta);
    assert.notEqual(itinerario.area, "pollino", richiesta);
  }

  // Anche a itinerari esauriti non si torna alla montagna: si riparte dai costieri.
  const tutti = ITINERARI_NATURALISTICI_CALABRESI.map((itinerario) => itinerario.id);
  const ripartenza = cercaItinerarioNaturalisticoCalabrese(query, tutti);
  assert.ok(ripartenza?.mare, "esauriti i marini non si deve tornare alla Sila");
});

test("tutti gli itinerari seguono il formato unico, senza descrizioni copiate dal sito", () => {
  for (const sezione of [
    "Durata e Difficoltà:",
    "Tappe dell'itinerario",
    "Sosta del gusto:",
    "Consiglio pratico:",
  ]) {
    assert.ok(REGOLA_ITINERARI_PINO.includes(sezione), `regola senza «${sezione}»`);
  }
  assert.match(REGOLA_ITINERARI_PINO, /DIVIETO ASSOLUTO di ripetere o parafrasare/);
  assert.match(REGOLA_ITINERARI_PINO, /TONO DA GUIDA TURISTICA ESPERIENZIALE/);

  const paragrafiSito = TERRITORI.flatMap((territorio) => [
    territorio.sommario,
    ...territorio.racconto,
  ])
    .map((paragrafo) => paragrafo.trim())
    .filter((paragrafo) => paragrafo.length >= 60);

  for (const itinerario of ITINERARI_NATURALISTICI_CALABRESI) {
    const testo = formattaItinerarioNaturalisticoRisposta(itinerario);
    assert.ok(testo.startsWith(`## ${itinerario.titolo}`), itinerario.id);
    for (const sezione of [
      "Durata e Difficoltà:",
      "Tappe dell'itinerario",
      "Sosta del gusto:",
      "Consiglio pratico:",
    ]) {
      assert.ok(testo.includes(sezione), `${itinerario.id}: manca «${sezione}»`);
    }
    const tappe = testo.split("\n").filter((riga) => /^\d+\. /.test(riga));
    assert.ok(tappe.length >= 3 && tappe.length <= 4, `${itinerario.id}: tappe ${tappe.length}`);
    for (const tappa of tappe) {
      assert.match(
        tappa.replace(/^\d+\. /, ""),
        /^(Mattina|Tarda mattinata|Pranzo|Pomeriggio|Tramonto|Sera)/,
        `${itinerario.id}: tappa senza momento della giornata → ${tappa.slice(0, 40)}`
      );
    }
    for (const percorso of itinerario.territoriCollegati) {
      assert.ok(testo.includes(`](${percorso})`), `${itinerario.id}: ${percorso}`);
    }
    assert.ok(!testo.includes("<conoscenza_territorio>"), itinerario.id);
    for (const paragrafo of paragrafiSito) {
      assert.ok(
        !testo.includes(paragrafo.slice(0, 60)),
        `${itinerario.id} copia la scheda: ${paragrafo.slice(0, 40)}…`
      );
    }
  }
});

test("il contesto del turno perde le schede territorio ma tiene il catalogo", () => {
  const pulito = contestoSenzaSchedeTerritorio(
    "<conoscenza_territorio>\nPollino: il massiccio calcareo tra due regioni.\n</conoscenza_territorio>\n\n<prodotti_catalogo>\nPecorino del Pollino\n</prodotti_catalogo>"
  );
  assert.ok(!pulito.includes("massiccio calcareo"));
  assert.ok(!pulito.includes("<conoscenza_territorio>"));
  assert.ok(pulito.includes("<prodotti_catalogo>"));
  assert.equal(contestoSenzaSchedeTerritorio(""), "");
});

test("la risposta ha tappe, territori cliccabili e prodotti tipici linkabili", () => {
  const tropea = cercaItinerarioNaturalisticoCalabrese(
    "Weekend sulla Costa degli Dei a Tropea"
  );
  assert.ok(tropea);
  const testo = formattaItinerarioNaturalisticoRisposta(tropea);
  assert.ok(testo.startsWith(`## ${tropea.titolo}`));
  for (const tappa of tropea.tappeNaturalistiche) assert.ok(testo.includes(tappa));
  for (const percorso of tropea.territoriCollegati) assert.ok(testo.includes(percorso));
  assert.match(testo, /Cipolla Rossa di Tropea/);
  assert.match(testo, /Sosta del gusto/);

  const { testoArricchito, prodottiCollegati } = applicaLinkCatalogoInRisposta(
    testo,
    CATALOGO
  );
  assert.match(
    testoArricchito,
    /\[Cipolla Rossa di Tropea\]\(\/prodotto\/cipolla-rossa-di-tropea\)/
  );
  assert.ok(
    prodottiCollegati.some((prodotto) => prodotto.slug === "cipolla-rossa-di-tropea"),
    "la mini-card del prodotto tipico deve essere restituita"
  );
});

test("il blocco per il prompt è strutturato e cita territori e prodotti", () => {
  const sila = cercaItinerarioNaturalisticoCalabrese("Escursione ai Giganti di Fallistro");
  assert.ok(sila);
  const blocco = formattaItinerarioNaturalisticoPerPrompt(sila);
  assert.match(blocco, /^<itinerario_naturalistico>/);
  assert.match(blocco, /<\/itinerario_naturalistico>$/);
  assert.match(blocco, /Titolo: /);
  assert.match(blocco, /Tappe reali:/);
  assert.match(blocco, /Territori da linkare[^:]*: \[/);
  assert.match(blocco, /\[[^\]]+\]\(\/territorio\/[a-z0-9-]+\)/);
  assert.match(blocco, /Prodotti tipici da citare e linkare \(Sosta del gusto\): /);
  assert.match(REGOLA_ITINERARI_PINO, /itinerario_naturalistico/);
});

test("il routing manda al Guida Naturalistica, ma non intercetta meteo, farmacie e orari", () => {
  for (const query of [
    "Vorrei un'escursione in Sila",
    "Consigliami un trekking in Calabria",
    "Sentieri del Pollino per famiglie",
    "Un weekend tra i borghi del Pollino",
    "Luoghi da visitare in Calabria",
    "Cosa vedere in Sila in due giorni",
    "proponimi un itinerario al mare in Calabria",
  ]) {
    assert.ok(isRichiestaChefSommelierOTerritorio(query), `non riconosciuta: ${query}`);
  }
  for (const query of [
    "Che tempo fa in Sila domani?",
    "Dov'è la farmacia più vicina a Castrovillari?",
    "Parcheggi vicino alle Gole del Raganello",
    "Orari di apertura del parco",
  ]) {
    assert.ok(!isRichiestaChefSommelierOTerritorio(query), `intercettata per errore: ${query}`);
  }
  const decisione = decidiDominioPino("Cosa vedere in Sila in due giorni");
  assert.equal(decisione?.dominio, "attrazioni");
  assert.equal(decisione?.motivo, "turismo_territorio");
});

test("rotazione e cibo sono riconosciuti senza falsi positivi", () => {
  assert.ok(richiedeAltroItinerarioPino("Dammi un altro itinerario"));
  assert.ok(richiedeAltroItinerarioPino("E un'altra escursione?"));
  assert.ok(!richiedeAltroItinerarioPino("Un itinerario in Sila"));
  assert.ok(itinerarioVuoleCibo("Un itinerario con degustazione di prodotti tipici"));
  assert.ok(!itinerarioVuoleCibo("Sentieri e cascate in Aspromonte"));
  assert.ok(richiedeItinerarioNaturalisticoPino("Escursione al Lago Arvo"));
  assert.ok(!richiedeItinerarioNaturalisticoPino("Orari del parco"));
  assert.ok(richiedeItinerarioMarinoPino("proponimi un itinerario al mare in Calabria"));
  assert.ok(richiedeItinerarioMarinoPino("Un weekend a Tropea"));
  assert.ok(!richiedeItinerarioMarinoPino("Che tempo fa sul mare domani?"));
  assert.ok(!richiedeItinerarioMarinoPino("Crema solare per la spiaggia"));
});

const PRODOTTI_TOPONIMI = [
  "Caciocavallo Silano DOP",
  "Pecorino del Pollino PAT",
  "Caprini d'Aspromonte",
  "Cipolla Rossa di Tropea IGP",
  "Moscato al governo di Saracena",
];

test("ricette e abbinamenti su prodotti con toponimo non diventano mai itinerari", () => {
  for (const prodotto of PRODOTTI_TOPONIMI) {
    const domanda = `Come si cucina il «${prodotto}»? Quale vino abbinare?`;
    assert.equal(richiedeItinerarioNaturalisticoPino(domanda), false, prodotto);
    assert.equal(richiedeItinerarioNaturalisticoPino(domanda, { prodottoAperto: true }), false, prodotto);
    assert.equal(richiedeItinerarioMarinoPino(domanda), false, prodotto);
    assert.equal(isRichiestaChefSommelierOTerritorio(domanda), true, prodotto);
  }
});

test("la rotazione non restituisce un itinerario per un turno prodotto dopo una chat sulla Sila", () => {
  const storico = "Ti propongo un trekking sulla Sila e il Lago Arvo.";
  const idsGiaProposti = idsItinerariGiaPropostiPino(storico);
  for (const prodotto of PRODOTTI_TOPONIMI) {
    const domanda = `Ricetta con il «${prodotto}»`;
    assert.equal(
      cercaItinerarioNaturalisticoCalabrese(domanda, idsGiaProposti, {
        domanda,
        prodottoAperto: true,
      }),
      null,
      prodotto
    );
  }
});

test("frasi naturali di viaggio in Calabria diventano itinerari, mai ricette", () => {
  const frasi = [
    ["voglio andare in sila cosa mi proponi", "sila"],
    ["vorrei andare sul pollino questo weekend", "pollino"],
    ["andiamo al mare in calabria cosa mi consigli", "mare"],
    ["gita in aspromonte", "aspromonte"],
  ];
  for (const [domanda] of frasi) {
    assert.equal(richiedeItinerarioNaturalisticoPino(domanda), true, domanda);
    assert.equal(richiestaCiboOProdottoPino(domanda), false, domanda);
    assert.equal(
      isRichiestaChefSommelierOTerritorio(domanda) && !richiedeItinerarioNaturalisticoPino(domanda),
      false,
      domanda
    );
  }
  const sila = cercaItinerarioNaturalisticoCalabrese("voglio andare in sila cosa mi proponi");
  assert.ok(sila, "itinerario Sila atteso");
  assert.equal(sila.area, "sila");
});

test("i nomi di prodotto con toponimo restano ricette e abbinamenti", () => {
  for (const prodotto of ["Caciocavallo Silano DOP", "Pecorino del Pollino PAT"]) {
    const domanda = `Come si cucina il «${prodotto}»? Quale vino abbinare?`;
    assert.equal(richiedeItinerarioNaturalisticoPino(domanda), false, prodotto);
    assert.equal(richiestaCiboOProdottoPino(domanda), true, prodotto);
  }
});

test("visitare un borgo calabrese resta sulla scheda, non diventa itinerario", () => {
  assert.equal(richiedeItinerarioNaturalisticoPino("Cosa posso visitare a Castrovillari?"), false);
});
