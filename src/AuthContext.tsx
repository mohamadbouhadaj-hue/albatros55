import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import {
  isFirebaseConfigured,
  signUpWithEmail,
  loginWithEmail,
  logout as firebaseLogout,
  onAuthChange,
} from './firebase';
import {
  localSignUp,
  localLogin,
  localLogout,
  getLocalSession,
  type LocalUser,
} from './localStore';

export interface AppUser {
  uid: string;
  email: string;
}

interface AuthContextType {
  user: AppUser | null;
  loading: boolean;
  isFirebase: boolean;
  signUp: (email: string, password: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isFirebaseConfigured) {
      const unsub = onAuthChange((firebaseUser) => {
        if (firebaseUser) {
          setUser({ uid: firebaseUser.uid, email: firebaseUser.email || '' });
        } else {
          setUser(null);
        }
        setLoading(false);
      });
      return unsub;
    } else {
      // Local mode: check stored session
      const session = getLocalSession();
      if (session) {
        setUser({ uid: session.uid, email: session.email });
      }
      setLoading(false);
    }
  }, []);

  const signUp = useCallback(async (email: string, password: string) => {
    if (isFirebaseConfigured) {
      const fbUser = await signUpWithEmail(email, password);
      setUser({ uid: fbUser.uid, email: fbUser.email || email });
    } else {
      const localUser: LocalUser = localSignUp(email, password);
      setUser({ uid: localUser.uid, email: localUser.email });
    }
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    if (isFirebaseConfigured) {
      const fbUser = await loginWithEmail(email, password);
      setUser({ uid: fbUser.uid, email: fbUser.email || email });
    } else {
      const localUser: LocalUser = localLogin(email, password);
      setUser({ uid: localUser.uid, email: localUser.email });
    }
  }, []);

  const logout = useCallback(async () => {
    if (isFirebaseConfigured) {
      await firebaseLogout();
    } else {
      localLogout();
    }
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, isFirebase: isFirebaseConfigured, signUp, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
