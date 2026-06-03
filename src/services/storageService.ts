import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserProgressState } from '../data/types';

const STORAGE_KEY = '@daily_rehab_coach_progress_v1';
const CURRENT_VERSION = 1;

export const DEFAULT_PROGRESS: UserProgressState = {
  version: CURRENT_VERSION,
  completedDates: [],
  completedExercisesByDate: {},
  favorites: [],
  currentStreak: 0,
  lastCompletedDate: null,
};

/**
 * Migration helper function.
 * If data structure changes in the future, add conversion steps here.
 */
function migrateData(loadedData: any): UserProgressState {
  let migrated = { ...loadedData };

  // If no version exists, set to base version
  if (!migrated.version) {
    migrated.version = 1;
  }

  // Example migration block for future usage:
  // if (migrated.version < 2) {
  //   migrated.newField = defaultValue;
  //   migrated.version = 2;
  // }

  migrated.version = CURRENT_VERSION; // Ensure up-to-date
  return migrated as UserProgressState;
}

export const storageService = {
  /**
   * Loads user progress from local storage.
   */
  async loadProgress(): Promise<UserProgressState> {
    try {
      const dataStr = await AsyncStorage.getItem(STORAGE_KEY);
      if (!dataStr) {
        return DEFAULT_PROGRESS;
      }
      
      const parsed = JSON.parse(dataStr);
      
      // Perform structural migrations if version mismatch
      if (parsed.version !== CURRENT_VERSION) {
        const migrated = migrateData(parsed);
        // Persist the migrated data
        await this.saveProgress(migrated);
        return migrated;
      }

      return parsed as UserProgressState;
    } catch (error) {
      console.error('Error loading progress from storage:', error);
      return DEFAULT_PROGRESS; // Fallback to safe default on error
    }
  },

  /**
   * Saves user progress to local storage.
   */
  async saveProgress(state: UserProgressState): Promise<void> {
    try {
      const stateToSave = {
        ...state,
        version: CURRENT_VERSION,
      };
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
    } catch (error) {
      console.error('Error saving progress to storage:', error);
    }
  },

  /**
   * Resets all user progress data (clears state).
   */
  async clearAllProgress(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('Error clearing progress from storage:', error);
    }
  }
};
export default storageService;
