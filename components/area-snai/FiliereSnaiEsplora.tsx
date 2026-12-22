"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Award, ChevronDown, MapPin, Wheat } from "lucide-react";
import { COMUNI_SNAI, FILIERE_SNAI, nomeComune } from "@/lib/filiere-snai";

const TUTTE_LE_FILIERE = "tutte";
const TUTTI_I_COMUNI = "tutti";

/** Comuni in ordine alfabetico per il menu a tendina. */
const COMUNI_ORDINATI = [...COMUNI_SNAI].sort((a, b) => a.nome.localeCompare(b.nome, "it"));

const CLASSE_TAG =
  "inline-flex max-w-full items-center truncate rounded-full border border-[#ece5d8] bg-[#f5efe6] px-2.5 py-1 text-xs font-bold leading-tight text-[#1b3624]";

/**
 * Elenco interattivo delle 9 filiere tecniche dell'Area SNAI.
 * Due menu a tendina (filiera tecnica e Comune SNAI), sezioni ordinate per
 * filiera e schede in griglia con la stessa grafica delle schede Territorio.
 */
export default function FiliereSnaiEsplora() {
  const [filieraAttiva, setFilieraAttiva] = useState<string>(TUTTE_LE_FILIERE);
  const [comuneAttivo, setComuneAttivo] = useState<string>(TUTTI_I_COMUNI);
  /** Schede con l'elenco completo dei Comuni aperto. */
  const [comuniAperti, setComuniAperti] = useState<Record<string, boolean>>({});

  const filiereFiltrate = useMemo(
    () =>
      FILIERE_SNAI.map((f, indice) => ({
        ...f,
        numero: indice + 1,
        prodotti: f.prodotti.filter(
          (p) =>
            (filieraAttiva === TUTTE_LE_FILIERE || f.slug === filieraAttiva) &&
            (comuneAttivo === TUTTI_I_COMUNI || p.comuni.includes(comuneAttivo)),
        ),
      })).filter((f) => f.prodotti.length > 0),
    [filieraAttiva, comuneAttivo],
  );

  const totaleProdotti = filiereFiltrate.reduce((n, f) => n + f.prodotti.length, 0);
  const filtroAttivo = filieraAttiva !== TUTTE_LE_FILIERE || comuneAttivo !== TUTTI_I_COMUNI;

  const azzeraFiltri = () => {
    setFilieraAttiva(TUTTE_LE_FILIERE);
    setComuneAttivo(TUTTI_I_COMUNI);
  };

  return (
    <div className="w-full max-w-full min-w-0">
      {/* Filtri: due menu a tendina */}
      <div className="rd-fascia w-full max-w-full min-w-0 p-4 md:p-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="min-w-0">
            <label
              htmlFor="filtro-filiera-snai"
              className="block text-xs font-black uppercase tracking-[0.16em] text-[#8a5a3b]"
            >
              Filiera tecnica
            </label>
            <div className="relative mt-2">
              <select
                id="filtro-filiera-snai"
                value={filieraAttiva}
                onChange={(e) => setFilieraAttiva(e.target.value)}
                className="h-11 w-full min-w-0 appearance-none rounded-xl border border-[#e5ded0] bg-white px-3 pr-9 text-sm font-bold text-[#1b3624] shadow-sm transition focus:border-[#d5a83a] focus:outline-none focus:ring-2 focus:ring-[#d5a83a]/40"
              >
                <option value={TUTTE_LE_FILIERE}>Tutte le Filiere Tecniche</option>
                {FILIERE_SNAI.map((f, indice) => (
                  <option key={f.slug} value={f.slug}>
                    {indice + 1}. {f.nome}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a5a3b]"
                aria-hidden
              />
            </div>
          </div>

          <div className="min-w-0">
            <label
              htmlFor="filtro-comune-snai"
              className="block text-xs font-black uppercase tracking-[0.16em] text-[#8a5a3b]"
            >
              Comune SNAI
            </label>
            <div className="relative mt-2">
              <select
                id="filtro-comune-snai"
                value={comuneAttivo}
                onChange={(e) => setComuneAttivo(e.target.value)}
                className="h-11 w-full min-w-0 appearance-none rounded-xl border border-[#e5ded0] bg-white px-3 pr-9 text-sm font-bold text-[#1b3624] shadow-sm transition focus:border-[#d5a83a] focus:outline-none focus:ring-2 focus:ring-[#d5a83a]/40"
              >
                <option value={TUTTI_I_COMUNI}>Tutti i 18 Comuni SNAI</option>
                {COMUNI_ORDINATI.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.nome}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a5a3b]"
                aria-hidden
              />
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#ece5d8] pt-3">
          <p className="text-sm text-[#57534e]" aria-live="polite">
            <strong className="font-black text-[#1b3624]">{totaleProdotti}</strong>{" "}
            {totaleProdotti === 1 ? "produzione trovata" : "produzioni trovate"}
            {comuneAttivo !== TUTTI_I_COMUNI && (
              <>
                {" "}
                per <strong className="font-black text-[#1b3624]">{nomeComune(comuneAttivo)}</strong>
              </>
            )}
            .
          </p>
          {filtroAttivo && (
            <button type="button" onClick={azzeraFiltri} className="rd-link-freccia">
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
        <div className="mt-8 w-full max-w-full min-w-0 space-y-12">
          {filiereFiltrate.map((filiera) => (
            <section
              key={filiera.slug}
              aria-labelledby={`filiera-${filiera.slug}`}
              className="w-full max-w-full min-w-0"
            >
              <h2
                id={`filiera-${filiera.slug}`}
                className="rd-titolo-sezione flex flex-wrap items-center gap-2 text-xl [overflow-wrap:anywhere] md:text-2xl"
              >
                <Wheat className="h-4 w-4 shrink-0 text-[#8a5a3b]" aria-hidden />
                <span className="min-w-0">
                  {filiera.numero}. {filiera.nome}
                </span>
              </h2>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-[#57534e]">{filiera.descrizione}</p>

              <ul className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filiera.prodotti.map((prodotto) => {
                  const inCatalogo = (prodotto.catalogo ?? []).length > 0;
                  const chiave = `${filiera.slug}-${prodotto.nome}`;
                  const tuttiAperti = !!comuniAperti[chiave];
                  const comuniVisibili = tuttiAperti ? prodotto.comuni : prodotto.comuni.slice(0, 3);
                  const comuniExtra = prodotto.comuni.length - 3;
                  return (
                    <li key={prodotto.nome} className="rd-entra w-full min-w-0">
                      <article className="rd-scheda h-full w-full min-w-0">
                        <span className="relative isolate block h-40 w-full shrink-0 overflow-hidden bg-slate-900 sm:h-44">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={prodotto.foto}
                            alt={prodotto.nome}
                            loading="lazy"
                            className="absolute inset-0 h-full w-full object-cover"
                          />
                        </span>

                        <div className="flex min-w-0 flex-1 flex-col p-5">
                          <div className="min-w-0">
                            <p className="flex items-start gap-1.5 text-[10px] font-black uppercase tracking-[0.16em] text-[#8a5a3b]">
                              <Wheat className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
                              <span className="min-w-0 [overflow-wrap:anywhere]">{filiera.nome}</span>
                            </p>
                            <h3 className="mt-2 text-base font-black leading-snug text-[#1b3624] [overflow-wrap:anywhere]">
                              {prodotto.nome}
                            </h3>
                            <div className="mt-2 min-h-[4.5rem]">
                              <p className="text-sm leading-6 text-[#57534e] [overflow-wrap:anywhere]">
                                {prodotto.descrizione}
                              </p>
                            </div>
                          </div>

                          <div className="mt-auto min-w-0 pt-4">
                            <p className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.16em] text-[#8a5a3b]">
                              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden />
                              Comuni SNAI
                            </p>
                            <ul className="mt-2 flex min-w-0 flex-wrap gap-1.5">
                              {comuniVisibili.map((slug) =>
                                inCatalogo ? (
                                  <li key={slug} className="min-w-0 max-w-full">
                                    <span className={CLASSE_TAG}>{nomeComune(slug)}</span>
                                  </li>
                                ) : (
                                  <li key={slug} className="min-w-0 max-w-full">
                                    <Link
                                      href={`/territorio/${slug}?from=snai`}
                                      className={`${CLASSE_TAG} transition hover:border-[#d5a83a] hover:bg-[#fffdf7]`}
                                    >
                                      {nomeComune(slug)}
                                    </Link>
                                  </li>
                                ),
                              )}
                              {comuniExtra > 0 && (
                                <li className="min-w-0 max-w-full">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setComuniAperti((prev) => ({ ...prev, [chiave]: !tuttiAperti }))
                                    }
                                    aria-expanded={tuttiAperti}
                                    className="inline-flex items-center rounded-full border border-[#d5a83a] bg-[#fffdf7] px-2.5 py-1 text-xs font-black leading-tight text-[#1b3624] transition hover:bg-[#f5efe6]"
                                  >
                                    {tuttiAperti ? "Mostra meno" : `+${comuniExtra} comuni`}
                                  </button>
                                </li>
                              )}
                            </ul>
                          </div>

                          {inCatalogo ? (
                            <ul className="mt-4 flex min-w-0 flex-wrap gap-x-4 gap-y-2 border-t border-[#ece5d8] pt-3">
                              {prodotto.catalogo!.map((p) => (
                                <li key={p.slug} className="min-w-0 max-w-full">
                                  <Link
                                    href={`/prodotto/${p.slug}`}
                                    className="rd-link-freccia text-left [overflow-wrap:anywhere]"
                                  >
                                    {p.etichetta}
                                    <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden />
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <div className="mt-4 flex min-w-0 flex-wrap items-center gap-2 border-t border-[#ece5d8] pt-3">
                              <span className="rd-et max-w-full">
                                <Award className="h-3 w-3 shrink-0" aria-hidden />
                                Eccellenza della Filiera SNAI
                              </span>
                              <Link
                                href={`/territorio/${prodotto.comuni[0]}?from=snai`}
                                className="rd-link-freccia"
                              >
                                Scheda del Comune
                                <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden />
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
