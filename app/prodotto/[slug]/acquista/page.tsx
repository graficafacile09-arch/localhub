import { redirect } from "next/navigation";

type Params = { slug: string };

/** /prodotto/[slug]/acquista: il sito non vende più. Porta alla scheda di filiera. */
export default async function AcquistaRimosso({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  redirect(`/prodotto/${encodeURIComponent(slug)}`);
}
