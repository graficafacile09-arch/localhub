import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import Header from "@/components/Header/Header";
import { getSiteUrl } from "@/lib/site";

const TITOLO =
  "SNAI Alto Tirreno Cosentino – Pollino (Programma Abitare Sostenibile)";
const DESCRIZIONE =
  "Strategia Nazionale Aree Interne Alto Tirreno Cosentino – Pollino: programma Abitare Sostenibile, 18 Comuni, ente capofila Morano Calabro.";

export const metadata: Metadata = {
  // Il layout aggiunge già "| Radici Calabria" (template "%s | nome sito").
  title: "Area SNAI",
  description: DESCRIZIONE,
  openGraph: {
    title: "Area SNAI",
    description: DESCRIZIONE,
    url: `${getSiteUrl()}/area-snai`,
    type: "website",
    siteName: "Radici Calabria",
  },
  alternates: { canonical: `${getSiteUrl()}/area-snai` },
};

const PALETTE = {
  blu: "#1B365D",
  terracotta: "#C86D51",
  oliva: "#5C734B",
  crema: "#F9F7F3",
};

const PILASTRI = [
  "Identità e Cultura",
  "Servizi al Cittadino",
  "Infrastrutture e Mobilità",
  "Sviluppo Produttivo e Turismo",
];

/** I 18 Comuni. Solo quelli con scheda nel sito hanno un link diretto. */
const COMUNI: { nome: string; href?: string }[] = [
  { nome: "Morano Calabro", href: "/territorio/morano-calabro" },
  { nome: "Acquaformosa" },
  { nome: "Aieta" },
  { nome: "Buonvicino" },
  { nome: "Firmo" },
  { nome: "Grisolia" },
  { nome: "Laino Borgo" },
  { nome: "Laino Castello" },
  { nome: "Lungro" },
  { nome: "Maierà" },
  { nome: "Mormanno", href: "/territorio/mormanno" },
  { nome: "Orsomarso" },
  { nome: "Papasidero" },
  { nome: "San Basile" },
  { nome: "San Donato di Ninea" },
  { nome: "Santa Domenica Talao" },
  { nome: "Saracena", href: "/territorio/saracena" },
  { nome: "Verbicaro" },
];

const LINK_ISTITUZIONALI = [
  {
    titolo: "Calabria Europa",
    testo: "Portale della Regione Calabria sui programmi europei.",
    href: "https://calabriaeuropa.regione.calabria.it/",
  },
  {
    titolo: "Comune di Morano Calabro",
    testo: "Sito istituzionale dell'ente capofila.",
    href: "https://comune.moranocalabro.cs.it/",
  },
];

/**
 * AREA SNAI — pagina del progetto SNAI Alto Tirreno Cosentino – Pollino.
 * Ordine: banner, panoramica, pilastri, rete dei Comuni, progetto pilota, link.
 */
export default function AreaSnaiPage() {
  return (
    <main className="rd-pagina min-h-screen" style={{ backgroundColor: PALETTE.crema }}>
      <Header />

      <div className="rd-guscio py-6 md:py-10">
        {/* 1. Banner: primo elemento della pagina */}
        <img
          src="/img/banner-snai-pollino.jpg"
          alt="SNAI Alto Tirreno Cosentino Pollino - Morano Calabro Capofila"
          style={{
            width: "100%",
            maxWidth: "1200px",
            height: "auto",
            borderRadius: "12px",
            marginBottom: "32px",
            display: "block",
          }}
        />

        {/* 2. Panoramica */}
        <section aria-labelledby="titolo-area-snai" className="max-w-3xl">
          <h1
            id="titolo-area-snai"
            className="text-2xl font-black md:text-3xl"
            style={{ color: PALETTE.blu }}
          >
            {TITOLO}
          </h1>
          <p className="mt-4 text-sm leading-6 text-[#57534e] md:text-base">
            La Strategia Nazionale Aree Interne (SNAI) sostiene i territori lontani dai grandi
            centri con servizi, lavoro e nuove opportunità. Il programma «Abitare Sostenibile»
            (PR Calabria FESR FSE+ 2021-2027) interessa l'Alto Tirreno Cosentino e il Pollino.
          </p>
          <p className="mt-3 text-sm leading-6 text-[#57534e] md:text-base">
            Dotazione: <strong>12 milioni di euro</strong> per 23 progetti, più{" "}
            <strong>3,5 milioni</strong> aggiuntivi (1 milione per i servizi alla persona e 2,5
            milioni per il social housing).
          </p>
          <p className="mt-3 text-sm leading-6 text-[#57534e] md:text-base">
            Ente capofila: <strong style={{ color: PALETTE.terracotta }}>Morano Calabro</strong>.
          </p>
        </section>

        {/* 3. Quattro pilastri */}
        <section aria-labelledby="titolo-pilastri" className="mt-12">
          <h2 id="titolo-pilastri" className="text-xl font-black md:text-2xl" style={{ color: PALETTE.blu }}>
            I quattro pilastri di intervento
          </h2>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PILASTRI.map((titolo) => (
              <li
                key={titolo}
                className="rounded-xl border bg-white p-5 shadow-sm"
                style={{ borderColor: "#e7e2d8", borderTop: `4px solid ${PALETTE.oliva}` }}
              >
                <h3 className="text-base font-bold" style={{ color: PALETTE.blu }}>
                  {titolo}
                </h3>
              </li>
            ))}
          </ul>
        </section>

        {/* 4. Rete dei 18 Comuni */}
        <section aria-labelledby="titolo-comuni" className="mt-12">
          <h2 id="titolo-comuni" className="text-xl font-black md:text-2xl" style={{ color: PALETTE.blu }}>
            La rete dei 18 Comuni
          </h2>
          <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {COMUNI.map((c) => {
              const capofila = c.nome === "Morano Calabro";
              const classi =
                "flex min-h-[3.5rem] items-center justify-between rounded-lg border px-3 py-2 text-sm font-semibold transition hover:shadow-md";
              const stile = capofila
                ? { backgroundColor: PALETTE.terracotta, color: "#fff", borderColor: PALETTE.terracotta }
                : { backgroundColor: "#fff", color: PALETTE.blu, borderColor: "#e7e2d8" };
              const contenuto = (
                <>
                  <span>{c.nome}</span>
                  {capofila && (
                    <span className="ml-2 rounded bg-white/20 px-1.5 py-0.5 text-[10px] uppercase tracking-wide">
                      Capofila
                    </span>
                  )}
                </>
              );
              return (
                <li key={c.nome}>
                  {c.href ? (
                    <Link href={c.href} className={classi} style={stile}>
                      {contenuto}
                    </Link>
                  ) : (
                    <Link href="/area-snai/comuni" className={classi} style={stile}>
                      {contenuto}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="mt-4 text-sm text-[#57534e]">
            Le schede di tutti i Comuni sono nella pagina{" "}
            <Link href="/area-snai/comuni" className="font-semibold underline" style={{ color: PALETTE.oliva }}>
              I 18 Comuni
            </Link>
            .
          </p>
        </section>

        {/* 5. Progetto pilota del capofila */}
        <section
          aria-labelledby="titolo-pilota"
          className="mt-12 rounded-xl p-6 md:p-8"
          style={{ backgroundColor: PALETTE.blu, color: "#fff" }}
        >
          <p className="text-xs font-bold uppercase tracking-widest" style={{ color: "#f0c9b8" }}>
            Progetto pilota · Morano Calabro
          </p>
          <h2 id="titolo-pilota" className="mt-2 text-xl font-black md:text-2xl">
            «Il Borgo sospeso del Pollino: oasi di benessere e connessione»
          </h2>
          <p className="mt-3 text-sm leading-6 text-white/90 md:text-base">
            Progetto del Comune capofila, con un investimento di <strong>540.000 euro</strong>,
            nella località Monte Croce / Ariella.
          </p>
        </section>

        {/* 6. Link istituzionali */}
        <section aria-labelledby="titolo-link" className="mt-12">
          <h2 id="titolo-link" className="text-xl font-black md:text-2xl" style={{ color: PALETTE.blu }}>
            Link istituzionali e documentazione
          </h2>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2">
            {LINK_ISTITUZIONALI.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-full items-start justify-between gap-4 rounded-xl border bg-white p-5 transition hover:shadow-md"
                  style={{ borderColor: "#e7e2d8" }}
                >
                  <span>
                    <span className="block font-bold" style={{ color: PALETTE.blu }}>
                      {l.titolo}
                    </span>
                    <span className="mt-1 block text-sm text-[#57534e]">{l.testo}</span>
                  </span>
                  <ExternalLink className="mt-1 h-4 w-4 shrink-0" style={{ color: PALETTE.terracotta }} aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
