import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import type { UserProfile } from '../types/skincare';

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  darkMode: boolean;
  toggleDarkMode: () => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (name: string, email: string, password: string) => Promise<string>;
  updateUserProfile: (
    updates: Partial<
      Pick<UserProfile, 'displayName' | 'photoDataUrl' | 'skinType' | 'preferences' | 'notifications' | 'darkMode'>
    >,
  ) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const THEME_STORAGE_KEY = 'tyaa_theme_mode';

function applyDarkClass(isDark: boolean) {
  document.documentElement.classList.toggle('dark', isDark);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
  } catch {
    // Ignore storage errors
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    applyDarkClass(darkMode);
  }, [darkMode]);

  useEffect(() => {
    let unsubProfile: (() => void) | null = null;

    const unsubAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      if (unsubProfile) {
        unsubProfile();
        unsubProfile = null;
      }

      setUser(firebaseUser);
      if (!firebaseUser) {
        setProfile(null);
        setLoading(false);
        return;
      }

      const profileRef = doc(db, 'users', firebaseUser.uid);

      // Ensure profile exists when verified
      if (firebaseUser.emailVerified) {
        try {
          const snap = await getDoc(profileRef);
          if (!snap.exists()) {
            const initialName =
              firebaseUser.displayName?.trim() ||
              firebaseUser.email?.split('@')[0] ||
              'Pengguna Baru';
            await setDoc(profileRef, {
              userId: firebaseUser.uid,
              displayName: initialName.slice(0, 80),
              email: (firebaseUser.email || '').slice(0, 160),
              photoDataUrl: '',
              skinType: 'Kombinasi',
              preferences: ['Hidrasi & Skin Barrier', 'Perlindungan UV Harian'],
              notifications: {
                morning: true,
                night: true,
                exfoliation: true,
                mask: true,
              },
              darkMode,
              hasSeededDemo: false,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `users/${firebaseUser.uid}`);
        }
      }

      unsubProfile = onSnapshot(
        profileRef,
        (snap) => {
          if (snap.exists()) {
            const data = snap.data() as UserProfile;
            setProfile(data);
            setDarkMode(Boolean(data.darkMode));
          } else {
            setProfile(null);
          }
          setLoading(false);
        },
        (error) => {
          handleFirestoreError(error, OperationType.GET, `users/${firebaseUser.uid}`);
        },
      );
    });

    return () => {
      unsubAuth();
      if (unsubProfile) unsubProfile();
    };
  }, []);

  const signInWithGoogle = async () => {
    await signInWithPopup(auth, googleProvider);
  };

  const signInWithEmail = async (email: string, password: string) => {
    const cred = await signInWithEmailAndPassword(auth, email, password);
    if (!cred.user.emailVerified) {
      await sendEmailVerification(cred.user);
      await signOut(auth);
      throw new Error(
        'Email Anda belum terverifikasi. Tautan verifikasi baru telah dikirim ke kotak masuk Anda. Silakan verifikasi lalu masuk kembali.',
      );
    }
  };

  const registerWithEmail = async (name: string, email: string, password: string) => {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(cred.user, { displayName: name.trim().slice(0, 80) });
    await sendEmailVerification(cred.user);
    await signOut(auth);
    return 'Pendaftaran akun berhasil! Silakan cek kotak masuk email Anda untuk verifikasi, lalu masuk melalui tab Masuk.';
  };

  const updateUserProfile = async (
    updates: Partial<
      Pick<UserProfile, 'displayName' | 'photoDataUrl' | 'skinType' | 'preferences' | 'notifications' | 'darkMode'>
    >,
  ) => {
    if (!user) return;
    const path = `users/${user.uid}`;
    const payload: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
    };
    if (typeof updates.displayName === 'string') {
      payload.displayName = updates.displayName.trim().slice(0, 80) || 'Pengguna';
    }
    if (typeof updates.photoDataUrl === 'string') {
      payload.photoDataUrl = updates.photoDataUrl.slice(0, 250000);
    }
    if (updates.skinType) {
      payload.skinType = updates.skinType;
    }
    if (Array.isArray(updates.preferences)) {
      payload.preferences = updates.preferences.slice(0, 10).map((p) => p.slice(0, 60));
    }
    if (updates.notifications) {
      payload.notifications = updates.notifications;
    }
    if (typeof updates.darkMode === 'boolean') {
      payload.darkMode = updates.darkMode;
      setDarkMode(updates.darkMode);
    }

    try {
      await updateDoc(doc(db, 'users', user.uid), payload);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const toggleDarkMode = async () => {
    const next = !darkMode;
    setDarkMode(next);
    if (user && profile) {
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          darkMode: next,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
      }
    }
  };

  const logout = async () => {
    await signOut(auth);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        darkMode,
        toggleDarkMode,
        signInWithGoogle,
        signInWithEmail,
        registerWithEmail,
        updateUserProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth harus digunakan di dalam AuthProvider');
  return ctx;
}
