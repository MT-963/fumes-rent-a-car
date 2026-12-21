import "server-only";
import tr from "./dictionaries/tr";
import ar from "./dictionaries/ar";
import en from "./dictionaries/en";
import type { Dictionary } from "./dictionaries/tr";
import type { Locale } from "./config";

const dictionaries: Record<Locale, Dictionary> = { tr, ar, en };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

export type { Dictionary };
