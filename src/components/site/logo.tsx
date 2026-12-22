import Image from "next/image";
import { cn } from "@/lib/utils";

/** The original logo file, byte for byte. It is only ever scaled, never redrawn. */
export const ORIGINAL_LOGO = "/brand/fumes-logo.png";

type Props = { logoUrl?: string | null; companyName: string; className?: string };

export function Logo({ logoUrl, companyName, className }: Props) {
  return (
    <Image
      src={logoUrl || ORIGINAL_LOGO}
      alt={companyName}
      width={2650}
      height={1536}
      sizes="180px"
      quality={90}
      className={cn("h-auto w-[7.5rem] object-contain", className)}
      priority
    />
  );
}
