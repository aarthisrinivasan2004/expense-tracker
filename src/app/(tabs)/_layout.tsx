import { Tabs } from 'expo-router';
import React from 'react';

import { BottomNavigation } from '@/components/dashboard/BottomNavigation';
import { usePreferences } from '@/context/PreferencesContext';

export default function TabsLayout() {
  const { preferences, colors } = usePreferences();

  return (
    <Tabs
      key={`${preferences.currency}_${preferences.numberFormat}`}
      tabBar={(props) => <BottomNavigation {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.background },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="income" options={{ title: 'Income' }} />
      <Tabs.Screen name="transactions" options={{ title: 'Transactions' }} />
      <Tabs.Screen name="budgets" options={{ title: 'Budgets' }} />
      <Tabs.Screen name="analytics" options={{ title: 'Analytics' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}
