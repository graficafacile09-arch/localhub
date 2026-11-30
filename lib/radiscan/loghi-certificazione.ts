/**
 * Emblemi delle certificazioni mostrati accanto al titolo nella finestra verde.
 *
 * DOP, IGP, IGT, BIO, PAT e Slow Food hanno un logo ufficiale già presente in
 * `public/loghi`. Per DOC, DOCG, STG e De.Co. il progetto non contiene il
 * marchio: si disegna un sigillo istituzionale (bordo doppio, corona stilizzata
 * e sigla), dichiaratamente non ufficiale, invece di inventare un logo.
 *
 * Modulo puro, senza JSX: il componente lo importa e i test lo verificano.
 */

export type EmblemaCertificazione =
  | { tipo: "logo"; sigla: string; src: string; alt: string }
  | { tipo: "sigillo"; sigla: string; etichetta: string; colore: string; oro: string };

const LOGHI: Record<string, { src: string; alt: string }> = {
  DOP: { src: "/loghi/dop.png", alt: "Logo DOP" },
  IGP: { src: "/loghi/igp.png", alt: "Logo IGP" },
  IGT: { src: "/loghi/igt.png", alt: "Logo IGT" },
  BIO: { src: "/loghi/bio.png", alt: "Logo biologico" },
  PAT: { src: "/loghi/pat.png", alt: "Logo PAT MASAF" },
  PRESIDIO: { src: "/loghi/slow-food.png", alt: "Logo Presidio Slow Food" },
};

const SIGILLI: Record<string, { etichetta: string; colore: string; oro: string }> = {
  DOC: { etichetta: "Denominazione di Origine Controllata", colore: "#7b1f2b", oro: "#c9a227" },
  DOCG: {
    etichetta: "Denominazione di Origine Controllata e Garantita",
    colore: "#6b1723",
    oro: "#d4af37",
  },
  STG: { etichetta: "Specialità Tradizionale Garantita", colore: "#0e7490", oro: "#d4af37" },
  DECO: { etichetta: "Denominazione Comunale", colore: "#1e3a8a", oro: "#d4af37" },
};

const ALIAS_SIGLA: Record<string, string> = {
  SLOWFOOD: "PRESIDIO",
  PRESIDIOSLOWFOOD: "PRESIDIO",
  PRESIDIO: "PRESIDIO",
  DENOMINAZIONECOMUNALE: "DECO",
  BIO: "BIO",
  BIOLOGICO: "BIO",
  PDO: "DOP",
  PGI: "IGP",
  TSG: "STG",
};

/** Riduce una sigla o una dicitura alla chiave usata dagli emblemi. */
export function normalizzaSiglaCertificazione(valore: string | null | undefined): string | null {
  if (!valore) return null;
  const chiave = valore
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[^A-Z]/g, "");
  if (chiave === "") return null;
  const sigla = ALIAS_SIGLA[chiave] ?? chiave;
  return sigla in LOGHI || sigla in SIGILLI ? sigla : null;
}

/**
 * Emblema da mostrare per una sigla. Restituisce `null` solo per sigle non
 * riconosciute: DOP, IGP, IGT, BIO, PAT, Slow Food (anche `PRESIDIO` o
 * `SLOW_FOOD`), DOC, DOCG, STG e De.Co. hanno sempre un emblema.
 */
export function emblemaCertificazione(sigla: string | null | undefined): EmblemaCertificazione | null {
  const chiave = normalizzaSiglaCertificazione(sigla);
  if (!chiave) return null;
  const logo = LOGHI[chiave];
  if (logo) return { tipo: "logo", sigla: chiave, src: logo.src, alt: logo.alt };
  const sigillo = SIGILLI[chiave];
  if (sigillo) return { tipo: "sigillo", sigla: chiave, ...sigillo };
  return null;
}
