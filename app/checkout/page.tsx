import { redirect } from "next/navigation";

/** /checkout: il sito non vende più. Porta alla homepage. */
export default function PaginaCheckout() {
  redirect("/");
}
