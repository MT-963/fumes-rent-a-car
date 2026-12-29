import { Alexandria, Archivo, IBM_Plex_Sans_Arabic, Manrope } from "next/font/google";

/**
 * Brand typefaces. Every language uses the same stack: Latin letters come from
 * the first family, Arabic letters from the second.
 * adjustFontFallback is off because the generated Arial fallback contains
 * Arabic letters and would replace the Arabic fonts.
 */
const archivo = Archivo({ subsets: ["latin", "latin-ext"], axes: ["wdth"], variable: "--font-archivo", display: "swap", adjustFontFallback: false });
const alexandria = Alexandria({ subsets: ["arabic"], variable: "--font-alexandria", display: "swap", preload: false, adjustFontFallback: false });
const manrope = Manrope({ subsets: ["latin", "latin-ext"], variable: "--font-manrope", display: "swap", adjustFontFallback: false });
const plexArabic = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "600"], variable: "--font-plex-arabic", display: "swap", preload: false, adjustFontFallback: false });

export const fontVariables = [archivo, alexandria, manrope, plexArabic].map((f) => f.variable).join(" ");
