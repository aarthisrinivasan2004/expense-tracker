import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useColorScheme } from 'react-native';

import { getSpendlyPalette } from '@/constants/spendlyTheme';
import {
  CURRENCY_CONFIGS,
  DEFAULT_PREFERENCES,
  preferencesService,
} from '@/services/preferencesService';
import { setActiveCurrencyDisplay } from '@/services/transactionService';
import { AppPreferences, NotificationPreferences } from '@/types/preferences';

interface PreferencesContextValue {
  preferences: AppPreferences;
  colorScheme: 'light' | 'dark';
  colors: ReturnType<typeof getSpendlyPalette>;
  currencySymbol: string;
  isLoaded: boolean;
  updatePreferences: (patch: Partial<AppPreferences>) => Promise<void>;
  updateNotificationPreferences: (
    patch: Partial<NotificationPreferences>
  ) => Promise<void>;
  resetPreferences: () => Promise<void>;
}

const PreferencesContext = createContext<PreferencesContextValue | undefined>(
  undefined
);

export function PreferencesProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const systemScheme = useColorScheme();
  const [preferences, setPreferences] =
    useState<AppPreferences>(DEFAULT_PREFERENCES);
  const [isLoaded, setIsLoaded] = useState(false);

  const syncCurrencyFormatter = useCallback((prefs: AppPreferences) => {
    const symbol = CURRENCY_CONFIGS[prefs.currency]?.symbol ?? '₹';
    setActiveCurrencyDisplay(symbol, prefs.numberFormat);
  }, []);

  useEffect(() => {
    let mounted = true;
    async function hydrate() {
      try {
        const stored = await preferencesService.getPreferences();
        if (!mounted) return;
        syncCurrencyFormatter(stored);
        setPreferences(stored);
      } finally {
        if (mounted) setIsLoaded(true);
      }
    }
    hydrate();
    return () => {
      mounted = false;
    };
  }, [syncCurrencyFormatter]);

  const updatePreferences = useCallback(
    async (patch: Partial<AppPreferences>) => {
      setPreferences((prev) => {
        const next: AppPreferences = {
          ...prev,
          ...patch,
          notifications: {
            ...prev.notifications,
            ...(patch.notifications ?? {}),
          },
        };
        syncCurrencyFormatter(next);
        void preferencesService.savePreferences(next);
        return next;
      });
    },
    [syncCurrencyFormatter]
  );

  const updateNotificationPreferences = useCallback(
    async (patch: Partial<NotificationPreferences>) => {
      setPreferences((prev) => {
        const next: AppPreferences = {
          ...prev,
          notifications: {
            ...prev.notifications,
            ...patch,
          },
        };
        void preferencesService.savePreferences(next);
        return next;
      });
    },
    []
  );

  const resetPreferences = useCallback(async () => {
    syncCurrencyFormatter(DEFAULT_PREFERENCES);
    setPreferences({ ...DEFAULT_PREFERENCES });
    await preferencesService.clearPreferences();
  }, [syncCurrencyFormatter]);

  const colorScheme: 'light' | 'dark' =
    preferences.themeMode === 'system'
      ? systemScheme === 'dark'
        ? 'dark'
        : 'light'
      : preferences.themeMode;

  const colors = useMemo(() => getSpendlyPalette(colorScheme), [colorScheme]);
  const currencySymbol =
    CURRENCY_CONFIGS[preferences.currency]?.symbol ?? '₹';

  const value = useMemo<PreferencesContextValue>(
    () => ({
      preferences,
      colorScheme,
      colors,
      currencySymbol,
      isLoaded,
      updatePreferences,
      updateNotificationPreferences,
      resetPreferences,
    }),
    [
      preferences,
      colorScheme,
      colors,
      currencySymbol,
      isLoaded,
      updatePreferences,
      updateNotificationPreferences,
      resetPreferences,
    ]
  );

  return (
    <PreferencesContext.Provider value={value}>
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences(): PreferencesContextValue {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error('usePreferences must be used within a PreferencesProvider');
  }
  return ctx;
}
