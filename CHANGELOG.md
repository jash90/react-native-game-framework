# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-01-06

### Added

- Initial release
- **Core Classes**
  - `BaseGridManager` - Abstract grid management with tile operations
  - `BaseScoreCalculator` - Scoring system with combo multipliers
  - `BaseValidator` - Selection and submission validation
  - `BaseOrchestrator` - Game flow coordination

- **Store Factory**
  - `createGameStore` - Type-safe Zustand store creation
  - `createGridUpdater` - Efficient grid state updates
  - `createSelectionUpdater` - Selection state management

- **Hooks**
  - `useGameTimer` - Timer with pause/resume functionality
  - `usePhaseRecovery` - Phase state machine
  - `useSelection` - Grid selection with adjacency rules
  - `useGridDimensions` - Responsive sizing

- **Components**
  - `BaseTileComponent` - Animated tile with Reanimated
  - `BaseGridComponent` - Responsive grid container

- **Utilities**
  - Grid helpers (position calculations, adjacency, neighbors)
  - Structural sharing for performance optimization
  - Type definitions for grid-based games

### Dependencies

- Peer dependencies: React, React Native, Zustand, React Native Reanimated
