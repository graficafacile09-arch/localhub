"use client";

import { useEffect, useState } from "react";
import AccountMenu, { type DatiAccount } from "./AccountMenu";

/**
 * Parte account dell'header pubblico, lato CLIENT.
 *
 * Prima l'header era un componente server che chiamava `cookies()` a ogni
 * pagina: bastava quello a rendere DINAMICHE tutte le route pubbliche, quindi
 * nessuna pagina poteva essere statica o ISR.
 *
 * Ora:
 * - il primo frame disegna lo stato ospite leggero (stessa grafica, stessa
 *   scatola da 44 px: nessuno spostamento di layout);
 * - lo stato reale viene chiesto a `/api/account/stato` SOLO se il browser
 *   porta un cookie di sessione Supabase (`sb-*-auth-token`): un visitatore
 *   anonimo non fa NESSUNA chiamata di rete;
 * - la modalità ospite esplicita arriva dallo specchio leggibile `lh_guest_ui`
 *   (il cookie `lh_guest` vero resta httpOnly e il server continua a fidarsi
 *   solo di quello).
 */
export default function AccountHeaderClient() {
  const [account, setAccount] = useState<DatiAccount | null>(null);
  const [guestMode, setGuestMode] = useState(false);

  useEffect(() => {
    let attivo = true;

    // Specchio solo-UI della modalità ospite scelta dal menu account.
    if (leggiCookie("lh_guest_ui") === "1") {
      setGuestMode(true);
    }

    // Nessun cookie di sessione Supabase → l'utente è anonimo, zero chiamate.
    if (!haCookieSessioneSupabase()) {
      return () => {
        attivo = false;
      };
    }

    void (async () => {
      try {
        const risposta = await fetch("/api/account/stato", {
          cache: "no-store",
          headers: { accept: "application/json" },
        });
        if (!risposta.ok) return;

        const dati = (await risposta.json()) as { account: DatiAccount | null };
        if (!attivo) return;

        setAccount(dati.account ?? null);
        // Un utente autenticato non è mai in modalità ospite.
        if (dati.account) setGuestMode(false);
      } catch {
        // Rete non disponibile: l'header resta nello stato ospite.
      }
    })();

    return () => {
      attivo = false;
    };
  }, []);

  return <AccountMenu account={account} guestMode={guestMode} />;
}

/** Legge un cookie NON httpOnly (qui solo `lh_guest_ui`). */
function leggiCookie(nome: string): string | null {
  const prefisso = `${nome}=`;
  const voce = document.cookie
    .split(";")
    .map((parte) => parte.trim())
    .find((parte) => parte.startsWith(prefisso));

  return voce ? decodeURIComponent(voce.slice(prefisso.length)) : null;
}

/**
 * La sessione Supabase vive nei cookie `sb-<ref>-auth-token`, anche a pezzi
 * (`.0`, `.1`, …): il riconoscimento sul prefisso basta a distinguere un
 * visitatore anonimo da un utente loggato.
 */
function haCookieSessioneSupabase(): boolean {
  return /(?:^|;\s*)sb-[^=;\s]*-auth-token(\.[0-9]+)?=/.test(document.cookie);
}
