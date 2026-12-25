import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "gold" | "dark" | "light" | "outline" | "outline-light" | "ghost" | "line" | "night" | "whatsapp" | "danger";
type Size = "sm" | "md" | "lg";

const base =
  "group/btn relative inline-flex items-center justify-center gap-2.5 whitespace-nowrap font-semibold transition-all duration-300 ease-[var(--ease-premium)] disabled:opacity-50 disabled:pointer-events-none select-none rounded-xs";

const variants: Record<Variant, string> = {
  gold: "bg-gold text-ink hover:bg-gold-soft",
  dark: "bg-ivory text-ink hover:bg-gold-soft",
  light: "bg-graphite text-ivory hover:bg-gold-soft",
  outline: "border border-ivory/20 text-ivory hover:border-ivory hover:bg-ivory hover:text-ink",
  "outline-light": "border border-ivory/30 text-ivory hover:border-ivory hover:bg-ivory hover:text-ivory",
  /** Public website: outline on light backgrounds. */
  line: "border border-coal/20 bg-white text-coal hover:border-coal hover:bg-coal hover:text-white",
  /** Public website: the main action beside a gold WhatsApp button. */
  night: "bg-night text-white hover:bg-coal/85",
  ghost: "text-ivory hover:bg-ivory/5",
  whatsapp: "bg-gold text-ink hover:bg-gold-soft",
  danger: "bg-danger text-ivory hover:brightness-95",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-4 text-[0.8rem]",
  md: "h-11 px-6 text-sm",
  lg: "h-14 px-8 text-[0.95rem]",
};

export function buttonClasses(variant: Variant = "gold", size: Size = "md", className?: string) {
  return cn(base, variants[variant], sizes[size], className);
}

type ButtonProps = ComponentProps<"button"> & { variant?: Variant; size?: Size };

export function Button({ variant = "gold", size = "md", className, ...props }: ButtonProps) {
  return <button className={buttonClasses(variant, size, className)} {...props} />;
}

type LinkButtonProps = Omit<ComponentProps<typeof Link>, "className"> & {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
};

export function LinkButton({ variant = "gold", size = "md", className, ...props }: LinkButtonProps) {
  return <Link className={buttonClasses(variant, size, className)} {...props} />;
}

type ExternalButtonProps = ComponentProps<"a"> & { variant?: Variant; size?: Size };

/** External link styled as a button (opens in a new tab safely). */
export function ExternalButton({ variant = "gold", size = "md", className, ...props }: ExternalButtonProps) {
  return (
    <a
      target="_blank"
      rel="noopener noreferrer"
      className={buttonClasses(variant, size, className)}
      {...props}
    />
  );
}
