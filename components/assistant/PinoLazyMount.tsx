"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

/**
 * Pino AI — CARICAMENTO DIFFERITO.
 *
 * `AssistantPanel` (pannello completo: conversazione, markdown, icone) e
 * `PinoHomepageHelper` erano import statici nel RootLayout, quindi finivano
 * nel bundle JavaScript iniziale di OGNI pagina e venivano scaricati al primo
 * accesso e a ogni cambio pagina.
 *
 * Qui vengono caricati con `next/dynamic` (`ssr: false`) solo quando servono
 * davvero: al primo segnale di interazione dell'utente oppure quando il
 * browser è inattivo, con un tetto di tempo per non ritardare mai la comparsa
 * del pulsante di Pino.
 */
const AssistantPanel = dynamic(() => import("./AssistantPanel"), { ssr: false });

const PinoHomepageHelper = dynamic(() => import("./PinoHomepageHelper"), {
  ssr: false,
});

type FinestraConIdle = Window & {
  requestIdleCallback?: (
    callback: () => void,
    opzioni?: { timeout: number }
  ) => number;
  cancelIdleCallback?: (id: number) => void;
};

/** Oltre questo tempo il pannello viene montato comunque. */
const ATTESA_MASSIMA_MS = 1500;

export default function PinoLazyMount() {
  const [pronto, setPronto] = useState(false);

  useEffect(() => {
    let annullato = false;
    const avvia = () => {
      if (!annullato) setPronto(true);
    };

    // Primo segnale utile: l'utente tocca la pagina (o scorre).
    const eventi = ["pointerdown", "keydown", "scroll"] as const;
    for (const evento of eventi) {
      window.addEventListener(evento, avvia, { once: true, passive: true });
    }

    // Rete di sicurezza: browser inattivo oppure limite di tempo.
    const finestra = window as FinestraConIdle;
    const idle = finestra.requestIdleCallback?.(avvia, {
      timeout: ATTESA_MASSIMA_MS,
    });
    const timer =
      idle === undefined ? window.setTimeout(avvia, ATTESA_MASSIMA_MS) : null;

    return () => {
      annullato = true;
      for (const evento of eventi) {
        window.removeEventListener(evento, avvia);
      }
      if (idle !== undefined) finestra.cancelIdleCallback?.(idle);
      if (timer !== null) window.clearTimeout(timer);
    };
  }, []);

  if (!pronto) return null;

  return (
    <>
      <PinoHomepageHelper />
      <AssistantPanel />
    </>
  );
}
