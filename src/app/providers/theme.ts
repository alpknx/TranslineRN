export const theme = {
  colors: {
    primary: '#2D6CDF',
    primaryPressed: '#1F54B5',
    background: '#FFFFFF',
    card: '#F5F7FB',
    border: '#E2E6EF',
    text: '#0E1320',
    textMuted: '#5A6473',
    danger: '#D92D20',
    success: '#12B76A',
    overlay: 'rgba(14, 19, 32, 0.5)',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
  },
  radius: {
    sm: 6,
    md: 10,
    lg: 14,
    pill: 999,
  },
  font: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 22,
    xxl: 28,
  },
} as const;

export type Theme = typeof theme;
