import React from 'react';
import { StyleSheet, View, Text, FlatList, TouchableOpacity } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import { RehabStackParamList } from '../navigation/types';
import { rehabDatabase } from '../data/rehabDatabase';
import { theme } from '../styles/theme';
import MedicalDisclaimer from '../components/common/MedicalDisclaimer';

type Props = NativeStackScreenProps<RehabStackParamList, 'CategoryDetails'>;

export default function CategoryDetailsScreen({ route, navigation }: Props) {
  const { bodyPartId } = route.params;

  // Find the category in database
  const category = rehabDatabase.find(c => c.id === bodyPartId);

  if (!category) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Body part category not found.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={category.conditions}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>{category.name} Care Plans</Text>
            <Text style={styles.subtitle}>
              Select a specialized rehabilitation exercise sequence below. These educational guides are designed for recovery, mobility, and stability.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() =>
              navigation.navigate('RehabPlan', {
                conditionId: item.id,
                conditionName: item.name,
                bodyPartId: category.id,
              })
            }
            accessibilityRole="button"
            accessibilityLabel={`${item.name} plan, ${item.description}`}
          >
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>{item.name}</Text>
              <Ionicons name="arrow-forward-circle" size={26} color={theme.colors.primary} />
            </View>
            <Text style={styles.cardDescription}>{item.description}</Text>
            <View style={styles.cardFooter}>
              <Ionicons name="list" size={16} color={theme.colors.textMuted} style={styles.listIcon} />
              <Text style={styles.exerciseCount}>
                {item.exercises.length} Guided {item.exercises.length === 1 ? 'Exercise' : 'Exercises'}
              </Text>
            </View>
          </TouchableOpacity>
        )}
        ListFooterComponent={
          <MedicalDisclaimer showPainWarning={true} style={styles.disclaimer} />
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
    marginBottom: theme.spacing.lg,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  cardTitle: {
    fontSize: theme.typography.sizes.titleSmall,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.textPrimary,
    flex: 1,
    paddingRight: theme.spacing.md,
  },
  cardDescription: {
    fontSize: theme.typography.sizes.body,
    color: theme.colors.textSecondary,
    lineHeight: 22,
    marginBottom: theme.spacing.md,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 0.5,
    borderTopColor: theme.colors.border,
    paddingTop: theme.spacing.md,
  },
  listIcon: {
    marginRight: theme.spacing.xs,
  },
  exerciseCount: {
    fontSize: theme.typography.sizes.disclaimer,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.textMuted,
  },
  disclaimer: {
    marginTop: theme.spacing.xl,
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
