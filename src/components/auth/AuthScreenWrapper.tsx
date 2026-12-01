import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SpendlyRadius, SpendlyShadows, SpendlySpacing } from '@/constants/spendlyTheme';
import { usePreferences } from '@/context/PreferencesContext';

interface AuthScreenWrapperProps {
  children: React.ReactNode;
  showBackButton?: boolean;
  onBack?: () => void;
  backgroundColor?: string;
}

export function AuthScreenWrapper({
  children,
  showBackButton = true,
  onBack,
  backgroundColor,
}: AuthScreenWrapperProps) {
  const router = useRouter();
  const { colors } = usePreferences();
  const resolvedBg = backgroundColor ?? colors.background;

  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(auth)/welcome');
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: resolvedBg }]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 10 : 0}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={styles.innerContainer}>
            {showBackButton && (
              <View style={styles.headerRow}>
                <Pressable
                  onPress={handleBack}
                  accessibilityRole="button"
                  accessibilityLabel="Go back"
                  style={({ pressed }) => [
                    styles.backButton,
                    { backgroundColor: colors.card, borderColor: colors.border },
                    pressed && styles.backButtonPressed,
                  ]}>
                  <Ionicons name="chevron-back" size={22} color={colors.text} />
                </Pressable>
              </View>
            )}
            {children}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: SpendlySpacing.xl,
    paddingTop: SpendlySpacing.md,
    paddingBottom: SpendlySpacing.xxl,
    alignItems: 'center',
  },
  innerContainer: {
    width: '100%',
    maxWidth: 460,
    flex: 1,
  },
  headerRow: {
    marginBottom: SpendlySpacing.lg,
    alignItems: 'flex-start',
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: SpendlyRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    ...SpendlyShadows.card,
  },
  backButtonPressed: {
    opacity: 0.75,
    transform: [{ scale: 0.96 }],
  },
});
