import { Platform } from 'react-native';

export const SpendlyColors = {
  primary: '#6C63FF',
  primaryDark: '#554CE0',
  primaryLight: '#8B84FF',
  primarySoft: '#EEEDFF',
  secondary: '#FF8066',
  secondarySoft: '#FFF0EC',
  income: '#32B67A',
  incomeSoft: '#E8F8F0',
  background: '#F7F7FC',
  card: '#FFFFFF',
  text: '#25243A',
  textSecondary: '#6E6D86',
  textMuted: '#9E9DB5',
  border: '#E6E5F2',
  error: '#E5484D',
  errorSoft: '#FFECEC',
  warning: '#F59E0B',
  white: '#FFFFFF',
} as const;

export const SpendlyDarkColors = {
  ...SpendlyColors,
  background: '#12121E',
  card: '#1C1C2E',
  text: '#F4F4FA',
  textSecondary: '#A8A7C2',
  textMuted: '#787796',
  border: '#2D2D44',
  primarySoft: '#27244D',
  secondarySoft: '#3B2326',
  incomeSoft: '#19352B',
  errorSoft: '#3B1E24',
} as const;

export function getSpendlyPalette(scheme: 'light' | 'dark') {
  return scheme === 'dark' ? SpendlyDarkColors : SpendlyColors;
}

export const SpendlyFonts = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semiBold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
} as const;

export const SpendlySpacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const SpendlyRadius = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  full: 9999,
} as const;

export const SpendlyShadows = {
  card: Platform.select({
    ios: {
      shadowColor: '#25243A',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.06,
      shadowRadius: 16,
    },
    android: {
      elevation: 3,
    },
    default: {
      shadowColor: '#25243A',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.06,
      shadowRadius: 16,
    },
  }),
  button: Platform.select({
    ios: {
      shadowColor: '#6C63FF',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.28,
      shadowRadius: 14,
    },
    android: {
      elevation: 5,
    },
    default: {
      shadowColor: '#6C63FF',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.28,
      shadowRadius: 14,
    },
  }),
} as const;
