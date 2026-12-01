import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { SpendlyColors } from '@/constants/spendlyTheme';

type IllustrationVariant = 'logo' | 'welcome' | 'forgot-password' | 'reset-success';

interface SpendlyIllustrationProps {
  variant: IllustrationVariant;
  size?: number;
}

export function SpendlyIllustration({ variant, size }: SpendlyIllustrationProps) {
  if (variant === 'logo') {
    const dim = size ?? 84;
    return (
      <View>
        <Svg width={dim} height={dim} viewBox="0 0 84 84" fill="none">
          <Rect x="4" y="4" width="76" height="76" rx="24" fill="rgba(255,255,255,0.18)" />
          <Rect x="16" y="22" width="52" height="40" rx="12" fill="#FFFFFF" />
          <Path
            d="M48 38C48 35.7909 49.7909 34 52 34H68V48H52C49.7909 48 48 46.2091 48 44V38Z"
            fill={SpendlyColors.secondary}
          />
          <Circle cx="55" cy="41" r="3" fill="#FFFFFF" />
          <Circle cx="29" cy="41" r="6" fill={SpendlyColors.income} />
        </Svg>
      </View>
    );
  }

  if (variant === 'welcome') {
    const width = size ?? 260;
    const height = Math.round(width * 0.72);
    return (
      <View>
        <Svg width={width} height={height} viewBox="0 0 260 188" fill="none">
          <Defs>
            <LinearGradient id="cardGrad" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0%" stopColor={SpendlyColors.primary} />
              <Stop offset="100%" stopColor="#8B84FF" />
            </LinearGradient>
          </Defs>
          {/* Soft backdrop blobs */}
          <Circle cx="130" cy="96" r="78" fill={SpendlyColors.primarySoft} />
          <Circle cx="204" cy="46" r="24" fill={SpendlyColors.secondarySoft} />
          <Circle cx="48" cy="138" r="20" fill={SpendlyColors.incomeSoft} />

          {/* Main Finance Card */}
          <Rect x="44" y="34" width="172" height="106" rx="20" fill="url(#cardGrad)" />
          <Rect x="62" y="54" width="54" height="10" rx="5" fill="rgba(255,255,255,0.45)" />
          <Rect x="62" y="72" width="96" height="16" rx="8" fill="#FFFFFF" />

          {/* Mini Bar Chart inside card */}
          <Rect x="62" y="108" width="14" height="16" rx="5" fill="rgba(255,255,255,0.35)" />
          <Rect x="82" y="100" width="14" height="24" rx="5" fill="rgba(255,255,255,0.6)" />
          <Rect x="102" y="94" width="14" height="30" rx="5" fill={SpendlyColors.income} />
          <Rect x="122" y="102" width="14" height="22" rx="5" fill={SpendlyColors.secondary} />

          {/* Floating Income Pill */}
          <Rect x="150" y="122" width="84" height="38" rx="14" fill="#FFFFFF" />
          <Circle cx="169" cy="141" r="9" fill={SpendlyColors.incomeSoft} />
          <Path
            d="M169 145V137M169 137L165.5 140.5M169 137L172.5 140.5"
            stroke={SpendlyColors.income}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Rect x="184" y="137" width="38" height="8" rx="4" fill={SpendlyColors.text} />

          {/* Floating Coral Coin */}
          <Circle cx="52" cy="54" r="18" fill={SpendlyColors.secondary} />
          <Path
            d="M52 46V62M48 50H54C55.6569 50 57 51.3431 57 53C57 54.6569 55.6569 56 54 56H48"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </Svg>
      </View>
    );
  }

  if (variant === 'forgot-password') {
    const dim = size ?? 140;
    return (
      <View>
        <Svg width={dim} height={dim} viewBox="0 0 140 140" fill="none">
          <Circle cx="70" cy="70" r="60" fill={SpendlyColors.primarySoft} />
          <Rect x="34" y="46" width="72" height="52" rx="14" fill="#FFFFFF" />
          <Path
            d="M38 52L70 76L102 52"
            stroke={SpendlyColors.primary}
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Circle cx="98" cy="44" r="18" fill={SpendlyColors.secondary} />
          <Rect x="91" y="42" width="14" height="11" rx="3" fill="#FFFFFF" />
          <Path
            d="M94 42V39C94 36.7909 95.7909 35 98 35C100.209 35 102 36.7909 102 39V42"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </Svg>
      </View>
    );
  }

  // reset-success
  const dim = size ?? 150;
  return (
    <View>
      <Svg width={dim} height={dim} viewBox="0 0 150 150" fill="none">
        <Circle cx="75" cy="75" r="64" fill={SpendlyColors.incomeSoft} />
        <Circle cx="75" cy="75" r="46" fill="#FFFFFF" />
        <Circle cx="75" cy="75" r="34" fill={SpendlyColors.income} />
        <Path
          d="M61 75.5L70.5 85L90 65.5"
          stroke="#FFFFFF"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Circle cx="122" cy="38" r="8" fill={SpendlyColors.secondary} />
        <Circle cx="30" cy="112" r="6" fill={SpendlyColors.primary} />
      </Svg>
    </View>
  );
}
