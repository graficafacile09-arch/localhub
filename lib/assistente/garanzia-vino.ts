/**
 * Garanzia finale dell'abbinamento: ogni risposta di Chef & Sommelier su un
 * alimento o un dolce chiude con un vino o un liquore REALE del catalogo, link
 * `/prodotto/[slug]` e card cliccabile. È un passaggio unico, chiamato dal
 * percorso chef di `index.ts` prima dell'auto-linker: nessun ramo può evitarlo.
 *
 * La classificazione del bere usa `eBevandaDaAbbinarePino` (nome + categoria
 * del database). Il vecchio controllo guardava nome e descrizione con una
 * regex che comprendeva «dop», «igp», «vino» e «rosso»: un Pecorino DOP, la cui
 * descrizione nominava il vino, risultava già «abbinato» e la sezione spariva.
 */
import type { ProdottoCatalogo } from "./auto-linker-testo";
import { eBevandaDaAbbinarePino, type CategoriaProdottoPino } from "./prodotti-pino";

export type EsitoGaranziaVinoPino = {
  /** Testo finale, con la sezione `**Il Vino Abbinato**` quando serve. */
  risposta: string;
  /** Bottiglia (o liquore) scelto, da portare tra le mini-card. */
  vinoScelto: ProdottoCatalogo | null;
};

const PREFERENZE_DOLCE = /passito|moscato|greco di bianco|magliocco dolce|liquor|amaro|spumante/;
const PREFERENZE_ALIMENTO =
  /vino|doc|igp|cir[oò]|gaglioppo|magliocco|mantonico|montonico|pollino|savuto|bivongi|terre di cosenza|rosato|rosso/;

/** Vero se il testo linka già quel prodotto del catalogo. */
export function linkProdottoPresente(testo: string, slug: string): boolean {
  return Boolean(slug) && testo.includes(`/prodotto/${slug}`);
}

/**
 * Applica la garanzia dell'abbinamento.
 *
 * - famiglia `vino`: la bottiglia è già il soggetto, nessuna aggiunta;
 * - famiglia `alimento` / `dolce`: se una bottiglia reale è già linkata, si
 *   restituisce quella (per la card); altrimenti si sceglie una bottiglia del
 *   catalogo attivo — prima quella citata senza link, poi la più adatta alla
 *   famiglia — e si aggiunge la sezione finale con il link.
 */
export function garantisciVinoAbbinatoPino({
  risposta,
  famiglia,
  catalogo,
  slugEscluso = null,
}: {
  risposta: string;
  famiglia: CategoriaProdottoPino;
  catalogo: readonly ProdottoCatalogo[];
  slugEscluso?: string | null;
}): EsitoGaranziaVinoPino {
  if (famiglia !== "alimento" && famiglia !== "dolce") {
    return { risposta, vinoScelto: null };
  }

  const bevande = catalogo.filter(
    (p) =>
      Boolean(p.slug) &&
      p.slug !== slugEscluso &&
      eBevandaDaAbbinarePino(p.nome, p.categoria ?? "")
  );
  if (bevande.length === 0) {
    return { risposta, vinoScelto: null };
  }

  const linkata = bevande.find((p) => linkProdottoPresente(risposta, p.slug));
  if (linkata) {
    return { risposta, vinoScelto: linkata };
  }

  const testoNormalizzato = risposta.toLowerCase();
  const citata = bevande.find((p) => testoNormalizzato.includes(p.nome.toLowerCase()));
  const preferenze = famiglia === "dolce" ? PREFERENZE_DOLCE : PREFERENZE_ALIMENTO;
  const scelto =
    citata ??
    bevande.find((p) => preferenze.test(`${p.nome} ${p.categoria ?? ""}`.toLowerCase())) ??
    bevande[0];

  const chiusura =
    famiglia === "dolce"
      ? `Per chiudere in equilibrio ti consiglio [${scelto.nome}](/prodotto/${scelto.slug}): dolcezza e aromaticità che dialogano con il dessert senza coprirlo.`
      : `Per esaltare al meglio questo piatto ti consiglio [${scelto.nome}](/prodotto/${scelto.slug}): fresco, equilibrato e perfetto per accompagnare i profumi calabresi.`;

  return {
    risposta: `${risposta}\n\n**Il Vino Abbinato**\n${chiusura}`,
    vinoScelto: scelto,
  };
}
