import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from '@expo-google-fonts/inter';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';

import { SpendlyColors } from '@/constants/spendlyTheme';
import { AuthProvider } from '@/context/AuthContext';
import { BudgetProvider } from '@/context/BudgetContext';
import { NotificationProvider } from '@/context/NotificationContext';
import { PreferencesProvider } from '@/context/PreferencesContext';
import { TransactionProvider } from '@/context/TransactionContext';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <PreferencesProvider>
      <AuthProvider>
        <TransactionProvider>
          <BudgetProvider>
            <NotificationProvider>
              <StatusBar style="dark" />
              <Stack
                screenOptions={{
                  headerShown: false,
                  animation: 'slide_from_right',
                  contentStyle: { backgroundColor: SpendlyColors.background },
                }}>
                <Stack.Screen name="index" options={{ animation: 'fade' }} />
                <Stack.Screen name="(auth)" options={{ animation: 'fade' }} />
                <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
                <Stack.Screen name="income/add" />
                <Stack.Screen name="income/[id]" />
                <Stack.Screen name="income/edit/[id]" />
                <Stack.Screen name="expense/index" />
                <Stack.Screen name="expense/add" />
                <Stack.Screen name="expense/[id]" />
                <Stack.Screen name="expense/edit/[id]" />
                <Stack.Screen name="transaction/[id]" />
                <Stack.Screen name="budget/add" />
                <Stack.Screen name="budget/[id]" />
                <Stack.Screen name="budget/edit/[id]" />
                <Stack.Screen name="budget/alerts" />
                <Stack.Screen name="notifications" />
                <Stack.Screen name="data-management" />
                <Stack.Screen name="profile/edit" />
                <Stack.Screen name="profile/change-password" />
                <Stack.Screen name="profile/preferences" />
                <Stack.Screen name="profile/notifications" />
                <Stack.Screen name="profile/security" />
                <Stack.Screen name="profile/help" />
              </Stack>
            </NotificationProvider>
          </BudgetProvider>
        </TransactionProvider>
      </AuthProvider>
    </PreferencesProvider>
  );
}
