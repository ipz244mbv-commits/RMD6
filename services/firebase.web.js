import Constants from 'expo-constants';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { browserLocalPersistence, getAuth as fbGetAuth, initializeAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const extra = Constants.expoConfig?.extra ?? {};

const firebaseConfig = {
  apiKey: extra.firebaseApiKey,
  authDomain: extra.firebaseAuthDomain,
  projectId: extra.firebaseProjectId,
  storageBucket: extra.firebaseStorageBucket,
  messagingSenderId: extra.firebaseMessagingSenderId,
  appId: extra.firebaseAppId,
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

let auth;
try {
  auth = initializeAuth(app, {
    persistence: browserLocalPersistence,
  });
} catch (_error) {
  auth = fbGetAuth(app);
}

const db = getFirestore(app);

export { app, db };

export async function getAuth() {
  return auth;
}
