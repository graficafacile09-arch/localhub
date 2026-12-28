import { createAdminSupabaseClient } from "./supabase/admin";
import { isDemoPubblico } from "@/lib/demo-pubblico";
import type { ProdottoTerritorio } from "./territori";

/**
 * Prodotti tipici della filiera locale di ognuno dei 18 Comuni dell'Area SNAI
 * Alto Tirreno Cosentino – Pollino. Ogni Comune ha una combinazione propria di
 * 3-4 prodotti, coerente con la sua scheda comunale: nessuna lista unica
 * ripetuta su tutti i Comuni.
 */
export const PRODOTTI_COMUNI_SNAI: Record<string, ProdottoTerritorio[]> = {
  "morano-calabro": [
    { slug: "felciata-di-morano-pat", riconoscimento: "PAT" },
    { slug: "caprino-di-morano", riconoscimento: null },
    { slug: "pitta-mpigliata-pollino", riconoscimento: "PAT" },
    { slug: "soppressata-del-pollino", riconoscimento: null },
  ],
  mormanno: [
    { slug: "bocconotto-di-mormanno", riconoscimento: "PAT" },
    { slug: "lenticchia-di-mormanno", riconoscimento: null },
    { slug: "fagiolo-poverello", riconoscimento: null },
    { slug: "pecorino-pollino-pat", riconoscimento: "PAT" },
  ],
  saracena: [
    { slug: "moscato-al-governo-di-saracena", riconoscimento: null },
    { slug: "fichi-secchi-del-pollino", riconoscimento: null },
    { slug: "confetture-del-pollino", riconoscimento: null },
    { slug: "farina-di-grani-antichi-pollino", riconoscimento: null },
  ],
  acquaformosa: [
    { slug: "caciocavallo-silano-dop", riconoscimento: "DOP" },
    { slug: "dop-pancetta-calabria", riconoscimento: "DOP" },
    { slug: "miele-millefiori-pollino", riconoscimento: null },
    { slug: "pomodori-secchi-sott-olio-pollino", riconoscimento: null },
  ],
  aieta: [
    { slug: "olio-evo-pollino", riconoscimento: null },
    { slug: "noci-del-pollino", riconoscimento: null },
    { slug: "fichi-secchi-del-pollino", riconoscimento: null },
    { slug: "confetture-del-pollino", riconoscimento: null },
  ],
  buonvicino: [
    { slug: "olio-evo-pollino", riconoscimento: null },
    { slug: "olive-nere-in-salamoia-alto-tirreno", riconoscimento: null },
    { slug: "confetture-del-pollino", riconoscimento: null },
    { slug: "miele-millefiori-pollino", riconoscimento: null },
  ],
  firmo: [
    { slug: "dop-capocollo-calabria", riconoscimento: "DOP" },
    { slug: "guanciale-del-pollino", riconoscimento: null },
    { slug: "giardiniera-di-verdure-pollino", riconoscimento: null },
    { slug: "miele-millefiori-pollino", riconoscimento: null },
  ],
  grisolia: [
    { slug: "olio-evo-pollino", riconoscimento: null },
    { slug: "dop-salsiccia-calabria", riconoscimento: "DOP" },
    { slug: "confetture-del-pollino", riconoscimento: null },
    { slug: "miele-di-sulla-pollino", riconoscimento: null },
  ],
  "laino-borgo": [
    { slug: "castagne-del-pollino", riconoscimento: null },
    { slug: "farina-di-castagne-del-pollino", riconoscimento: null },
    { slug: "olio-evo-pollino", riconoscimento: null },
    { slug: "carne-di-capretto-di-montagna", riconoscimento: null },
  ],
  "laino-castello": [
    { slug: "castagne-del-pollino", riconoscimento: null },
    { slug: "farina-di-castagne-del-pollino", riconoscimento: null },
    { slug: "formaggi-caprini-di-montagna", riconoscimento: null },
    { slug: "miele-castagno-pollino", riconoscimento: null },
  ],
  lungro: [
    { slug: "soppressata-del-pollino", riconoscimento: null },
    { slug: "pecorino-pollino-pat", riconoscimento: "PAT" },
    { slug: "olio-evo-pollino", riconoscimento: null },
    { slug: "miele-di-sulla-pollino", riconoscimento: null },
  ],
  maiera: [
    { slug: "olio-evo-pollino", riconoscimento: null },
    { slug: "olive-nere-in-salamoia-alto-tirreno", riconoscimento: null },
    { slug: "dop-capocollo-calabria", riconoscimento: "DOP" },
    { slug: "confetture-del-pollino", riconoscimento: null },
  ],
  orsomarso: [
    { slug: "castagne-del-pollino", riconoscimento: null },
    { slug: "noci-del-pollino", riconoscimento: null },
    { slug: "farina-di-castagne-del-pollino", riconoscimento: null },
  ],
  papasidero: [
    { slug: "noci-del-pollino", riconoscimento: null },
    { slug: "castagne-del-pollino", riconoscimento: null },
    { slug: "olio-evo-pollino", riconoscimento: null },
    { slug: "carne-di-capretto-di-montagna", riconoscimento: null },
  ],
  "san-basile": [
    { slug: "cacioricotta-pollino", riconoscimento: "PAT" },
    { slug: "pecorino-pollino-pat", riconoscimento: "PAT" },
    { slug: "ricotta-affumicata-pollino", riconoscimento: null },
    { slug: "carne-di-capretto-di-montagna", riconoscimento: null },
  ],
  "san-donato-di-ninea": [
    { slug: "castagne-del-pollino", riconoscimento: null },
    { slug: "farina-di-castagne-del-pollino", riconoscimento: null },
    { slug: "noci-del-pollino", riconoscimento: null },
    { slug: "miele-castagno-pollino", riconoscimento: null },
  ],
  "santa-domenica-talao": [
    { slug: "olio-evo-pollino", riconoscimento: null },
    { slug: "noci-del-pollino", riconoscimento: null },
    { slug: "confetture-del-pollino", riconoscimento: null },
    { slug: "dop-capocollo-calabria", riconoscimento: "DOP" },
  ],
  verbicaro: [
    { slug: "vino-verbicaro-doc-magliocco-greco-bianco", riconoscimento: null },
    { slug: "olio-evo-pollino", riconoscimento: null },
    { slug: "soppressata-del-pollino", riconoscimento: null },
    { slug: "miele-castagno-pollino", riconoscimento: null },
  ],
};

/** Prodotti da mostrare per un Comune: la sua filiera locale se prevista, altrimenti i prodotti della scheda. */
export function getProdottiComune(
  slug: string,
  prodottiPropri: ProdottoTerritorio[]
): ProdottoTerritorio[] {
  return PRODOTTI_COMUNI_SNAI[slug] ?? prodottiPropri;
}

/** Slug di tutti i prodotti delle filiere comunali, per la query unica del catalogo. */
export const SLUG_PRODOTTI_COMUNI_SNAI: string[] = Array.from(
  new Set(Object.values(PRODOTTI_COMUNI_SNAI).flat().map((prodotto) => prodotto.slug))
);


/**
 * Lettura dei prodotti del catalogo da mostrare nelle pagine territoriali.
 *
 * I prodotti sono SEMPRE quelli della tabella `prodotti` (nessun secondo
 * catalogo): qui si recuperano per slug e si arricchiscono con il nome del
 * negozio, esattamente come fa la vetrina dei prodotti tipici.
 *
 * Se un prodotto non esiste più, non è attivo o il negozio non è pubblico,
 * viene semplicemente escluso dalla pagina.
 */
export type ProdottoCardTerritorio = Record<string, unknown> & {
  negozio_nome: string;
  territorio: ProdottoTerritorio;
};

export async function getProdottiTerritorio(
  prodotti: ProdottoTerritorio[]
): Promise<ProdottoCardTerritorio[]> {
  if (prodotti.length === 0) return [];

  let db;
  try {
    db = createAdminSupabaseClient();
  } catch {
    return [];
  }

  const slugs = prodotti.map((p) => p.slug);
  const { data, error } = await db
    .from("prodotti")
    .select("*")
    .in("slug", slugs)
    .eq("attivo", true);
  if (error || !data?.length) return [];

  const negozioIds = Array.from(
    new Set((data as Record<string, unknown>[]).map((p) => p.negozio_id).filter(Boolean))
  ) as string[];

  const { data: negozi } = negozioIds.length
    ? await db
        .from("negozi")
        .select("id, nome")
        .in("id", negozioIds)
        .is("deleted_at", null)
        .eq("attivo", true)
    : { data: [] };
  const nomiNegozi = new Map(
    ((negozi ?? []) as { id: string; nome: string }[]).map((n) => [n.id, n.nome])
  );

  const perSlug = new Map(prodotti.map((p) => [p.slug, p]));
  return (data as Record<string, unknown>[])
    .filter((p) => nomiNegozi.has(p.negozio_id as string))
    .filter((p) => !isDemoPubblico(p))
    .map((p) => ({
      ...p,
      negozio_nome: nomiNegozi.get(p.negozio_id as string) ?? "",
      territorio: perSlug.get(p.slug as string)!,
    }))
    .filter((p) => Boolean(p.territorio));
}
