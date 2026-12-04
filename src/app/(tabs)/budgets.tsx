import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BudgetCategoryCard } from '@/components/budget/BudgetCategoryCard';
import {
  BudgetProgressBar,
  getBudgetBarColor,
} from '@/components/budget/BudgetProgressBar';
import { BudgetSummaryCard } from '@/components/budget/BudgetSummaryCard';
import { getBudgetCategoryMeta } from '@/constants/budgetCategories';
import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlyShadows,
  SpendlySpacing,
} from '@/constants/spendlyTheme';
import { useBudgets } from '@/context/BudgetContext';
import {
  isBudgetActive,
  isBudgetPast,
} from '@/services/budgetCalculationService';
import { formatINR, formatShortDate } from '@/services/transactionService';
import { BudgetPeriodFilter } from '@/types/budget';

const PERIOD_FILTERS: { key: BudgetPeriodFilter; label: string }[] = [
  { key: 'active', label: 'Active' },
  { key: 'all', label: 'All Budgets' },
  { key: 'past', label: 'History' },
];

export default function BudgetsScreen() {
  const router = useRouter();
  const {
    budgetProgresses,
    overallSummary,
    categoryViews,
    alerts,
    isLoading,
  } = useBudgets();

  const [periodFilter, setPeriodFilter] =
    useState<BudgetPeriodFilter>('active');

  const filteredBudgets = useMemo(() => {
    if (periodFilter === 'active') {
      return budgetProgresses.filter((p) => isBudgetActive(p.budget));
    }
    if (periodFilter === 'past') {
      return budgetProgresses.filter((p) => isBudgetPast(p.budget));
    }
    return budgetProgresses;
  }, [budgetProgresses, periodFilter]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {isLoading ? (
        <View style={styles.loadingState}>
          <ActivityIndicator size="large" color={SpendlyColors.primary} />
          <Text style={styles.loadingText}>Loading budgets...</Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}>
          <View style={styles.inner}>
            <View style={styles.headerRow}>
              <View>
                <Text style={styles.title}>Budgets</Text>
                <Text style={styles.subtitle}>Plan & monitor spending</Text>
              </View>
              <View style={styles.headerActions}>
                <Pressable
                  onPress={() => router.push('/budget/alerts')}
                  accessibilityRole="button"
                  accessibilityLabel="Budget Alerts"
                  style={({ pressed }) => [
                    styles.alertIconBtn,
                    SpendlyShadows.card,
                    pressed && styles.pressed,
                  ]}>
                  <Ionicons
                    name="notifications-outline"
                    size={20}
                    color={SpendlyColors.text}
                  />
                  {alerts.length > 0 ? (
                    <View style={styles.alertBadgeDot}>
                      <Text style={styles.alertBadgeText}>{alerts.length}</Text>
                    </View>
                  ) : null}
                </Pressable>

                <Pressable
                  onPress={() => router.push('/budget/add')}
                  accessibilityRole="button"
                  style={({ pressed }) => [
                    styles.addButton,
                    SpendlyShadows.card,
                    pressed && styles.pressed,
                  ]}>
                  <Ionicons name="add" size={20} color={SpendlyColors.white} />
                  <Text style={styles.addButtonText}>Add Budget</Text>
                </Pressable>
              </View>
            </View>

            <BudgetSummaryCard
              summary={overallSummary}
              alertCount={alerts.length}
              onPressAlerts={() => router.push('/budget/alerts')}
            />

            {alerts.length > 0 ? (
              <Pressable
                onPress={() => router.push('/budget/alerts')}
                style={({ pressed }) => [
                  styles.alertBanner,
                  pressed && styles.pressed,
                ]}>
                <Ionicons
                  name="warning-outline"
                  size={20}
                  color={SpendlyColors.secondary}
                />
                <View style={styles.alertBannerBody}>
                  <Text style={styles.alertBannerTitle}>
                    {alerts.length} Active Budget{' '}
                    {alerts.length === 1 ? 'Alert' : 'Alerts'}
                  </Text>
                  <Text style={styles.alertBannerSub} numberOfLines={1}>
                    {alerts[0].budgetName} is at {alerts[0].usagePercent}%
                  </Text>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={18}
                  color={SpendlyColors.secondary}
                />
              </Pressable>
            ) : null}

            {/* Budgets List with Period Filter */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Your Budgets</Text>
                <View style={styles.filterPills}>
                  {PERIOD_FILTERS.map((pf) => {
                    const active = periodFilter === pf.key;
                    return (
                      <Pressable
                        key={pf.key}
                        onPress={() => setPeriodFilter(pf.key)}
                        style={[
                          styles.filterChip,
                          active && styles.filterChipActive,
                        ]}>
                        <Text
                          style={[
                            styles.filterChipText,
                            active && styles.filterChipTextActive,
                          ]}>
                          {pf.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {filteredBudgets.length === 0 ? (
                <View style={[styles.emptyCard, SpendlyShadows.card]}>
                  <Ionicons
                    name="pie-chart-outline"
                    size={28}
                    color={SpendlyColors.primary}
                  />
                  <Text style={styles.emptyTitle}>
                    {periodFilter === 'past'
                      ? 'No past budgets yet'
                      : 'No active budgets'}
                  </Text>
                  <Text style={styles.emptySub}>
                    {periodFilter === 'past'
                      ? 'Completed budget periods will appear here.'
                      : 'Create an overall or category budget to start tracking limits.'}
                  </Text>
                </View>
              ) : (
                <View style={styles.budgetCardsList}>
                  {filteredBudgets.map((progress) => {
                    const { budget, spent, remaining, usagePercent } = progress;
                    const catMeta = budget.categoryId
                      ? getBudgetCategoryMeta(budget.categoryId)
                      : null;
                    const barColor = getBudgetBarColor(usagePercent);
                    const isOver = remaining < 0;

                    return (
                      <Pressable
                        key={budget.id}
                        onPress={() => router.push(`/budget/${budget.id}`)}
                        style={({ pressed }) => [
                          styles.budgetCard,
                          SpendlyShadows.card,
                          pressed && styles.pressed,
                        ]}>
                        <View style={styles.budgetCardTop}>
                          <View style={styles.budgetCardLeft}>
                            <View
                              style={[
                                styles.budgetIcon,
                                {
                                  backgroundColor: catMeta
                                    ? catMeta.bg
                                    : SpendlyColors.primarySoft,
                                },
                              ]}>
                              <Ionicons
                                name={catMeta ? catMeta.icon : 'wallet-outline'}
                                size={20}
                                color={
                                  catMeta ? catMeta.color : SpendlyColors.primary
                                }
                              />
                            </View>
                            <View style={styles.budgetTitleWrap}>
                              <Text style={styles.budgetName} numberOfLines={1}>
                                {budget.name}
                              </Text>
                              <Text style={styles.budgetMeta}>
                                {budget.type.charAt(0).toUpperCase() +
                                  budget.type.slice(1)}{' '}
                                • {formatShortDate(budget.startDate)} –{' '}
                                {formatShortDate(budget.endDate)}
                              </Text>
                            </View>
                          </View>

                          <View
                            style={[
                              styles.percentBadge,
                              { backgroundColor: `${barColor}1A` },
                            ]}>
                            <Text
                              style={[
                                styles.percentBadgeText,
                                { color: barColor },
                              ]}>
                              {usagePercent}%
                            </Text>
                          </View>
                        </View>

                        <BudgetProgressBar
                          usagePercent={usagePercent}
                          height={8}
                        />

                        <View style={styles.budgetCardBottom}>
                          <Text style={styles.bottomStat}>
                            Spent:{' '}
                            <Text style={styles.bottomBold}>
                              {formatINR(spent)}
                            </Text>{' '}
                            / {formatINR(budget.amount)}
                          </Text>
                          <Text
                            style={[
                              styles.bottomStat,
                              isOver ? { color: SpendlyColors.error } : null,
                            ]}>
                            {isOver ? 'Over: ' : 'Left: '}
                            <Text style={styles.bottomBold}>
                              {formatINR(Math.abs(remaining))}
                            </Text>
                          </Text>
                        </View>
                      </Pressable>
                    );
                  })}
                </View>
              )}
            </View>

            {/* Category-wise Budgets Section */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Category-wise Budgets</Text>
              <View style={styles.budgetCardsList}>
                {categoryViews.map((item) => (
                  <BudgetCategoryCard
                    key={item.category}
                    item={item}
                    onPress={() => {
                      if (item.budget) {
                        router.push(`/budget/${item.budget.id}`);
                      } else {
                        router.push({
                          pathname: '/budget/add',
                          params: { category: item.category },
                        });
                      }
                    }}
                  />
                ))}
              </View>
            </View>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: SpendlyColors.background,
  },
  loadingState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SpendlySpacing.md,
  },
  loadingText: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 14,
    color: SpendlyColors.textSecondary,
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SpendlySpacing.md,
  },
  title: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 26,
    color: SpendlyColors.text,
    letterSpacing: -0.4,
  },
  subtitle: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 13.5,
    color: SpendlyColors.textSecondary,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpendlySpacing.sm,
  },
  alertIconBtn: {
    width: 42,
    height: 42,
    borderRadius: SpendlyRadius.md,
    backgroundColor: SpendlyColors.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: SpendlyColors.border,
  },
  alertBadgeDot: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: SpendlyColors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  alertBadgeText: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 10,
    color: SpendlyColors.white,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: SpendlyColors.primary,
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: SpendlyRadius.md,
  },
  addButtonText: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 13.5,
    color: SpendlyColors.white,
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.98 }],
  },
  alertBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpendlySpacing.md,
    backgroundColor: SpendlyColors.secondarySoft,
    borderRadius: SpendlyRadius.lg,
    padding: SpendlySpacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 128, 102, 0.35)',
  },
  alertBannerBody: {
    flex: 1,
  },
  alertBannerTitle: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 13.5,
    color: SpendlyColors.text,
  },
  alertBannerSub: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 12,
    color: SpendlyColors.textSecondary,
    marginTop: 1,
  },
  section: {
    gap: SpendlySpacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: SpendlySpacing.sm,
  },
  sectionTitle: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 17,
    color: SpendlyColors.text,
  },
  filterPills: {
    flexDirection: 'row',
    gap: 6,
  },
  filterChip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: SpendlyRadius.full,
    backgroundColor: SpendlyColors.card,
    borderWidth: 1,
    borderColor: SpendlyColors.border,
  },
  filterChipActive: {
    backgroundColor: SpendlyColors.primary,
    borderColor: SpendlyColors.primary,
  },
  filterChipText: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 12,
    color: SpendlyColors.textSecondary,
  },
  filterChipTextActive: {
    fontFamily: SpendlyFonts.semiBold,
    color: SpendlyColors.white,
  },
  budgetCardsList: {
    gap: SpendlySpacing.md,
  },
  budgetCard: {
    backgroundColor: SpendlyColors.card,
    borderRadius: SpendlyRadius.lg,
    padding: SpendlySpacing.lg,
    gap: SpendlySpacing.md,
  },
  budgetCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SpendlySpacing.sm,
  },
  budgetCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpendlySpacing.md,
    flex: 1,
  },
  budgetIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  budgetTitleWrap: {
    flex: 1,
    gap: 2,
  },
  budgetName: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 15,
    color: SpendlyColors.text,
  },
  budgetMeta: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 12,
    color: SpendlyColors.textSecondary,
  },
  percentBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: SpendlyRadius.full,
  },
  percentBadgeText: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 12,
  },
  budgetCardBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SpendlySpacing.sm,
  },
  bottomStat: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 12.5,
    color: SpendlyColors.textSecondary,
  },
  bottomBold: {
    fontFamily: SpendlyFonts.semiBold,
    color: SpendlyColors.text,
  },
  emptyCard: {
    backgroundColor: SpendlyColors.card,
    borderRadius: SpendlyRadius.xl,
    padding: SpendlySpacing.xxl,
    alignItems: 'center',
    gap: SpendlySpacing.sm,
  },
  emptyTitle: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 16,
    color: SpendlyColors.text,
  },
  emptySub: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 13.5,
    color: SpendlyColors.textSecondary,
    textAlign: 'center',
  },
});
