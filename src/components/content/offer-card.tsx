import Image from "next/image";
import Link from "next/link";
import type { OfferView } from "@/lib/data/content";
import type { VehicleView } from "@/lib/data/types";
import type { Dictionary } from "@/lib/i18n/dictionaries/tr";
import type { Locale } from "@/lib/i18n/config";
import { fmt } from "@/lib/i18n/format";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";
import { WhatsAppIcon } from "@/components/icons/brand";
import { buttonClasses } from "@/components/ui/button";

type Props = { offer: OfferView; vehicles: VehicleView[]; locale: Locale; dict: Dictionary; whatsappNumber: string; as?: "h2" | "h3" };

export function OfferCard({ offer, vehicles, locale, dict, whatsappNumber, as: H = "h3" }: Props) {
  const { offers: t, whatsapp } = dict.content;
  const cars = offer.vehicleIds.flatMap((id) => vehicles.find((v) => v.id === id) ?? []);
  const image = offer.imageUrl ?? cars[0]?.primaryImage?.url ?? null;
  const until = offer.endsAt && new Intl.DateTimeFormat(locale === "en" ? "en-GB" : locale, { dateStyle: "long", timeZone: "Europe/Istanbul", numberingSystem: "latn" }).format(new Date(offer.endsAt));
  return (
    <article id={offer.slug} className="grid scroll-mt-28 gap-8 border-t border-coal/12 pt-10 lg:grid-cols-12 lg:items-center lg:gap-14">
      {image && (
        <div className="relative aspect-[16/10] overflow-hidden bg-mist lg:col-span-7">
          <Image src={image} alt="" fill sizes="(min-width: 1024px) 55vw, 100vw" quality={80} className="object-cover" />
        </div>
      )}
      <div className={cn(image ? "lg:col-span-5" : "max-w-3xl lg:col-span-12")}>
        {offer.discount !== null && <p className="font-display text-4xl text-gold md:text-5xl">{fmt(t.discount, { n: offer.discount })}</p>}
        <H className="font-display mt-3 text-2xl leading-tight text-balance md:text-3xl">{offer.title}</H>
        {until && <p className="mt-3 text-sm font-semibold text-muted">{fmt(t.until, { date: until })}</p>}
        <p className="mt-4 leading-relaxed whitespace-pre-line text-muted">{offer.description}</p>
        {cars.length > 0 && (
          <p className="mt-5 text-sm leading-relaxed">
            <span className="font-semibold">{t.vehicles}: </span>
            {cars.map((v, i) => <span key={v.id}>{i > 0 && (locale === "ar" ? "، " : ", ")}<Link href={`/${locale}/vehicles/${v.slug}`} className="underline decoration-gold decoration-2 underline-offset-4">{v.name}</Link></span>)}
          </p>
        )}
        {offer.terms && (
          <details className="mt-5 text-sm">
            <summary className="min-h-8 cursor-pointer font-semibold">{t.terms}</summary>
            <p className="mt-2 leading-relaxed whitespace-pre-line text-muted">{offer.terms}</p>
          </details>
        )}
        <a href={buildWhatsAppUrl(whatsappNumber, fmt(whatsapp.offer, { title: offer.title }))} target="_blank" rel="noopener noreferrer" className={buttonClasses("whatsapp", "lg", "mt-7 w-full sm:w-auto")}>
          <WhatsAppIcon className="size-5" /> {t.ask}
        </a>
      </div>
    </article>
  );
}
