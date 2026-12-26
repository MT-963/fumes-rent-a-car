"use client";
import { useId, useMemo, useRef, useState, type RefObject } from "react";
import { Check, Hotel, MapPin, Plane, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { PLACES, type PlaceType } from "@/lib/inquiry/state";
import { placeLabel } from "@/lib/inquiry/message";
import { Dialog } from "./dialog";
import { DialogHeader } from "./controls";
import { useInquiryConfig } from "./provider";

export const PLACE_ICONS = { tzx: Plane, rzv: Plane, ist: Plane, saw: Plane, hotel: Hotel, other: MapPin } as const;

/** Lower case without accents, so "riza", "Rıza" and "أرتفين / ارتفين" match. */
const plain = (s: string) =>
  s.toLocaleLowerCase("tr").replace(/ı/g, "i").normalize("NFD").replace(/[\u0300-\u036f\u064b-\u0655]/g, "").replace(/ة/g, "ه").replace(/ى/g, "ي").trim();
/** Other spellings travellers use for the same place. */
const ALIASES: Record<PlaceType, string> = {
  tzx: "trabzon airport havalimani tzx طرابزون مطار", rzv: "rize artvin airport havalimani rzv ريزا ريزه ريزي ارتفين مطار",
  ist: "istanbul airport havalimani yeni ist اسطنبول استنبول مطار", saw: "istanbul sabiha gokcen airport havalimani saw اسطنبول استنبول صبيحه غوكشن كوكجن مطار", hotel: "otel hotel فندق", other: "",
};

type Option = { key: string; type: PlaceType; label: string; hint: string; city?: string };
type Props = {
  open: boolean; onClose: () => void; anchor: RefObject<HTMLElement | null>; title: string; end: "pickup" | "return"; value: PlaceType | null;
  /** The airport that is already the other end of the trip. */
  exclude?: PlaceType | null;
  onSelect: (type: PlaceType, city?: string) => void;
};

export function LocationPicker(props: Props) {
  const { t } = useInquiryConfig();
  return (
    <Dialog open={props.open} onClose={props.onClose} anchor={props.anchor} label={props.title} className="md:w-[26rem]">
      <DialogHeader title={props.title} close={t.panel.close} onClose={props.onClose} />
      <Options {...props} />
    </Dialog>
  );
}

function Options({ value, exclude, end, onSelect, onClose }: Props) {
  const { t } = useInquiryConfig();
  const id = useId();
  const list = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const { groups, options } = useMemo(() => {
    const q = plain(query);
    const found = PLACES.filter((p) => p.type !== exclude).filter((p) => !q || plain(`${t.places[p.type]} ${t.placeHints[p.type]} ${ALIASES[p.type]}`).includes(q));
    const items: (Option & { group: string })[] = found.map((p) => ({ key: p.type, type: p.type, label: placeLabel(p.type, t, end), hint: t.placeHints[p.type], group: t.placeGroups[p.group] }));
    // Any other text is a place the customer names. It is confirmed later.
    if (q && !found.some((p) => p.type === "other")) items.push({ key: "typed", type: "other", label: t.place.useTyped.replace("{q}", query.trim()), hint: t.place.otherNote, city: query.trim(), group: t.placeGroups.others });
    return { options: items, groups: [...new Set(items.map((i) => i.group))] };
  }, [query, exclude, end, t]);
  const current = Math.min(active, options.length - 1);

  const choose = (o: Option) => {
    onSelect(o.type, o.city);
    onClose();
  };
  const move = (n: number) => {
    const next = (current + n + options.length) % options.length;
    setActive(next);
    list.current?.querySelectorAll("[role=option]")[next]?.scrollIntoView({ block: "nearest" });
  };

  return (
    <>
      <div className="relative shrink-0 border-b border-coal/10 p-4">
        <Search aria-hidden className="pointer-events-none absolute start-7.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
        <input
          data-autofocus type="text" role="combobox" aria-expanded aria-controls={`${id}-list`} aria-activedescendant={options.length ? `${id}-${current}` : undefined} aria-autocomplete="list"
          aria-label={t.place.searchLabel} placeholder={t.place.searchPlaceholder} value={query} maxLength={60} autoComplete="off" enterKeyHint="done"
          onChange={(e) => { setQuery(e.target.value); setActive(0); }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); move(1); }
            else if (e.key === "ArrowUp") { e.preventDefault(); move(-1); }
            else if (e.key === "Enter") { e.preventDefault(); if (options[current]) choose(options[current]); }
          }}
          className="h-12 w-full rounded-xs border border-coal/20 bg-white ps-10 pe-3 text-base outline-none focus:border-coal"
        />
      </div>
      <div ref={list} id={`${id}-list`} role="listbox" aria-label={t.place.searchLabel} className="overflow-y-auto overscroll-contain pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        {groups.map((g) => (
          <div key={g} role="group" aria-label={g}>
            <p aria-hidden className="px-5 pt-4 pb-1 text-xs font-semibold text-muted">{g}</p>
            {options.map((o, i) => {
              if (o.group !== g) return null;
              const Icon = PLACE_ICONS[o.type];
              const chosen = o.type === value && !o.city;
              return (
                <div key={o.key} id={`${id}-${i}`} role="option" aria-selected={chosen} data-place={o.key} onClick={() => choose(o)} onMouseMove={() => setActive(i)}
                  className={cn("flex min-h-16 cursor-pointer items-center gap-4 px-5 py-2.5", i === current && "bg-soft")}>
                  <Icon aria-hidden className="size-5 shrink-0 stroke-[1.5]" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold break-words"><bdi>{o.label}</bdi></span>
                    <span className="block text-sm text-muted">{o.hint}</span>
                  </span>
                  {chosen && <Check aria-hidden className="size-4 shrink-0" />}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </>
  );
}
