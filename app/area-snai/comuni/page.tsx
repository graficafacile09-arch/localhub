import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import Header from "@/components/Header/Header";
import IntestazionePagina from "@/components/editoriale/IntestazionePagina";
import { getSiteUrl } from "@/lib/site";
import { getTerritorio } from "@/lib/territori";

export const metadata: Metadata = {
  // Il layout aggiunge già "| Radici Calabria" (template "%s | nome sito").
  title: "I 18 Comuni dell'Area SNAI",
  description:
    "I Comuni dell'Area SNAI Alto Tirreno Cosentino – Pollino, con le loro schede territorio.",
  alternates: { canonical: `${getSiteUrl()}/area-snai/comuni` },
};

/** Comuni già collegati alle schede territorio. Gli altri sono segnaposto. */
const COMUNI_COLLEGATI = ["morano-calabro", "mormanno", "saracena"];

/** Segnaposto per i comuni non ancora collegati (15 su 18). */
const SEGNAPOSTO = Array.from({ length: 15 }, (_, i) => i + 1);

export default function AreaSnaiComuniPage() {
  const collegati = COMUNI_COLLEGATI.map((slug) => getTerritorio(slug)).filter(
    (t): t is NonNullable<ReturnType<typeof getTerritorio>> => Boolean(t),
  );

  return (
    <main className="rd-pagina min-h-screen">
      <Header />

      <IntestazionePagina
        occhiello="Area SNAI"
        titolo="I 18 Comuni"
        icona={MapPin}
        idTitolo="titolo-comuni-area-snai"
        sommario="I Comuni dell'Area Interna Alto Tirreno Cosentino – Pollino."
      />

      <div className="rd-guscio py-8 md:py-12">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {collegati.map((comune) => (
            <li key={comune.slug}>
              <Link href={`/territorio/${comune.slug}`} className="rd-scheda group h-full">
                <span className="flex flex-1 flex-col justify-between p-4">
                  <span className="block">
                    <span className="block text-lg font-black text-[#1b3624]">{comune.nome}</span>
                    <span className="mt-2 block text-sm leading-6 text-[#57534e]">{comune.sommario}</span>
                  </span>
                  <span className="rd-link-freccia mt-4">
                    Apri la scheda completa
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                  </span>
                </span>
              </Link>
            </li>
          ))}

          {SEGNAPOSTO.map((numero) => (
            <li key={`segnaposto-${numero}`}>
              <div className="flex h-full min-h-[120px] items-center justify-center rounded-2xl border border-dashed border-[#d5a83a] p-4 text-sm text-[#57534e]">
                Comune {numero + collegati.length} — in arrivo
              </div>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
