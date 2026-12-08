import AsyncStorage from '@react-native-async-storage/async-storage';
import { FirebaseError, getApp, getApps, initializeApp } from 'firebase/app';
import {
  getAuth,
  getReactNativePersistence,
  initializeAuth,
} from 'firebase/auth';
import type { Auth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY ?? '',
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN ?? '',
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID ?? '',
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET ?? '',
  messagingSenderId:
    process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? '',
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID ?? '',
};

export const missingFirebaseKeys = [
  !firebaseConfig.apiKey && 'EXPO_PUBLIC_FIREBASE_API_KEY',
  !firebaseConfig.authDomain && 'EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN',
  !firebaseConfig.projectId && 'EXPO_PUBLIC_FIREBASE_PROJECT_ID',
  !firebaseConfig.storageBucket && 'EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET',
  !firebaseConfig.messagingSenderId &&
    'EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID',
  !firebaseConfig.appId && 'EXPO_PUBLIC_FIREBASE_APP_ID',
].filter((key): key is string => Boolean(key));

export const firebaseConfigError =
  missingFirebaseKeys.length > 0
    ? `Firebase belum dikonfigurasi. Isi ${missingFirebaseKeys.join(', ')} pada file .env.`
    : null;

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

function createAuth(): Auth {
  try {
    return initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } catch (error) {
    if (
      error instanceof FirebaseError &&
      error.code === 'auth/already-initialized'
    ) {
      return getAuth(app);
    }

    throw error;
  }
}

export const auth = createAuth();
