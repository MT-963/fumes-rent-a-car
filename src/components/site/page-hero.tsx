import type { ReactNode } from "react";
import { Reveal } from "./reveal";

/** Dark title band used at the top of inner pages (sits under the transparent header). */
export function PageHero({ eyebrow, title, description, children }: { eyebrow?: string; title: string; description?: string; children?: ReactNode }) {
  return (
    <section className="relative overflow-hidden bg-ink pt-36 pb-16 text-white md:pt-44 md:pb-20">
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(70%_90%_at_85%_0%,rgba(200,169,107,0.16)_0%,rgba(13,14,17,0)_60%)]" />
      <div className="container-x relative">
        <Reveal>
          {eyebrow && <p className="eyebrow eyebrow-light">{eyebrow}</p>}
          <h1 className="font-display mt-5 max-w-4xl text-[length:var(--text-headline)] leading-[var(--text-headline--line-height)] font-semibold tracking-[-0.03em] text-balance">
            {title}
          </h1>
          {description && <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/65 md:text-lg">{description}</p>}
        </Reveal>
        {children}
      </div>
    </section>
  );
}
