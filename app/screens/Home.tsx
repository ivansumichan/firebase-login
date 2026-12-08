import { useState } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { auth } from '../../FirebaseConfig';
import PrimaryButton from '../components/PrimaryButton';
import { getAuthErrorMessage, logout } from '../services/authService';
import type { RootStackParamList } from '../types/navigation';
import { colors, spacing } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export default function Home({ navigation }: Props) {
  const user = auth.currentUser;
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const name = user?.displayName?.trim() || 'Pengguna';
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');

  const handleLogout = async () => {
    setErrorMessage(null);
    setLoading(true);
    try {
      await logout();
    } catch (error) {
      setErrorMessage(getAuthErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.topRow}>
          <View>
            <Text style={styles.kicker}>FIREBASE AUTH</Text>
            <Text style={styles.pageTitle}>Beranda</Text>
          </View>
          <View style={styles.statusPill}>
            <View style={styles.statusDot} />
            <Text style={styles.statusText}>Aktif</Text>
          </View>
        </View>

        <View style={styles.welcomeCard}>
          <Text style={styles.greeting}>Halo, {name.split(' ')[0]} 👋</Text>
          <Text style={styles.welcomeMessage}>
            Senang melihat Anda kembali. Akun Anda sudah terhubung dan siap
            digunakan.
          </Text>
          <View style={styles.profileRow}>
            {user?.photoURL ? (
              <Image source={{ uri: user.photoURL }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarFallback}>
                <Text style={styles.avatarInitials}>{initials || 'U'}</Text>
              </View>
            )}
            <View style={styles.profileCopy}>
              <Text style={styles.profileName}>{name}</Text>
              <Text style={styles.profileEmail}>
                {user?.email || 'Email tidak tersedia'}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.infoCard}>
          <View style={styles.infoIcon}>
            <Text style={styles.infoIconText}>✓</Text>
          </View>
          <View style={styles.infoCopy}>
            <Text style={styles.infoTitle}>Autentikasi berhasil</Text>
            <Text style={styles.infoSubtitle}>
              Sesi Anda tersimpan dengan aman di perangkat ini.
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Akun Anda</Text>
          <Text style={styles.sectionSubtitle}>
            Kelola informasi dan detail akun Firebase.
          </Text>
          <PrimaryButton
            title="Lihat Detail Akun"
            onPress={() => navigation.navigate('Details')}
            style={styles.detailButton}
          />
        </View>

        {errorMessage ? (
          <Text accessibilityRole="alert" style={styles.error}>
            {errorMessage}
          </Text>
        ) : null}

        <PrimaryButton
          title="Logout"
          onPress={handleLogout}
          loading={loading}
          variant="secondary"
          style={styles.logoutButton}
        />
        <Text style={styles.footer}>Dilindungi oleh Firebase Authentication</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    padding: spacing.lg,
    paddingTop: spacing.md,
    flexGrow: 1,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 26,
  },
  kicker: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.4,
    marginBottom: 5,
  },
  pageTitle: {
    color: colors.text,
    fontSize: 29,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.successSoft,
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  statusDot: {
    height: 7,
    width: 7,
    borderRadius: 4,
    backgroundColor: colors.success,
    marginRight: 7,
  },
  statusText: {
    color: colors.success,
    fontSize: 12,
    fontWeight: '700',
  },
  welcomeCard: {
    backgroundColor: colors.primary,
    borderRadius: 25,
    padding: 23,
    marginBottom: 16,
    overflow: 'hidden',
  },
  greeting: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  welcomeMessage: {
    color: '#E6E7FF',
    fontSize: 13,
    lineHeight: 20,
    marginTop: 8,
    marginBottom: 22,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.22)',
  },
  avatar: {
    height: 46,
    width: 46,
    borderRadius: 23,
    backgroundColor: '#FFFFFF',
  },
  avatarFallback: {
    height: 46,
    width: 46,
    borderRadius: 23,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarInitials: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: '800',
  },
  profileCopy: {
    marginLeft: 12,
    flex: 1,
  },
  profileName: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  profileEmail: {
    color: '#E6E7FF',
    fontSize: 12,
    marginTop: 4,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: 17,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 28,
  },
  infoIcon: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: colors.successSoft,
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoIconText: {
    color: colors.success,
    fontSize: 17,
    fontWeight: '800',
  },
  infoCopy: {
    flex: 1,
    marginLeft: 12,
  },
  infoTitle: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '700',
  },
  infoSubtitle: {
    color: colors.muted,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 3,
  },
  section: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 19,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '800',
  },
  sectionSubtitle: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 5,
    marginBottom: 16,
  },
  detailButton: {
    minHeight: 49,
  },
  logoutButton: {
    marginTop: 16,
  },
  error: {
    color: colors.danger,
    fontSize: 12,
    marginTop: 14,
  },
  footer: {
    color: colors.muted,
    fontSize: 11,
    textAlign: 'center',
    marginTop: 22,
    marginBottom: 6,
  },
});
