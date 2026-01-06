/**
 * useModal Hook
 *
 * React hook for modal state management.
 */

import { useState, useCallback } from 'react';

export interface UseModalReturn<T = unknown> {
  /** Is modal visible */
  isVisible: boolean;
  /** Modal data (if any) */
  data: T | null;
  /** Open modal */
  open: (data?: T) => void;
  /** Close modal */
  close: () => void;
  /** Toggle modal */
  toggle: () => void;
}

/**
 * Hook for modal state management
 *
 * @example
 * ```tsx
 * // Basic usage
 * const pauseModal = useModal();
 *
 * // Open modal
 * pauseModal.open();
 *
 * // Close modal
 * pauseModal.close();
 *
 * // In JSX
 * <PauseOverlay visible={pauseModal.isVisible} onClose={pauseModal.close} />
 *
 * // With data
 * const confirmModal = useModal<{ message: string }>();
 * confirmModal.open({ message: 'Are you sure?' });
 *
 * // Use data
 * <ConfirmDialog
 *   visible={confirmModal.isVisible}
 *   message={confirmModal.data?.message}
 *   onClose={confirmModal.close}
 * />
 * ```
 */
export function useModal<T = unknown>(initialVisible = false): UseModalReturn<T> {
  const [isVisible, setIsVisible] = useState(initialVisible);
  const [data, setData] = useState<T | null>(null);

  const open = useCallback((newData?: T) => {
    if (newData !== undefined) {
      setData(newData);
    }
    setIsVisible(true);
  }, []);

  const close = useCallback(() => {
    setIsVisible(false);
    // Optionally clear data after animation
    setTimeout(() => setData(null), 300);
  }, []);

  const toggle = useCallback(() => {
    setIsVisible((prev) => !prev);
  }, []);

  return {
    isVisible,
    data,
    open,
    close,
    toggle,
  };
}

/**
 * Hook for managing multiple modals
 *
 * @example
 * ```tsx
 * const modals = useModals(['pause', 'settings', 'gameOver']);
 *
 * // Open specific modal
 * modals.open('pause');
 *
 * // Check visibility
 * <PauseOverlay visible={modals.isVisible('pause')} />
 * <SettingsModal visible={modals.isVisible('settings')} />
 * ```
 */
export function useModals<T extends string>(modalNames: T[]) {
  const [visibleModal, setVisibleModal] = useState<T | null>(null);
  const [data, setData] = useState<Record<string, unknown>>({});

  const open = useCallback((name: T, modalData?: unknown) => {
    if (modalData !== undefined) {
      setData((prev) => ({ ...prev, [name]: modalData }));
    }
    setVisibleModal(name);
  }, []);

  const close = useCallback(() => {
    setVisibleModal(null);
  }, []);

  const isVisible = useCallback(
    (name: T) => visibleModal === name,
    [visibleModal]
  );

  const getData = useCallback(
    <D = unknown>(name: T): D | undefined => data[name] as D | undefined,
    [data]
  );

  return {
    visibleModal,
    open,
    close,
    isVisible,
    getData,
    isAnyVisible: visibleModal !== null,
  };
}
