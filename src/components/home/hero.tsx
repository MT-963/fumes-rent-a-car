"use client";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import type { HomeContent } from "@/content/types";
import { WhatsAppIcon } from "@/components/icons/brand";
import { buttonClasses } from "@/components/ui/button";
import { SearchWidget } from "@/components/inquiry/search-widget";
import { HeroBackdrop } from "./hero-backdrop";

type Props = {
  content: HomeContent["hero"];
  imageUrl: string | null;
  fleetHref: string;
  whatsappUrl: string;
  /** The link to the reviews, under the description. */
  reviewsLink?: ReactNode;
};

/**
 * Phones and tablets: the photo fills the top of the screen and the text sits on
 * white below it, followed by the search panel, so nothing covers the car. Large
 * screens: the photo fills the whole section, the text sits over the sky and sea
 * beside the car, and the search panel stands along the lower edge.
 */
export function Hero({ content, imageUrl, fleetHref, whatsappUrl, reviewsLink }: Props) {
  return (
    <section className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-white lg:justify-start lg:bg-night">
      {/* No fade-in: the photo is the largest thing on the screen and should show as soon as it has loaded. */}
      <div className="relative min-h-[15rem] flex-1 sm:min-h-[20rem] overflow-hidden bg-mist lg:absolute lg:inset-0 lg:-z-10">
        {imageUrl ? (
          <Image src={imageUrl} alt="" fill priority sizes="(min-width: 1024px) 100vw, 105vw" quality={80} className="object-cover object-[37%_center] lg:object-[0%_center] rtl:object-[66%_center] rtl:lg:object-[100%_center]" />
        ) : (
          <HeroBackdrop />
        )}
        {/* One light layer: a little shade for the navigation and, on large screens, behind the text. */}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(12,20,32,0.5)_0%,rgba(12,20,32,0)_8rem)] lg:bg-[radial-gradient(70%_78%_at_0%_22%,rgba(12,20,32,0.56)_0%,rgba(12,20,32,0.42)_50%,rgba(12,20,32,0)_100%),linear-gradient(180deg,rgba(12,20,32,0.5)_0%,rgba(12,20,32,0.38)_4rem,rgba(12,20,32,0)_10rem)] lg:rtl:bg-[radial-gradient(70%_78%_at_100%_22%,rgba(12,20,32,0.56)_0%,rgba(12,20,32,0.42)_50%,rgba(12,20,32,0)_100%),linear-gradient(180deg,rgba(12,20,32,0.5)_0%,rgba(12,20,32,0.38)_4rem,rgba(12,20,32,0)_10rem)]" />
      </div>

      <div className="container-x relative flex flex-col gap-6 pt-6 pb-8 text-coal lg:flex-1 lg:justify-between lg:gap-10 lg:pt-28 lg:pb-10 lg:text-white">
        <div className="contents lg:block lg:max-w-[36rem]">
          <div>
          <div aria-hidden className="mb-5 h-0.5 w-16 origin-left bg-gold motion-safe:animate-[line-in_1s_var(--ease-premium)_0.1s_both] lg:mb-6 lg:w-20 rtl:origin-right" />
          <p style={{ animationDelay: "0.10s" }} className="text-[0.95rem] font-semibold text-muted motion-safe:animate-float-in lg:text-white/90">
            {content.eyebrow}
          </p>
          <h1 style={{ animationDelay: "0.18s" }} className="motion-safe:animate-float-in font-display mt-2 text-[clamp(1.85rem,1.2rem+2.6vw,3.6rem)] leading-[1.1] text-balance lg:mt-3">
            {content.title}
          </h1>
          <p style={{ animationDelay: "0.26s" }} className="motion-safe:animate-float-in mt-3 max-w-md text-base leading-relaxed text-muted lg:mt-5 lg:text-lg lg:text-white">
            {content.description}
          </p>
          {reviewsLink && <div style={{ animationDelay: "0.30s" }} className="motion-safe:animate-float-in mt-3 lg:mt-5">{reviewsLink}</div>}
          </div>
          <div style={{ animationDelay: "0.34s" }} className="motion-safe:animate-float-in order-last flex flex-col gap-3 sm:flex-row sm:items-center lg:mt-8">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClasses("whatsapp", "lg", "w-full sm:w-auto lg:px-6")}
            >
              <WhatsAppIcon className="size-5" />
              {content.secondaryCta}
            </a>
            <Link href={fleetHref} className={buttonClasses("line", "lg", "w-full sm:w-auto lg:border-white lg:px-6")}>
              {content.primaryCta}
              <ArrowRight className="flip-rtl size-4 transition-transform duration-300 group-hover/btn:translate-x-1 rtl:group-hover/btn:-translate-x-1" />
            </Link>
          </div>
        </div>
        <SearchWidget />
      </div>
    </section>
  );
}
