import React, { useState, useEffect } from "react";
import {
  Image,
  Modal,
  Pressable,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useColorScheme } from "nativewind";
import { useTranslation } from "react-i18next";
import { Check, ChevronDown, Globe, Moon, Sun } from "lucide-react-native";
import {
  LANGUAGE_LABELS,
  SUPPORTED_LANGUAGES,
  type SupportedLanguage,
  isSupportedLanguage,
} from "../i18n";
import { usePreferencesStore } from "../store/usePreferencesStore";
import { useAuthStore } from "../store/useAuthStore";
import type { AppStackParamList } from "../navigation/types";

interface HeaderControlsProps {
  mode?: "auth" | "app" | "profile";
}

function getInitials(email?: string | null, name?: string | null): string {
  const source = (name || email || "?").trim();
  const parts = source.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export const HeaderControls = ({ mode = "auth" }: HeaderControlsProps) => {
  const navigation =
    useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const { colorScheme } = useColorScheme();
  const { i18n, t } = useTranslation();

  const language = usePreferencesStore((s) => s.language);
  const setLanguage = usePreferencesStore((s) => s.setLanguage);
  const toggleThemeMode = usePreferencesStore((s) => s.toggleThemeMode);
  const user = useAuthStore((s) => s.user);

  const [langModalVisible, setLangModalVisible] = useState(false);
  const [avatarLoadError, setAvatarLoadError] = useState(false);

  const isDark = colorScheme === "dark";

  useEffect(() => setAvatarLoadError(false), [user?.photoURL]);

  if (mode === "profile") {
    return null;
  }

  // En AppStack: solo avatar (sin idioma ni tema)
  if (mode === "app") {
    const showAvatar = Boolean(user?.photoURL) && !avatarLoadError;

    return (
      <View className="flex-row items-center mr-1">
        <TouchableOpacity
          onPress={() => navigation.navigate("Profile")}
          activeOpacity={0.8}
          accessibilityLabel={t("header.profile", "Profile")}
          className="w-8 h-8 rounded-full overflow-hidden items-center justify-center bg-sky-600 border border-slate-300 dark:border-slate-700"
        >
          {showAvatar ? (
            <Image
              source={{ uri: user!.photoURL! }}
              className="w-8 h-8"
              resizeMode="cover"
              onError={() => setAvatarLoadError(true)}
            />
          ) : (
            <Text className="text-xs font-bold text-white">
              {getInitials(user?.email, user?.displayName)}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    );
  }

  // En AuthStack: idioma + tema
  const baseLang = i18n.language?.toLowerCase().split("-")[0];
  const currentLang: SupportedLanguage = isSupportedLanguage(baseLang)
    ? baseLang
    : language;

  const handleSelectLanguage = async (lang: SupportedLanguage) => {
    setLangModalVisible(false);
    if (lang !== currentLang) {
      await setLanguage(lang);
    }
  };

  return (
    <View className="flex-row items-center gap-2 mr-1">
      <TouchableOpacity
        onPress={() => setLangModalVisible(true)}
        className="flex-row items-center gap-1 px-2.5 py-1.5 rounded-full bg-slate-200 dark:bg-slate-800"
        activeOpacity={0.75}
        accessibilityLabel="Change language"
      >
        <Globe size={15} color={isDark ? "#e2e8f0" : "#1e293b"} />
        <Text className="text-xs font-semibold uppercase text-slate-800 dark:text-slate-200">
          {currentLang}
        </Text>
        <ChevronDown size={14} color={isDark ? "#94a3b8" : "#475569"} />
      </TouchableOpacity>

      <TouchableOpacity
        onPress={toggleThemeMode}
        className="p-1.5 rounded-full bg-slate-200 dark:bg-slate-800"
        activeOpacity={0.75}
        accessibilityLabel="Toggle color scheme"
      >
        {isDark ? (
          <Sun size={18} color="#facc15" />
        ) : (
          <Moon size={18} color="#1e293b" />
        )}
      </TouchableOpacity>

      <Modal
        visible={langModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setLangModalVisible(false)}
      >
        <Pressable
          className="flex-1 bg-black/40 justify-center items-center px-6"
          onPress={() => setLangModalVisible(false)}
        >
          <Pressable
            className="w-full max-w-xs rounded-2xl p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
            onPress={(e) => e.stopPropagation()}
          >
            <Text className="text-sm font-semibold px-2 py-1.5 text-slate-500 dark:text-slate-400">
              {t("header.language", "Language")}
            </Text>

            {SUPPORTED_LANGUAGES.map((lang) => {
              const selected = lang === currentLang;
              const meta = LANGUAGE_LABELS[lang];

              return (
                <TouchableOpacity
                  key={lang}
                  onPress={() => handleSelectLanguage(lang)}
                  activeOpacity={0.75}
                  className={`flex-row items-center justify-between px-3 py-2.5 rounded-xl mt-1 ${
                    selected
                      ? "bg-slate-100 dark:bg-slate-800"
                      : "bg-transparent"
                  }`}
                >
                  <View className="flex-row items-center gap-2.5">
                    <Text className="text-base">{meta.flag}</Text>
                    <Text className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      {meta.native}
                    </Text>
                    <Text className="text-xs uppercase text-slate-400">
                      {lang}
                    </Text>
                  </View>

                  {selected && (
                    <Check size={16} color={isDark ? "#38bdf8" : "#0284c7"} />
                  )}
                </TouchableOpacity>
              );
            })}
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
};
