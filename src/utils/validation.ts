import { FormErrors } from '@/types/auth';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateFullName(name: string): string | undefined {
  const trimmed = name.trim();
  if (!trimmed) {
    return 'Full name is required.';
  }
  if (trimmed.length < 2) {
    return 'Full name must be at least 2 characters.';
  }
  return undefined;
}

export function validateEmail(email: string): string | undefined {
  const trimmed = email.trim();
  if (!trimmed) {
    return 'Email address is required.';
  }
  if (!EMAIL_REGEX.test(trimmed)) {
    return 'Please enter a valid email address.';
  }
  return undefined;
}

export function validatePassword(password: string): string | undefined {
  if (!password) {
    return 'Password is required.';
  }
  if (password.length < 8) {
    return 'Password must be at least 8 characters.';
  }
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return 'Password must include at least one letter and one number.';
  }
  return undefined;
}

export interface PasswordStrength {
  label: 'Weak' | 'Fair' | 'Strong';
  score: 1 | 2 | 3;
}

export function getPasswordStrength(password: string): PasswordStrength | null {
  if (!password) return null;
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password) && /[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return { label: 'Weak', score: 1 };
  if (score === 2) return { label: 'Fair', score: 2 };
  return { label: 'Strong', score: 3 };
}

export type SignupField = 'fullName' | 'email' | 'password' | 'confirmPassword' | 'acceptedTerms';

export function validateSignupForm(values: {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptedTerms: boolean;
}): FormErrors<SignupField> {
  const errors: FormErrors<SignupField> = {};

  const nameError = validateFullName(values.fullName);
  if (nameError) errors.fullName = nameError;

  const emailError = validateEmail(values.email);
  if (emailError) errors.email = emailError;

  const passwordError = validatePassword(values.password);
  if (passwordError) errors.password = passwordError;

  if (!values.confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.';
  } else if (values.password !== values.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  if (!values.acceptedTerms) {
    errors.acceptedTerms = 'You must accept the Terms & Conditions to continue.';
  }

  return errors;
}

export type LoginField = 'email' | 'password';

export function validateLoginForm(values: {
  email: string;
  password: string;
}): FormErrors<LoginField> {
  const errors: FormErrors<LoginField> = {};

  const emailError = validateEmail(values.email);
  if (emailError) errors.email = emailError;

  if (!values.password) {
    errors.password = 'Password is required.';
  }

  return errors;
}

export type ForgotPasswordField = 'email';

export function validateForgotPasswordForm(values: {
  email: string;
}): FormErrors<ForgotPasswordField> {
  const errors: FormErrors<ForgotPasswordField> = {};

  const emailError = validateEmail(values.email);
  if (emailError) errors.email = emailError;

  return errors;
}
