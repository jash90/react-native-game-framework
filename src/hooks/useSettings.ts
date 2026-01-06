/**
 * useSettings Hook
 *
 * React hook for game settings using StorageService.
 */

import { useState, useEffect, useCallback } from 'react';
import { storageService, type GameSettings } from '../services/StorageService';
import { soundService } from '../services/SoundService';
import { hapticsService } from '../services/HapticsService';

export interface UseSettingsReturn {
  /** Current settings */
  settings: GameSettings;
  /** Loading state */
  isLoading: boolean;
  /** Update a single setting */
  updateSetting: <K extends keyof GameSettings>(key: K, value: GameSettings[K]) => Promise<void>;
  /** Update multiple settings */
  updateSettings: (updates: Partial<GameSettings>) => Promise<void>;
  /** Reset settings to defaults */
  resetSettings: () => Promise<void>;
  /** Reload settings from storage */
  reloadSettings: () => Promise<void>;
}

const DEFAULT_SETTINGS: GameSettings = {
  soundEnabled: true,
  musicEnabled: true,
  hapticsEnabled: true,
  soundVolume: 1.0,
  musicVolume: 0.5,
};

/**
 * Hook for game settings
 *
 * @example
 * ```tsx
 * const { settings, updateSetting, isLoading } = useSettings();
 *
 * // Toggle sound
 * const toggleSound = () => {
 *   updateSetting('soundEnabled', !settings.soundEnabled);
 * };
 *
 * // Render settings
 * if (isLoading) return <Loading />;
 *
 * return (
 *   <Switch
 *     value={settings.soundEnabled}
 *     onValueChange={(value) => updateSetting('soundEnabled', value)}
 *   />
 * );
 * ```
 */
export function useSettings(): UseSettingsReturn {
  const [settings, setSettings] = useState<GameSettings>(DEFAULT_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);

  // Load settings on mount
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const saved = await storageService.getSettings();
        setSettings(saved);

        // Sync services with loaded settings
        syncServices(saved);
      } catch (error) {
        console.warn('useSettings: Failed to load settings', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadSettings();
  }, []);

  // Sync settings with services
  const syncServices = useCallback((newSettings: GameSettings) => {
    // Sound service
    soundService.setEnabled(newSettings.soundEnabled);
    soundService.setMusicEnabled(newSettings.musicEnabled);
    soundService.setVolume(newSettings.soundVolume);
    soundService.setMusicVolume(newSettings.musicVolume);

    // Haptics service
    hapticsService.setEnabled(newSettings.hapticsEnabled);
  }, []);

  // Update a single setting
  const updateSetting = useCallback(async <K extends keyof GameSettings>(
    key: K,
    value: GameSettings[K]
  ) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);

    // Persist
    await storageService.setSettings({ [key]: value });

    // Sync services
    syncServices(newSettings);
  }, [settings, syncServices]);

  // Update multiple settings
  const updateSettings = useCallback(async (updates: Partial<GameSettings>) => {
    const newSettings = { ...settings, ...updates };
    setSettings(newSettings);

    // Persist
    await storageService.setSettings(updates);

    // Sync services
    syncServices(newSettings);
  }, [settings, syncServices]);

  // Reset settings
  const resetSettings = useCallback(async () => {
    await storageService.resetSettings();
    setSettings(DEFAULT_SETTINGS);
    syncServices(DEFAULT_SETTINGS);
  }, [syncServices]);

  // Reload settings
  const reloadSettings = useCallback(async () => {
    setIsLoading(true);
    try {
      const saved = await storageService.getSettings();
      setSettings(saved);
      syncServices(saved);
    } catch (error) {
      console.warn('useSettings: Failed to reload settings', error);
    } finally {
      setIsLoading(false);
    }
  }, [syncServices]);

  return {
    settings,
    isLoading,
    updateSetting,
    updateSettings,
    resetSettings,
    reloadSettings,
  };
}
