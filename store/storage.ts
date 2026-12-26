import AsyncStorage from '@react-native-async-storage/async-storage';
import { createJSONStorage } from 'zustand/middleware';

// Shared persistence config. WHY persist at all? Cart & wishlist must survive app restarts; theme choice too.
// AsyncStorage is unencrypted — never persist tokens/PII here (use expo-secure-store for those).
export const persistStorage = createJSONStorage(() => AsyncStorage);

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function reportHydrationError(storeName: string) {
  return () => (_state: unknown, error?: unknown) => {
    if (error) console.error(`[${storeName}] Failed to hydrate persisted state`, error);
  };
}
