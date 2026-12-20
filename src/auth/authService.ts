import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  getAuth,
  signInWithCredential,
  signInWithEmailAndPassword,
} from "@react-native-firebase/auth";
import {
  GoogleSignin,
  isErrorWithCode,
  isSuccessResponse,
  statusCodes,
} from "@react-native-google-signin/google-signin";
import { configureGoogleSignIn } from "./googleAuth";

export type AuthErrorCode =
  | "invalid_credentials"
  | "weak_password"
  | "email_in_use"
  | "cancelled"
  | "play_services"
  | "account_exists"
  | "config_error"
  | "network"
  | "unknown";

export class AuthServiceError extends Error {
  readonly code: AuthErrorCode;

  constructor(code: AuthErrorCode, message?: string) {
    super(message ?? code);
    this.code = code;
  }
}

function extractFirebaseCode(error: unknown): string | undefined {
  if (typeof error === "object" && error !== null && "code" in error) {
    return String((error as { code?: unknown }).code);
  }
  return undefined;
}

function mapFirebaseErrorCode(rawCode?: string): AuthErrorCode {
  switch (rawCode) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
    case "auth/invalid-email":
      return "invalid_credentials";
    case "auth/email-already-in-use":
      return "email_in_use";
    case "auth/weak-password":
      return "weak_password";
    case "auth/account-exists-with-different-credential":
      return "account_exists";
    case "auth/network-request-failed":
      return "network";
    case "auth/invalid-api-key":
    case "auth/configuration-not-found":
      return "config_error";
    default:
      return "unknown";
  }
}

export async function loginWithEmail(
  email: string,
  password: string,
): Promise<void> {
  try {
    await signInWithEmailAndPassword(
      getAuth(),
      email.trim().toLowerCase(),
      password,
    );
  } catch (error: unknown) {
    throw new AuthServiceError(
      mapFirebaseErrorCode(extractFirebaseCode(error)),
    );
  }
}

export async function registerWithEmail(
  email: string,
  password: string,
): Promise<void> {
  try {
    await createUserWithEmailAndPassword(
      getAuth(),
      email.trim().toLowerCase(),
      password,
    );
  } catch (error: unknown) {
    throw new AuthServiceError(
      mapFirebaseErrorCode(extractFirebaseCode(error)),
    );
  }
}

export async function loginWithGoogle(): Promise<void> {
  const configured = configureGoogleSignIn();
  if (!configured) {
    throw new AuthServiceError("config_error", "Missing Google webClientId");
  }

  try {
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });

    const response = await GoogleSignin.signIn();
    if (!isSuccessResponse(response)) {
      throw new AuthServiceError("cancelled");
    }

    const idToken = response.data.idToken;
    if (!idToken) {
      throw new AuthServiceError("config_error", "Missing Google idToken");
    }

    const credential = GoogleAuthProvider.credential(idToken);
    await signInWithCredential(getAuth(), credential);
  } catch (error: unknown) {
    if (error instanceof AuthServiceError) {
      throw error;
    }

    if (isErrorWithCode(error)) {
      if (error.code === statusCodes.SIGN_IN_CANCELLED) {
        throw new AuthServiceError("cancelled");
      }
      if (
        error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE ||
        error.code === statusCodes.IN_PROGRESS
      ) {
        throw new AuthServiceError("play_services");
      }
    }

    throw new AuthServiceError(
      mapFirebaseErrorCode(extractFirebaseCode(error)),
    );
  }
}
