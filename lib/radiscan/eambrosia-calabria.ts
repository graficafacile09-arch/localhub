import { SCHEMI_QUALITA, type SchemaQualita } from "./fonti";
import { REGISTRO_CALABRIA } from "./registro-calabria";
import {
  EAMBROSIA_CALABRIA,
  VERIFICATA_IL,
  type VoceEAmbrosiaCalabria,
} from "./eambrosia-calabria-dati";
import type { ProvaDocumentale, RiconoscimentoAi, StatoProva } from "./tipi";

/**
 * RadiciScan — paracadute calabrese per i documenti ufficiali eAmbrosia.
 *
 * Il registro della Commissione europea impiega oltre nove secondi a
 * rispondere e da Vercel può non rispondere affatto. La mappa
 * `EAMBROSIA_CALABRIA` contiene il riscontro reale del registro (identificativo
 * eAmbrosia, numero dossier UE, scheda ufficiale e documento verificato) per
 * tutte le denominazioni calabresi: quando la ricerca in rete fallisce o resta
 * senza corrispondenze, la prova viene composta da qui, così la scheda e il
 * documento ufficiale sono sempre mostrati e cliccabili.
 *
 * La prova dichiara sempre l'origine locale e la data di verifica: non
 * simula una consultazione live del registro.
 */

/** Minuscole senza accenti né segni: identico per ogni variante grafica. */
function normalizza(valore: string): string {
  return valore
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

interface VoceIndice {
  readonly chiave: string;
  readonly voce: VoceEAmbrosiaCalabria;
}

const ALIAS_REGISTRO = new Map<string, readonly string[]>(
  REGISTRO_CALABRIA.map((voce) => [voce.nome, voce.alias ?? []])
);

const INDICE: readonly VoceIndice[] = EAMBROSIA_CALABRIA.flatMap((voce) => {
  const nomi = [
    voce.nome,
    ...voce.denominazioni,
    ...(ALIAS_REGISTRO.get(voce.nome) ?? []),
  ];
  const chiavi = new Set(
    nomi.map(normalizza).filter((chiave) => chiave.length >= 4)
  );
  return [...chiavi].map((chiave) => ({ chiave, voce }));
});

const SCHEMI = new Set<string>(SCHEMI_QUALITA);

function schemaDaSigla(sigla: string): SchemaQualita | null {
  const normalizzata = sigla.trim().toUpperCase();
  return SCHEMI.has(normalizzata) ? (normalizzata as SchemaQualita) : null;
}

function statoDaRegistro(stato: string | null): StatoProva {
  const valore = (stato ?? "").toLowerCase();
  if (valore === "registered") return "registrata";
  if (valore === "published") return "pubblicata";
  if (valore === "applied") return "in_domanda";
  if (valore === "removed" || valore === "cancelled" || valore === "canceled") {
    return "rimossa";
  }
  return "sconosciuto";
}

/** Parole che non identificano il prodotto (preposizioni, sigle, articoli). */
const PAROLE_NON_DISTINTIVE = new Set([
  "di",
  "del",
  "della",
  "dei",
  "delle",
  "degli",
  "da",
  "in",
  "e",
  "ed",
  "la",
  "il",
  "lo",
  "le",
  "gli",
  "san",
  "sant",
  "santa",
  "dop",
  "igp",
  "doc",
  "docg",
  "igt",
  "stg",
]);

function paroleDistintive(testo: string): string[] {
  return testo
    .split(" ")
    .filter(
      (parola) => parola.length >= 3 && !PAROLE_NON_DISTINTIVE.has(parola)
    );
}

/**
 * Il nome cercato copre davvero la denominazione? Si accetta il nome intero
 * (con o senza la coda geografica) e una sovrapposizione quasi completa delle
 * parole, ma la parola-testa del prodotto deve comparire: una coda geografica
 * condivisa («isola capo rizzuto») non basta a far comparire una scheda
 * estranea. Un termine generico — «cipolla», «olio» — non è una denominazione.
 */
function corrisponde(cercato: string, chiave: string): boolean {
  if (!cercato || !chiave) return false;
  if (cercato === chiave) return true;

  const paroleCercate = paroleDistintive(cercato);
  const paroleChiave = paroleDistintive(chiave);
  if (paroleCercate.length === 0 || paroleChiave.length === 0) return false;

  const testa = paroleChiave[0];
  const testaPresente = paroleCercate.includes(testa);

  if (cercato.length >= 8 && cercato.includes(chiave) && testaPresente) {
    return true;
  }
  if (
    paroleCercate.length >= 2 &&
    chiave.includes(cercato) &&
    paroleChiave.length - paroleCercate.length <= 2 &&
    testaPresente
  ) {
    return true;
  }

  if (
    paroleCercate.length >= 2 &&
    testaPresente &&
    paroleCercate.every((parola) => paroleChiave.includes(parola))
  ) {
    const paroleInPiu = paroleChiave.filter(
      (parola) => !paroleCercate.includes(parola)
    ).length;
    return paroleInPiu <= 2;
  }

  return false;
}

/**
 * Voce verificata della mappa per la denominazione letta (o, se assente, per
 * il nome prodotto). Vince la corrispondenza più specifica.
 */
export function trovaVoceEAmbrosiaCalabria(
  riconoscimento: Pick<
    RiconoscimentoAi,
    "denominazioneProposta" | "prodotto"
  >
): VoceEAmbrosiaCalabria | null {
  const candidati = [
    normalizza(riconoscimento.denominazioneProposta ?? ""),
    normalizza(riconoscimento.prodotto ?? ""),
  ].filter(Boolean);

  for (const cercato of candidati) {
    if (cercato.length < 4) continue;
    const corrispondenze = INDICE.filter((voce) =>
      corrisponde(cercato, voce.chiave)
    ).sort((a, b) => b.chiave.length - a.chiave.length);
    if (corrispondenze.length > 0) return corrispondenze[0].voce;
  }

  return null;
}

/** La scheda ufficiale è sempre cliccabile; il documento quando è verificato. */
export function provaParacaduteCalabria(
  riconoscimento: Pick<
    RiconoscimentoAi,
    "denominazioneProposta" | "prodotto"
  >
): ProvaDocumentale | null {
  const voce = trovaVoceEAmbrosiaCalabria(riconoscimento);
  if (!voce) return null;

  const nome = voce.denominazioni[0] ?? voce.nome;
  const schemaQualita = schemaDaSigla(voce.sigla);
  const documento = voce.documentoUrl ?? voce.pubblicazioneUeUrl ?? null;
  const allegati = [...voce.allegati];

  const estratto = [
    voce.codiceDossier ? `Dossier ${voce.codiceDossier}` : `Scheda ${voce.giIdentifier}`,
    `stato: registrata`,
    `tipo: ${voce.sigla}`,
    `verificata il ${VERIFICATA_IL}`,
    allegati.length > 0
      ? `${allegati.length} allegati ufficiali raggiungibili`
      : "pubblicazione ufficiale in Gazzetta Ufficiale UE",
  ].join(" · ");

  return {
    id: `eambrosia:${voce.giIdentifier}:verificata`,
    tipo: "ufficiale",
    denominazione: nome,
    schemaQualita,
    ente: "Commissione europea — DG Agricoltura e sviluppo rurale (eAmbrosia)",
    titolo: `eAmbrosia — ${voce.nome} (${voce.sigla})`,
    url: voce.schedaUrl,
    riferimentoNormativo: null,
    riferimentoUrl: voce.pubblicazioneUeUrl,
    documentoUrl: documento,
    estratto,
    consultataIl: VERIFICATA_IL,
    relazione:
      `Riferimento ufficiale verificato il ${VERIFICATA_IL} sul registro eAmbrosia ` +
      `della Commissione europea` +
      (voce.codiceDossier ? ` (dossier ${voce.codiceDossier})` : "") +
      ". Il registro non ha risposto entro il tempo previsto: la scheda e il " +
      "documento mostrati sono quelli ufficiali già verificati, non una " +
      "consultazione in tempo reale.",
    stato: statoDaRegistro(voce.stato),
    allegati,
    gruppoProduttori: null,
    sedeGruppo: null,
  };
}
