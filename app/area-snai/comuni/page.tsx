import type { Metadata } from "next";
import { MapPin } from "lucide-react";
import Header from "@/components/Header/Header";
import IntestazionePagina from "@/components/editoriale/IntestazionePagina";
import TerritorioScroll from "@/components/home/TerritorioScroll";
import { getSiteUrl } from "@/lib/site";
import { getTerritorio, type Territorio } from "@/lib/territori";
import {
  getProdottiTerritorio,
  SLUG_PRODOTTI_COMUNI_SNAI,
  type ProdottoCardTerritorio,
} from "@/lib/territori-prodotti";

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

export default async function AreaSnaiComuniPage() {
  const collegati = COMUNI_COLLEGATI.map((slug) => getTerritorio(slug)).filter(
    (t): t is Territorio => Boolean(t),
  );

  // Prodotti della filiera locale di ciascuno dei 18 Comuni.
  const prodotti: ProdottoCardTerritorio[] = await getProdottiTerritorio([
    ...collegati.flatMap((t) => t.prodotti),
    ...SLUG_PRODOTTI_COMUNI_SNAI.map((slug) => ({ slug, riconoscimento: null })),
  ]);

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
        {/* Stessa scheda aperta della fascia Territorio in homepage, con i prodotti sotto ogni Comune */}
        <TerritorioScroll
          prodotti={prodotti}
          territori={collegati}
          conIntestazione={false}
          suffissoScheda="?from=snai"
        />
      </div>
    </main>
  );
}
