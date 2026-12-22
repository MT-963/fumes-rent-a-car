import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { VehicleView } from "@/lib/data/types";
import type { Locale } from "@/lib/i18n/config";
import { fmt, formatPrice } from "@/lib/i18n/format";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/icons/brand";
import { VehicleSpecRow } from "./vehicle-specs";
import { VehicleImagePlaceholder } from "./vehicle-image-placeholder";
import type { VehicleLabels } from "./labels";

type Props = {
  vehicle: VehicleView;
  locale: Locale;
  labels: VehicleLabels;
  whatsappNumber: string;
  priority?: boolean;
};

export function VehicleCard({ vehicle, locale, labels, whatsappNumber, priority }: Props) {
  const href = `/${locale}/vehicles/${vehicle.slug}`;
  const waUrl = buildWhatsAppUrl(whatsappNumber, fmt(labels.whatsappTemplate, { vehicle: vehicle.name }));

  return (
    <article className="group relative flex h-full flex-col border border-ivory/8 bg-graphite transition-[box-shadow,border-color] duration-500 hover:border-ivory/15 hover:shadow-[0_30px_60px_-30px_rgba(11,11,13,0.35)]">
      <Link href={href} className="relative block aspect-[16/10] overflow-hidden bg-graphite" tabIndex={-1} aria-hidden>
        {vehicle.primaryImage ? (
          <Image
            src={vehicle.primaryImage.url}
            alt=""
            fill
            sizes="(min-width: 1280px) 30vw, (min-width: 768px) 45vw, 100vw"
            quality={80}
            priority={priority}
            className="object-cover transition-transform duration-[1.2s] ease-[var(--ease-premium)] group-hover:scale-[1.045]"
          />
        ) : (
          <VehicleImagePlaceholder label={labels.vehicle.noImage} />
        )}
        {vehicle.availability && (
          <span className="absolute end-4 top-4 inline-flex items-center gap-2 bg-ink/85 px-3 py-1.5 text-xs font-semibold">
            <span aria-hidden className={`size-1.5 rounded-full ${vehicle.availability === "available" ? "bg-ivory" : "bg-steel"}`} />
            {labels.availability[vehicle.availability]}
          </span>
        )}
        {vehicle.category && (
          <span className="absolute start-4 top-4 bg-ink/80 px-2.5 py-1 text-[0.68rem] font-semibold text-ivory backdrop-blur-sm">
            {labels.categories[vehicle.category]}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <p className="text-[0.7rem] font-semibold text-steel">{vehicle.brand}</p>
        <h3 className="mt-1.5 text-xl font-semibold">
          <Link href={href} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">
            {vehicle.name}
          </Link>
        </h3>
        <div className="mt-4">
          <VehicleSpecRow vehicle={vehicle} labels={labels} />
        </div>

        <div className="mt-auto flex items-end justify-between gap-4 pt-6">
          {vehicle.dailyPrice != null ? (
            <p className="leading-none">
              <span className="text-2xl font-semibold" dir="ltr">
                {formatPrice(vehicle.dailyPrice, vehicle.currency, locale)}
              </span>
              <span className="ms-1 text-sm text-steel">{labels.perDay}</span>
            </p>
          ) : (
            <span />
          )}
        </div>

        <div className="relative z-10 mt-5 grid grid-cols-[1fr_auto] gap-2 border-t border-ivory/8 pt-5">
          <Link
            href={href}
            className="inline-flex h-11 items-center justify-between gap-2 rounded-xs bg-ink px-4 text-sm font-semibold text-ivory transition-colors hover:bg-graphite"
          >
            {labels.viewDetails}
            <ArrowRight className="flip-rtl size-4 transition-transform duration-300 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" aria-hidden />
          </Link>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${labels.inquire} — ${vehicle.name}`}
            title={labels.inquire}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xs border border-ivory/25 px-4 text-sm font-semibold transition-colors hover:border-ivory hover:bg-ivory hover:text-ink"
          >
            <WhatsAppIcon className="size-[18px]" />
            <span className="hidden sm:inline">WhatsApp</span>
          </a>
        </div>
      </div>
    </article>
  );
}
