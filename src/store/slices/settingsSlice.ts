/**
 * Settings Slice
 *
 * In-memory settings state (syncs with StorageService for persistence).
 */

import { type StateCreator } from 'zustand';

export interface SettingsState {
  /** Sound effects enabled */
  soundEnabled: boolean;
  /** Background music enabled */
  musicEnabled: boolean;
  /** Haptic feedback enabled */
  hapticsEnabled: boolean;
  /** Sound volume (0-1) */
  soundVolume: number;
  /** Music volume (0-1) */
  musicVolume: number;
  /** Custom settings */
  custom: Record<string, unknown>;
}

export interface SettingsActions {
  /** Toggle sound */
  toggleSound: () => void;
  /** Toggle music */
  toggleMusic: () => void;
  /** Toggle haptics */
  toggleHaptics: () => void;
  /** Set sound enabled */
  setSoundEnabled: (enabled: boolean) => void;
  /** Set music enabled */
  setMusicEnabled: (enabled: boolean) => void;
  /** Set haptics enabled */
  setHapticsEnabled: (enabled: boolean) => void;
  /** Set sound volume */
  setSoundVolume: (volume: number) => void;
  /** Set music volume */
  setMusicVolume: (volume: number) => void;
  /** Set custom setting */
  setCustomSetting: (key: string, value: unknown) => void;
  /** Load settings from object */
  loadSettings: (settings: Partial<SettingsState>) => void;
  /** Reset to defaults */
  resetSettings: () => void;
}

export type SettingsSlice = SettingsState & SettingsActions;

export const initialSettingsState: SettingsState = {
  soundEnabled: true,
  musicEnabled: true,
  hapticsEnabled: true,
  soundVolume: 1.0,
  musicVolume: 0.5,
  custom: {},
};

/**
 * Create settings slice
 */
export const createSettingsSlice: StateCreator<SettingsSlice, [], [], SettingsSlice> = (
  set,
  get
) => ({
  ...initialSettingsState,

  toggleSound: () =>
    set((state) => ({
      soundEnabled: !state.soundEnabled,
    })),

  toggleMusic: () =>
    set((state) => ({
      musicEnabled: !state.musicEnabled,
    })),

  toggleHaptics: () =>
    set((state) => ({
      hapticsEnabled: !state.hapticsEnabled,
    })),

  setSoundEnabled: (enabled) => set({ soundEnabled: enabled }),

  setMusicEnabled: (enabled) => set({ musicEnabled: enabled }),

  setHapticsEnabled: (enabled) => set({ hapticsEnabled: enabled }),

  setSoundVolume: (volume) =>
    set({ soundVolume: Math.max(0, Math.min(1, volume)) }),

  setMusicVolume: (volume) =>
    set({ musicVolume: Math.max(0, Math.min(1, volume)) }),

  setCustomSetting: (key, value) =>
    set((state) => ({
      custom: { ...state.custom, [key]: value },
    })),

  loadSettings: (settings) =>
    set((state) => ({
      ...state,
      ...settings,
    })),

  resetSettings: () => set(initialSettingsState),
});
