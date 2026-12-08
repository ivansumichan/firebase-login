import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { auth } from '../../FirebaseConfig';
import type { RootStackParamList } from '../types/navigation';
import { colors, spacing } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Details'>;

function getProviderLabel(providerId: string): string {
  switch (providerId) {
    case 'google.com':
      return 'Google';
    case 'password':
      return 'Email dan Password';
    case 'phone':
      return 'Nomor Telepon';
    default:
      return providerId;
  }
}

export default function Details(_: Props) {
  const user = auth.currentUser;
  const providers = user?.providerData.map((provider) =>
    getProviderLabel(provider.providerId),
  );

  const items = [
    { label: 'UID Firebase', value: user?.uid || 'Tidak tersedia' },
    { label: 'Email', value: user?.email || 'Tidak tersedia' },
    { label: 'Display Name', value: user?.displayName || 'Belum diatur' },
    {
      label: 'Provider Login',
      value: providers?.length ? providers.join(', ') : 'Tidak diketahui',
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.intro}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>AKUN TERVERIFIKASI</Text>
          </View>
          <Text style={styles.title}>Informasi Akun</Text>
          <Text style={styles.subtitle}>
            Detail ini berasal dari profil Firebase Authentication Anda.
          </Text>
        </View>

        <View style={styles.card}>
          {items.map((item, index) => (
            <View
              key={item.label}
              style={[
                styles.detailRow,
                index === items.length - 1 && styles.lastRow,
              ]}
            >
              <Text style={styles.label}>{item.label}</Text>
              <Text selectable style={styles.value}>
                {item.value}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.note}>
          <Text style={styles.noteMark}>i</Text>
          <Text style={styles.noteText}>
            UID adalah identitas unik akun Anda di Firebase. Jangan membagikan
            informasi sensitif akun kepada pihak lain.
          </Text>
        </View>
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
    paddingTop: spacing.xl,
    flexGrow: 1,
  },
  intro: {
    marginBottom: 23,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: colors.soft,
    marginBottom: 13,
  },
  badgeText: {
    color: colors.primary,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  title: {
    color: colors.text,
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitle: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 7,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    paddingHorizontal: 18,
    borderWidth: 1,
    borderColor: colors.border,
  },
  detailRow: {
    paddingVertical: 17,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  lastRow: {
    borderBottomWidth: 0,
  },
  label: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 7,
  },
  value: {
    color: colors.text,
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '600',
  },
  note: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.soft,
    borderRadius: 15,
    padding: 15,
    marginTop: 17,
  },
  noteMark: {
    color: colors.primary,
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '800',
    marginRight: 10,
  },
  noteText: {
    flex: 1,
    color: colors.muted,
    fontSize: 11,
    lineHeight: 17,
  },
});
