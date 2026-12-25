import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { VehicleView } from "@/lib/data/types";
import type { Locale } from "@/lib/i18n/config";
import { fmt, formatPrice } from "@/lib/i18n/format";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/icons/brand";
import { SelectVehicleButton } from "@/components/inquiry/select-vehicle-button";
import { CompareButton } from "@/components/compare/compare-button";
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
    <article data-vehicle={vehicle.slug} className="group relative flex h-full flex-col border border-coal/10 bg-white shadow-[0_2px_12px_rgba(21,23,26,0.04)] transition-[box-shadow,border-color,transform] duration-500 ease-[var(--ease-premium)] after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:origin-left after:scale-x-0 after:bg-gold after:transition-transform after:duration-500 hover:border-coal/15 hover:shadow-[0_24px_48px_-20px_rgba(21,23,26,0.22)] hover:after:scale-x-100 motion-safe:hover:-translate-y-1 rtl:after:origin-right">
      <Link href={href} className="relative block aspect-[16/10] overflow-hidden bg-mist" tabIndex={-1} aria-hidden>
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
          <span className="absolute end-4 top-4 inline-flex items-center gap-2 bg-white px-3 py-1.5 text-xs font-semibold text-coal">
            <span aria-hidden className={`size-1.5 rounded-full ${vehicle.availability === "available" ? "bg-success" : "bg-muted"}`} />
            {labels.availability[vehicle.availability]}
          </span>
        )}
        {vehicle.category && (
          <span className="absolute start-4 top-4 bg-white px-3 py-1.5 text-xs font-semibold text-coal">
            {labels.categories[vehicle.category]}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <p className="text-[0.7rem] font-semibold text-muted">{vehicle.brand}</p>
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
              <span className="ms-1 text-sm text-muted">{labels.perDay}</span>
            </p>
          ) : (
            <span />
          )}
          <CompareButton slug={vehicle.slug} name={vehicle.name} labels={labels.compare} className="relative z-10 -my-2.5" />
        </div>

        <div className="relative z-10 mt-5 grid grid-cols-[1fr_auto] gap-2 border-t border-coal/12 pt-5">
          <SelectVehicleButton slug={vehicle.slug} name={vehicle.name} className="col-span-2" />
          <Link
            href={href}
            className="inline-flex h-11 items-center justify-between gap-2 rounded-xs border border-coal/20 px-4 text-sm font-semibold transition-colors hover:border-coal hover:bg-coal hover:text-white"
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
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xs border border-coal/20 px-4 text-sm font-semibold transition-colors hover:border-coal hover:bg-coal hover:text-white"
          >
            <WhatsAppIcon className="size-[18px]" />
            <span className="hidden sm:inline">WhatsApp</span>
          </a>
        </div>
      </div>
    </article>
  );
}
