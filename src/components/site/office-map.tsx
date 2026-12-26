import { ExternalLink } from "lucide-react";
import type { Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

/** The company's own Google listing, used until the settings hold another address or map link. */
const LISTING = "https://www.google.com/maps?cid=1640259199023535116";
const ADDRESS = "Kaşüstü, 1315 Nolu Sk A Blok No:1 AB, 61250 Yomra/Trabzon";

/** What the embedded map shows: a listing or an exact point when the link names one, otherwise the address. */
function target(mapUrl: string, address: string): string {
  const cid = mapUrl.match(/[?&]cid=(\d+)/);
  if (cid) return `cid=${cid[1]}`;
  const point = mapUrl.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/) ?? mapUrl.match(/[@=](-?\d+\.\d+),(-?\d+\.\d+)/);
  return `q=${encodeURIComponent(point ? `${point[1]},${point[2]}` : address)}`;
}

type Props = { address: string; mapUrl: string; locale: Locale; title: string; openLabel: string; className?: string };

/** Google map of the office. */
export function OfficeMap({ address, mapUrl, locale, title, openLabel, className }: Props) {
  const shown = address || ADDRESS;
  const link = mapUrl || LISTING;
  return (
    <div className={cn("overflow-hidden border border-coal/12 bg-white shadow-[0_10px_40px_-20px_rgba(21,23,26,0.18)]", className)}>
      <iframe
        src={`https://www.google.com/maps?${target(link, shown)}&z=15&hl=${locale}&output=embed`} title={title} loading="lazy" allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin" className="block h-80 w-full border-0 bg-mist md:h-[26rem]"
      />
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 p-5">
        <p className="min-w-0 break-words text-muted"><bdi>{shown}</bdi></p>
        <a href={link} target="_blank" rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-2 font-semibold hover:underline">
          {openLabel}<ExternalLink className="size-4" aria-hidden />
        </a>
      </div>
    </div>
  );
}
