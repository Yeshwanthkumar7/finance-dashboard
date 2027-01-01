import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile as updateFirebaseProfile,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { createEmptyData } from '../constants/sampleData';
import {
  auth,
  db,
  getFirebaseErrorMessage,
  googleProvider,
  isFirebaseConfigured,
} from '../lib/firebase';

const AuthContext = createContext(null);
const SPLASH_DURATION_MS = 2000;

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authResolved, setAuthResolved] = useState(!isFirebaseConfigured);
  const [minSplashElapsed, setMinSplashElapsed] = useState(false);

  // Hold splash animation for ~2 seconds while auth status is checked
  useEffect(() => {
    const timer = setTimeout(() => {
      setMinSplashElapsed(true);
    }, SPLASH_DURATION_MS);
    return () => clearTimeout(timer);
  }, []);

  // Listen to Firebase Auth state
  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setAuthResolved(true);
      setUser(null);
      return undefined;
    }

    const unsubscribe = onAuthStateChanged(
      auth,
      (firebaseUser) => {
        setUser(firebaseUser);
        setAuthResolved(true);
      },
      () => {
        setUser(null);
        setAuthResolved(true);
      }
    );

    return () => unsubscribe();
  }, []);

  const ensureUserDoc = useCallback(async (firebaseUser, preferredName = '') => {
    if (!db || !firebaseUser) return;
    const userRef = doc(db, 'users', firebaseUser.uid);
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      const resolvedName =
        preferredName.trim() ||
        firebaseUser.displayName?.trim() ||
        firebaseUser.email?.split('@')[0] ||
        'User';
      const emptyState = createEmptyData(
        { theme: 'dark', themeVersion: 2, currency: 'INR', hideAmounts: false },
        { displayName: resolvedName, avatarColor: '#6366f1' }
      );
      await setDoc(userRef, {
        ...emptyState,
        email: firebaseUser.email || '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  }, []);

  const registerWithEmail = useCallback(
    async ({ name, email, password }) => {
      if (!isFirebaseConfigured || !auth) {
        throw new Error(
          'Firebase is not configured yet. Add your Firebase credentials to .env and restart the dev server.'
        );
      }
      const trimmedName = name.trim();
      const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
      await updateFirebaseProfile(credential.user, { displayName: trimmedName });
      await ensureUserDoc(credential.user, trimmedName);
      setUser({ ...credential.user, displayName: trimmedName });
      return credential.user;
    },
    [ensureUserDoc]
  );

  const loginWithEmail = useCallback(async ({ email, password }) => {
    if (!isFirebaseConfigured || !auth) {
      throw new Error(
        'Firebase is not configured yet. Add your Firebase credentials to .env and restart the dev server.'
      );
    }
    const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
    return credential.user;
  }, []);

  const loginWithGoogle = useCallback(async () => {
    if (!isFirebaseConfigured || !auth || !googleProvider) {
      throw new Error(
        'Firebase is not configured yet. Add your Firebase credentials to .env and restart the dev server.'
      );
    }
    const credential = await signInWithPopup(auth, googleProvider);
    await ensureUserDoc(credential.user);
    return credential.user;
  }, [ensureUserDoc]);

  const resetPassword = useCallback(async (email) => {
    if (!isFirebaseConfigured || !auth) {
      throw new Error(
        'Firebase is not configured yet. Add your Firebase credentials to .env and restart the dev server.'
      );
    }
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const logout = useCallback(async () => {
    if (!auth) return;
    await signOut(auth);
  }, []);

  const syncAuthDisplayName = useCallback(async (displayName) => {
    if (!auth?.currentUser) return;
    await updateFirebaseProfile(auth.currentUser, { displayName });
  }, []);

  const isCheckingAuth = !authResolved || !minSplashElapsed;

  const value = useMemo(
    () => ({
      user,
      authResolved,
      isCheckingAuth,
      isFirebaseConfigured,
      registerWithEmail,
      loginWithEmail,
      loginWithGoogle,
      resetPassword,
      logout,
      syncAuthDisplayName,
      getFirebaseErrorMessage,
    }),
    [
      user,
      authResolved,
      isCheckingAuth,
      registerWithEmail,
      loginWithEmail,
      loginWithGoogle,
      resetPassword,
      logout,
      syncAuthDisplayName,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
