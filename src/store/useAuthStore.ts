import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { FirebaseAuthTypes } from "@react-native-firebase/auth";
import { mmkvStateStorage } from "../storage/mmkv";

export interface AuthUserSummary {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  emailVerified: boolean;
}

interface AuthState {
  user: AuthUserSummary | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  hasHydrated: boolean;
  setLoading: (value: boolean) => void;
  setHasHydrated: (value: boolean) => void;
  syncFirebaseUser: (user: FirebaseAuthTypes.User | null) => void;
  resetAuth: () => void;
}

function mapFirebaseUser(
  user: FirebaseAuthTypes.User | null,
): AuthUserSummary | null {
  if (!user) return null;
  return {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    photoURL: user.photoURL,
    emailVerified: user.emailVerified,
  };
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isLoading: true,
      hasHydrated: false,

      setLoading: (isLoading) => set({ isLoading }),
      setHasHydrated: (hasHydrated) => set({ hasHydrated }),

      syncFirebaseUser: (firebaseUser) => {
        const mapped = mapFirebaseUser(firebaseUser);
        set({
          user: mapped,
          isAuthenticated: Boolean(mapped),
          isLoading: false,
        });
      },

      resetAuth: () =>
        set({
          user: null,
          isAuthenticated: false,
          isLoading: false,
        }),
    }),
    {
      name: "auth-storage",
      storage: createJSONStorage(() => mmkvStateStorage),
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
