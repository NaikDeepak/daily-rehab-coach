import { create } from 'zustand';
import { storageService, DEFAULT_PROGRESS } from '../services/storageService';
import { UserProgressState } from '../data/types';

// Helper to get local date string YYYY-MM-DD
export const getLocalDateString = (date: Date = new Date()): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

// Helper to get yesterday's date string YYYY-MM-DD
export const getYesterdayDateString = (date: Date = new Date()): string => {
  const yesterday = new Date(date);
  yesterday.setDate(yesterday.getDate() - 1);
  return getLocalDateString(yesterday);
};

interface RehabStoreState {
  isLoading: boolean;
  completedDates: string[];
  completedExercisesByDate: Record<string, string[]>;
  favorites: string[];
  currentStreak: number;
  lastCompletedDate: string | null;

  // Actions
  initializeStore: () => Promise<void>;
  toggleFavorite: (exerciseId: string) => Promise<void>;
  completeExercise: (exerciseId: string, dateStr?: string) => Promise<void>;
  uncompleteExercise: (exerciseId: string, dateStr?: string) => Promise<void>;
  checkStreakReset: () => Promise<void>;
  resetAllProgress: () => Promise<void>;
}

export const useRehabStore = create<RehabStoreState>((set, get) => ({
  isLoading: true,
  completedDates: [],
  completedExercisesByDate: {},
  favorites: [],
  currentStreak: 0,
  lastCompletedDate: null,

  initializeStore: async () => {
    set({ isLoading: true });
    const progress = await storageService.loadProgress();
    set({
      completedDates: progress.completedDates || [],
      completedExercisesByDate: progress.completedExercisesByDate || {},
      favorites: progress.favorites || [],
      currentStreak: progress.currentStreak || 0,
      lastCompletedDate: progress.lastCompletedDate || null,
      isLoading: false,
    });
    // Immediately check if the streak has lapsed
    await get().checkStreakReset();
  },

  toggleFavorite: async (exerciseId: string) => {
    const currentFavorites = get().favorites;
    const isFav = currentFavorites.includes(exerciseId);
    const updatedFavorites = isFav
      ? currentFavorites.filter(id => id !== exerciseId)
      : [...currentFavorites, exerciseId];

    set({ favorites: updatedFavorites });

    // Persist
    const state = get();
    await storageService.saveProgress({
      version: 1,
      completedDates: state.completedDates,
      completedExercisesByDate: state.completedExercisesByDate,
      favorites: state.favorites,
      currentStreak: state.currentStreak,
      lastCompletedDate: state.lastCompletedDate,
    });
  },

  completeExercise: async (exerciseId: string, dateStr = getLocalDateString()) => {
    const { completedExercisesByDate, completedDates, lastCompletedDate, currentStreak } = get();
    
    // 1. Update completedExercisesByDate
    const exercisesForDate = completedExercisesByDate[dateStr] || [];
    if (exercisesForDate.includes(exerciseId)) {
      return; // Already completed today
    }
    
    const updatedExercisesForDate = [...exercisesForDate, exerciseId];
    const updatedCompletedExercisesByDate = {
      ...completedExercisesByDate,
      [dateStr]: updatedExercisesForDate,
    };

    // 2. Update completedDates list if new date
    const updatedCompletedDates = completedDates.includes(dateStr)
      ? completedDates
      : [...completedDates, dateStr].sort(); // Keep sorted

    // 3. Streak Logic
    let newStreak = currentStreak;
    const yesterdayStr = getYesterdayDateString();

    if (lastCompletedDate === null) {
      // First time completing an exercise
      newStreak = 1;
    } else if (lastCompletedDate === dateStr) {
      // Already completed an exercise today, streak doesn't change
      newStreak = currentStreak;
    } else if (lastCompletedDate === yesterdayStr) {
      // Completed yesterday, extend streak
      newStreak = currentStreak + 1;
    } else {
      // Completed last time prior to yesterday, reset streak to 1
      newStreak = 1;
    }

    set({
      completedExercisesByDate: updatedCompletedExercisesByDate,
      completedDates: updatedCompletedDates,
      lastCompletedDate: dateStr,
      currentStreak: newStreak,
    });

    // Persist
    await storageService.saveProgress({
      version: 1,
      completedDates: get().completedDates,
      completedExercisesByDate: get().completedExercisesByDate,
      favorites: get().favorites,
      currentStreak: get().currentStreak,
      lastCompletedDate: get().lastCompletedDate,
    });
  },

  uncompleteExercise: async (exerciseId: string, dateStr = getLocalDateString()) => {
    const { completedExercisesByDate, completedDates } = get();
    
    const exercisesForDate = completedExercisesByDate[dateStr] || [];
    if (!exercisesForDate.includes(exerciseId)) {
      return; // Not completed
    }

    const updatedExercisesForDate = exercisesForDate.filter(id => id !== exerciseId);
    
    const updatedCompletedExercisesByDate = { ...completedExercisesByDate };
    if (updatedExercisesForDate.length === 0) {
      delete updatedCompletedExercisesByDate[dateStr];
    } else {
      updatedCompletedExercisesByDate[dateStr] = updatedExercisesForDate;
    }

    const updatedCompletedDates = updatedCompletedExercisesByDate[dateStr]
      ? completedDates
      : completedDates.filter(d => d !== dateStr);

    // Recalculate streak and lastCompletedDate
    let newLastCompletedDate: string | null = null;
    let newStreak = 0;

    if (updatedCompletedDates.length > 0) {
      // Sort to get chronological order
      const sortedDates = [...updatedCompletedDates].sort();
      newLastCompletedDate = sortedDates[sortedDates.length - 1];

      // Calculate streak retrospectively from the end
      let checkDate = new Date(newLastCompletedDate);
      let streakCount = 1;
      
      while (true) {
        const checkDateYesterday = new Date(checkDate);
        checkDateYesterday.setDate(checkDateYesterday.getDate() - 1);
        const checkDateYesterdayStr = getLocalDateString(checkDateYesterday);
        
        if (updatedCompletedDates.includes(checkDateYesterdayStr)) {
          streakCount++;
          checkDate = checkDateYesterday;
        } else {
          break;
        }
      }
      newStreak = streakCount;
    }

    set({
      completedExercisesByDate: updatedCompletedExercisesByDate,
      completedDates: updatedCompletedDates,
      lastCompletedDate: newLastCompletedDate,
      currentStreak: newStreak,
    });

    // Persist
    await storageService.saveProgress({
      version: 1,
      completedDates: get().completedDates,
      completedExercisesByDate: get().completedExercisesByDate,
      favorites: get().favorites,
      currentStreak: get().currentStreak,
      lastCompletedDate: get().lastCompletedDate,
    });
  },

  checkStreakReset: async () => {
    const { lastCompletedDate, currentStreak } = get();
    if (lastCompletedDate === null || currentStreak === 0) return;

    const todayStr = getLocalDateString();
    const yesterdayStr = getYesterdayDateString();

    // If last completed exercise was neither today nor yesterday, reset streak to 0
    if (lastCompletedDate !== todayStr && lastCompletedDate !== yesterdayStr) {
      set({ currentStreak: 0 });

      // Save updated streak
      await storageService.saveProgress({
        version: 1,
        completedDates: get().completedDates,
        completedExercisesByDate: get().completedExercisesByDate,
        favorites: get().favorites,
        currentStreak: 0,
        lastCompletedDate: get().lastCompletedDate,
      });
    }
  },

  resetAllProgress: async () => {
    await storageService.clearAllProgress();
    set({
      completedDates: [],
      completedExercisesByDate: {},
      favorites: [],
      currentStreak: 0,
      lastCompletedDate: null,
    });
  }
}));
