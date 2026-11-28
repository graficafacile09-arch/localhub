/**
 * TERRITORI — traduzione inglese delle schede /territorio/[slug].
 *
 * I testi vengono da `lib/territori.ts`. Il racconto è reso da
 * `RaccontoTerritorio`, che lo divide in frasi e le mostra in span separati:
 * per questo le chiavi qui sotto sono le singole frasi (segmentazione
 * `Intl.Segmenter("it", { granularity: "sentence" })`), non i paragrafi.
 * Nomi propri di luoghi, persone, enti e prodotti restano in italiano.
 */
export const DIZIONARIO_TERRITORI: Record<string, string> = {
  // ── Etichette della scheda ────────────────────────────────────────────
  Riconoscimenti: "Designations",
  "DOP, IGP e STG sono denominazioni europee; PAT è un riconoscimento regionale; DE.CO. è una denominazione comunale.":
    "PDO, PGI and TSG are European designations; PAT is a regional recognition; DE.CO. is a municipal designation.",
  "Torna a tutti i territori": "Back to all territories",
  "Mostra tutto il testo": "Show the full text",
  "Mostra meno": "Show less",
  "Altri territori — Parchi": "Other territories — Parks",
  "Altri territori — Aree territoriali": "Other territories — Territorial areas",
  "Altri territori — Comuni": "Other territories — Municipalities",
  "Altri territori: Parchi": "Other territories: Parks",
  "Altri territori: Aree territoriali": "Other territories: Territorial areas",
  "Altri territori: Comuni": "Other territories: Municipalities",
  "Archivio Radici Calabria": "Radici Calabria Archive",
  "immagine fornita per la demo": "image provided for the demo",

  // ── Didascalie delle fotografie ───────────────────────────────────────
  "Escursionisti tra i prati fioriti ai piedi del massiccio del Pollino":
    "Hikers among flowering meadows at the foot of the Pollino massif",
  "Torrente tra i faggi nel bosco autunnale della Sila":
    "Stream among beech trees in the autumn woods of the Sila",
  "Paesaggio dell'Aspromonte lungo la strada di Pentedattilo, nel comune di Melito di Porto Salvo":
    "Aspromonte landscape along the Pentedattilo road, in the municipality of Melito di Porto Salvo",
  "Spiaggia di Tropea vista dall'alto con il borgo sulla falesia":
    "Tropea beach seen from above with the village on the cliff",
  "Campagna della Piana di Crotone tra uliveti e colline":
    "Countryside of the Piana di Crotone among olive groves and hills",
  "La Piana di Sibari con gli agrumeti e il mare sullo sfondo":
    "The Piana di Sibari with its citrus groves and the sea in the background",
  "Vigneto con grappoli d'uva nera in primo piano tra i filari":
    "Vineyard with bunches of black grapes in the foreground between the rows",
  "Panorama di Morano Calabro ai piedi del Pollino":
    "Panorama of Morano Calabro at the foot of the Pollino",
  "Lago con riva erbosa e staccionata in legno nel territorio di Mormanno":
    "Lake with a grassy shore and a wooden fence in the area of Mormanno",
  "Veduta di Rotonda ai piedi del Pollino": "View of Rotonda at the foot of the Pollino",

  // ── Pollino ───────────────────────────────────────────────────────────
  "Il Pollino è un massiccio calcareo che sale dai fondovalle fin quasi a duemila metri: sulle rupi il suolo è sottile, nei piani di Campotenese e del Mercure diventa terra profonda e fertile.":
    "The Pollino is a limestone massif rising from the valley floors to almost two thousand metres: on the cliffs the soil is thin, while in the Campotenese and Mercure plains it becomes deep, fertile earth.",
  "L'altitudine governa il clima, con estati fresche, inverni lunghi, forti escursioni tra giorno e notte e piogge che alimentano sorgenti, fiumi e torrenti che irrigano i pascoli.":
    "Altitude governs the climate, with cool summers, long winters, strong day-night swings and rains that feed springs, rivers and streams that irrigate the pastures.",
  "Nei piani si coltivano lenticchie, fagioli e cereali; alle quote medie resistono castagneti secolari, oliveti terrazzati e orti domestici.":
    "On the plains lentils, beans and cereals are grown; at mid-altitude centuries-old chestnut groves, terraced olive groves and kitchen gardens survive.",
  "La pastorizia transumante muove ancora le greggi tra i pascoli d'alta quota, dove i casari lavorano il latte in pecorino e cacioricotta, mentre dal bosco arrivano miele di castagno, funghi e erbe officinali raccolte a mano dai contadini del comprensorio.":
    "Transhumant shepherding still moves the flocks across the high pastures, where cheesemakers turn the milk into pecorino and cacioricotta, while the woods yield chestnut honey, mushrooms and medicinal herbs gathered by hand by local farmers.",
  "Il Pecorino del Pollino e il Cacioricotta del Pollino sono PAT, formaggi di latte crudo stagionati su tavole di legno e in grotte naturali.":
    "Pecorino del Pollino and Cacioricotta del Pollino are PAT products, raw-milk cheeses matured on wooden boards and in natural caves.",
  "Accanto a loro la soppressata, la pitta 'mpigliata e i legumi di Mormanno compongono una dispensa di montagna che tiene insieme allevatori, norcini e contadini dello stesso comprensorio, con il pane del forno a legna.":
    "Alongside them, soppressata, pitta 'mpigliata and the pulses of Mormanno make up a mountain larder that brings together shepherds, pork butchers and farmers of the same area, with bread from the wood oven.",
  "Pecorino e Cacioricotta del Pollino sono PAT, formaggi di latte crudo stagionati su tavole di legno e in grotte.":
    "Pecorino and Cacioricotta del Pollino are PAT products, raw-milk cheeses matured on wooden boards and in caves.",

  // ── Sila ──────────────────────────────────────────────────────────────
  "La Sila è un altopiano granitico che si apre tra i mille e i duemila metri, con suoli acidi, ricchi di humus sotto i boschi e poveri sulle creste.":
    "The Sila is a granite plateau opening between one and two thousand metres, with acid soils, rich in humus under the woods and poor on the ridges.",
  "Il clima è fresco e piovoso, con inverni rigidi e gelate tardive che rallentano la vegetazione e concentrano gli zuccheri nei tuberi e nei frutti.":
    "The climate is cool and rainy, with harsh winters and late frosts that slow vegetation and concentrate sugars in tubers and fruit.",
  "Sui pianori si alternano pascoli, patate, cereali e piccoli frutteti; il pino laricio e il faggio coprono gran parte del territorio e danno legname, funghi, castagne e piccoli frutti.":
    "On the plateaus pastures, potatoes, cereals and small orchards alternate; Laricio pine and beech cover much of the area and yield timber, mushrooms, chestnuts and soft fruit.",
  "Gli allevatori lavorano il latte in caciocavallo e provole, mentre i norcini insaccano la carne dei maiali allevati allo stato semibrado.":
    "Farmers turn the milk into caciocavallo and provole, while pork butchers cure the meat of pigs raised semi-wild.",
  "La Patata della Sila IGP è il simbolo dell'altopiano, coltivata in rotazione con i cereali e raccolta a fine estate; il Caciocavallo Silano DOP nasce negli stessi caseifici, con latte di vacca lavorato a mano.":
    "Patata della Sila PGI is the symbol of the plateau, grown in rotation with cereals and harvested in late summer; Caciocavallo Silano PDO comes from the same dairies, with cow's milk worked by hand.",
  "Funghi porcini, miele millefiori e biscotti di farina locale completano una filiera corta che vive di stagioni brevi e di lavoro familiare.":
    "Porcini mushrooms, millefiori honey and biscuits made with local flour complete a short supply chain that lives on brief seasons and family labour.",
  "Il Caciocavallo Silano DOP nasce nei caseifici dell'altopiano, con latte di vacca lavorato a mano.":
    "Caciocavallo Silano PDO is made in the dairies of the plateau, with cow's milk worked by hand.",
  "La Patata della Sila IGP è coltivata sui pianori dell'altopiano, in rotazione con i cereali.":
    "Patata della Sila PGI is grown on the plateaus of the uplands, in rotation with cereals.",

  // ── Aspromonte ────────────────────────────────────────────────────────
  "L'Aspromonte è un massiccio di granito e gneiss che scende ripido verso lo Stretto di Messina, con terrazze strappate al pendio e suoli sabbiosi nei fondovalle.":
    "Aspromonte is a massif of granite and gneiss dropping steeply towards the Strait of Messina, with terraces cut into the slope and sandy soils in the valley floors.",
  "L'escursione termica tra la montagna e il mare è forte: le notti fresche d'alta quota e l'aria umida della costa danno profumo agli agrumi e acidità agli oli.":
    "The temperature range between mountain and sea is wide: cool nights at altitude and the humid coastal air give fragrance to the citrus fruit and acidity to the oils.",
  "Sulle fasce più basse crescono bergamotto, limoni e oliveti, spesso su muretti a secco; più in alto dominano castagneti, querceti e pascoli magri.":
    "On the lower slopes bergamot, lemons and olive groves grow, often on dry-stone walls; higher up chestnut groves, oak woods and lean pastures dominate.",
  "Pastori e casari trasformano il latte di capra e pecora in formaggi di alpeggio, mentre le aziende familiari lavorano conserve, miele e torrone.":
    "Shepherds and cheesemakers turn goat's and sheep's milk into mountain cheeses, while family farms make preserves, honey and torrone.",
  "Molte aziende vendono direttamente in azienda, con cassette preparate a mano e consegne settimanali nei paesi.":
    "Many farms sell directly on site, with boxes packed by hand and weekly deliveries to the villages.",
  "Il Bergamotto di Reggio Calabria DOP è l'eccellenza più nota: dalla buccia si estrae l'olio essenziale che alimenta profumeria e pasticceria.":
    "Bergamotto di Reggio Calabria PDO is the best-known excellence: the essential oil extracted from the peel supplies perfumery and confectionery.",
  "Il Torrone mielato di Bagnara Calabra è PAT, e accanto ai due marchi resistono la 'nduja di capra, i fichi secchi e le marmellate di agrumi che raccontano l'incontro tra montagna e mare.":
    "Torrone mielato di Bagnara Calabra is a PAT product, and alongside the two designations the area still holds goat 'nduja, dried figs and citrus jams that tell of the meeting between mountain and sea.",
  "Il Bergamotto di Reggio Calabria DOP si coltiva nella fascia costiera, dove il clima umido concentra l'olio essenziale nella buccia.":
    "Bergamotto di Reggio Calabria PDO is grown along the coastal strip, where the humid climate concentrates the essential oil in the peel.",
  "Il Torrone mielato di Bagnara Calabra è un dolce di miele e mandorle iscritto tra i PAT della Calabria.":
    "Torrone mielato di Bagnara Calabra is a sweet of honey and almonds listed among the PAT products of Calabria.",

  // ── Costa degli Dei ───────────────────────────────────────────────────
  "La Costa degli Dei è una fascia tirrenica di poco più di cinquanta chilometri, dove le colline terrazzate scendono al mare su sabbie chiare e granito rosa.":
    "The Costa degli Dei is a Tyrrhenian strip of just over fifty kilometres, where terraced hills drop to the sea over pale sands and pink granite.",
  "Il clima è mite tutto l'anno, mitigato dalle brezze marine e dalle correnti calde, e le piogge autunnali ricaricano le falde che irrigano gli orti costieri.":
    "The climate is mild all year round, softened by sea breezes and warm currents, and the autumn rains recharge the aquifers that irrigate the coastal gardens.",
  "Nei terrazzamenti si coltivano cipolla rossa, olivi, agrumi, fichi e vitigni a bacca bianca; l'entroterra alleva pecore e maiali che danno latte, formaggi e salumi piccanti.":
    "On the terraces red onion, olives, citrus fruit, figs and white grape vines are grown; the hinterland raises sheep and pigs that provide milk, cheese and spicy cured meats.",
  "Le famiglie contadine tramandano la legatura dei bulbi, la spremitura a freddo e la lavorazione della 'nduja in modo ancora artigianale, con strumenti di legno.":
    "Farming families still hand down the tying of the bulbs, cold pressing and the making of 'nduja in a craft manner, with wooden tools.",
  "La Cipolla Rossa di Tropea Calabria IGP è il prodotto guida, dolce e croccante, raccolta tra primavera ed estate; il Pecorino del Monte Poro DOP arriva dai pascoli collinari e la 'Nduja di Spilinga è PAT.":
    "Cipolla Rossa di Tropea Calabria PGI is the flagship product, sweet and crisp, harvested between spring and summer; Pecorino del Monte Poro PDO comes from the hilly pastures and 'Nduja di Spilinga is a PAT product.",
  "Fileja, conserve di pomodoro e liquori di finocchietto completano la tavola di questa costa.":
    "Fileja, tomato preserves and wild-fennel liqueurs complete the table of this coast.",
  "La Cipolla Rossa di Tropea Calabria IGP è coltivata nelle piane costiere e raccolta a mano tra primavera ed estate.":
    "Cipolla Rossa di Tropea Calabria PGI is grown on the coastal plains and picked by hand between spring and summer.",
  "Il Pecorino del Monte Poro DOP nasce dai pascoli collinari dell'entroterra vibonese.":
    "Pecorino del Monte Poro PDO comes from the hilly pastures of the Vibo hinterland.",
  "La 'Nduja di Spilinga è un salume piccante di carne e peperoncino, lavorato ancora a mano e iscritto tra i PAT.":
    "'Nduja di Spilinga is a spicy salami of meat and chilli, still worked by hand and listed among PAT products.",

  // ── Piana di Crotone ──────────────────────────────────────────────────
  "La piana di Crotone si stende tra la foce dell'Esaro e il mare Ionio, con terreni alluvionali profondi alternati alle argille del Marchesato, incise dai calanchi.":
    "The plain of Crotone stretches between the mouth of the Esaro and the Ionian Sea, with deep alluvial soils alternating with the clays of the Marchesato, carved by calanchi.",
  "L'acqua del Neto e del Tacina sostiene l'irrigazione, mentre l'estate lunga e secca concentra i sapori di ortaggi, olive e uve.":
    "Water from the Neto and Tacina supports irrigation, while the long dry summer concentrates the flavour of vegetables, olives and grapes.",
  "Cereali, ortaggi, uliveti e vigneti coprono la pianura, con frutteti e agrumeti nelle zone meglio esposte.":
    "Cereals, vegetables, olive groves and vineyards cover the plain, with orchards and citrus groves in the best-exposed areas.",
  "Nell'entroterra collinare le greggi pascolano sulle stoppie e i caseifici lavorano il latte in pecorino, mentre i frantoi spremono olive raccolte a mano e a macchia.":
    "In the hilly hinterland flocks graze the stubble and dairies turn the milk into pecorino, while mills press olives picked by hand and by beating.",
  "Il Pecorino Crotonese DOP e l'Olio EVO Alto Crotonese DOP sono i due marchi del comprensorio, affiancati dal Finocchio di Isola Capo Rizzuto IGP e dall'Olio di Calabria IGP.":
    "Pecorino Crotonese PDO and Olio EVO Alto Crotonese PDO are the two designations of the area, alongside Finocchio di Isola Capo Rizzuto PGI and Olio di Calabria PGI.",
  "La cucina locale unisce legumi, sardella e conserve di peperoni, in una filiera che va dal campo al frantoio, senza passaggi intermedi.":
    "Local cooking combines pulses, sardella and pepper preserves, in a supply chain that runs from field to mill without middlemen.",
  "Pecorino Crotonese DOP e Olio EVO Alto Crotonese DOP nascono da greggi e oliveti del comprensorio.":
    "Pecorino Crotonese PDO and Olio EVO Alto Crotonese PDO come from the flocks and olive groves of the area.",
  "Il Finocchio di Isola Capo Rizzuto IGP cresce nelle terre rosse della costa crotonese.":
    "Finocchio di Isola Capo Rizzuto PGI grows in the red soils of the Crotone coast.",

  // ── Piana di Sibari ───────────────────────────────────────────────────
  "La Piana di Sibari è una distesa alluvionale costruita dai fiumi Crati e Coscile, con terre profonde, ricche di limo e facili da irrigare.":
    "The Piana di Sibari is an alluvial expanse built by the Crati and Coscile rivers, with deep soils rich in silt and easy to irrigate.",
  "Il clima ionico, caldo e luminoso, e la grande disponibilità d'acqua rendono questa pianura una delle aree agricole più produttive della Calabria.":
    "The Ionian climate, warm and bright, and the plentiful water make this plain one of the most productive farming areas in Calabria.",
  "Nelle maglie regolari dei campi si alternano riso, agrumi, ortaggi, cereali e piccoli frutteti; le aziende lavorano il prodotto in loco, con essiccatoi e frantoi.":
    "In the regular grid of the fields rice, citrus fruit, vegetables, cereals and small orchards alternate; farms process the produce on site, with dryers and mills.",
  "La risicoltura, introdotta nella seconda metà del Novecento, è diventata una delle produzioni più riconoscibili.":
    "Rice growing, introduced in the second half of the twentieth century, has become one of the most recognisable productions.",
  "Le Clementine di Calabria IGP e il Limone di Rocca Imperiale IGP sono i marchi principali, insieme al riso delle varietà Carnaroli e Arborio coltivato tra i canali.":
    "Clementine di Calabria PGI and Limone di Rocca Imperiale PGI are the main designations, together with Carnaroli and Arborio rice grown among the canals.",
  "Le conserve vegetali, i legumi e l'olio extravergine completano un paniere che unisce acqua, sole e lavoro contadino.":
    "Vegetable preserves, pulses and extra virgin olive oil complete a basket that combines water, sun and farmers' work.",
  "Le Clementine di Calabria IGP maturano negli agrumeti della piana, tra canali e mare.":
    "Clementine di Calabria PGI ripen in the citrus groves of the plain, among canals and sea.",

  // ── Castrovillari ─────────────────────────────────────────────────────
  "Castrovillari sorge su uno sperone di roccia che domina la conca del Coscile, dove i terreni alluvionali si mescolano a ciottoli.":
    "Castrovillari stands on a rocky spur overlooking the Coscile basin, where alluvial soils mix with pebbles.",
  "L'aria che scende dal Pollino porta escursioni termiche marcate, con notti fresche anche in estate: un clima che dà dolcezza alle cipolle e profumo ai vini.":
    "The air flowing down from the Pollino brings marked temperature swings, with cool nights even in summer: a climate that gives sweetness to the onions and fragrance to the wines.",
  "Nella piana si coltivano cipolla bianca, ortaggi, cereali e foraggio, mentre sulle colline crescono oliveti e vigneti allevati a spalliera.":
    "On the plain white onion, vegetables, cereals and fodder are grown, while olive groves and trellised vineyards cover the hills.",
  "Le aziende lavorano il prodotto in conserve, sottaceti e confetture, e i norcini insaccano la carne dei maiali allevati in zona.":
    "Farms process the produce into preserves, pickles and jams, and pork butchers cure the meat of pigs raised locally.",
  "La Cipolla Bianca di Castrovillari De.Co. è il simbolo della città, dolce e digeribile, celebrata anche dalla Ciotaredda PAT, una torta rustica di pasta e cipolla.":
    "Cipolla Bianca di Castrovillari De.Co. is the symbol of the town, sweet and easy to digest, also celebrated by Ciotaredda PAT, a rustic pie of dough and onion.",
  "La dolcezza e i filetti di cipolla, insieme all'olio del Pollino, raccontano una filiera orticola che resiste alla distribuzione.":
    "The sweetness and the onion fillets, together with Pollino oil, tell of a vegetable supply chain that holds out against large-scale retail.",
  "La Ciotaredda è una torta rustica di pasta e cipolla, iscritta tra i PAT della Calabria.":
    "Ciotaredda is a rustic pie of dough and onion, listed among the PAT products of Calabria.",
  "La Cipolla Bianca di Castrovillari De.Co. è dolce e digeribile, tutelata da una Denominazione Comunale di Origine.":
    "Cipolla Bianca di Castrovillari De.Co. is sweet and easy to digest, protected by a Municipal Designation of Origin.",

  // ── Morano Calabro ────────────────────────────────────────────────────
  "Morano Calabro si arrampica a gradoni su un colle conico ai piedi del Pollino, tra terrazze sostenute da muretti a secco e suoli ricchi di scheletro.":
    "Morano Calabro climbs in tiers up a conical hill at the foot of the Pollino, among terraces held by dry-stone walls and stony soils.",
  "L'altitudine e l'esposizione a sud garantiscono sole durante il giorno e notti fresche, condizioni ideali per ortaggi, olive e frutta.":
    "Altitude and southern exposure guarantee sun during the day and cool nights, ideal conditions for vegetables, olives and fruit.",
  "Gli orti familiari producono fagioli, pomodori, peperoni e cavoli; più in alto si incontrano oliveti, castagneti e pascoli magri.":
    "Family gardens produce beans, tomatoes, peppers and cabbages; higher up come olive groves, chestnut groves and lean pastures.",
  "Le capre e le pecore danno il latte per i formaggi di malga, mentre i maiali allevati allo stato brado alimentano la norcineria locale.":
    "Goats and sheep provide milk for mountain cheeses, while pigs raised free-range supply the local pork butchery.",
  "Le castagne secche e le noci si conservano per l'inverno.":
    "Dried chestnuts and walnuts are stored for the winter.",
  "La Felciata di Morano e la Pitta 'mpigliata sono PAT: la prima è una frittata di uova e felci raccolte in primavera, la seconda un dolce di pasta sfoglia con miele, noci e uvetta.":
    "Felciata di Morano and Pitta 'mpigliata are PAT products: the first is an omelette of eggs and ferns gathered in spring, the second a pastry with honey, walnuts and raisins.",
  "Caprino di Morano e soppressata del Pollino completano una dispensa di montagna fatta di gesti ripetuti ogni anno.":
    "Caprino di Morano and soppressata del Pollino complete a mountain larder made of gestures repeated every year.",
  "La Felciata di Morano e la Pitta 'mpigliata sono PAT, preparate con felci di primavera, miele e noci.":
    "Felciata di Morano and Pitta 'mpigliata are PAT products, made with spring ferns, honey and walnuts.",

  // ── Mormanno ──────────────────────────────────────────────────────────
  "Mormanno si trova a quasi novecento metri, su un pianoro che guarda la valle del Mercure e le pendici del Monte Cerviero.":
    "Mormanno lies at almost nine hundred metres, on a plateau looking over the Mercure valley and the slopes of Monte Cerviero.",
  "I suoli sono sciolti e ben drenati, il clima è fresco e ventilato, con forti escursioni che favoriscono la maturazione lenta dei legumi e delle patate.":
    "The soils are loose and well drained, the climate cool and breezy, with strong temperature swings that favour the slow ripening of pulses and potatoes.",
  "Lenticchie, fagioli e ceci sono le colture storiche, seminate a mano in piccoli appezzamenti e raccolte quando le piante sono secche.":
    "Lentils, beans and chickpeas are the historic crops, sown by hand in small plots and harvested when the plants are dry.",
  "Attorno ai campi pascolano le greggi, e i casari producono pecorino e ricotta; gli apicoltori collocano le arnie sui prati di sulla in fiore.":
    "Flocks graze around the fields, and cheesemakers produce pecorino and ricotta; beekeepers place their hives on flowering sainfoin meadows.",
  "In autunno si raccolgono anche le castagne, che si essiccano nei metati.":
    "In autumn chestnuts are also gathered and dried in the metati.",
  "Il Bocconotto di Mormanno e il Pecorino del Pollino sono PAT, dolce di pasta frolla con ripieno di cioccolato e confettura il primo, formaggio stagionato il secondo.":
    "Bocconotto di Mormanno and Pecorino del Pollino are PAT products: the first a shortcrust pastry filled with chocolate and jam, the second a matured cheese.",
  "Le lenticchie e i «poverelli bianchi» restano il cuore della tavola locale, con il miele di sulla a chiudere il pasto.":
    "Lentils and «poverelli bianchi» remain the heart of the local table, with sainfoin honey to close the meal.",
  "Il Bocconotto di Mormanno e il Pecorino del Pollino sono PAT: frolla al cioccolato e formaggio stagionato.":
    "Bocconotto di Mormanno and Pecorino del Pollino are PAT products: chocolate shortcrust and matured cheese.",

  // ── Rotonda ───────────────────────────────────────────────────────────
  "Rotonda sorge a circa seicento metri, nella valle del Mercure, su terreni alluvionali che trattengono l'umidità e sulle prime pendici argillose del Pollino.":
    "Rotonda stands at about six hundred metres, in the Mercure valley, on alluvial soils that hold moisture and on the first clay slopes of the Pollino.",
  "L'acqua del fiume e le escursioni termiche creano l'ambiente giusto per gli ortaggi delicati.":
    "River water and temperature swings create the right environment for delicate vegetables.",
  "Nelle campagne si coltivano fagioli, melanzane, peperoni e pomodori, spesso in rotazione con cereali e foraggio; le famiglie conservano i semi delle varietà locali e lavorano il raccolto in conserve.":
    "In the countryside beans, aubergines, peppers and tomatoes are grown, often in rotation with cereals and fodder; families keep the seeds of local varieties and turn the harvest into preserves.",
  "Accanto agli orti resistono piccoli frutteti e pascoli per le greggi.":
    "Beside the gardens, small orchards and pastures for the flocks survive.",
  "I Fagioli Bianchi di Rotonda DOP, nelle varietà Fagiolo Bianco e Tondino, e la Melanzana Rossa di Rotonda DOP sono le due eccellenze riconosciute.":
    "Fagioli Bianchi di Rotonda PDO, in the Fagiolo Bianco and Tondino varieties, and Melanzana Rossa di Rotonda PDO are the two recognised excellences.",
  "Il Peperone di Senise IGP e il Crusco di Senise arrivano dalla vicina area lucana e completano una tradizione orticola di confine.":
    "Peperone di Senise PGI and Crusco di Senise come from the nearby Lucanian area and complete a borderland vegetable tradition.",
  "Fagioli Bianchi di Rotonda DOP, dagli ecotipi Fagiolo Bianco e Tondino, coltivati nella valle del Mercure.":
    "Fagioli Bianchi di Rotonda PDO, from the Fagiolo Bianco and Tondino ecotypes, grown in the Mercure valley.",
  "Melanzana Rossa di Rotonda DOP, coltivata negli orti della valle tra Rotonda e Viggianello.":
    "Melanzana Rossa di Rotonda PDO, grown in the gardens of the valley between Rotonda and Viggianello.",
  "Peperone di Senise e Crusco di Senise sono IGP della vicina area lucana del Pollino.":
    "Peperone di Senise and Crusco di Senise are PGIs from the nearby Lucanian area of the Pollino.",

  // ── Saracena ──────────────────────────────────────────────────────────
  "Saracena si distende sulle pendici del Pollino, dove la valle scende verso la Piana di Sibari tra rilievi calcarei e terre rosse.":
    "Saracena lies on the slopes of the Pollino, where the valley drops towards the Piana di Sibari among limestone ridges and red earth.",
  "L'esposizione a mezzogiorno e le notti fresche d'autunno danno l'escursione termica che matura le uve e essicca i fichi.":
    "Southern exposure and cool autumn nights provide the temperature range that ripens the grapes and dries the figs.",
  "Nei terrazzamenti si coltivano olivi, fichi, vitigni e cereali, con orti di legumi e pomodori accanto alle case.":
    "On the terraces olives, figs, vines and cereals are grown, with gardens of pulses and tomatoes beside the houses.",
  "La vendemmia tardiva e l'appassimento delle uve sono gesti tramandati di generazione in generazione, ancora fatti a mano in piccole partite.":
    "The late harvest and the drying of the grapes are gestures handed down from generation to generation, still done by hand in small batches.",
  "Il Moscato al governo di Saracena nasce da uve fatte appassire e poi rifermentate con mosto fresco: un vino dolce e aromatico, Presidio Slow Food, che racconta la pazienza dei contadini del Pollino.":
    "Moscato al governo di Saracena is made from grapes left to dry and then refermented with fresh must: a sweet, aromatic wine, a Slow Food Presidium, that tells of the patience of Pollino farmers.",
  "Fichi secchi, olio e conserve chiudono la dispensa del borgo.":
    "Dried figs, oil and preserves close the larder of the village.",

  // ── Civita ────────────────────────────────────────────────────────────
  "Civita è un borgo arbëreshë aggrappato a una rupe nel cuore del Pollino, con terreni magri e ripidi, spesso raggiungibili solo a piedi.":
    "Civita is an Arbëreshë village clinging to a crag in the heart of the Pollino, with thin, steep soils often reachable only on foot.",
  "L'altitudine e l'ombra delle pareti calcaree rendono il clima fresco, con inverni nevosi e estati brevi che scandiscono semine e raccolte.":
    "Altitude and the shade of the limestone walls keep the climate cool, with snowy winters and short summers that set the rhythm of sowing and harvesting.",
  "Nei piccoli appezzamenti si coltivano cereali, legumi, patate e ortaggi da serbo; gli ulivi e i castagni segnano i confini delle proprietà.":
    "In the small plots cereals, pulses, potatoes and storage vegetables are grown; olives and chestnuts mark the boundaries of the properties.",
  "Le famiglie allevano capre e pecore per il latte e lavorano il maiale in salumi da conservare tutto l'anno, secondo riti che accompagnano le feste.":
    "Families raise goats and sheep for milk and cure pork into salami to last all year, following rites that accompany the feasts.",
  "La cucina arbëreshë unisce pane cotto nel forno a legna, formaggi di capra, salumi e dolci di miele e noci; il vino locale accompagna i piatti delle feste.":
    "Arbëreshë cooking combines bread baked in the wood oven, goat's cheese, cured meats and sweets of honey and walnuts; local wine accompanies the feast-day dishes.",
  "Le Gole del Raganello restano il confine naturale di un'agricoltura di montagna che resiste con fatica.":
    "The Gole del Raganello remain the natural boundary of a mountain farming that holds on with difficulty.",

  // ── Rocca Imperiale ───────────────────────────────────────────────────
  "Rocca Imperiale si allunga su un promontorio sul Mar Ionio, con terreni sciolti che scendono verso la costa.":
    "Rocca Imperiale stretches along a promontory on the Ionian Sea, with loose soils dropping towards the coast.",
  "Il clima mite, le brezze marine e l'esposizione a sud creano le condizioni ideali per gli agrumi.":
    "The mild climate, sea breezes and southern exposure create ideal conditions for citrus fruit.",
  "Gli agrumeti si alternano a oliveti e piccoli orti, spesso su terrazze sostenute da muretti a secco; l'acqua è poca e va governata con cura.":
    "Citrus groves alternate with olive groves and small gardens, often on terraces held by dry-stone walls; water is scarce and must be managed with care.",
  "I contadini raccolgono a mano e consegnano i frutti freschi ai mercati.":
    "Farmers pick by hand and deliver fresh fruit to the markets.",
  "Il Limone di Rocca Imperiale IGP è il simbolo del paese, coltivato lungo la costa ionica con un disciplinare che tutela il metodo tradizionale.":
    "Limone di Rocca Imperiale PGI is the symbol of the village, grown along the Ionian coast under a production code that protects the traditional method.",
  "Oli, conserve e liquori di limone chiudono la filiera.":
    "Oils, preserves and lemon liqueurs complete the supply chain.",
  "Limone di Rocca Imperiale IGP: agrumeto costiero dell'Alto Ionio cosentino, raccolto a mano.":
    "Limone di Rocca Imperiale PGI: a coastal citrus grove of the upper Ionian Cosenza area, picked by hand.",

  // ── Corigliano-Rossano ────────────────────────────────────────────────
  "Corigliano-Rossano occupa il cuore della Piana di Sibari, dove i terreni alluvionali del Crati e del Coscile arrivano al mare.":
    "Corigliano-Rossano occupies the heart of the Piana di Sibari, where the alluvial soils of the Crati and Coscile reach the sea.",
  "L'acqua abbondante e il clima caldo rendono fertili anche le parcelle più piccole.":
    "Abundant water and the warm climate make even the smallest plots fertile.",
  "Nelle campagne si alternano agrumeti, oliveti, risaie e orti, con aziende familiari che trasformano in loco.":
    "In the countryside citrus groves, olive groves, rice fields and gardens alternate, with family farms processing on site.",
  "La liquirizia cresce lungo i fossi e viene raccolta ed essiccata per ricavarne estratti e confetti.":
    "Liquorice grows along the ditches and is gathered and dried to obtain extracts and sweets.",
  "La Liquirizia di Calabria DOP è il marchio più antico del comprensorio, affiancato dalle Clementine di Calabria IGP e dall'olio della piana.":
    "Liquirizia di Calabria PDO is the oldest designation of the area, alongside Clementine di Calabria PGI and the oil of the plain.",
  "Agrumi, riso e radici compongono un paniere tra industria e agricoltura.":
    "Citrus fruit, rice and roots make up a basket poised between industry and farming.",
  "La Liquirizia di Calabria DOP nasce dalla radice coltivata lungo i fossi della piana, essiccata e lavorata in estratti.":
    "Liquirizia di Calabria PDO comes from the root grown along the ditches of the plain, dried and processed into extracts.",
  "Le Clementine di Calabria IGP maturano negli agrumeti della Piana di Sibari.":
    "Clementine di Calabria PGI ripen in the citrus groves of the Piana di Sibari.",

  // ── Tropea ────────────────────────────────────────────────────────────
  "Tropea si affaccia dalla rupe sulla Costa degli Dei, tra terreni sabbiosi e terrazzamenti sul mare.":
    "Tropea looks out from its cliff over the Costa degli Dei, among sandy soils and terraces above the sea.",
  "Il clima mite e le brezze costanti accompagnano le colture, e le piogge ricaricano le falde.":
    "The mild climate and steady breezes accompany the crops, and the rains recharge the aquifers.",
  "Nella piana costiera crescono cipolla rossa, olivi, agrumi e fichi, con orti di pomodori e peperoni; la raccolta è quasi manuale.":
    "On the coastal plain red onion, olives, citrus fruit and figs grow, with gardens of tomatoes and peppers; harvesting is almost entirely manual.",
  "Le famiglie lavorano conserve e liquori, e la pesca completa la tavola.":
    "Families make preserves and liqueurs, and fishing completes the table.",
  "La Cipolla Rossa di Tropea IGP è il simbolo della città, dolce e croccante, tutelata da un disciplinare che regola la zona.":
    "Cipolla Rossa di Tropea PGI is the symbol of the town, sweet and crisp, protected by a production code that governs the area.",
  "Olio, fichi secchi e conserve raccontano una filiera breve tra mare e terra.":
    "Olive oil, dried figs and preserves tell of a short supply chain between sea and land.",
};
