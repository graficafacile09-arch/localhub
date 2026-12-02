import { apiOk } from "@/lib/api/response";
import { requireApiArea } from "@/lib/auth/session-area";
import { getChiaviPreferiti } from "@/lib/cliente/favorites";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/cliente/preferiti/chiavi — solo le CHIAVI dei preferiti
 * (`tipo:id`) più `autenticato`, per lo stato dei pulsanti cuore.
 *
 * Le pagine pubbliche non leggono più la sessione lato server (era quello a
 * renderle dinamiche). Il client chiama questa route UNA volta per pagina,
 * e solo se il browser porta un cookie di sessione Supabase.
 *
 * Visitatore anonimo (o sessione non cliente) → 200 `{ autenticato: false,
 * chiavi: [] }`: il cuore funziona come invito al login, come prima.
 */
export async function GET() {
  const { sessione, error } = await requireApiArea("cliente");
  if (error || !sessione) {
    return apiOk({ autenticato: false, chiavi: [] });
  }

  try {
    const chiavi = await getChiaviPreferiti(sessione.user.id);
    return apiOk({ autenticato: true, chiavi: [...chiavi] });
  } catch (errore) {
    console.error("[api/cliente/preferiti/chiavi] lettura non riuscita:", errore);
    return apiOk({ autenticato: false, chiavi: [] });
  }
}
