import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ITINERARI_NATURALISTICI_CALABRESI,
  REGOLA_ITINERARI_PINO,
  cercaItinerarioNaturalisticoCalabrese,
  formattaItinerarioNaturalisticoPerPrompt,
  formattaItinerarioNaturalisticoRisposta,
  idsItinerariGiaPropostiPino,
  itinerariPerArea,
  itinerarioVuoleCibo,
  richiedeAltroItinerarioPino,
  richiedeItinerarioNaturalisticoPino,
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
  assert.ok(itinerari.length >= 12, `itinerari: ${itinerari.length}`);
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
      "Ecco i **[Gole del Raganello](/territorio/pollino) e Civita**: canyon e borgo arbëreshë."
    ).includes("gole-raganello-civita")
  );
});

test("esauriti tutti gli itinerari si riparte, senza restituire null", () => {
  const tutti = ITINERARI_NATURALISTICI_CALABRESI.map((itinerario) => itinerario.id);
  const scelto = cercaItinerarioNaturalisticoCalabrese("Un'altra escursione in Calabria", tutti);
  assert.ok(scelto);
  assert.ok(tutti.includes(scelto.id));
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
  assert.match(testo, /Sapori delle tappe/);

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
  assert.match(blocco, /Territori da linkare: \/territorio\//);
  assert.match(blocco, /Prodotti tipici da citare e linkare: /);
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
  assert.notEqual(decisione?.dominio, "attrazioni");
});

test("rotazione e cibo sono riconosciuti senza falsi positivi", () => {
  assert.ok(richiedeAltroItinerarioPino("Dammi un altro itinerario"));
  assert.ok(richiedeAltroItinerarioPino("E un'altra escursione?"));
  assert.ok(!richiedeAltroItinerarioPino("Un itinerario in Sila"));
  assert.ok(itinerarioVuoleCibo("Un itinerario con degustazione di prodotti tipici"));
  assert.ok(!itinerarioVuoleCibo("Sentieri e cascate in Aspromonte"));
  assert.ok(richiedeItinerarioNaturalisticoPino("Escursione al Lago Arvo"));
  assert.ok(!richiedeItinerarioNaturalisticoPino("Orari del parco"));
});
