import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { authService } from '@/services/authService';
import { AuthResult, AuthUser, LoginPayload, SignupPayload } from '@/types/auth';

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  rememberedEmail: string;
  signIn: (payload: LoginPayload) => Promise<AuthResult<AuthUser>>;
  signUp: (payload: SignupPayload) => Promise<AuthResult<AuthUser>>;
  signOut: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<AuthResult<{ email: string }>>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [rememberedEmail, setRememberedEmail] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function hydrateAuth() {
      try {
        const [session, savedEmail] = await Promise.all([
          authService.getSession(),
          authService.getRememberedEmail(),
        ]);
        if (!mounted) return;
        setUser(session);
        setRememberedEmail(savedEmail);
      } finally {
        if (mounted) setIsLoading(false);
      }
    }
    hydrateAuth();
    return () => {
      mounted = false;
    };
  }, []);

  const signIn = useCallback(async (payload: LoginPayload) => {
    const result = await authService.login(payload);
    if (result.success && result.data) {
      setUser(result.data);
      setRememberedEmail(payload.rememberMe ? payload.email.trim().toLowerCase() : '');
    }
    return result;
  }, []);

  const signUp = useCallback(async (payload: SignupPayload) => {
    const result = await authService.signup(payload);
    if (result.success && result.data) {
      setUser(result.data);
    }
    return result;
  }, []);

  const signOut = useCallback(async () => {
    await authService.logout();
    setUser(null);
  }, []);

  const sendPasswordReset = useCallback(async (email: string) => {
    return authService.requestPasswordReset(email);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      isAuthenticated: Boolean(user),
      rememberedEmail,
      signIn,
      signUp,
      signOut,
      sendPasswordReset,
    }),
    [user, isLoading, rememberedEmail, signIn, signUp, signOut, sendPasswordReset]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
