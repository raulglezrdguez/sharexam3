import Config from "react-native-config";
import {
  getAuth,
  signOut as firebaseSignOut,
} from "@react-native-firebase/auth";
import { GoogleSignin } from "@react-native-google-signin/google-signin";
import { resetGenericPassword } from "react-native-keychain";

export const GOOGLE_WEB_CLIENT_ID = (Config.WEB_CLIENT_ID ?? "").trim();

let configuredClientId: string | null = null;

export function configureGoogleSignIn(): boolean {
  if (!GOOGLE_WEB_CLIENT_ID) {
    if (__DEV__) {
      console.warn("[auth] Missing WEB_CLIENT_ID in react-native-config");
    }
    return false;
  }

  if (configuredClientId === GOOGLE_WEB_CLIENT_ID) {
    return true;
  }

  GoogleSignin.configure({
    webClientId: GOOGLE_WEB_CLIENT_ID,
    offlineAccess: false,
  });

  configuredClientId = GOOGLE_WEB_CLIENT_ID;
  return true;
}

const KEYCHAIN_SERVICES = [
  "sharexamflow.auth.tokens",
  "sharexamflow.backend.session",
] as const;

export async function clearStoredAuthTokens(): Promise<string[]> {
  const warnings: string[] = [];

  try {
    await resetGenericPassword();
  } catch (error) {
    warnings.push(
      error instanceof Error ? error.message : "Keychain default reset warning",
    );
  }

  for (const service of KEYCHAIN_SERVICES) {
    try {
      await resetGenericPassword({ service });
    } catch (error) {
      warnings.push(
        error instanceof Error
          ? error.message
          : `Keychain reset warning (${service})`,
      );
    }
  }

  return warnings;
}

export interface SignOutResult {
  firebaseSignedOut: boolean;
  googleSignedOut: boolean;
  keychainCleared: boolean;
  warnings: string[];
}

export async function signOutEverywhere(options?: {
  revokeGoogleAccess?: boolean;
}): Promise<SignOutResult> {
  const warnings: string[] = [];
  let googleSignedOut = false;

  const keychainWarnings = await clearStoredAuthTokens();
  warnings.push(...keychainWarnings);

  try {
    if (options?.revokeGoogleAccess) {
      await GoogleSignin.revokeAccess();
    } else {
      await GoogleSignin.signOut();
    }
    googleSignedOut = true;
  } catch (error) {
    warnings.push(
      error instanceof Error ? error.message : "Google sign-out warning",
    );
  }

  await firebaseSignOut(getAuth());

  return {
    firebaseSignedOut: true,
    googleSignedOut,
    keychainCleared: keychainWarnings.length === 0,
    warnings,
  };
}
