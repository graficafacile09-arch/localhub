import Image from "next/image";
import { emblemaCertificazione } from "@/lib/radiscan/loghi-certificazione";

const CLASSE_RIQUADRO =
  "inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-emerald-200 bg-white shadow-sm sm:h-16 sm:w-16";

/**
 * Emblema della certificazione accanto al titolo della finestra verde.
 *
 * DOP, IGP, IGT, BIO, PAT e Slow Food usano il logo ufficiale di
 * `public/loghi`. DOC, DOCG, STG e De.Co. non hanno un logo nel progetto:
 * mostrano un sigillo disegnato (bordo doppio, corona stilizzata, sigla),
 * espressamente non ufficiale. Nessuna sigla resta senza emblema.
 */
export default function BadgeLogoCertificazione({
  sigla,
  className = "",
}: {
  sigla: string;
  className?: string;
}) {
  const emblema = emblemaCertificazione(sigla);

  if (!emblema) {
    return (
      <span
        aria-label={`Certificazione ${sigla}`}
        className={`${CLASSE_RIQUADRO} text-sm font-black tracking-wide text-emerald-800 ${className}`}
      >
        {sigla.trim().toUpperCase()}
      </span>
    );
  }

  if (emblema.tipo === "logo") {
    return (
      <span className={`${CLASSE_RIQUADRO} ${className}`}>
        <Image
          src={emblema.src}
          alt={emblema.alt}
          width={64}
          height={64}
          className="h-full w-full object-contain p-1"
        />
      </span>
    );
  }

  const { sigla: siglaEmblema, etichetta, colore, oro } = emblema;
  return (
    <span className={`${CLASSE_RIQUADRO} ${className}`}>
      <svg
        viewBox="0 0 64 64"
        className="h-full w-full p-1"
        role="img"
        aria-label={`Sigillo ${siglaEmblema} — ${etichetta}`}
      >
        <title>{`${siglaEmblema} · ${etichetta}`}</title>
        <circle cx="32" cy="32" r="24" fill="none" stroke={colore} strokeWidth="2.5" />
        <circle cx="32" cy="32" r="20.5" fill="none" stroke={oro} strokeWidth="1" />
        {/* Corona stilizzata */}
        <path
          d="M23 25 L27 19 L32 23 L37 19 L41 25 Z"
          fill={oro}
          stroke={colore}
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <circle cx="23" cy="26.4" r="1" fill={colore} />
        <circle cx="41" cy="26.4" r="1" fill={colore} />
        <text
          x="32"
          y="43"
          textAnchor="middle"
          fill={colore}
          fontSize={siglaEmblema.length > 3 ? 11.5 : 14}
          fontWeight="800"
          letterSpacing="0.5"
          fontFamily="ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif"
        >
          {siglaEmblema}
        </text>
        {/* Motivo ornamentale sotto la sigla */}
        <path d="M26 48 Q32 51 38 48" fill="none" stroke={oro} strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    </span>
  );
}
