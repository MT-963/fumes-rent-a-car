import { FleetGridSkeleton } from "@/components/vehicles/fleet-skeleton";

export default function Loading() {
  return (
    <>
      <div className="bg-ink pt-36 pb-16 md:pt-44 md:pb-20">
        <div className="container-x">
          <div className="h-3 w-28 bg-ivory/10" />
          <div className="mt-6 h-12 w-2/3 max-w-xl bg-ivory/10" />
        </div>
      </div>
      <div className="bg-ink py-12 md:py-16">
        <div className="container-x">
          <FleetGridSkeleton />
        </div>
      </div>
    </>
  );
}
