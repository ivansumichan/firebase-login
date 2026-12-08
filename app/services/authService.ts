import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithCredential,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { exchangeCodeAsync } from 'expo-auth-session';
import { auth } from '../../FirebaseConfig';

export const googleDiscovery = {
  authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
  tokenEndpoint: 'https://oauth2.googleapis.com/token',
};

export async function loginWithEmail(email: string, password: string) {
  return signInWithEmailAndPassword(auth, email.trim(), password);
}

export async function registerWithEmail(
  name: string,
  email: string,
  password: string,
) {
  const result = await createUserWithEmailAndPassword(
    auth,
    email.trim(),
    password,
  );
  await updateProfile(result.user, { displayName: name.trim() });
  return result;
}

export async function loginWithGoogleIdToken(idToken: string) {
  const credential = GoogleAuthProvider.credential(idToken);
  return signInWithCredential(auth, credential);
}

export async function exchangeGoogleCodeForIdToken({
  clientId,
  code,
  redirectUri,
  codeVerifier,
}: {
  clientId: string;
  code: string;
  redirectUri: string;
  codeVerifier: string;
}): Promise<string | null> {
  const tokenResponse = await exchangeCodeAsync(
    {
      clientId,
      code,
      redirectUri,
      extraParams: {
        code_verifier: codeVerifier,
      },
    },
    googleDiscovery,
  );
  return tokenResponse.idToken ?? null;
}

export async function logout() {
  return signOut(auth);
}

export function getAuthErrorMessage(error: unknown): string {
  if (typeof error !== 'object' || error === null || !('code' in error)) {
    return 'Terjadi kesalahan. Silakan coba lagi.';
  }

  const code = error.code;
  if (typeof code !== 'string') {
    return 'Terjadi kesalahan. Silakan coba lagi.';
  }

  switch (code) {
    case 'auth/invalid-email':
      return 'Format email tidak valid.';
    case 'auth/email-already-in-use':
      return 'Email ini sudah terdaftar. Silakan masuk atau gunakan email lain.';
    case 'auth/user-not-found':
    case 'auth/invalid-login-credentials':
      return 'Email atau password tidak benar.';
    case 'auth/invalid-credential':
      return 'Kredensial login tidak valid. Periksa kembali lalu coba lagi.';
    case 'auth/wrong-password':
      return 'Password tidak benar. Periksa kembali lalu coba lagi.';
    case 'auth/weak-password':
      return 'Password terlalu lemah. Gunakan minimal 6 karakter.';
    case 'auth/network-request-failed':
      return 'Koneksi internet bermasalah. Periksa koneksi lalu coba lagi.';
    case 'auth/too-many-requests':
      return 'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.';
    case 'auth/operation-not-allowed':
      return 'Metode login ini belum diaktifkan di Firebase Console.';
    default:
      return 'Autentikasi gagal. Silakan coba lagi.';
  }
}
