import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { theme } from '../styles/theme';
import { useRehabStore, getLocalDateString } from '../store/useRehabStore';
import { rehabDatabase } from '../data/rehabDatabase';
import MedicalDisclaimer from '../components/common/MedicalDisclaimer';

export default function ProgressScreen() {
  const currentStreak = useRehabStore(state => state.currentStreak);
  const completedDates = useRehabStore(state => state.completedDates);
  const completedExercisesByDate = useRehabStore(state => state.completedExercisesByDate);
  const resetAllProgress = useRehabStore(state => state.resetAllProgress);

  const todayStr = getLocalDateString();
  const completedTodayIds = completedExercisesByDate[todayStr] || [];

  // Count total completed exercises
  const totalCompletedCount = Object.values(completedExercisesByDate).reduce(
    (acc, val) => acc + val.length,
    0
  );

  // Resolve exercises completed today from database
  const completedTodayList: { id: string; name: string; category: string }[] = [];
  for (const category of rehabDatabase) {
    for (const cond of category.conditions) {
      for (const ex of cond.exercises) {
        if (completedTodayIds.includes(ex.id)) {
          // Avoid duplicate items in resolve list
          if (!completedTodayList.some(item => item.id === ex.id)) {
            completedTodayList.push({
              id: ex.id,
              name: ex.name,
              category: ex.category,
            });
          }
        }
      }
    }
  }

  // Generate last 7 days list for the weekly calendar visualization
  const getLast7Days = () => {
    const list = [];
    const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      
      const y = date.getFullYear();
      const m = String(date.getMonth() + 1).padStart(2, '0');
      const d = String(date.getDate()).padStart(2, '0');
      const dateKey = `${y}-${m}-${d}`;
      
      list.push({
        dateKey,
        dayName: weekdays[date.getDay()],
        dayNum: date.getDate(),
        isCompleted: completedDates.includes(dateKey),
        isToday: dateKey === todayStr,
      });
    }
    return list;
  };

  const last7Days = getLast7Days();

  const handleResetPress = () => {
    Alert.alert(
      'Reset Progress',
      'Are you sure you want to clear your entire exercises completion log and reset your daily streak? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset All',
          style: 'destructive',
          onPress: async () => {
            await resetAllProgress();
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {/* Streak Counter Widget */}
        <View style={styles.streakCard}>
          <View style={styles.streakBadgeContainer}>
            <View style={styles.fireBackground}>
              <Ionicons name="flame" size={42} color="#F97316" />
            </View>
            <Text style={styles.streakNumber}>{currentStreak}</Text>
            <Text style={styles.streakLabel}>Day Streak</Text>
          </View>
          <Text style={styles.streakMessage}>
            {currentStreak > 0
              ? 'Great job keeping up with your rehabilitation schedule! Consistency helps ligaments and muscles heal.'
              : 'Complete any exercise today to begin your rehabilitation habit streak!'}
          </Text>
        </View>

        {/* Weekly Activity Tracker Log */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Last 7 Days Progress</Text>
          <View style={styles.weekContainer}>
            {last7Days.map((day) => (
              <View key={day.dateKey} style={styles.dayColumn}>
                <Text style={styles.dayNameText}>{day.dayName}</Text>
                <View
                  style={[
                    styles.dayCircle,
                    day.isCompleted && styles.dayCircleCompleted,
                    day.isToday && styles.dayCircleToday,
                  ]}
                >
                  {day.isCompleted ? (
                    <Ionicons name="checkmark" size={18} color="#FFFFFF" />
                  ) : (
                    <Text
                      style={[
                        styles.dayNumText,
                        day.isToday && styles.dayNumTextToday,
                      ]}
                    >
                      {day.dayNum}
                    </Text>
                  )}
                </View>
                {day.isToday && <Text style={styles.todayIndicator}>Today</Text>}
              </View>
            ))}
          </View>
        </View>

        {/* Exercises completed today */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Completed Today</Text>
          {completedTodayList.length > 0 ? (
            completedTodayList.map((ex) => (
              <View key={ex.id} style={styles.completedExerciseRow}>
                <Ionicons name="checkmark-circle" size={24} color={theme.colors.success} style={styles.checkIcon} />
                <View style={styles.completedExInfo}>
                  <Text style={styles.completedExName}>{ex.name}</Text>
                  <Text style={styles.completedExCat}>{ex.category}</Text>
                </View>
              </View>
            ))
          ) : (
            <View style={styles.emptyCompletedContainer}>
              <Ionicons name="medical-outline" size={32} color={theme.colors.textMuted} />
              <Text style={styles.emptyCompletedText}>
                No exercises marked as completed today yet.
              </Text>
            </View>
          )}
        </View>

        {/* Lifetime Statistics */}
        <View style={styles.statsGrid}>
          <View style={styles.statsBox}>
            <Text style={styles.statsLabel}>Total Completed</Text>
            <Text style={styles.statsValue}>{totalCompletedCount}</Text>
            <Text style={styles.statsUnit}>Exercises</Text>
          </View>
          <View style={styles.statsBox}>
            <Text style={styles.statsLabel}>Active Days</Text>
            <Text style={styles.statsValue}>{completedDates.length}</Text>
            <Text style={styles.statsUnit}>Days Logged</Text>
          </View>
        </View>

        {/* Reset Progress Button */}
        <TouchableOpacity
          onPress={handleResetPress}
          style={styles.resetBtn}
          accessibilityRole="button"
          accessibilityLabel="Clear your complete exercise history"
        >
          <Ionicons name="trash-outline" size={16} color={theme.colors.error} style={{ marginRight: 6 }} />
          <Text style={styles.resetBtnText}>Clear Progress History</Text>
        </TouchableOpacity>

        <MedicalDisclaimer showPainWarning={false} style={styles.disclaimer} />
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
  streakCard: {
    backgroundColor: '#FFF7ED', // Soft orange tint
    borderColor: '#FED7AA',
    borderWidth: 1,
    borderRadius: theme.borderRadius.lg,
    padding: theme.layout.cardPadding,
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
  },
  streakBadgeContainer: {
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  fireBackground: {
    backgroundColor: '#FFEDD5',
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.round,
    marginBottom: theme.spacing.xs,
  },
  streakNumber: {
    fontSize: 42,
    fontWeight: theme.typography.weights.bold,
    color: '#EA580C',
  },
  streakLabel: {
    fontSize: theme.typography.sizes.bodyLarge,
    fontWeight: theme.typography.weights.bold,
    color: '#C2410C',
    marginTop: -theme.spacing.xs,
  },
  streakMessage: {
    fontSize: theme.typography.sizes.body,
    color: '#9A3412',
    textAlign: 'center',
    lineHeight: 22,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderWidth: 1,
    borderRadius: theme.borderRadius.lg,
    padding: theme.layout.cardPadding,
    marginBottom: theme.spacing.lg,
  },
  cardTitle: {
    fontSize: theme.typography.sizes.bodyLarge,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.md,
  },
  weekContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: theme.spacing.xs,
  },
  dayColumn: {
    alignItems: 'center',
    flex: 1,
  },
  dayNameText: {
    fontSize: 12,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.sm,
  },
  dayCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayCircleCompleted: {
    backgroundColor: theme.colors.success,
  },
  dayCircleToday: {
    borderColor: theme.colors.primary,
    borderWidth: 2,
  },
  dayNumText: {
    fontSize: 14,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.textSecondary,
  },
  dayNumTextToday: {
    color: theme.colors.primary,
  },
  todayIndicator: {
    fontSize: 9,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.primary,
    marginTop: 4,
    position: 'absolute',
    bottom: -14,
  },
  completedExerciseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
    backgroundColor: '#FFFFFF',
    borderColor: theme.colors.border,
    borderWidth: 1,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.sm,
  },
  checkIcon: {
    marginRight: theme.spacing.md,
  },
  completedExInfo: {
    flex: 1,
  },
  completedExName: {
    fontSize: theme.typography.sizes.body,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.textPrimary,
  },
  completedExCat: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginTop: 1,
  },
  emptyCompletedContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.md,
  },
  emptyCompletedText: {
    fontSize: theme.typography.sizes.body,
    color: theme.colors.textMuted,
    marginTop: theme.spacing.xs,
    textAlign: 'center',
  },
  statsGrid: {
    flexDirection: 'row',
    marginBottom: theme.spacing.xl,
    marginHorizontal: -theme.spacing.xs,
  },
  statsBox: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderWidth: 1,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    alignItems: 'center',
    marginHorizontal: theme.spacing.xs,
  },
  statsLabel: {
    fontSize: 12,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.textMuted,
    marginBottom: theme.spacing.xs,
  },
  statsValue: {
    fontSize: 28,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.primary,
  },
  statsUnit: {
    fontSize: 12,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.md,
    marginBottom: theme.spacing.lg,
  },
  resetBtnText: {
    fontSize: theme.typography.sizes.body,
    color: theme.colors.error,
    fontWeight: theme.typography.weights.bold,
  },
  disclaimer: {
    marginTop: theme.spacing.md,
  },
});
