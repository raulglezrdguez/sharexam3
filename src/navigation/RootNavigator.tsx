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
      background: isDark ? "#052e16" : "#ffffff",
      card: isDark ? "#064e3b" : "#ecfdf5",
      text: isDark ? "#ecfdf5" : "#064e3b",
      border: isDark ? "#065f46" : "#a7f3d0",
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
        <View className="flex-1 items-center justify-center bg-white dark:bg-emerald-950">
          <ActivityIndicator
            size="large"
            color={isDark ? "#34d399" : "#059669"}
          />
        </View>
      ) : isAuthenticated ? (
        <AppStack />
      ) : (
        <AuthStack />
      )}
    </NavigationContainer>
  );
};
