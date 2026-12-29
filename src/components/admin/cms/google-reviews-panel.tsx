"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { LoaderCircle, RefreshCw } from "lucide-react";
import { chooseGoogleLocation, disconnectGoogle, saveGoogleKeys, startGoogleSignIn, syncGoogleReviews } from "@/app/admin/_actions/google-reviews";
import type { ActionResult } from "@/lib/admin/auth";
import type { GoogleReviewsStatus } from "@/lib/admin/google-reviews";
import { formatDateTime } from "@/lib/i18n/format";
import { Button } from "@/components/ui/button";
import { Badge, Card, Field, Input } from "../ui";
import { ConfirmDialog } from "../confirm-dialog";
import { actionErrorMessage, fmt, useAdmin } from "../admin-context";

/** The connection that brings the Google score and reviews into the database every night. */
export function GoogleReviewsPanel({ status: s, redirectUri, notice }: { status: GoogleReviewsStatus; redirectUri: string; notice: "cancelled" | "failed" | null }) {
  const { t, locale } = useAdmin();
  const g = t.cms.google;
  const router = useRouter();
  const [pending, start] = useTransition();
  const [keys, setKeys] = useState({ id: s.clientId ?? "", secret: "" });
  const [editing, setEditing] = useState(!s.clientId);
  const [leaving, setLeaving] = useState(false);

  const run = (fn: () => Promise<ActionResult>, message: string, after?: () => void) =>
    start(async () => {
      const res = await fn();
      if (res.ok) {
        toast.success(message);
        after?.();
        router.refresh();
      } else toast.error(actionErrorMessage(t, res.error));
    });
  const signIn = () =>
    start(async () => {
      const res = await startGoogleSignIn();
      if (res.ok && res.data) window.location.assign(res.data.url);
      else if (!res.ok) toast.error(actionErrorMessage(t, res.error));
    });
  const problem = s.error ? (g.errors[s.error as keyof typeof g.errors] ?? g.errors.google) : notice ? g[notice] : null;
  const choices = s.connected && !s.location ? s.locations : [];

  return (
    <Card id="google-reviews" title={g.title} description={g.hint} className="mb-8">
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3 text-sm">
          <Badge tone={s.connected ? (s.error ? "gold" : "success") : "muted"}>{s.connected ? g.connected : g.notConnected}</Badge>
          {s.location && <bdi className="font-semibold">{s.location}</bdi>}
          {s.connected && <span className="text-steel">{s.lastOkAt ? fmt(g.lastUpdate, { date: formatDateTime(s.lastOkAt, locale) }) : g.never}</span>}
          <span className="flex flex-wrap gap-2 sm:ms-auto">
            {s.connected && (
              <Button type="button" size="sm" disabled={pending} onClick={() => run(syncGoogleReviews, g.updated)}>
                {pending ? <LoaderCircle className="size-4 animate-spin" /> : <RefreshCw className="size-4" />} {g.update}
              </Button>
            )}
            {s.clientId && (!s.connected || s.error === "reconnect") && <Button type="button" size="sm" disabled={pending} onClick={signIn}>{g.connect}</Button>}
            {s.connected && <Button type="button" size="sm" variant="outline" disabled={pending} onClick={() => setLeaving(true)}>{g.disconnect}</Button>}
            {s.clientId && !s.connected && <Button type="button" size="sm" variant="outline" aria-expanded={editing} onClick={() => setEditing(!editing)}>{g.changeKeys}</Button>}
          </span>
        </div>
        {problem && <p role="alert" className="border border-gold/50 p-4 text-sm leading-relaxed">{problem}</p>}

        {choices.length > 0 && (
          <div>
            <p className="mb-2 text-sm font-medium">{g.choose}</p>
            <ul className="flex flex-wrap gap-2">
              {choices.map((l) => <li key={l.name}><Button type="button" size="sm" variant="outline" disabled={pending} onClick={() => run(() => chooseGoogleLocation(l.name), g.updated)}><bdi>{l.title}</bdi></Button></li>)}
            </ul>
          </div>
        )}

        {editing && !s.connected && (
          <form className="grid gap-5 border-t border-ivory/8 pt-5 sm:grid-cols-2"
            onSubmit={(e) => {
              e.preventDefault();
              run(() => saveGoogleKeys(keys.id, keys.secret), t.common.saved, () => {
                setKeys({ ...keys, secret: "" });
                setEditing(false);
              });
            }}>
            <Field label={g.redirect} htmlFor="google-redirect" hint={g.redirectHint} className="sm:col-span-2">
              <Input id="google-redirect" dir="ltr" readOnly value={redirectUri} onFocus={(e) => e.target.select()} />
            </Field>
            <Field label="Client ID" htmlFor="google-client-id">
              <Input id="google-client-id" dir="ltr" autoComplete="off" required placeholder="….apps.googleusercontent.com" value={keys.id} onChange={(e) => setKeys({ ...keys, id: e.target.value })} />
            </Field>
            <Field label="Client secret" htmlFor="google-client-secret" hint={g.secretHint}>
              <Input id="google-client-secret" type="password" dir="ltr" autoComplete="off" required value={keys.secret} onChange={(e) => setKeys({ ...keys, secret: e.target.value })} />
            </Field>
            <div className="sm:col-span-2"><Button type="submit" variant="dark" disabled={pending}>{t.common.save}</Button></div>
          </form>
        )}
      </div>
      <ConfirmDialog open={leaving} title={g.disconnect} text={g.disconnectText} confirmLabel={g.disconnect} cancelLabel={t.common.cancel} busy={pending}
        onCancel={() => setLeaving(false)} onConfirm={() => run(disconnectGoogle, g.disconnected, () => setLeaving(false))} />
    </Card>
  );
}
