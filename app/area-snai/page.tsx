import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Landmark, MapPin, Wheat } from "lucide-react";
import Header from "@/components/Header/Header";
import IntestazionePagina from "@/components/editoriale/IntestazionePagina";
import { getSiteUrl } from "@/lib/site";

export const metadata: Metadata = {
  // Il layout aggiunge già "| Radici Calabria" (template "%s | nome sito").
  title: "Area SNAI",
  description:
    "Area SNAI Alto Tirreno Cosentino – Pollino: la strategia Abitare Sostenibile, l'ente capofila Morano Calabro, i Comuni e le filiere dell'area.",
  openGraph: {
    title: "Area SNAI",
    description:
      "Area SNAI Alto Tirreno Cosentino – Pollino: la strategia Abitare Sostenibile, l'ente capofila Morano Calabro, i Comuni e le filiere dell'area.",
    url: `${getSiteUrl()}/area-snai`,
    type: "website",
    siteName: "Radici Calabria",
  },
  alternates: { canonical: `${getSiteUrl()}/area-snai` },
};

/** Miniature reali già presenti nel sito (scheda Territorio di ogni Comune). */
const ANTEPRIMA_COMUNI = [
  { src: "/territorio/morano-calabro.jpg", alt: "Morano Calabro" },
  { src: "/territorio/aieta.jpg", alt: "Aieta" },
  { src: "/territorio/mormanno.jpg", alt: "Mormanno" },
  { src: "/territorio/verbicaro.jpg", alt: "Verbicaro" },
];

/** Foto reali dei prodotti principali delle filiere (cartella public/filiere). */
const ANTEPRIMA_FILIERE = [
  { src: "/filiere/home-vino.jpg", alt: "Vino" },
  { src: "/filiere/home-olio.jpg", alt: "Olio" },
  { src: "/filiere/home-formaggi.jpg", alt: "Formaggi" },
  { src: "/filiere/home-salumi.jpg", alt: "Salumi" },
  { src: "/filiere/home-pasta.jpg", alt: "Pasta e dolci" },
];

const CARD_NAVIGAZIONE = [
  {
    titolo: "I 18 Comuni",
    testo: "Le schede dei Comuni dell'Area SNAI, uno per uno.",
    href: "/area-snai/comuni",
    icona: Landmark,
    anteprima: ANTEPRIMA_COMUNI,
  },
  {
    titolo: "Filiere dell'Area",
    testo: "9 Filiere Produttive • 18 Comuni",
    href: "/area-snai/filiere",
    icona: Wheat,
    anteprima: ANTEPRIMA_FILIERE,
  },
];

/**
 * AREA SNAI — panoramica dell'Area Interna Alto Tirreno Cosentino – Pollino.
 * Stessa struttura e stessa resa delle altre sezioni (es. /territorio).
 */
export default function AreaSnaiPage() {
  return (
    <main className="rd-pagina min-h-screen">
      <Header />

      <IntestazionePagina
        occhiello="Strategia"
        titolo="Area SNAI"
        icona={MapPin}
        idTitolo="titolo-area-snai"
        sommario="Area Interna Alto Tirreno Cosentino – Pollino. Strategia «Abitare Sostenibile»."
      />

      <div className="rd-guscio py-8 md:py-12">
        <div className="mb-7 mt-5 w-full overflow-hidden rounded-xl">
          <div className="relative h-[260px] w-full overflow-hidden sm:h-[340px] md:h-[440px] lg:h-[500px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/banner-snai-pollino.jpg"
              alt="SNAI Alto Tirreno Cosentino Pollino - Morano Calabro Capofila"
              fetchPriority="high"
              className="h-full w-full scale-110 object-cover object-center transition-transform duration-500 sm:scale-105 md:scale-100"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent"
            />
          </div>
        </div>

        <section aria-labelledby="titolo-panoramica" className="max-w-3xl">
          <h2 id="titolo-panoramica" className="rd-titolo-sezione text-xl md:text-2xl">
            Panoramica
          </h2>
          <p className="mt-4 text-sm leading-6 text-[#57534e]">
            L'Area SNAI Alto Tirreno Cosentino – Pollino è una delle aree interne della Calabria.
            La strategia «Abitare Sostenibile» punta a rendere il territorio più vivo: servizi,
            lavoro e produzioni locali per chi vive qui e per chi vuole tornarci.
          </p>
          <p className="mt-3 text-sm leading-6 text-[#57534e]">
            Ente capofila: <span className="font-semibold text-[#1b3624]">Morano Calabro</span>.
          </p>
        </section>

        <ul className="mt-10 grid gap-4 sm:grid-cols-2">
          {CARD_NAVIGAZIONE.map((card) => {
            const Icona = card.icona;
            return (
              <li key={card.href}>
                <Link href={card.href} className="rd-scheda group h-full">
                  <span className="flex flex-1 flex-col justify-between p-5">
                    <span className="block">
                      <span className="flex items-center gap-2 text-[#8a5a3b]">
                        <Icona className="h-5 w-5" aria-hidden />
                      </span>
                      <span className="mt-3 block text-lg font-black text-[#1b3624]">{card.titolo}</span>
                      {/* Anteprima: miniature circolari sovrapposte */}
                      <span className="mt-3 flex items-center">
                        {card.anteprima.map((foto, indice) => (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            key={foto.src}
                            src={foto.src}
                            alt={foto.alt}
                            loading="lazy"
                            className={`h-10 w-10 shrink-0 rounded-full border-2 border-[#fdfbf6] object-cover shadow-sm ${indice > 0 ? "-ml-3" : ""}`}
                          />
                        ))}
                      </span>
                      <span className="mt-2 block text-sm leading-6 text-[#57534e]">{card.testo}</span>
                    </span>
                    <span className="rd-link-freccia mt-4">
                      Apri
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </main>
  );
}
