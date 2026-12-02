"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import type { TipoPreferito } from "@/lib/cliente/types";
import { chiavePreferito as chiave } from "@/lib/cliente/chiavi";
import { usePreferiti } from "./PreferitiProvider";

type Variante = "overlay" | "inline";

type Props = {
  tipo: TipoPreferito;
  riferimentoId: string;
  /**
   * Stato iniziale dal server (facoltativo). Le pagine pubbliche NON lo
   * passano più: lo stato arriva dal client (`PreferitiProvider`), così la
   * pagina resta statica/ISR per tutti i visitatori.
   */
  attivo?: boolean;
  /** True se l'utente è loggato (facoltativo, vedi sopra). */
  autenticato?: boolean;
  variante?: Variante;
  /** Classi extra per il posizionamento (es. overlay sulla card). */
  className?: string;
  /** Label accessibile. */
  label?: string;
};

/**
 * Pulsante Preferiti (cuore) — componente strutturale riutilizzabile.
 *
 * - Utente anonimo → al click viene portato alla pagina di login.
 * - Utente loggato → salva/rimuove via /api/cliente/preferiti e aggiorna lo stato solo dopo conferma del server.
 *
 * Lo stato iniziale arriva dal client `PreferitiProvider` (una sola richiesta
 * leggera per pagina, solo per chi è loggato). Se il provider non c'è — o la
 * chiamata non è ancora arrivata — restano validi i parametri `attivo` /
 * `autenticato` passati esplicitamente (retrocompatibile, utile ai test).
 */
export default function FavoritoButton({
  tipo,
  riferimentoId,
  attivo = false,
  autenticato = false,
  variante = "overlay",
  className = "",
  label,
}: Props) {
  const router = useRouter();
  const preferiti = usePreferiti();
  const chiavePreferito = chiave(tipo, riferimentoId);

  // Lo stato del cuore viene dal contesto client; `override` è la modifica
  // ottimistica applicata solo dopo la conferma del server.
  const [override, setOverride] = useState<boolean | null>(null);
  const attivoDalContesto = preferiti
    ? preferiti.chiavi.has(chiavePreferito)
    : attivo;
  const autenticatoEffettivo = preferiti ? preferiti.autenticato : autenticato;
  const attivoLocal = override ?? attivoDalContesto;
  const [inviando, setInviando] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);

  // Etichetta accessibile descrittiva: "Salva <nome> nei preferiti" oppure
  // "Rimuovi <nome> dai preferiti" (mai solo il nome dell'elemento).
  const oggetto = label ? ` ${label}` : "";
  const ariaEtichetta = attivoLocal
    ? `Rimuovi${oggetto} dai preferiti`
    : `Salva${oggetto} nei preferiti`;

  const toggle = useCallback(async () => {
    // Utente anonimo o con area non cliente: entra esplicitamente come Cliente,
    // altrimenti un login generico può riaprire la sessione Venditore e rendere
    // il pulsante apparentemente inattivo.
    if (!autenticatoEffettivo) {
      router.push("/login?area=cliente");
      return;
    }

    const prossimoStato = !attivoLocal;
    setErrore(null);
    setInviando(true);

    try {
      const response = await fetch("/api/cliente/preferiti", {
        method: prossimoStato ? "POST" : "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tipo, riferimentoId }),
      });

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          router.push("/login?area=cliente");
          return;
        }

        let messaggio = "Non è stato possibile salvare il preferito.";
        try {
          const payload = (await response.json()) as {
            error?: { message?: string };
          };
          if (payload.error?.message) messaggio = payload.error.message;
        } catch {
          // Risposta non JSON: manteniamo il messaggio leggibile di fallback.
        }
        setErrore(messaggio);
        return;
      }

      // Il cuore cambia solo dopo la conferma del server. In questo modo
      // un 403/401 o un errore di rete non lascia la UI in uno stato falso.
      setOverride(prossimoStato);
      preferiti?.segna(chiavePreferito, prossimoStato);
      router.refresh();
    } catch {
      // Nessuna modifica locale: il server non ha confermato l'operazione.
    } finally {
      setInviando(false);
    }
  }, [
    autenticatoEffettivo,
    attivoLocal,
    chiavePreferito,
    preferiti,
    tipo,
    riferimentoId,
    router,
  ]);

  const base =
    "inline-flex items-center justify-center rounded-full transition focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:opacity-60";

  if (variante === "inline") {
    return (
      <div className={`w-full ${className}`}>
      <button
        type="button"
        onClick={toggle}
        disabled={inviando}
        aria-pressed={attivoLocal}
        aria-label={ariaEtichetta}
        className={`${base} gap-1.5 border px-3 py-2 text-xs font-bold ${
          attivoLocal
            ? "border-yellow-200 bg-yellow-50 text-yellow-600 hover:bg-yellow-100"
            : "border-yellow-300 bg-yellow-50 text-yellow-800 hover:border-yellow-400 hover:bg-yellow-100"
        }`}
      >
        <Heart
          className={`h-4 w-4 ${attivoLocal ? "fill-yellow-500 text-yellow-500" : ""}`}
          aria-hidden
        />
        {attivoLocal ? "Salvato" : "Salva"}
      </button>
      {errore && (
        <p role="alert" className="mt-1 text-center text-[11px] font-semibold text-red-600">
          {errore}
        </p>
      )}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={inviando}
      aria-pressed={attivoLocal}
      aria-label={ariaEtichetta}
      className={`${base} h-7 w-7 shadow-md ${
        attivoLocal
          ? "bg-yellow-500 text-white hover:bg-yellow-600"
          : "bg-yellow-50 text-yellow-700 backdrop-blur hover:bg-yellow-100 hover:text-yellow-800"
      } ${className}`}
    >
      <Heart
        className={`h-3.5 w-3.5 ${attivoLocal ? "fill-white" : ""}`}
        aria-hidden
      />
    </button>
  );
}
