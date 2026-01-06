/**
 * Sound Service
 *
 * Audio playback service using expo-av.
 * Handles sound effects and background music with caching.
 */

import { Audio, type AVPlaybackSource, type AVPlaybackStatus } from 'expo-av';

export interface SoundConfig {
  /** Enable sound globally */
  enabled?: boolean;
  /** Default volume (0-1) */
  defaultVolume?: number;
  /** Enable background music */
  musicEnabled?: boolean;
  /** Music volume (0-1) */
  musicVolume?: number;
}

export interface PlayOptions {
  /** Volume override (0-1) */
  volume?: number;
  /** Loop the sound */
  loop?: boolean;
  /** Playback rate (0.5-2) */
  rate?: number;
}

type SoundCache = Map<string, Audio.Sound>;

const DEFAULT_CONFIG: SoundConfig = {
  enabled: true,
  defaultVolume: 1.0,
  musicEnabled: true,
  musicVolume: 0.5,
};

/**
 * Sound Service
 *
 * @example
 * ```tsx
 * // Initialize
 * const soundService = SoundService.getInstance();
 * await soundService.initialize();
 *
 * // Preload sounds
 * await soundService.preload('tap', require('./assets/sounds/tap.mp3'));
 * await soundService.preload('success', require('./assets/sounds/success.mp3'));
 *
 * // Play sounds
 * await soundService.play('tap');
 * await soundService.play('success', { volume: 0.8 });
 *
 * // Background music
 * await soundService.playMusic(require('./assets/music/background.mp3'));
 * soundService.stopMusic();
 * ```
 */
export class SoundService {
  private static instance: SoundService;
  private config: SoundConfig;
  private soundCache: SoundCache;
  private currentMusic: Audio.Sound | null;
  private isInitialized: boolean;

  private constructor() {
    this.config = { ...DEFAULT_CONFIG };
    this.soundCache = new Map();
    this.currentMusic = null;
    this.isInitialized = false;
  }

  /**
   * Get singleton instance
   */
  static getInstance(): SoundService {
    if (!SoundService.instance) {
      SoundService.instance = new SoundService();
    }
    return SoundService.instance;
  }

  /**
   * Initialize audio mode
   */
  async initialize(config?: Partial<SoundConfig>): Promise<void> {
    if (this.isInitialized) return;

    if (config) {
      this.config = { ...this.config, ...config };
    }

    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
        shouldDuckAndroid: true,
      });
      this.isInitialized = true;
    } catch (error) {
      console.warn('SoundService: Failed to initialize audio mode', error);
    }
  }

  /**
   * Update configuration
   */
  setConfig(config: Partial<SoundConfig>): void {
    this.config = { ...this.config, ...config };

    // Update music volume if playing
    if (this.currentMusic && config.musicVolume !== undefined) {
      this.currentMusic.setVolumeAsync(config.musicVolume);
    }
  }

  /**
   * Get current configuration
   */
  getConfig(): SoundConfig {
    return { ...this.config };
  }

  /**
   * Preload a sound for later playback
   */
  async preload(key: string, source: AVPlaybackSource): Promise<void> {
    if (this.soundCache.has(key)) {
      return;
    }

    try {
      const { sound } = await Audio.Sound.createAsync(source, { shouldPlay: false });
      this.soundCache.set(key, sound);
    } catch (error) {
      console.warn(`SoundService: Failed to preload sound "${key}"`, error);
    }
  }

  /**
   * Preload multiple sounds
   */
  async preloadAll(sounds: Record<string, AVPlaybackSource>): Promise<void> {
    const promises = Object.entries(sounds).map(([key, source]) => this.preload(key, source));
    await Promise.all(promises);
  }

  /**
   * Play a preloaded sound
   */
  async play(key: string, options?: PlayOptions): Promise<void> {
    if (!this.config.enabled) return;

    const sound = this.soundCache.get(key);
    if (!sound) {
      console.warn(`SoundService: Sound "${key}" not found. Did you preload it?`);
      return;
    }

    try {
      const volume = options?.volume ?? this.config.defaultVolume ?? 1.0;
      const loop = options?.loop ?? false;
      const rate = options?.rate ?? 1.0;

      // Reset to beginning if already played
      await sound.setPositionAsync(0);
      await sound.setVolumeAsync(volume);
      await sound.setIsLoopingAsync(loop);
      await sound.setRateAsync(rate, true);
      await sound.playAsync();
    } catch (error) {
      console.warn(`SoundService: Failed to play sound "${key}"`, error);
    }
  }

  /**
   * Play a sound from source (not cached)
   */
  async playOnce(source: AVPlaybackSource, options?: PlayOptions): Promise<void> {
    if (!this.config.enabled) return;

    try {
      const { sound } = await Audio.Sound.createAsync(source, {
        shouldPlay: true,
        volume: options?.volume ?? this.config.defaultVolume ?? 1.0,
        isLooping: options?.loop ?? false,
        rate: options?.rate ?? 1.0,
      });

      // Unload when finished
      sound.setOnPlaybackStatusUpdate((status: AVPlaybackStatus) => {
        if (status.isLoaded && status.didJustFinish && !status.isLooping) {
          sound.unloadAsync();
        }
      });
    } catch (error) {
      console.warn('SoundService: Failed to play sound', error);
    }
  }

  /**
   * Stop a playing sound
   */
  async stop(key: string): Promise<void> {
    const sound = this.soundCache.get(key);
    if (sound) {
      try {
        await sound.stopAsync();
      } catch (error) {
        // Ignore errors when stopping
      }
    }
  }

  /**
   * Play background music
   */
  async playMusic(source: AVPlaybackSource, fadeIn = false): Promise<void> {
    if (!this.config.musicEnabled) return;

    // Stop current music
    await this.stopMusic();

    try {
      const { sound } = await Audio.Sound.createAsync(source, {
        shouldPlay: true,
        volume: fadeIn ? 0 : (this.config.musicVolume ?? 0.5),
        isLooping: true,
      });

      this.currentMusic = sound;

      // Fade in if requested
      if (fadeIn) {
        await this.fadeMusic(this.config.musicVolume ?? 0.5, 1000);
      }
    } catch (error) {
      console.warn('SoundService: Failed to play music', error);
    }
  }

  /**
   * Stop background music
   */
  async stopMusic(fadeOut = false): Promise<void> {
    if (!this.currentMusic) return;

    try {
      if (fadeOut) {
        await this.fadeMusic(0, 500);
      }
      await this.currentMusic.stopAsync();
      await this.currentMusic.unloadAsync();
    } catch (error) {
      // Ignore errors when stopping
    } finally {
      this.currentMusic = null;
    }
  }

  /**
   * Pause background music
   */
  async pauseMusic(): Promise<void> {
    if (this.currentMusic) {
      try {
        await this.currentMusic.pauseAsync();
      } catch (error) {
        // Ignore errors
      }
    }
  }

  /**
   * Resume background music
   */
  async resumeMusic(): Promise<void> {
    if (this.currentMusic && this.config.musicEnabled) {
      try {
        await this.currentMusic.playAsync();
      } catch (error) {
        // Ignore errors
      }
    }
  }

  /**
   * Fade music volume
   */
  private async fadeMusic(targetVolume: number, duration: number): Promise<void> {
    if (!this.currentMusic) return;

    const status = await this.currentMusic.getStatusAsync();
    if (!status.isLoaded) return;

    const currentVolume = status.volume;
    const steps = 20;
    const stepDuration = duration / steps;
    const volumeStep = (targetVolume - currentVolume) / steps;

    for (let i = 0; i < steps; i++) {
      const newVolume = currentVolume + volumeStep * (i + 1);
      await this.currentMusic?.setVolumeAsync(Math.max(0, Math.min(1, newVolume)));
      await new Promise((resolve) => setTimeout(resolve, stepDuration));
    }
  }

  /**
   * Set sound enabled state
   */
  setEnabled(enabled: boolean): void {
    this.config.enabled = enabled;
  }

  /**
   * Set music enabled state
   */
  setMusicEnabled(enabled: boolean): void {
    this.config.musicEnabled = enabled;
    if (!enabled) {
      this.stopMusic();
    }
  }

  /**
   * Set default volume
   */
  setVolume(volume: number): void {
    this.config.defaultVolume = Math.max(0, Math.min(1, volume));
  }

  /**
   * Set music volume
   */
  setMusicVolume(volume: number): void {
    this.config.musicVolume = Math.max(0, Math.min(1, volume));
    if (this.currentMusic) {
      this.currentMusic.setVolumeAsync(this.config.musicVolume);
    }
  }

  /**
   * Unload a specific sound
   */
  async unload(key: string): Promise<void> {
    const sound = this.soundCache.get(key);
    if (sound) {
      try {
        await sound.unloadAsync();
      } catch (error) {
        // Ignore errors
      }
      this.soundCache.delete(key);
    }
  }

  /**
   * Unload all sounds and cleanup
   */
  async cleanup(): Promise<void> {
    // Stop and unload music
    await this.stopMusic();

    // Unload all cached sounds
    const promises = Array.from(this.soundCache.values()).map((sound) =>
      sound.unloadAsync().catch(() => {})
    );
    await Promise.all(promises);
    this.soundCache.clear();
  }
}

// Export singleton instance
export const soundService = SoundService.getInstance();
