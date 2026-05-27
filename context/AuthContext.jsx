import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Alert } from 'react-native';
import {
  createUserWithEmailAndPassword,
  deleteUser,
  EmailAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updatePassword,
} from 'firebase/auth';
import {
  deleteDoc,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import * as fb from '../services/firebase';

const AuthContext = createContext(null);

function normalizeProfile(snap, fallbackUser) {
  if (!snap.exists()) {
    return {
      uid: fallbackUser.uid,
      email: fallbackUser.email ?? '',
      name: fallbackUser.displayName ?? '',
      age: '',
      city: '',
    };
  }

  const data = snap.data();
  return {
    uid: fallbackUser.uid,
    email: fallbackUser.email ?? data.email ?? '',
    name: data.name ?? fallbackUser.displayName ?? '',
    age: data.age ?? '',
    city: data.city ?? '',
  };
}

async function loadProfile(user) {
  const profileRef = doc(fb.db, 'users', user.uid);
  const profileSnap = await getDoc(profileRef);
  const profile = normalizeProfile(profileSnap, user);

  if (!profileSnap.exists()) {
    await setDoc(profileRef, {
      uid: user.uid,
      email: profile.email,
      name: profile.name,
      age: profile.age,
      city: profile.city,
      updatedAt: serverTimestamp(),
      createdAt: serverTimestamp(),
    });
  }

  return profile;
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsub = null;
    let mounted = true;

    async function setup() {
      try {
        const auth = await fb.getAuth();
        unsub = onAuthStateChanged(auth, async (user) => {
          if (!mounted) return;
          if (!user) {
            setCurrentUser(null);
            setProfile(null);
            setLoading(false);
            return;
          }

          setCurrentUser(user);
          try {
            const loadedProfile = await loadProfile(user);
            setProfile(loadedProfile);
          } catch (_error) {
            setProfile({
              uid: user.uid,
              email: user.email ?? '',
              name: user.displayName ?? '',
              age: '',
              city: '',
            });
          } finally {
            setLoading(false);
          }
        });
      } catch (e) {
        // if auth couldn't be initialized, surface minimal state
        setLoading(false);
      }
    }

    setup();

    return () => {
      mounted = false;
      if (unsub) unsub();
    };
  }, []);

  const register = async ({ email, password, name }) => {
    const auth = await fb.getAuth();
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    const nextProfile = {
      uid: credential.user.uid,
      email,
      name,
      age: '',
      city: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(doc(fb.db, 'users', credential.user.uid), nextProfile);
    await loadProfile(credential.user);
    return credential.user;
  };

  const login = async ({ email, password }) => {
    const auth = await fb.getAuth();
    const credential = await signInWithEmailAndPassword(auth, email, password);
    await loadProfile(credential.user);
    return credential.user;
  };

  const logout = async () => {
    const auth = await fb.getAuth();
    await signOut(auth);
  };

  const saveProfile = async (fields) => {
    if (!currentUser) {
      throw new Error('No authenticated user');
    }

    const profileRef = doc(fb.db, 'users', currentUser.uid);
    const safeFields = {
      name: fields.name?.trim() ?? '',
      age: fields.age?.trim() ?? '',
      city: fields.city?.trim() ?? '',
      email: currentUser.email ?? profile?.email ?? '',
      updatedAt: serverTimestamp(),
    };
    await updateDoc(profileRef, safeFields);
    setProfile((previous) => ({ ...previous, ...safeFields, uid: currentUser.uid }));
    return true;
  };

  const requestPasswordReset = async (email) => {
    const auth = await fb.getAuth();
    await sendPasswordResetEmail(auth, email);
  };

  const changePassword = async ({ currentPassword, nextPassword }) => {
    if (!currentUser?.email) {
      throw new Error('User email is not available');
    }

    const auth = await fb.getAuth();
    const credential = EmailAuthProvider.credential(currentUser.email, currentPassword);
    await reauthenticateWithCredential(currentUser, credential);
    await updatePassword(currentUser, nextPassword);
    return true;
  };

  const deleteAccount = async (currentPassword) => {
    if (!currentUser?.email) {
      throw new Error('User email is not available');
    }

    const auth = await fb.getAuth();
    const credential = EmailAuthProvider.credential(currentUser.email, currentPassword);
    await reauthenticateWithCredential(currentUser, credential);
    await deleteDoc(doc(fb.db, 'users', currentUser.uid));
    await deleteUser(currentUser);
  };

  const value = useMemo(
    () => ({
      currentUser,
      profile,
      loading,
      isAuthenticated: Boolean(currentUser),
      register,
      login,
      logout,
      saveProfile,
      requestPasswordReset,
      changePassword,
      deleteAccount,
    }),
    [currentUser, profile, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return value;
}
