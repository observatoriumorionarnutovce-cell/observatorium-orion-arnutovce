import React, { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react';
import { UserProfile } from '../types/user';
import { isStorageAllowed, subscribeConsent } from '../utils/cookieConsent';

interface AuthContextType {
  currentUser: UserProfile | null;
  loading: boolean;
  isOnline: boolean;
  isSandbox: boolean;
  passwordRecoveryPending: boolean;
  clearPasswordRecovery: () => void;
  configStatus: { configured: boolean };
  refreshUser: () => Promise<UserProfile | null>;
  signOut: () => Promise<void>;
  updateCurrentProfile: (updates: Partial<UserProfile>) => Promise<{ success: boolean; error?: string }>;
  triggerSync: () => Promise<{ synced: boolean; error?: string }>;
}

const LOCAL_USER_KEY = 'orion_local_user_v1';

const DEFAULT_LOCAL_USER: UserProfile = {
  id: 'local-user-orion',
  username: 'pozorovatel',
  displayName: 'Pozorovatel oblohy',
  role: 'member',
  bio: 'Lokálny pozorovateľský profil v Observatóriu Orion.',
  equipment: 'Bresser Spica 130/650 EQ3',
  location: 'Arnutovce, Slovensko',
  preferredUnits: 'metric',
  isPublic: true,
  createdAt: new Date().toISOString(),
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    if (typeof window === 'undefined' || !isStorageAllowed()) return DEFAULT_LOCAL_USER;
    try {
      const raw = localStorage.getItem(LOCAL_USER_KEY);
      if (raw) {
        return JSON.parse(raw);
      }
    } catch {}
    return DEFAULT_LOCAL_USER;
  });

  useEffect(() => {
    return subscribeConsent((status) => {
      if (status === 'declined') {
        setCurrentUser(DEFAULT_LOCAL_USER);
      }
    });
  }, []);

  const [loading] = useState(false);

  const refreshUser = useCallback(async () => {
    return currentUser;
  }, [currentUser]);

  const signOut = useCallback(async () => {
    // No-op
  }, []);

  const updateCurrentProfile = useCallback(async (updates: Partial<UserProfile>) => {
    try {
      setCurrentUser((prev: UserProfile | null) => {
        const next = prev ? { ...prev, ...updates } : { ...DEFAULT_LOCAL_USER, ...updates };
        if (typeof window !== 'undefined' && isStorageAllowed()) {
          localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(next));
        }
        return next;
      });
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Chyba pri uplatnení zmien' };
    }
  }, []);

  const triggerSync = useCallback(async () => {
    return { synced: true };
  }, []);

  const clearPasswordRecovery = useCallback(() => {}, []);

  const value = useMemo(() => ({
    currentUser,
    loading,
    isOnline: false,
    isSandbox: true,
    passwordRecoveryPending: false,
    clearPasswordRecovery,
    configStatus: { configured: false },
    refreshUser,
    signOut,
    updateCurrentProfile,
    triggerSync,
  }), [currentUser, loading, refreshUser, signOut, updateCurrentProfile, triggerSync]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
