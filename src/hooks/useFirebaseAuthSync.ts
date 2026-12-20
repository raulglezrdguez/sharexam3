import { useEffect } from "react";
import { getAuth, onAuthStateChanged } from "@react-native-firebase/auth";
import { useAuthStore } from "../store/useAuthStore";

export function useFirebaseAuthSync(): void {
  const syncFirebaseUser = useAuthStore((s) => s.syncFirebaseUser);
  const setLoading = useAuthStore((s) => s.setLoading);

  useEffect(() => {
    setLoading(true);

    const authInstance = getAuth();
    const unsubscribe = onAuthStateChanged(authInstance, (user) => {
      syncFirebaseUser(user);
    });

    return unsubscribe;
  }, [setLoading, syncFirebaseUser]);
}
