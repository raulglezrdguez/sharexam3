import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useTranslation } from "react-i18next";
import { z } from "zod";
import type { AuthStackParamList } from "../../navigation/types";
import {
  AuthServiceError,
  loginWithEmail,
  loginWithGoogle,
} from "../../auth/authService";
import { configureGoogleSignIn } from "../../auth/googleAuth";

type Props = NativeStackScreenProps<AuthStackParamList, "Login">;

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export default function LoginScreen({ navigation }: Props) {
  const { t } = useTranslation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState<"email" | "google" | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    configureGoogleSignIn();
  }, []);

  const getFriendlyError = (err: unknown): string => {
    if (err instanceof AuthServiceError) {
      switch (err.code) {
        case "invalid_credentials":
          return t("login.invalidCredentials");
        case "account_exists":
          return t("login.accountExistsError");
        case "config_error":
          return t("login.authErrors.configurationNotFound");
        case "cancelled":
          return "";
        default:
          return t("login.error");
      }
    }
    return t("login.error");
  };

  const handleEmailLogin = async () => {
    setErrorMsg(null);
    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setErrorMsg(t("login.invalidCredentials"));
      return;
    }

    setSubmitting("email");
    try {
      await loginWithEmail(parsed.data.email, parsed.data.password);
    } catch (error) {
      const msg = getFriendlyError(error);
      if (msg) setErrorMsg(msg);
    } finally {
      setSubmitting(null);
    }
  };

  const handleGoogleLogin = async () => {
    setErrorMsg(null);
    setSubmitting("google");
    try {
      await loginWithGoogle();
    } catch (error) {
      const msg = getFriendlyError(error);
      if (msg) setErrorMsg(msg);
    } finally {
      setSubmitting(null);
    }
  };

  const isBusy = submitting !== null;

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-white dark:bg-slate-950"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, justifyContent: "center" }}
        className="px-6 py-8"
        keyboardShouldPersistTaps="handled"
      >
        <Text className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-6">
          {t("login.title")}
        </Text>

        {errorMsg ? (
          <View className="mb-4 rounded-xl bg-red-500/10 border border-red-500/30 px-4 py-3">
            <Text className="text-sm text-red-600 dark:text-red-400">
              {errorMsg}
            </Text>
          </View>
        ) : null}

        <View className="gap-3">
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder={t("login.emailPlaceholder")}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            editable={!isBusy}
            className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-3 text-slate-900 dark:text-slate-100"
            placeholderTextColor="#94a3b8"
          />

          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder={t("login.passwordPlaceholder")}
            secureTextEntry
            editable={!isBusy}
            className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-3 text-slate-900 dark:text-slate-100"
            placeholderTextColor="#94a3b8"
          />

          <TouchableOpacity
            onPress={handleEmailLogin}
            disabled={isBusy}
            activeOpacity={0.8}
            className="mt-1 rounded-xl bg-sky-600 py-3.5 items-center justify-center disabled:opacity-60"
          >
            {submitting === "email" ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text className="text-white font-semibold">
                {t("login.emailLoginButton")}
              </Text>
            )}
          </TouchableOpacity>
        </View>

        <View className="my-6 flex-row items-center gap-3">
          <View className="flex-1 h-px bg-slate-200 dark:bg-slate-800" />
          <Text className="text-xs text-slate-500 dark:text-slate-400">
            {t("login.orLoginWith")}
          </Text>
          <View className="flex-1 h-px bg-slate-200 dark:bg-slate-800" />
        </View>

        <TouchableOpacity
          onPress={handleGoogleLogin}
          disabled={isBusy}
          activeOpacity={0.8}
          className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 py-3.5 items-center justify-center disabled:opacity-60"
        >
          {submitting === "google" ? (
            <ActivityIndicator />
          ) : (
            <Text className="font-semibold text-slate-900 dark:text-slate-100">
              {t("login.googleLoginButton")}
            </Text>
          )}
        </TouchableOpacity>

        <View className="mt-6 flex-row justify-center items-center gap-1.5">
          <Text className="text-sm text-slate-600 dark:text-slate-400">
            {t("login.noAccountText")}
          </Text>
          <TouchableOpacity
            onPress={() => navigation.navigate("Register")}
            disabled={isBusy}
          >
            <Text className="text-sm font-semibold text-sky-600 dark:text-sky-400">
              {t("login.registerLinkText")}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
