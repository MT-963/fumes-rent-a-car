"use client";
import Image from "next/image";
import { useRef, useState, useTransition, type DragEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ChevronLeft, ChevronRight, ImagePlus, LoaderCircle, Star, Trash2 } from "lucide-react";
import { deleteVehicleImage, registerVehicleImages, reorderImages, setPrimaryImage } from "@/app/admin/_actions/images";
import { uploadToStorage, validateImageFile } from "@/lib/admin/image-upload";
import { STORAGE_BUCKETS } from "@/lib/supabase/env";
import { cn } from "@/lib/utils";
import { ConfirmDialog } from "./confirm-dialog";
import { actionErrorMessage, fmt, useAdmin } from "./admin-context";

export type ManagedImage = { id: string; url: string; isPrimary: boolean };

/** Upload helper shared with the "new vehicle" form. Returns the number uploaded. */
export async function uploadVehicleFiles(vehicleId: string, files: File[]) {
  const uploaded: { path: string; width: number; height: number }[] = [];
  for (const file of files) {
    uploaded.push(await uploadToStorage(STORAGE_BUCKETS.vehicles, `vehicles/${vehicleId}`, file));
  }
  const res = await registerVehicleImages(vehicleId, uploaded);
  if (!res.ok) throw new Error(res.error);
  return uploaded.length;
}

export function DropZone({ onFiles, busy, label }: { onFiles: (files: File[]) => void; busy?: boolean; label?: string }) {
  const { t } = useAdmin();
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    if (!busy) onFiles(Array.from(e.dataTransfer.files));
  };
  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={onDrop}
      className={cn(
        "flex flex-col items-center justify-center rounded-sm border-2 border-dashed px-6 py-8 text-center transition-colors",
        over ? "border-gold bg-gold/5" : "border-ivory/15",
      )}
    >
      {busy ? <LoaderCircle className="size-7 animate-spin text-steel" /> : <ImagePlus className="size-7 stroke-[1.4] text-steel" />}
      <p className="mt-3 text-sm font-medium">{label ?? t.images.dropHint}</p>
      <p className="mt-1 text-xs text-steel">{t.images.formats}</p>
      <button type="button" disabled={busy} onClick={() => input.current?.click()}
        className="mt-4 inline-flex h-10 items-center rounded-xs bg-ivory px-4 text-sm font-semibold text-ink disabled:opacity-50">
        {t.images.upload}
      </button>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple hidden
        onChange={(e) => { onFiles(Array.from(e.target.files ?? [])); e.target.value = ""; }} />
    </div>
  );
}

export function filterValidFiles(files: File[], t: ReturnType<typeof useAdmin>["t"]) {
  const valid: File[] = [];
  for (const f of files) {
    const problem = validateImageFile(f);
    if (problem) toast.error(fmt(t.images[problem.kind], { file: problem.file }));
    else valid.push(f);
  }
  return valid;
}

export function ImageManager({ vehicleId, images }: { vehicleId: string; images: ManagedImage[] }) {
  const { t } = useAdmin();
  const router = useRouter();
  const [uploading, setUploading] = useState(0);
  const [pending, start] = useTransition();
  const [toDelete, setToDelete] = useState<string | null>(null);

  const onFiles = async (files: File[]) => {
    const valid = filterValidFiles(files, t);
    if (!valid.length) return;
    setUploading(valid.length);
    const toastId = toast.loading(fmt(t.images.uploading, { n: valid.length }));
    try {
      const n = await uploadVehicleFiles(vehicleId, valid);
      toast.success(fmt(t.images.uploaded, { n }), { id: toastId });
      router.refresh();
    } catch (e) {
      console.error(e);
      toast.error(t.common.error, { id: toastId });
    } finally {
      setUploading(0);
    }
  };

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, success: string) =>
    start(async () => {
      const res = await fn();
      if (res.ok) { toast.success(success); router.refresh(); }
      else toast.error(actionErrorMessage(t, res.error ?? ""));
    });

  const move = (index: number, delta: number) => {
    const ids = images.map((i) => i.id);
    const j = index + delta;
    if (j < 0 || j >= ids.length) return;
    [ids[index], ids[j]] = [ids[j], ids[index]];
    run(() => reorderImages(vehicleId, ids), t.vehicles.reordered);
  };

  return (
    <div className="space-y-5">
      {images.length > 0 ? (
        <ul className={cn("grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4", pending && "opacity-60")}>
          {images.map((img, i) => (
            <li key={img.id} className={cn("group relative overflow-hidden rounded-xs border bg-graphite", img.isPrimary ? "border-gold ring-2 ring-gold/40" : "border-ivory/10")}>
              <div className="relative aspect-[4/3]">
                <Image src={img.url} alt="" fill sizes="240px" className="object-cover" />
              </div>
              {img.isPrimary && (
                <span className="absolute start-2 top-2 inline-flex items-center gap-1 rounded-full bg-gold px-2 py-0.5 text-[0.68rem] font-semibold text-ink">
                  <Star className="size-3 fill-ink" /> {t.images.primary}
                </span>
              )}
              <div className="flex items-center justify-between gap-1 bg-graphite p-1.5">
                <div className="flex">
                  <button type="button" disabled={i === 0} onClick={() => move(i, -1)} aria-label={t.images.moveBack} title={t.images.moveBack}
                    className="flex size-8 items-center justify-center rounded-xs hover:bg-ivory/5 disabled:opacity-30"><ChevronLeft className="flip-rtl size-4" /></button>
                  <button type="button" disabled={i === images.length - 1} onClick={() => move(i, 1)} aria-label={t.images.moveForward} title={t.images.moveForward}
                    className="flex size-8 items-center justify-center rounded-xs hover:bg-ivory/5 disabled:opacity-30"><ChevronRight className="flip-rtl size-4" /></button>
                </div>
                <div className="flex">
                  {!img.isPrimary && (
                    <button type="button" onClick={() => run(() => setPrimaryImage(img.id), t.images.primarySet)} aria-label={t.images.makePrimary} title={t.images.makePrimary}
                      className="flex size-8 items-center justify-center rounded-xs hover:bg-ivory/5"><Star className="size-4" /></button>
                  )}
                  <button type="button" onClick={() => setToDelete(img.id)} aria-label={t.images.delete} title={t.images.delete}
                    className="flex size-8 items-center justify-center rounded-xs text-danger hover:bg-danger/10"><Trash2 className="size-4" /></button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-steel">{t.images.empty}</p>
      )}
      <DropZone onFiles={onFiles} busy={uploading > 0} />
      <ConfirmDialog
        open={toDelete !== null}
        title={t.images.deleteTitle}
        text={t.images.deleteText}
        confirmLabel={t.common.delete}
        cancelLabel={t.common.cancel}
        busy={pending}
        busyLabel={t.common.deleting}
        onCancel={() => setToDelete(null)}
        onConfirm={() => {
          const id = toDelete!;
          start(async () => {
            const res = await deleteVehicleImage(id);
            setToDelete(null);
            if (res.ok) { toast.success(t.images.deleted); router.refresh(); }
            else toast.error(actionErrorMessage(t, res.error));
          });
        }}
      />
    </div>
  );
}
