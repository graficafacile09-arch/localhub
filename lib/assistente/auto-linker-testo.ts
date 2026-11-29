/**
 * Linking puro del testo di Pino verso il catalogo (nessuna dipendenza I/O).
 */

export type ProdottoCatalogo = {
  id: string;
  nome: string;
  slug: string;
  prezzo: number | null;
  immagine: string | null;
  descrizione: string | null;
  negozio_id: string;
  varianti: unknown;
  quantita: number | null;
};

export type RisultatoAutoLink = {
  testoArricchito: string;
  prodottiCollegati: ProdottoCatalogo[];
};

type Segmento = { testo: string; protetto: boolean };

function escapeRegex(testo: string): string {
  return testo.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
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
 * Applica i link del catalogo al testo. Ogni prodotto viene collegato una sola
 * volta, alla prima occorrenza nel testo libero. I nomi più lunghi vengono
 * trattati per primi, così «Pecorino del Pollino DOP» non viene spezzato da
 * «Pecorino». Un nome già dentro un link inserito non viene mai riusato,
 * perché i link inseriti sono segmenti protetti.
 */
export function applicaLinkCatalogoInRisposta(
  testo: string,
  prodottiCatalogo: ProdottoCatalogo[]
): RisultatoAutoLink {
  const prodottiCollegati: ProdottoCatalogo[] = [];
  if (!testo || prodottiCatalogo.length === 0) {
    return { testoArricchito: testo, prodottiCollegati };
  }

  const ordinati = [...prodottiCatalogo]
    .filter((p) => p.nome.trim().length > 0)
    .sort((a, b) => b.nome.length - a.nome.length);

  let segmenti = segmenta(testo);
  const slugUsati = new Set<string>();

  for (const prodotto of ordinati) {
    if (slugUsati.has(prodotto.slug)) continue;
    const re = new RegExp(
      `(^|[^\\p{L}\\p{N}])(${escapeRegex(prodotto.nome.trim())})(?![\\p{L}\\p{N}])`,
      "iu"
    );
    const indice = segmenti.findIndex((s) => !s.protetto && re.test(s.testo));
    if (indice === -1) continue;

    const segmento = segmenti[indice];
    const m = segmento.testo.match(re);
    if (!m || m.index === undefined) continue;
    const inizio = m.index + m[1].length;
    const fine = inizio + m[2].length;
    const link = `[${prodotto.nome}](/prodotto/${prodotto.slug})`;
    const sostituzione: Segmento[] = [
      { testo: segmento.testo.slice(0, inizio), protetto: false },
      { testo: link, protetto: true },
      { testo: segmento.testo.slice(fine), protetto: false },
    ].filter((s) => s.testo !== "");
    segmenti = [...segmenti.slice(0, indice), ...sostituzione, ...segmenti.slice(indice + 1)];
    slugUsati.add(prodotto.slug);
    prodottiCollegati.push(prodotto);
  }

  return {
    testoArricchito: segmenti.map((s) => s.testo).join(""),
    prodottiCollegati,
  };
}
