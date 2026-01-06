/**
 * Game Configuration Provider
 *
 * React context provider for game configuration.
 */

import React, { createContext, useContext, useMemo, useEffect, type ReactNode } from 'react';
import { type GameConfig } from './GameConfig';
import { storageService } from '../services/StorageService';
import { soundService } from '../services/SoundService';
import { hapticsService } from '../services/HapticsService';

interface GameConfigContextValue {
  config: GameConfig;
}

const GameConfigContext = createContext<GameConfigContextValue | null>(null);

export interface GameConfigProviderProps {
  /** Game configuration */
  config: GameConfig;
  /** Children */
  children: ReactNode;
}

/**
 * Game Configuration Provider
 *
 * @example
 * ```tsx
 * const config = createGameConfig({
 *   id: 'my-game',
 *   name: 'My Game',
 *   features: { timer: true, haptics: true },
 * });
 *
 * function App() {
 *   return (
 *     <GameConfigProvider config={config}>
 *       <ThemeProvider>
 *         <MyGame />
 *       </ThemeProvider>
 *     </GameConfigProvider>
 *   );
 * }
 * ```
 */
export function GameConfigProvider({ config, children }: GameConfigProviderProps) {
  // Initialize services based on config
  useEffect(() => {
    // Configure storage
    if (config.storagePrefix) {
      storageService.setConfig({ prefix: config.storagePrefix });
    }

    // Configure sound
    if (config.features.sound || config.features.music) {
      soundService.initialize({
        enabled: config.features.sound,
        musicEnabled: config.features.music,
        defaultVolume: config.audio?.soundVolume,
        musicVolume: config.audio?.musicVolume,
      });
    }

    // Configure haptics
    if (config.features.haptics !== undefined) {
      hapticsService.setEnabled(config.features.haptics);
    }
  }, [config]);

  const value = useMemo<GameConfigContextValue>(
    () => ({
      config,
    }),
    [config]
  );

  return (
    <GameConfigContext.Provider value={value}>
      {children}
    </GameConfigContext.Provider>
  );
}

/**
 * Hook to access game configuration
 *
 * @example
 * ```tsx
 * function MyComponent() {
 *   const { config } = useGameConfig();
 *
 *   return (
 *     <Text>{config.name}</Text>
 *   );
 * }
 * ```
 */
export function useGameConfig(): GameConfigContextValue {
  const context = useContext(GameConfigContext);

  if (!context) {
    throw new Error('useGameConfig must be used within a GameConfigProvider');
  }

  return context;
}

/**
 * Hook to check if a feature is enabled
 *
 * @example
 * ```tsx
 * function MyComponent() {
 *   const hasTimer = useFeatureEnabled('timer');
 *   const hasHaptics = useFeatureEnabled('haptics');
 *
 *   return (
 *     <>
 *       {hasTimer && <TimerDisplay time={time} />}
 *       <Button onPress={() => hasHaptics && haptics.tap()} />
 *     </>
 *   );
 * }
 * ```
 */
export function useFeatureEnabled(feature: keyof GameConfig['features']): boolean {
  const { config } = useGameConfig();
  return config.features[feature] ?? false;
}
