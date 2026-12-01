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
import { formatINR, formatShortDate } from '@/services/transactionService';
import { Transaction, TransactionCategory } from '@/types/transaction';

interface RecentTransactionsProps {
  transactions: Transaction[];
  onPressViewAll: () => void;
  onPressTransaction?: (transaction: Transaction) => void;
}

const CATEGORY_STYLE: Record<
  TransactionCategory,
  { icon: keyof typeof Ionicons.glyphMap; color: string; bg: string }
> = {
  Salary: {
    icon: 'briefcase-outline',
    color: SpendlyColors.income,
    bg: SpendlyColors.incomeSoft,
  },
  Freelance: {
    icon: 'laptop-outline',
    color: SpendlyColors.income,
    bg: SpendlyColors.incomeSoft,
  },
  Business: {
    icon: 'storefront-outline',
    color: '#4E6AF3',
    bg: '#EDF0FF',
  },
  Investment: {
    icon: 'trending-up-outline',
    color: '#0D9488',
    bg: '#E6FFFA',
  },
  'Rental Income': {
    icon: 'home-outline',
    color: SpendlyColors.secondary,
    bg: SpendlyColors.secondarySoft,
  },
  Food: {
    icon: 'fast-food-outline',
    color: SpendlyColors.secondary,
    bg: SpendlyColors.secondarySoft,
  },
  'Food & Dining': {
    icon: 'restaurant-outline',
    color: SpendlyColors.secondary,
    bg: SpendlyColors.secondarySoft,
  },
  Shopping: {
    icon: 'bag-handle-outline',
    color: SpendlyColors.primary,
    bg: SpendlyColors.primarySoft,
  },
  Transport: {
    icon: 'car-outline',
    color: '#4E6AF3',
    bg: '#EDF0FF',
  },
  Transportation: {
    icon: 'car-outline',
    color: '#4E6AF3',
    bg: '#EDF0FF',
  },
  Entertainment: {
    icon: 'film-outline',
    color: '#9333EA',
    bg: '#F3E8FF',
  },
  Healthcare: {
    icon: 'medkit-outline',
    color: '#E5484D',
    bg: '#FFECEC',
  },
  Education: {
    icon: 'school-outline',
    color: '#0284C7',
    bg: '#E0F2FE',
  },
  Electricity: {
    icon: 'flash-outline',
    color: '#D97706',
    bg: '#FEF3C7',
  },
  'Bills & Utilities': {
    icon: 'flash-outline',
    color: '#D97706',
    bg: '#FEF3C7',
  },
  Travel: {
    icon: 'airplane-outline',
    color: '#0D9488',
    bg: '#E6FFFA',
  },
  Groceries: {
    icon: 'cart-outline',
    color: SpendlyColors.income,
    bg: SpendlyColors.incomeSoft,
  },
  Other: {
    icon: 'receipt-outline',
    color: SpendlyColors.textSecondary,
    bg: SpendlyColors.background,
  },
};

export function RecentTransactions({
  transactions,
  onPressViewAll,
  onPressTransaction,
}: RecentTransactionsProps) {
  return (
    <View style={styles.section}>
      <View style={styles.headerRow}>
        <Text style={styles.sectionTitle}>Recent Transactions</Text>
        <Pressable onPress={onPressViewAll} hitSlop={8}>
          <Text style={styles.viewAllText}>View All</Text>
        </Pressable>
      </View>

      <View style={[styles.card, SpendlyShadows.card]}>
        {transactions.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Ionicons
                name="receipt-outline"
                size={26}
                color={SpendlyColors.primary}
              />
            </View>
            <Text style={styles.emptyTitle}>No transactions yet</Text>
            <Text style={styles.emptySubtitle}>
              Your recent income and expenses will appear here.
            </Text>
          </View>
        ) : (
          transactions.map((item, idx) => {
            const cat = CATEGORY_STYLE[item.category] ?? CATEGORY_STYLE.Other;
            const isIncome = item.type === 'income';
            const isLast = idx === transactions.length - 1;

            return (
              <Pressable
                key={item.id}
                onPress={() => onPressTransaction?.(item)}
                style={({ pressed }) => [
                  styles.row,
                  !isLast && styles.rowBorder,
                  pressed && styles.rowPressed,
                ]}>
                <View style={[styles.iconBox, { backgroundColor: cat.bg }]}>
                  <Ionicons name={cat.icon} size={20} color={cat.color} />
                </View>

                <View style={styles.details}>
                  <Text style={styles.title} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <View style={styles.metaRow}>
                    <Text style={styles.metaText}>{item.category}</Text>
                    <View style={styles.metaDot} />
                    <Text style={styles.metaText}>{formatShortDate(item.date)}</Text>
                  </View>
                </View>

                <View style={styles.amountCol}>
                  <Text
                    style={[
                      styles.amount,
                      { color: isIncome ? SpendlyColors.income : SpendlyColors.text },
                    ]}>
                    {isIncome ? `+${formatINR(item.amount)}` : `-${formatINR(item.amount)}`}
                  </Text>
                  <View
                    style={[
                      styles.typeBadge,
                      {
                        backgroundColor: isIncome
                          ? SpendlyColors.incomeSoft
                          : SpendlyColors.secondarySoft,
                      },
                    ]}>
                    <Text
                      style={[
                        styles.typeBadgeText,
                        {
                          color: isIncome
                            ? SpendlyColors.income
                            : SpendlyColors.secondary,
                        },
                      ]}>
                      {isIncome ? 'Income' : 'Expense'}
                    </Text>
                  </View>
                </View>
              </Pressable>
            );
          })
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: SpendlySpacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 17,
    color: SpendlyColors.text,
    letterSpacing: -0.2,
  },
  viewAllText: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 13.5,
    color: SpendlyColors.primary,
  },
  card: {
    backgroundColor: SpendlyColors.card,
    borderRadius: SpendlyRadius.xl,
    paddingHorizontal: SpendlySpacing.lg,
    paddingVertical: SpendlySpacing.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SpendlySpacing.md,
    gap: SpendlySpacing.md,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: SpendlyColors.background,
  },
  rowPressed: {
    opacity: 0.72,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  details: {
    flex: 1,
    gap: 3,
  },
  title: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 14.5,
    color: SpendlyColors.text,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 12,
    color: SpendlyColors.textSecondary,
  },
  metaDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: SpendlyColors.textMuted,
  },
  amountCol: {
    alignItems: 'flex-end',
    gap: 4,
  },
  amount: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 14.5,
  },
  typeBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: SpendlyRadius.full,
  },
  typeBadgeText: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 10,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: SpendlySpacing.xxl,
    paddingHorizontal: SpendlySpacing.lg,
    gap: SpendlySpacing.sm,
  },
  emptyIcon: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: SpendlyColors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyTitle: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 15,
    color: SpendlyColors.text,
  },
  emptySubtitle: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 13,
    color: SpendlyColors.textSecondary,
    textAlign: 'center',
  },
});
