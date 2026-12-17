export const locales = ["en", "sw", "fr"] as const;

export type Locale = (typeof locales)[number];

export const localeOptions: { code: Locale; label: string }[] = [
  { code: "en", label: "EN" },
  { code: "sw", label: "SW" },
  { code: "fr", label: "FR" },
];

export function isLocale(value: string): value is Locale {
  return locales.some((locale) => locale === value);
}
