/**
 * Auto-linker deterministico del catalogo.
 *
 * Carica da Supabase i prodotti attivi (cache di 5 minuti) e, dato un testo
 * generato da Pino, trasforma in link /prodotto/[slug] la prima occorrenza
 * utile di ogni prodotto il cui nome compare nel testo. I link markdown già
 * presenti e le righe di titolo (#) non vengono mai toccati.
 */

import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import type { ProdottoCatalogo } from "./auto-linker-testo";
export { applicaLinkCatalogoInRisposta } from "./auto-linker-testo";
export type { ProdottoCatalogo, RisultatoAutoLink } from "./auto-linker-testo";

const DURATA_CACHE_MS = 5 * 60 * 1000;

let cache: { scadenza: number; prodotti: ProdottoCatalogo[] } | null = null;

/** Prodotti attivi del catalogo, con cache di 5 minuti. In errore restituisce []. */
export async function caricaProdottiAttiviCatalogo(): Promise<ProdottoCatalogo[]> {
  const ora = Date.now();
  if (cache && cache.scadenza > ora) return cache.prodotti;
  try {
    const db = createAdminSupabaseClient();
    const { data, error } = await db
      .from("prodotti")
      .select("id, nome, slug, prezzo, immagine_principale, descrizione, negozio_id, varianti, quantita_disponibile")
      .eq("attivo", true)
      .not("slug", "is", null)
      .limit(2000);
    if (error) throw error;
    const prodotti: ProdottoCatalogo[] = ((data ?? []) as Record<string, unknown>[])
      .filter((r) => Boolean(r.slug) && Boolean(r.nome))
      .map((r) => ({
        id: String(r.id),
        nome: String(r.nome),
        slug: String(r.slug),
        prezzo: r.prezzo == null ? null : Number(r.prezzo),
        immagine: (r.immagine_principale as string | null) ?? null,
        descrizione: (r.descrizione as string | null) ?? null,
        negozio_id: String(r.negozio_id),
        varianti: r.varianti ?? null,
        quantita: r.quantita_disponibile == null ? null : Number(r.quantita_disponibile),
      }));
    cache = { scadenza: ora + DURATA_CACHE_MS, prodotti };
    return prodotti;
  } catch (errore) {
    console.warn("[pino-auto-linker] catalogo non disponibile:", errore);
    return [];
  }
}

