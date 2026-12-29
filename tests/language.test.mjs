/** Which language opens first: node --experimental-strip-types tests/language.test.mjs */
import { test } from "node:test";
import assert from "node:assert/strict";
import { localeFromHeader } from "../src/lib/i18n/negotiate.ts";

const cases = {
  "Turkish phone": ["tr-TR,tr;q=0.9,en-US;q=0.8,en;q=0.7", "tr"],
  "Saudi phone": ["ar-SA,ar;q=0.9,en;q=0.8", "ar"],
  "Arabic iPhone set to Türkiye": ["ar-TR,ar;q=0.9", "ar"],
  "British phone": ["en-GB,en;q=0.9", "en"],
  "order comes from q, not position": ["en;q=0.4, ar;q=0.9", "ar"],
  "German phone that also reads Turkish": ["de-DE,de;q=0.9,tr;q=0.6", "tr"],
  "Russian phone": ["ru-RU,ru;q=0.9", "en"],
  "a refused language is not used": ["tr;q=0, en;q=0.5", "en"],
  "search engine without the header": [null, null],
  "any language": ["*", null],
  "empty": ["", null],
  "nonsense": [";;,=,q=1", null],
};
for (const [name, [header, expected]] of Object.entries(cases)) test(name, () => assert.equal(localeFromHeader(header), expected));
