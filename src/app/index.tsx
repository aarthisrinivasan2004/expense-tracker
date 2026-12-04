import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useRef } from 'react';
import { ActivityIndicator, Animated, StyleSheet, Text, View } from 'react-native';

import { SpendlyIllustration } from '@/components/auth/SpendlyIllustration';
import { SpendlyColors, SpendlyFonts, SpendlySpacing } from '@/constants/spendlyTheme';
import { useAuth } from '@/context/AuthContext';

export default function SplashRoute() {
  const router = useRouter();
  const { isLoading, isAuthenticated } = useAuth();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const minTimeElapsedRef = useRef(false);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 550,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 7,
        tension: 50,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, scaleAnim]);

  useEffect(() => {
    const timer = setTimeout(() => {
      minTimeElapsedRef.current = true;
      if (!isLoading) {
        router.replace(isAuthenticated ? '/(tabs)' : '/(auth)/welcome');
      }
    }, 1300);

    return () => clearTimeout(timer);
  }, [isAuthenticated, isLoading, router]);

  useEffect(() => {
    if (!isLoading && minTimeElapsedRef.current) {
      router.replace(isAuthenticated ? '/(tabs)' : '/(auth)/welcome');
    }
  }, [isAuthenticated, isLoading, router]);

  return (
    <LinearGradient
      colors={[SpendlyColors.primary, SpendlyColors.primaryDark]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}>
      <StatusBar style="light" />
      <View style={styles.decorCircleTop} />
      <View style={styles.decorCircleBottom} />

      <Animated.View
        style={[
          styles.brandContainer,
          { opacity: fadeAnim, transform: [{ scale: scaleAnim }] },
        ]}>
        <SpendlyIllustration variant="logo" size={92} />
        <Text style={styles.title}>Spendly</Text>
        <Text style={styles.subtitle}>Smart personal finance, simplified</Text>
      </Animated.View>

      <View style={styles.footer}>
        <ActivityIndicator color={SpendlyColors.white} size="small" />
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SpendlySpacing.xl,
  },
  decorCircleTop: {
    position: 'absolute',
    top: -80,
    right: -60,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  decorCircleBottom: {
    position: 'absolute',
    bottom: -100,
    left: -80,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(255, 128, 102, 0.14)',
  },
  brandContainer: {
    alignItems: 'center',
    gap: SpendlySpacing.md,
  },
  title: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 36,
    color: SpendlyColors.white,
    letterSpacing: -0.5,
    marginTop: SpendlySpacing.sm,
  },
  subtitle: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 15,
    color: 'rgba(255, 255, 255, 0.85)',
    textAlign: 'center',
  },
  footer: {
    position: 'absolute',
    bottom: 56,
  },
});
