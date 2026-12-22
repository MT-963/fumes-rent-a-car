import { notFound } from "next/navigation";

/** Any unknown address below a language shows the branded 404 page. */
export default function UnknownPage() {
  notFound();
}
