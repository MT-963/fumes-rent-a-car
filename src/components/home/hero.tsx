"use client";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import type { HomeContent } from "@/content/types";
import { WhatsAppIcon } from "@/components/icons/brand";
import { buttonClasses } from "@/components/ui/button";
import { HeroBackdrop } from "./hero-backdrop";

type Props = {
  content: HomeContent["hero"];
  imageUrl: string | null;
  fleetHref: string;
  whatsappUrl: string;
};

/** The photo keeps the whole car in view and fades into Midnight where the text sits. */
export function Hero({ content, imageUrl, fleetHref, whatsappUrl }: Props) {
  return (
    <section className="relative isolate flex min-h-[100svh] items-end overflow-hidden bg-ink text-ivory">
      {imageUrl ? (
        <motion.div
          className="absolute inset-x-0 top-0 -z-10 h-[44svh] lg:start-auto lg:end-0 lg:h-auto lg:w-[80%] lg:aspect-video"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
        >
          <Image src={imageUrl} alt="" fill priority sizes="(min-width: 1024px) 80vw, 160vw" quality={80} className="object-cover object-[61%_center]" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,11,13,0.72)_0%,rgba(11,11,13,0.2)_28%,rgba(11,11,13,0.15)_50%,rgba(11,11,13,1)_100%)]" />
          <div className="absolute inset-0 hidden bg-[linear-gradient(90deg,rgba(11,11,13,1)_0%,rgba(11,11,13,0.55)_28%,rgba(11,11,13,0)_60%)] lg:block rtl:bg-[linear-gradient(270deg,rgba(11,11,13,1)_0%,rgba(11,11,13,0.55)_28%,rgba(11,11,13,0)_60%)]" />
        </motion.div>
      ) : (
        <div className="absolute inset-0 -z-10">
          <HeroBackdrop />
        </div>
      )}

      <div className="container-x relative pt-36 pb-20 md:pb-24">
        <div className="max-w-3xl">
          <div aria-hidden className="mb-8 h-0.5 w-24 origin-left bg-gold motion-safe:animate-[line-in_1s_var(--ease-premium)_0.1s_both] rtl:origin-right" />
          <p style={{ animationDelay: "0.10s" }} className="eyebrow motion-safe:animate-float-in">
            {content.eyebrow}
          </p>
          <h1 style={{ animationDelay: "0.22s" }} className="motion-safe:animate-float-in font-display mt-4 text-[length:var(--text-display)] leading-[var(--text-display--line-height)] text-balance"
          >
            {content.title}
          </h1>
          <p style={{ animationDelay: "0.34s" }} className="motion-safe:animate-float-in mt-7 max-w-xl text-base leading-relaxed text-ivory/75 md:text-lg"
          >
            {content.description}
          </p>
          <div style={{ animationDelay: "0.46s" }} className="motion-safe:animate-float-in mt-10 flex flex-col gap-3 sm:flex-row sm:items-center"
          >
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClasses("whatsapp", "lg", "w-full sm:w-auto")}
            >
              <WhatsAppIcon className="size-5" />
              {content.secondaryCta}
            </a>
            <Link href={fleetHref} className={buttonClasses("outline-light", "lg", "w-full sm:w-auto")}>
              {content.primaryCta}
              <ArrowRight className="flip-rtl size-4 transition-transform duration-300 group-hover/btn:translate-x-1 rtl:group-hover/btn:-translate-x-1" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
