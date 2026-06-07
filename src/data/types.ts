export interface Exercise {
  id: string;
  name: string;
  category: 'Warmup' | 'Stretching' | 'Strengthening' | 'Cool Down' | 'Recovery';
  reps: string;
  sets: string;
  holdDuration?: string;
  daysPerWeek: string;
  targetMuscles: string[];
  equipment: string;
  instructions: string[];
  warnings: string[];
  commonMistakes: string[];
  tags?: string[];
  illustrationUri?: string;
  animationUri?: string;
  metadata?: Record<string, any>;
}

export interface Condition {
  id: string;
  name: string;
  description: string;
  exercises: Exercise[];
  tags?: string[];
  metadata?: Record<string, any>;
}

export interface BodyPartCategory {
  id: string;
  name: string;
  description: string;
  iconName: string;
  conditions: Condition[];
  metadata?: Record<string, any>;
}

export interface UserProgressState {
  version: number;
  completedDates: string[];
  completedExercisesByDate: Record<string, string[]>;
  favorites: string[];
  currentStreak: number;
  lastCompletedDate: string | null;
  metadata?: Record<string, any>;
}
