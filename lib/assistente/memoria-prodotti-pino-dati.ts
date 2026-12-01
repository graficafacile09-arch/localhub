/**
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
  {
    prodottoId: 1371,
    nome: "Cipolla Bianca di Castrovillari D.E.C.O.",
    naturaReale: "ortaggio fresco: ecotipo di cipolla bianca di Castrovillari",
    comeSiGusta: "Cruda è dolce e croccante, con un finale appena piccante che non brucia: si taglia a velo per l'insalata, oppure si stufa piano in padella con olio e sale finché diventa morbida e dorata.",
    abbinamentiConsigliati: {
      prodotti: ["Olio Extra Vergine di Oliva del Pollino","Peperone di Senise IGP (fresco)","Pecorino del Pollino PAT"],
      vino: "Terre di Cosenza DOC Verbicaro Bianco",
    },
  },
  {
    prodottoId: 1372,
    nome: "Filetti di Cipolla Bianca di Castrovillari D.E.C.O.",
    naturaReale: "conserva artigianale di cipolla bianca in olio",
    comeSiGusta: "I filetti di cipolla, conservati in olio, restano croccanti e dolci: si mangiano così, su una fetta di pane casereccio, o dentro un'insalata di patate lesse.",
    abbinamentiConsigliati: {
      prodotti: ["Pane Casereccio di Cerchiara","Pecorino del Pollino PAT","Patate della Sila D.O.P."],
      vino: "Terre di Cosenza DOC Pollino Rosato",
    },
  },
  {
    prodottoId: 1373,
    nome: "Dolcezza di Cipolla Bianca di Castrovillari D.E.C.O.",
    naturaReale: "confettura di cipolla bianca caramellata",
    comeSiGusta: "Confettura di cipolla cotta a lungo: dolce con una punta acida, si serve con i formaggi stagionati o su una fetta di pane tostato con la ricotta.",
    abbinamentiConsigliati: {
      prodotti: ["Pecorino del Pollino PAT","Ricotta affumicata del Pollino","Pane Casereccio di Cerchiara"],
      vino: "Moscato al governo di Saracena",
    },
  },
  {
    prodottoId: 1374,
    nome: "Miele Millefiori del Pollino",
    naturaReale: "miele millefiori dei pascoli del Pollino",
    comeSiGusta: "Miele chiaro e profumato, con una nota di fiori di campo e un finale appena acidulo: a colazione si sposa con la ricotta e il pane caldo, e sul tagliere addolcisce il pecorino.",
    abbinamentiConsigliati: {
      prodotti: ["Ricotta affumicata del Pollino","Pecorino del Pollino PAT","Pane Casereccio di Cerchiara"],
      vino: "Moscato al governo di Saracena",
    },
  },
  {
    prodottoId: 1375,
    nome: "Miele di Castagno del Pollino",
    naturaReale: "miele di castagno del Parco Nazionale del Pollino",
    comeSiGusta: "Scuro, denso e dal gusto deciso, con una lieve amarezza che resta in bocca: è il miele che in Calabria si mette sul formaggio stagionato e sulla ricotta, più che nel tè.",
    abbinamentiConsigliati: {
      prodotti: ["Pecorino Crotonese DOP","Ricotta affumicata del Pollino","Pane Casereccio di Cerchiara"],
      vino: "Moscato al governo di Saracena",
    },
  },
  {
    prodottoId: 1376,
    nome: "Olio Extra Vergine di Oliva del Pollino",
    naturaReale: "olio extravergine di oliva del Pollino",
    comeSiGusta: "Fruttato medio con note di erba e carciofo, e un amaro che si sente alla fine: a crudo su legumi e verdure cotte, o appena spento il fuoco su una pasta con i porcini.",
    abbinamentiConsigliati: {
      prodotti: ["Pane Casereccio di Cerchiara","Fagioli Bianchi di Rotonda DOP","Porcini freschi del Pollino"],
      vino: "Terre di Cosenza DOC Verbicaro Bianco",
    },
  },
  {
    prodottoId: 1377,
    nome: "Vino Magliocco del Pollino",
    naturaReale: "vino rosso da uve Magliocco del Pollino",
    comeSiGusta: "Rosso di buon corpo, con frutto scuro, spezia dolce e tannino morbido: si beve con i piatti di carne della tradizione e con i salumi stagionati, a 16-18 gradi.",
    abbinamentiConsigliati: {
      prodotti: ["Soppressata del Pollino","Guanciale del Pollino","Pecorino del Pollino PAT"],
      vino: null,
    },
  },
  {
    prodottoId: 1378,
    nome: "Ciotaredda di Castrovillari",
    naturaReale: "dolce da forno di farina, noci, mosto cotto e miele",
    comeSiGusta: "Dolcetto di pasta soda con noci, mosto cotto e miele: si spezza con le mani a fine pasto, con un bicchiere di Moscato al governo accanto.",
    abbinamentiConsigliati: {
      prodotti: ["Miele di Castagno del Pollino","Pitta 'mpigliata del Pollino"],
      vino: "Moscato al governo di Saracena",
    },
  },
  {
    prodottoId: 1488,
    nome: "Pane Casereccio di Cerchiara",
    naturaReale: "pane casereccio di semola con lievito madre",
    comeSiGusta: "Crosta scura e mollica compatta, con il profumo acidulo del lievito madre: si taglia a fette e si tosta, ed è la base delle bruschette con olio, pomodoro e origano.",
    abbinamentiConsigliati: {
      prodotti: ["Olio Extra Vergine di Oliva del Pollino","Origano selvatico del Pollino","Pomodoro Costoluto del Pollino"],
      vino: "Terre di Cosenza DOC Pollino Rosato",
    },
  },
  {
    prodottoId: 1490,
    nome: "Lagane calabresi",
    naturaReale: "pasta fresca di farina e acqua, senza uovo",
    comeSiGusta: "Sfoglie larghe e ruvide: si cuociono con i ceci o i fagioli in una zuppa densa, oppure con un sugo di pomodoro e una spolverata di pecorino.",
    abbinamentiConsigliati: {
      prodotti: ["Fagioli Bianchi di Rotonda DOP","Pecorino del Pollino PAT","Pomodoro Costoluto del Pollino"],
      vino: "Terre di Cosenza DOC Pollino Rosso",
    },
  },
  {
    prodottoId: 1491,
    nome: "Strascinati farina 00",
    naturaReale: "pasta fresca di semola trascinata a mano",
    comeSiGusta: "Superficie ruvida che trattiene il sugo: si condisce con la 'nduja sciolta nell'olio o con un ragù di salsiccia, e regge bene anche le verdure.",
    abbinamentiConsigliati: {
      prodotti: ["’Nduja di Spilinga","Salsiccia di Calabria DOP","Melanzana Rossa di Rotonda DOP"],
      vino: "Terre di Cosenza DOC Pollino Rosso",
    },
  },
  {
    prodottoId: 1507,
    nome: "Olio extravergine d’oliva calabrese",
    naturaReale: "olio extravergine di oliva calabrese",
    comeSiGusta: "Olio di uso quotidiano, dal fruttato gentile: condisce i legumi, le verdure grigliate e il pane senza coprire il sapore del piatto.",
    abbinamentiConsigliati: {
      prodotti: ["Pane Casereccio di Cerchiara","Lenticchia di Mormanno","Melanzane sott'olio del Pollino"],
      vino: "Terre di Cosenza DOC Verbicaro Bianco",
    },
  },
  {
    prodottoId: 1508,
    nome: "Pecorino del Monte Poro DOP",
    naturaReale: "formaggio ovino stagionato DOP del Monte Poro",
    comeSiGusta: "Stagionato in forme tradizionali, ha pasta compatta e sapore pieno e sapido: si taglia a scaglie per il tagliere, si grattugia sulla pasta o si mangia con un cucchiaino di miele.",
    abbinamentiConsigliati: {
      prodotti: ["Miele di Castagno del Pollino","Soppressata del Pollino","Pane Casereccio di Cerchiara"],
      vino: "Terre di Cosenza DOC Pollino Rosso",
    },
  },
  {
    prodottoId: 1509,
    nome: "Cipolla bianca di Castrovillari",
    naturaReale: "ortaggio fresco: cipolla bianca dolce di Castrovillari",
    comeSiGusta: "Dolce e croccante, con poca acidità: cruda in insalata con olio e origano, oppure ripiena e cotta al forno con pane raffermo e pecorino.",
    abbinamentiConsigliati: {
      prodotti: ["Olio Extra Vergine di Oliva del Pollino","Origano selvatico del Pollino","Pecorino del Pollino PAT"],
      vino: "Terre di Cosenza DOC Verbicaro Bianco",
    },
  },
  {
    prodottoId: 1510,
    nome: "’Nduja di Spilinga",
    naturaReale: "salume spalmabile piccante di suino con peperoncino",
    comeSiGusta: "Morbida e piccante, si spalma sul pane caldo o si scioglie in padella come base del sugo: il piccante arriva dopo il grasso, non davanti.",
    abbinamentiConsigliati: {
      prodotti: ["Pane Casereccio di Cerchiara","Fileja di Tropea","Pecorino del Pollino PAT"],
      vino: "CIRÒ DOC Rosso Classico Superiore Riserva \"0727\" Magnum 1,5 Litri",
    },
  },
  {
    prodottoId: 1511,
    nome: "Liquirizia di Calabria DOP",
    naturaReale: "radice di liquirizia pura di Calabria DOP",
    comeSiGusta: "Radice da masticare o da lasciare in infusione: sapore dolce e legnoso, con un amaro che arriva alla fine. In Calabria si mastica a fine pasto o si usa per aromatizzare dolci e liquori.",
    abbinamentiConsigliati: {
      prodotti: ["Bocconotto di Mormanno","Miele di sulla del Pollino"],
      vino: "Moscato al governo di Saracena",
    },
  },
  {
    prodottoId: 1512,
    nome: "Piparelle calabresi",
    naturaReale: "biscotti secchi di mandorla e spezie",
    comeSiGusta: "Croccanti e profumati di mandorla: si inzuppano nel vino dolce o nel latte, si sgranocchiano a fine pasto e durano a lungo in dispensa.",
    abbinamentiConsigliati: {
      prodotti: ["Moscato al governo di Saracena","Torrone mielato di Bagnara Calabra"],
      vino: "Moscato al governo di Saracena",
    },
  },
  {
    prodottoId: 1513,
    nome: "Fileja di Tropea",
    naturaReale: "pasta di semola arrotolata a mano, formato fileja",
    comeSiGusta: "Cava al centro e ruvida fuori, trattiene il sugo: in Calabria si serve con la 'nduja, con il ragù di capra o con le melanzane.",
    abbinamentiConsigliati: {
      prodotti: ["’Nduja di Spilinga","Melanzana Rossa di Rotonda DOP","Pecorino del Pollino PAT"],
      vino: "Terre di Cosenza DOC Pollino Rosso",
    },
  },
  {
    prodottoId: 1514,
    nome: "Torrone mielato di Bagnara Calabra",
    naturaReale: "torrone di mandorle tostate e miele",
    comeSiGusta: "Mandorle tostate legate da miele e zucchero: si taglia a fette sottili e si mangia a fine pasto con un passito, oppure si regala nelle feste.",
    abbinamentiConsigliati: {
      prodotti: ["Miele Millefiori del Pollino","Piparelle calabresi"],
      vino: "Moscato al governo di Saracena",
    },
  },
  {
    prodottoId: 1517,
    nome: "Maccheroni al ferretto",
    naturaReale: "pasta fresca cavata col ferretto",
    comeSiGusta: "Maccheroni cavi dalla superficie ruvida: si condiscono con un sugo di carne cotto a lungo o con la 'nduja sciolta nell'olio.",
    abbinamentiConsigliati: {
      prodotti: ["’Nduja di Spilinga","Salsiccia di Calabria DOP","Pecorino del Pollino PAT"],
      vino: "Terre di Cosenza DOC Pollino Riserva",
    },
  },
  {
    prodottoId: 1518,
    nome: "Olive schiacciate alla calabrese",
    naturaReale: "conserva di olive schiacciate in salamoia",
    comeSiGusta: "Olive schiacciate e messe in salamoia con finocchietto e peperoncino: si portano in tavola come antipasto con il pane, accanto a un salume.",
    abbinamentiConsigliati: {
      prodotti: ["Pane Casereccio di Cerchiara","Soppressata del Pollino","Peperoncino di Calabria IGP"],
      vino: "Terre di Cosenza DOC Pollino Rosato",
    },
  },
  {
    prodottoId: 1519,
    nome: "Taralli calabresi",
    naturaReale: "prodotto da forno: taralli di farina e olio",
    comeSiGusta: "Croccanti e asciutti, da sgranocchiare con il salume o da inzuppare nel vino: sono lo spezzafame del tagliere calabrese.",
    abbinamentiConsigliati: {
      prodotti: ["Capocollo di Calabria DOP","Olive schiacciate alla calabrese","Pecorino del Pollino PAT"],
      vino: "Terre di Cosenza DOC Pollino Rosato",
    },
  },
  {
    prodottoId: 1520,
    nome: "Miele al bergamotto 250 g",
    naturaReale: "miele aromatizzato al bergamotto",
    comeSiGusta: "Miele delicato con l'aroma del bergamotto, che si sente al naso prima che in bocca: perfetto sulla ricotta, sui formaggi freschi o sul pane tostato a colazione.",
    abbinamentiConsigliati: {
      prodotti: ["Ricotta affumicata del Pollino","Caprino di Morano","Pane Casereccio di Cerchiara"],
      vino: "Moscato al governo di Saracena",
    },
  },
  {
    prodottoId: 1521,
    nome: "Miele millefiori 500 g",
    naturaReale: "miele millefiori da fioriture miste di collina",
    comeSiGusta: "Dolce e tondo, di uso quotidiano: a colazione, per dolcificare lo yogurt o per accompagnare un formaggio fresco.",
    abbinamentiConsigliati: {
      prodotti: ["Ricotta affumicata del Pollino","Caprino di Morano","Pane Casereccio di Cerchiara"],
      vino: "Moscato al governo di Saracena",
    },
  },
  {
    prodottoId: 1522,
    nome: "Marmellata di bergamotto 200 g",
    naturaReale: "confettura di bergamotto",
    comeSiGusta: "Sapore amaro-dolce e molto aromatico: si spalma sul pane tostato o si serve con i formaggi stagionati al posto del miele.",
    abbinamentiConsigliati: {
      prodotti: ["Pecorino del Pollino PAT","Pane Casereccio di Cerchiara","Ricotta affumicata del Pollino"],
      vino: "Moscato al governo di Saracena",
    },
  },
  {
    prodottoId: 1526,
    nome: "Melanzana Rossa di Rotonda DOP",
    naturaReale: "ortaggio DOP: melanzana rossa di Rotonda",
    comeSiGusta: "Polpa compatta e dolce, con pochi semi: si griglia a fette, si frigge per la parmigiana calabrese o si conserva sott'olio, senza spurgarla a lungo.",
    abbinamentiConsigliati: {
      prodotti: ["Olio Extra Vergine di Oliva del Pollino","Pecorino del Pollino PAT","Pomodoro Costoluto del Pollino"],
      vino: "Terre di Cosenza DOC Pollino Rosato",
    },
  },
  {
    prodottoId: 1527,
    nome: "Peperone di Senise IGP (fresco)",
    naturaReale: "ortaggio IGP: peperone dolce di Senise",
    comeSiGusta: "Buccia sottile e polpa dolce: si cuoce a peperonata con olio e cipolla, si ripiena al forno o si frigge in padella con le patate.",
    abbinamentiConsigliati: {
      prodotti: ["Cipolla Bianca di Castrovillari D.E.C.O.","Patate della Sila D.O.P.","Olio Extra Vergine di Oliva del Pollino"],
      vino: "Terre di Cosenza DOC Verbicaro Rosso",
    },
  },
  {
    prodottoId: 1528,
    nome: "Crusco di Senise (in polvere)",
    naturaReale: "condimento: peperone di Senise essiccato e macinato",
    comeSiGusta: "Una spolverata a crudo su pasta aglio e olio, sulle patate 'mpacchiuse o sulle uova dà il piccante secco della cucina calabrese: si aggiunge a fine cottura, mai durante.",
    abbinamentiConsigliati: {
      prodotti: ["Patate della Sila D.O.P.","Fileja di Tropea","Olio Extra Vergine di Oliva del Pollino"],
      vino: "Terre di Cosenza DOC Pollino Rosato",
    },
  },
  {
    prodottoId: 1529,
    nome: "Pomodoro Costoluto del Pollino",
    naturaReale: "ortaggio fresco da salsa: pomodoro costoluto del Pollino",
    comeSiGusta: "Polpa densa e pochi semi, dolcezza naturale: si usa per la salsa cotta a lungo, per i pomodori ripieni o a fette con olio e origano.",
    abbinamentiConsigliati: {
      prodotti: ["Origano selvatico del Pollino","Olio Extra Vergine di Oliva del Pollino","Pane Casereccio di Cerchiara"],
      vino: "Terre di Cosenza DOC Pollino Rosato",
    },
  },
  {
    prodottoId: 1530,
    nome: "Lenticchia di Mormanno",
    naturaReale: "legume: lenticchia minuta di Mormanno",
    comeSiGusta: "Cuoce in pochi minuti e non si sfalda: in zuppa con un soffritto di cipolla, o condita con olio a crudo e una fetta di pane.",
    abbinamentiConsigliati: {
      prodotti: ["Cipolla Bianca di Castrovillari D.E.C.O.","Olio Extra Vergine di Oliva del Pollino","Guanciale del Pollino"],
      vino: "Terre di Cosenza DOC Pollino Rosso",
    },
  },
  {
    prodottoId: 1531,
    nome: "Fagioli Bianchi di Rotonda DOP",
    naturaReale: "legume DOP: fagiolo bianco di Rotonda",
    comeSiGusta: "Buccia fine e sapore delicato: si cuoce in pentola con aglio e alloro, si mangia con un filo d'olio e pane, o diventa la base di una pasta e fagioli densa.",
    abbinamentiConsigliati: {
      prodotti: ["Lagane calabresi","Olio Extra Vergine di Oliva del Pollino","Pane Casereccio di Cerchiara"],
      vino: "Terre di Cosenza DOC Pollino Rosso",
    },
  },
  {
    prodottoId: 1535,
    nome: "Origano selvatico del Pollino",
    naturaReale: "spezia: origano selvatico essiccato all'ombra",
    comeSiGusta: "Profumo forte e leggermente mentolato: poche foglie sul pomodoro, sulle melanzane grigliate o sulla bruschetta appena tolta dal fuoco.",
    abbinamentiConsigliati: {
      prodotti: ["Pomodoro Costoluto del Pollino","Melanzana Rossa di Rotonda DOP","Olio Extra Vergine di Oliva del Pollino"],
      vino: "Terre di Cosenza DOC Verbicaro Bianco",
    },
  },
  {
    prodottoId: 1537,
    nome: "Pomodori secchi sott'olio del Pollino",
    naturaReale: "conserva sott'olio: pomodori secchi del Pollino",
    comeSiGusta: "Pomodori essiccati al sole e conservati in olio: si mangiano su una bruschetta calda o in un antipasto, con il loro sapore concentrato di sole.",
    abbinamentiConsigliati: {
      prodotti: ["Pane Casereccio di Cerchiara","Pecorino del Pollino PAT","Olive schiacciate alla calabrese"],
      vino: "Terre di Cosenza DOC Pollino Rosato",
    },
  },
  {
    prodottoId: 1538,
    nome: "Melanzane sott'olio del Pollino",
    naturaReale: "conserva sott'olio: melanzane a fette",
    comeSiGusta: "Morbide e saporite, conservate in olio: si servono come antipasto con il pane, o dentro un panino con la soppressata.",
    abbinamentiConsigliati: {
      prodotti: ["Pane Casereccio di Cerchiara","Soppressata del Pollino","Pecorino del Pollino PAT"],
      vino: "Terre di Cosenza DOC Pollino Rosato",
    },
  },
  {
    prodottoId: 1542,
    nome: "Giardiniera di verdure del Pollino",
    naturaReale: "conserva di verdure di stagione in agrodolce",
    comeSiGusta: "Verdure croccanti con un finale di aceto: si portano in tavola come contorno freddo o come antipasto accanto ai salumi, e il loro agrodolce pulisce il palato.",
    abbinamentiConsigliati: {
      prodotti: ["Soppressata del Pollino","Pecorino del Pollino PAT","Pane Casereccio di Cerchiara"],
      vino: "Terre di Cosenza DOC Pollino Rosato",
    },
  },
  {
    prodottoId: 1544,
    nome: "Farina di grani antichi del Pollino",
    naturaReale: "farina macinata da grani antichi del Pollino",
    comeSiGusta: "Profumo di grano e colore paglierino: si usa per il pane a lievitazione naturale, per la pasta fatta in casa e per i dolci rustici, con una resa che chiede più acqua.",
    abbinamentiConsigliati: {
      prodotti: ["Pane Casereccio di Cerchiara","Patate della Sila D.O.P.","Miele di Castagno del Pollino"],
      vino: null,
    },
  },
  {
    prodottoId: 1545,
    nome: "Caciocavallo Silano DOP",
    naturaReale: "formaggio DOP a pasta filata, stagionato",
    comeSiGusta: "Pasta compatta e sapore che da dolce diventa sapido con la stagionatura: a fette sul tagliere, alla piastra, o grattugiato su una pasta al forno.",
    abbinamentiConsigliati: {
      prodotti: ["Miele di Castagno del Pollino","Soppressata del Pollino","Pane Casereccio di Cerchiara"],
      vino: "Terre di Cosenza DOC Pollino Rosso",
    },
  },
  {
    prodottoId: 1546,
    nome: "Pecorino del Pollino PAT",
    naturaReale: "formaggio ovino stagionato PAT del Pollino",
    comeSiGusta: "Pieno e sapido: si taglia a scaglie con il miele sopra, si grattugia sulle lagane o si porta in tavola con il salume.",
    abbinamentiConsigliati: {
      prodotti: ["Miele di Castagno del Pollino","Guanciale del Pollino","Pane Casereccio di Cerchiara"],
      vino: "Terre di Cosenza DOC Pollino Rosso",
    },
  },
  {
    prodottoId: 1547,
    nome: "Caprino di Morano",
    naturaReale: "formaggio caprino fresco di Morano Calabro",
    comeSiGusta: "Pasta morbida e sapore deciso di capra: si mangia con un filo d'olio e pepe, o con un cucchiaino di miele e pane caldo.",
    abbinamentiConsigliati: {
      prodotti: ["Olio Extra Vergine di Oliva del Pollino","Miele Millefiori del Pollino","Pane Casereccio di Cerchiara"],
      vino: "Terre di Cosenza DOC Verbicaro Bianco",
    },
  },
  {
    prodottoId: 1548,
    nome: "Felciata di Morano PAT",
    naturaReale: "formaggio stagionato avvolto nelle felci",
    comeSiGusta: "Le felci lasciano sulla crosta un profumo erbaceo e una nota amara: si taglia a scaglie con il pane, o si grattugia sulla pasta.",
    abbinamentiConsigliati: {
      prodotti: ["Pane Casereccio di Cerchiara","Miele di Castagno del Pollino","Soppressata del Pollino"],
      vino: "Terre di Cosenza DOC Pollino Rosso",
    },
  },
  {
    prodottoId: 1549,
    nome: "Ricotta affumicata del Pollino",
    naturaReale: "latticino: ricotta ovina affumicata",
    comeSiGusta: "Asciutta e profumata di legno: si grattugia sui ravioli e sulla pasta al forno, oppure si mangia a scaglie con il miele.",
    abbinamentiConsigliati: {
      prodotti: ["Fileja di Tropea","Miele di Castagno del Pollino","Pane Casereccio di Cerchiara"],
      vino: "Terre di Cosenza DOC Pollino Rosso",
    },
  },
  {
    prodottoId: 1550,
    nome: "Cacioricotta del Pollino",
    naturaReale: "formaggio estivo di latte di capra e pecora",
    comeSiGusta: "Pasta soda e sapore di latte ed erba: si porta a tavola a scaglie con il pane e un filo d'olio, oppure si grattugia sulla pasta. Con la stagionatura diventa più sapido e regge anche il miele sopra.",
    abbinamentiConsigliati: {
      prodotti: ["Pane Casereccio di Cerchiara","Olio Extra Vergine di Oliva del Pollino","Miele di Castagno del Pollino"],
      vino: "Terre di Cosenza DOC Pollino Rosso",
    },
  },
  {
    prodottoId: 1553,
    nome: "Guanciale del Pollino",
    naturaReale: "salume: guanciale di suino stagionato",
    comeSiGusta: "Grasso e profumato: si taglia a cubetti e si fa sciogliere in padella come base del soffritto, senza olio.",
    abbinamentiConsigliati: {
      prodotti: ["Cipolla Bianca di Castrovillari D.E.C.O.","Pomodoro Costoluto del Pollino","Pane Casereccio di Cerchiara"],
      vino: "Terre di Cosenza DOC Pollino Rosso",
    },
  },
  {
    prodottoId: 1554,
    nome: "Soppressata del Pollino",
    naturaReale: "salume: soppressata di suino a grana grossa",
    comeSiGusta: "Il pepe nero si sente a ogni fetta: si taglia sottile per il tagliere e per il panino con il pane casereccio.",
    abbinamentiConsigliati: {
      prodotti: ["Pecorino del Pollino PAT","Giardiniera di verdure del Pollino","Pane Casereccio di Cerchiara"],
      vino: "CIRÒ DOC Rosso Classico Superiore Riserva \"0727\" Magnum 1,5 Litri",
    },
  },
  {
    prodottoId: 1561,
    nome: "Olio EVO monocultivar Roggianella",
    naturaReale: "olio extravergine monocultivar Roggianella",
    comeSiGusta: "Delicato, con una nota di mandorla: si usa a crudo su pesce, verdure e legumi, e non sopporta la frittura.",
    abbinamentiConsigliati: {
      prodotti: ["Fagioli Bianchi di Rotonda DOP","Pomodoro Costoluto del Pollino","Pane Casereccio di Cerchiara"],
      vino: "Terre di Cosenza DOC Verbicaro Bianco",
    },
  },
  {
    prodottoId: 1562,
    nome: "Miele di sulla del Pollino",
    naturaReale: "miele di sulla delle fioriture del Pollino",
    comeSiGusta: "Chiaro e quasi neutro, con un profumo di fiori di sulla: è il miele che non copre il sapore della ricotta e che si dà anche ai bambini.",
    abbinamentiConsigliati: {
      prodotti: ["Ricotta affumicata del Pollino","Caprino di Morano","Pane Casereccio di Cerchiara"],
      vino: "Moscato al governo di Saracena",
    },
  },
  {
    prodottoId: 1563,
    nome: "Patate della Sila D.O.P.",
    naturaReale: "ortaggio DOP: patata della Sila",
    comeSiGusta: "Farinose e dolci: si lessano con la buccia, si schiacciano con l'olio o si fanno 'mpacchiuse in padella con la cipolla.",
    abbinamentiConsigliati: {
      prodotti: ["Cipolla Bianca di Castrovillari D.E.C.O.","Olio Extra Vergine di Oliva del Pollino","Peperoncino di Calabria IGP"],
      vino: "Terre di Cosenza DOC Pollino Rosato",
    },
  },
  {
    prodottoId: 1568,
    nome: "Confetture  di fichi",
    naturaReale: "confettura di fichi cotta a lungo in casa",
    comeSiGusta: "Densa e dolce, con una nota di scorza: si spalma sul pane tostato o si serve con il pecorino stagionato al posto del miele.",
    abbinamentiConsigliati: {
      prodotti: ["Pecorino del Pollino PAT","Pane Casereccio di Cerchiara","Ricotta affumicata del Pollino"],
      vino: "Moscato al governo di Saracena",
    },
  },
  {
    prodottoId: 1570,
    nome: "Bocconotto di Mormanno",
    naturaReale: "dolce di pasta frolla con cioccolato e frutta secca",
    comeSiGusta: "Si mangia a fine pasto, in due bocconi: il ripieno è denso e dolce, e chiede un bicchiere di Moscato al governo.",
    abbinamentiConsigliati: {
      prodotti: ["Moscato al governo di Saracena","Miele di Castagno del Pollino"],
      vino: "Moscato al governo di Saracena",
    },
  },
  {
    prodottoId: 1571,
    nome: "Cannaritoli di Castrovillari",
    naturaReale: "dolce natalizio fritto e glassato al miele",
    comeSiGusta: "Croccante fuori e morbido dentro: si prepara a Natale e si mangia con le mani, con un passito accanto.",
    abbinamentiConsigliati: {
      prodotti: ["Miele Millefiori del Pollino","Torrone mielato di Bagnara Calabra"],
      vino: "Moscato al governo di Saracena",
    },
  },
  {
    prodottoId: 1572,
    nome: "Pitta 'mpigliata del Pollino",
    naturaReale: "dolce natalizio di sfoglia, noci, miele e mosto cotto",
    comeSiGusta: "Si taglia a fette e si serve a Natale: noci e mosto cotto fanno un dolce compatto, da accompagnare con un vino dolce.",
    abbinamentiConsigliati: {
      prodotti: ["Miele di Castagno del Pollino","Bocconotto di Mormanno"],
      vino: "Moscato al governo di Saracena",
    },
  },
  {
    prodottoId: 1573,
    nome: "Terre di Cosenza DOC Pollino Rosso",
    naturaReale: "vino rosso DOC, sottozona Pollino, da uve Magliocco",
    comeSiGusta: "Frutto scuro e tannino morbido: si beve con i salumi, con la pasta al ragù e con le carni arrosto, a 16 gradi.",
    abbinamentiConsigliati: {
      prodotti: ["Soppressata del Pollino","Fileja di Tropea","Pecorino del Pollino PAT"],
      vino: null,
    },
  },
  {
    prodottoId: 1574,
    nome: "Terre di Cosenza DOC Pollino Riserva",
    naturaReale: "vino rosso DOC Riserva, sottozona Pollino",
    comeSiGusta: "Più struttura e affinamento lungo rispetto al Pollino rosso: si apre con le carni alla brace e con i formaggi stagionati.",
    abbinamentiConsigliati: {
      prodotti: ["Guanciale del Pollino","Pecorino Crotonese DOP","Salsiccia di Calabria DOP"],
      vino: null,
    },
  },
  {
    prodottoId: 1575,
    nome: "Terre di Cosenza DOC Pollino Rosato",
    naturaReale: "vino rosato DOC secco, sottozona Pollino",
    comeSiGusta: "Fresco e di pronta beva: accompagna gli antipasti, le conserve e i piatti di verdure senza coprirli, servito a 10-12 gradi.",
    abbinamentiConsigliati: {
      prodotti: ["Giardiniera di verdure del Pollino","Melanzane sott'olio del Pollino","Olive schiacciate alla calabrese"],
      vino: null,
    },
  },
  {
    prodottoId: 1576,
    nome: "Terre di Cosenza DOC Verbicaro Rosso",
    naturaReale: "vino rosso DOC, sottozona Verbicaro, da Magliocco dolce",
    comeSiGusta: "Caldo e speziato, con il frutto del Magliocco dolce: regge i piatti di carne, il maiale arrosto e i formaggi stagionati, a 16-18 gradi.",
    abbinamentiConsigliati: {
      prodotti: ["Salsiccia di Calabria DOP","Capocollo di Calabria DOP","Pecorino del Monte Poro DOP"],
      vino: null,
    },
  },
  {
    prodottoId: 1577,
    nome: "Terre di Cosenza DOC Verbicaro Bianco",
    naturaReale: "vino bianco DOC, sottozona Verbicaro",
    comeSiGusta: "Sapido e agrumato: si beve con il pesce, con le verdure e con i formaggi freschi, ben freddo ma non ghiacciato.",
    abbinamentiConsigliati: {
      prodotti: ["Stocco di Mammola","Caprino di Morano","Finocchio di Isola Capo Rizzuto IGP"],
      vino: null,
    },
  },
  {
    prodottoId: 1578,
    nome: "Moscato al governo di Saracena",
    naturaReale: "vino dolce e ossidativo di Saracena, da Moscato e mosto cotto",
    comeSiGusta: "Note di mosto cotto, fichi secchi e miele: si serve fresco a fine pasto, con i dolci di noci e mosto.",
    abbinamentiConsigliati: {
      prodotti: ["Pitta 'mpigliata del Pollino","Bocconotto di Mormanno","Ciotaredda di Castrovillari"],
      vino: null,
    },
  },
  {
    prodottoId: 1579,
    nome: "Capocollo di Calabria DOP",
    naturaReale: "salume DOP: capocollo di suino stagionato e leggermente affumicato",
    comeSiGusta: "Dolce e profumato: si taglia sottile per il tagliere, meglio se lasciato qualche minuto a temperatura ambiente prima di servirlo.",
    abbinamentiConsigliati: {
      prodotti: ["Pecorino del Pollino PAT","Giardiniera di verdure del Pollino","Pane Casereccio di Cerchiara"],
      vino: "Terre di Cosenza DOC Pollino Rosso",
    },
  },
  {
    prodottoId: 1580,
    nome: "Pancetta di Calabria DOP",
    naturaReale: "salume DOP: pancetta arrotolata stagionata",
    comeSiGusta: "Da affettare sottile e mangiare sul pane, oppure da usare a cubetti per il soffritto dei sughi.",
    abbinamentiConsigliati: {
      prodotti: ["Pane Casereccio di Cerchiara","Pecorino del Pollino PAT","Pomodoro Costoluto del Pollino"],
      vino: "Terre di Cosenza DOC Pollino Rosso",
    },
  },
  {
    prodottoId: 1581,
    nome: "Salsiccia di Calabria DOP",
    naturaReale: "salume DOP: salsiccia di suino con pepe nero",
    comeSiGusta: "Stagionata in budello naturale: si taglia a rondelle per il tagliere o si sbriciola nel sugo della pasta.",
    abbinamentiConsigliati: {
      prodotti: ["Fileja di Tropea","Pecorino del Pollino PAT","Pane Casereccio di Cerchiara"],
      vino: "Terre di Cosenza DOC Verbicaro Rosso",
    },
  },
  {
    prodottoId: 1582,
    nome: "Soppressata di Calabria DOP",
    naturaReale: "salume DOP: soppressata a grana grossa, stagionatura lenta",
    comeSiGusta: "Si taglia sottile, si sente il pepe, e con il pane e un formaggio stagionato è già un pasto.",
    abbinamentiConsigliati: {
      prodotti: ["Caciocavallo Silano DOP","Pane Casereccio di Cerchiara","Olive schiacciate alla calabrese"],
      vino: "CIRÒ DOC Rosso Classico Superiore Riserva \"0727\" Magnum 1,5 Litri",
    },
  },
  {
    prodottoId: 1583,
    nome: "Pecorino Crotonese DOP",
    naturaReale: "formaggio ovino stagionato DOP del Crotonese",
    comeSiGusta: "Pasta compatta e sapore deciso: a scaglie per il tagliere, grattugiato sulla pasta, o con il miele di castagno sopra.",
    abbinamentiConsigliati: {
      prodotti: ["Miele di Castagno del Pollino","Soppressata di Calabria DOP","Pane Casereccio di Cerchiara"],
      vino: "Terre di Cosenza DOC Pollino Riserva",
    },
  },
  {
    prodottoId: 1584,
    nome: "Clementine di Calabria IGP",
    naturaReale: "frutta IGP: clementina tardiva di Calabria",
    comeSiGusta: "Dolci e senza semi: si mangiano a fine pasto o a merenda, e la buccia profumata si usa per i dolci.",
    abbinamentiConsigliati: {
      prodotti: ["Torrone mielato di Bagnara Calabra","Bocconotto di Mormanno"],
      vino: null,
    },
  },
  {
    prodottoId: 1585,
    nome: "Finocchio di Isola Capo Rizzuto IGP",
    naturaReale: "ortaggio IGP: finocchio tondo di Isola Capo Rizzuto",
    comeSiGusta: "Croccante e dolce, con una nota di anice: crudo in pinzimonio, gratinato al forno o stufato con l'olio.",
    abbinamentiConsigliati: {
      prodotti: ["Olio Extra Vergine di Oliva del Pollino","Pecorino del Pollino PAT","Peperoncino di Calabria IGP"],
      vino: "Terre di Cosenza DOC Verbicaro Bianco",
    },
  },
  {
    prodottoId: 1586,
    nome: "Limone di Rocca Imperiale IGP",
    naturaReale: "frutta IGP: limone di Rocca Imperiale",
    comeSiGusta: "Buccia spessa e profumata, succo acidulo: si usa per i liquori, per le granite e per condire il pesce, e la scorza grattugiata sui dolci.",
    abbinamentiConsigliati: {
      prodotti: ["Liquore di finocchietto selvatico","Alicette intere al peperoncino","Bergamotto di Reggio Calabria DOP"],
      vino: null,
    },
  },
  {
    prodottoId: 1587,
    nome: "Peperoncino di Calabria IGP",
    naturaReale: "spezia: peperoncino di Calabria essiccato in collana",
    comeSiGusta: "Da sbriciolare a crudo: il piccante è netto e immediato, e basta poco per dare carattere a una pasta o a un piatto di legumi.",
    abbinamentiConsigliati: {
      prodotti: ["Fileja di Tropea","Fagioli Bianchi di Rotonda DOP","Olio Extra Vergine di Oliva del Pollino"],
      vino: "Terre di Cosenza DOC Pollino Rosato",
    },
  },
  {
    prodottoId: 1588,
    nome: "Olio EVO Alto Crotonese DOP",
    naturaReale: "olio extravergine DOP dell'Alto Crotonese",
    comeSiGusta: "Fruttato medio con un amaro deciso: a crudo sui legumi e sulle bruschette, o per finire una zuppa di pesce.",
    abbinamentiConsigliati: {
      prodotti: ["Fagioli Bianchi di Rotonda DOP","Pane Casereccio di Cerchiara","Stocco di Mammola"],
      vino: "Terre di Cosenza DOC Verbicaro Bianco",
    },
  },
  {
    prodottoId: 1589,
    nome: "Olio EVO Bruzio DOP",
    naturaReale: "olio extravergine DOP del territorio bruzio",
    comeSiGusta: "Equilibrato, con un amaro che si sente ma non domina: su verdure grigliate, insalate e pasta, e in cucina per i soffritti leggeri.",
    abbinamentiConsigliati: {
      prodotti: ["Melanzana Rossa di Rotonda DOP","Pomodoro Costoluto del Pollino","Pane Casereccio di Cerchiara"],
      vino: "Terre di Cosenza DOC Verbicaro Bianco",
    },
  },
  {
    prodottoId: 1590,
    nome: "Olio EVO Lametia DOP",
    naturaReale: "olio extravergine DOP della piana lametina",
    comeSiGusta: "Delicato, con finale di mandorla: si sposa con il pesce e con le verdure cotte, meglio a crudo.",
    abbinamentiConsigliati: {
      prodotti: ["Alicette intere al peperoncino","Finocchio di Isola Capo Rizzuto IGP","Pane Casereccio di Cerchiara"],
      vino: "Terre di Cosenza DOC Verbicaro Bianco",
    },
  },
  {
    prodottoId: 1591,
    nome: "Olio di Calabria IGP",
    naturaReale: "olio extravergine IGP di Calabria",
    comeSiGusta: "Gusto equilibrato, buono su tutto: condisce l'insalata, i legumi e il pane senza imporre il proprio carattere.",
    abbinamentiConsigliati: {
      prodotti: ["Lenticchia di Mormanno","Pane Casereccio di Cerchiara","Pomodoro Costoluto del Pollino"],
      vino: "Terre di Cosenza DOC Verbicaro Bianco",
    },
  },
  {
    prodottoId: 1592,
    nome: "Bergamotto di Reggio Calabria DOP",
    naturaReale: "olio essenziale puro di bergamotto DOP",
    comeSiGusta: "Si usa a gocce: aromatizza liquori e dolci, e in cucina basta una goccia su una crema o su un filetto di pesce. Non è un succo da bere.",
    abbinamentiConsigliati: {
      prodotti: ["Marmellata di bergamotto 200 g","Liquore di finocchietto selvatico"],
      vino: null,
    },
  },
  {
    prodottoId: 1593,
    nome: "Cedro di Santa Maria del Cedro DOP",
    naturaReale: "frutta DOP: cedro di Santa Maria del Cedro",
    comeSiGusta: "Buccia spessa e profumata, pochissimo succo: la scorza si candisce e si usa nei liquori e nei dolci, la polpa si mangia in insalata con l'olio.",
    abbinamentiConsigliati: {
      prodotti: ["Liquore di finocchietto selvatico","Miele Millefiori del Pollino"],
      vino: null,
    },
  },
  {
    prodottoId: 1594,
    nome: "Fichi di Cosenza DOP",
    naturaReale: "frutta essiccata DOP: fico di Cosenza",
    comeSiGusta: "Dolci e con la buccia sottile: si mangiano così, con una mandorla dentro, o si usano nei dolci di Natale al posto dell'uvetta.",
    abbinamentiConsigliati: {
      prodotti: ["Pitta 'mpigliata del Pollino","Torrone mielato di Bagnara Calabra","Pecorino del Pollino PAT"],
      vino: "Moscato al governo di Saracena",
    },
  },
  {
    prodottoId: 1595,
    nome: "Dolcedorme - Ferrocinto - Enoteca F.lli Agusto",
    naturaReale: "vino rosato fruttato dell'enoteca Ferrocinto",
    comeSiGusta: "Rosato di pronta beva: si beve giovane con gli antipasti, con il pesce e con le verdure, servito fresco.",
    abbinamentiConsigliati: {
      prodotti: ["Alicette intere al peperoncino","Giardiniera di verdure del Pollino","Caprino di Morano"],
      vino: null,
    },
  },
  {
    prodottoId: 1596,
    nome: "Ferrocinto Marmellone Rosso",
    naturaReale: "vino rosso Ferrocinto Marmellone",
    comeSiGusta: "Frutto maturo e una nota speziata: regge la carne alla brace e i formaggi stagionati.",
    abbinamentiConsigliati: {
      prodotti: ["Salsiccia di Calabria DOP","Pecorino Crotonese DOP","Guanciale del Pollino"],
      vino: null,
    },
  },
  {
    prodottoId: 1597,
    nome: "TIMPA DEL PRINCIPE FERROCINTO CALABRIA igp",
    naturaReale: "vino rosso IGP, Timpa del Principe Ferrocinto",
    comeSiGusta: "Asciutto e con tannino vivo, tipico del Pollino: si beve con i salumi, con la pasta al sugo e con le carni della tradizione.",
    abbinamentiConsigliati: {
      prodotti: ["Soppressata del Pollino","Maccheroni al ferretto","Pecorino del Pollino PAT"],
      vino: null,
    },
  },
  {
    prodottoId: 1598,
    nome: "Lacrima nera del Pollino Riserva 2012",
    naturaReale: "vino rosso Riserva: Lacrima Nera del Pollino 2012",
    comeSiGusta: "Speziato e maturo, con tannino morbido dopo l'affinamento: è il vino delle carni arrosto e dei piatti di caccia.",
    abbinamentiConsigliati: {
      prodotti: ["Salsiccia di Calabria DOP","Pecorino del Monte Poro DOP","Guanciale del Pollino"],
      vino: null,
    },
  },
  {
    prodottoId: 1599,
    nome: "Riso Carnaroli della Piana di Sibari",
    naturaReale: "riso Carnaroli biologico della Piana di Sibari",
    comeSiGusta: "Chicco che tiene la cottura: si usa per i risotti, ma anche per il riso al forno con le verdure, con il pecorino a fine cottura.",
    abbinamentiConsigliati: {
      prodotti: ["Porcini freschi del Pollino","Melanzana Rossa di Rotonda DOP","Pecorino del Pollino PAT"],
      vino: "Terre di Cosenza DOC Verbicaro Bianco",
    },
  },
  {
    prodottoId: 1600,
    nome: "Riso Artigianale Gange Di Sibari 1 kg MAGISA",
    naturaReale: "riso artigianale della Piana di Sibari",
    comeSiGusta: "Cuoce in poco tempo e resta sgranato: buono per un risotto semplice con olio e formaggio, o dentro una minestra di legumi.",
    abbinamentiConsigliati: {
      prodotti: ["Fagioli Bianchi di Rotonda DOP","Pecorino del Pollino PAT","Olio Extra Vergine di Oliva del Pollino"],
      vino: "Terre di Cosenza DOC Verbicaro Bianco",
    },
  },
  {
    prodottoId: 1601,
    nome: "Tartufo  nero del Pollino",
    naturaReale: "tartufo nero del Pollino",
    comeSiGusta: "Profumo intenso e terroso: si usa a lamelle crude sui piatti caldi, sulla pasta al burro, sulle uova o su una carne appena cotta. Il calore porta via l'aroma, quindi si aggiunge all'ultimo.",
    abbinamentiConsigliati: {
      prodotti: ["Fileja di Tropea","Patate della Sila D.O.P.","Pecorino del Pollino PAT"],
      vino: "Terre di Cosenza DOC Pollino Riserva",
    },
  },
  {
    prodottoId: 1602,
    nome: "Porcini freschi del Pollino",
    naturaReale: "fungo fresco: porcino del Pollino",
    comeSiGusta: "Cappello sodo e profumo di sottobosco: si trifolano in padella con aglio e prezzemolo, si usano nel risotto o si conservano sott'olio.",
    abbinamentiConsigliati: {
      prodotti: ["Riso Carnaroli della Piana di Sibari","Fileja di Tropea","Olio Extra Vergine di Oliva del Pollino"],
      vino: "Terre di Cosenza DOC Pollino Rosso",
    },
  },
  {
    prodottoId: 1604,
    nome: "Alicette intere al peperoncino",
    naturaReale: "conserva di alici intere al peperoncino",
    comeSiGusta: "Si mangiano su una fetta di pane come antipasto, o si sciolgono in padella con l'olio per condire la pasta: il piccante tira su il sapore di mare.",
    abbinamentiConsigliati: {
      prodotti: ["Pane Casereccio di Cerchiara","Olio Extra Vergine di Oliva del Pollino","Peperoncino di Calabria IGP"],
      vino: "Terre di Cosenza DOC Verbicaro Bianco",
    },
  },
  {
    prodottoId: 1606,
    nome: "Stocco di Mammola",
    naturaReale: "pesce conservato: stocco essiccato e salato di Mammola",
    comeSiGusta: "Va messo in ammollo per un giorno, poi si lessa con le patate o si cuoce in umido con pomodoro e olive; l'ammollo si cambia due o tre volte.",
    abbinamentiConsigliati: {
      prodotti: ["Patate della Sila D.O.P.","Pomodoro Costoluto del Pollino","Olive schiacciate alla calabrese"],
      vino: "Terre di Cosenza DOC Verbicaro Bianco",
    },
  },
  {
    prodottoId: 1607,
    nome: "Liquore di finocchietto selvatico",
    naturaReale: "liquore artigianale al finocchietto selvatico",
    comeSiGusta: "Dolce con una nota di anice: si serve freddo, in bicchierino, a fine pasto o con i dolci secchi. Si beve, non si cucina.",
    abbinamentiConsigliati: {
      prodotti: ["Piparelle calabresi","Torrone mielato di Bagnara Calabra"],
      vino: null,
    },
  },
  {
    prodottoId: 1608,
    nome: "Vuccalaru",
    naturaReale: "salume di testa di maiale stagionato, il guanciale calabrese",
    comeSiGusta: "Si taglia a fette sottili per il tagliere o a cubetti per il soffritto: è il grasso che fa partire i sughi della tradizione.",
    abbinamentiConsigliati: {
      prodotti: ["Pane Casereccio di Cerchiara","Pecorino del Pollino PAT","Pomodoro Costoluto del Pollino"],
      vino: "Terre di Cosenza DOC Pollino Rosso",
    },
  },
  {
    prodottoId: 1609,
    nome: "Stroncatura calabrese",
    naturaReale: "pasta di semola lavorata a mano, superficie irregolare",
    comeSiGusta: "Forma irregolare e superficie ruvida: vuole un sugo denso, la 'nduja o il sugo di maiale, e una grattugiata di pecorino a fine cottura.",
    abbinamentiConsigliati: {
      prodotti: ["’Nduja di Spilinga","Guanciale del Pollino","Pecorino del Pollino PAT"],
      vino: "Terre di Cosenza DOC Pollino Riserva",
    },
  },
  {
    prodottoId: 1610,
    nome: "Fette di bottarga di tonno",
    naturaReale: "conserva di pesce: bottarga di tonno a fette",
    comeSiGusta: "Sapida e marina: si mangia con olio e limone, o si grattugia sulla pasta aglio e olio appena spenta, senza cuocerla.",
    abbinamentiConsigliati: {
      prodotti: ["Olio Extra Vergine di Oliva del Pollino","Limone di Rocca Imperiale IGP","Pane Casereccio di Cerchiara"],
      vino: "Terre di Cosenza DOC Verbicaro Bianco",
    },
  },
  {
    prodottoId: 1612,
    nome: "Fagiolo Cervineddru di Cariglio Fuscaldo",
    naturaReale: "legume: fagiolo Cervineddru di Cariglio",
    comeSiGusta: "Piccolo e con la buccia fine: si cuoce in pentola con aglio e alloro e si condisce con l'olio a crudo, senza altri condimenti.",
    abbinamentiConsigliati: {
      prodotti: ["Olio Extra Vergine di Oliva del Pollino","Pane Casereccio di Cerchiara","Peperoncino di Calabria IGP"],
      vino: "Terre di Cosenza DOC Pollino Rosato",
    },
  },
  {
    prodottoId: 1614,
    nome: "Cipolla di Tropea",
    naturaReale: "ortaggio fresco: cipolla rossa di Tropea",
    comeSiGusta: "Dolce e croccante, con poca acidità: cruda in insalata con olio e origano, o stufata lentamente fino a diventare una marmellata da formaggi.",
    abbinamentiConsigliati: {
      prodotti: ["Olio Extra Vergine di Oliva del Pollino","Pecorino del Pollino PAT","Origano selvatico del Pollino"],
      vino: "Terre di Cosenza DOC Pollino Rosato",
    },
  },
  {
    prodottoId: 1615,
    nome: "CIRÒ DOC Rosso Classico Superiore Riserva \"0727\" Magnum 1,5 Litri",
    naturaReale: "vino rosso DOC Cirò Riserva in magnum, da Gaglioppo",
    comeSiGusta: "Tannino vivo, frutto scuro e una nota di spezia: si apre con le carni, con il ragù e con i salumi stagionati.",
    abbinamentiConsigliati: {
      prodotti: ["Guanciale del Pollino","Soppressata di Calabria DOP","Pecorino Crotonese DOP"],
      vino: null,
    },
  },
  {
    prodottoId: 1616,
    nome: "Montonico IGP Calabria 2023 (bianco)",
    naturaReale: "vino bianco IGP Calabria da uve Montonico",
    comeSiGusta: "Riflessi dorati, profumo ampio e acidità viva: si beve con il pesce, con le verdure e con gli antipasti di mare.",
    abbinamentiConsigliati: {
      prodotti: ["Alicette intere al peperoncino","Stocco di Mammola","Finocchio di Isola Capo Rizzuto IGP"],
      vino: null,
    },
  },
  {
    prodottoId: 1617,
    nome: "Olio extravergine Oliva geracese",
    naturaReale: "olio extravergine da olive geracesi della Locride",
    comeSiGusta: "Delicato, con finale di mandorla: a crudo su pesce, verdure e legumi, senza cottura.",
    abbinamentiConsigliati: {
      prodotti: ["Stocco di Mammola","Fagioli Bianchi di Rotonda DOP","Pane Casereccio di Cerchiara"],
      vino: "Terre di Cosenza DOC Verbicaro Bianco",
    },
  },
  {
    prodottoId: 1618,
    nome: "Pappaluni d'Aspromonte",
    naturaReale: "legume: fagiolo pappalune dell'Aspromonte",
    comeSiGusta: "Grosso e farinoso: cuoce in zuppa con la cipolla e si mangia con l'olio a crudo e una fetta di pane.",
    abbinamentiConsigliati: {
      prodotti: ["Cipolla Bianca di Castrovillari D.E.C.O.","Olio Extra Vergine di Oliva del Pollino","Pane Casereccio di Cerchiara"],
      vino: "Terre di Cosenza DOC Pollino Rosso",
    },
  },
  {
    prodottoId: 1619,
    nome: "Aglio rosa di Nicastro",
    naturaReale: "ortaggio: aglio rosa storico di Nicastro",
    comeSiGusta: "Profumo intenso e sapore delicato: si usa a testa intera nel soffritto, o a spicchi sotto la carne arrosto.",
    abbinamentiConsigliati: {
      prodotti: ["Patate della Sila D.O.P.","Olio Extra Vergine di Oliva del Pollino","Pomodoro Costoluto del Pollino"],
      vino: "Terre di Cosenza DOC Pollino Rosso",
    },
  },
  {
    prodottoId: 1620,
    nome: "Pruna di frati di Terranova",
    naturaReale: "frutta fresca: prugna tradizionale di Terranova Sappo Minulio",
    comeSiGusta: "Raccolta a fine luglio, dolce e succosa: si mangia al naturale o si usa per le confetture di casa, con poco zucchero.",
    abbinamentiConsigliati: {
      prodotti: ["Confetture  di fichi","Pecorino del Pollino PAT"],
      vino: null,
    },
  },
  {
    prodottoId: 1621,
    nome: "Caprini d'Aspromonte",
    naturaReale: "formaggi caprini delle montagne dell'Aspromonte",
    comeSiGusta: "Freschi o appena stagionati: si mangiano con il pane caldo e un filo d'olio, o con il miele sopra. Alcuni sono freschi, quindi si tengono in frigo fino al momento di servirli.",
    abbinamentiConsigliati: {
      prodotti: ["Olio Extra Vergine di Oliva del Pollino","Miele di Castagno del Pollino","Pane Casereccio di Cerchiara"],
      vino: "Terre di Cosenza DOC Verbicaro Bianco",
    },
  },
  {
    prodottoId: 1623,
    nome: "Piparelle di Villa San Giovanni",
    naturaReale: "biscotti secchi di mandorla di Villa San Giovanni",
    comeSiGusta: "Secche e profumate di mandorla: si inzuppano nel vino dolce o nel latte, e a fine pasto chiudono la tavola.",
    abbinamentiConsigliati: {
      prodotti: ["Moscato al governo di Saracena","Torrone mielato di Bagnara Calabra"],
      vino: "Moscato al governo di Saracena",
    },
  },
  {
    prodottoId: 1624,
    nome: "Melanzana violetta di Longobardi",
    naturaReale: "ortaggio: melanzana violetta di Longobardi",
    comeSiGusta: "Polpa tenera e sapore dolce: si frigge a fette, si fa in parmigiana o si conserva sott'olio.",
    abbinamentiConsigliati: {
      prodotti: ["Olio Extra Vergine di Oliva del Pollino","Pecorino del Pollino PAT","Pomodoro Costoluto del Pollino"],
      vino: "Terre di Cosenza DOC Pollino Rosato",
    },
  },
  {
    prodottoId: 1625,
    nome: "Cipolla bianca di Castrovillari",
    naturaReale: "ortaggio fresco: cipolla bianca del Pollino coltivata a Castrovillari",
    comeSiGusta: "Dolce e con poca acqua: si taglia a rondelle per l'insalata, si stufa per la frittata o si usa come base dei sughi.",
    abbinamentiConsigliati: {
      prodotti: ["Patate della Sila D.O.P.","Olio Extra Vergine di Oliva del Pollino","Pecorino del Pollino PAT"],
      vino: "Terre di Cosenza DOC Verbicaro Bianco",
    },
  },
  {
    prodottoId: 1626,
    nome: "Arancia bionda tardiva di Trebisacce",
    naturaReale: "frutta: arancia bionda tardiva di Trebisacce",
    comeSiGusta: "Succosa e dolce: si mangia a spicchi, si spreme a colazione o si usa per l'insalata con il finocchio.",
    abbinamentiConsigliati: {
      prodotti: ["Finocchio di Isola Capo Rizzuto IGP","Olio Extra Vergine di Oliva del Pollino"],
      vino: null,
    },
  },
  {
    prodottoId: 1627,
    nome: "Caciocavallo di Ciminà",
    naturaReale: "formaggio a pasta filata di Ciminà, in provincia di Reggio Calabria",
    comeSiGusta: "Pasta compatta e sapore sapido: a fette, alla piastra, o grattugiato sulla pasta al forno.",
    abbinamentiConsigliati: {
      prodotti: ["Miele di Castagno del Pollino","Soppressata del Pollino","Pane Casereccio di Cerchiara"],
      vino: "Terre di Cosenza DOC Pollino Riserva",
    },
  },
  {
    prodottoId: 1628,
    nome: "Gammune di Belmonte",
    naturaReale: "salume stagionato di Belmonte Calabro, simile al culatello",
    comeSiGusta: "Stagionato a lungo e affettato sottile: si mangia da solo, con il pane, senza condimenti che coprano il profumo.",
    abbinamentiConsigliati: {
      prodotti: ["Pane Casereccio di Cerchiara","Pecorino del Pollino PAT","Giardiniera di verdure del Pollino"],
      vino: "Terre di Cosenza DOC Pollino Riserva",
    },
  },
  {
    prodottoId: 1629,
    nome: "Pomodorino siccagno di Zagarise",
    naturaReale: "ortaggio: pomodorino siccagno coltivato senza irrigazione",
    comeSiGusta: "Piccolo e concentrato: si usa per la salsa, per i pomodori secchi o si mangia a crudo con l'olio.",
    abbinamentiConsigliati: {
      prodotti: ["Olio Extra Vergine di Oliva del Pollino","Origano selvatico del Pollino","Pecorino del Pollino PAT"],
      vino: "Terre di Cosenza DOC Pollino Rosato",
    },
  },
  {
    prodottoId: 1630,
    nome: "Fagiolo poverello bianco",
    naturaReale: "legume: fagiolo poverello bianco del Pollino",
    comeSiGusta: "Piccolo e con la buccia sottile: si cuoce in zuppa con l'olio e il peperoncino, o si condisce con la cipolla cruda.",
    abbinamentiConsigliati: {
      prodotti: ["Cipolla Bianca di Castrovillari D.E.C.O.","Olio Extra Vergine di Oliva del Pollino","Peperoncino di Calabria IGP"],
      vino: "Terre di Cosenza DOC Pollino Rosato",
    },
  },
  {
    prodottoId: 1631,
    nome: "Moscato al governo di Saracena",
    naturaReale: "vino dolce di Saracena, Moscato al governo con mosto cotto",
    comeSiGusta: "Dolce, con sentori di fico e miele: si serve a fine pasto con i dolci di noci o con il formaggio stagionato, a 10-12 gradi.",
    abbinamentiConsigliati: {
      prodotti: ["Pitta 'mpigliata del Pollino","Pecorino del Pollino PAT","Ciotaredda di Castrovillari"],
      vino: null,
    },
  },
];
