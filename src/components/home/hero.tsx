"use client";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, ChevronDown } from "lucide-react";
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

export function Hero({ content, imageUrl, fleetHref, whatsappUrl }: Props) {
  return (
    <section className="relative isolate flex min-h-[100svh] items-end overflow-hidden bg-ink text-white">
      {imageUrl ? (
        <motion.div
          className="absolute inset-0 -z-10"
          initial={{ scale: 1.08, opacity: 0.4 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 2.2, ease: [0.22, 1, 0.36, 1] }}
        >
          <Image
            src={imageUrl}
            alt=""
            fill
            priority
            sizes="100vw"
            quality={80}
            className="object-cover object-[60%_center]"
          />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(13,14,17,0.7)_0%,rgba(13,14,17,0.1)_35%,rgba(13,14,17,0.35)_65%,rgba(13,14,17,0.95)_100%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(13,14,17,0.75)_0%,rgba(13,14,17,0)_65%)] rtl:bg-[linear-gradient(270deg,rgba(13,14,17,0.75)_0%,rgba(13,14,17,0)_65%)]" />
        </motion.div>
      ) : (
        <div className="absolute inset-0 -z-10">
          <HeroBackdrop />
        </div>
      )}

      <div className="container-x relative pt-36 pb-20 md:pb-28 lg:pb-32">
        <div className="max-w-4xl">
          <p style={{ animationDelay: "0.10s" }} className="motion-safe:animate-float-in eyebrow eyebrow-light">
            {content.eyebrow}
          </p>
          <h1 style={{ animationDelay: "0.22s" }} className="motion-safe:animate-float-in font-display mt-6 text-[length:var(--text-display)] leading-[var(--text-display--line-height)] font-semibold tracking-[-0.035em] text-balance"
          >
            {content.title}
          </h1>
          <p style={{ animationDelay: "0.34s" }} className="motion-safe:animate-float-in mt-7 max-w-xl text-base leading-relaxed text-white/75 md:text-lg"
          >
            {content.description}
          </p>
          <div style={{ animationDelay: "0.46s" }} className="motion-safe:animate-float-in mt-10 flex flex-col gap-3 sm:flex-row sm:items-center"
          >
            <Link href={fleetHref} className={buttonClasses("gold", "lg", "w-full sm:w-auto")}>
              {content.primaryCta}
              <ArrowRight className="flip-rtl size-4 transition-transform duration-300 group-hover/btn:translate-x-1 rtl:group-hover/btn:-translate-x-1" />
            </Link>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClasses("outline-light", "lg", "w-full sm:w-auto")}
            >
              <WhatsAppIcon className="size-5" />
              {content.secondaryCta}
            </a>
          </div>
        </div>
      </div>

      <motion.a
        href="#why"
        aria-hidden
        tabIndex={-1}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.3, duration: 1 }}
        className="absolute end-6 bottom-8 hidden size-11 items-center justify-center rounded-full border border-white/20 text-white/60 transition-colors hover:border-gold hover:text-gold md:flex lg:end-16"
      >
        <ChevronDown className="size-4 motion-safe:animate-bounce" />
      </motion.a>
    </section>
  );
}
