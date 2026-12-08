import { useState } from 'react';
import * as Application from 'expo-application';
import * as AuthSession from 'expo-auth-session';
import {
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  exchangeGoogleCodeForIdToken,
  getAuthErrorMessage,
  googleDiscovery,
} from '../services/authService';
import { colors } from '../theme';

type GoogleButtonProps = {
  title: string;
  disabled?: boolean;
  onCredential: (idToken: string) => Promise<void>;
};

export default function GoogleButton({
  title,
  disabled = false,
  onCredential,
}: GoogleButtonProps) {
  const googleClientId = Platform.select({
    android: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID,
    ios: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
    default: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
  });

  if (!googleClientId) {
    return (
      <View>
        <TouchableOpacity
          accessibilityRole="button"
          disabled
          style={[styles.button, styles.disabled]}
        >
          <Text style={styles.googleMark}>G</Text>
          <Text style={styles.title}>{title}</Text>
        </TouchableOpacity>
        <Text style={styles.hint}>
          Isi Google OAuth Client ID yang sesuai platform pada file .env untuk
          mengaktifkan login Google.
        </Text>
      </View>
    );
  }

  return (
    <GoogleOAuthButton
      title={title}
      disabled={disabled}
      googleClientId={googleClientId}
      onCredential={onCredential}
    />
  );
}

type GoogleOAuthButtonProps = GoogleButtonProps & {
  googleClientId: string;
};

function GoogleOAuthButton({
  title,
  disabled = false,
  googleClientId,
  onCredential,
}: GoogleOAuthButtonProps) {
  const redirectUri = AuthSession.makeRedirectUri({
    scheme: 'firebaseauthapp',
    native: `${Application.applicationId ?? 'firebaseauthapp'}:/oauthredirect`,
  });
  const [request, , promptAsync] = AuthSession.useAuthRequest(
    {
      clientId: googleClientId,
      responseType: AuthSession.ResponseType.Code,
      scopes: [
        'openid',
        'https://www.googleapis.com/auth/userinfo.profile',
        'https://www.googleapis.com/auth/userinfo.email',
      ],
      redirectUri,
      usePKCE: true,
    },
    googleDiscovery,
  );
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handlePress = async () => {
    if (!request || disabled || loading) {
      return;
    }

    setErrorMessage(null);
    setLoading(true);
    try {
      const result = await promptAsync();
      if (result.type === 'cancel' || result.type === 'dismiss') {
        setErrorMessage('Login Google dibatalkan.');
        return;
      }

      if (result.type !== 'success') {
        setErrorMessage('Login Google gagal. Silakan coba lagi.');
        return;
      }

      const authorizationCode = result.params.code;
      if (!authorizationCode || !request.codeVerifier) {
        setErrorMessage(
          'Respons Google tidak lengkap. Silakan coba login kembali.',
        );
        return;
      }

      const idToken = await exchangeGoogleCodeForIdToken({
        clientId: googleClientId,
        code: authorizationCode,
        redirectUri: request.redirectUri,
        codeVerifier: request.codeVerifier,
      });
      if (!idToken) {
        setErrorMessage(
          'Token ID Google tidak diterima. Periksa konfigurasi OAuth client ID.',
        );
        return;
      }

      await onCredential(idToken);
    } catch (error) {
      setErrorMessage(getAuthErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View>
      <TouchableOpacity
        accessibilityRole="button"
        activeOpacity={0.8}
        disabled={disabled || loading || !request}
        onPress={handlePress}
        style={[
          styles.button,
          (disabled || loading || !request) && styles.disabled,
        ]}
      >
        <Text style={styles.googleMark}>G</Text>
        <Text style={styles.title}>
          {loading ? 'Menghubungkan...' : title}
        </Text>
      </TouchableOpacity>
      {errorMessage ? (
        <Text accessibilityRole="alert" style={styles.error}>
          {errorMessage}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 54,
    marginTop: 14,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  googleMark: {
    color: '#4285F4',
    fontSize: 19,
    fontWeight: '800',
    marginRight: 11,
  },
  title: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '600',
  },
  disabled: {
    opacity: 0.6,
  },
  error: {
    color: colors.danger,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 10,
  },
  hint: {
    color: colors.muted,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 9,
  },
});
