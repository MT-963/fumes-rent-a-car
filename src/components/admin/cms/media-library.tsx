"use client";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Copy, LoaderCircle, Trash2, Upload, X } from "lucide-react";
import { deleteMedia, listMedia, type MediaFile } from "@/app/admin/_actions/cms";
import { uploadToStorage, validateImageFile } from "@/lib/admin/image-upload";
import { contentImageUrl } from "@/lib/content/images";
import { STORAGE_BUCKETS } from "@/lib/supabase/env";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "../confirm-dialog";
import { actionErrorMessage, fmt, useAdmin } from "../admin-context";

export type PickedImage = { path: string; width?: number; height?: number };

/** Uploaded content images: a page of its own, and the chooser inside the editors. */
export function MediaLibrary({ onPick }: { onPick?: (image: PickedImage) => void }) {
  const { t } = useAdmin();
  const m = t.cms.media;
  const input = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<MediaFile[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [removing, setRemoving] = useState<string | null>(null);

  const fail = useCallback((code: string) => toast.error(actionErrorMessage(t, code)), [t]);
  const load = useCallback(async () => {
    const res = await listMedia();
    if (res.ok) setFiles(res.data!);
    else fail(res.error);
  }, [fail]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loads the list from the server once
    load();
  }, [load]);

  const upload = async (list: FileList | null) => {
    const chosen = [...(list ?? [])];
    if (!chosen.length) return;
    setBusy(true);
    try {
      let last: PickedImage | null = null;
      for (const file of chosen) {
        const problem = validateImageFile(file);
        if (problem) {
          toast.error(fmt(t.images[problem.kind], { file: problem.file }));
          continue;
        }
        last = await uploadToStorage(STORAGE_BUCKETS.assets, "content", file, { maxSize: 2200 });
      }
      if (last && onPick) return onPick(last);
      if (last) toast.success(m.uploaded);
      await load();
    } catch (e) {
      console.error(e);
      fail("db");
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    setBusy(true);
    const res = await deleteMedia(removing!);
    setBusy(false);
    setRemoving(null);
    if (!res.ok) return fail(res.error);
    toast.success(t.images.deleted);
    load();
  };

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Button type="button" variant="dark" disabled={busy} onClick={() => input.current?.click()}>
          {busy ? <LoaderCircle className="size-4 animate-spin" /> : <Upload className="size-4" />} {m.upload}
        </Button>
        <span className="text-xs text-steel">{t.images.formats}</span>
        <input ref={input} type="file" multiple={!onPick} hidden accept="image/jpeg,image/png,image/webp,image/avif" data-media-input
          onChange={(e) => { upload(e.target.files); e.target.value = ""; }} />
      </div>
      {files === null ? (
        <p className="text-sm text-steel">{t.common.loading}</p>
      ) : !files.length ? (
        <p className="border border-dashed border-ivory/15 p-12 text-center text-steel">{m.empty}</p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {files.map((f) => {
            const url = contentImageUrl(f.path)!;
            const image = <Image src={url} alt="" fill sizes="256px" className="object-cover" />;
            return (
              <li key={f.path} className="border border-ivory/10 bg-graphite">
                {onPick ? (
                  <button type="button" onClick={() => onPick({ path: f.path })} aria-label={`${m.choose}: ${f.path}`} className="relative block aspect-[4/3] w-full overflow-hidden hover:opacity-80">{image}</button>
                ) : (
                  <a href={url} target="_blank" rel="noopener" className="relative block aspect-[4/3] overflow-hidden">{image}</a>
                )}
                {!onPick && (
                  <div className="flex items-center justify-between px-2 py-1 text-xs text-steel">
                    <span dir="ltr">{Math.round(f.size / 1024)} KB</span>
                    <span className="flex">
                      <button type="button" className="flex size-9 items-center justify-center hover:text-ivory" aria-label={m.copy} title={m.copy} onClick={() => navigator.clipboard.writeText(url).then(() => toast.success(m.copied))}><Copy className="size-4" /></button>
                      <button type="button" className="flex size-9 items-center justify-center hover:text-danger" aria-label={t.images.delete} title={t.images.delete} onClick={() => setRemoving(f.path)}><Trash2 className="size-4" /></button>
                    </span>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <ConfirmDialog open={removing !== null} title={m.deleteTitle} text={m.deleteText} confirmLabel={t.common.delete} cancelLabel={t.common.cancel} busy={busy} busyLabel={t.common.deleting} onConfirm={remove} onCancel={() => setRemoving(null)} />
    </div>
  );
}

/** Modal image chooser. Mounted only while open. */
export function MediaPicker({ onPick, onClose }: { onPick: (image: PickedImage) => void; onClose: () => void }) {
  const { t } = useAdmin();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => ref.current?.showModal(), []);
  return (
    <dialog ref={ref} onCancel={onClose} aria-label={t.cms.media.choose} className="m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-5xl overflow-y-auto rounded-sm bg-ink p-5 text-ivory backdrop:bg-ink/70 md:p-7">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-lg font-semibold">{t.cms.media.choose}</h2>
        <button type="button" onClick={onClose} aria-label={t.common.close} className="flex size-10 items-center justify-center"><X className="size-5" /></button>
      </div>
      <MediaLibrary onPick={onPick} />
    </dialog>
  );
}
