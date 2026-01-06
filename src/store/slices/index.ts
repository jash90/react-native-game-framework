/**
 * Store Slices
 *
 * Reusable state slices for game stores.
 */

export {
  createCoreSlice,
  initialCoreState,
  type CoreSlice,
  type CoreState,
  type CoreActions,
  type GamePhase,
} from './coreSlice';

export {
  createUISlice,
  initialUIState,
  type UISlice,
  type UIState,
  type UIActions,
  type ModalType,
  type Toast,
} from './uiSlice';

export {
  createSettingsSlice,
  initialSettingsState,
  type SettingsSlice,
  type SettingsState,
  type SettingsActions,
} from './settingsSlice';
