import { HorizonField } from "@/components/site/horizon-field";

/** Used until a homepage photo or a vehicle photo exists. */
export function HeroBackdrop() {
  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden bg-night">
      <HorizonField />
    </div>
  );
}
