import { TriangleAlert } from "lucide-react";
import type { LegalContent } from "@/content/types";
import { PageHero } from "./page-hero";

/** Renders plain-text legal content: blank line = paragraph; a short line followed by text = heading. */
export function LegalPage({ content, draftNotice }: { content: LegalContent; draftNotice: string }) {
  const blocks = content.body.split(/\n{2,}/);
  return (
    <>
      <PageHero title={content.title} />
      <section className="bg-paper py-16 md:py-24">
        <div className="container-x max-w-3xl">
          {content.needsReview && (
            <div role="note" className="mb-10 flex gap-3 border border-gold/50 bg-gold-soft/40 p-4 text-sm">
              <TriangleAlert className="mt-0.5 size-4 shrink-0 text-gold-deep" aria-hidden />
              <p>{draftNotice}</p>
            </div>
          )}
          <div className="prose-fumes text-slate">
            {blocks.map((block, i) => {
              const [first, ...rest] = block.split("\n");
              if (rest.length && first.length < 80) {
                return (
                  <div key={i}>
                    <h2 className="text-ink">{first}</h2>
                    <p className="whitespace-pre-line">{rest.join("\n")}</p>
                  </div>
                );
              }
              return <p key={i} className="whitespace-pre-line">{block}</p>;
            })}
          </div>
        </div>
      </section>
    </>
  );
}
