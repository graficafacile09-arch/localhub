import { redirect } from "next/navigation";

/** /carrello: il sito non vende più. Porta alla homepage. */
export default function PaginaCarrello() {
  redirect("/");
}
