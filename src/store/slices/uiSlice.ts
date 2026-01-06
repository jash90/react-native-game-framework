/**
 * UI Slice
 *
 * UI state: modals, toasts, loading states.
 */

import { type StateCreator } from 'zustand';

export type ModalType = 'pause' | 'settings' | 'gameOver' | 'confirm' | 'custom';

export interface Toast {
  id: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  duration?: number;
}

export interface UIState {
  /** Currently visible modal */
  activeModal: ModalType | null;
  /** Modal data (for custom modals) */
  modalData: Record<string, unknown> | null;
  /** Loading state */
  isLoading: boolean;
  /** Loading message */
  loadingMessage: string | null;
  /** Active toasts */
  toasts: Toast[];
  /** Is animating (blocks input) */
  isAnimating: boolean;
}

export interface UIActions {
  /** Open a modal */
  openModal: (modal: ModalType, data?: Record<string, unknown>) => void;
  /** Close current modal */
  closeModal: () => void;
  /** Set loading state */
  setLoading: (isLoading: boolean, message?: string) => void;
  /** Show a toast */
  showToast: (toast: Omit<Toast, 'id'>) => void;
  /** Remove a toast */
  removeToast: (id: string) => void;
  /** Clear all toasts */
  clearToasts: () => void;
  /** Set animating state */
  setAnimating: (isAnimating: boolean) => void;
}

export type UISlice = UIState & UIActions;

export const initialUIState: UIState = {
  activeModal: null,
  modalData: null,
  isLoading: false,
  loadingMessage: null,
  toasts: [],
  isAnimating: false,
};

let toastIdCounter = 0;

/**
 * Create UI slice
 */
export const createUISlice: StateCreator<UISlice, [], [], UISlice> = (set, get) => ({
  ...initialUIState,

  openModal: (modal, data) =>
    set({
      activeModal: modal,
      modalData: data ?? null,
    }),

  closeModal: () =>
    set({
      activeModal: null,
      modalData: null,
    }),

  setLoading: (isLoading, message) =>
    set({
      isLoading,
      loadingMessage: message ?? null,
    }),

  showToast: (toast) => {
    const id = `toast-${++toastIdCounter}`;
    const newToast: Toast = { ...toast, id };

    set((state) => ({
      toasts: [...state.toasts, newToast],
    }));

    // Auto-remove after duration
    const duration = toast.duration ?? 3000;
    if (duration > 0) {
      setTimeout(() => {
        get().removeToast(id);
      }, duration);
    }
  },

  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),

  clearToasts: () => set({ toasts: [] }),

  setAnimating: (isAnimating) => set({ isAnimating }),
});
