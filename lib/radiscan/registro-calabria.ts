/**
 * Registro locale delle eccellenze calabresi.
 *
 * Serve a riconoscere subito un prodotto calabrese e il suo schema di qualità,
 * senza attendere la ricerca esterna. NON sostituisce la verifica documentale
 * su eAmbrosia (`radiscan_fonti`): dice «questo nome appartiene al registro
 * locale», non «questa denominazione è registrata» in modo autonomo.
 *
 * È un elenco di partenza, non il registro completo: ogni voce va confrontata
 * con la fonte ufficiale prima di essere estesa.
 */

import type { SchemaQualita } from "./fonti";

export type RegistroEccellenza =
  | "eAmbrosia"
  | "Slow Food"
  | "PAT MASAF"
  | "De.Co."
  | "Registro vini DOC/DOCG/IGT";

export interface EccellenzaCalabrese {
  nome: string;
  sigla: SchemaQualita | "Presidio" | "DOC";
  registro: RegistroEccellenza;
  /** Parole alternative con cui il prodotto compare in etichetta. */
  alias?: readonly string[];
}

export const REGISTRO_CALABRIA: readonly EccellenzaCalabrese[] = [
  { nome: "Cipolla Rossa di Tropea Calabria", sigla: "IGP", registro: "eAmbrosia", alias: ["Cipolla di Tropea"] },
  { nome: "Bergamotto di Reggio Calabria", sigla: "DOP", registro: "eAmbrosia" },
  { nome: "Fichi di Cosenza", sigla: "DOP", registro: "eAmbrosia" },
  { nome: "Liquirizia di Calabria", sigla: "IGP", registro: "eAmbrosia" },
  { nome: "Clementine di Calabria", sigla: "IGP", registro: "eAmbrosia" },
  { nome: "Soppressata di Calabria", sigla: "DOP", registro: "eAmbrosia" },
  { nome: "Capocollo di Calabria", sigla: "DOP", registro: "eAmbrosia" },
  { nome: "Olio di Calabria", sigla: "DOP", registro: "eAmbrosia" },
  { nome: "Caciocavallo Silano", sigla: "DOP", registro: "eAmbrosia" },
  { nome: "Pecorino del Pollino", sigla: "PAT", registro: "PAT MASAF" },
  { nome: "Cirò", sigla: "DOC", registro: "Registro vini DOC/DOCG/IGT", alias: ["Ciro"] },
];

/** Minuscole senza accenti né segni: il confronto è identico per ogni variante. */
export function normalizzaChiaveRegistro(valore: string): string {
  return valore
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

interface VoceIndice {
  chiave: string;
  voce: EccellenzaCalabrese;
}

const INDICE: readonly VoceIndice[] = REGISTRO_CALABRIA.flatMap((voce) =>
  [voce.nome, ...(voce.alias ?? [])].map((nome) => ({
    chiave: normalizzaChiaveRegistro(nome),
    voce,
  }))
).sort((a, b) => b.chiave.length - a.chiave.length);

/**
 * Cerca nel registro locale. Restituisce la voce il cui nome (o alias) compare
 * per intero nel testo, con la corrispondenza più lunga vincente. Sincrona,
 * nessuna rete: scansione in memoria sull'indice precalcolato.
 */
export function cercaNelRegistroCalabria(
  testo: string | null | undefined
): EccellenzaCalabrese | null {
  if (typeof testo !== "string") return null;
  const chiave = normalizzaChiaveRegistro(testo);
  if (chiave === "") return null;
  const padded = ` ${chiave} `;
  for (const { chiave: nome, voce } of INDICE) {
    if (padded.includes(` ${nome} `)) return voce;
  }
  return null;
}
