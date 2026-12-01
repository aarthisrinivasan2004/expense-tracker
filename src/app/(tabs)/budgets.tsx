import React from 'react';

import { ModulePlaceholder } from '@/components/dashboard/ModulePlaceholder';
import { SpendlyColors } from '@/constants/spendlyTheme';

export default function BudgetsTabScreen() {
  return (
    <ModulePlaceholder
      title="Monthly Budgets"
      moduleLabel="Module 6 • Coming Soon"
      description="Create monthly and category spending limits with real-time progress tracking in Module 6."
      icon="pie-chart-outline"
      accentColor={SpendlyColors.secondary}
      accentBg={SpendlyColors.secondarySoft}
    />
  );
}
