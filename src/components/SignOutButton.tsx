import React, { useState } from "react";
import { ActivityIndicator, Alert, TouchableOpacity } from "react-native";
import { useColorScheme } from "nativewind";
import { useTranslation } from "react-i18next";
import { LogOut } from "lucide-react-native";
import { signOutEverywhere } from "../auth/googleAuth";

export const SignOutButton = () => {
  const { t } = useTranslation();
  const { colorScheme } = useColorScheme();
  const [signingOut, setSigningOut] = useState(false);

  const isDark = colorScheme === "dark";

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await signOutEverywhere();
      // onAuthStateChanged cambiará el RootNavigator al AuthStack
    } catch (error) {
      if (__DEV__) {
        console.warn("[auth] signOutEverywhere failed:", error);
      }
      Alert.alert(t("login.error"));
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <TouchableOpacity
      onPress={handleSignOut}
      disabled={signingOut}
      activeOpacity={0.75}
      accessibilityLabel={t("header.closeSession")}
      className="p-1.5 rounded-full bg-slate-200 dark:bg-slate-800 ml-1"
    >
      {signingOut ? (
        <ActivityIndicator
          size="small"
          color={isDark ? "#f8fafc" : "#0f172a"}
        />
      ) : (
        <LogOut size={17} color={isDark ? "#ef4444" : "#dc2626"} />
      )}
    </TouchableOpacity>
  );
};
