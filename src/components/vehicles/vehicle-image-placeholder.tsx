import { CarFront } from "lucide-react";
import { cn } from "@/lib/utils";

export function VehicleImagePlaceholder({ label, className }: { label: string; className?: string }) {
  return (
    <div
      className={cn(
        "flex h-full w-full flex-col items-center justify-center gap-3 bg-[radial-gradient(120%_80%_at_50%_100%,#2a2d34_0%,#16181d_60%)] text-white/30",
        className,
      )}
    >
      <CarFront className="size-12 stroke-[1]" aria-hidden />
      <span className="text-[0.7rem] font-semibold tracking-[0.25em] uppercase">{label}</span>
    </div>
  );
}
