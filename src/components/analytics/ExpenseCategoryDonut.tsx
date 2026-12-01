import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlyShadows,
  SpendlySpacing,
} from '@/constants/spendlyTheme';
import { formatINR, formatShortDate } from '@/services/transactionService';
import { CategoryExpenseSlice } from '@/types/analytics';
import { Transaction } from '@/types/transaction';

interface ExpenseCategoryDonutProps {
  slices: CategoryExpenseSlice[];
  onPressTransaction: (txn: Transaction) => void;
}

export function ExpenseCategoryDonut({
  slices,
  onPressTransaction,
}: ExpenseCategoryDonutProps) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const totalAmount = slices.reduce((sum, s) => sum + s.amount, 0);
  const activeSlice =
    slices.find((s) => s.category === selectedCategory) ?? null;

  const size = 156;
  const strokeWidth = 22;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let cumulativeOffset = 0;

  return (
    <View style={[styles.card, SpendlyShadows.card]}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Expenses by Category</Text>
          <Text style={styles.subtitle}>Tap a category to view transactions</Text>
        </View>
      </View>

      {slices.length === 0 ? (
        <View style={styles.emptyBox}>
          <Ionicons
            name="pie-chart-outline"
            size={28}
            color={SpendlyColors.textMuted}
          />
          <Text style={styles.emptyText}>
            No expenses in the selected date range.
          </Text>
        </View>
      ) : (
        <>
          <View style={styles.donutCenterWrap}>
            <Svg width={size} height={size}>
              <Circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                stroke={SpendlyColors.background}
                strokeWidth={strokeWidth}
                fill="none"
              />
              {slices.map((slice) => {
                const ratio = totalAmount > 0 ? slice.amount / totalAmount : 0;
                const dashLength = ratio * circumference;
                const offset = -cumulativeOffset;
                cumulativeOffset += dashLength;
                const isSelected = slice.category === selectedCategory;

                return (
                  <Circle
                    key={slice.category}
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke={slice.color}
                    strokeWidth={isSelected ? strokeWidth + 4 : strokeWidth}
                    strokeDasharray={`${dashLength} ${circumference}`}
                    strokeDashoffset={offset}
                    rotation={-90}
                    origin={`${size / 2}, ${size / 2}`}
                    fill="none"
                    onPress={() =>
                      setSelectedCategory((prev) =>
                        prev === slice.category ? null : slice.category
                      )
                    }
                  />
                );
              })}
            </Svg>
            <View style={styles.centerLabel}>
              <Text style={styles.centerTitle}>Total</Text>
              <Text style={styles.centerAmount}>{formatINR(totalAmount)}</Text>
            </View>
          </View>

          <View style={styles.legendList}>
            {slices.map((slice) => {
              const isSelected = slice.category === selectedCategory;
              return (
                <Pressable
                  key={slice.category}
                  onPress={() =>
                    setSelectedCategory((prev) =>
                      prev === slice.category ? null : slice.category
                    )
                  }
                  style={[
                    styles.legendRow,
                    isSelected && styles.legendRowSelected,
                  ]}>
                  <View style={styles.legendLeft}>
                    <View
                      style={[styles.dot, { backgroundColor: slice.color }]}
                    />
                    <View style={styles.legendTextWrap}>
                      <Text style={styles.catName}>{slice.category}</Text>
                      <Text style={styles.catCount}>
                        {slice.count} {slice.count === 1 ? 'txn' : 'txns'} •{' '}
                        {slice.percentage}%
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.catAmount}>{formatINR(slice.amount)}</Text>
                </Pressable>
              );
            })}
          </View>

          {activeSlice ? (
            <View style={styles.drilldownBox}>
              <View style={styles.drilldownHeader}>
                <Text style={styles.drilldownTitle}>
                  {activeSlice.category} Transactions
                </Text>
                <Pressable onPress={() => setSelectedCategory(null)} hitSlop={8}>
                  <Text style={styles.closeText}>Hide</Text>
                </Pressable>
              </View>
              {activeSlice.transactions.map((txn) => (
                <Pressable
                  key={txn.id}
                  onPress={() => onPressTransaction(txn)}
                  style={styles.txnRow}>
                  <View style={styles.txnLeft}>
                    <Text style={styles.txnTitle} numberOfLines={1}>
                      {txn.title}
                    </Text>
                    <Text style={styles.txnDate}>
                      {formatShortDate(txn.date)}
                    </Text>
                  </View>
                  <Text style={styles.txnAmount}>
                    -{formatINR(txn.amount)}
                  </Text>
                </Pressable>
              ))}
            </View>
          ) : null}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: SpendlyColors.card,
    borderRadius: SpendlyRadius.xl,
    padding: SpendlySpacing.xl,
    gap: SpendlySpacing.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 17,
    color: SpendlyColors.text,
  },
  subtitle: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 12,
    color: SpendlyColors.textSecondary,
    marginTop: 2,
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: SpendlySpacing.xl,
    gap: SpendlySpacing.sm,
  },
  emptyText: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 13.5,
    color: SpendlyColors.textSecondary,
    textAlign: 'center',
  },
  donutCenterWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  centerLabel: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerTitle: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 11.5,
    color: SpendlyColors.textSecondary,
  },
  centerAmount: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 16,
    color: SpendlyColors.text,
  },
  legendList: {
    gap: 6,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpendlySpacing.md,
    paddingVertical: 9,
    borderRadius: SpendlyRadius.md,
  },
  legendRowSelected: {
    backgroundColor: SpendlyColors.primarySoft,
  },
  legendLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpendlySpacing.sm,
    flex: 1,
  },
  dot: {
    width: 11,
    height: 11,
    borderRadius: 5.5,
  },
  legendTextWrap: {
    flex: 1,
  },
  catName: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 13.5,
    color: SpendlyColors.text,
  },
  catCount: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 11.5,
    color: SpendlyColors.textSecondary,
  },
  catAmount: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 13.5,
    color: SpendlyColors.text,
  },
  drilldownBox: {
    backgroundColor: SpendlyColors.background,
    borderRadius: SpendlyRadius.md,
    padding: SpendlySpacing.md,
    gap: SpendlySpacing.sm,
  },
  drilldownHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  drilldownTitle: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 13.5,
    color: SpendlyColors.text,
  },
  closeText: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 12.5,
    color: SpendlyColors.primary,
  },
  txnRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 5,
    borderTopWidth: 1,
    borderTopColor: SpendlyColors.border,
  },
  txnLeft: {
    flex: 1,
  },
  txnTitle: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 13,
    color: SpendlyColors.text,
  },
  txnDate: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 11,
    color: SpendlyColors.textSecondary,
  },
  txnAmount: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 13,
    color: SpendlyColors.secondary,
  },
});
