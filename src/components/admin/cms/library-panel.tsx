"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { importLibraryItem, linkLibraryArticles } from "@/app/admin/_actions/library";
import { Button } from "@/components/ui/button";
import { fmt } from "@/lib/i18n/format";
import { useAdmin } from "../admin-context";
import { Badge, Card, Toggle } from "../ui";

type Kind = "destinations" | "articles" | "faq";
export type LibraryRow = { kind: Kind; key: string; title: string; id: string | null; state: "missing" | "draft" | "published" };

export function LibraryPanel({ rows }: { rows: LibraryRow[] }) {
  const { t } = useAdmin();
  const l = t.cms.library;
  const router = useRouter();
  const [refresh, setRefresh] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const todo = rows.filter((r) => r.state === "missing" || (refresh && r.state === "draft"));

  const run = async () => {
    const failed: string[] = [];
    setProgress(0);
    // Destinations come first, because articles link to them.
    for (const [i, r] of todo.entries()) {
      const res = await importLibraryItem(r.kind, r.key, refresh).catch(() => ({ ok: false }));
      if (!res.ok) failed.push(r.title);
      setProgress(i + 1);
    }
    const links = await linkLibraryArticles(todo.filter((r) => r.kind === "articles").map((r) => r.key)).catch(() => ({ ok: false }));
    if (!links.ok) toast.error(t.common.error);
    if (failed.length) toast.error(fmt(l.failed, { n: failed.length, names: failed.slice(0, 5).join(", ") }));
    if (failed.length < todo.length) toast.success(fmt(l.done, { n: todo.length - failed.length }));
    setProgress(null);
    setRefresh(false);
    router.refresh();
  };

  if (!rows.length) return <p className="text-steel">{l.empty}</p>;
  return (
    <div className="space-y-6">
      <Card>
        <Toggle id="library-refresh" label={l.refresh} checked={refresh} onChange={setRefresh} />
        <Button type="button" variant="gold" className="mt-5" disabled={!todo.length || progress !== null} onClick={run}>
          {progress === null ? fmt(l.add, { n: todo.length }) : fmt(l.working, { n: progress, total: todo.length })}
        </Button>
      </Card>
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
