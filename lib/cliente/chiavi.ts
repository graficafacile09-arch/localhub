import type { TipoPreferito } from "./types";

/**
 * Chiave stabile di un preferito per lo stato dei pulsanti cuore.
 *
 * Vive in un modulo PURO (nessuna dipendenza server) perché la usano sia le
 * pagine server sia il client che risolve lo stato dei preferiti.
 */
export function chiavePreferito(
  tipo: TipoPreferito,
  riferimentoId: string,
): string {
  return `${tipo}:${riferimentoId}`;
}
