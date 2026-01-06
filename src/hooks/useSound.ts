/**
 * useSound Hook
 *
 * React hook for sound playback using SoundService.
 */

import { useCallback, useEffect, useRef } from 'react';
import { type AVPlaybackSource } from 'expo-av';
import { soundService, type PlayOptions, type SoundConfig } from '../services/SoundService';

export interface UseSoundOptions {
  /** Initial configuration */
  config?: Partial<SoundConfig>;
  /** Auto-initialize on mount */
  autoInitialize?: boolean;
  /** Sounds to preload on mount */
  preload?: Record<string, AVPlaybackSource>;
}

export interface UseSoundReturn {
  /** Play a preloaded sound by key */
  play: (key: string, options?: PlayOptions) => Promise<void>;
  /** Play a sound once (not cached) */
  playOnce: (source: AVPlaybackSource, options?: PlayOptions) => Promise<void>;
  /** Stop a playing sound */
  stop: (key: string) => Promise<void>;
  /** Preload a sound for later */
  preload: (key: string, source: AVPlaybackSource) => Promise<void>;
  /** Preload multiple sounds */
  preloadAll: (sounds: Record<string, AVPlaybackSource>) => Promise<void>;
  /** Play background music */
  playMusic: (source: AVPlaybackSource, fadeIn?: boolean) => Promise<void>;
  /** Stop background music */
  stopMusic: (fadeOut?: boolean) => Promise<void>;
  /** Pause background music */
  pauseMusic: () => Promise<void>;
  /** Resume background music */
  resumeMusic: () => Promise<void>;
  /** Set sound enabled */
  setEnabled: (enabled: boolean) => void;
  /** Set music enabled */
  setMusicEnabled: (enabled: boolean) => void;
  /** Set sound volume */
  setVolume: (volume: number) => void;
  /** Set music volume */
  setMusicVolume: (volume: number) => void;
  /** Check if sound is enabled */
  isEnabled: boolean;
  /** Check if music is enabled */
  isMusicEnabled: boolean;
}

/**
 * Hook for sound playback
 *
 * @example
 * ```tsx
 * const { play, playMusic, setEnabled } = useSound({
 *   preload: {
 *     tap: require('./sounds/tap.mp3'),
 *     success: require('./sounds/success.mp3'),
 *   },
 * });
 *
 * // Play a sound
 * const handleTap = () => {
 *   play('tap');
 * };
 *
 * // Play with options
 * const handleSuccess = () => {
 *   play('success', { volume: 0.8 });
 * };
 * ```
 */
export function useSound(options: UseSoundOptions = {}): UseSoundReturn {
  const { config, autoInitialize = true, preload: preloadSounds } = options;
  const isInitialized = useRef(false);

  // Initialize on mount
  useEffect(() => {
    const init = async () => {
      if (autoInitialize && !isInitialized.current) {
        await soundService.initialize(config);
        isInitialized.current = true;

        // Preload sounds if provided
        if (preloadSounds) {
          await soundService.preloadAll(preloadSounds);
        }
      }
    };

    init();

    // Cleanup on unmount
    return () => {
      // Don't cleanup service as it's a singleton
      // Other components might still use it
    };
  }, [autoInitialize, config, preloadSounds]);

  // Wrapped methods
  const play = useCallback(async (key: string, playOptions?: PlayOptions) => {
    await soundService.play(key, playOptions);
  }, []);

  const playOnce = useCallback(async (source: AVPlaybackSource, playOptions?: PlayOptions) => {
    await soundService.playOnce(source, playOptions);
  }, []);

  const stop = useCallback(async (key: string) => {
    await soundService.stop(key);
  }, []);

  const preload = useCallback(async (key: string, source: AVPlaybackSource) => {
    await soundService.preload(key, source);
  }, []);

  const preloadAll = useCallback(async (sounds: Record<string, AVPlaybackSource>) => {
    await soundService.preloadAll(sounds);
  }, []);

  const playMusic = useCallback(async (source: AVPlaybackSource, fadeIn = false) => {
    await soundService.playMusic(source, fadeIn);
  }, []);

  const stopMusic = useCallback(async (fadeOut = false) => {
    await soundService.stopMusic(fadeOut);
  }, []);

  const pauseMusic = useCallback(async () => {
    await soundService.pauseMusic();
  }, []);

  const resumeMusic = useCallback(async () => {
    await soundService.resumeMusic();
  }, []);

  const setEnabled = useCallback((enabled: boolean) => {
    soundService.setEnabled(enabled);
  }, []);

  const setMusicEnabled = useCallback((enabled: boolean) => {
    soundService.setMusicEnabled(enabled);
  }, []);

  const setVolume = useCallback((volume: number) => {
    soundService.setVolume(volume);
  }, []);

  const setMusicVolume = useCallback((volume: number) => {
    soundService.setMusicVolume(volume);
  }, []);

  // Get current state
  const currentConfig = soundService.getConfig();

  return {
    play,
    playOnce,
    stop,
    preload,
    preloadAll,
    playMusic,
    stopMusic,
    pauseMusic,
    resumeMusic,
    setEnabled,
    setMusicEnabled,
    setVolume,
    setMusicVolume,
    isEnabled: currentConfig.enabled ?? true,
    isMusicEnabled: currentConfig.musicEnabled ?? true,
  };
}
