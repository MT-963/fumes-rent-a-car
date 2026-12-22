export function FleetGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div aria-hidden>
      <div className="mb-10 h-[68px] border-b border-ivory/10" />
      <ul className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: count }).map((_, i) => (
          <li key={i} className="border border-ivory/8 bg-graphite">
            <div className="skeleton aspect-[16/10]" />
            <div className="space-y-3 p-6">
              <div className="skeleton h-3 w-20" />
              <div className="skeleton h-5 w-2/3" />
              <div className="skeleton h-3 w-full" />
              <div className="skeleton mt-6 h-11 w-full" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
