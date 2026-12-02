import { callGroqText } from "@/lib/ai/groq";
import { hashTraduzione, type LinguaAI } from "@/lib/i18n/traduzione-ai";

/**
 * Traduzione server-side della risposta di Pino (en/fr/de/es).
 *
 * Il motore ragiona in italiano: qui il testo finale viene tradotto prima di
 * tornare al browser. I link markdown (`[testo](/percorso)`) vengono sostituiti
 * da segnaposto e ripristinati dopo la traduzione, così URL e percorsi restano
 * intatti. Se la traduzione non è possibile (chiave assente, errore, risposta
 * malformata) viene restituito il testo originale: Pino non si rompe mai.
 */

const NOMI_LINGUA: Record<LinguaAI, string> = {
  en: "English",
  fr: "French",
  de: "German",
  es: "Spanish",
};

/** Cache server per istanza, chiave hash(lingua + testo). */
const cache = new Map<string, string>();

const REGEX_LINK = /\[([^\]\n]*)\]\(([^)\s]*)\)/g;

/**
 * Sostituisce i link markdown con segnaposto numerati. Il percorso (URL) resta
 * fuori dalla traduzione; l'etichetta del link viene tradotta insieme al testo.
 */
function proteggiLink(testo: string): { testo: string; link: string[] } {
  const link: string[] = [];
  const protetto = testo.replace(REGEX_LINK, (_match, etichetta: string, percorso: string) => {
    link.push(percorso);
    return `[${etichetta}⟦${link.length - 1}⟧]`;
  });
  return { testo: protetto, link };
}

function ripristinaLink(testo: string, link: string[]): string {
  return testo.replace(/\[([^\]\n]*)⟦(\d+)⟧\]/g, (segnaposto, etichetta: string, indice: string) => {
    const percorso = link[Number(indice)];
    return percorso === undefined ? segnaposto : `[${etichetta.trim()}](${percorso})`;
  });
}

/** Verifica che tutti i segnaposto siano ancora presenti dopo la traduzione. */
function segnapostoIntegri(testo: string, numero: number): boolean {
  for (let i = 0; i < numero; i++) {
    if (!testo.includes(`⟦${i}⟧`)) return false;
  }
  return true;
}

/**
 * Traduce il testo della risposta nella lingua richiesta. Non lancia mai.
 * Con `lingua` null o `it` restituisce il testo invariato, senza chiamate.
 */
export async function traduciRispostaPino(
  testo: string,
  lingua: string | null | undefined,
): Promise<string> {
  if (lingua !== "en" && lingua !== "fr" && lingua !== "de" && lingua !== "es") {
    return testo;
  }
  const codice: LinguaAI = lingua;
  const chiave = hashTraduzione(codice, testo);
  const gia = cache.get(chiave);
  if (gia !== undefined) return gia;

  if (!process.env.GROQ_API_KEY?.trim()) return testo;

  const { testo: protetto, link } = proteggiLink(testo);
  try {
    const risposta = await callGroqText({
      systemPrompt:
        `You translate an Italian assistant reply into ${NOMI_LINGUA[codice]}. ` +
        "Keep unchanged: every token like ⟦0⟧, ⟦1⟧ (placeholders), URLs, paths, " +
        "numbers, prices and brand names. " +
        "Keep DOP/IGP names, product names and place names in Italian (e.g. 'nduja di Spilinga, " +
        "Pecorino del Pollino, Fileja, Tropea). " +
        "But translate every ordinary word and label, including the text inside " +
        "square brackets next to a placeholder: 'stagionalità' becomes 'seasonality'/'Saisonalität'/'estacionalidad', " +
        "'territori' becomes 'territories'/'Gebiete'/'territorios', 'ricette' becomes 'recipes'. Never leave a " +
        "normal word in Italian just because it labels a link. " +
        "Keep the markdown formatting (line breaks, bullets, bold). " +
        "Reply only with the translated text, without quotes or comments.",
      userPrompt: protetto,
      temperature: 0,
      maxTokens: 2000,
      timeoutMs: 20_000,
    });
    const tradotto = risposta.trim();
    if (!tradotto || !segnapostoIntegri(tradotto, link.length)) return testo;
    const finale = ripristinaLink(tradotto, link);
    cache.set(chiave, finale);
    return finale;
  } catch (errore) {
    console.error("[traduciRispostaPino] traduzione non riuscita:", errore);
    return testo;
  }
}
