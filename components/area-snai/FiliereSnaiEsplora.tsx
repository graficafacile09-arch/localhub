"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Award, MapPin, Wheat } from "lucide-react";
import { COMUNI_SNAI, FILIERE_SNAI, nomeComune } from "@/lib/filiere-snai";

const TUTTE_LE_FILIERE = "tutte";
const TUTTI_I_COMUNI = "tutti";

/**
 * Elenco interattivo delle 9 filiere tecniche dell'Area SNAI.
 * Filtri in alto per filiera tecnica e per Comune SNAI; schede in griglia
 * con la stessa grafica delle schede Territorio / Prodotti.
 */
export default function FiliereSnaiEsplora() {
  const [filieraAttiva, setFilieraAttiva] = useState<string>(TUTTE_LE_FILIERE);
  const [comuneAttivo, setComuneAttivo] = useState<string>(TUTTI_I_COMUNI);

  const filiereFiltrate = useMemo(
    () =>
      FILIERE_SNAI.filter((f) => filieraAttiva === TUTTE_LE_FILIERE || f.slug === filieraAttiva)
        .map((f) => ({
          ...f,
          prodotti: f.prodotti.filter(
            (p) => comuneAttivo === TUTTI_I_COMUNI || p.comuni.includes(comuneAttivo),
          ),
        }))
        .filter((f) => f.prodotti.length > 0),
    [filieraAttiva, comuneAttivo],
  );

  const totaleProdotti = filiereFiltrate.reduce((n, f) => n + f.prodotti.length, 0);
  const filtroAttivo = filieraAttiva !== TUTTE_LE_FILIERE || comuneAttivo !== TUTTI_I_COMUNI;

  return (
    <div>
      {/* Filtri */}
      <div className="rd-fascia p-4 md:p-5">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.16em] text-[#8a5a3b]">
            Filtra per filiera tecnica
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setFilieraAttiva(TUTTE_LE_FILIERE)}
              aria-pressed={filieraAttiva === TUTTE_LE_FILIERE}
              className={`rd-filtro ${
                filieraAttiva === TUTTE_LE_FILIERE ? "border-[#1b3624] bg-[#1b3624] text-white" : ""
              }`}
            >
              Tutte le filiere
            </button>
            {FILIERE_SNAI.map((f) => (
              <button
                key={f.slug}
                type="button"
                onClick={() => setFilieraAttiva(f.slug)}
                aria-pressed={filieraAttiva === f.slug}
                className={`rd-filtro ${
                  filieraAttiva === f.slug ? "border-[#1b3624] bg-[#1b3624] text-white" : ""
                }`}
              >
                {f.nome}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 border-t border-[#ece5d8] pt-4">
          <p className="text-xs font-black uppercase tracking-[0.16em] text-[#8a5a3b]">
            Filtra per Comune SNAI
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setComuneAttivo(TUTTI_I_COMUNI)}
              aria-pressed={comuneAttivo === TUTTI_I_COMUNI}
              className={`rd-filtro ${
                comuneAttivo === TUTTI_I_COMUNI ? "border-[#1b3624] bg-[#1b3624] text-white" : ""
              }`}
            >
              Tutti i 18 comuni
            </button>
            {COMUNI_SNAI.map((c) => (
              <button
                key={c.slug}
                type="button"
                onClick={() => setComuneAttivo(c.slug)}
                aria-pressed={comuneAttivo === c.slug}
                className={`rd-filtro ${
                  comuneAttivo === c.slug ? "border-[#1b3624] bg-[#1b3624] text-white" : ""
                }`}
              >
                {c.nome}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#ece5d8] pt-3">
          <p className="text-sm text-[#57534e]">
            <strong className="font-black text-[#1b3624]">{totaleProdotti}</strong>{" "}
            {totaleProdotti === 1 ? "scheda prodotto" : "schede prodotto"}
            {comuneAttivo !== TUTTI_I_COMUNI && (
              <>
                {" "}
                per <strong className="font-black text-[#1b3624]">{nomeComune(comuneAttivo)}</strong>
              </>
            )}
            .
          </p>
          {filtroAttivo && (
            <button
              type="button"
              onClick={() => {
                setFilieraAttiva(TUTTE_LE_FILIERE);
                setComuneAttivo(TUTTI_I_COMUNI);
              }}
              className="rd-link-freccia"
            >
              Azzera filtri
            </button>
          )}
        </div>
      </div>

      {/* Risultati */}
      {filiereFiltrate.length === 0 ? (
        <p className="mt-8 text-sm text-[#57534e]">
          Nessuna produzione per questa combinazione di filtri.
        </p>
      ) : (
        <div className="mt-8 space-y-10">
          {filiereFiltrate.map((filiera) => (
            <section key={filiera.slug} aria-labelledby={`filiera-${filiera.slug}`}>
              <div className="flex items-start gap-3">
                <span className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f5efe6] text-[#8a5a3b]">
                  <Wheat className="h-4 w-4" aria-hidden />
                </span>
                <div>
                  <h2 id={`filiera-${filiera.slug}`} className="rd-titolo-sezione text-lg md:text-xl">
                    {filiera.nome}
                  </h2>
                  <p className="mt-1 max-w-3xl text-sm leading-6 text-[#57534e]">{filiera.descrizione}</p>
                </div>
              </div>

              <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filiera.prodotti.map((prodotto) => {
                  const inCatalogo = (prodotto.catalogo ?? []).length > 0;
                  return (
                    <li key={prodotto.nome} className="rd-entra">
                      <article className="rd-scheda h-full">
                        <span className="relative isolate block h-36 w-full overflow-hidden bg-slate-900 sm:h-40">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={prodotto.foto}
                            alt={prodotto.nome}
                            loading="lazy"
                            className="absolute inset-0 h-full w-full object-cover"
                          />
                        </span>

                        <div className="flex flex-1 flex-col justify-between p-5">
                          <div>
                            <p className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.16em] text-[#8a5a3b]">
                              <Wheat className="h-3.5 w-3.5 shrink-0" aria-hidden />
                              <span>{filiera.nome}</span>
                            </p>
                            <h3 className="mt-2 text-base font-black leading-snug text-[#1b3624]">
                              {prodotto.nome}
                            </h3>
                            <p className="mt-2 text-sm leading-6 text-[#57534e]">{prodotto.descrizione}</p>

                            <p className="mt-4 flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.16em] text-[#8a5a3b]">
                              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden />
                              Comuni SNAI
                            </p>
                            <ul className="mt-2 flex flex-wrap gap-1.5">
                              {prodotto.comuni.map((slug) =>
                                inCatalogo ? (
                                  <li
                                    key={slug}
                                    className="inline-flex items-center rounded-full border border-[#ece5d8] bg-[#f5efe6] px-2.5 py-1 text-xs font-bold leading-tight text-[#1b3624]"
                                  >
                                    {nomeComune(slug)}
                                  </li>
                                ) : (
                                  <li key={slug}>
                                    <Link
                                      href={`/territorio/${slug}?from=snai`}
                                      className="inline-flex items-center rounded-full border border-[#ece5d8] bg-[#f5efe6] px-2.5 py-1 text-xs font-bold leading-tight text-[#1b3624] transition hover:border-[#d5a83a] hover:bg-[#fffdf7]"
                                    >
                                      {nomeComune(slug)}
                                    </Link>
                                  </li>
                                ),
                              )}
                            </ul>
                          </div>

                          {inCatalogo ? (
                            <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2 border-t border-[#ece5d8] pt-3">
                              {prodotto.catalogo!.map((p) => (
                                <li key={p.slug}>
                                  <Link href={`/prodotto/${p.slug}`} className="rd-link-freccia">
                                    {p.etichetta}
                                    <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#ece5d8] pt-3">
                              <span className="rd-et">
                                <Award className="h-3 w-3" aria-hidden />
                                Eccellenza della Filiera SNAI
                              </span>
                              <Link
                                href={`/territorio/${prodotto.comuni[0]}?from=snai`}
                                className="rd-link-freccia"
                              >
                                Scheda del Comune
                                <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                              </Link>
                            </div>
                          )}
                        </div>
                      </article>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
