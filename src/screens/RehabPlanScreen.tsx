import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Pressable,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import { RehabStackParamList } from '../navigation/types';
import { rehabDatabase } from '../data/rehabDatabase';
import { theme } from '../styles/theme';
import { useRehabStore, getLocalDateString } from '../store/useRehabStore';
import MedicalDisclaimer from '../components/common/MedicalDisclaimer';

type Props = NativeStackScreenProps<RehabStackParamList, 'RehabPlan'>;

const SECTION_ORDER = ['Warmup', 'Stretching', 'Strengthening', 'Cool Down', 'Recovery'] as const;

export default function RehabPlanScreen({ route, navigation }: Props) {
  const { conditionId, bodyPartId } = route.params;

  // Zustand Store
  const favorites = useRehabStore(state => state.favorites);
  const toggleFavorite = useRehabStore(state => state.toggleFavorite);
  const completedExercisesByDate = useRehabStore(state => state.completedExercisesByDate);
  const completeExercise = useRehabStore(state => state.completeExercise);
  const uncompleteExercise = useRehabStore(state => state.uncompleteExercise);

  // Find the current condition
  const category = rehabDatabase.find(c => c.id === bodyPartId);
  const condition = category?.conditions.find(cond => cond.id === conditionId);

  if (!condition) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Rehab plan not found.</Text>
      </View>
    );
  }

  const todayStr = getLocalDateString();
  const completedToday = completedExercisesByDate[todayStr] || [];
  const exercises = condition.exercises;

  // Group exercises by category
  const groupedExercises = exercises.reduce((acc, exercise) => {
    const cat = exercise.category;
    if (!acc[cat]) {
      acc[cat] = [];
    }
    acc[cat].push(exercise);
    return acc;
  }, {} as Record<string, typeof exercises>);

  // Progress metrics
  const totalCount = exercises.length;
  const completedCount = exercises.filter(ex => completedToday.includes(ex.id)).length;
  const completionPercentage = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  const handleToggleComplete = (exerciseId: string) => {
    if (completedToday.includes(exerciseId)) {
      uncompleteExercise(exerciseId, todayStr);
    } else {
      completeExercise(exerciseId, todayStr);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Progress Tracker Card */}
        <View style={styles.progressCard}>
          <Text style={styles.progressTitle}>Today's Completion</Text>
          <View style={styles.progressBarBackground}>
            <View style={[styles.progressBarFill, { width: `${completionPercentage}%` }]} />
          </View>
          <View style={styles.progressLabels}>
            <Text style={styles.progressPercentage}>{Math.round(completionPercentage)}% Done</Text>
            <Text style={styles.progressCount}>{completedCount} of {totalCount} completed</Text>
          </View>
        </View>

        {/* Grouped Exercise List */}
        {SECTION_ORDER.map((sectionName) => {
          const sectionExercises = groupedExercises[sectionName];
          if (!sectionExercises || sectionExercises.length === 0) return null;

          return (
            <View key={sectionName} style={styles.sectionContainer}>
              <View style={styles.sectionHeaderRow}>
                <View style={styles.sectionMarker} />
                <Text style={styles.sectionHeader}>{sectionName}</Text>
              </View>

              {sectionExercises.map((exercise) => {
                const isCompleted = completedToday.includes(exercise.id);
                const isFavorite = favorites.includes(exercise.id);

                return (
                  <View key={exercise.id} style={[styles.exerciseCard, isCompleted && styles.completedCard]}>
                    <Pressable
                      style={styles.cardMainArea}
                      onPress={() =>
                        navigation.navigate('ExerciseDetail', {
                          exerciseId: exercise.id,
                          conditionId: condition.id,
                        })
                      }
                      accessibilityRole="button"
                      accessibilityLabel={`View ${exercise.name} instructions`}
                    >
                      <View style={styles.cardHeader}>
                        <Text style={[styles.exerciseName, isCompleted && styles.completedText]}>
                          {exercise.name}
                        </Text>
                        
                        {/* Star Favorite Button */}
                        <TouchableOpacity
                          onPress={() => toggleFavorite(exercise.id)}
                          style={styles.favoriteButton}
                          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                          accessibilityLabel={isFavorite ? 'Remove from favorites' : 'Save to favorites'}
                        >
                          <Ionicons
                            name={isFavorite ? 'star' : 'star-outline'}
                            size={24}
                            color={isFavorite ? '#EAB308' : theme.colors.textMuted}
                          />
                        </TouchableOpacity>
                      </View>

                      <View style={styles.specificationsRow}>
                        <View style={styles.specTag}>
                          <Ionicons name="repeat" size={14} color={theme.colors.primary} />
                          <Text style={styles.specTagText}>{exercise.sets} ({exercise.reps})</Text>
                        </View>
                        {exercise.holdDuration && (
                          <View style={styles.specTag}>
                            <Ionicons name="time-outline" size={14} color={theme.colors.primary} />
                            <Text style={styles.specTagText}>{exercise.holdDuration}</Text>
                          </View>
                        )}
                        <View style={styles.specTag}>
                          <Ionicons name="barbell-outline" size={14} color={theme.colors.primary} />
                          <Text style={styles.specTagText}>{exercise.equipment}</Text>
                        </View>
                      </View>

                      <Text style={styles.musclesText}>
                        Targets: {exercise.targetMuscles.join(', ')}
                      </Text>
                      
                      <Text style={styles.viewDetailsText}>
                        Tap card to view guided instructions & warnings
                      </Text>
                    </Pressable>

                    {/* Completion Checkbox Container (Strict 48px tap target) */}
                    <TouchableOpacity
                      onPress={() => handleToggleComplete(exercise.id)}
                      style={[styles.checkboxContainer, isCompleted && styles.checkboxCompleted]}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: isCompleted }}
                      accessibilityLabel={`Mark ${exercise.name} as ${isCompleted ? 'incomplete' : 'complete'}`}
                    >
                      <Ionicons
                        name={isCompleted ? 'checkmark-circle' : 'ellipse-outline'}
                        size={32}
                        color={isCompleted ? '#FFFFFF' : theme.colors.primary}
                      />
                      <Text style={[styles.checkboxLabel, isCompleted && styles.checkboxLabelCompleted]}>
                        {isCompleted ? 'Done' : 'Complete'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                );
              })}
            </View>
          );
        })}

        <MedicalDisclaimer showPainWarning={true} style={styles.disclaimer} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    padding: theme.spacing.lg,
  },
  progressCard: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderWidth: 1,
    borderRadius: theme.borderRadius.lg,
    padding: theme.layout.cardPadding,
    marginBottom: theme.spacing.xl,
  },
  progressTitle: {
    fontSize: theme.typography.sizes.bodyLarge,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.sm,
  },
  progressBarBackground: {
    height: 12,
    backgroundColor: theme.colors.border,
    borderRadius: theme.borderRadius.round,
    overflow: 'hidden',
    marginBottom: theme.spacing.sm,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: theme.colors.secondary,
    borderRadius: theme.borderRadius.round,
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressPercentage: {
    fontSize: theme.typography.sizes.body,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.secondary,
  },
  progressCount: {
    fontSize: theme.typography.sizes.disclaimer,
    color: theme.colors.textSecondary,
    fontWeight: theme.typography.weights.medium,
  },
  sectionContainer: {
    marginBottom: theme.spacing.xl,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  sectionMarker: {
    width: 6,
    height: 24,
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.sm,
    marginRight: theme.spacing.sm,
  },
  sectionHeader: {
    fontSize: theme.typography.sizes.titleSmall,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.textPrimary,
    letterSpacing: 0.5,
  },
  exerciseCard: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderWidth: 1,
    borderRadius: theme.borderRadius.lg,
    marginBottom: theme.spacing.md,
    overflow: 'hidden',
  },
  completedCard: {
    backgroundColor: '#F0FDF4', // Very light success green tint
    borderColor: '#BBF7D0',
  },
  cardMainArea: {
    padding: theme.layout.cardPadding,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.sm,
  },
  exerciseName: {
    fontSize: theme.typography.sizes.bodyLarge,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.textPrimary,
    flex: 1,
    paddingRight: theme.spacing.sm,
  },
  completedText: {
    color: theme.colors.textSecondary,
    textDecorationLine: 'none', // Avoid text strikeout to support readability, keep it simple
  },
  favoriteButton: {
    padding: theme.spacing.xs,
    marginTop: -theme.spacing.xs,
  },
  specificationsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -theme.spacing.xs,
    marginBottom: theme.spacing.sm,
  },
  specTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.primaryLight,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
    margin: theme.spacing.xs,
  },
  specTagText: {
    fontSize: theme.typography.sizes.disclaimer,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.primary,
    marginLeft: theme.spacing.xs,
  },
  musclesText: {
    fontSize: theme.typography.sizes.body,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
  },
  viewDetailsText: {
    fontSize: theme.typography.sizes.disclaimer,
    color: theme.colors.primary,
    fontWeight: theme.typography.weights.semibold,
    marginTop: theme.spacing.xs,
  },
  checkboxContainer: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EEF2F6', // Safe light grey touch bar
    paddingVertical: theme.spacing.sm,
  },
  checkboxCompleted: {
    backgroundColor: theme.colors.success,
  },
  checkboxLabel: {
    fontSize: theme.typography.sizes.body,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.primary,
    marginLeft: theme.spacing.sm,
  },
  checkboxLabelCompleted: {
    color: '#FFFFFF',
  },
  disclaimer: {
    marginTop: theme.spacing.lg,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.xl,
    backgroundColor: '#FFFFFF',
  },
  errorText: {
    fontSize: theme.typography.sizes.bodyLarge,
    color: theme.colors.error,
    fontWeight: theme.typography.weights.bold,
  },
});
