import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Sprout } from "lucide-react";
import Header from "@/components/Header/Header";
import IntestazionePagina from "@/components/editoriale/IntestazionePagina";
import { getSiteUrl } from "@/lib/site";

export const metadata: Metadata = {
  // Il layout aggiunge già "| Radici Calabria" (template "%s | nome sito").
  title: "Filiere dell'Area SNAI",
  description:
    "Le filiere e le produzioni dell'Area SNAI Alto Tirreno Cosentino – Pollino.",
  alternates: { canonical: `${getSiteUrl()}/area-snai/filiere` },
};

/** Segnaposto per le filiere dell'Area SNAI: da completare con i contenuti reali. */
const FILIERE_SEGNAPOSTO = [
  { nome: "Filiera 1", testo: "Scheda in preparazione." },
  { nome: "Filiera 2", testo: "Scheda in preparazione." },
  { nome: "Filiera 3", testo: "Scheda in preparazione." },
];

export default function AreaSnaiFilierePage() {
  return (
    <main className="rd-pagina min-h-screen">
      <Header />

      <IntestazionePagina
        occhiello="Area SNAI"
        titolo="Filiere dell'Area"
        icona={Sprout}
        idTitolo="titolo-filiere-area-snai"
        sommario="Le produzioni e le filiere dell'Area Interna Alto Tirreno Cosentino – Pollino."
      />

      <div className="rd-guscio py-8 md:py-12">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FILIERE_SEGNAPOSTO.map((filiera) => (
            <li key={filiera.nome}>
              <div className="rd-scheda group h-full">
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <p className="text-lg font-black text-[#1b3624]">{filiera.nome}</p>
                    <p className="mt-2 text-sm leading-6 text-[#57534e]">{filiera.testo}</p>
                  </div>
                  <p className="rd-link-freccia mt-4">
                    Prossimamente
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <p className="mt-10 text-sm">
          <Link href="/area-snai" className="rd-link-freccia">
            Torna all'Area SNAI
          </Link>
        </p>
      </div>
    </main>
  );
}
