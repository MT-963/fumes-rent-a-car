import type { ReactNode } from "react";
import { HorizonField } from "./horizon-field";
import { Reveal } from "./reveal";

/** Dark title band used at the top of inner pages (sits under the transparent header). */
export function PageHero({ eyebrow, title, description, children }: { eyebrow?: string; title: string; description?: string; children?: ReactNode }) {
  return (
    <section className="relative overflow-hidden bg-ink border-b border-ivory/10 pt-40 pb-16 text-ivory md:pt-48 md:pb-20">
      <HorizonField />
      <div className="container-x relative">
        <Reveal>
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h1 className="font-display mt-5 max-w-4xl text-[length:var(--text-headline)] leading-[var(--text-headline--line-height)] text-balance">
            {title}
          </h1>
          {description && <p className="mt-5 max-w-2xl text-base leading-relaxed text-ivory/65 md:text-lg">{description}</p>}
        </Reveal>
        {children}
      </div>
    </section>
  );
}
