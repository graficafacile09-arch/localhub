import type { Metadata } from "next";
import Link from "next/link";
import { Sprout } from "lucide-react";
import Header from "@/components/Header/Header";
import IntestazionePagina from "@/components/editoriale/IntestazionePagina";
import FiliereSnaiEsplora from "@/components/area-snai/FiliereSnaiEsplora";
import { getSiteUrl } from "@/lib/site";

export const metadata: Metadata = {
  // Il layout aggiunge già "| Radici Calabria" (template "%s | nome sito").
  title: "Filiere dell'Area SNAI",
  description:
    "Le 9 filiere produttive e le eccellenze dell'Area SNAI Alto Tirreno Cosentino – Pollino, con i 18 Comuni dell'area.",
  alternates: { canonical: `${getSiteUrl()}/area-snai/filiere` },
};

export default function AreaSnaiFilierePage() {
  return (
    <main className="rd-pagina min-h-screen w-full max-w-full overflow-x-hidden">
      <Header />

      <IntestazionePagina
        occhiello="Area SNAI"
        titolo="Filiere dell'Area"
        icona={Sprout}
        idTitolo="titolo-filiere-area-snai"
        sommario="9 Filiere Produttive • 18 Comuni. Le produzioni dell'Area Interna Alto Tirreno Cosentino – Pollino, con i Comuni in cui sono presenti."
      />

      <div className="rd-guscio min-w-0 py-8 md:py-12">
        <FiliereSnaiEsplora />

        <p className="mt-10 text-sm">
          <Link href="/area-snai" className="rd-link-freccia">
            Torna all&apos;Area SNAI
          </Link>
        </p>
      </div>
    </main>
  );
}
