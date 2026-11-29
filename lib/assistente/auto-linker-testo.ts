/**
 * Linking puro del testo di Pino verso il catalogo (nessuna dipendenza I/O).
 */

export type ProdottoCatalogo = {
  id: string;
  nome: string;
  slug: string;
  /** Categoria merceologica reale: distingue vini e liquori dal cibo. */
  categoria?: string | null;
  prezzo: number | null;
  immagine: string | null;
  descrizione: string | null;
  negozio_id: string;
  negozio_slug?: string | null;
  ha_varianti?: boolean;
  varianti: unknown;
  quantita: number | null;
};

export type RisultatoAutoLink = {
  testoArricchito: string;
  prodottiCollegati: ProdottoCatalogo[];
};

export type OpzioniAutoLink = {
  /** Slug del prodotto aperto in pagina: non va mai auto-linkato a se stesso. */
  slugEscluso?: string | null;
};

type Segmento = { testo: string; protetto: boolean };

/**
 * Ingredienti culinari comuni nelle ricette calabresi, con le forme in cui
 * compaiono nel testo (singolare, plurale, dialetto). La radice è il ponte fra
 * la parola della ricetta e il nome reale del prodotto nel catalogo.
 */
const INGREDIENTI_CULINARI: { radice: string; varianti: string[] }[] = [
  { radice: "aglio", varianti: ["aglio", "agli", "aglio rosso", "aglio rosa"] },
  { radice: "fagiol", varianti: ["fagioli", "fagiolo", "fagiolini", "fagiolina"] },
  { radice: "melanzan", varianti: ["melanzane", "melanzana"] },
  { radice: "caciocavall", varianti: ["caciocavallo", "caciocavalli"] },
  { radice: "caprin", varianti: ["caprini", "caprino"] },
  {
    radice: "olio",
    varianti: [
      "olio extravergine d'oliva",
      "olio extra vergine d'oliva",
      "olio extravergine",
      "olio extra vergine",
      "olio evo",
      "olio d'oliva",
      "olio",
    ],
  },
  { radice: "cipoll", varianti: ["cipolla", "cipolle", "cipollina", "cipolline"] },
  { radice: "pomodor", varianti: ["pomodorini", "pomodorino", "pomodori", "pomodoro"] },
  { radice: "aranc", varianti: ["arance", "arancia"] },
  { radice: "peperoncin", varianti: ["peperoncino", "peperoncini"] },
  { radice: "nduja", varianti: ["nduja", "'nduja"] },
  { radice: "pecorin", varianti: ["pecorino", "pecorini"] },
  { radice: "fileja", varianti: ["fileja", "fileie"] },
  { radice: "piparell", varianti: ["piparelle", "piparella"] },
  { radice: "moscato", varianti: ["moscato"] },
];

function escapeRegex(testo: string): string {
  return testo.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function normalizzaParola(testo: string): string {
  return String(testo ?? "")
    .toLowerCase()
    .replace(/[’‘`´]/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Radice culinaria ricavata dal nome reale del catalogo: «Aglio rosa di
 * Nicastro» → aglio, «Fagioli Bianchi di Rotonda DOP» → fagiol. Un nome senza
 * ingrediente noto (vini, dolci, conserve) resta senza radice.
 */
function radiceProdotto(nome: string): string | null {
  const pulito = normalizzaParola(nome).replace(/^['\s]+/, "");
  let migliore: { radice: string; lunghezza: number } | null = null;
  for (const gruppo of INGREDIENTI_CULINARI) {
    for (const variante of gruppo.varianti) {
      const forma = variante.replace(/^'/, "");
      if (!pulito.startsWith(forma)) continue;
      const dopo = pulito.charAt(forma.length);
      if (dopo && /[\p{L}\p{N}]/u.test(dopo)) continue;
      if (!migliore || forma.length > migliore.lunghezza) {
        migliore = { radice: gruppo.radice, lunghezza: forma.length };
      }
    }
  }
  return migliore?.radice ?? null;
}

/** Regex di una forma, tollerante su apostrofo dritto o tipografico. */
function regexVariante(variante: string): RegExp {
  const parole = normalizzaParola(variante)
    .split(" ")
    .map((parola) => escapeRegex(parola).replace(/'/g, "['’]"));
  return new RegExp(
    `(?<![\\p{L}\\p{N}'’])(${parole.join("\\s+")})(?![\\p{L}\\p{N}])`,
    "iu"
  );
}

/**
 * Punteggio «Presidio»: Slow Food Shop, poi DOP/IGP/De.Co./PAT nel nome. Serve
 * a far vincere il Presidio quando in catalogo ci sono più prodotti della
 * stessa radice (olio, cipolla, melanzana, fagiolo...).
 */
function punteggioPresidio(prodotto: ProdottoCatalogo): number {
  const nome = normalizzaParola(prodotto.nome);
  let punteggio = 0;
  if (prodotto.negozio_slug === "slow-food-shop") punteggio += 4;
  if (/\b(dop|igp|pat|presidio)\b/.test(nome) || /\bd\.?e\.?c\.?o\.?\b/.test(nome)) {
    punteggio += 3;
  }
  if (/slow food/.test(nome)) punteggio += 3;
  return punteggio;
}

/**
 * Divide il testo in segmenti. Sono protetti: le righe di titolo (#) e i link
 * markdown [..](..). Il resto è testo libero, dove si possono inserire link.
 */
function segmenta(testo: string): Segmento[] {
  const segmenti: Segmento[] = [];
  const righe = testo.split(/(\n)/);
  for (const riga of righe) {
    if (riga === "\n" || riga === "") {
      if (riga === "\n") segmenti.push({ testo: "\n", protetto: true });
      continue;
    }
    if (/^\s*#/.test(riga)) {
      segmenti.push({ testo: riga, protetto: true });
      continue;
    }
    for (const parte of riga.split(/(\[[^\]\n]*\]\([^)\n]*\))/g)) {
      if (parte === "") continue;
      segmenti.push({ testo: parte, protetto: /^\[[^\]\n]*\]\([^)\n]*\)$/.test(parte) });
    }
  }
  return segmenti;
}

/**
 * Sostituisce la prima occorrenza della regex in un segmento libero con un
 * link. Restituisce i segmenti aggiornati, oppure null se non c'è match.
 */
function inserisciLink(
  segmenti: Segmento[],
  re: RegExp,
  etichetta: string,
  slug: string
): Segmento[] | null {
  for (let indice = 0; indice < segmenti.length; indice += 1) {
    const segmento = segmenti[indice];
    if (segmento.protetto) continue;
    const m = segmento.testo.match(re);
    if (!m || m.index === undefined) continue;
    // Gruppo 2 per i nomi completi (gruppo 1 = confine), gruppo 1 per gli
    // ingredienti (nessun confine catturato).
    const trovato = m[2] ?? m[1];
    if (!trovato) continue;
    const inizio = m.index + m[0].length - trovato.length;
    const fine = inizio + trovato.length;
    const link = `[${etichetta}](/prodotto/${slug})`;
    const sostituzione: Segmento[] = [
      { testo: segmento.testo.slice(0, inizio), protetto: false },
      { testo: link, protetto: true },
      { testo: segmento.testo.slice(fine), protetto: false },
    ].filter((s) => s.testo !== "");
    return [...segmenti.slice(0, indice), ...sostituzione, ...segmenti.slice(indice + 1)];
  }
  return null;
}

/**
 * Applica i link del catalogo al testo, in due passate:
 * 1. nome completo del prodotto, prioritario sui nomi più lunghi (così
 *    «Pecorino del Pollino» non viene spezzato da «Pecorino»);
 * 2. radice/ingrediente culinario («aglio», «fagioli», «olio», «melanzane»...):
 *    la parola della ricetta diventa link al prodotto reale del catalogo, con
 *    priorità ai Presìdi Slow Food, DOP, IGP e De.Co.
 * Ogni prodotto e ogni radice vengono collegati una sola volta. Titoli (#),
 * link già presenti e il prodotto aperto in pagina non vengono mai toccati.
 */
export function applicaLinkCatalogoInRisposta(
  testo: string,
  prodottiCatalogo: ProdottoCatalogo[],
  opzioni?: OpzioniAutoLink
): RisultatoAutoLink {
  const prodottiCollegati: ProdottoCatalogo[] = [];
  if (!testo || prodottiCatalogo.length === 0) {
    return { testoArricchito: testo, prodottiCollegati };
  }

  const escluso = opzioni?.slugEscluso ?? null;
  const disponibili = prodottiCatalogo.filter(
    (p) => p.nome.trim().length > 0 && (!escluso || p.slug !== escluso)
  );
  if (disponibili.length === 0) {
    return { testoArricchito: testo, prodottiCollegati };
  }

  const ordinati = [...disponibili].sort((a, b) => b.nome.length - a.nome.length);

  let segmenti = segmenta(testo);
  const slugUsati = new Set<string>();
  const radiciUsate = new Set<string>();

  // Prima passata: nome completo del prodotto.
  for (const prodotto of ordinati) {
    if (slugUsati.has(prodotto.slug)) continue;
    const radice = radiceProdotto(prodotto.nome);
    const re = new RegExp(
      `(^|[^\\p{L}\\p{N}])(${escapeRegex(prodotto.nome.trim())})(?![\\p{L}\\p{N}])`,
      "iu"
    );
    const aggiornati = inserisciLink(segmenti, re, prodotto.nome, prodotto.slug);
    if (!aggiornati) continue;
    segmenti = aggiornati;
    slugUsati.add(prodotto.slug);
    if (radice) radiciUsate.add(radice);
    prodottiCollegati.push(prodotto);
  }

  // Seconda passata: ingrediente culinario → prodotto reale del catalogo.
  for (const gruppo of INGREDIENTI_CULINARI) {
    if (radiciUsate.has(gruppo.radice)) continue;
    const candidati = disponibili
      .filter((p) => !slugUsati.has(p.slug) && radiceProdotto(p.nome) === gruppo.radice)
      .sort((a, b) => {
        const presidio = punteggioPresidio(b) - punteggioPresidio(a);
        return presidio !== 0 ? presidio : b.nome.length - a.nome.length;
      });
    if (candidati.length === 0) continue;

    const forme = [...gruppo.varianti].sort((a, b) => b.length - a.length);
    for (const forma of forme) {
      let collegato: ProdottoCatalogo | null = null;
      for (const prodotto of candidati) {
        const aggiornati = inserisciLink(segmenti, regexVariante(forma), forma, prodotto.slug);
        if (!aggiornati) continue;
        segmenti = aggiornati;
        collegato = prodotto;
        break;
      }
      if (collegato) {
        slugUsati.add(collegato.slug);
        prodottiCollegati.push(collegato);
        break;
      }
    }
    radiciUsate.add(gruppo.radice);
  }

  return {
    testoArricchito: segmenti.map((s) => s.testo).join(""),
    prodottiCollegati,
  };
}
