import { NextResponse } from "next/server";
import { getDatiAccount } from "@/components/Header/get-account-data";

export const runtime = "nodejs";
// Route per-richiesta: legge i cookie di sessione, mai in cache.
export const dynamic = "force-dynamic";

/**
 * GET /api/account/stato — dati leggeri dell'account per l'header pubblico.
 *
 * L'header delle pagine pubbliche è ora un componente client: disegna subito lo
 * stato ospite e chiede qui lo stato reale SOLO quando il browser porta un
 * cookie di sessione `sb-*-auth-token`. Così il rendering server delle pagine
 * pubbliche non tocca più `cookies()` e le route possono essere statiche/ISR.
 *
 * Risposta: `{ account: DatiAccount | null }` con `Cache-Control: no-store`.
 * La protezione delle aree private resta nei loro layout, non qui.
 */
export async function GET() {
  try {
    const account = await getDatiAccount();
    return NextResponse.json(
      { account },
      { headers: { "Cache-Control": "no-store, max-age=0" } },
    );
  } catch (error) {
    // Un errore di lettura non deve rompere l'header: si resta in stato ospite.
    console.error("[api/account/stato] lettura account non riuscita:", error);
    return NextResponse.json(
      { account: null },
      { status: 500, headers: { "Cache-Control": "no-store, max-age=0" } },
    );
  }
}
