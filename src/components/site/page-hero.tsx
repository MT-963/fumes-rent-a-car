import type { ReactNode } from "react";
import { HorizonField } from "./horizon-field";
import { Reveal } from "./reveal";

/** Light title band at the top of inner pages. */
export function PageHero({ eyebrow, title, description, children }: { eyebrow?: string; title: string; description?: string; children?: ReactNode }) {
  return (
    <section className="relative overflow-hidden bg-mist pt-32 pb-14 text-coal md:pt-40 md:pb-16">
      <HorizonField />
      <div className="container-x relative">
        <Reveal>
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h1 className="font-display mt-5 max-w-4xl text-[length:var(--text-headline)] leading-[var(--text-headline--line-height)] text-balance">
            {title}
          </h1>
          {description && <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted md:text-lg">{description}</p>}
        </Reveal>
        {children}
      </div>
    </section>
  );
}
