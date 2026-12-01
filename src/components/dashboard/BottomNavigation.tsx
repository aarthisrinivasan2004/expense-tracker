import { Ionicons } from '@expo/vector-icons';
import React from 'react';

interface TabRoute {
  key: string;
  name: string;
}

interface BottomTabBarProps {
  state: {
    index: number;
    routes: TabRoute[];
  };
  emitter?: {
    emit: (options: {
      type: 'tabPress';
      target: string;
      canPreventDefault: true;
    }) => { defaultPrevented: boolean };
  };
  navigateToTab?: (routeKey: string) => void;
  navigation?: {
    emit: (event: {
      type: 'tabPress';
      target: string;
      canPreventDefault: boolean;
    }) => { defaultPrevented: boolean };
    navigate: (name: string) => void;
  };
}
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlyShadows,
  SpendlySpacing,
} from '@/constants/spendlyTheme';

const TAB_META: Record<
  string,
  {
    label: string;
    activeIcon: keyof typeof Ionicons.glyphMap;
    inactiveIcon: keyof typeof Ionicons.glyphMap;
  }
> = {
  index: {
    label: 'Home',
    activeIcon: 'home',
    inactiveIcon: 'home-outline',
  },
  income: {
    label: 'Income',
    activeIcon: 'cash',
    inactiveIcon: 'cash-outline',
  },
  transactions: {
    label: 'History',
    activeIcon: 'swap-vertical',
    inactiveIcon: 'swap-vertical-outline',
  },
  budgets: {
    label: 'Budgets',
    activeIcon: 'pie-chart',
    inactiveIcon: 'pie-chart-outline',
  },
  analytics: {
    label: 'Analytics',
    activeIcon: 'bar-chart',
    inactiveIcon: 'bar-chart-outline',
  },
  profile: {
    label: 'Profile',
    activeIcon: 'person',
    inactiveIcon: 'person-outline',
  },
};

export function BottomNavigation({
  state,
  emitter,
  navigateToTab,
  navigation,
}: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.wrapper,
        { paddingBottom: Math.max(insets.bottom, SpendlySpacing.sm) },
      ]}>
      <View style={[styles.bar, SpendlyShadows.card]}>
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const meta = TAB_META[route.name] ?? {
            label: route.name,
            activeIcon: 'ellipse',
            inactiveIcon: 'ellipse-outline',
          };

          const onPress = () => {
            const event = emitter
              ? emitter.emit({
                  type: 'tabPress',
                  target: route.key,
                  canPreventDefault: true,
                })
              : navigation?.emit({
                  type: 'tabPress',
                  target: route.key,
                  canPreventDefault: true,
                });

            if (!isFocused && !event?.defaultPrevented) {
              if (navigateToTab) {
                navigateToTab(route.key);
              } else {
                navigation?.navigate(route.name);
              }
            }
          };

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              accessibilityRole="tab"
              accessibilityState={{ selected: isFocused }}
              accessibilityLabel={meta.label}
              style={styles.tabButton}>
              <View
                style={[
                  styles.iconPill,
                  isFocused && styles.iconPillActive,
                ]}>
                <Ionicons
                  name={isFocused ? meta.activeIcon : meta.inactiveIcon}
                  size={20}
                  color={
                    isFocused
                      ? SpendlyColors.primary
                      : SpendlyColors.textSecondary
                  }
                />
              </View>
              <Text
                style={[
                  styles.label,
                  isFocused && styles.labelActive,
                ]}
                numberOfLines={1}>
                {meta.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: SpendlyColors.background,
    paddingHorizontal: SpendlySpacing.md,
    paddingTop: SpendlySpacing.xs,
  },
  bar: {
    flexDirection: 'row',
    backgroundColor: SpendlyColors.card,
    borderRadius: SpendlyRadius.xl,
    paddingVertical: SpendlySpacing.sm,
    paddingHorizontal: SpendlySpacing.xs,
    borderWidth: 1,
    borderColor: SpendlyColors.border,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  iconPill: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: SpendlyRadius.full,
  },
  iconPillActive: {
    backgroundColor: SpendlyColors.primarySoft,
  },
  label: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 10.5,
    color: SpendlyColors.textSecondary,
  },
  labelActive: {
    fontFamily: SpendlyFonts.semiBold,
    color: SpendlyColors.primary,
  },
});
