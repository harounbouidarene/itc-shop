import { create } from 'zustand';

// UI-only, ephemeral state (not persisted): toasts and the catalogue layout.
// Rule of thumb used across the template:
//   - Server data        -> hooks/useRequest (fetch on demand)
//   - Cross-screen state -> Zustand (cart, wishlist, theme, ui)
//   - Single-screen state-> useState/useForm next to the screen

export interface ToastAction { label: string; onPress: () => void }
export interface ToastItem { id: number; message: string; kind: 'success' | 'error' | 'info'; action?: ToastAction }

interface UIState {
  toasts: ToastItem[];
  productLayout: 'grid' | 'list';
  showToast: (t: Omit<ToastItem, 'id'>, durationMs?: number) => void;
  dismissToast: (id: number) => void;
  setProductLayout: (l: 'grid' | 'list') => void;
}

let nextId = 1;

export const useUIStore = create<UIState>((set, get) => ({
  toasts: [],
  productLayout: 'grid',
  showToast: (t, durationMs = 3200) => {
    const id = nextId++;
    set((s) => ({ toasts: [...s.toasts.slice(-2), { ...t, id }] })); // cap the stack at 3
    setTimeout(() => get().dismissToast(id), durationMs);
  },
  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
  setProductLayout: (productLayout) => set({ productLayout }),
}));

/** Imperative helper: callable from anywhere (stores, services, event handlers) without hooks. */
export const toast = {
  success: (message: string, action?: ToastAction) => useUIStore.getState().showToast({ message, kind: 'success', action }),
  error: (message: string) => useUIStore.getState().showToast({ message, kind: 'error' }),
  info: (message: string, action?: ToastAction) => useUIStore.getState().showToast({ message, kind: 'info', action }),
};
