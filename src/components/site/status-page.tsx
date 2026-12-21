"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { isLocale, type Locale } from "@/lib/i18n/config";

const text: Record<Locale, { nf: [string, string, string]; err: [string, string, string] }> = {
  tr: {
    nf: ["Sayfa bulunamadı", "Aradığınız sayfa taşınmış veya kaldırılmış olabilir.", "Ana sayfaya dön"],
    err: ["Bir şeyler ters gitti", "Sayfa yüklenirken bir hata oluştu. Lütfen tekrar deneyin.", "Tekrar dene"],
  },
  ar: {
    nf: ["الصفحة غير موجودة", "ربما تم نقل الصفحة التي تبحث عنها أو حذفها.", "العودة إلى الرئيسية"],
    err: ["حدث خطأ ما", "حدث خطأ أثناء تحميل الصفحة. يرجى المحاولة مرة أخرى.", "إعادة المحاولة"],
  },
  en: {
    nf: ["Page not found", "The page you are looking for may have been moved or removed.", "Back to home"],
    err: ["Something went wrong", "An error occurred while loading this page. Please try again.", "Try again"],
  },
};

export function StatusPage({ kind, onRetry }: { kind: "nf" | "err"; onRetry?: () => void }) {
  const seg = usePathname()?.split("/")[1];
  const locale: Locale = isLocale(seg) ? seg : "tr";
  const [title, description, action] = text[locale][kind];
  return (
    <section className="flex min-h-[80vh] items-center bg-ink pt-24 text-white">
      <div className="container-x py-24">
        <p className="eyebrow eyebrow-light" dir="ltr">{kind === "nf" ? "404" : "Error"}</p>
        <h1 className="font-display mt-6 text-[length:var(--text-headline)] font-semibold tracking-[-0.03em]">{title}</h1>
        <p className="mt-4 max-w-lg text-white/65">{description}</p>
        {kind === "err" && onRetry ? (
          <button type="button" onClick={onRetry} className="mt-10 inline-flex h-12 items-center rounded-xs bg-gold px-7 text-sm font-semibold text-ink">
            {action}
          </button>
        ) : (
          <Link href={`/${locale}`} className="mt-10 inline-flex h-12 items-center rounded-xs bg-gold px-7 text-sm font-semibold text-ink">
            {action}
          </Link>
        )}
      </div>
    </section>
  );
}
