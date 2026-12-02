/**
 * Lettura dei cookie NON httpOnly dal browser (solo codice client).
 *
 * Serve ai componenti client che devono disegnare subito lo stato personale
 * (account, preferiti) senza rendere dinamiche le pagine pubbliche lato
 * server. Il server continua a fidarsi SOLO dei propri cookie httpOnly.
 */

/** Legge un cookie leggibile dal browser (mai httpOnly). */
export function leggiCookieBrowser(nome: string): string | null {
  if (typeof document === "undefined") return null;

  const prefisso = `${nome}=`;
  const voce = document.cookie
    .split(";")
    .map((parte) => parte.trim())
    .find((parte) => parte.startsWith(prefisso));

  return voce ? decodeURIComponent(voce.slice(prefisso.length)) : null;
}

/**
 * La sessione Supabase vive nei cookie `sb-<ref>-auth-token`, anche a pezzi
 * (`.0`, `.1`, …): il prefisso basta a distinguere un visitatore anonimo da
 * un utente loggato, senza alcuna chiamata di rete.
 */
export function haCookieSessioneSupabase(): boolean {
  if (typeof document === "undefined") return false;

  return /(?:^|;\s*)sb-[^=;\s]*-auth-token(\.[0-9]+)?=/.test(document.cookie);
}
