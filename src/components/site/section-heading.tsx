import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Reveal } from "./reveal";

type Props = {
  eyebrow?: string;
  title: string;
  description?: string;
  /** "ivory" when the section background is Ivory. */
  tone?: "dark" | "ivory";
  align?: "start" | "center";
  action?: ReactNode;
  className?: string;
  as?: "h1" | "h2";
};

export function SectionHeading({ eyebrow, title, description, tone = "dark", align = "start", action, className, as = "h2" }: Props) {
  const H = as;
  return (
    <div
      className={cn(
        "flex flex-col gap-8 md:flex-row md:items-end md:justify-between",
        align === "center" && "items-center text-center md:flex-col md:items-center",
        className,
      )}
    >
      <Reveal className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        {eyebrow && <p className={cn("eyebrow", tone === "ivory" && "text-ink/70")}>{eyebrow}</p>}
        <H
          className={cn(
            "font-display mt-4 text-[length:var(--text-headline)] leading-[var(--text-headline--line-height)] text-balance",
            tone === "ivory" ? "text-ink" : "text-ivory",
          )}
        >
          {title}
        </H>
        {description && (
          <p className={cn("mt-5 text-base leading-relaxed md:text-lg", tone === "ivory" ? "text-ink/75" : "text-slate")}>
            {description}
          </p>
        )}
      </Reveal>
      {action && <Reveal delay={0.1} className="shrink-0">{action}</Reveal>}
    </div>
  );
}
