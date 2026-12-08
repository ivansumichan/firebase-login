import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import AuthInput from '../components/AuthInput';
import GoogleButton from '../components/GoogleButton';
import PrimaryButton from '../components/PrimaryButton';
import { loginWithEmail, loginWithGoogleIdToken, getAuthErrorMessage } from '../services/authService';
import type { RootStackParamList } from '../types/navigation';
import { colors, spacing } from '../theme';
import { firebaseConfigError } from '../../FirebaseConfig';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export default function Login({ navigation }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleLogin = async () => {
    setErrorMessage(null);
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMessage('Masukkan alamat email yang valid.');
      return;
    }
    if (!password) {
      setErrorMessage('Masukkan password Anda.');
      return;
    }

    setLoading(true);
    try {
      await loginWithEmail(email, password);
    } catch (error) {
      setErrorMessage(getAuthErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async (idToken: string) => {
    setErrorMessage(null);
    await loginWithGoogleIdToken(idToken);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.brandRow}>
            <View style={styles.brandIcon}>
              <Text style={styles.brandLetter}>F</Text>
            </View>
            <Text style={styles.brandName}>Firebase Auth</Text>
          </View>

          <View style={styles.heading}>
            <Text style={styles.eyebrow}>SELAMAT DATANG KEMBALI</Text>
            <Text style={styles.title}>Welcome Back</Text>
            <Text style={styles.subtitle}>
              Masuk untuk melanjutkan ke akun Anda.
            </Text>
          </View>

          {firebaseConfigError ? (
            <View style={styles.configNotice}>
              <Text style={styles.configTitle}>Konfigurasi diperlukan</Text>
              <Text style={styles.configText}>{firebaseConfigError}</Text>
              <Text style={styles.configText}>
                Salin .env.example menjadi .env lalu isi dari Firebase Console.
              </Text>
            </View>
          ) : null}

          <View style={styles.form}>
            <AuthInput
              label="Email"
              placeholder="nama@email.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              textContentType="emailAddress"
              returnKeyType="next"
            />
            <AuthInput
              label="Password"
              placeholder="Masukkan password"
              value={password}
              onChangeText={setPassword}
              secureEntry
              textContentType="password"
              returnKeyType="done"
              onSubmitEditing={handleLogin}
            />

            {errorMessage ? (
              <Text accessibilityRole="alert" style={styles.error}>
                {errorMessage}
              </Text>
            ) : null}

            <PrimaryButton
              title="Login"
              onPress={handleLogin}
              loading={loading}
              disabled={Boolean(firebaseConfigError)}
              style={styles.loginButton}
            />
            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>atau lanjutkan dengan</Text>
              <View style={styles.dividerLine} />
            </View>
            <GoogleButton
              title="Continue with Google"
              disabled={Boolean(firebaseConfigError)}
              onCredential={handleGoogleLogin}
            />
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Belum memiliki akun?</Text>
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => navigation.navigate('Register')}
            >
              <Text style={styles.footerLink}>Daftar</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 48,
  },
  brandIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandLetter: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 19,
  },
  brandName: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
    marginLeft: 10,
  },
  heading: {
    marginBottom: 30,
  },
  eyebrow: {
    color: colors.primary,
    fontWeight: '700',
    fontSize: 11,
    letterSpacing: 1.3,
    marginBottom: 11,
  },
  title: {
    color: colors.text,
    fontSize: 34,
    lineHeight: 42,
    fontWeight: '800',
    letterSpacing: -0.8,
  },
  subtitle: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
    marginTop: 8,
  },
  form: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: '#EEF0F5',
  },
  configNotice: {
    padding: 14,
    marginBottom: 18,
    borderRadius: 14,
    backgroundColor: '#FFF8E7',
    borderColor: '#F2D48A',
    borderWidth: 1,
  },
  configTitle: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 5,
  },
  configText: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 18,
  },
  loginButton: {
    marginTop: 4,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 19,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  dividerText: {
    color: colors.muted,
    fontSize: 11,
    marginHorizontal: 10,
  },
  error: {
    color: colors.danger,
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 12,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
  },
  footerText: {
    color: colors.muted,
    fontSize: 13,
  },
  footerLink: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '700',
    marginLeft: 5,
  },
});
