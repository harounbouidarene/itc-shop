import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { isRecord, persistStorage, reportHydrationError } from './storage';

export type ThemeMode = 'system' | 'light' | 'dark';

// WHY a store and not React context? Zustand lets any component subscribe to just the slice it needs
// (`useThemeStore(s => s.mode)`), so changing one value re-renders only its consumers.
interface ThemeState { mode: ThemeMode; setMode: (mode: ThemeMode) => void }

export const useThemeStore = create<ThemeState>()(
  persist((set) => ({ mode: 'system', setMode: (mode) => set({ mode }) }), {
    name: 'itc-theme', storage: persistStorage,
    merge: (persistedState: unknown, currentState: ThemeState) => ({
      ...currentState,
      mode: isRecord(persistedState)
        && (persistedState.mode === 'system' || persistedState.mode === 'light' || persistedState.mode === 'dark')
        ? persistedState.mode
        : currentState.mode,
    }),
    onRehydrateStorage: reportHydrationError('itc-theme'),
  }),
);
