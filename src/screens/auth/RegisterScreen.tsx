import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { useColorScheme } from 'nativewind';
import { z } from 'zod';
import type { AuthStackParamList } from '../../navigation/types';
import { AuthServiceError, registerWithEmail } from '../../auth/authService';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

const registerSchema = z
  .object({
    email: z.string().email(),
    password: z.string().min(6),
    confirmPassword: z.string().min(6),
  })
  .refine(data => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'mismatch',
  });

export default function RegisterScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const getFriendlyError = (err: unknown): string => {
    if (err instanceof AuthServiceError) {
      switch (err.code) {
        case 'email_in_use':
        case 'account_exists':
          return t('register.accountExistsError');
        case 'weak_password':
          return t('register.passwordTooWeek');
        case 'invalid_credentials':
          return t('login.invalidCredentials');
        case 'config_error':
          return t('login.authErrors.configurationNotFound');
        default:
          return t('register.registrationError');
      }
    }
    return t('register.registrationError');
  };

  const handleRegister = async () => {
    setErrorMsg(null);

    const parsed = registerSchema.safeParse({
      email,
      password,
      confirmPassword,
    });

    if (!parsed.success) {
      const mismatch = parsed.error.issues.some(
        issue => issue.message === 'mismatch',
      );
      if (mismatch) {
        setErrorMsg(t('register.passwordDontMatch'));
      } else {
        const hasPasswordIssue = parsed.error.issues.some(
          issue => issue.path[0] === 'password',
        );
        setErrorMsg(
          hasPasswordIssue
            ? t('register.passwordTooWeek')
            : t('login.invalidCredentials'),
        );
      }
      return;
    }

    setSubmitting(true);
    try {
      await registerWithEmail(parsed.data.email, parsed.data.password);
      // onAuthStateChanged actualizará useAuthStore y cambiará al AppStack
    } catch (error) {
      setErrorMsg(getFriendlyError(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-white dark:bg-emerald-950"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        className="px-6 py-8"
        keyboardShouldPersistTaps="handled"
      >
        <Text className="text-2xl font-bold text-emerald-950 dark:text-emerald-50 mb-6">
          {t('register.title')}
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
            placeholder={t('login.emailPlaceholder')}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            editable={!submitting}
            className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-900/40 px-4 py-3 text-emerald-950 dark:text-emerald-50"
            placeholderTextColor={isDark ? '#6ee7b7' : '#6b7280'}
          />

          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder={t('login.passwordPlaceholder')}
            secureTextEntry
            editable={!submitting}
            className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-900/40 px-4 py-3 text-emerald-950 dark:text-emerald-50"
            placeholderTextColor={isDark ? '#6ee7b7' : '#6b7280'}
          />

          <TextInput
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder={t('register.confirmPasswordPlaceholder')}
            secureTextEntry
            editable={!submitting}
            className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-900/40 px-4 py-3 text-emerald-950 dark:text-emerald-50"
            placeholderTextColor={isDark ? '#6ee7b7' : '#6b7280'}
          />

          <TouchableOpacity
            onPress={handleRegister}
            disabled={submitting}
            activeOpacity={0.8}
            className="mt-1 rounded-xl bg-emerald-600 py-3.5 items-center justify-center disabled:opacity-60"
          >
            {submitting ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text className="text-white font-semibold">
                {t('register.createAccount')}
              </Text>
            )}
          </TouchableOpacity>
        </View>

        <View className="mt-6 flex-row justify-center items-center gap-1.5">
          <TouchableOpacity
            onPress={() => navigation.navigate('Login')}
            disabled={submitting}
          >
            <Text className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">
              {t('login.title')}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center' },
});
