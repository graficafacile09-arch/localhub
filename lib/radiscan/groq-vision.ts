/**
 * RadiciScan — provider Vision Groq (OpenAI-compatible).
 *
 * È il primo anello della catena quando `GROQ_API_KEY` è configurata: Llama 4
 * Scout risponde in 1-2 s, non ha "thinking" da spegnere e costa pochi token.
 * La risposta è il JSON compatto dell'etichetta già chiesto dal prompt.
 */
import type { VisionContext, VisionImage } from "../product-assistant/types";
import type {
  OpzioniChiamataProvider,
  VisionProvider,
} from "../product-assistant/providers/base";
import {
  AI_PROVIDER_NETWORK_ERROR,
  AI_PROVIDER_QUOTA_EXCEEDED,
  AI_PROVIDER_TIMEOUT,
  AI_PROVIDER_UNKNOWN_ERROR,
  ProviderError,
  detectMimeType,
  extractJsonFallback,
  extractJsonFromText,
  extractSuggestion,
  type ProviderResult,
} from "../product-assistant/providers/utils";

// Llama 4 Scout è stato ritirato da Groq (404 model_not_found). Modello vision
// attivo e verificato con immagini JPEG reali: qwen/qwen3.8-27b.
export const MODELLO_GROQ_VISION = "qwen/qwen3.8-27b";
export const TOKEN_GROQ_VISION = 350;

type MessaggioGroq = {
  role: "user";
  content: Array<
    | { type: "text"; text: string }
    | { type: "image_url"; image_url: { url: string } }
  >;
};

export class GroqVisionProvider implements VisionProvider {
  private readonly apiKey: string;
  private readonly modello: string;

  constructor(apiKey: string, modello: string = MODELLO_GROQ_VISION) {
    this.apiKey = apiKey;
    this.modello = modello;
  }

  get model(): string {
    return this.modello;
  }

  async analyze(
    images: VisionImage[],
    _context?: VisionContext,
    promptOverride?: string,
    signal?: AbortSignal,
    opzioni?: OpzioniChiamataProvider
  ): Promise<ProviderResult> {
    const prompt = promptOverride ?? "";
    const startTime = Date.now();

    const content: MessaggioGroq["content"] = [{ type: "text", text: prompt }];
    for (const image of images) {
      const mimeType = detectMimeType(image.filename);
      content.push({
        type: "image_url",
        image_url: { url: `data:${mimeType};base64,${image.buffer.toString("base64")}` },
      });
    }

    let httpStatus: number | string = "unknown";
    let annullaSegnale: (() => void) | undefined;

    try {
      const controller = new AbortController();
      const timeoutMs = opzioni?.timeoutMs ?? 60000;
      const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
      annullaSegnale = () => controller.abort();
      signal?.addEventListener("abort", annullaSegnale, { once: true });
      if (signal?.aborted) controller.abort();

      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: this.modello,
          messages: [{ role: "user", content }] satisfies MessaggioGroq[],
          max_completion_tokens: opzioni?.maxOutputTokens ?? TOKEN_GROQ_VISION,
          // Nessuna creatività: il JSON deve essere sempre lo stesso.
          temperature: 0,
          top_p: 0.1,
          stream: false,
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      signal?.removeEventListener("abort", annullaSegnale);

      httpStatus = response.status;
      const corpo = await response.text().catch(() => "");

      if (!response.ok) {
        const dettaglio = `HTTP ${httpStatus}. Body: ${corpo.slice(0, 400)}`;
        if (httpStatus === 429) {
          const retry = response.headers.get("retry-after");
          const attesa = retry ? ` Retry-After: ${retry}s.` : "";
          throw new ProviderError(
            AI_PROVIDER_QUOTA_EXCEEDED,
            `Groq quota esaurita (rate limit).${attesa} ${dettaglio}`,
            httpStatus
          );
        }
        throw new ProviderError(
          AI_PROVIDER_UNKNOWN_ERROR,
          `Groq: errore. ${dettaglio}`,
          httpStatus
        );
      }

      if (!corpo.trim()) {
        throw new ProviderError(
          AI_PROVIDER_UNKNOWN_ERROR,
          `Groq: risposta vuota. HTTP ${httpStatus}.`,
          httpStatus
        );
      }

      const json = JSON.parse(corpo) as {
        choices?: Array<{ message?: { content?: string }; finish_reason?: string }>;
        usage?: { prompt_tokens?: number; completion_tokens?: number; total_tokens?: number };
        error?: { message?: string };
      };

      if (json.error) {
        throw new ProviderError(
          AI_PROVIDER_UNKNOWN_ERROR,
          `Groq: ${json.error.message ?? "errore sconosciuto"}`,
          httpStatus
        );
      }

      let testo = (json.choices?.[0]?.message?.content ?? "")
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim();

      if (!testo) {
        throw new ProviderError(
          AI_PROVIDER_UNKNOWN_ERROR,
          `Groq: risposta vuota (finish_reason: ${
            json.choices?.[0]?.finish_reason ?? "unknown"
          }).`,
          httpStatus
        );
      }

      // Se il modello aggiunge prosa attorno al JSON, si tiene solo l'oggetto:
      // il parser RadiciScan deve ricevere il payload compatto.
      const jsonEstratto = extractJsonFromText(testo) || extractJsonFallback(testo);
      if (jsonEstratto) testo = jsonEstratto;

      let parsed: unknown = {};
      try {
        parsed = JSON.parse(testo);
      } catch {
        parsed = {};
      }

      return {
        suggestion: extractSuggestion(parsed),
        rawText: testo,
        model: this.model,
        latencyMs: Date.now() - startTime,
        tokenCount: json.usage
          ? {
              input: json.usage.prompt_tokens,
              output: json.usage.completion_tokens,
              total: json.usage.total_tokens,
            }
          : undefined,
        httpStatus,
      };
    } catch (caught) {
      if (annullaSegnale) signal?.removeEventListener("abort", annullaSegnale);
      if (caught instanceof ProviderError) throw caught;
      if (caught instanceof DOMException && caught.name === "AbortError") {
        throw new ProviderError(
          AI_PROVIDER_TIMEOUT,
          `Groq: timeout richiesta (${opzioni?.timeoutMs ?? 60000}ms).`,
          "timeout"
        );
      }
      throw new ProviderError(
        AI_PROVIDER_NETWORK_ERROR,
        `Groq: errore di rete — ${caught instanceof Error ? caught.message : "sconosciuto"}`,
        "network"
      );
    }
  }
}
