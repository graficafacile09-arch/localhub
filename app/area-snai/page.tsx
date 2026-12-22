import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Carrot, Landmark, Leaf, MapPin, Milk, Sprout, Wheat } from "lucide-react";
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

/** Badge tematici con icona, per la filiera. */
const ANTEPRIMA_FILIERE = [
  { icona: Leaf, alt: "Olio e olive" },
  { icona: Carrot, alt: "Ortaggi" },
  { icona: Milk, alt: "Latticini" },
];

const CARD_NAVIGAZIONE = [
  {
    titolo: "I 18 Comuni",
    testo: "Le schede dei Comuni dell'Area SNAI, uno per uno.",
    href: "/area-snai/comuni",
    icona: Landmark,
    anteprima: ANTEPRIMA_COMUNI,
    altri: 14,
  },
  {
    titolo: "Filiere dell'Area",
    testo: "Le produzioni e le filiere che caratterizzano il territorio dell'Area SNAI.",
    href: "/area-snai/filiere",
    icona: Wheat,
    anteprima: ANTEPRIMA_FILIERE,
    altri: 0,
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
        <img
          src="/images/banner-snai-pollino.jpg"
          alt="SNAI Alto Tirreno Cosentino Pollino - Morano Calabro Capofila"
          style={{
            width: "100%",
            height: "auto",
            display: "block",
            borderRadius: "12px",
            margin: "20px 0 28px 0",
          }}
        />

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
                        {card.anteprima.map((voce, indice) =>
                          "src" in voce ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              key={voce.src}
                              src={voce.src}
                              alt={voce.alt}
                              loading="lazy"
                              className={`h-10 w-10 shrink-0 rounded-full border-2 border-[#fdfbf6] object-cover shadow-sm ${indice > 0 ? "-ml-3" : ""}`}
                            />
                          ) : (
                            <span
                              key={voce.alt}
                              role="img"
                              aria-label={voce.alt}
                              className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-[#fdfbf6] bg-[#f5efe6] text-[#1b3624] shadow-sm ${indice > 0 ? "-ml-3" : ""}`}
                            >
                              <voce.icona className="h-4 w-4" aria-hidden />
                            </span>
                          ),
                        )}
                        {card.altri > 0 && (
                          <span className="-ml-3 inline-flex h-10 shrink-0 items-center rounded-full border-2 border-[#fdfbf6] bg-[#d5a83a] px-2.5 text-xs font-black text-[#1b3624] shadow-sm">
                            +{card.altri} borghi
                          </span>
                        )}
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
