/** Photographer credit; many open licences require it to be visible. */
export function PhotoCredit({ label, credit, url, className }: { label: string; credit: string | null; url: string | null; className?: string }) {
  if (!credit) return null;
  return (
    <p className={`text-xs text-muted ${className ?? ""}`}>
      {label}: {url ? <a href={url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-coal"><bdi>{credit}</bdi></a> : <bdi>{credit}</bdi>}
    </p>
  );
}
