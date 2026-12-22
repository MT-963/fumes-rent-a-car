import { cn } from "@/lib/utils";

/** Quiet brand background: thin lines whose spacing grows by 1.35 from a horizon down. */
const LINES = (() => {
  const out: number[] = [];
  let y = 0;
  let step = 5;
  while (y < 400) {
    out.push(y);
    y += step;
    step *= 1.35;
  }
  return out;
})();

export function HorizonField({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 100 400" preserveAspectRatio="none" className={cn("pointer-events-none absolute inset-x-0 bottom-0 h-1/2 w-full text-current", className)}>
      {LINES.map((y) => (
        <line key={y} x1="0" x2="100" y1={y} y2={y} stroke="currentColor" strokeOpacity="0.08" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      ))}
    </svg>
  );
}
