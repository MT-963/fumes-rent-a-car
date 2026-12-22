import { CarFront } from "lucide-react";
import { cn } from "@/lib/utils";

export function VehicleImagePlaceholder({ label, className }: { label: string; className?: string }) {
  return (
    <div
      className={cn(
        "flex h-full w-full flex-col items-center justify-center gap-3 bg-mist text-muted",
        className,
      )}
    >
      <CarFront className="size-12 stroke-[1]" aria-hidden />
      <span className="text-[0.7rem] font-semibold">{label}</span>
    </div>
  );
}
