import React from 'react';
import { StyleSheet, View, Text, FlatList, TouchableOpacity } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import { FavoritesStackParamList } from '../navigation/types';
import { rehabDatabase } from '../data/rehabDatabase';
import { theme } from '../styles/theme';
import { useRehabStore } from '../store/useRehabStore';
import MedicalDisclaimer from '../components/common/MedicalDisclaimer';

type Props = NativeStackScreenProps<FavoritesStackParamList, 'Favorites'>;

export default function FavoritesScreen({ navigation }: Props) {
  const favorites = useRehabStore(state => state.favorites);

  // Resolve exercises from database
  const favoriteExercisesList: {
    id: string;
    name: string;
    category: string;
    conditionId: string;
    conditionName: string;
    sets: string;
    reps: string;
  }[] = [];

  for (const category of rehabDatabase) {
    for (const cond of category.conditions) {
      for (const ex of cond.exercises) {
        if (favorites.includes(ex.id)) {
          favoriteExercisesList.push({
            id: ex.id,
            name: ex.name,
            category: ex.category,
            conditionId: cond.id,
            conditionName: cond.name,
            sets: ex.sets,
            reps: ex.reps,
          });
        }
      }
    }
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={favoriteExercisesList}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>Saved Exercises</Text>
            <Text style={styles.subtitle}>
              Your favorited movements are saved here for quick, daily access.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() =>
              navigation.navigate('ExerciseDetail', {
                exerciseId: item.id,
                conditionId: item.conditionId,
              })
            }
            accessibilityRole="button"
            accessibilityLabel={`${item.name}, saved exercise from ${item.conditionName}`}
          >
            <View style={styles.cardHeader}>
              <View style={styles.textContainer}>
                <Text style={styles.cardTitle}>{item.name}</Text>
                <Text style={styles.conditionContext}>{item.conditionName}</Text>
              </View>
              <Ionicons name="star" size={24} color="#EAB308" />
            </View>
            <View style={styles.cardFooter}>
              <View style={styles.specBadge}>
                <Text style={styles.specBadgeText}>{item.category}</Text>
              </View>
              <Text style={styles.repsText}>{item.sets} • {item.reps}</Text>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="star-outline" size={60} color={theme.colors.textMuted} />
            <Text style={styles.emptyTitle}>No Saved Exercises</Text>
            <Text style={styles.emptyText}>
              Go to the care plans and tap the star icon on any exercise to save it here for quick access.
            </Text>
          </View>
        }
        ListFooterComponent={
          favoriteExercisesList.length > 0 ? (
            <MedicalDisclaimer showPainWarning={false} style={styles.disclaimer} />
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  listContent: {
    padding: theme.spacing.lg,
    flexGrow: 1,
  },
  header: {
    marginBottom: theme.spacing.lg,
  },
  title: {
    fontSize: theme.typography.sizes.titleLarge,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.textPrimary,
  },
  subtitle: {
    fontSize: theme.typography.sizes.bodyLarge,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.sm,
    lineHeight: 24,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderWidth: 1,
    borderRadius: theme.borderRadius.lg,
    padding: theme.layout.cardPadding,
    marginBottom: theme.spacing.md,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.md,
  },
  textContainer: {
    flex: 1,
    paddingRight: theme.spacing.md,
  },
  cardTitle: {
    fontSize: theme.typography.sizes.bodyLarge,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.textPrimary,
  },
  conditionContext: {
    fontSize: theme.typography.sizes.body,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 0.5,
    borderTopColor: theme.colors.border,
    paddingTop: theme.spacing.sm,
  },
  specBadge: {
    backgroundColor: theme.colors.primaryLight,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
  },
  specBadgeText: {
    fontSize: 12,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.primary,
  },
  repsText: {
    fontSize: theme.typography.sizes.body,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.textSecondary,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.xxl,
    paddingHorizontal: theme.spacing.lg,
  },
  emptyTitle: {
    fontSize: theme.typography.sizes.titleMedium,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.textPrimary,
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.sm,
  },
  emptyText: {
    fontSize: theme.typography.sizes.body,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  disclaimer: {
    marginTop: theme.spacing.xl,
  },
});
