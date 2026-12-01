#!/usr/bin/env node
/**
 * Memoria Gastronomica Verificata di Pino — arricchimento prodotto per prodotto.
 *
 * Legge i prodotti attivi dal database Supabase (`.env.local`, nessun segreto
 * stampato), assegna a ognuno la scheda verificata curata qui sotto, la valida
 * contro il catalogo reale e la scrive:
 *   1. in `lib/assistente/memoria-prodotti-pino-dati.ts` (dataset versionato,
 *      usato da Pino quando la tabella Supabase non è ancora disponibile);
 *   2. nella tabella `pino_memoria_prodotti` (migration
 *      20261201120000_pino_memoria_prodotti.sql), se la tabella esiste.
 *
 * Regole di verifica incrociata (lo script fallisce se una non è rispettata):
 *   - ogni prodotto attivo ha esattamente una scheda, e nessuna scheda è orfana;
 *   - `natura_reale` e `come_si_gusta` non contengono frasi robotiche da catalogo;
 *   - nessun formaggio o latticino può citare barattoli o conserve sott'olio;
 *   - conserve, salumi e formaggi citano almeno un prodotto complementare reale;
 *   - ogni abbinamento esiste nel catalogo attivo e non è il prodotto stesso;
 *   - il vino abbinato è davvero un vino del catalogo.
 *
 * Uso: node scripts/arricchisci-memoria-pino.mjs [--solo-dataset]
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RADICE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FILE_DATASET = path.join(RADICE, "lib", "assistente", "memoria-prodotti-pino-dati.ts");
const SOLO_DATASET = process.argv.includes("--solo-dataset");

function caricaEnv(percorso) {
  if (!fs.existsSync(percorso)) return;
  for (const riga of fs.readFileSync(percorso, "utf8").split(/\r?\n/)) {
    const m = riga.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)$/);
    if (!m || process.env[m[1]]) continue;
    const valore = m[2]
      .trim()
      .replace(/\s+#.*$/, "")
      .replace(/^"(.*)"$/, "$1")
      .replace(/^'(.*)'$/, "$1");
    process.env[m[1]] = valore;
  }
}

/** Forma di confronto dei nomi: minuscole, senza accenti, apostrofi uniformati. */
function chiaveNome(nome) {
  return String(nome ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[\u2018\u2019\u02bc`]/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

// ---------------------------------------------------------------------------
// Schede verificate. Una voce per ogni prodotto attivo del catalogo.
// scheda(id, natura_reale, come_si_gusta, prodotti_complementari, vino_abbinato)
// ---------------------------------------------------------------------------
const scheda = (id, natura, gusto, complementari, vino) => ({
  id,
  natura,
  gusto,
  complementari,
  vino,
});

const SCHEDE = [
  // --- Cipolla di Castrovillari: ortaggio, conserva, confettura ---
  scheda(
    1371,
    "ortaggio fresco: ecotipo di cipolla bianca di Castrovillari",
    "Cruda è dolce e croccante, con un finale appena piccante che non brucia: si taglia a velo per l'insalata, oppure si stufa piano in padella con olio e sale finché diventa morbida e dorata.",
    ["Olio Extra Vergine di Oliva del Pollino", "Peperone di Senise IGP (fresco)", "Pecorino del Pollino PAT"],
    "Terre di Cosenza DOC Verbicaro Bianco"
  ),
  scheda(
    1372,
    "conserva artigianale di cipolla bianca in olio",
    "I filetti di cipolla, conservati in olio, restano croccanti e dolci: si mangiano così, su una fetta di pane casereccio, o dentro un'insalata di patate lesse.",
    ["Pane Casereccio di Cerchiara", "Pecorino del Pollino PAT", "Patate della Sila D.O.P."],
    "Terre di Cosenza DOC Pollino Rosato"
  ),
  scheda(
    1373,
    "confettura di cipolla bianca caramellata",
    "Confettura di cipolla cotta a lungo: dolce con una punta acida, si serve con i formaggi stagionati o su una fetta di pane tostato con la ricotta.",
    ["Pecorino del Pollino PAT", "Ricotta affumicata del Pollino", "Pane Casereccio di Cerchiara"],
    "Moscato al governo di Saracena"
  ),
  // --- Miele e olio ---
  scheda(
    1374,
    "miele millefiori dei pascoli del Pollino",
    "Miele chiaro e profumato, con una nota di fiori di campo e un finale appena acidulo: a colazione si sposa con la ricotta e il pane caldo, e sul tagliere addolcisce il pecorino.",
    ["Ricotta affumicata del Pollino", "Pecorino del Pollino PAT", "Pane Casereccio di Cerchiara"],
    "Moscato al governo di Saracena"
  ),
  scheda(
    1375,
    "miele di castagno del Parco Nazionale del Pollino",
    "Scuro, denso e dal gusto deciso, con una lieve amarezza che resta in bocca: è il miele che in Calabria si mette sul formaggio stagionato e sulla ricotta, più che nel tè.",
    ["Pecorino Crotonese DOP", "Ricotta affumicata del Pollino", "Pane Casereccio di Cerchiara"],
    "Moscato al governo di Saracena"
  ),
  scheda(
    1376,
    "olio extravergine di oliva del Pollino",
    "Fruttato medio con note di erba e carciofo, e un amaro che si sente alla fine: a crudo su legumi e verdure cotte, o appena spento il fuoco su una pasta con i porcini.",
    ["Pane Casereccio di Cerchiara", "Fagioli Bianchi di Rotonda DOP", "Porcini freschi del Pollino"],
    "Terre di Cosenza DOC Verbicaro Bianco"
  ),
  // --- Vini del Pollino ---
  scheda(
    1377,
    "vino rosso da uve Magliocco del Pollino",
    "Rosso di buon corpo, con frutto scuro, spezia dolce e tannino morbido: si beve con i piatti di carne della tradizione e con i salumi stagionati, a 16-18 gradi.",
    ["Soppressata del Pollino", "Guanciale del Pollino", "Pecorino del Pollino PAT"],
    null
  ),
  // --- Dolci ---
  scheda(
    1378,
    "dolce da forno di farina, noci, mosto cotto e miele",
    "Dolcetto di pasta soda con noci, mosto cotto e miele: si spezza con le mani a fine pasto, con un bicchiere di Moscato al governo accanto.",
    ["Miele di Castagno del Pollino", "Pitta 'mpigliata del Pollino"],
    "Moscato al governo di Saracena"
  ),
  // --- Pane e pasta ---
  scheda(
    1488,
    "pane casereccio di semola con lievito madre",
    "Crosta scura e mollica compatta, con il profumo acidulo del lievito madre: si taglia a fette e si tosta, ed è la base delle bruschette con olio, pomodoro e origano.",
    ["Olio Extra Vergine di Oliva del Pollino", "Origano selvatico del Pollino", "Pomodoro Costoluto del Pollino"],
    "Terre di Cosenza DOC Pollino Rosato"
  ),
  scheda(
    1490,
    "pasta fresca di farina e acqua, senza uovo",
    "Sfoglie larghe e ruvide: si cuociono con i ceci o i fagioli in una zuppa densa, oppure con un sugo di pomodoro e una spolverata di pecorino.",
    ["Fagioli Bianchi di Rotonda DOP", "Pecorino del Pollino PAT", "Pomodoro Costoluto del Pollino"],
    "Terre di Cosenza DOC Pollino Rosso"
  ),
  scheda(
    1491,
    "pasta fresca di semola trascinata a mano",
    "Superficie ruvida che trattiene il sugo: si condisce con la 'nduja sciolta nell'olio o con un ragù di salsiccia, e regge bene anche le verdure.",
    ["’Nduja di Spilinga", "Salsiccia di Calabria DOP", "Melanzana Rossa di Rotonda DOP"],
    "Terre di Cosenza DOC Pollino Rosso"
  ),
  scheda(
    1507,
    "olio extravergine di oliva calabrese",
    "Olio di uso quotidiano, dal fruttato gentile: condisce i legumi, le verdure grigliate e il pane senza coprire il sapore del piatto.",
    ["Pane Casereccio di Cerchiara", "Lenticchia di Mormanno", "Melanzane sott'olio del Pollino"],
    "Terre di Cosenza DOC Verbicaro Bianco"
  ),
  // --- Formaggi ---
  scheda(
    1508,
    "formaggio ovino stagionato DOP del Monte Poro",
    "Stagionato in forme tradizionali, ha pasta compatta e sapore pieno e sapido: si taglia a scaglie per il tagliere, si grattugia sulla pasta o si mangia con un cucchiaino di miele.",
    ["Miele di Castagno del Pollino", "Soppressata del Pollino", "Pane Casereccio di Cerchiara"],
    "Terre di Cosenza DOC Pollino Rosso"
  ),
  // --- Cipolla bianca di Castrovillari (ortaggio) ---
  scheda(
    1509,
    "ortaggio fresco: cipolla bianca dolce di Castrovillari",
    "Dolce e croccante, con poca acidità: cruda in insalata con olio e origano, oppure ripiena e cotta al forno con pane raffermo e pecorino.",
    ["Olio Extra Vergine di Oliva del Pollino", "Origano selvatico del Pollino", "Pecorino del Pollino PAT"],
    "Terre di Cosenza DOC Verbicaro Bianco"
  ),
  // --- Salumi e conserve ---
  scheda(
    1510,
    "salume spalmabile piccante di suino con peperoncino",
    "Morbida e piccante, si spalma sul pane caldo o si scioglie in padella come base del sugo: il piccante arriva dopo il grasso, non davanti.",
    ["Pane Casereccio di Cerchiara", "Fileja di Tropea", "Pecorino del Pollino PAT"],
    'CIRÒ DOC Rosso Classico Superiore Riserva "0727" Magnum 1,5 Litri'
  ),
  // --- Liquirizia ---
  scheda(
    1511,
    "radice di liquirizia pura di Calabria DOP",
    "Radice da masticare o da lasciare in infusione: sapore dolce e legnoso, con un amaro che arriva alla fine. In Calabria si mastica a fine pasto o si usa per aromatizzare dolci e liquori.",
    ["Bocconotto di Mormanno", "Miele di sulla del Pollino"],
    "Moscato al governo di Saracena"
  ),
  // --- Dolci secchi ---
  scheda(
    1512,
    "biscotti secchi di mandorla e spezie",
    "Croccanti e profumati di mandorla: si inzuppano nel vino dolce o nel latte, si sgranocchiano a fine pasto e durano a lungo in dispensa.",
    ["Moscato al governo di Saracena", "Torrone mielato di Bagnara Calabra"],
    "Moscato al governo di Saracena"
  ),
  scheda(
    1513,
    "pasta di semola arrotolata a mano, formato fileja",
    "Cava al centro e ruvida fuori, trattiene il sugo: in Calabria si serve con la 'nduja, con il ragù di capra o con le melanzane.",
    ["’Nduja di Spilinga", "Melanzana Rossa di Rotonda DOP", "Pecorino del Pollino PAT"],
    "Terre di Cosenza DOC Pollino Rosso"
  ),
  scheda(
    1514,
    "torrone di mandorle tostate e miele",
    "Mandorle tostate legate da miele e zucchero: si taglia a fette sottili e si mangia a fine pasto con un passito, oppure si regala nelle feste.",
    ["Miele Millefiori del Pollino", "Piparelle calabresi"],
    "Moscato al governo di Saracena"
  ),
  scheda(
    1517,
    "pasta fresca cavata col ferretto",
    "Maccheroni cavi dalla superficie ruvida: si condiscono con un sugo di carne cotto a lungo o con la 'nduja sciolta nell'olio.",
    ["’Nduja di Spilinga", "Salsiccia di Calabria DOP", "Pecorino del Pollino PAT"],
    "Terre di Cosenza DOC Pollino Riserva"
  ),
  scheda(
    1518,
    "conserva di olive schiacciate in salamoia",
    "Olive schiacciate e messe in salamoia con finocchietto e peperoncino: si portano in tavola come antipasto con il pane, accanto a un salume.",
    ["Pane Casereccio di Cerchiara", "Soppressata del Pollino", "Peperoncino di Calabria IGP"],
    "Terre di Cosenza DOC Pollino Rosato"
  ),
  scheda(
    1519,
    "prodotto da forno: taralli di farina e olio",
    "Croccanti e asciutti, da sgranocchiare con il salume o da inzuppare nel vino: sono lo spezzafame del tagliere calabrese.",
    ["Capocollo di Calabria DOP", "Olive schiacciate alla calabrese", "Pecorino del Pollino PAT"],
    "Terre di Cosenza DOC Pollino Rosato"
  ),
  scheda(
    1520,
    "miele aromatizzato al bergamotto",
    "Miele delicato con l'aroma del bergamotto, che si sente al naso prima che in bocca: perfetto sulla ricotta, sui formaggi freschi o sul pane tostato a colazione.",
    ["Ricotta affumicata del Pollino", "Caprino di Morano", "Pane Casereccio di Cerchiara"],
    "Moscato al governo di Saracena"
  ),
  scheda(
    1521,
    "miele millefiori da fioriture miste di collina",
    "Dolce e tondo, di uso quotidiano: a colazione, per dolcificare lo yogurt o per accompagnare un formaggio fresco.",
    ["Ricotta affumicata del Pollino", "Caprino di Morano", "Pane Casereccio di Cerchiara"],
    "Moscato al governo di Saracena"
  ),
  scheda(
    1522,
    "confettura di bergamotto",
    "Sapore amaro-dolce e molto aromatico: si spalma sul pane tostato o si serve con i formaggi stagionati al posto del miele.",
    ["Pecorino del Pollino PAT", "Pane Casereccio di Cerchiara", "Ricotta affumicata del Pollino"],
    "Moscato al governo di Saracena"
  ),
  // --- Ortaggi tipici ---
  scheda(
    1526,
    "ortaggio DOP: melanzana rossa di Rotonda",
    "Polpa compatta e dolce, con pochi semi: si griglia a fette, si frigge per la parmigiana calabrese o si conserva sott'olio, senza spurgarla a lungo.",
    ["Olio Extra Vergine di Oliva del Pollino", "Pecorino del Pollino PAT", "Pomodoro Costoluto del Pollino"],
    "Terre di Cosenza DOC Pollino Rosato"
  ),
  scheda(
    1527,
    "ortaggio IGP: peperone dolce di Senise",
    "Buccia sottile e polpa dolce: si cuoce a peperonata con olio e cipolla, si ripiena al forno o si frigge in padella con le patate.",
    ["Cipolla Bianca di Castrovillari D.E.C.O.", "Patate della Sila D.O.P.", "Olio Extra Vergine di Oliva del Pollino"],
    "Terre di Cosenza DOC Verbicaro Rosso"
  ),
  scheda(
    1528,
    "condimento: peperone di Senise essiccato e macinato",
    "Una spolverata a crudo su pasta aglio e olio, sulle patate 'mpacchiuse o sulle uova dà il piccante secco della cucina calabrese: si aggiunge a fine cottura, mai durante.",
    ["Patate della Sila D.O.P.", "Fileja di Tropea", "Olio Extra Vergine di Oliva del Pollino"],
    "Terre di Cosenza DOC Pollino Rosato"
  ),
  scheda(
    1529,
    "ortaggio fresco da salsa: pomodoro costoluto del Pollino",
    "Polpa densa e pochi semi, dolcezza naturale: si usa per la salsa cotta a lungo, per i pomodori ripieni o a fette con olio e origano.",
    ["Origano selvatico del Pollino", "Olio Extra Vergine di Oliva del Pollino", "Pane Casereccio di Cerchiara"],
    "Terre di Cosenza DOC Pollino Rosato"
  ),
  scheda(
    1530,
    "legume: lenticchia minuta di Mormanno",
    "Cuoce in pochi minuti e non si sfalda: in zuppa con un soffritto di cipolla, o condita con olio a crudo e una fetta di pane.",
    ["Cipolla Bianca di Castrovillari D.E.C.O.", "Olio Extra Vergine di Oliva del Pollino", "Guanciale del Pollino"],
    "Terre di Cosenza DOC Pollino Rosso"
  ),
  scheda(
    1531,
    "legume DOP: fagiolo bianco di Rotonda",
    "Buccia fine e sapore delicato: si cuoce in pentola con aglio e alloro, si mangia con un filo d'olio e pane, o diventa la base di una pasta e fagioli densa.",
    ["Lagane calabresi", "Olio Extra Vergine di Oliva del Pollino", "Pane Casereccio di Cerchiara"],
    "Terre di Cosenza DOC Pollino Rosso"
  ),
  scheda(
    1535,
    "spezia: origano selvatico essiccato all'ombra",
    "Profumo forte e leggermente mentolato: poche foglie sul pomodoro, sulle melanzane grigliate o sulla bruschetta appena tolta dal fuoco.",
    ["Pomodoro Costoluto del Pollino", "Melanzana Rossa di Rotonda DOP", "Olio Extra Vergine di Oliva del Pollino"],
    "Terre di Cosenza DOC Verbicaro Bianco"
  ),
  scheda(
    1537,
    "conserva sott'olio: pomodori secchi del Pollino",
    "Pomodori essiccati al sole e conservati in olio: si mangiano su una bruschetta calda o in un antipasto, con il loro sapore concentrato di sole.",
    ["Pane Casereccio di Cerchiara", "Pecorino del Pollino PAT", "Olive schiacciate alla calabrese"],
    "Terre di Cosenza DOC Pollino Rosato"
  ),
  scheda(
    1538,
    "conserva sott'olio: melanzane a fette",
    "Morbide e saporite, conservate in olio: si servono come antipasto con il pane, o dentro un panino con la soppressata.",
    ["Pane Casereccio di Cerchiara", "Soppressata del Pollino", "Pecorino del Pollino PAT"],
    "Terre di Cosenza DOC Pollino Rosato"
  ),
  scheda(
    1542,
    "conserva di verdure di stagione in agrodolce",
    "Verdure croccanti con un finale di aceto: si portano in tavola come contorno freddo o come antipasto accanto ai salumi, e il loro agrodolce pulisce il palato.",
    ["Soppressata del Pollino", "Pecorino del Pollino PAT", "Pane Casereccio di Cerchiara"],
    "Terre di Cosenza DOC Pollino Rosato"
  ),
  scheda(
    1544,
    "farina macinata da grani antichi del Pollino",
    "Profumo di grano e colore paglierino: si usa per il pane a lievitazione naturale, per la pasta fatta in casa e per i dolci rustici, con una resa che chiede più acqua.",
    ["Pane Casereccio di Cerchiara", "Patate della Sila D.O.P.", "Miele di Castagno del Pollino"],
    null
  ),
  // --- Formaggi del Pollino e della Sila ---
  scheda(
    1545,
    "formaggio DOP a pasta filata, stagionato",
    "Pasta compatta e sapore che da dolce diventa sapido con la stagionatura: a fette sul tagliere, alla piastra, o grattugiato su una pasta al forno.",
    ["Miele di Castagno del Pollino", "Soppressata del Pollino", "Pane Casereccio di Cerchiara"],
    "Terre di Cosenza DOC Pollino Rosso"
  ),
  scheda(
    1546,
    "formaggio ovino stagionato PAT del Pollino",
    "Pieno e sapido: si taglia a scaglie con il miele sopra, si grattugia sulle lagane o si porta in tavola con il salume.",
    ["Miele di Castagno del Pollino", "Guanciale del Pollino", "Pane Casereccio di Cerchiara"],
    "Terre di Cosenza DOC Pollino Rosso"
  ),
  scheda(
    1547,
    "formaggio caprino fresco di Morano Calabro",
    "Pasta morbida e sapore deciso di capra: si mangia con un filo d'olio e pepe, o con un cucchiaino di miele e pane caldo.",
    ["Olio Extra Vergine di Oliva del Pollino", "Miele Millefiori del Pollino", "Pane Casereccio di Cerchiara"],
    "Terre di Cosenza DOC Verbicaro Bianco"
  ),
  scheda(
    1548,
    "formaggio stagionato avvolto nelle felci",
    "Le felci lasciano sulla crosta un profumo erbaceo e una nota amara: si taglia a scaglie con il pane, o si grattugia sulla pasta.",
    ["Pane Casereccio di Cerchiara", "Miele di Castagno del Pollino", "Soppressata del Pollino"],
    "Terre di Cosenza DOC Pollino Rosso"
  ),
  scheda(
    1549,
    "latticino: ricotta ovina affumicata",
    "Asciutta e profumata di legno: si grattugia sui ravioli e sulla pasta al forno, oppure si mangia a scaglie con il miele.",
    ["Fileja di Tropea", "Miele di Castagno del Pollino", "Pane Casereccio di Cerchiara"],
    "Terre di Cosenza DOC Pollino Rosso"
  ),
  scheda(
    1550,
    "formaggio estivo di latte di capra e pecora",
    "Pasta soda e sapore di latte ed erba: si porta a tavola a scaglie con il pane e un filo d'olio, oppure si grattugia sulla pasta. Con la stagionatura diventa più sapido e regge anche il miele sopra.",
    ["Pane Casereccio di Cerchiara", "Olio Extra Vergine di Oliva del Pollino", "Miele di Castagno del Pollino"],
    "Terre di Cosenza DOC Pollino Rosso"
  ),
  scheda(
    1553,
    "salume: guanciale di suino stagionato",
    "Grasso e profumato: si taglia a cubetti e si fa sciogliere in padella come base del soffritto, senza olio.",
    ["Cipolla Bianca di Castrovillari D.E.C.O.", "Pomodoro Costoluto del Pollino", "Pane Casereccio di Cerchiara"],
    "Terre di Cosenza DOC Pollino Rosso"
  ),
  scheda(
    1554,
    "salume: soppressata di suino a grana grossa",
    "Il pepe nero si sente a ogni fetta: si taglia sottile per il tagliere e per il panino con il pane casereccio.",
    ["Pecorino del Pollino PAT", "Giardiniera di verdure del Pollino", "Pane Casereccio di Cerchiara"],
    'CIRÒ DOC Rosso Classico Superiore Riserva "0727" Magnum 1,5 Litri'
  ),
  scheda(
    1561,
    "olio extravergine monocultivar Roggianella",
    "Delicato, con una nota di mandorla: si usa a crudo su pesce, verdure e legumi, e non sopporta la frittura.",
    ["Fagioli Bianchi di Rotonda DOP", "Pomodoro Costoluto del Pollino", "Pane Casereccio di Cerchiara"],
    "Terre di Cosenza DOC Verbicaro Bianco"
  ),
  scheda(
    1562,
    "miele di sulla delle fioriture del Pollino",
    "Chiaro e quasi neutro, con un profumo di fiori di sulla: è il miele che non copre il sapore della ricotta e che si dà anche ai bambini.",
    ["Ricotta affumicata del Pollino", "Caprino di Morano", "Pane Casereccio di Cerchiara"],
    "Moscato al governo di Saracena"
  ),
  scheda(
    1563,
    "ortaggio DOP: patata della Sila",
    "Farinose e dolci: si lessano con la buccia, si schiacciano con l'olio o si fanno 'mpacchiuse in padella con la cipolla.",
    ["Cipolla Bianca di Castrovillari D.E.C.O.", "Olio Extra Vergine di Oliva del Pollino", "Peperoncino di Calabria IGP"],
    "Terre di Cosenza DOC Pollino Rosato"
  ),
  scheda(
    1568,
    "confettura di fichi cotta a lungo in casa",
    "Densa e dolce, con una nota di scorza: si spalma sul pane tostato o si serve con il pecorino stagionato al posto del miele.",
    ["Pecorino del Pollino PAT", "Pane Casereccio di Cerchiara", "Ricotta affumicata del Pollino"],
    "Moscato al governo di Saracena"
  ),
  scheda(
    1570,
    "dolce di pasta frolla con cioccolato e frutta secca",
    "Si mangia a fine pasto, in due bocconi: il ripieno è denso e dolce, e chiede un bicchiere di Moscato al governo.",
    ["Moscato al governo di Saracena", "Miele di Castagno del Pollino"],
    "Moscato al governo di Saracena"
  ),
  scheda(
    1571,
    "dolce natalizio fritto e glassato al miele",
    "Croccante fuori e morbido dentro: si prepara a Natale e si mangia con le mani, con un passito accanto.",
    ["Miele Millefiori del Pollino", "Torrone mielato di Bagnara Calabra"],
    "Moscato al governo di Saracena"
  ),
  scheda(
    1572,
    "dolce natalizio di sfoglia, noci, miele e mosto cotto",
    "Si taglia a fette e si serve a Natale: noci e mosto cotto fanno un dolce compatto, da accompagnare con un vino dolce.",
    ["Miele di Castagno del Pollino", "Bocconotto di Mormanno"],
    "Moscato al governo di Saracena"
  ),
  // --- Vini DOC / IGT ---
  scheda(
    1573,
    "vino rosso DOC, sottozona Pollino, da uve Magliocco",
    "Frutto scuro e tannino morbido: si beve con i salumi, con la pasta al ragù e con le carni arrosto, a 16 gradi.",
    ["Soppressata del Pollino", "Fileja di Tropea", "Pecorino del Pollino PAT"],
    null
  ),
  scheda(
    1574,
    "vino rosso DOC Riserva, sottozona Pollino",
    "Più struttura e affinamento lungo rispetto al Pollino rosso: si apre con le carni alla brace e con i formaggi stagionati.",
    ["Guanciale del Pollino", "Pecorino Crotonese DOP", "Salsiccia di Calabria DOP"],
    null
  ),
  scheda(
    1575,
    "vino rosato DOC secco, sottozona Pollino",
    "Fresco e di pronta beva: accompagna gli antipasti, le conserve e i piatti di verdure senza coprirli, servito a 10-12 gradi.",
    ["Giardiniera di verdure del Pollino", "Melanzane sott'olio del Pollino", "Olive schiacciate alla calabrese"],
    null
  ),
  scheda(
    1576,
    "vino rosso DOC, sottozona Verbicaro, da Magliocco dolce",
    "Caldo e speziato, con il frutto del Magliocco dolce: regge i piatti di carne, il maiale arrosto e i formaggi stagionati, a 16-18 gradi.",
    ["Salsiccia di Calabria DOP", "Capocollo di Calabria DOP", "Pecorino del Monte Poro DOP"],
    null
  ),
  scheda(
    1577,
    "vino bianco DOC, sottozona Verbicaro",
    "Sapido e agrumato: si beve con il pesce, con le verdure e con i formaggi freschi, ben freddo ma non ghiacciato.",
    ["Stocco di Mammola", "Caprino di Morano", "Finocchio di Isola Capo Rizzuto IGP"],
    null
  ),
  scheda(
    1578,
    "vino dolce e ossidativo di Saracena, da Moscato e mosto cotto",
    "Note di mosto cotto, fichi secchi e miele: si serve fresco a fine pasto, con i dolci di noci e mosto.",
    ["Pitta 'mpigliata del Pollino", "Bocconotto di Mormanno", "Ciotaredda di Castrovillari"],
    null
  ),
  // --- Salumi DOP ---
  scheda(
    1579,
    "salume DOP: capocollo di suino stagionato e leggermente affumicato",
    "Dolce e profumato: si taglia sottile per il tagliere, meglio se lasciato qualche minuto a temperatura ambiente prima di servirlo.",
    ["Pecorino del Pollino PAT", "Giardiniera di verdure del Pollino", "Pane Casereccio di Cerchiara"],
    "Terre di Cosenza DOC Pollino Rosso"
  ),
  scheda(
    1580,
    "salume DOP: pancetta arrotolata stagionata",
    "Da affettare sottile e mangiare sul pane, oppure da usare a cubetti per il soffritto dei sughi.",
    ["Pane Casereccio di Cerchiara", "Pecorino del Pollino PAT", "Pomodoro Costoluto del Pollino"],
    "Terre di Cosenza DOC Pollino Rosso"
  ),
  scheda(
    1581,
    "salume DOP: salsiccia di suino con pepe nero",
    "Stagionata in budello naturale: si taglia a rondelle per il tagliere o si sbriciola nel sugo della pasta.",
    ["Fileja di Tropea", "Pecorino del Pollino PAT", "Pane Casereccio di Cerchiara"],
    "Terre di Cosenza DOC Verbicaro Rosso"
  ),
  scheda(
    1582,
    "salume DOP: soppressata a grana grossa, stagionatura lenta",
    "Si taglia sottile, si sente il pepe, e con il pane e un formaggio stagionato è già un pasto.",
    ["Caciocavallo Silano DOP", "Pane Casereccio di Cerchiara", "Olive schiacciate alla calabrese"],
    'CIRÒ DOC Rosso Classico Superiore Riserva "0727" Magnum 1,5 Litri'
  ),
  scheda(
    1583,
    "formaggio ovino stagionato DOP del Crotonese",
    "Pasta compatta e sapore deciso: a scaglie per il tagliere, grattugiato sulla pasta, o con il miele di castagno sopra.",
    ["Miele di Castagno del Pollino", "Soppressata di Calabria DOP", "Pane Casereccio di Cerchiara"],
    "Terre di Cosenza DOC Pollino Riserva"
  ),
  // --- Frutta e ortaggi IGP ---
  scheda(
    1584,
    "frutta IGP: clementina tardiva di Calabria",
    "Dolci e senza semi: si mangiano a fine pasto o a merenda, e la buccia profumata si usa per i dolci.",
    ["Torrone mielato di Bagnara Calabra", "Bocconotto di Mormanno"],
    null
  ),
  scheda(
    1585,
    "ortaggio IGP: finocchio tondo di Isola Capo Rizzuto",
    "Croccante e dolce, con una nota di anice: crudo in pinzimonio, gratinato al forno o stufato con l'olio.",
    ["Olio Extra Vergine di Oliva del Pollino", "Pecorino del Pollino PAT", "Peperoncino di Calabria IGP"],
    "Terre di Cosenza DOC Verbicaro Bianco"
  ),
  scheda(
    1586,
    "frutta IGP: limone di Rocca Imperiale",
    "Buccia spessa e profumata, succo acidulo: si usa per i liquori, per le granite e per condire il pesce, e la scorza grattugiata sui dolci.",
    ["Liquore di finocchietto selvatico", "Alicette intere al peperoncino", "Bergamotto di Reggio Calabria DOP"],
    null
  ),
  scheda(
    1587,
    "spezia: peperoncino di Calabria essiccato in collana",
    "Da sbriciolare a crudo: il piccante è netto e immediato, e basta poco per dare carattere a una pasta o a un piatto di legumi.",
    ["Fileja di Tropea", "Fagioli Bianchi di Rotonda DOP", "Olio Extra Vergine di Oliva del Pollino"],
    "Terre di Cosenza DOC Pollino Rosato"
  ),
  // --- Oli DOP / IGP ---
  scheda(
    1588,
    "olio extravergine DOP dell'Alto Crotonese",
    "Fruttato medio con un amaro deciso: a crudo sui legumi e sulle bruschette, o per finire una zuppa di pesce.",
    ["Fagioli Bianchi di Rotonda DOP", "Pane Casereccio di Cerchiara", "Stocco di Mammola"],
    "Terre di Cosenza DOC Verbicaro Bianco"
  ),
  scheda(
    1589,
    "olio extravergine DOP del territorio bruzio",
    "Equilibrato, con un amaro che si sente ma non domina: su verdure grigliate, insalate e pasta, e in cucina per i soffritti leggeri.",
    ["Melanzana Rossa di Rotonda DOP", "Pomodoro Costoluto del Pollino", "Pane Casereccio di Cerchiara"],
    "Terre di Cosenza DOC Verbicaro Bianco"
  ),
  scheda(
    1590,
    "olio extravergine DOP della piana lametina",
    "Delicato, con finale di mandorla: si sposa con il pesce e con le verdure cotte, meglio a crudo.",
    ["Alicette intere al peperoncino", "Finocchio di Isola Capo Rizzuto IGP", "Pane Casereccio di Cerchiara"],
    "Terre di Cosenza DOC Verbicaro Bianco"
  ),
  scheda(
    1591,
    "olio extravergine IGP di Calabria",
    "Gusto equilibrato, buono su tutto: condisce l'insalata, i legumi e il pane senza imporre il proprio carattere.",
    ["Lenticchia di Mormanno", "Pane Casereccio di Cerchiara", "Pomodoro Costoluto del Pollino"],
    "Terre di Cosenza DOC Verbicaro Bianco"
  ),
  // --- Agrumi, cedro, fichi ---
  scheda(
    1592,
    "olio essenziale puro di bergamotto DOP",
    "Si usa a gocce: aromatizza liquori e dolci, e in cucina basta una goccia su una crema o su un filetto di pesce. Non è un succo da bere.",
    ["Marmellata di bergamotto 200 g", "Liquore di finocchietto selvatico"],
    null
  ),
  scheda(
    1593,
    "frutta DOP: cedro di Santa Maria del Cedro",
    "Buccia spessa e profumata, pochissimo succo: la scorza si candisce e si usa nei liquori e nei dolci, la polpa si mangia in insalata con l'olio.",
    ["Liquore di finocchietto selvatico", "Miele Millefiori del Pollino"],
    null
  ),
  scheda(
    1594,
    "frutta essiccata DOP: fico di Cosenza",
    "Dolci e con la buccia sottile: si mangiano così, con una mandorla dentro, o si usano nei dolci di Natale al posto dell'uvetta.",
    ["Pitta 'mpigliata del Pollino", "Torrone mielato di Bagnara Calabra", "Pecorino del Pollino PAT"],
    "Moscato al governo di Saracena"
  ),
  // --- Vini Ferrocinto e Lacrima Nera ---
  scheda(
    1595,
    "vino rosato fruttato dell'enoteca Ferrocinto",
    "Rosato di pronta beva: si beve giovane con gli antipasti, con il pesce e con le verdure, servito fresco.",
    ["Alicette intere al peperoncino", "Giardiniera di verdure del Pollino", "Caprino di Morano"],
    null
  ),
  scheda(
    1596,
    "vino rosso Ferrocinto Marmellone",
    "Frutto maturo e una nota speziata: regge la carne alla brace e i formaggi stagionati.",
    ["Salsiccia di Calabria DOP", "Pecorino Crotonese DOP", "Guanciale del Pollino"],
    null
  ),
  scheda(
    1597,
    "vino rosso IGP, Timpa del Principe Ferrocinto",
    "Asciutto e con tannino vivo, tipico del Pollino: si beve con i salumi, con la pasta al sugo e con le carni della tradizione.",
    ["Soppressata del Pollino", "Maccheroni al ferretto", "Pecorino del Pollino PAT"],
    null
  ),
  scheda(
    1598,
    "vino rosso Riserva: Lacrima Nera del Pollino 2012",
    "Speziato e maturo, con tannino morbido dopo l'affinamento: è il vino delle carni arrosto e dei piatti di caccia.",
    ["Salsiccia di Calabria DOP", "Pecorino del Monte Poro DOP", "Guanciale del Pollino"],
    null
  ),
  // --- Riso ---
  scheda(
    1599,
    "riso Carnaroli biologico della Piana di Sibari",
    "Chicco che tiene la cottura: si usa per i risotti, ma anche per il riso al forno con le verdure, con il pecorino a fine cottura.",
    ["Porcini freschi del Pollino", "Melanzana Rossa di Rotonda DOP", "Pecorino del Pollino PAT"],
    "Terre di Cosenza DOC Verbicaro Bianco"
  ),
  scheda(
    1600,
    "riso artigianale della Piana di Sibari",
    "Cuoce in poco tempo e resta sgranato: buono per un risotto semplice con olio e formaggio, o dentro una minestra di legumi.",
    ["Fagioli Bianchi di Rotonda DOP", "Pecorino del Pollino PAT", "Olio Extra Vergine di Oliva del Pollino"],
    "Terre di Cosenza DOC Verbicaro Bianco"
  ),
  // --- Funghi e tartufo ---
  scheda(
    1601,
    "tartufo nero del Pollino",
    "Profumo intenso e terroso: si usa a lamelle crude sui piatti caldi, sulla pasta al burro, sulle uova o su una carne appena cotta. Il calore porta via l'aroma, quindi si aggiunge all'ultimo.",
    ["Fileja di Tropea", "Patate della Sila D.O.P.", "Pecorino del Pollino PAT"],
    "Terre di Cosenza DOC Pollino Riserva"
  ),
  scheda(
    1602,
    "fungo fresco: porcino del Pollino",
    "Cappello sodo e profumo di sottobosco: si trifolano in padella con aglio e prezzemolo, si usano nel risotto o si conservano sott'olio.",
    ["Riso Carnaroli della Piana di Sibari", "Fileja di Tropea", "Olio Extra Vergine di Oliva del Pollino"],
    "Terre di Cosenza DOC Pollino Rosso"
  ),
  // --- Pesce conservato ---
  scheda(
    1604,
    "conserva di alici intere al peperoncino",
    "Si mangiano su una fetta di pane come antipasto, o si sciolgono in padella con l'olio per condire la pasta: il piccante tira su il sapore di mare.",
    ["Pane Casereccio di Cerchiara", "Olio Extra Vergine di Oliva del Pollino", "Peperoncino di Calabria IGP"],
    "Terre di Cosenza DOC Verbicaro Bianco"
  ),
  scheda(
    1606,
    "pesce conservato: stocco essiccato e salato di Mammola",
    "Va messo in ammollo per un giorno, poi si lessa con le patate o si cuoce in umido con pomodoro e olive; l'ammollo si cambia due o tre volte.",
    ["Patate della Sila D.O.P.", "Pomodoro Costoluto del Pollino", "Olive schiacciate alla calabrese"],
    "Terre di Cosenza DOC Verbicaro Bianco"
  ),
  // --- Liquore ---
  scheda(
    1607,
    "liquore artigianale al finocchietto selvatico",
    "Dolce con una nota di anice: si serve freddo, in bicchierino, a fine pasto o con i dolci secchi. Si beve, non si cucina.",
    ["Piparelle calabresi", "Torrone mielato di Bagnara Calabra"],
    null
  ),
  // --- Salume locale ---
  scheda(
    1608,
    "salume di testa di maiale stagionato, il guanciale calabrese",
    "Si taglia a fette sottili per il tagliere o a cubetti per il soffritto: è il grasso che fa partire i sughi della tradizione.",
    ["Pane Casereccio di Cerchiara", "Pecorino del Pollino PAT", "Pomodoro Costoluto del Pollino"],
    "Terre di Cosenza DOC Pollino Rosso"
  ),
  // --- Pasta tipica ---
  scheda(
    1609,
    "pasta di semola lavorata a mano, superficie irregolare",
    "Forma irregolare e superficie ruvida: vuole un sugo denso, la 'nduja o il sugo di maiale, e una grattugiata di pecorino a fine cottura.",
    ["’Nduja di Spilinga", "Guanciale del Pollino", "Pecorino del Pollino PAT"],
    "Terre di Cosenza DOC Pollino Riserva"
  ),
  // --- Bottarga ---
  scheda(
    1610,
    "conserva di pesce: bottarga di tonno a fette",
    "Sapida e marina: si mangia con olio e limone, o si grattugia sulla pasta aglio e olio appena spenta, senza cuocerla.",
    ["Olio Extra Vergine di Oliva del Pollino", "Limone di Rocca Imperiale IGP", "Pane Casereccio di Cerchiara"],
    "Terre di Cosenza DOC Verbicaro Bianco"
  ),
  // --- Legumi ---
  scheda(
    1612,
    "legume: fagiolo Cervineddru di Cariglio",
    "Piccolo e con la buccia fine: si cuoce in pentola con aglio e alloro e si condisce con l'olio a crudo, senza altri condimenti.",
    ["Olio Extra Vergine di Oliva del Pollino", "Pane Casereccio di Cerchiara", "Peperoncino di Calabria IGP"],
    "Terre di Cosenza DOC Pollino Rosato"
  ),
  // --- Cipolla di Tropea ---
  scheda(
    1614,
    "ortaggio fresco: cipolla rossa di Tropea",
    "Dolce e croccante, con poca acidità: cruda in insalata con olio e origano, o stufata lentamente fino a diventare una marmellata da formaggi.",
    ["Olio Extra Vergine di Oliva del Pollino", "Pecorino del Pollino PAT", "Origano selvatico del Pollino"],
    "Terre di Cosenza DOC Pollino Rosato"
  ),
  // --- Vini ---
  scheda(
    1615,
    "vino rosso DOC Cirò Riserva in magnum, da Gaglioppo",
    "Tannino vivo, frutto scuro e una nota di spezia: si apre con le carni, con il ragù e con i salumi stagionati.",
    ["Guanciale del Pollino", "Soppressata di Calabria DOP", "Pecorino Crotonese DOP"],
    null
  ),
  scheda(
    1616,
    "vino bianco IGP Calabria da uve Montonico",
    "Riflessi dorati, profumo ampio e acidità viva: si beve con il pesce, con le verdure e con gli antipasti di mare.",
    ["Alicette intere al peperoncino", "Stocco di Mammola", "Finocchio di Isola Capo Rizzuto IGP"],
    null
  ),
  scheda(
    1617,
    "olio extravergine da olive geracesi della Locride",
    "Delicato, con finale di mandorla: a crudo su pesce, verdure e legumi, senza cottura.",
    ["Stocco di Mammola", "Fagioli Bianchi di Rotonda DOP", "Pane Casereccio di Cerchiara"],
    "Terre di Cosenza DOC Verbicaro Bianco"
  ),
  scheda(
    1618,
    "legume: fagiolo pappalune dell'Aspromonte",
    "Grosso e farinoso: cuoce in zuppa con la cipolla e si mangia con l'olio a crudo e una fetta di pane.",
    ["Cipolla Bianca di Castrovillari D.E.C.O.", "Olio Extra Vergine di Oliva del Pollino", "Pane Casereccio di Cerchiara"],
    "Terre di Cosenza DOC Pollino Rosso"
  ),
  // --- Aglio ---
  scheda(
    1619,
    "ortaggio: aglio rosa storico di Nicastro",
    "Profumo intenso e sapore delicato: si usa a testa intera nel soffritto, o a spicchi sotto la carne arrosto.",
    ["Patate della Sila D.O.P.", "Olio Extra Vergine di Oliva del Pollino", "Pomodoro Costoluto del Pollino"],
    "Terre di Cosenza DOC Pollino Rosso"
  ),
  // --- Frutta ---
  scheda(
    1620,
    "frutta fresca: prugna tradizionale di Terranova Sappo Minulio",
    "Raccolta a fine luglio, dolce e succosa: si mangia al naturale o si usa per le confetture di casa, con poco zucchero.",
    ["Confetture  di fichi", "Pecorino del Pollino PAT"],
    null
  ),
  // --- Formaggi caprini ---
  scheda(
    1621,
    "formaggi caprini delle montagne dell'Aspromonte",
    "Freschi o appena stagionati: si mangiano con il pane caldo e un filo d'olio, o con il miele sopra. Alcuni sono freschi, quindi si tengono in frigo fino al momento di servirli.",
    ["Olio Extra Vergine di Oliva del Pollino", "Miele di Castagno del Pollino", "Pane Casereccio di Cerchiara"],
    "Terre di Cosenza DOC Verbicaro Bianco"
  ),
  // --- Dolci ---
  scheda(
    1623,
    "biscotti secchi di mandorla di Villa San Giovanni",
    "Secche e profumate di mandorla: si inzuppano nel vino dolce o nel latte, e a fine pasto chiudono la tavola.",
    ["Moscato al governo di Saracena", "Torrone mielato di Bagnara Calabra"],
    "Moscato al governo di Saracena"
  ),
  // --- Ortaggi ---
  scheda(
    1624,
    "ortaggio: melanzana violetta di Longobardi",
    "Polpa tenera e sapore dolce: si frigge a fette, si fa in parmigiana o si conserva sott'olio.",
    ["Olio Extra Vergine di Oliva del Pollino", "Pecorino del Pollino PAT", "Pomodoro Costoluto del Pollino"],
    "Terre di Cosenza DOC Pollino Rosato"
  ),
  scheda(
    1625,
    "ortaggio fresco: cipolla bianca del Pollino coltivata a Castrovillari",
    "Dolce e con poca acqua: si taglia a rondelle per l'insalata, si stufa per la frittata o si usa come base dei sughi.",
    ["Patate della Sila D.O.P.", "Olio Extra Vergine di Oliva del Pollino", "Pecorino del Pollino PAT"],
    "Terre di Cosenza DOC Verbicaro Bianco"
  ),
  scheda(
    1626,
    "frutta: arancia bionda tardiva di Trebisacce",
    "Succosa e dolce: si mangia a spicchi, si spreme a colazione o si usa per l'insalata con il finocchio.",
    ["Finocchio di Isola Capo Rizzuto IGP", "Olio Extra Vergine di Oliva del Pollino"],
    null
  ),
  // --- Formaggio della Locride ---
  scheda(
    1627,
    "formaggio a pasta filata di Ciminà, in provincia di Reggio Calabria",
    "Pasta compatta e sapore sapido: a fette, alla piastra, o grattugiato sulla pasta al forno.",
    ["Miele di Castagno del Pollino", "Soppressata del Pollino", "Pane Casereccio di Cerchiara"],
    "Terre di Cosenza DOC Pollino Riserva"
  ),
  // --- Salume di Belmonte ---
  scheda(
    1628,
    "salume stagionato di Belmonte Calabro, simile al culatello",
    "Stagionato a lungo e affettato sottile: si mangia da solo, con il pane, senza condimenti che coprano il profumo.",
    ["Pane Casereccio di Cerchiara", "Pecorino del Pollino PAT", "Giardiniera di verdure del Pollino"],
    "Terre di Cosenza DOC Pollino Riserva"
  ),
  // --- Pomodorino ---
  scheda(
    1629,
    "ortaggio: pomodorino siccagno coltivato senza irrigazione",
    "Piccolo e concentrato: si usa per la salsa, per i pomodori secchi o si mangia a crudo con l'olio.",
    ["Olio Extra Vergine di Oliva del Pollino", "Origano selvatico del Pollino", "Pecorino del Pollino PAT"],
    "Terre di Cosenza DOC Pollino Rosato"
  ),
  scheda(
    1630,
    "legume: fagiolo poverello bianco del Pollino",
    "Piccolo e con la buccia sottile: si cuoce in zuppa con l'olio e il peperoncino, o si condisce con la cipolla cruda.",
    ["Cipolla Bianca di Castrovillari D.E.C.O.", "Olio Extra Vergine di Oliva del Pollino", "Peperoncino di Calabria IGP"],
    "Terre di Cosenza DOC Pollino Rosato"
  ),
  scheda(
    1631,
    "vino dolce di Saracena, Moscato al governo con mosto cotto",
    "Dolce, con sentori di fico e miele: si serve a fine pasto con i dolci di noci o con il formaggio stagionato, a 10-12 gradi.",
    ["Pitta 'mpigliata del Pollino", "Pecorino del Pollino PAT", "Ciotaredda di Castrovillari"],
    null
  ),
];

// ---------------------------------------------------------------------------
// Frasi vietate: sono il segno che una scheda è stata riempita con un template.
// ---------------------------------------------------------------------------
const FRASI_VIETATE = [
  /prodotto dimostrativo/i,
  /selezione demo/i,
  /eccellenza/i,
  /ottimo con/i,
  /ideale per ogni/i,
  /da gustare in compagnia/i,
  /tipicità del territorio/i,
];
const PRODOTTO_FORMAGGIO = /formagg|latticin|ricotta|pecorin|cacioricott|caprin|caciocavall|felciat/;

/** Un prodotto è un vino se il catalogo lo classifica come tale (i vini hanno
 * voci duplicate in «Alimentari» con sottocategoria «Vino», quindi la
 * sottocategoria vale quanto la categoria). */
function eVinoDiCatalogo(p) {
  return /\bvini?\b|\bvino\b/i.test(`${p?.categoria ?? ""} ${p?.sottocategoria ?? ""}`);
}

/** Nomi duplicati nel catalogo: i vini si risolvono preferendo la voce «Vini». */
function cercaProdotto(indice, nome, preferisciVino = false) {
  const candidati = indice.get(chiaveNome(nome));
  if (!candidati || candidati.length === 0) return undefined;
  return preferisciVino ? candidati.find(eVinoDiCatalogo) ?? candidati[0] : candidati[0];
}

function validaSchede(prodotti) {
  const errori = [];
  const perChiave = new Map(prodotti.map((p) => [p.id, p]));
  const chiaviProdotti = new Map();
  for (const p of prodotti) {
    const k = chiaveNome(p.nome);
    if (!chiaviProdotti.has(k)) chiaviProdotti.set(k, []);
    chiaviProdotti.get(k).push(p);
  }
  const visti = new Set();
  for (const s of SCHEDE) {
    const prodotto = perChiave.get(s.id);
    if (!prodotto) {
      errori.push(`scheda orfana: il prodotto ${s.id} non è attivo nel catalogo`);
      continue;
    }
    if (visti.has(s.id)) errori.push(`scheda doppia per ${prodotto.nome} (${s.id})`);
    visti.add(s.id);
    if (s.natura.trim().length < 20) errori.push(`${prodotto.nome}: natura_reale troppo corta`);
    if (s.gusto.trim().length < 80) errori.push(`${prodotto.nome}: come_si_gusta troppo corto`);
    for (const vietata of FRASI_VIETATE) {
      if (vietata.test(`${s.natura} ${s.gusto}`)) {
        errori.push(`${prodotto.nome}: frase robotica «${vietata.source}»`);
      }
    }
    if (PRODOTTO_FORMAGGIO.test(chiaveNome(`${prodotto.nome} ${s.natura}`)) && /barattol|conserva sott'olio/i.test(s.gusto)) {
      errori.push(`${prodotto.nome}: un formaggio non si apre come un barattolo`);
    }
    for (const nomeComplementare of s.complementari) {
      const complementare = cercaProdotto(chiaviProdotti, nomeComplementare);
      if (!complementare) errori.push(`${prodotto.nome}: abbinamento inesistente «${nomeComplementare}»`);
      else if (complementare.id === s.id) errori.push(`${prodotto.nome}: abbinato a se stesso`);
    }
    if (s.vino) {
      const vino = cercaProdotto(chiaviProdotti, s.vino, true);
      if (!vino) errori.push(`${prodotto.nome}: vino inesistente «${s.vino}»`);
      else if (!eVinoDiCatalogo(vino)) {
        errori.push(`${prodotto.nome}: «${s.vino}» non è un vino del catalogo`);
      }
    }
  }
  for (const prodotto of prodotti) {
    if (!visti.has(prodotto.id)) errori.push(`prodotto attivo senza scheda: ${prodotto.nome} (${prodotto.id})`);
  }
  return { errori, chiaviProdotti };
}

function recordScheda(s, prodottiPerId, prodottiPerChiave) {
  const prodotto = prodottiPerId.get(s.id);
  const abbinamenti = s.complementari
    .map((nome) => cercaProdotto(prodottiPerChiave, nome)?.nome)
    .filter(Boolean);
  const vino = s.vino ? cercaProdotto(prodottiPerChiave, s.vino, true)?.nome ?? null : null;
  return {
    prodottoId: s.id,
    nome: prodotto.nome,
    naturaReale: s.natura,
    comeSiGusta: s.gusto,
    abbinamentiConsigliati: { prodotti: abbinamenti, vino },
  };
}

function scriviDataset(record) {
  const righe = record.map((r) =>
    [
      "  {",
      `    prodottoId: ${r.prodottoId},`,
      `    nome: ${JSON.stringify(r.nome)},`,
      `    naturaReale: ${JSON.stringify(r.naturaReale)},`,
      `    comeSiGusta: ${JSON.stringify(r.comeSiGusta)},`,
      `    abbinamentiConsigliati: {`,
      `      prodotti: ${JSON.stringify(r.abbinamentiConsigliati.prodotti)},`,
      `      vino: ${JSON.stringify(r.abbinamentiConsigliati.vino)},`,
      "    },",
      "  },",
    ].join("\n")
  );
  const contenuto = `/**
 * FILE GENERATO da scripts/arricchisci-memoria-pino.mjs — non modificare a mano.
 * Una scheda verificata per ogni prodotto attivo del catalogo: natura reale,
 * come si gusta davvero nella tradizione calabrese, abbinamenti reali.
 */

export type SchedaProdottoPinoVerificata = {
  prodottoId: number;
  nome: string;
  naturaReale: string;
  comeSiGusta: string;
  abbinamentiConsigliati: { prodotti: string[]; vino: string | null };
};

export const SCHEDE_PRODOTTI_PINO_VERIFICATE: readonly SchedaProdottoPinoVerificata[] = [
${righe.join("\n")}
];
`;
  fs.writeFileSync(FILE_DATASET, contenuto, "utf8");
}

function stampaCampione(record) {
  const richiesti = [
    "Cacioricotta del Pollino",
    "Giardiniera di verdure del Pollino",
    "Miele di Castagno del Pollino",
    "Liquirizia di Calabria DOP",
    "Stroncatura calabrese",
    "Olive schiacciate alla calabrese",
  ];
  for (const nome of richiesti) {
    const r = record.find((x) => x.nome === nome);
    if (!r) {
      console.log(`\n!! ${nome}: scheda assente`);
      continue;
    }
    console.log(`\n${r.nome} (${r.prodottoId})`);
    console.log(`  natura:   ${r.naturaReale}`);
    console.log(`  si gusta: ${r.comeSiGusta}`);
    console.log(`  con:      ${r.abbinamentiConsigliati.prodotti.join(", ") || "—"}`);
    console.log(`  vino:     ${r.abbinamentiConsigliati.vino ?? "—"}`);
  }
}

async function scriviSuSupabase(record) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const chiave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !chiave) return console.log("\nSupabase non configurato: dataset scritto solo su file.");
  const intestazioni = {
    apikey: chiave,
    Authorization: `Bearer ${chiave}`,
    "Content-Type": "application/json",
  };
  const verifica = await fetch(`${url}/rest/v1/pino_memoria_prodotti?select=prodotto_id&limit=1`, {
    headers: intestazioni,
  });
  if (!verifica.ok) {
    console.log(
      "\nTabella pino_memoria_prodotti assente: applica la migration\n" +
        "  supabase/migrations/20261201120000_pino_memoria_prodotti.sql\n" +
        "poi rilancia questo script per allineare Supabase al dataset."
    );
    return;
  }
  const righe = record.map((r) => ({
    prodotto_id: r.prodottoId,
    nome: r.nome,
    natura_reale: r.naturaReale,
    come_si_gusta: r.comeSiGusta,
    abbinamenti_consigliati: r.abbinamentiConsigliati,
    verificata_il: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }));
  const risposta = await fetch(`${url}/rest/v1/pino_memoria_prodotti?on_conflict=prodotto_id`, {
    method: "POST",
    headers: { ...intestazioni, Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify(righe),
  });
  if (!risposta.ok) {
    console.log(`\nScrittura su Supabase fallita (${risposta.status}): ${await risposta.text()}`);
    return;
  }
  console.log(`\nSupabase: ${righe.length} schede scritte in pino_memoria_prodotti.`);
}

async function main() {
  caricaEnv(path.join(RADICE, ".env.local"));
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const chiave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !chiave) throw new Error("NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY assenti in .env.local");

  const risposta = await fetch(
    `${url}/rest/v1/prodotti?select=id,nome,categoria,sottocategoria,descrizione&attivo=eq.true&order=id&limit=2000`,
    { headers: { apikey: chiave, Authorization: `Bearer ${chiave}` } }
  );
  if (!risposta.ok) throw new Error(`Lettura prodotti fallita: HTTP ${risposta.status}`);
  const prodotti = (await risposta.json()).map((p) => ({ ...p, id: Number(p.id) }));
  console.log(`Prodotti attivi letti da Supabase: ${prodotti.length}`);

  const { errori, chiaviProdotti } = validaSchede(prodotti);
  if (errori.length > 0) {
    console.error(`\nValidazione fallita (${errori.length} problemi):`);
    for (const errore of errori) console.error(` - ${errore}`);
    process.exitCode = 1;
    return;
  }

  const prodottiPerId = new Map(prodotti.map((p) => [p.id, p]));
  const record = SCHEDE.slice()
    .sort((a, b) => a.id - b.id)
    .map((s) => recordScheda(s, prodottiPerId, chiaviProdotti));

  scriviDataset(record);
  console.log(`Dataset scritto: lib/assistente/memoria-prodotti-pino-dati.ts (${record.length} schede)`);
  stampaCampione(record);
  if (!SOLO_DATASET) await scriviSuSupabase(record);
}

main().catch((errore) => {
  console.error("Errore:", errore.message);
  process.exitCode = 1;
});
