import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import React from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlyShadows,
  SpendlySpacing,
} from '@/constants/spendlyTheme';
import { useAuth } from '@/context/AuthContext';
import { usePreferences } from '@/context/PreferencesContext';
import { CURRENCY_CONFIGS } from '@/services/preferencesService';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function ProfileScreen() {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const { preferences, colors } = usePreferences();

  const appVersion = Constants.expoConfig?.version ?? '1.0.0';
  const joinedDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-IN', {
        month: 'short',
        year: 'numeric',
      })
    : '2026';

  const handleLogout = () => {
    Alert.alert('Log Out', 'Are you sure you want to log out of Spendly?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: async () => {
          await signOut();
          router.replace('/(auth)/welcome');
        },
      },
    ]);
  };

  const renderRow = (opts: {
    icon: keyof typeof Ionicons.glyphMap;
    iconColor: string;
    iconBg: string;
    title: string;
    subtitle?: string;
    onPress: () => void;
    isLast?: boolean;
  }) => (
    <Pressable
      onPress={opts.onPress}
      style={({ pressed }) => [
        styles.menuRow,
        !opts.isLast && {
          borderBottomWidth: 1,
          borderBottomColor: colors.background,
        },
        pressed && styles.pressed,
      ]}>
      <View style={[styles.menuIconBox, { backgroundColor: opts.iconBg }]}>
        <Ionicons name={opts.icon} size={19} color={opts.iconColor} />
      </View>
      <View style={styles.menuBody}>
        <Text style={[styles.menuTitle, { color: colors.text }]}>
          {opts.title}
        </Text>
        {opts.subtitle ? (
          <Text style={[styles.menuSub, { color: colors.textSecondary }]}>
            {opts.subtitle}
          </Text>
        ) : null}
      </View>
      <Ionicons name="chevron-forward" size={17} color={colors.textMuted} />
    </Pressable>
  );

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <View style={styles.inner}>
          <Text style={[styles.pageTitle, { color: colors.text }]}>Profile</Text>

          {/* Profile Hero Card */}
          <View
            style={[
              styles.heroCard,
              { backgroundColor: colors.card },
              SpendlyShadows.card,
            ]}>
            {user?.avatarUri ? (
              <Image
                source={{ uri: user.avatarUri }}
                style={styles.avatarImage}
                contentFit="cover"
              />
            ) : (
              <View style={styles.avatarFallback}>
                <Text style={styles.avatarInitials}>
                  {getInitials(user?.fullName ?? 'User')}
                </Text>
              </View>
            )}

            <View style={styles.heroInfo}>
              <Text style={[styles.userName, { color: colors.text }]}>
                {user?.fullName ?? 'Spendly User'}
              </Text>
              <Text style={[styles.userEmail, { color: colors.textSecondary }]}>
                {user?.email ?? ''}
              </Text>
              <Text style={[styles.joinedText, { color: colors.textMuted }]}>
                Member since {joinedDate}
              </Text>
            </View>

            <Pressable
              onPress={() => router.push('/profile/edit')}
              style={({ pressed }) => [
                styles.editBtn,
                { backgroundColor: colors.primarySoft },
                pressed && styles.pressed,
              ]}>
              <Ionicons
                name="create-outline"
                size={16}
                color={SpendlyColors.primary}
              />
              <Text style={styles.editBtnText}>Edit Profile</Text>
            </Pressable>
          </View>

          {/* Personal Information */}
          <View style={styles.section}>
            <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>
              PERSONAL INFORMATION
            </Text>
            <View
              style={[
                styles.sectionCard,
                { backgroundColor: colors.card },
                SpendlyShadows.card,
              ]}>
              {renderRow({
                icon: 'person-outline',
                iconColor: SpendlyColors.primary,
                iconBg: colors.primarySoft,
                title: 'Personal Details',
                subtitle:
                  [user?.phone, user?.occupation].filter(Boolean).join(' • ') ||
                  'Add phone, date of birth & occupation',
                onPress: () => router.push('/profile/edit'),
                isLast: true,
              })}
            </View>
          </View>

          {/* Account Settings */}
          <View style={styles.section}>
            <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>
              ACCOUNT SETTINGS
            </Text>
            <View
              style={[
                styles.sectionCard,
                { backgroundColor: colors.card },
                SpendlyShadows.card,
              ]}>
              {renderRow({
                icon: 'key-outline',
                iconColor: SpendlyColors.primary,
                iconBg: colors.primarySoft,
                title: 'Change Password',
                subtitle: 'Update your account password',
                onPress: () => router.push('/profile/change-password'),
              })}
              {renderRow({
                icon: 'shield-checkmark-outline',
                iconColor: SpendlyColors.income,
                iconBg: colors.incomeSoft,
                title: 'Security & Privacy',
                subtitle: 'Biometrics, data export & account deletion',
                onPress: () => router.push('/profile/security'),
              })}
              {renderRow({
                icon: 'server-outline',
                iconColor: '#4E6AF3',
                iconBg: colors.primarySoft,
                title: 'Data Management',
                subtitle: 'Backup, restore, export, import & clear data',
                onPress: () => router.push('/data-management'),
                isLast: true,
              })}
            </View>
          </View>

          {/* App & Notification Preferences */}
          <View style={styles.section}>
            <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>
              PREFERENCES
            </Text>
            <View
              style={[
                styles.sectionCard,
                { backgroundColor: colors.card },
                SpendlyShadows.card,
              ]}>
              {renderRow({
                icon: 'color-palette-outline',
                iconColor: SpendlyColors.primary,
                iconBg: colors.primarySoft,
                title: 'App Preferences',
                subtitle: `${preferences.themeMode.toUpperCase()} • ${CURRENCY_CONFIGS[preferences.currency].name}`,
                onPress: () => router.push('/profile/preferences'),
              })}
              {renderRow({
                icon: 'notifications-outline',
                iconColor: SpendlyColors.secondary,
                iconBg: colors.secondarySoft,
                title: 'Notification Preferences',
                subtitle: 'Budget alerts, reminders & summaries',
                onPress: () => router.push('/profile/notifications'),
                isLast: true,
              })}
            </View>
          </View>

          {/* Help & Support */}
          <View style={styles.section}>
            <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>
              HELP & SUPPORT
            </Text>
            <View
              style={[
                styles.sectionCard,
                { backgroundColor: colors.card },
                SpendlyShadows.card,
              ]}>
              {renderRow({
                icon: 'help-circle-outline',
                iconColor: '#4E6AF3',
                iconBg: colors.primarySoft,
                title: 'Help & Support',
                subtitle: `FAQ, Legal & Spendly v${appVersion}`,
                onPress: () => router.push('/profile/help'),
                isLast: true,
              })}
            </View>
          </View>

          {/* Logout */}
          <Pressable
            onPress={handleLogout}
            style={({ pressed }) => [
              styles.logoutBtn,
              { backgroundColor: colors.errorSoft },
              pressed && styles.pressed,
            ]}>
            <Ionicons
              name="log-out-outline"
              size={20}
              color={SpendlyColors.error}
            />
            <Text style={styles.logoutText}>Log Out</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SpendlySpacing.lg,
    paddingTop: SpendlySpacing.md,
    paddingBottom: SpendlySpacing.xxl,
    alignItems: 'center',
  },
  inner: {
    width: '100%',
    maxWidth: 540,
    gap: SpendlySpacing.xl,
  },
  pageTitle: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 26,
    letterSpacing: -0.4,
  },
  heroCard: {
    borderRadius: SpendlyRadius.xl,
    padding: SpendlySpacing.xl,
    alignItems: 'center',
    gap: SpendlySpacing.md,
  },
  avatarImage: {
    width: 82,
    height: 82,
    borderRadius: 28,
  },
  avatarFallback: {
    width: 82,
    height: 82,
    borderRadius: 28,
    backgroundColor: SpendlyColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 28,
    color: SpendlyColors.white,
  },
  heroInfo: {
    alignItems: 'center',
    gap: 3,
  },
  userName: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 20,
    textAlign: 'center',
  },
  userEmail: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 14,
  },
  joinedText: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 12,
    marginTop: 2,
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: SpendlyRadius.full,
  },
  editBtnText: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 13.5,
    color: SpendlyColors.primary,
  },
  section: {
    gap: SpendlySpacing.sm,
  },
  sectionLabel: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 11.5,
    letterSpacing: 0.6,
    paddingLeft: 4,
  },
  sectionCard: {
    borderRadius: SpendlyRadius.xl,
    paddingHorizontal: SpendlySpacing.lg,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SpendlySpacing.md,
    gap: SpendlySpacing.md,
  },
  menuIconBox: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuBody: {
    flex: 1,
    gap: 2,
  },
  menuTitle: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 14.5,
  },
  menuSub: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 12,
  },
  pressed: {
    opacity: 0.78,
  },
  logoutBtn: {
    minHeight: 52,
    borderRadius: SpendlyRadius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SpendlySpacing.sm,
  },
  logoutText: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 15,
    color: SpendlyColors.error,
  },
});
