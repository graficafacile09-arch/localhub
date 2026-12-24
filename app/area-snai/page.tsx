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

/** I quattro pilastri/numeri chiave della strategia d'area. */
const PILASTRI = [
  {
    titolo: "18 Comuni • Capofila Morano Calabro",
    testo:
      "Dalla montagna del Pollino al mare dell'Alto Tirreno, un'unica rete territoriale.",
  },
  {
    titolo: "23 Progetti Integrati",
    testo: "Investimenti coordinati su servizi, rigenerazione dei borghi e sviluppo locale.",
  },
  {
    titolo: "Identità e Patrimonio Arbëreshë",
    testo:
      "Tutela delle tradizioni contadine, della biodiversità e delle minoranze storiche.",
  },
  {
    titolo: "Filiera Corta e Turismo Sostenibile",
    testo: "Digitalizzazione delle aziende agricole, tracciabilità AI e accoglienza diffusa.",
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

      <div className="w-full overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/banner-snai-pollino.jpg"
          alt="SNAI Alto Tirreno Cosentino Pollino - Morano Calabro Capofila"
          fetchPriority="high"
          className="block h-auto w-full"
        />
      </div>

      <div className="rd-guscio py-8 md:py-12">

        <section aria-labelledby="titolo-panoramica">
          <div className="max-w-3xl">
            <p className="rd-occhiello">
              Strategia Nazionale Aree Interne • PR Calabria FESR FSE+ 2021-2027
            </p>
            <h2 id="titolo-panoramica" className="rd-titolo-sezione mt-3 text-xl md:text-2xl">
              Abitare Sostenibile: l&apos;alleanza tra Pollino e Alto Tirreno
            </h2>
            <p className="mt-5 text-sm leading-7 text-[#57534e] md:text-[15px] md:leading-7">
              La Strategia d&apos;Area Interna Alto Tirreno Cosentino – Pollino riunisce 18 Comuni tra le
              vette del Parco Nazionale del Pollino e la costa tirrenica, con Morano Calabro nel ruolo
              di Comune capofila. Attraverso il programma «Abitare Sostenibile» e 23 interventi
              integrati, il territorio lavora per contrastare lo spopolamento, rafforzare i servizi
              essenziali e trasformare le risorse identitarie e agroalimentari in nuove opportunità di
              lavoro e residenzialità.
            </p>
            <p className="mt-4 text-sm leading-7 text-[#57534e] md:text-[15px] md:leading-7">
              In questo scenario nasce il progetto digitale di Radici Calabria: una piattaforma
              ibrida — insieme vetrina culturale e marketplace a filiera corta — pensata per mettere
              in rete i produttori locali, valorizzare le produzioni DOP, IGP, PAT e le comunità
              arbëreshë, e aprire nuovi sbocchi commerciali e turistici per le micro-imprese dei 18
              borghi.
            </p>
          </div>

          <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {PILASTRI.map((pilastro) => (
              <li key={pilastro.titolo} className="rd-scheda h-full">
                <div className="flex h-full flex-col p-4 sm:p-5">
                  <span
                    aria-hidden="true"
                    className="mb-3 block h-1 w-8 rounded-full bg-[#D99B26]"
                  />
                  <span className="text-sm font-black leading-5 text-[#1b3624] sm:text-base">
                    {pilastro.titolo}
                  </span>
                  <span className="mt-2 text-xs leading-6 text-[#57534e] sm:text-sm">
                    {pilastro.testo}
                  </span>
                </div>
              </li>
            ))}
          </ul>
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
