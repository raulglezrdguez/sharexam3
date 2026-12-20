import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { getLocales } from "react-native-localize";
import { appStorage } from "../storage/mmkv";

import en from "./locales/en.json";
import es from "./locales/es.json";
import it from "./locales/it.json";
import fr from "./locales/fr.json";
import de from "./locales/de.json";
import pt from "./locales/pt.json";

export const SUPPORTED_LANGUAGES = [
  "es",
  "en",
  "it",
  "fr",
  "de",
  "pt",
] as const;
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

export const LANGUAGE_LABELS: Record<
  SupportedLanguage,
  { native: string; flag: string }
> = {
  es: { native: "Español", flag: "🇪🇸" },
  en: { native: "English", flag: "🇬🇧" },
  it: { native: "Italiano", flag: "🇮🇹" },
  fr: { native: "Français", flag: "🇫🇷" },
  de: { native: "Deutsch", flag: "🇩🇪" },
  pt: { native: "Português", flag: "🇵🇹" },
};

export function isSupportedLanguage(
  lang?: string | null,
): lang is SupportedLanguage {
  if (!lang) return false;
  const base = lang.toLowerCase().split("-")[0];
  return (SUPPORTED_LANGUAGES as readonly string[]).includes(base);
}

function getPersistedLanguage(): SupportedLanguage | null {
  try {
    const raw = appStorage.getString("preferences-storage");
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { state?: { language?: string } };
    const candidate = parsed?.state?.language;
    return isSupportedLanguage(candidate) ? candidate : null;
  } catch {
    return null;
  }
}

function resolveInitialLanguage(): SupportedLanguage {
  const persisted = getPersistedLanguage();
  if (persisted) return persisted;

  for (const locale of getLocales()) {
    if (isSupportedLanguage(locale.languageCode)) {
      return locale.languageCode.toLowerCase() as SupportedLanguage;
    }
  }
  return "es";
}

export const resources = {
  en: { translation: en },
  es: { translation: es },
  it: { translation: it },
  fr: { translation: fr },
  de: { translation: de },
  pt: { translation: pt },
} as const;

if (!i18n.isInitialized) {
  i18n.use(initReactI18next).init({
    resources,
    lng: resolveInitialLanguage(),
    fallbackLng: "en",
    supportedLngs: [...SUPPORTED_LANGUAGES],
    nonExplicitSupportedLngs: true,
    interpolation: {
      prefix: "{",
      suffix: "}",
      escapeValue: false,
    },
    react: {
      useSuspense: false,
    },
  });
}

export default i18n;
