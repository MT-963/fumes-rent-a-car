"use client";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { saveSetting } from "@/app/admin/_actions/content";
import { Toggle } from "../ui";
import { actionErrorMessage, useAdmin } from "../admin-context";

export function AnalyticsSwitch({ enabled }: { enabled: boolean }) {
  const { t } = useAdmin();
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <div className={pending ? "pointer-events-none opacity-60" : ""}>
      <Toggle id="analytics-enabled" label={t.cms.analytics.toggle} hint={t.cms.analytics.toggleHint} checked={enabled} onChange={(value) => start(async () => {
        const res = await saveSetting("analytics", { enabled: value });
        if (!res.ok) return void toast.error(actionErrorMessage(t, res.error));
        toast.success(t.settings.saved);
        router.refresh();
      })} />
    </div>
  );
}
