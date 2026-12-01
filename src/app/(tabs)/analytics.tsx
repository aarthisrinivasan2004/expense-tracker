import React from 'react';

import { ModulePlaceholder } from '@/components/dashboard/ModulePlaceholder';
import { SpendlyColors } from '@/constants/spendlyTheme';

export default function AnalyticsTabScreen() {
  return (
    <ModulePlaceholder
      title="Analytics & Reports"
      moduleLabel="Module 7 • Coming Soon"
      description="Detailed spending charts, category breakdowns, and financial reports will be implemented in Module 7."
      icon="bar-chart-outline"
      accentColor={SpendlyColors.income}
      accentBg={SpendlyColors.incomeSoft}
    />
  );
}
