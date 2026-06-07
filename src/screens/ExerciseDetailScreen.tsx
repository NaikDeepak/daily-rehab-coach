import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import LottieView from 'lottie-react-native';

import { RehabStackParamList } from '../navigation/types';
import { rehabDatabase } from '../data/rehabDatabase';
import { theme } from '../styles/theme';
import { useRehabStore, getLocalDateString } from '../store/useRehabStore';
import { exerciseAnimations } from '../data/exerciseAnimations';
import MedicalDisclaimer from '../components/common/MedicalDisclaimer';

type Props = NativeStackScreenProps<RehabStackParamList, 'ExerciseDetail'>;

export default function ExerciseDetailScreen({ route, navigation }: Props) {
  const { exerciseId, conditionId } = route.params;

  // Zustand Store
  const favorites = useRehabStore(state => state.favorites);
  const toggleFavorite = useRehabStore(state => state.toggleFavorite);
  const completedExercisesByDate = useRehabStore(state => state.completedExercisesByDate);
  const completeExercise = useRehabStore(state => state.completeExercise);
  const uncompleteExercise = useRehabStore(state => state.uncompleteExercise);

  // Search database for the exercise
  let exercise: any = undefined;
  for (const category of rehabDatabase) {
    const cond = category.conditions.find(c => c.id === conditionId);
    if (cond) {
      exercise = cond.exercises.find(e => e.id === exerciseId);
      if (exercise) break;
    }
  }

  if (!exercise) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Exercise not found.</Text>
      </View>
    );
  }

  const todayStr = getLocalDateString();
  const isCompleted = (completedExercisesByDate[todayStr] || []).includes(exercise.id);
  const isFavorite = favorites.includes(exercise.id);
  const animationSource = exerciseAnimations[exercise.id as keyof typeof exerciseAnimations];

  const handleToggleComplete = () => {
    if (isCompleted) {
      uncompleteExercise(exercise.id, todayStr);
    } else {
      completeExercise(exercise.id, todayStr);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header Block */}
        <View style={styles.header}>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryBadgeText}>{exercise.category.toUpperCase()}</Text>
          </View>
          <View style={styles.titleRow}>
            <Text style={styles.title}>{exercise.name}</Text>
            <TouchableOpacity
              onPress={() => toggleFavorite(exercise.id)}
              style={styles.favoriteBtn}
              hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
              accessibilityLabel={isFavorite ? 'Remove from favorites' : 'Save to favorites'}
            >
              <Ionicons
                name={isFavorite ? 'star' : 'star-outline'}
                size={28}
                color={isFavorite ? '#EAB308' : theme.colors.textMuted}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Lottie Animation Player */}
        {animationSource ? (
          <View style={styles.animationContainer}>
            <LottieView
              source={animationSource}
              autoPlay
              loop
              style={styles.lottiePlayer}
            />
          </View>
        ) : null}

        {/* Quick Specs Grid */}
        <View style={styles.specsGrid}>
          <View style={styles.specBox}>
            <Text style={styles.specTitle}>REPS / SETS</Text>
            <Text style={styles.specValue}>{exercise.sets} of {exercise.reps.replace('2 sets of ', '').replace('3 sets of ', '')}</Text>
          </View>
          {exercise.holdDuration && (
            <View style={styles.specBox}>
              <Text style={styles.specTitle}>HOLD TIME</Text>
              <Text style={styles.specValue}>{exercise.holdDuration}</Text>
            </View>
          )}
          <View style={styles.specBox}>
            <Text style={styles.specTitle}>EQUIPMENT</Text>
            <Text style={styles.specValue}>{exercise.equipment}</Text>
          </View>
        </View>

        {/* Muscles targeted tag list */}
        <View style={styles.musclesContainer}>
          <Text style={styles.sectionLabel}>Target Muscles:</Text>
          <Text style={styles.musclesText}>{exercise.targetMuscles.join(', ')}</Text>
        </View>

        {/* Instructions Block */}
        <View style={styles.instructionsContainer}>
          <Text style={styles.sectionHeader}>How to Perform</Text>
          {exercise.instructions.map((step: string, index: number) => (
            <View key={index} style={styles.instructionStep}>
              <View style={styles.stepNumberCircle}>
                <Text style={styles.stepNumberText}>{index + 1}</Text>
              </View>
              <Text style={styles.stepText}>{step}</Text>
            </View>
          ))}
        </View>

        {/* Common Mistakes Block */}
        {exercise.commonMistakes && exercise.commonMistakes.length > 0 && (
          <View style={styles.mistakesContainer}>
            <View style={styles.mistakeHeader}>
              <Ionicons name="warning-outline" size={20} color={theme.colors.warning} />
              <Text style={styles.mistakeTitle}>Common Mistakes to Avoid</Text>
            </View>
            {exercise.commonMistakes.map((mistake: string, index: number) => (
              <Text key={index} style={styles.mistakeItem}>• {mistake}</Text>
            ))}
          </View>
        )}

        {/* Safety Warnings Block */}
        {exercise.warnings && exercise.warnings.length > 0 && (
          <View style={styles.warningBox}>
            <View style={styles.warningHeader}>
              <Ionicons name="alert-circle-outline" size={20} color={theme.colors.error} />
              <Text style={styles.warningTitle}>Pain & Safety Warnings</Text>
            </View>
            {exercise.warnings.map((warning: string, index: number) => (
              <Text key={index} style={styles.warningItem}>⚠️ {warning}</Text>
            ))}
            <Text style={styles.standardPainWarning}>
              If pain worsens or you feel sharp pinching sensations, stop this exercise immediately.
            </Text>
          </View>
        )}

        <MedicalDisclaimer showPainWarning={false} style={styles.disclaimer} />
      </ScrollView>

      {/* Floating Action Tap Bar */}
      <View style={styles.actionFooter}>
        <TouchableOpacity
          style={[styles.completeBtn, isCompleted && styles.completedBtn]}
          onPress={handleToggleComplete}
          accessibilityRole="button"
          accessibilityLabel={isCompleted ? 'Mark exercise incomplete' : 'Mark exercise complete'}
        >
          <Ionicons
            name={isCompleted ? 'checkmark-circle-outline' : 'ellipse-outline'}
            size={24}
            color="#FFFFFF"
            style={styles.btnIcon}
          />
          <Text style={styles.completeBtnText}>
            {isCompleted ? 'Completed Today' : 'Mark Completed Today'}
          </Text>
        </TouchableOpacity>
      </View>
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
    paddingBottom: 90, // Spacing for floating footer
  },
  header: {
    marginBottom: theme.spacing.lg,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: theme.colors.secondaryLight,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
    marginBottom: theme.spacing.sm,
  },
  categoryBadgeText: {
    fontSize: 12,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.secondary,
    letterSpacing: 1,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  title: {
    fontSize: theme.typography.sizes.titleLarge,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.textPrimary,
    flex: 1,
    paddingRight: theme.spacing.md,
  },
  favoriteBtn: {
    padding: theme.spacing.xs,
  },
  specsGrid: {
    flexDirection: 'row',
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderWidth: 1,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.lg,
  },
  specBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.xs,
  },
  specTitle: {
    fontSize: 12,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.textMuted,
    marginBottom: theme.spacing.xs,
    letterSpacing: 0.5,
  },
  specValue: {
    fontSize: theme.typography.sizes.body,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.textPrimary,
    textAlign: 'center',
  },
  musclesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: theme.spacing.lg,
  },
  sectionLabel: {
    fontSize: theme.typography.sizes.body,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.textPrimary,
    marginRight: theme.spacing.xs,
  },
  musclesText: {
    fontSize: theme.typography.sizes.body,
    color: theme.colors.textSecondary,
  },
  instructionsContainer: {
    marginBottom: theme.spacing.xl,
  },
  sectionHeader: {
    fontSize: theme.typography.sizes.titleSmall,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    paddingBottom: theme.spacing.xs,
  },
  instructionStep: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.lg,
  },
  stepNumberCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.md,
    marginTop: 2,
  },
  stepNumberText: {
    fontSize: 14,
    fontWeight: theme.typography.weights.bold,
    color: '#FFFFFF',
  },
  stepText: {
    flex: 1,
    fontSize: theme.typography.sizes.bodyLarge, // Larger body text for senior readability
    color: theme.colors.textPrimary,
    lineHeight: 26,
  },
  mistakesContainer: {
    backgroundColor: '#FFFBEB', // Soft yellow/amber box
    borderColor: '#FDE68A',
    borderWidth: 1,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.xl,
  },
  mistakeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  mistakeTitle: {
    fontSize: theme.typography.sizes.bodyLarge,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.warning,
    marginLeft: theme.spacing.sm,
  },
  mistakeItem: {
    fontSize: theme.typography.sizes.body,
    color: theme.colors.textPrimary,
    lineHeight: 22,
    marginBottom: theme.spacing.xs,
  },
  warningBox: {
    backgroundColor: '#FEF2F2', // Soft red box
    borderColor: '#FCA5A5',
    borderWidth: 1.5,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.xl,
  },
  warningHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  warningTitle: {
    fontSize: theme.typography.sizes.bodyLarge,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.error,
    marginLeft: theme.spacing.sm,
  },
  warningItem: {
    fontSize: theme.typography.sizes.body,
    color: theme.colors.textPrimary,
    lineHeight: 22,
    marginBottom: theme.spacing.xs,
  },
  standardPainWarning: {
    marginTop: theme.spacing.sm,
    fontSize: theme.typography.sizes.body,
    fontWeight: theme.typography.weights.bold,
    color: '#991B1B',
    lineHeight: 22,
  },
  disclaimer: {
    marginTop: theme.spacing.md,
  },
  actionFooter: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    padding: theme.spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  completeBtn: {
    backgroundColor: theme.colors.primary,
    height: theme.layout.minTapTarget + 4,
    borderRadius: theme.borderRadius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  completedBtn: {
    backgroundColor: theme.colors.success,
  },
  completeBtnText: {
    color: '#FFFFFF',
    fontSize: theme.typography.sizes.bodyLarge,
    fontWeight: theme.typography.weights.bold,
    marginLeft: theme.spacing.sm,
  },
  btnIcon: {
    marginTop: 1,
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
  animationContainer: {
    width: '100%',
    height: 250,
    backgroundColor: '#FFFFFF',
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.lg,
    overflow: 'hidden',
  },
  lottiePlayer: {
    width: '100%',
    height: '100%',
  },
});
