# React Native Game Framework

Universal framework for building grid-based mobile games with React Native.

## Features

- **Abstract Base Classes** - Extend `BaseGridManager`, `BaseScoreCalculator`, `BaseOrchestrator` for your game logic
- **Generic Store Factory** - Create type-safe Zustand stores with `createGameStore`
- **Reusable Hooks** - Timer management, phase control, selection handling
- **Base Components** - Animated `BaseTile` and responsive `BaseGrid` components
- **Utility Functions** - Grid helpers, position calculations, structural sharing for performance
- **TypeScript First** - Full type safety with generic types

## Installation

```bash
npm install react-native-game-framework
# or
yarn add react-native-game-framework
```

### Peer Dependencies

Make sure you have these installed:

```bash
npm install react react-native zustand react-native-reanimated
```

## Quick Start

### 1. Define Your Tile Type

```typescript
import { BaseTile } from 'react-native-game-framework';

interface MyTile extends BaseTile {
  data: {
    value: number;
    color: string;
  };
}
```

### 2. Create Your Grid Manager

```typescript
import { BaseGridManager } from 'react-native-game-framework';

class MyGameGridManager extends BaseGridManager<MyTile, MyMatch, MyConfig> {
  protected createTile(row: number, col: number): MyTile {
    return {
      id: this.generateId(),
      position: { row, col },
      isSelected: false,
      isAnimating: false,
      data: {
        value: Math.floor(Math.random() * 6),
        color: this.getRandomColor(),
      },
    };
  }

  findMatches(positions: CellPosition[]): MyMatch[] {
    // Implement your match logic
  }

  hasValidMoves(): boolean {
    // Check if any valid moves exist
  }
}
```

### 3. Create Your Store

```typescript
import { createGameStore, BaseGameState, BaseGameActions } from 'react-native-game-framework';

interface MyGameState extends BaseGameState<MyTile, 'idle' | 'playing' | 'gameOver'> {
  score: number;
}

interface MyGameActions extends BaseGameActions {
  selectTile: (position: CellPosition) => void;
  submitSelection: () => void;
}

const useGameStore = createGameStore<MyTile, MyGameState, MyGameActions>({
  initialState: {
    grid: [],
    phase: 'idle',
    score: 0,
  },
  createActions: (set, get) => ({
    selectTile: (position) => { /* ... */ },
    submitSelection: () => { /* ... */ },
  }),
});
```

### 4. Build Your UI

```typescript
import { BaseGridComponent, BaseTileComponent } from 'react-native-game-framework';

function GameScreen() {
  const { grid, selectTile } = useGameStore();

  return (
    <BaseGridComponent
      grid={grid}
      onTilePress={selectTile}
      renderTile={(tile, size, onPress) => (
        <BaseTileComponent
          key={tile.id}
          tile={tile}
          size={size}
          onPress={onPress}
          renderContent={(t) => <TileContent tile={t} />}
        />
      )}
    />
  );
}
```

## API Reference

### Core Classes

| Class | Description |
|-------|-------------|
| `BaseGridManager` | Abstract class for grid operations, tile management, match detection |
| `BaseScoreCalculator` | Abstract class for scoring logic with combo system |
| `BaseValidator` | Abstract class for selection and submission validation |
| `BaseOrchestrator` | Abstract class for game flow coordination |

### Store

| Export | Description |
|--------|-------------|
| `createGameStore` | Factory function to create typed Zustand store |
| `createGridUpdater` | Helper for efficient grid updates |
| `createSelectionUpdater` | Helper for selection state management |

### Hooks

| Hook | Description |
|------|-------------|
| `useGameTimer` | Countdown/countup timer with pause/resume |
| `usePhaseRecovery` | Phase state machine management |
| `useSelection` | Grid selection handling with adjacency rules |
| `useGridDimensions` | Responsive grid sizing |

### Components

| Component | Description |
|-----------|-------------|
| `BaseTileComponent` | Animated tile with selection/match states |
| `BaseGridComponent` | Responsive grid container |

### Utilities

| Category | Functions |
|----------|-----------|
| Position | `positionsEqual`, `areAdjacent`, `getNeighbors`, `manhattanDistance` |
| Grid | `createEmptyGrid`, `cloneGrid`, `getTileAt`, `forEachPosition` |
| Performance | `updateGridWithStructuralSharing`, `createGridSelector` |

## Examples

See the [examples](./docs/examples.md) directory for complete implementations:

- Match-3 Puzzle Game
- Word Game (like Boggle)
- Memory/Concentration Game

## Architecture

```
react-native-game-framework/
├── src/
│   ├── core/           # Base classes (GridManager, ScoreCalculator, Validator)
│   ├── store/          # Zustand store factory
│   ├── hooks/          # Reusable React hooks
│   ├── services/       # Orchestration services
│   ├── components/     # Base UI components
│   ├── types/          # TypeScript type definitions
│   └── utils/          # Utility functions
```

## Performance

The framework is optimized for React Native performance:

- **Structural Sharing** - Only re-renders changed tiles
- **Memoization** - Components are memo-wrapped by default
- **Efficient Selectors** - `createGridSelector` for optimal Zustand subscriptions
- **Reanimated** - Native thread animations for 60fps

## License

MIT

## Contributing

Contributions are welcome! Please read our contributing guidelines before submitting PRs.

## Changelog

See [CHANGELOG.md](./CHANGELOG.md) for release history.
