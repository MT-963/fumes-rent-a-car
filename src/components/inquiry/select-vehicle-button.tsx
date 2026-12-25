"use client";
import { ArrowRight, Check } from "lucide-react";
import { useInquiry } from "@/lib/inquiry/store";
import { cn } from "@/lib/utils";
import { useInquiryConfig } from "./provider";

/** Chooses a car and opens the request with it. */
export function SelectVehicleButton({ slug, name, className }: { slug: string; name: string; className?: string }) {
  const { t, openPanel } = useInquiryConfig();
  const chosen = useInquiry().vehicle === slug;
  return (
    <button type="button" data-select-vehicle={slug} onClick={() => openPanel(slug)} aria-label={`${chosen ? t.select.selected : t.select.select}: ${name}`}
      className={cn("group/sel inline-flex h-12 items-center justify-center gap-2.5 rounded-xs bg-night px-4 text-sm font-semibold text-white transition-colors hover:bg-coal/85", className)}>
      {chosen && <Check className="size-4" aria-hidden />}
      {chosen ? t.select.selected : t.select.select}
      {!chosen && <ArrowRight className="flip-rtl size-4" aria-hidden />}
    </button>
  );
}
