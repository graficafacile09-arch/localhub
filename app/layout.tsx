import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Geist, Geist_Mono, Playfair_Display, Noto_Sans_KR, Noto_Sans_SC, Noto_Sans_Thai } from "next/font/google";
import { CartProvider } from "@/lib/carrello/CartContext";
import { getImpostazioniPubbliche } from "@/lib/platform/settings";
import { getSiteUrl } from "@/lib/site";
import { jsonLdSerializzato, NOME_SITO } from "@/lib/seo/jsonld";
import "./globals.css";
import AreaTitleSync from "@/components/layout/AreaTitleSync";
import PinoLazyMount from "@/components/assistant/PinoLazyMount";
import CookieNotice from "@/components/privacy/CookieNotice";
import LanguageProvider from "@/components/i18n/LanguageProvider";
import PreferitiProvider from "@/components/cliente/preferiti/PreferitiProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin", "latin-ext", "vietnamese"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin", "latin-ext", "vietnamese"],
});

// Font per le lingue non latine: caricati dal browser solo se usati.
const notoKr = Noto_Sans_KR({
  variable: "--font-noto-kr",
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
  preload: false,
});

const notoSc = Noto_Sans_SC({
  variable: "--font-noto-sc",
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
  preload: false,
});

const notoThai = Noto_Sans_Thai({
  variable: "--font-noto-thai",
  subsets: ["latin", "thai"],
  weight: ["400", "700"],
  display: "swap",
  preload: false,
});

// Corsivo editoriale del titolo hero ("che produce"): serif ad alto contrasto.
const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  style: ["italic"],
  display: "swap",
});


export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

const SITE_URL = getSiteUrl();

const DEFAULTS = {
  site_name: "Radici Calabria",
  site_tagline: "Filiere, Prodotti e Territori",
};

// Dicitura legale fissa: il progetto è in fase di attivazione territoriale
// (nessuna Partita IVA, nessun dato societario o indirizzo).
const NOTA_LEGALE =
  "© 2026 Radici Calabria – Progetto di valorizzazione territoriale e filiere corte. Tutti i diritti riservati.";

export async function generateMetadata(): Promise<Metadata> {
  const impostazioni = await getImpostazioniPubbliche();
  const nome = impostazioni.site_name?.trim() || DEFAULTS.site_name;
  const tagline = impostazioni.site_tagline?.trim() || DEFAULTS.site_tagline;
  // Keep social preview image aligned with homepage hero.
  const ogImageUrl = `${SITE_URL}/hero-coppia-castrovillari.webp`;

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: `${nome} | ${tagline}`,
      template: `%s | ${nome}`,
    },
    description:
      "Radici Calabria collega produttori, trasformatori, distributori e consumatori: le filiere dei territori arrivano in città.",
    openGraph: {
      siteName: nome,
      locale: "it_IT",
      type: "website",
      images: [
        {
          url: ogImageUrl,
          width: 1400,
          height: 1050,
          alt: `Coppia a Castrovillari — ${nome}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      images: [ogImageUrl],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="it"
      className={`${geistSans.variable} ${geistMono.variable} ${playfair.variable} ${notoKr.variable} ${notoSc.variable} ${notoThai.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLdSerializzato({
              "@graph": [
                {
                  "@type": "WebSite",
                  "@id": `${SITE_URL}/#website`,
                  url: SITE_URL,
                  name: NOME_SITO,
                  inLanguage: "it-IT",
                  description:
                    "Filiere agroalimentari, prodotti tipici e territori della Calabria.",
                  potentialAction: {
                    "@type": "SearchAction",
                    target: {
                      "@type": "EntryPoint",
                      urlTemplate: `${SITE_URL}/ricerca?q={search_term_string}`,
                    },
                    "query-input": "required name=search_term_string",
                  },
                },
                {
                  "@type": "Organization",
                  "@id": `${SITE_URL}/#organization`,
                  name: NOME_SITO,
                  url: SITE_URL,
                  logo: `${SITE_URL}/hero-coppia-castrovillari.webp`,
                  areaServed: "Calabria",
                },
              ],
            }),
          }}
        />
        <LanguageProvider>
        <AreaTitleSync />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-[100] focus:rounded-lg focus:bg-yellow-400 focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-blue-900 focus:shadow-lg"
        >
          Salta al contenuto
        </a>
        <CartProvider>
          {/* Stato dei preferiti lato client: le pagine pubbliche restano
              statiche/ISR, i cuori si allineano da soli solo per chi è loggato. */}
          <PreferitiProvider>
            <div id="main" tabIndex={-1} className="flex w-full flex-1 flex-col outline-none">
              {children}
            </div>
          </PreferitiProvider>
        </CartProvider>

        <footer data-pino-legal-footer="true" className="border-t border-slate-200 bg-white py-3 text-center text-xs text-slate-600">
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 px-4">
            <span>{NOTA_LEGALE}</span>
            <span aria-hidden="true">·</span>
            <a href="mailto:radicicalabria26@gmail.com" className="font-semibold text-slate-700 underline-offset-2 transition hover:text-blue-600 hover:underline">
              radicicalabria26@gmail.com
            </a>
            <span aria-hidden="true">·</span>
            <a href="/privacy" className="font-semibold text-slate-700 underline-offset-2 transition hover:text-blue-600 hover:underline">Privacy Policy</a>
            <span aria-hidden="true">·</span>
            <a href="/termini" className="font-semibold text-slate-700 underline-offset-2 transition hover:text-blue-600 hover:underline">Termini d&apos;Uso</a>
            <span aria-hidden="true">·</span>
            <a href="/venditori" className="font-semibold text-slate-700 underline-offset-2 transition hover:text-blue-600 hover:underline">Produttori e Filiere</a>
            <span aria-hidden="true">·</span>
            <a href="/cookie" className="font-semibold text-slate-700 underline-offset-2 transition hover:text-blue-600 hover:underline">Cookie Policy</a>
            <span aria-hidden="true">·</span>
            <a href="/faq" className="font-semibold text-slate-700 underline-offset-2 transition hover:text-blue-600 hover:underline">FAQ</a>
          </div>
        </footer>

        {/* Pino AI fuori dal bundle iniziale: il pannello completo entra solo
            al primo segnale di interazione o a browser inattivo. */}
        <Suspense fallback={null}>
          <PinoLazyMount />
        </Suspense>
        <CookieNotice />
        </LanguageProvider>
      </body>
    </html>
  );
}
