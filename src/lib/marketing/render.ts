"use client";
import { FORMATS, type Design } from "./types";

/** Official palette (brand rules v1.0). */
const C = { midnight: "#0b0b0d", graphite: "#191a1e", gold: "#c6a46a", ivory: "#f4f1ea" };
const alpha = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

const WHATSAPP_PATH =
  "M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.31l-.34-.2-3.56.93.95-3.47-.22-.36a9.4 9.4 0 0 1-1.44-5.01c0-5.2 4.23-9.43 9.43-9.43 2.52 0 4.89.98 6.67 2.77a9.37 9.37 0 0 1 2.76 6.67c0 5.2-4.23 9.43-9.44 9.43m8.03-17.46A11.3 11.3 0 0 0 12.05.7C5.79.7.7 5.79.7 12.05c0 2 .52 3.95 1.52 5.67L.6 23.3l5.72-1.5a11.3 11.3 0 0 0 5.42 1.38h.01c6.26 0 11.35-5.09 11.35-11.35 0-3.03-1.18-5.88-3.32-8.02";

export type RenderInput = {
  design: Design;
  vehicleName: string | null;
  specs: { label: string; value: string }[];
  phone: string;
  logo: HTMLImageElement;
  photo: HTMLImageElement | null;
};

type Ctx = CanvasRenderingContext2D;
type FontKind = "display" | "text" | "strong";

const M = 72;

/** Brand families as next/font registered them on the page. */
function families() {
  const css = getComputedStyle(document.documentElement);
  const v = (name: string) => css.getPropertyValue(name).trim();
  return {
    display: `${v("--font-archivo")}, ${v("--font-alexandria")}, Arial, sans-serif`,
    text: `${v("--font-manrope")}, ${v("--font-plex-arabic")}, Arial, sans-serif`,
  };
}

function fontSpec(kind: FontKind, size: number, rtl: boolean) {
  const f = families();
  if (kind === "display") return `${rtl ? 400 : 500} ${size}px ${f.display}`;
  return `${kind === "strong" ? 600 : 400} ${size}px ${f.text}`;
}

/** Canvas does not wait for web fonts, so load every glyph range used first. */
export async function loadDesignFonts(sample: string, rtl: boolean) {
  const text = `${sample} Aa0 ğüşıöçİ ابت`;
  await Promise.all((["display", "text", "strong"] as const).map((k) => document.fonts.load(fontSpec(k, 40, rtl), text)));
  await document.fonts.ready;
}

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous"; // required to export the canvas
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Image failed to load: ${src}`));
    img.src = src;
  });
}

function setFont(ctx: Ctx, kind: FontKind, size: number, rtl: boolean) {
  ctx.font = fontSpec(kind, size, rtl);
  if ("fontStretch" in ctx) ctx.fontStretch = kind === "display" ? "expanded" : "normal";
}

function wrap(ctx: Ctx, text: string, width: number): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split("\n")) {
    let line = "";
    for (const word of paragraph.trim().split(/\s+/)) {
      const next = line ? `${line} ${word}` : word;
      if (line && ctx.measureText(next).width > width) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    lines.push(line);
  }
  return lines;
}

type Block = { height: number; draw: (y: number) => void };

export function renderDesign(canvas: HTMLCanvasElement, input: RenderInput) {
  const { design: d, logo, photo, phone, vehicleName } = input;
  const { width: W, height: H, safeTop, safeBottom } = FORMATS[d.format];
  const rtl = d.locale === "ar";
  const ivoryBg = d.layout === "offer";
  const bg = ivoryBg ? C.ivory : C.midnight;
  const fg = ivoryBg ? C.midnight : C.ivory;
  const muted = alpha(fg, 0.72);
  const inner = W - 2 * M;
  const startX = rtl ? W - M : M;

  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.direction = rtl ? "rtl" : "ltr";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const textBlock = (text: string, kind: FontKind, size: number, color: string, leading: number, width = inner): Block => {
    setFont(ctx, kind, size, rtl);
    const lines = wrap(ctx, text, width);
    const lh = size * leading;
    return {
      height: lines.length * lh,
      draw: (y) => {
        setFont(ctx, kind, size, rtl);
        ctx.fillStyle = color;
        ctx.textAlign = "start";
        lines.forEach((l, i) => ctx.fillText(l, startX, y + i * lh + lh / 2 + size * 0.34));
      },
    };
  };

  /** Largest size at which the headline fits in `maxLines` and no word overflows. */
  const headline = (max: number, min: number, maxLines: number): Block => {
    let size = max;
    for (; size > min; size -= 2) {
      setFont(ctx, "display", size, rtl);
      const lines = wrap(ctx, d.headline, inner);
      if (lines.length <= maxLines && lines.every((l) => ctx.measureText(l).width <= inner)) break;
    }
    return textBlock(d.headline, "display", size, fg, rtl ? 1.35 : 1.12);
  };

  const gap = (height: number): Block => ({ height, draw: () => {} });
  const stackHeight = (blocks: Block[]) => blocks.reduce((s, b) => s + b.height, 0);
  const drawStack = (blocks: Block[], y: number) => {
    for (const b of blocks) {
      b.draw(y);
      y += b.height;
    }
  };

  const drawLogo = (width: number, y: number) => {
    // Always the original file at its own proportions.
    ctx.drawImage(logo, rtl ? W - M - width : M, y, width, (width * logo.naturalHeight) / logo.naturalWidth);
  };

  const drawPhoto = (x: number, y: number, w: number, h: number) => {
    if (!photo) {
      ctx.fillStyle = C.graphite;
      ctx.fillRect(x, y, w, h);
      return;
    }
    const scale = Math.max(w / photo.naturalWidth, h / photo.naturalHeight) * d.zoom;
    const sw = w / scale;
    const sh = h / scale;
    ctx.drawImage(photo, (photo.naturalWidth - sw) * (d.focusX / 100), (photo.naturalHeight - sh) * (d.focusY / 100), sw, sh, x, y, w, h);
  };

  const fade = (y0: number, y1: number, a0: number, a1: number) => {
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      const eased = t * t * (3 - 2 * t);
      g.addColorStop(t, alpha(C.midnight, a0 + (a1 - a0) * eased));
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, Math.min(y0, y1), W, Math.abs(y1 - y0));
  };

  const lightLine = (y: number, width = 120) => {
    ctx.fillStyle = C.gold;
    ctx.fillRect(rtl ? W - M - width : M, y, width, 4);
  };

  const ctaBlock: Block = {
    height: 96,
    draw: (y) => {
      const icon = 52;
      ctx.save();
      ctx.translate(rtl ? W - M - icon : M, y + (96 - icon) / 2);
      ctx.scale(icon / 24, icon / 24);
      ctx.fillStyle = fg;
      ctx.fill(new Path2D(WHATSAPP_PATH));
      ctx.restore();
      const x = rtl ? startX - icon - 24 : startX + icon + 24;
      ctx.textAlign = "start";
      setFont(ctx, "strong", 30, rtl);
      ctx.fillStyle = muted;
      ctx.fillText(d.cta, x, y + 36);
      // The number always reads left to right.
      ctx.direction = "ltr";
      ctx.textAlign = rtl ? "right" : "left";
      setFont(ctx, "strong", 38, false);
      ctx.fillStyle = fg;
      ctx.fillText(phone, x, y + 84);
      ctx.direction = rtl ? "rtl" : "ltr";
    },
  };

  const specGrid = (): Block => {
    const items = input.specs.slice(0, 6);
    const rowH = 104;
    const colW = (inner - 48) / 2;
    return {
      height: Math.ceil(items.length / 2) * rowH,
      draw: (y) => {
        items.forEach((s, i) => {
          const col = i % 2;
          const x = rtl ? W - M - col * (colW + 48) : M + col * (colW + 48);
          const top = y + Math.floor(i / 2) * rowH;
          ctx.fillStyle = alpha(fg, 0.16);
          ctx.fillRect(rtl ? x - colW : x, top, colW, 2);
          ctx.textAlign = "start";
          setFont(ctx, "text", 25, rtl);
          ctx.fillStyle = muted;
          ctx.fillText(s.label, x, top + 40);
          setFont(ctx, "strong", 33, rtl);
          ctx.fillStyle = fg;
          ctx.fillText(s.value, x, top + 82);
        });
      },
    };
  };

  const specLine = () => {
    const values = input.specs.map((s) => s.value).slice(0, 4);
    return d.showSpecs && values.length ? [gap(20), textBlock(values.join("  ·  "), "strong", 30, fg, 1.45)] : [];
  };
  const name = (size: number) => (vehicleName ? [textBlock(vehicleName, "strong", size, muted, 1.3), gap(14)] : []);
  const body = () => (d.text.trim() ? [gap(20), textBlock(d.text, "text", 34, muted, rtl ? 1.7 : 1.45)] : []);

  const tall = H > 1500;
  const short = H < 1200;
  const bottom = H - safeBottom;
  const logoW = tall ? 230 : 190;
  const logoH = (logoW * logo.naturalHeight) / logo.naturalWidth;

  switch (d.layout) {
    case "showcase": {
      const stack = [...name(32), headline(tall ? 88 : 76, 44, 3), ...body(), ...specLine(), gap(40), ctaBlock];
      const top = bottom - stackHeight(stack);
      const photoTop = tall ? safeTop + logoH + 40 : 0;
      const photoBottom = top - 8;
      drawPhoto(0, photoTop, W, photoBottom - photoTop);
      if (tall) fade(photoTop - 1, photoTop + 160, 1, 0);
      else fade(0, logoH + 150, 0.88, 0);
      fade(photoBottom - 150, photoBottom + 1, 0, 1);
      lightLine(top - 28);
      drawStack(stack, top);
      drawLogo(logoW, tall ? safeTop : 48);
      break;
    }
    case "editorial": {
      const head = [gap(logoH + 48), ...name(32), headline(tall ? 96 : short ? 64 : 82, 44, 3), ...(short ? [] : body())];
      const y = safeTop;
      const headBottom = y + stackHeight(head);
      const foot = [...specLine(), gap(24), ctaBlock];
      const footTop = bottom - stackHeight(foot);
      drawPhoto(0, headBottom + 44, W, footTop - headBottom - 76);
      lightLine(headBottom + 42, W - 2 * M);
      drawStack(head, y);
      drawLogo(logoW, y);
      drawStack(foot, footTop);
      break;
    }
    case "specs": {
      const stack = [headline(tall ? 80 : short ? 56 : 68, 40, 2), ...(short ? [] : body()), gap(32), specGrid(), gap(28), ctaBlock];
      const top = bottom - stackHeight(stack);
      const photoTop = tall ? safeTop + logoH + 40 : 0;
      drawPhoto(0, photoTop, W, top - 48 - photoTop);
      if (!tall) fade(0, logoH + 130, 0.88, 0);
      lightLine(top - 26);
      drawStack(stack, top);
      drawLogo(logoW, tall ? safeTop : 48);
      break;
    }
    case "inquiry": {
      // Horizon field: spacing grows by 1.35 from the horizon down.
      let y = H * 0.5;
      let step = 10;
      ctx.fillStyle = alpha(C.ivory, 0.08);
      while (y < H) {
        ctx.fillRect(0, y, W, 2);
        y += step;
        step *= 1.35;
      }
      drawLogo(tall ? 300 : 240, safeTop);
      const stack = [...name(34), headline(tall ? 104 : 88, 48, 4), ...body(), ...specLine()];
      const area = [safeTop + (tall ? 174 : 139) + 40, bottom - 96 - 60];
      const top = Math.max(area[0], (area[0] + area[1] - stackHeight(stack)) / 2);
      lightLine(top - 30);
      drawStack(stack, top);
      ctaBlock.draw(bottom - 96);
      break;
    }
    case "offer": {
      drawLogo(logoW, safeTop);
      const stack = [...name(32), headline(tall ? 92 : 78, 44, 3), ...body(), ...specLine(), gap(36), ctaBlock];
      const top = bottom - stackHeight(stack);
      const photoTop = safeTop + logoH + 40;
      drawPhoto(0, photoTop, W, top - 48 - photoTop);
      drawStack(stack, top);
      break;
    }
  }
}
