export const theme = {
  colors: {
    background: '#FFFFFF',
    surface: '#F8FAFC',        // Extremely light slate-gray
    surfaceAlt: '#F1F5F9',     // Slightly darker slate-gray for headers/alternatives
    primary: '#0B69A3',        // Calm clinical/medical slate-blue (trustworthy, high contrast)
    primaryLight: '#E0F2FE',   // Light slate-blue tint for selections
    secondary: '#0D9488',      // Healing teal/green accent
    secondaryLight: '#CCFBF1', // Light teal tint
    textPrimary: '#0F172A',    // Near-black slate (high contrast, WCAG compliant > 4.5:1)
    textSecondary: '#475569',  // Medium slate-gray for descriptions
    textMuted: '#64748B',      // Lighter slate-gray for small metadata (min size 14px)
    border: '#E2E8F0',         // Soft borders for cards
    warning: '#D97706',        // Darker amber for legibility (avoid bright yellow)
    error: '#DC2626',          // Clear red for warnings/disclaimers
    success: '#15803D',        // Clear green for success/completion
  },
  typography: {
    // Senior-friendly typography settings. We default to larger font sizes.
    sizes: {
      disclaimer: 14,          // Accessible minimal caption
      body: 16,                // Standard body text
      bodyLarge: 18,           // Primary reading text for accessibility
      titleSmall: 20,          // Small headers / subheadings
      titleMedium: 22,         // Screen sub-headers / section titles
      titleLarge: 26,          // Screen header / main callouts
      titleHero: 32,           // Highlighted text
    },
    weights: {
      regular: '400' as const,
      medium: '500' as const,
      semibold: '600' as const,
      bold: '700' as const,
    },
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
  },
  borderRadius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    round: 9999,
  },
  layout: {
    minTapTarget: 48,          // Minimum height/width for buttons (48dp target)
    cardPadding: 16,
  }
};
