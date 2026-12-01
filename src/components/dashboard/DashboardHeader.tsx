import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlyShadows,
  SpendlySpacing,
} from '@/constants/spendlyTheme';

interface DashboardHeaderProps {
  userName?: string;
  hasUnreadNotifications?: boolean;
  onPressProfile: () => void;
  onPressNotifications: () => void;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getFormattedToday(): string {
  return new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function DashboardHeader({
  userName = 'User',
  hasUnreadNotifications = true,
  onPressProfile,
  onPressNotifications,
}: DashboardHeaderProps) {
  const firstName = userName.trim().split(/\s+/)[0] || 'User';

  return (
    <View style={styles.container}>
      <Pressable
        onPress={onPressProfile}
        accessibilityRole="button"
        accessibilityLabel="Open profile"
        style={({ pressed }) => [styles.leftRow, pressed && styles.pressed]}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{getInitials(userName)}</Text>
        </View>
        <View style={styles.textBlock}>
          <Text style={styles.dateText}>{getFormattedToday()}</Text>
          <Text style={styles.greetingText} numberOfLines={1}>
            {getGreeting()}, {firstName}
          </Text>
        </View>
      </Pressable>

      <Pressable
        onPress={onPressNotifications}
        accessibilityRole="button"
        accessibilityLabel="Notifications"
        style={({ pressed }) => [
          styles.notifButton,
          SpendlyShadows.card,
          pressed && styles.pressed,
        ]}>
        <Ionicons name="notifications-outline" size={22} color={SpendlyColors.text} />
        {hasUnreadNotifications && <View style={styles.notifDot} />}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SpendlySpacing.md,
  },
  leftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpendlySpacing.md,
    flex: 1,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: SpendlyColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 16,
    color: SpendlyColors.white,
  },
  textBlock: {
    flex: 1,
  },
  dateText: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 12,
    color: SpendlyColors.textSecondary,
    marginBottom: 2,
  },
  greetingText: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 20,
    color: SpendlyColors.text,
    letterSpacing: -0.3,
  },
  notifButton: {
    width: 44,
    height: 44,
    borderRadius: SpendlyRadius.md,
    backgroundColor: SpendlyColors.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: SpendlyColors.border,
  },
  notifDot: {
    position: 'absolute',
    top: 10,
    right: 11,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: SpendlyColors.secondary,
    borderWidth: 1.5,
    borderColor: SpendlyColors.card,
  },
  pressed: {
    opacity: 0.78,
    transform: [{ scale: 0.97 }],
  },
});
