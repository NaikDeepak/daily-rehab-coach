import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../styles/theme';

interface MedicalDisclaimerProps {
  showPainWarning?: boolean;
  style?: any;
}

export default function MedicalDisclaimer({ showPainWarning = true, style }: MedicalDisclaimerProps) {
  return (
    <View style={[styles.container, style]}>
      <View style={styles.headerRow}>
        <Ionicons name="alert-circle" size={24} color={theme.colors.error} style={styles.icon} />
        <Text style={styles.title}>Medical Disclaimer</Text>
      </View>
      
      <Text style={styles.text}>
        Educational exercises only. Consult your doctor or physiotherapist before starting rehabilitation exercises.
      </Text>
      
      {showPainWarning && (
        <View style={styles.warningContainer}>
          <Text style={styles.warningText}>
            ⚠️ If pain worsens, stop immediately and seek medical guidance.
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FEF2F2', // Soft red/pink tint
    borderColor: '#FCA5A5',     // Soft red border
    borderWidth: 1.5,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.lg,
    marginVertical: theme.spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  icon: {
    marginRight: theme.spacing.sm,
  },
  title: {
    fontSize: theme.typography.sizes.bodyLarge,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.error,
  },
  text: {
    fontSize: theme.typography.sizes.body,
    color: theme.colors.textPrimary,
    lineHeight: 22,
  },
  warningContainer: {
    marginTop: theme.spacing.sm,
    paddingTop: theme.spacing.xs,
    borderTopWidth: 0.5,
    borderTopColor: '#FECACA',
  },
  warningText: {
    fontSize: theme.typography.sizes.body,
    fontWeight: theme.typography.weights.bold,
    color: '#991B1B', // Deep red for readability
    lineHeight: 22,
  },
});
