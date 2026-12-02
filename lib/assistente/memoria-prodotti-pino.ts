/**
 * Memoria Gastronomica Verificata di Pino, prodotto per prodotto.
 *
 * Ogni prodotto attivo del catalogo ha una scheda curata (natura reale, come si
 * gusta davvero nella tradizione calabrese, abbinamenti reali). La memoria vive
 * su Supabase nella tabella `pino_memoria_prodotti`; quando la tabella non è
 * ancora disponibile — o il DB non risponde — Pino usa lo stesso dataset
 * versionato in `memoria-prodotti-pino-dati.ts`, quindi la scheda verificata
 * c'è comunque.
 *
 * Serve a togliere di mezzo gli strafalcioni delle regole generiche: un
 * formaggio non finisce più nel ramo conserve, e ogni risposta di scheda parte
 * da un testo verificato invece che da un template.
 */

import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import {
  SCHEDE_PRODOTTI_PINO_VERIFICATE,
  type SchedaProdottoPinoVerificata,
} from "./memoria-prodotti-pino-dati";

export type { SchedaProdottoPinoVerificata };

const DURATA_CACHE_MS = 5 * 60 * 1000;

/** Prodotto minimo del catalogo: serve solo per costruire i link. */
export type ProdottoLinkPino = { nome: string; slug: string };

let cache: { scadenza: number; schede: Map<string, SchedaProdottoPinoVerificata> } | null = null;

/** Chiave di confronto dei nomi: minuscole, senza accenti, spazi compattati. */
function chiaveNome(nome: string): string {
  return String(nome ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[\u2018\u2019\u02bc`]/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function indicizza(schede: readonly SchedaProdottoPinoVerificata[]) {
  const mappa = new Map<string, SchedaProdottoPinoVerificata>();
  for (const s of schede) {
    const chiave = chiaveNome(s.nome);
    if (chiave && !mappa.has(chiave)) mappa.set(chiave, s);
  }
  return mappa;
}

type RigaMemoria = {
  prodotto_id: number;
  nome: string;
  natura_reale: string;
  come_si_gusta: string;
  abbinamenti_consigliati: SchedaProdottoPinoVerificata["abbinamentiConsigliati"] | null;
};

/**
 * Schede verificate, con cache di 5 minuti. La tabella Supabase, quando c'è,
 * vince sul dataset: così una correzione fatta a DB arriva a Pino senza deploy.
 */
export async function caricaSchedeVerificatePino(): Promise<Map<string, SchedaProdottoPinoVerificata>> {
  const ora = Date.now();
  if (cache && cache.scadenza > ora) return cache.schede;

  const schede = [...SCHEDE_PRODOTTI_PINO_VERIFICATE];
  try {
    const db = createAdminSupabaseClient();
    const { data, error } = await db
      .from("pino_memoria_prodotti")
      .select("prodotto_id, nome, natura_reale, come_si_gusta, abbinamenti_consigliati")
      .limit(2000);
    if (error) throw error;
    const perId = new Map<number, SchedaProdottoPinoVerificata>();
    for (const riga of (data ?? []) as RigaMemoria[]) {
      if (!riga?.nome || !riga.natura_reale || !riga.come_si_gusta) continue;
      perId.set(Number(riga.prodotto_id), {
        prodottoId: Number(riga.prodotto_id),
        nome: riga.nome,
        naturaReale: riga.natura_reale,
        comeSiGusta: riga.come_si_gusta,
        abbinamentiConsigliati: {
          prodotti: Array.isArray(riga.abbinamenti_consigliati?.prodotti)
            ? riga.abbinamenti_consigliati.prodotti.filter((n) => typeof n === "string")
            : [],
          vino: riga.abbinamenti_consigliati?.vino ?? null,
        },
      });
    }
    if (perId.size > 0) {
      const aggiornate = schede.map((s) => perId.get(s.prodottoId) ?? s);
      cache = { scadenza: ora + DURATA_CACHE_MS, schede: indicizza(aggiornate) };
      return cache.schede;
    }
  } catch (errore) {
    // Tabella non ancora migrata (o DB irraggiungibile): si prosegue sul dataset.
    console.warn("[pino-memoria-prodotti] lettura da Supabase non disponibile:", errore);
  }

  const fallback = indicizza(schede);
  cache = { scadenza: ora + DURATA_CACHE_MS, schede: fallback };
  return fallback;
}

/**
 * Scheda verificata del prodotto, cercata SOLO per nome esatto (normalizzato:
 * minuscole, senza accenti, apostrofi e spazi compattati). Il contenimento
 * bidirezionale di prima confondeva «melanzane» con «Melanzane sott'olio» e
 * «fagioli» con un singolo fagiolo: quando il nome non è quello del catalogo si
 * passa al fallback deterministico, che classifica il prodotto e sceglie la
 * ricetta o il tagliere giusto.
 */
export async function trovaSchedaVerificataPino(
  nome: string
): Promise<SchedaProdottoPinoVerificata | null> {
  const schede = await caricaSchedeVerificatePino();
  const cercato = chiaveNome(nome);
  if (!cercato) return null;
  return schede.get(cercato) ?? null;
}

/** Solo per i test: azzera la cache in memoria. */
export function svuotaCacheMemoriaPino(): void {
  cache = null;
}

/**
 * Formaggi e latticini: oltre al tagliere, la tradizione calabrese li porta sui
 * primi piatti (grattugiati o sbriciolati a fine cottura). Il consiglio resta
 * sempre nella risposta, senza trasformare il formaggio in una ricetta.
 */
const RE_FORMAGGIO_MEMORIA_PINO =
  /\b(?:formaggi\w*|latticin\w*|pecorin\w*|caciocavall\w*|caprin\w*|cacioricott\w*|butirr\w*|ricott\w*|felciat\w*)\b/;

const CONSIGLIO_FORMAGGIO_PRIMI_PIATTI =
  "**Anche sui primi piatti**\nGrattugiato o sbriciolato a fine cottura su una fileja, sui maccheroni al ferretto, sulle lagane e ceci o su un piatto di pasta al sugo: è così che la tradizione calabrese lo porta in tavola, senza coprire il sapore del formaggio.";

/**
 * Risposta di scheda scritta dalla memoria verificata: nessun modello, nessuna
 * regola generica. I prodotti correlati e il vino diventano link al catalogo
 * del turno; se un abbinamento non è in catalogo resta il nome, mai un link
 * inventato.
 */
export function rispostaMemoriaProdottoPino(
  scheda: SchedaProdottoPinoVerificata,
  catalogo: readonly ProdottoLinkPino[] = []
): string {
  const perNome = new Map<string, string>();
  for (const prodotto of catalogo) {
    const chiave = chiaveNome(prodotto.nome);
    if (chiave && prodotto.slug && !perNome.has(chiave)) perNome.set(chiave, prodotto.slug);
  }
  const link = (nome: string): string => {
    const slug = perNome.get(chiaveNome(nome));
    return slug ? `[${nome}](/prodotto/${slug})` : nome;
  };
  const nomeEscluso = chiaveNome(scheda.nome);
  const correlati = scheda.abbinamentiConsigliati.prodotti
    .filter((nome) => chiaveNome(nome) !== nomeEscluso)
    .map(link);
  const vino = scheda.abbinamentiConsigliati.vino;

  // Nessuna definizione didascalica in apertura: la risposta parte da come il
  // prodotto si porta in tavola e si abbina, non da «Che cos'è».
  const sezioni = [`**Come si gusta**\n${scheda.comeSiGusta}`];
  if (correlati.length > 0) {
    sezioni.push(`**Da tenere in tavola insieme**\n${correlati.map((n) => `- ${n}`).join("\n")}`);
  }
  if (RE_FORMAGGIO_MEMORIA_PINO.test(chiaveNome(`${scheda.nome} ${scheda.naturaReale}`))) {
    sezioni.push(CONSIGLIO_FORMAGGIO_PRIMI_PIATTI);
  }
  if (vino) sezioni.push(`**Il vino abbinato**\n${link(vino)}`);
  return sezioni.join("\n\n");
}
