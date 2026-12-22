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

/** I 18 Comuni dell'Area SNAI, tutti collegati alle schede territorio. Morano Calabro è il Capofila. */
const COMUNI_COLLEGATI = [
  "morano-calabro",
  "acquaformosa",
  "aieta",
  "buonvicino",
  "firmo",
  "grisolia",
  "laino-borgo",
  "laino-castello",
  "lungro",
  "maiera",
  "mormanno",
  "orsomarso",
  "papasidero",
  "san-basile",
  "san-donato-di-ninea",
  "santa-domenica-talao",
  "saracena",
  "verbicaro",
];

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
        {/* Stessa scheda, stessa griglia e stesso markup della pagina /territorio */}
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {collegati.map((comune) => (
            <li key={comune.slug}>
              <Link href={`/territorio/${comune.slug}?from=snai`} className="rd-scheda group h-full">
                {/* Fotografia del territorio, stessa resa della fascia in homepage */}
                <span className="relative isolate flex h-40 w-full items-end overflow-hidden bg-slate-900 sm:h-44">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={comune.immagine.src}
                    alt={comune.immagine.alt}
                    loading="lazy"
                    className="absolute inset-0 -z-20 h-full w-full object-cover transition duration-300 motion-safe:group-hover:scale-105"
                  />
                  {/* Velo SOLO dietro il testo in basso: la parte alta della foto resta libera */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgba(2,6,23,0.92)_0%,rgba(2,6,23,0.62)_42%,transparent_78%)]"
                  />

                  <span className="block p-3">
                    {comune.badge && (
                      <span
                        className={`mb-2 inline-flex w-fit max-w-full cursor-default items-center rounded-full px-3 py-1 text-xs font-bold leading-tight shadow-sm ${comune.badge.capofila ? "bg-[#d5a83a] text-[#1b3624]" : "bg-[#f5efe6] text-[#1b3624]"}`}
                      >
                        {comune.badge.capofila ? "Capofila" : comune.badge.testo}
                      </span>
                    )}
                    <span className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.2em] text-white/85">
                      <MapPin className="h-3.5 w-3.5" aria-hidden />
                      {comune.gruppo}
                    </span>
                    {/* Nome del luogo nella forma gialla già usata nel sito */}
                    <span className="mt-2 flex w-fit max-w-full items-center rounded-lg bg-[#d5a83a] px-2.5 py-1 text-base font-black leading-tight tracking-tight text-[#1b3624] shadow-sm sm:text-lg">
                      {comune.nome}
                    </span>
                  </span>
                </span>

                <span className="flex flex-1 flex-col justify-between p-4">
                  <span className="block text-sm leading-6 text-[#57534e]">
                    {comune.sommario}
                  </span>
                  <span className="rd-link-freccia mt-4">
                    Apri la scheda completa
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
