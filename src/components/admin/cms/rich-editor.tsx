"use client";
import { useState, type ReactNode } from "react";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { TableKit } from "@tiptap/extension-table";
import { Bold, Heading2, Heading3, ImagePlus, Italic, Link2, List, ListOrdered, Quote, Redo2, Table, Undo2, Unlink } from "lucide-react";
import { contentImageUrl } from "@/lib/content/images";
import { localeMeta, type Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "../ui";
import { useAdmin } from "../admin-context";
import { MediaPicker } from "./media-library";

const INTERNAL = /^(article|destination|vehicle|page|whatsapp):[a-z0-9-]*$/;
const allowedLink = (url: string) => /^(https?:\/\/|mailto:|tel:)\S+$/i.test(url) || INTERNAL.test(url);

const extensions = [
  StarterKit.configure({
    heading: { levels: [2, 3] },
    codeBlock: false,
    code: false,
    link: { openOnClick: false, autolink: false, protocols: ["article", "destination", "vehicle", "page", "whatsapp"], isAllowedUri: (url) => allowedLink(url) },
  }),
  Image,
  TableKit.configure({ table: { resizable: false } }),
];

type Props = { id: string; value: string; locale: Locale; invalid?: boolean; onChange: (html: string) => void };

export function RichEditor({ id, value, locale, invalid, onChange }: Props) {
  const label = useAdmin().t.cms.rich.label;
  const editor = useEditor({
    extensions,
    content: value,
    immediatelyRender: false,
    editorProps: { attributes: { id, class: "rich-content min-h-80 px-4 py-4 outline-none", lang: locale, dir: localeMeta[locale].dir, role: "textbox", "aria-multiline": "true", "aria-label": label } },
    onUpdate: ({ editor: e }) => onChange(e.isEmpty ? "" : e.getHTML()),
  });
  // The toolbar follows the editor's state, so it can only start once there is an editor.
  return editor ? <EditorFrame editor={editor} invalid={invalid} /> : <div className="min-h-96 border border-coal/15" />;
}

function EditorFrame({ editor, invalid }: { editor: Editor; invalid?: boolean }) {
  const { t } = useAdmin();
  const r = t.cms.rich;
  const [link, setLink] = useState<string | null>(null);
  const [picking, setPicking] = useState(false);
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      h2: e.isActive("heading", { level: 2 }), h3: e.isActive("heading", { level: 3 }), bold: e.isActive("bold"), italic: e.isActive("italic"),
      ul: e.isActive("bulletList"), ol: e.isActive("orderedList"), quote: e.isActive("blockquote"), link: e.isActive("link"), table: e.isActive("table"),
      image: e.isActive("image") ? (e.getAttributes("image") as { alt?: string; title?: string }) : null,
      undo: e.can().undo(), redo: e.can().redo(),
    }),
  });

  const chain = () => editor.chain().focus();
  const tool = (label: string, icon: ReactNode, onClick: () => void, active = false, disabled = false) => (
    <button key={label} type="button" title={label} aria-label={label} aria-pressed={active} disabled={disabled} onClick={onClick}
      className={cn("flex size-9 items-center justify-center rounded-xs text-muted hover:bg-coal/8 hover:text-coal disabled:opacity-30", active && "bg-coal text-white hover:bg-coal hover:text-white")}>
      {icon}
    </button>
  );
  const applyLink = () => {
    const url = (link ?? "").trim();
    if (!allowedLink(url)) return;
    chain().extendMarkRange("link").setLink({ href: url }).run();
    setLink(null);
  };

  return (
    <div className={cn("rounded-xs border border-coal/15 bg-white focus-within:border-gold", invalid && "border-danger")}>
      <div role="toolbar" aria-label={r.label} className="sticky top-16 z-10 flex flex-wrap items-center gap-0.5 border-b border-coal/10 bg-white p-1.5 lg:top-0">
        {tool(r.h2, <Heading2 className="size-4" />, () => chain().toggleHeading({ level: 2 }).run(), s.h2)}
        {tool(r.h3, <Heading3 className="size-4" />, () => chain().toggleHeading({ level: 3 }).run(), s.h3)}
        {tool(r.bold, <Bold className="size-4" />, () => chain().toggleBold().run(), s.bold)}
        {tool(r.italic, <Italic className="size-4" />, () => chain().toggleItalic().run(), s.italic)}
        {tool(r.ul, <List className="size-4" />, () => chain().toggleBulletList().run(), s.ul)}
        {tool(r.ol, <ListOrdered className="size-4" />, () => chain().toggleOrderedList().run(), s.ol)}
        {tool(r.quote, <Quote className="size-4" />, () => chain().toggleBlockquote().run(), s.quote)}
        {tool(r.link, <Link2 className="size-4" />, () => setLink(link === null ? String(editor.getAttributes("link").href ?? "") : null), s.link || link !== null)}
        {s.link && tool(r.unlink, <Unlink className="size-4" />, () => chain().extendMarkRange("link").unsetLink().run())}
        {tool(r.image, <ImagePlus className="size-4" />, () => setPicking(true), Boolean(s.image))}
        {tool(r.table, <Table className="size-4" />, () => chain().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run(), s.table, s.table)}
        <span className="ms-auto flex">
          {tool(r.undo, <Undo2 className="flip-rtl size-4" />, () => chain().undo().run(), false, !s.undo)}
          {tool(r.redo, <Redo2 className="flip-rtl size-4" />, () => chain().redo().run(), false, !s.redo)}
        </span>
        {link !== null && (
          <div className="w-full border-t border-coal/10 p-2">
            <div className="flex gap-2">
              <Input dir="ltr" autoFocus aria-label={r.link} value={link} placeholder="https://" onChange={(e) => setLink(e.target.value)} aria-invalid={link !== "" && !allowedLink(link.trim())}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); applyLink(); } if (e.key === "Escape") setLink(null); }} />
              <Button type="button" variant="night" onClick={applyLink} disabled={!allowedLink(link.trim())}>{r.apply}</Button>
            </div>
            <p className="mt-2 text-xs text-muted">{r.linkHint}</p>
          </div>
        )}
        {s.image && (
          <div className="grid w-full gap-2 border-t border-coal/10 p-2 sm:grid-cols-2">
            <Input aria-label={r.alt} placeholder={r.alt} maxLength={300} value={s.image.alt ?? ""} onChange={(e) => editor.commands.updateAttributes("image", { alt: e.target.value })} />
            <Input aria-label={r.credit} placeholder={r.credit} maxLength={300} value={s.image.title ?? ""} onChange={(e) => editor.commands.updateAttributes("image", { title: e.target.value })} />
          </div>
        )}
        {s.table && (
          <div className="flex w-full flex-wrap gap-x-4 gap-y-1 border-t border-coal/10 p-2 text-xs">
            {([
              [r.addRow, () => chain().addRowAfter().run()], [r.addColumn, () => chain().addColumnAfter().run()],
              [r.deleteRow, () => chain().deleteRow().run()], [r.deleteColumn, () => chain().deleteColumn().run()], [r.deleteTable, () => chain().deleteTable().run()],
            ] as const).map(([label, action]) => <button key={label} type="button" onClick={action} className="min-h-8 text-muted underline-offset-4 hover:text-coal hover:underline">{label}</button>)}
          </div>
        )}
      </div>
      <EditorContent editor={editor} />
      {picking && (
        <MediaPicker onClose={() => setPicking(false)} onPick={(image) => {
          setPicking(false);
          chain().setImage({ src: contentImageUrl(image.path)!, alt: "", ...(image.width ? { width: image.width, height: image.height } : {}) }).run();
        }} />
      )}
    </div>
  );
}
