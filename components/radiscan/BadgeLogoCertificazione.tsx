import Image from "next/image";

/**
 * Logo ufficiale della certificazione. Usa solo file già presenti in
 * `public/loghi`: per gli schemi senza logo nel progetto (STG, DOC/DOCG, De.Co.)
 * mostra la sigla testuale, senza inventare un marchio non ufficiale.
 */
const LOGHI: Partial<Record<string, { src: string; alt: string }>> = {
  DOP: { src: "/loghi/dop.png", alt: "Logo DOP" },
  IGP: { src: "/loghi/igp.png", alt: "Logo IGP" },
  IGT: { src: "/loghi/igt.png", alt: "Logo IGT" },
  BIO: { src: "/loghi/bio.png", alt: "Logo biologico" },
  PAT: { src: "/loghi/pat.png", alt: "Logo PAT MASAF" },
  PRESIDIO: { src: "/loghi/slow-food.png", alt: "Logo Presidio Slow Food" },
};

export default function BadgeLogoCertificazione({
  sigla,
  className = "",
}: {
  sigla: string;
  className?: string;
}) {
  const chiave = sigla.trim().toUpperCase();
  const logo = LOGHI[chiave];
  if (logo) {
    return (
      <span
        className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white p-1.5 shadow-sm ${className}`}
      >
        <Image src={logo.src} alt={logo.alt} width={44} height={44} className="h-full w-full object-contain" />
      </span>
    );
  }
  return (
    <span
      aria-label={`Certificazione ${chiave}`}
      className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-700 text-xs font-black tracking-wide text-white shadow-sm ${className}`}
    >
      {chiave}
    </span>
  );
}
