import React from "react";
import { ActivityIndicator, StatusBar, View } from "react-native";
import {
  NavigationContainer,
  DefaultTheme,
  DarkTheme,
} from "@react-navigation/native";
import { useColorScheme } from "nativewind";
import { useAuthStore } from "../store/useAuthStore";
import { usePreferencesStore } from "../store/usePreferencesStore";
import { useFirebaseAuthSync } from "../hooks/useFirebaseAuthSync";
import { AuthStack } from "./AuthStack";
import { AppStack } from "./AppStack";

export const RootNavigator = () => {
  useFirebaseAuthSync();

  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isAuthLoading = useAuthStore((s) => s.isLoading);
  const authHydrated = useAuthStore((s) => s.hasHydrated);
  const prefsHydrated = usePreferencesStore((s) => s.hasHydrated);

  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";

  const navigationTheme = {
    ...(isDark ? DarkTheme : DefaultTheme),
    colors: {
      ...(isDark ? DarkTheme.colors : DefaultTheme.colors),
      background: isDark ? "#0f172a" : "#ffffff",
      card: isDark ? "#1e293b" : "#f8fafc",
      text: isDark ? "#f8fafc" : "#0f172a",
      border: isDark ? "#334155" : "#e2e8f0",
    },
  };

  const isBooting = !authHydrated || !prefsHydrated || isAuthLoading;

  return (
    <NavigationContainer theme={navigationTheme}>
      <StatusBar
        barStyle={isDark ? "light-content" : "dark-content"}
        backgroundColor={navigationTheme.colors.card}
      />
      {isBooting ? (
        <View className="flex-1 items-center justify-center bg-white dark:bg-slate-950">
          <ActivityIndicator size="large" />
        </View>
      ) : isAuthenticated ? (
        <AppStack />
      ) : (
        <AuthStack />
      )}
    </NavigationContainer>
  );
};
