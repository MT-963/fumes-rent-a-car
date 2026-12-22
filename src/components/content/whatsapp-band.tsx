import { WhatsAppIcon } from "@/components/icons/brand";
import { Reveal } from "@/components/site/reveal";
import { buttonClasses } from "@/components/ui/button";

/** Closing call to action of the content pages. */
export function WhatsAppBand({ title, text, label, href }: { title: string; text: string; label: string; href: string }) {
  return (
    <section className="bg-mist py-16 md:py-20">
      <Reveal className="container-x flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl leading-tight text-balance md:text-3xl">{title}</h2>
          <p className="mt-3 leading-relaxed text-muted">{text}</p>
        </div>
        <a href={href} target="_blank" rel="noopener noreferrer" className={buttonClasses("whatsapp", "lg", "shrink-0")}>
          <WhatsAppIcon className="size-5" />
          {label}
        </a>
      </Reveal>
    </section>
  );
}
