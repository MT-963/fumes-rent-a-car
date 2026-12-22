"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { setContentFlag } from "@/app/admin/_actions/cms";
import { importLibraryItem, linkLibraryArticles } from "@/app/admin/_actions/library";
import { Button } from "@/components/ui/button";
import { fmt } from "@/lib/i18n/format";
import { useAdmin } from "../admin-context";
import { ConfirmDialog } from "../confirm-dialog";
import { Badge, Card, Toggle } from "../ui";

type Kind = "destinations" | "articles" | "faq";
const COLLECTION = { destinations: "destinations", articles: "blog", faq: "faq" } as const;
export type LibraryRow = { kind: Kind; key: string; title: string; id: string | null; state: "missing" | "draft" | "published" };

type Progress = { n: number; total: number };
type Result = { ok: boolean };
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** Repeats a step when the connection drops. Null means it did not come back. */
async function attempt(step: () => Promise<Result>): Promise<Result | null> {
  for (const pause of [2000, 5000, 10000, 0]) {
    try {
      return await step();
    } catch {
      await wait(pause);
    }
  }
  return null;
}

export function LibraryPanel({ rows }: { rows: LibraryRow[] }) {
  const { t } = useAdmin();
  const l = t.cms.library;
  const router = useRouter();
  const [refresh, setRefresh] = useState(false);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [published, setPublished] = useState<Progress | null>(null);
  const busy = progress !== null || published !== null;
  const drafts = rows.filter((r) => r.state === "draft");
  const todo = rows.filter((r) => r.state === "missing" || (refresh && r.state === "draft"));

  // Finished items are kept, so the button continues from here. No refresh: offline it would replace the page with an error.
  const interrupted = (reset: () => void) => {
    toast.error(l.interrupted, { duration: Infinity });
    reset();
  };

  const run = async () => {
    const failed: string[] = [];
    setProgress({ n: 0, total: todo.length });
    // Destinations come first, because articles link to them.
    for (const [i, r] of todo.entries()) {
      const res = await attempt(() => importLibraryItem(r.kind, r.key, refresh));
      if (!res) return interrupted(() => setProgress(null));
      if (!res.ok) failed.push(r.title);
      setProgress({ n: i + 1, total: todo.length });
    }
    // All articles, not only the new ones: an earlier run may have stopped before this step.
    const links = await attempt(() => linkLibraryArticles(rows.filter((r) => r.kind === "articles").map((r) => r.key)));
    if (!links) return interrupted(() => setProgress(null));
    if (!links.ok) toast.error(t.common.error);
    if (failed.length) toast.error(fmt(l.failed, { n: failed.length, names: failed.slice(0, 5).join(", ") }));
    if (failed.length < todo.length) toast.success(fmt(l.done, { n: todo.length - failed.length }));
    setProgress(null);
    setRefresh(false);
    router.refresh();
  };

  const publish = async () => {
    const failed: string[] = [];
    setConfirming(false);
    setPublished({ n: 0, total: drafts.length });
    // Same order as the import: articles link to destinations.
    for (const [i, r] of drafts.entries()) {
      const res = await attempt(() => setContentFlag(COLLECTION[r.kind], r.id!, "is_published", true));
      if (!res) return interrupted(() => setPublished(null));
      if (!res.ok) failed.push(r.title);
      setPublished({ n: i + 1, total: drafts.length });
    }
    if (failed.length) toast.error(fmt(l.publishFailed, { n: failed.length, names: failed.slice(0, 5).join(", ") }));
    if (failed.length < drafts.length) toast.success(fmt(l.publishDone, { n: drafts.length - failed.length }));
    setPublished(null);
    router.refresh();
  };

  if (!rows.length) return <p className="text-steel">{l.empty}</p>;
  return (
    <div className="space-y-6">
      <Card>
        <Toggle id="library-refresh" label={l.refresh} checked={refresh} onChange={setRefresh} />
        <Button type="button" variant="gold" className="mt-5" disabled={!todo.length || busy} onClick={run}>
          {progress === null ? fmt(l.add, { n: todo.length }) : fmt(l.working, progress)}
        </Button>
        {(drafts.length > 0 || published) && (
          <Button type="button" variant="outline" id="library-publish" className="ms-3 mt-5" disabled={busy} onClick={() => setConfirming(true)}>
            {published === null ? fmt(l.publish, { n: drafts.length }) : fmt(l.publishing, published)}
          </Button>
        )}
      </Card>
      <ConfirmDialog
        open={confirming} title={fmt(l.publish, { n: drafts.length })} text={fmt(l.publishText, { n: drafts.length })}
        confirmLabel={t.cms.list.publish} cancelLabel={t.common.cancel} onCancel={() => setConfirming(false)} onConfirm={publish}
      />
      {(["articles", "destinations", "faq"] as const).map((kind) => {
        const list = rows.filter((r) => r.kind === kind);
        return list.length > 0 && (
          <Card key={kind} title={`${l[kind]} (${list.length})`}>
            <ul className="divide-y divide-ivory/8">
              {list.map((r) => (
                <li key={r.key} className="flex min-h-12 items-center justify-between gap-4 py-2 text-sm">
                  {r.id ? <Link href={`/admin/${kind === "articles" ? "blog" : kind}/${r.id}`} className="min-w-0 hover:underline">{r.title}</Link> : <span className="min-w-0">{r.title}</span>}
                  <Badge tone={r.state === "published" ? "success" : r.state === "draft" ? "gold" : "muted"}>{l[r.state]}</Badge>
                </li>
              ))}
            </ul>
          </Card>
        );
      })}
    </div>
  );
}
