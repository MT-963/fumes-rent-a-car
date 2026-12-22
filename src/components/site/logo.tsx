import Image from "next/image";
import { cn } from "@/lib/utils";

/** The original shield logo, byte for byte. Used in the admin panel, icons and structured data. */
export const ORIGINAL_LOGO = "/brand/fumes-logo.png";

/** Official files, used exactly as supplied: only ever scaled in proportion. */
const FILES = {
  white: { src: "/brand/FUMES-white.png", width: 1539, height: 325 },
  black: { src: "/brand/FUMES-black.png", width: 1539, height: 325 },
  shield: { src: ORIGINAL_LOGO, width: 2650, height: 1536 },
} as const;

const SIZES = {
  small: "w-28",
  medium: "w-28 md:w-32 lg:w-36 2xl:w-[9.5rem]",
  large: "w-[10.25rem]",
} as const;

type Props = {
  /** white for dark or photographic backgrounds, black for light ones. */
  variant?: keyof typeof FILES;
  size?: keyof typeof SIZES;
  /** A logo uploaded in the admin settings replaces the built-in file. */
  logoUrl?: string | null;
  alt?: string;
  className?: string;
  priority?: boolean;
};

export function Logo({ variant = "black", size = "medium", logoUrl, alt = "FUMES Rent a Car", className, priority }: Props) {
  const file = FILES[variant];
  return (
    <Image
      src={logoUrl || file.src}
      alt={alt}
      width={file.width}
      height={file.height}
      sizes="180px"
      quality={90}
      className={cn("h-auto object-contain", variant === "shield" ? "w-[7.5rem]" : SIZES[size], className)}
      priority={priority}
    />
  );
}
