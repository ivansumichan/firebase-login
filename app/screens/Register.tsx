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
import {
  getAuthErrorMessage,
  loginWithGoogleIdToken,
  registerWithEmail,
} from '../services/authService';
import type { RootStackParamList } from '../types/navigation';
import { colors, spacing } from '../theme';
import { firebaseConfigError } from '../../FirebaseConfig';

type Props = NativeStackScreenProps<RootStackParamList, 'Register'>;

export default function Register({ navigation }: Props) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleRegister = async () => {
    setErrorMessage(null);
    if (!name.trim()) {
      setErrorMessage('Masukkan nama Anda.');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMessage('Masukkan alamat email yang valid.');
      return;
    }
    if (password.length < 6) {
      setErrorMessage('Password harus memiliki minimal 6 karakter.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('Password dan konfirmasi password tidak sama.');
      return;
    }

    setLoading(true);
    try {
      await registerWithEmail(name, email, password);
    } catch (error) {
      setErrorMessage(getAuthErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignUp = async (idToken: string) => {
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
            <Text style={styles.eyebrow}>MULAI HARI INI</Text>
            <Text style={styles.title}>Create Account</Text>
            <Text style={styles.subtitle}>
              Buat akun untuk menikmati pengalaman yang personal.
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
              label="Nama"
              placeholder="Nama lengkap"
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
              textContentType="name"
              returnKeyType="next"
            />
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
              placeholder="Minimal 6 karakter"
              value={password}
              onChangeText={setPassword}
              secureEntry
              textContentType="newPassword"
              returnKeyType="next"
            />
            <AuthInput
              label="Konfirmasi password"
              placeholder="Ulangi password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureEntry
              textContentType="newPassword"
              returnKeyType="done"
              onSubmitEditing={handleRegister}
            />

            {errorMessage ? (
              <Text accessibilityRole="alert" style={styles.error}>
                {errorMessage}
              </Text>
            ) : null}

            <PrimaryButton
              title="Buat Akun"
              onPress={handleRegister}
              loading={loading}
              disabled={Boolean(firebaseConfigError)}
            />
            <GoogleButton
              title="Sign up with Google"
              disabled={Boolean(firebaseConfigError)}
              onCredential={handleGoogleSignUp}
            />
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Sudah memiliki akun?</Text>
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => navigation.navigate('Login')}
            >
              <Text style={styles.footerLink}>Login</Text>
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
    marginBottom: 30,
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
    marginBottom: 23,
  },
  eyebrow: {
    color: colors.primary,
    fontWeight: '700',
    fontSize: 11,
    letterSpacing: 1.3,
    marginBottom: 9,
  },
  title: {
    color: colors.text,
    fontSize: 32,
    lineHeight: 40,
    fontWeight: '800',
    letterSpacing: -0.8,
  },
  subtitle: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 7,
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
    marginBottom: 16,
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
    marginTop: 22,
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
