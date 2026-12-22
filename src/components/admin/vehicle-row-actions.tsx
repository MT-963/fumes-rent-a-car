"use client";
import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Star, Trash2 } from "lucide-react";
import { deleteVehicle, moveVehicle, setVehicleFlag } from "@/app/admin/_actions/vehicles";
import { cn } from "@/lib/utils";
import { ConfirmDialog } from "./confirm-dialog";
import { actionErrorMessage, fmt, useAdmin } from "./admin-context";

type Props = { id: string; name: string; isActive: boolean; isFeatured: boolean; canMoveUp: boolean; canMoveDown: boolean };

const iconBtn = "flex size-9 items-center justify-center rounded-xs text-steel transition-colors hover:bg-ivory/5 hover:text-ivory disabled:opacity-30";

export function VehicleRowActions({ id, name, isActive, isFeatured, canMoveUp, canMoveDown }: Props) {
  const { t } = useAdmin();
  const router = useRouter();
  const [pending, start] = useTransition();
  const [confirm, setConfirm] = useState(false);

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, success: string) =>
    start(async () => {
      const res = await fn();
      if (res.ok) {
        toast.success(success);
        router.refresh();
      } else toast.error(actionErrorMessage(t, res.error ?? ""));
    });

  return (
    <div className={cn("flex items-center justify-end gap-0.5", pending && "pointer-events-none opacity-50")}>
      <button type="button" className={iconBtn} title={t.vehicles.moveUp} aria-label={t.vehicles.moveUp} disabled={!canMoveUp}
        onClick={() => run(() => moveVehicle(id, "up"), t.vehicles.reordered)}>
        <ArrowUp className="size-4" />
      </button>
      <button type="button" className={iconBtn} title={t.vehicles.moveDown} aria-label={t.vehicles.moveDown} disabled={!canMoveDown}
        onClick={() => run(() => moveVehicle(id, "down"), t.vehicles.reordered)}>
        <ArrowDown className="size-4" />
      </button>
      <button type="button" className={iconBtn} title={t.vehicles.toggleActive} aria-label={t.vehicles.toggleActive} aria-pressed={isActive}
        onClick={() => run(() => setVehicleFlag(id, "is_active", !isActive), isActive ? t.vehicles.deactivated : t.vehicles.activated)}>
        {isActive ? <Eye className="size-4 text-success" /> : <EyeOff className="size-4" />}
      </button>
      <button type="button" className={iconBtn} title={t.vehicles.toggleFeatured} aria-label={t.vehicles.toggleFeatured} aria-pressed={isFeatured}
        onClick={() => run(() => setVehicleFlag(id, "is_featured", !isFeatured), isFeatured ? t.vehicles.featuredOff : t.vehicles.featuredOn)}>
        <Star className={cn("size-4", isFeatured && "fill-gold text-gold")} />
      </button>
      <Link href={`/admin/vehicles/${id}`} className={iconBtn} title={t.common.edit} aria-label={t.common.edit}>
        <Pencil className="size-4" />
      </Link>
      <button type="button" className={cn(iconBtn, "hover:bg-danger/10 hover:text-danger")} title={t.common.delete} aria-label={t.common.delete}
        onClick={() => setConfirm(true)}>
        <Trash2 className="size-4" />
      </button>
      <ConfirmDialog
        open={confirm}
        title={t.vehicles.deleteTitle}
        text={fmt(t.vehicles.deleteText, { vehicle: name })}
        confirmLabel={t.common.delete}
        cancelLabel={t.common.cancel}
        busy={pending}
        busyLabel={t.common.deleting}
        onCancel={() => setConfirm(false)}
        onConfirm={() =>
          start(async () => {
            const res = await deleteVehicle(id);
            setConfirm(false);
            if (res.ok) {
              toast.success(t.vehicles.deleted);
              router.refresh();
            } else toast.error(actionErrorMessage(t, res.error));
          })
        }
      />
    </div>
  );
}
