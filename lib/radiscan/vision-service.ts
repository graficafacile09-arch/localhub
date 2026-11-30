/**
 * RadiciScan — copia autonoma del servizio vision di Aggiungi prodotti.
 *
 * Catena a bassa latenza: Groq/Llama 4 Scout (se configurato) ->
 * Cloudflare/Gemma 4 -> OpenRouter, con budget stretto per tentativo
 * (4 s per ogni tentativo) e 350 token di risposta. Il prompt in
 * ingresso è quello RadiciScan e restituiamo il testo grezzo al parser.
 *
 * Questo file è intenzionalmente duplicato: RadiciScan non dipende dal
 * coordinatore di Aggiungi prodotti e potrà evolvere senza modificarlo.
 */
import type {
  OpzioniChiamataProvider,
  VisionProvider,
} from "../product-assistant/providers/base";
import { CloudflareProvider } from "../product-assistant/providers/cloudflare";
import { OpenRouterProvider } from "../product-assistant/providers/openrouter";
import { GroqVisionProvider } from "./groq-vision";
import {
  AI_PROVIDER_QUOTA_EXCEEDED,
  AI_PROVIDER_UNKNOWN_ERROR,
  detectMimeType,
  ProviderError,
  type ProviderResult,
} from "../product-assistant/providers/utils";
import type { VisionContext, VisionImage } from "../product-assistant/types";

type ProviderEntry = {
  name: string;
  build: () => VisionProvider | null;
};

function buildGroq(): VisionProvider | null {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) return null;
  return new GroqVisionProvider(apiKey, process.env.GROQ_VISION_MODEL);
}

function buildCloudflare(): VisionProvider | null {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const apiToken = process.env.CLOUDFLARE_API_TOKEN;
  if (!accountId || !apiToken) return null;
  return new CloudflareProvider(accountId, apiToken);
}

function buildOpenRouter(): VisionProvider | null {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) return null;
  const model = process.env.OPENROUTER_MODEL ?? "qwen/qwen2.5-vl-72b-instruct";
  return new OpenRouterProvider(apiKey, model);
}

// Catena: Groq/Llama 4 Scout (il più veloce) -> Cloudflare/Gemma 4 ->
// OpenRouter (emergenza). Ogni voce senza credenziali viene saltata, così un
// provider non configurato non impedisce il tentativo dei successivi.
const PROVIDER_CHAIN: ProviderEntry[] = [
  { name: "Groq", build: buildGroq },
  { name: "Cloudflare", build: buildCloudflare },
  { name: "OpenRouter", build: buildOpenRouter },
];

export interface OpzioniVisionRadiciScan {
  /** Iniezione per i test: evita chiamate di rete. */
  catena?: ReadonlyArray<ProviderEntry>;
  timeoutMs?: number;
  fallbackTimeoutMs?: number;
  maxOutputTokens?: number;
  primaryOnly?: boolean;
  validateRawText?: (rawText: string) => boolean;
}

export async function analyzeRadiciScanImages(
  images: VisionImage[],
  prompt: string,
  signal?: AbortSignal,
  opzioni: OpzioniVisionRadiciScan = {}
): Promise<{ rawText: string; model: string; provider: string }> {
  if (images.length === 0) {
    throw new Error("Nessuna immagine fornita per l'analisi.");
  }

  const catenaCompleta = opzioni.catena ?? PROVIDER_CHAIN;
  const catenaEffettiva = opzioni.primaryOnly ? catenaCompleta.slice(0, 1) : catenaCompleta;
  // La route RadiciScan ha un budget complessivo stretto: ogni tentativo resta
  // entro 4 s, senza attendere i 60 s standard del provider.
  const timeoutMs = opzioni.timeoutMs ?? 4_000;
  const fallbackTimeoutMs = opzioni.fallbackTimeoutMs ?? 4_000;
  const maxOutputTokens = opzioni.maxOutputTokens ?? 350;
  let ultimoErrore: unknown = null;
  let ultimoTestoNonValido: { rawText: string; model: string; provider: string } | null = null;
  let tentativi = 0;
  // Esito di ogni provider, in ordine: finisce nel messaggio d'errore finale.
  const riepilogo: string[] = [];

  for (const entry of catenaEffettiva) {
    const provider = entry.build();
    if (!provider) {
      riepilogo.push(`${entry.name}=non_configurato`);
      continue;
    }

    const budget = tentativi === 0 ? timeoutMs : fallbackTimeoutMs;
    tentativi += 1;
    const tentativoIniziato = Date.now();

    try {
      const result = await provider.analyze(images, undefined, prompt, signal, {
        timeoutMs: budget,
        maxOutputTokens,
        // Nessun "thinking": il JSON dell'etichetta è deterministico.
        temperature: 0,
      });

      if (!result.rawText?.trim()) {
        riepilogo.push(`${entry.name}=risposta_vuota`);
        throw new ProviderError(
          "AI_PROVIDER_UNKNOWN_ERROR",
          `${entry.name}: risposta vuota.`,
          result.httpStatus
        );
      }

      if (opzioni.validateRawText && !opzioni.validateRawText(result.rawText)) {
        riepilogo.push(`${entry.name}=schema_non_valido`);
        ultimoTestoNonValido = { rawText: result.rawText, model: result.model, provider: entry.name };
        console.warn(
          `[radiscan][vision-copia] provider=${entry.name} esito=schema_non_valido durata_ms=${Date.now() - tentativoIniziato} budget_ms=${budget}`
        );
        continue;
      }
      console.info(
        `[radiscan][vision-copia] provider=${entry.name} esito=ok modello=${result.model} durata_ms=${Date.now() - tentativoIniziato} latency_provider_ms=${result.latencyMs ?? "n/d"} http_status=${result.httpStatus ?? "n/d"} budget_ms=${budget}`
      );
      return { rawText: result.rawText, model: result.model, provider: entry.name };
    } catch (error) {
      ultimoErrore = error;
      const codice = error instanceof ProviderError ? error.code : "UNKNOWN";
      const http = error instanceof ProviderError ? error.httpStatus ?? "n/d" : "n/d";
      riepilogo.push(`${entry.name}=${codice}/HTTP ${http}`);
      console.warn(
        `[radiscan][vision-copia] provider=${entry.name} esito=errore codice=${codice} durata_ms=${Date.now() - tentativoIniziato} budget_ms=${budget}`
      );
    }
  }

  if (ultimoTestoNonValido) return ultimoTestoNonValido;
  if (ultimoErrore instanceof ProviderError) {
    // Il codice e lo stato HTTP restano quelli dell'ultimo provider; il
    // messaggio riporta l'esito di tutti i tentativi della catena.
    throw new ProviderError(
      ultimoErrore.code,
      `Catena vision esaurita: ${riepilogo.join(" | ")}. Ultimo: ${ultimoErrore.message.slice(0, 200)}`,
      ultimoErrore.httpStatus
    );
  }
  if (ultimoErrore instanceof Error) throw ultimoErrore;
  // Nessun provider configurato: il codice tecnico dice esattamente quali
  // variabili d'ambiente mancano, senza esporne il valore.
  throw new ProviderError(
    "MISSING_KEYS",
    `Nessun provider vision configurato (attesi GROQ_API_KEY oppure CLOUDFLARE_ACCOUNT_ID+CLOUDFLARE_API_TOKEN oppure OPENROUTER_API_KEY). Catena: ${catenaEffettiva
      .map((voce) => voce.name)
      .join(" -> ")}.`
  );
}
