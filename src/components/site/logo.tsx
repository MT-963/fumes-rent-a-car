import Image from "next/image";
import { cn } from "@/lib/utils";

type Props = { logoUrl?: string | null; companyName: string; tone?: "light" | "dark"; className?: string };

/** Uploaded logo if configured, otherwise a typographic wordmark. */
export function Logo({ logoUrl, companyName, tone = "light", className }: Props) {
  if (logoUrl) {
    return (
      <Image
        src={logoUrl}
        alt={companyName}
        width={180}
        height={48}
        className={cn("h-9 w-auto object-contain md:h-10", className)}
        priority
      />
    );
  }
  return (
    <span className={cn("flex flex-col leading-none", className)} aria-label={companyName} dir="ltr">
      <span
        className={cn(
          "font-[family-name:var(--font-manrope)] text-[1.45rem] font-extrabold tracking-[0.32em] md:text-[1.6rem]",
          tone === "light" ? "text-white" : "text-ink",
        )}
      >
        FUMES
      </span>
      <span className="mt-1 flex items-center gap-2 font-[family-name:var(--font-manrope)] text-[0.56rem] font-semibold tracking-[0.42em] text-gold">
        <span className="h-px w-4 bg-gold/70" />
        RENT A CAR
      </span>
    </span>
  );
}
