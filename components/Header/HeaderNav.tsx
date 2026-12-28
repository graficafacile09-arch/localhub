"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, MapPin, Store } from "lucide-react";
import type { ComponentType } from "react";
import MarchioRadiscan from "./MarchioRadiscan";

/** Icona Area SNAI: montagne del Pollino a sinistra e onde dell'Alto Tirreno a destra. */
function IconaAreaSnai({
  className,
  "aria-hidden": ariaHidden,
}: {
  className?: string;
  "aria-hidden"?: boolean;
  strokeWidth?: number;
}) {
  return (
    <svg
      viewBox="0 0 38 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`h-5 w-9 shrink-0 ${className ?? ""}`}
      aria-hidden={ariaHidden}
    >
      {/* Montagne del Pollino a sinistra (da x=2 a x=17) */}
      <path d="M2 16 L8.5 5 L13.5 13.5" />
      <path d="M11.5 10.5 L14.5 6.5 L18 16" />

      {/* Spazio vuoto centrale tra x=18 e x=21 */}

      {/* Onde del Tirreno a destra (da x=21 a x=36) */}
      <path d="M21 9.5 Q24.5 7 28 9.5 T35 9.5" />
      <path d="M21 14.5 Q24.5 12 28 14.5 T35 14.5" />
    </svg>
  );
}

type VoceNav = {
  label: string;
  href: string;
  icona: ComponentType<{ className?: string; "aria-hidden"?: boolean; strokeWidth?: number }>;
  /** Icona larga: non sovrascrivere la sua larghezza (es. w-9 di Area SNAI). */
  iconaLarga?: boolean;
  badge: string | null;
  /** Testo alternativo mostrato da md in su (badge compatte su mobile). */
  badgeLungo?: string | null;
  /** Colore di sfondo/spaziature del badge (il resto è comune). */
  badgeClass?: string | null;
  /** Colore del testo del badge (default bianco). */
  badgeTestoClass?: string | null;
  micro: string | null;
  attiva: boolean;
  /** Sottovoci del menu a tendina (solo desktop). */
  sottovoci?: { label: string; href: string }[];
};

/**
 * Navigazione pubblica — UNICA fonte delle voci Home/Aziende/Filiere/Radiscan
 * e Territorio. Link, ordine e stato attivo restano quelli di sempre.
 *
 * Grafica (mockup approvato):
 * - fondo crema con bordo oro sottile per le voci inattive;
 * - pillola verde bosco piena, con testo bianco, per la voce attiva;
 * - pillole alte e generose, icona a sinistra e testo a destra;
 * - badge centrata SOPRA la pillola, staccata dal bordo (\"-top-3.5\" su
 *   mobile, \"-top-5\" da md in su) così da non toccare mai la linea del tasto:
 *   "FOCUS" verde bosco su Filiere e "AI SCAN · DOP · IGP · IGT · BIO" rosso
 *   su RadiciScan (su mobile resta la sola scritta "AI SCAN");
 * - la voce Radiscan porta il marchio allegato (riquadro con i prodotti) e il
 *   logotipo al posto dell'icona lucide e della vecchia etichetta TerraQ, con
 *   la stessa pillola, la stessa luce e gli stessi ingombri delle altre voci;
 * - icone semplici, arrotondate, senza ombre marcate;
 * - mobile: cinque pillole compatte con icona sopra e testo sotto, per non
 *   tagliare nessuna voce né creare overflow orizzontale.
 * - tablet (640–1279px): pillole leggermente più strette, così le cinque voci
 *   restano sempre su UNA riga e "Territorio" non scende sfalsato sotto le
 *   altre; da 1280px in su tornano le misure piene del desktop.
 */
export default function HeaderNav({ overlay = false }: { overlay?: boolean } = {}) {
  const pathname = usePathname();

  const voci: VoceNav[] = [
    { label: "Home", href: "/", icona: Home, badge: null, micro: null, attiva: pathname === "/" },
    { label: "Produttori", href: "/negozi", icona: Store, badge: null, micro: null, attiva: pathname === "/negozi" || pathname.startsWith("/negozi/") },
    {
      label: "Area SNAI",
      href: "/area-snai",
      icona: IconaAreaSnai,
      iconaLarga: true,
      badge: "18 COMUNI",
      badgeClass: "bg-[#D99B26] md:px-2.5",
      badgeTestoClass: "text-[#1E3F2B]",
      micro: null,
      attiva: pathname === "/area-snai" || pathname.startsWith("/area-snai/"),
      sottovoci: [
        { label: "I 18 Comuni", href: "/area-snai/comuni" },
        { label: "Filiere dell'Area", href: "/area-snai/filiere" },
      ],
    },
    {
      label: "RadiciScan",
      href: "/prodotti",
      icona: MarchioRadiscan,
      badge: "AI SCAN",
      badgeLungo: "AI SCAN · DOP · IGP · IGT · BIO",
      badgeClass: "bg-[#C83E3B] md:px-2.5",
      micro: null,
      attiva: pathname === "/prodotti" || pathname.startsWith("/prodotti/"),
    },
    {
      label: "Territorio",
      href: "/territorio",
      icona: MapPin,
      badge: null,
      micro: null,
      attiva: pathname === "/territorio" || pathname.startsWith("/territorio/"),
    },
    {
      label: "Area SNAI Pollino",
      href: "/territorio/morano-calabro",
      icona: MapPin,
      badge: "SNAI",
      badgeClass: "bg-[#1E3F2B] md:px-2",
      micro: null,
      attiva: pathname.startsWith("/territorio/morano-calabro"),
    },
  ];

  return (
    <nav
      aria-label="Navigazione principale"
      className={
        overlay
          ? "mx-auto flex w-full max-w-[900px] flex-wrap items-center justify-center gap-2 sm:gap-2 lg:gap-3 xl:gap-3"
          : "mx-auto flex w-full max-w-[1120px] flex-wrap items-stretch justify-center gap-2 sm:grid sm:grid-cols-5 sm:gap-2 lg:gap-2.5 xl:gap-[19px]"
      }
    >
      {voci.map((voce) => {
        const Icona = voce.icona;
        const marchio = voce.label === "RadiciScan";
        // Con il menu a tendina il link sta dentro un wrapper: deve riempire
        // il wrapper in altezza (come gli altri tasti) e in larghezza su mobile.
        const conTendina = Boolean(voce.sottovoci);
        const classiVoce = `group relative flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-full border px-2 py-2 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2 sm:flex-1 sm:flex-row sm:gap-1.5 sm:px-3 sm:py-2.5 md:px-3 lg:gap-2 lg:px-4 lg:py-3 xl:gap-3 xl:px-5 xl:py-3 ${conTendina ? "h-full w-full" : ""} whitespace-nowrap min-w-0 ${
          voce.attiva
            ? "border-forest bg-forest text-white"
            : "border-gold-soft bg-cream text-forest hover:border-gold hover:bg-[#f4ecdc]"
        }`;

        const tab = (
          <Link
            href={voce.href}
            aria-label={voce.label}
            aria-current={voce.attiva ? "page" : undefined}
            className={classiVoce}
          >
            <Icona
              aria-hidden
              className={
                voce.iconaLarga
                  ? `transition-colors duration-200 ${voce.attiva ? "text-white" : "text-forest"}`
                  : `h-5 w-5 shrink-0 transition-colors duration-200 sm:h-5 sm:w-5 lg:h-[22px] lg:w-[22px] xl:h-[26px] xl:w-[26px] ${
                      voce.attiva ? "text-white" : "text-forest"
                    }`
              }
              strokeWidth={1.8}
            />
            {/* Su mobile la pillola è stretta: le etichette tradotte (francese,
                spagnolo, tedesco) vanno a capo invece di uscire dal riquadro
                e sovrapporsi alle voci accanto. Da sm in su restano su una riga.

                Radiscan fa eccezione: è un nome di marchio e sta SEMPRE su un
                rigo solo, con la stessa tipografia delle altre voci (nessun
                peso o spaziatura diversa: il tasto resta identico agli altri).
                Se la parola andasse a capo la pillola diventerebbe più alta
                delle altre e, con `items-stretch`, alzerebbe tutta la fila:
                per questo non si spezza mai e, solo sui telefoni più stretti,
                scende di un punto invece di uscire dal tasto. */}
            <span
              className={`incitta-public-nav-label ${
                marchio
                  ? "whitespace-nowrap text-[9px] font-semibold leading-tight tracking-tight max-sm:tracking-[-0.04em] max-[389px]:text-[8px] max-[359px]:text-[7px] sm:text-[14px] md:text-[15px] xl:text-[18px]"
                  : "max-w-full hyphens-auto break-words text-balance text-center text-[10px] font-semibold leading-tight tracking-tight sm:whitespace-nowrap sm:text-[14px] md:text-[15px] xl:text-[18px]"
              } ${voce.attiva ? "text-white" : "text-forest"}`}
            >
              {voce.label}
            </span>

            {voce.badge && (
              <span
                aria-hidden
                className={`absolute -top-3.5 left-1/2 z-10 inline-flex -translate-x-1/2 items-center justify-center whitespace-nowrap rounded-full px-1.5 py-[2px] text-[8px] font-black uppercase leading-none tracking-[0.1em] shadow-sm md:-top-5 md:text-[10px] ${
                  voce.badgeClass ?? "bg-[#C83E3B]"
                } ${voce.badgeTestoClass ?? "text-white"}`}
              >
                <span className={voce.badgeLungo ? "md:hidden" : undefined}>{voce.badge}</span>
                {voce.badgeLungo && <span className="hidden md:inline">{voce.badgeLungo}</span>}
              </span>
            )}
          </Link>
        );

        if (!voce.sottovoci) return <div key={voce.href} className="contents">{tab}</div>;

        return (
          <div key={voce.href} className="group relative flex min-w-0 self-stretch">
            {tab}
            {/* Menu a tendina: solo desktop, si apre al passaggio del mouse o al focus da tastiera. */}
            <div className="absolute left-1/2 top-full z-20 hidden -translate-x-1/2 pt-2 lg:group-hover:block lg:group-focus-within:block">
              <div className="min-w-[210px] overflow-hidden rounded-2xl border border-gold-soft bg-cream p-1.5 shadow-md">
                {voce.sottovoci.map((sotto) => (
                  <Link
                    key={sotto.href}
                    href={sotto.href}
                    className="block whitespace-nowrap rounded-xl px-4 py-2.5 text-[15px] font-semibold text-forest transition-colors hover:bg-[#f4ecdc] hover:text-forest-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest"
                  >
                    {sotto.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        );
      })}
    </nav>
  );
}
