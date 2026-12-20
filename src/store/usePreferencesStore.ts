import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { colorScheme } from "nativewind";
import { getLocales } from "react-native-localize";
import i18n, { isSupportedLanguage, type SupportedLanguage } from "../i18n";
import { mmkvStateStorage } from "../storage/mmkv";

export type ThemeMode = "light" | "dark" | "system";

interface PreferencesState {
  themeMode: ThemeMode;
  language: SupportedLanguage;
  hasHydrated: boolean;
  setThemeMode: (mode: ThemeMode) => void;
  toggleThemeMode: () => void;
  setLanguage: (lang: SupportedLanguage) => Promise<void>;
  applyPreferencesToRuntime: () => void;
  setHasHydrated: (value: boolean) => void;
}

function getDeviceLanguage(): SupportedLanguage {
  const locales = getLocales();
  for (const locale of locales) {
    if (isSupportedLanguage(locale.languageCode)) {
      return locale.languageCode.toLowerCase() as SupportedLanguage;
    }
  }
  return "es";
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set, get) => ({
      themeMode: "system",
      language: getDeviceLanguage(),
      hasHydrated: false,

      setThemeMode: (themeMode) => {
        colorScheme.set(themeMode);
        set({ themeMode });
      },

      toggleThemeMode: () => {
        const current = colorScheme.get() ?? get().themeMode;
        const next: ThemeMode = current === "dark" ? "light" : "dark";
        colorScheme.set(next);
        set({ themeMode: next });
      },

      setLanguage: async (language) => {
        set({ language });
        if (i18n.language !== language) {
          await i18n.changeLanguage(language);
        }
      },

      applyPreferencesToRuntime: () => {
        const { themeMode, language } = get();
        colorScheme.set(themeMode);
        if (i18n.isInitialized && i18n.language !== language) {
          void i18n.changeLanguage(language);
        }
      },

      setHasHydrated: (hasHydrated) => set({ hasHydrated }),
    }),
    {
      name: "preferences-storage",
      storage: createJSONStorage(() => mmkvStateStorage),
      partialize: (state) => ({
        themeMode: state.themeMode,
        language: state.language,
      }),
      onRehydrateStorage: () => (state) => {
        state?.applyPreferencesToRuntime();
        state?.setHasHydrated(true);
      },
    },
  ),
);
