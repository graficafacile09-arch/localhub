import { NextResponse } from "next/server";
import { enqueueGroqTranslation } from "@/lib/assistente/traduzione-risposta";
import { hashTraduzione, LINGUE_AI, type LinguaAI } from "@/lib/i18n/traduzione-ai";

/**
 * POST { lingua, testi: string[] } → { traduzioni: Record<testo, traduzione> }.
 *
 * Cache server in memoria per istanza, chiave hash(lingua + testo): ogni testo
 * viene tradotto una sola volta finché l'istanza resta attiva. Senza
 * GROQ_API_KEY la route risponde con un oggetto vuoto e il sito resta in italiano.
 */

const NOMI_LINGUA: Record<LinguaAI, string> = {
  en: "English",
  fr: "French",
  de: "German",
  es: "Spanish",
  pl: "Polish",
  cs: "Czech",
  ro: "Romanian",
  vi: "Vietnamese",
  ko: "Korean",
  pt: "Portuguese (Brazil)",
  zh: "Simplified Chinese",
  th: "Thai",
};

const MAX_TESTI = 40;
const MAX_LUNGHEZZA = 600;

const cache = new Map<string, string>();

export async function POST(request: Request) {
  let body: { lingua?: unknown; testi?: unknown };
  try {
    body = (await request.json()) as { lingua?: unknown; testi?: unknown };
  } catch {
    return NextResponse.json({ error: "Richiesta non valida" }, { status: 400 });
  }

  const lingua = body.lingua;
  if (typeof lingua !== "string" || !(LINGUE_AI as readonly string[]).includes(lingua)) {
    return NextResponse.json({ error: "Lingua non supportata" }, { status: 400 });
  }
  if (!Array.isArray(body.testi)) {
    return NextResponse.json({ error: "Testi mancanti" }, { status: 400 });
  }

  const codice = lingua as LinguaAI;
  const testi = Array.from(
    new Set(
      body.testi
        .filter((t): t is string => typeof t === "string")
        .map((t) => t.trim())
        .filter((t) => t.length > 0 && t.length <= MAX_LUNGHEZZA),
    ),
  ).slice(0, MAX_TESTI);

  const traduzioni: Record<string, string> = {};
  const daTradurre: string[] = [];
  for (const testo of testi) {
    const gia = cache.get(hashTraduzione(codice, testo));
    if (gia !== undefined) traduzioni[testo] = gia;
    else daTradurre.push(testo);
  }

  if (daTradurre.length > 0 && process.env.GROQ_API_KEY?.trim()) {
    try {
      const risposta = await enqueueGroqTranslation({
        systemPrompt:
          `You translate Italian website text into ${NOMI_LINGUA[codice]}. ` +
          "Keep place names, product names, brands, numbers and prices unchanged. " +
          "Reply only with a JSON object whose keys are exactly the input strings " +
          "and whose values are their translations.",
        userPrompt: JSON.stringify(daTradurre),
        json: true,
        temperature: 0,
        maxTokens: 4000,
        timeoutMs: 15_000,
      });
      const parsed = JSON.parse(risposta) as Record<string, unknown>;
      for (const testo of daTradurre) {
        const valore = parsed[testo];
        if (typeof valore === "string" && valore.trim()) {
          traduzioni[testo] = valore.trim();
          cache.set(hashTraduzione(codice, testo), valore.trim());
        }
      }
    } catch {
      // Traduzione non riuscita: i testi restano in italiano, nessun errore al client.
    }
  }

  return NextResponse.json({ traduzioni });
}
