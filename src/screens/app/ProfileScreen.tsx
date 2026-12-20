import React, { useState, useEffect } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { Check, LogOut, Monitor, Moon, Sun } from 'lucide-react-native';
import { useColorScheme } from 'nativewind';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  LANGUAGE_LABELS,
  SUPPORTED_LANGUAGES,
  type SupportedLanguage,
} from '../../i18n';
import {
  usePreferencesStore,
  type ThemeMode,
} from '../../store/usePreferencesStore';
import { useAuthStore } from '../../store/useAuthStore';
import { signOutEverywhere } from '../../auth/googleAuth';
import type { AppStackParamList } from '../../navigation/types';
import { HeaderControls } from '../../components/HeaderControls';

const THEME_OPTIONS: { mode: ThemeMode; labelKey: string; fallback: string }[] =
  [
    { mode: 'light', labelKey: 'profile.themeLight', fallback: 'Light' },
    { mode: 'dark', labelKey: 'profile.themeDark', fallback: 'Dark' },
    { mode: 'system', labelKey: 'profile.themeSystem', fallback: 'System' },
  ];

export default function ProfileScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const { t } = useTranslation();
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';

  const user = useAuthStore(s => s.user);
  const language = usePreferencesStore(s => s.language);
  const themeMode = usePreferencesStore(s => s.themeMode);
  const setLanguage = usePreferencesStore(s => s.setLanguage);
  const setThemeMode = usePreferencesStore(s => s.setThemeMode);

  const [signingOut, setSigningOut] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  const renderProfileHeaderRight = () => <HeaderControls mode="profile" />;

  useEffect(() => {
    navigation.setOptions({
      headerRight: renderProfileHeaderRight,
    });
  }, [navigation]);

  const handleLanguageChange = async (lang: SupportedLanguage) => {
    if (lang !== language) {
      await setLanguage(lang);
    }
  };

  const executeSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await signOutEverywhere();
      // onAuthStateChanged cambiará el RootNavigator al AuthStack
    } catch (error) {
      if (__DEV__) {
        console.warn('[auth] signOutEverywhere failed:', error);
      }
      Alert.alert(t('login.error'));
    } finally {
      setSigningOut(false);
    }
  };

  const handleConfirmSignOut = () => {
    Alert.alert(
      t('header.closeSession'),
      t(
        'profile.signOutConfirmMessage',
        '¿Seguro que quieres cerrar sesión? Se limpiarán los tokens guardados en este dispositivo.',
      ),
      [
        {
          text: t('cancel'),
          style: 'cancel',
        },
        {
          text: t('header.closeSession'),
          style: 'destructive',
          onPress: executeSignOut,
        },
      ],
    );
  };

  const renderThemeIcon = (mode: ThemeMode, active: boolean) => {
    const color = active ? '#ffffff' : isDark ? '#a7f3d0' : '#065f46';
    if (mode === 'light') return <Sun size={16} color={color} />;
    if (mode === 'dark') return <Moon size={16} color={color} />;
    return <Monitor size={16} color={color} />;
  };

  const initials = (user?.displayName || user?.email || '?')
    .trim()
    .slice(0, 2)
    .toUpperCase();

  return (
    <ScrollView className="flex-1 bg-white dark:bg-emerald-950 px-5 py-6">
      {/* Cabecera de usuario */}
      <View className="flex-row items-center gap-4 p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-900/50 border border-emerald-200 dark:border-emerald-800 mb-6">
        <View className="w-16 h-16 rounded-full overflow-hidden items-center justify-center bg-emerald-600">
          {user?.photoURL && !avatarError ? (
            <Image
              source={{ uri: user.photoURL }}
              className="w-16 h-16"
              resizeMode="cover"
              onError={() => setAvatarError(true)}
            />
          ) : (
            <Text className="text-lg font-bold text-white">{initials}</Text>
          )}
        </View>
        <View className="flex-1">
          <Text className="text-base font-bold text-emerald-950 dark:text-emerald-50">
            {user?.displayName || t('header.profile')}
          </Text>
          {user?.email ? (
            <Text className="text-sm text-emerald-700 dark:text-emerald-300 mt-0.5">
              {user.email}
            </Text>
          ) : null}
        </View>
      </View>

      {/* Selector de tema */}
      <Text className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 mb-2">
        {t('profile.themeLabel', 'Theme')}
      </Text>
      <View className="flex-row gap-2 mb-6">
        {THEME_OPTIONS.map(({ mode, labelKey, fallback }) => {
          const active = themeMode === mode;
          return (
            <TouchableOpacity
              key={mode}
              onPress={() => setThemeMode(mode)}
              activeOpacity={0.75}
              className={`flex-1 flex-row items-center justify-center gap-1.5 py-3 rounded-xl border ${
                active
                  ? 'bg-emerald-600 border-emerald-600'
                  : 'bg-emerald-50/60 dark:bg-emerald-900/40 border-emerald-200 dark:border-emerald-800'
              }`}
            >
              {renderThemeIcon(mode, active)}
              <Text
                className={`text-xs font-semibold ${
                  active
                    ? 'text-white'
                    : 'text-emerald-950 dark:text-emerald-100'
                }`}
              >
                {t(labelKey, fallback)}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Selector de idioma */}
      <Text className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 mb-2">
        {t('header.language', 'Language')}
      </Text>
      <View className="rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-900/40 overflow-hidden mb-8">
        {SUPPORTED_LANGUAGES.map((lang, idx) => {
          const selected = lang === language;
          const meta = LANGUAGE_LABELS[lang];
          return (
            <TouchableOpacity
              key={lang}
              onPress={() => handleLanguageChange(lang)}
              activeOpacity={0.75}
              className={`flex-row items-center justify-between px-4 py-3.5 ${
                idx > 0
                  ? 'border-t border-emerald-200/80 dark:border-emerald-800/80'
                  : ''
              }`}
            >
              <View className="flex-row items-center gap-3">
                <Text className="text-base">{meta.flag}</Text>
                <Text className="text-sm font-medium text-emerald-950 dark:text-emerald-50">
                  {meta.native}
                </Text>
                <Text className="text-xs uppercase text-emerald-700/70 dark:text-emerald-300/70">
                  {lang}
                </Text>
              </View>
              {selected ? (
                <Check size={18} color={isDark ? '#34d399' : '#059669'} />
              ) : null}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Cerrar sesión */}
      <TouchableOpacity
        onPress={handleConfirmSignOut}
        disabled={signingOut}
        activeOpacity={0.8}
        className="flex-row items-center justify-center gap-2 py-3.5 rounded-xl bg-green-700 dark:bg-green-600 disabled:opacity-60 mb-10"
      >
        {signingOut ? (
          <ActivityIndicator color="#ffffff" />
        ) : (
          <>
            <LogOut size={18} color="#ffffff" />
            <Text className="text-white font-semibold">
              {t('header.closeSession')}
            </Text>
          </>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}
