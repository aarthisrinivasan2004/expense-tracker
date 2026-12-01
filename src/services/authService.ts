import AsyncStorage from '@react-native-async-storage/async-storage';

import { AuthResult, AuthUser, LoginPayload, SignupPayload } from '@/types/auth';

interface StoredAccount extends AuthUser {
  password: string;
}

const STORAGE_KEYS = {
  ACCOUNTS: 'spendly_mock_accounts',
  SESSION: 'spendly_auth_session',
  REMEMBERED_EMAIL: 'spendly_remembered_email',
} as const;

const DEMO_ACCOUNT: StoredAccount = {
  id: 'usr_demo_001',
  fullName: 'Alex Morgan',
  email: 'demo@spendly.app',
  password: 'Spendly123',
  createdAt: '2026-01-01T00:00:00.000Z',
};

const NETWORK_DELAY_MS = 550;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function toPublicUser(account: StoredAccount): AuthUser {
  const { password: _password, ...user } = account;
  return user;
}

async function getStoredAccounts(): Promise<StoredAccount[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.ACCOUNTS);
  if (!raw) {
    const initial = [DEMO_ACCOUNT];
    await AsyncStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(initial));
    return initial;
  }
  try {
    const parsed = JSON.parse(raw) as StoredAccount[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : [DEMO_ACCOUNT];
  } catch {
    return [DEMO_ACCOUNT];
  }
}

export const authService = {
  async getSession(): Promise<AuthUser | null> {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.SESSION);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as AuthUser;
    } catch {
      return null;
    }
  },

  async getRememberedEmail(): Promise<string> {
    return (await AsyncStorage.getItem(STORAGE_KEYS.REMEMBERED_EMAIL)) ?? '';
  },

  async login(payload: LoginPayload): Promise<AuthResult<AuthUser>> {
    await delay(NETWORK_DELAY_MS);
    const normalizedEmail = payload.email.trim().toLowerCase();
    const accounts = await getStoredAccounts();

    const matched = accounts.find(
      (account) => account.email.toLowerCase() === normalizedEmail
    );

    if (!matched || matched.password !== payload.password) {
      return {
        success: false,
        error: 'Invalid email or password. Please try again.',
      };
    }

    const user = toPublicUser(matched);
    await AsyncStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(user));

    if (payload.rememberMe) {
      await AsyncStorage.setItem(STORAGE_KEYS.REMEMBERED_EMAIL, normalizedEmail);
    } else {
      await AsyncStorage.removeItem(STORAGE_KEYS.REMEMBERED_EMAIL);
    }

    return { success: true, data: user };
  },

  async signup(payload: SignupPayload): Promise<AuthResult<AuthUser>> {
    await delay(NETWORK_DELAY_MS);
    const normalizedEmail = payload.email.trim().toLowerCase();
    const accounts = await getStoredAccounts();

    const exists = accounts.some(
      (account) => account.email.toLowerCase() === normalizedEmail
    );

    if (exists) {
      return {
        success: false,
        error: 'An account with this email already exists.',
      };
    }

    const newAccount: StoredAccount = {
      id: `usr_${Date.now()}`,
      fullName: payload.fullName.trim(),
      email: normalizedEmail,
      password: payload.password,
      createdAt: new Date().toISOString(),
    };

    const updatedAccounts = [...accounts, newAccount];
    await AsyncStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(updatedAccounts));

    const user = toPublicUser(newAccount);
    await AsyncStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(user));

    return { success: true, data: user };
  },

  async requestPasswordReset(email: string): Promise<AuthResult<{ email: string }>> {
    await delay(NETWORK_DELAY_MS);
    const normalizedEmail = email.trim().toLowerCase();
    const accounts = await getStoredAccounts();

    // Return success even if not registered to follow security best practices,
    // while keeping local mock behavior predictable.
    const _exists = accounts.some(
      (account) => account.email.toLowerCase() === normalizedEmail
    );

    return {
      success: true,
      data: { email: normalizedEmail },
    };
  },

  async logout(): Promise<void> {
    await AsyncStorage.removeItem(STORAGE_KEYS.SESSION);
  },
};
