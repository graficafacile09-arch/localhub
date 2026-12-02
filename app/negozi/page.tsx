import type { Metadata } from "next";
import { unstable_cache } from "next/cache";
import Header from "@/components/Header/Header";
import IntestazionePagina from "@/components/editoriale/IntestazionePagina";
import { getNegozi, getNegoziInEvidenza } from "@/lib/negozi";
import { getNegozioCardImmagine } from "@/lib/negozi-card-immagini";
import { chiavePreferito, getStatoPreferitiPerPagina } from "@/lib/cliente/favorites";
import { getImpostazioniPubbliche } from "@/lib/platform/settings";
import FavoritoButton from "@/components/cliente/preferiti/FavoritoButton";
import ShareActivityButton from "@/components/negozio/ShareActivityButton";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, MapPin, Star, Store, Tag } from "lucide-react";
import { puoUsareNextImage } from "@/lib/immagini-remote";
import { getSiteUrl } from "@/lib/site";

// La pagina ereditava title e canonical dalla home: due URL con lo stesso
// titolo e nessuna canonical dichiarata. Ora ha i propri.
export async function generateMetadata(): Promise<Metadata> {
  const impostazioni = await getImpostazioniPubbliche();
  const citta = impostazioni.city_name?.trim() || "Castrovillari";
  return {
    title: `Negozi e attività di ${citta}`,
    description: `L'elenco dei negozi e delle attività di ${citta}: orari, contatti, prodotti e servizi delle imprese locali.`,
    alternates: { canonical: `${getSiteUrl()}/negozi` },
    openGraph: {
      title: `Negozi e attività di ${citta}`,
      description: `L'elenco dei negozi e delle attività di ${citta}: orari, contatti, prodotti e servizi delle imprese locali.`,
      url: `${getSiteUrl()}/negozi`,
      type: "website",
      siteName: "Radici Calabria",
    },
  };
}

// Elenco negozi pubblico: identico per tutti i visitatori (300 s).
const getNegoziPubbliciCache = unstable_cache(
  async (soloEvidenziati: boolean) =>
    soloEvidenziati ? getNegoziInEvidenza() : getNegozi(),
  ["negozi-pubblici"],
  { revalidate: 300 }
);

export default async function NegoziPage({
  searchParams,
}: {
  searchParams: Promise<{ featured?: string }>;
}) {
  const { featured } = await searchParams;
  const soloEvidenziati = featured === "1";

  // Due letture indipendenti: in parallelo costano un round-trip, in serie due.
  const [negozi, statoPreferiti] = await Promise.all([
    getNegoziPubbliciCache(soloEvidenziati),
    getStatoPreferitiPerPagina(),
  ]);

  return (
    <main className="rd-pagina min-h-screen">
      <Header />

      <IntestazionePagina
        occhiello="Aziende del territorio"
        titolo={soloEvidenziati ? "Negozi in evidenza" : "Aziende"}
        icona={Store}
        sommario="Negozi e attività del territorio: orari, contatti, prodotti e servizi delle imprese locali."
      />

      <div className="rd-guscio py-7 md:py-10">
        {soloEvidenziati && negozi.length === 0 ? (
          <div className="rd-fascia flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#f4efe4] ring-1 ring-[#e5ded0]">
              <Star className="h-8 w-8 text-[#8a5a3b]" />
            </div>
            <h2 className="rd-titolo-scheda mt-4 text-lg">
              Nessun negozio in evidenza
            </h2>
            <p className="mt-1 max-w-sm text-sm leading-6 text-[#57534e]">
              Al momento non ci sono negozi in evidenza. Esplora tutte le attività del territorio.
            </p>
            <Link
              href="/negozi"
              className="rd-azione mt-6"
            >
              <ArrowLeft className="h-4 w-4" />
              Vedi tutti i negozi
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {negozi.map((negozio) => {
              const imageUrl = getNegozioCardImmagine({
                copertina_url: negozio.copertina_url,
                logo_url: negozio.logo_url,
                categoria: negozio.categoria,
              });

              return (
                <div
                  key={negozio.id}
                  className="rd-scheda rd-scheda--interattiva relative overflow-visible"
                >
                  <Link href={`/negozio/${negozio.slug}`} className="group block">
                    <div className="relative aspect-[4/3] overflow-hidden rounded-t-[1rem] bg-[#f4efe4]">
                      {/* Copertina tramite next/image: resize + cache immutabile
                          al posto del PNG originale senza cache CDN. */}
                      {puoUsareNextImage(imageUrl) ? (
                        <Image
                          src={imageUrl}
                          alt={negozio.nome}
                          fill
                          sizes="(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 25vw"
                          className="object-cover object-center"
                        />
                      ) : (
                        <div
                          role="img"
                          aria-label={negozio.nome}
                          className="h-full w-full bg-cover bg-center"
                          style={{ backgroundImage: `url(${imageUrl})` }}
                        />
                      )}
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/25 to-transparent" />
                      <div className="absolute inset-x-0 bottom-0 p-3 sm:p-3.5">
                        {negozio.categoria && (
                          <span className="mb-1.5 inline-flex items-center gap-1 rounded-full bg-[#d5a83a] px-2 py-0.5 text-[9px] font-black uppercase tracking-[0.08em] text-[#1b3624] shadow-sm sm:text-[10px] whitespace-nowrap">
                            <Tag className="h-2.5 w-2.5 sm:h-3 sm:w-3" aria-hidden />
                            {negozio.categoria}
                          </span>
                        )}
                        <div className="flex min-w-0 items-center gap-2">
                          {negozio.logo_url && (
                            <span className="h-7 w-7 shrink-0 overflow-hidden rounded-full bg-white shadow-sm">
                              {puoUsareNextImage(negozio.logo_url) ? (
                                <Image
                                  src={negozio.logo_url}
                                  alt=""
                                  width={28}
                                  height={28}
                                  sizes="28px"
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img src={negozio.logo_url} alt="" className="h-full w-full object-cover" />
                              )}
                            </span>
                          )}
                          <h2 className="min-w-0 whitespace-normal break-words text-sm font-semibold leading-tight tracking-tight text-white drop-shadow-md sm:text-base">
                            {negozio.nome}
                          </h2>
                        </div>
                      </div>
                    </div>

                    {negozio.indirizzo && (
                      <p className="flex items-center gap-1 px-3 pb-1 pt-1.5 text-[10px] text-[#8a8378]">
                        <MapPin className="h-2.5 w-2.5 shrink-0" />
                        <span className="truncate">{negozio.indirizzo}</span>
                      </p>
                    )}
                  </Link>

                  {/* Tasto Condividi in flusso, sotto il contenuto della propria card:
                      non copre più la card della riga successiva. */}
                  <div className="flex items-center justify-end px-3 pb-3 pt-1">
                    <ShareActivityButton
                      title={negozio.nome}
                      description={negozio.descrizione ?? ""}
                      url={`/negozio/${negozio.slug}`}
                    />
                  </div>

                  <FavoritoButton
                    tipo="negozio"
                    riferimentoId={negozio.id}
                    attivo={statoPreferiti.chiavi.has(chiavePreferito("negozio", negozio.id))}
                    autenticato={statoPreferiti.autenticato}
                    className="absolute right-2 top-2 z-10"
                    label={negozio.nome}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
