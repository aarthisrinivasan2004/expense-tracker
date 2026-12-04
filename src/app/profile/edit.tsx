import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { AuthScreenWrapper } from '@/components/auth/AuthScreenWrapper';
import { PrimaryButton } from '@/components/auth/PrimaryButton';
import { SecondaryButton } from '@/components/auth/SecondaryButton';
import {
  SpendlyColors,
  SpendlyFonts,
  SpendlyRadius,
  SpendlyShadows,
  SpendlySpacing,
} from '@/constants/spendlyTheme';
import { useAuth } from '@/context/AuthContext';
import { usePreferences } from '@/context/PreferencesContext';
import { validateEmail, validateFullName } from '@/utils/validation';

const GENDER_OPTIONS = ['Prefer not to say', 'Female', 'Male', 'Non-binary'];

export default function EditProfileScreen() {
  const router = useRouter();
  const { user, updateProfile } = useAuth();
  const { colors } = usePreferences();

  const [avatarUri, setAvatarUri] = useState(user?.avatarUri);
  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [dateOfBirth, setDateOfBirth] = useState(user?.dateOfBirth ?? '');
  const [gender, setGender] = useState(user?.gender ?? 'Prefer not to say');
  const [occupation, setOccupation] = useState(user?.occupation ?? '');

  const [errors, setErrors] = useState<{
    fullName?: string;
    email?: string;
    dateOfBirth?: string;
  }>({});
  const [formError, setFormError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        'Permission Needed',
        'Please allow photo library access to select a profile picture.'
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled && result.assets[0]?.uri) {
      setAvatarUri(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
    setFormError('');
    const nextErrors: {
      fullName?: string;
      email?: string;
      dateOfBirth?: string;
    } = {};

    const nameErr = validateFullName(fullName);
    if (nameErr) nextErrors.fullName = nameErr;

    const emailErr = validateEmail(email);
    if (emailErr) nextErrors.email = emailErr;

    if (
      dateOfBirth.trim() &&
      !/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth.trim())
    ) {
      nextErrors.dateOfBirth = 'Use YYYY-MM-DD format.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setIsSaving(true);
    try {
      const res = await updateProfile({
        fullName,
        email,
        avatarUri,
        phone,
        dateOfBirth,
        gender: gender === 'Prefer not to say' ? undefined : gender,
        occupation,
      });

      if (!res.success) {
        setFormError(res.error ?? 'Failed to update profile.');
        return;
      }

      Alert.alert('Profile Updated', 'Your profile details have been saved.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AuthScreenWrapper onBack={() => router.back()}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Edit Profile</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Update your personal information and profile photo.
        </Text>
      </View>

      <View
        style={[
          styles.card,
          { backgroundColor: colors.card },
          SpendlyShadows.card,
        ]}>
        <View style={styles.avatarSection}>
          {avatarUri ? (
            <Image
              source={{ uri: avatarUri }}
              style={styles.avatar}
              contentFit="cover"
            />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Ionicons name="person" size={34} color={SpendlyColors.white} />
            </View>
          )}
          <Pressable
            onPress={pickImage}
            style={[
              styles.pickPhotoBtn,
              { backgroundColor: colors.primarySoft },
            ]}>
            <Ionicons
              name="camera-outline"
              size={16}
              color={SpendlyColors.primary}
            />
            <Text style={styles.pickPhotoText}>Change Photo</Text>
          </Pressable>
        </View>

        {formError ? (
          <View
            style={[styles.bannerError, { backgroundColor: colors.errorSoft }]}>
            <Text style={styles.bannerErrorText}>{formError}</Text>
          </View>
        ) : null}

        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.text }]}>Full Name *</Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.background,
                borderColor: errors.fullName ? SpendlyColors.error : colors.border,
                color: colors.text,
              },
            ]}
            placeholder="Alex Morgan"
            placeholderTextColor={colors.textMuted}
            value={fullName}
            onChangeText={(t) => {
              setFullName(t);
              if (errors.fullName) setErrors((p) => ({ ...p, fullName: undefined }));
            }}
          />
          {errors.fullName ? (
            <Text style={styles.errorText}>{errors.fullName}</Text>
          ) : null}
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.text }]}>
            Email Address *
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.background,
                borderColor: errors.email ? SpendlyColors.error : colors.border,
                color: colors.text,
              },
            ]}
            placeholder="you@example.com"
            placeholderTextColor={colors.textMuted}
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={(t) => {
              setEmail(t);
              if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
            }}
          />
          {errors.email ? (
            <Text style={styles.errorText}>{errors.email}</Text>
          ) : null}
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.text }]}>Phone Number</Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.background,
                borderColor: colors.border,
                color: colors.text,
              },
            ]}
            placeholder="+91 98765 43210"
            placeholderTextColor={colors.textMuted}
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
          />
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.text }]}>
            Date of Birth (YYYY-MM-DD)
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.background,
                borderColor: errors.dateOfBirth
                  ? SpendlyColors.error
                  : colors.border,
                color: colors.text,
              },
            ]}
            placeholder="1998-05-14"
            placeholderTextColor={colors.textMuted}
            value={dateOfBirth}
            onChangeText={(t) => {
              setDateOfBirth(t);
              if (errors.dateOfBirth) {
                setErrors((p) => ({ ...p, dateOfBirth: undefined }));
              }
            }}
          />
          {errors.dateOfBirth ? (
            <Text style={styles.errorText}>{errors.dateOfBirth}</Text>
          ) : null}
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.text }]}>
            Gender (Optional)
          </Text>
          <View style={styles.chipsRow}>
            {GENDER_OPTIONS.map((g) => {
              const active = gender === g;
              return (
                <Pressable
                  key={g}
                  onPress={() => setGender(g)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active
                        ? colors.primarySoft
                        : colors.background,
                      borderColor: active
                        ? SpendlyColors.primary
                        : colors.border,
                    },
                  ]}>
                  <Text
                    style={[
                      styles.chipText,
                      {
                        color: active
                          ? SpendlyColors.primary
                          : colors.textSecondary,
                      },
                    ]}>
                    {g}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.text }]}>Occupation</Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.background,
                borderColor: colors.border,
                color: colors.text,
              },
            ]}
            placeholder="e.g. Software Engineer"
            placeholderTextColor={colors.textMuted}
            value={occupation}
            onChangeText={setOccupation}
          />
        </View>

        <View style={styles.actions}>
          <PrimaryButton
            title="Save Changes"
            onPress={handleSave}
            loading={isSaving}
          />
          <SecondaryButton
            title="Cancel"
            onPress={() => router.back()}
            disabled={isSaving}
          />
        </View>
      </View>
    </AuthScreenWrapper>
  );
}

const styles = StyleSheet.create({
  header: {
    marginBottom: SpendlySpacing.xl,
  },
  title: {
    fontFamily: SpendlyFonts.bold,
    fontSize: 26,
    letterSpacing: -0.4,
    marginBottom: 4,
  },
  subtitle: {
    fontFamily: SpendlyFonts.regular,
    fontSize: 14.5,
  },
  card: {
    borderRadius: SpendlyRadius.xl,
    padding: SpendlySpacing.xl,
    gap: SpendlySpacing.lg,
  },
  avatarSection: {
    alignItems: 'center',
    gap: SpendlySpacing.md,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 30,
  },
  avatarPlaceholder: {
    width: 88,
    height: 88,
    borderRadius: 30,
    backgroundColor: SpendlyColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickPhotoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: SpendlyRadius.full,
  },
  pickPhotoText: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 13,
    color: SpendlyColors.primary,
  },
  bannerError: {
    padding: SpendlySpacing.md,
    borderRadius: SpendlyRadius.sm,
  },
  bannerErrorText: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 13,
    color: SpendlyColors.error,
  },
  field: {
    gap: 6,
  },
  label: {
    fontFamily: SpendlyFonts.semiBold,
    fontSize: 13,
  },
  input: {
    borderRadius: SpendlyRadius.md,
    borderWidth: 1.5,
    paddingHorizontal: SpendlySpacing.md,
    paddingVertical: 12,
    fontFamily: SpendlyFonts.regular,
    fontSize: 15,
  },
  errorText: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 12,
    color: SpendlyColors.error,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SpendlySpacing.sm,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: SpendlyRadius.md,
    borderWidth: 1.5,
  },
  chipText: {
    fontFamily: SpendlyFonts.medium,
    fontSize: 12.5,
  },
  actions: {
    gap: SpendlySpacing.md,
    marginTop: SpendlySpacing.sm,
  },
});
