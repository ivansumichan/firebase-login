import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { onAuthStateChanged } from 'firebase/auth';
import type { User } from 'firebase/auth';
import { auth, firebaseConfigError } from '../../FirebaseConfig';
import { getAuthErrorMessage } from '../services/authService';
import Details from '../screens/Details';
import Home from '../screens/Home';
import Login from '../screens/Login';
import Register from '../screens/Register';
import type { RootStackParamList } from '../types/navigation';
import { colors } from '../theme';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  const [user, setUser] = useState<User | null>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [authStateError, setAuthStateError] = useState<string | null>(null);

  useEffect(() => {
    if (firebaseConfigError) {
      setIsCheckingAuth(false);
      return;
    }

    return onAuthStateChanged(
      auth,
      (currentUser) => {
        setUser(currentUser);
        setIsCheckingAuth(false);
      },
      (error) => {
        setUser(null);
        setAuthStateError(getAuthErrorMessage(error));
        setIsCheckingAuth(false);
      },
    );
  }, []);

  if (authStateError) {
    return (
      <View style={styles.loading}>
        <Text style={styles.errorTitle}>Sesi tidak dapat diperiksa</Text>
        <Text style={styles.loadingText}>{authStateError}</Text>
        <Text style={styles.loadingText}>
          Periksa koneksi internet lalu mulai ulang aplikasi.
        </Text>
      </View>
    );
  }

  if (isCheckingAuth) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.primary} size="large" />
        <Text style={styles.loadingText}>Memeriksa sesi Anda...</Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
          animation: 'fade',
        }}
      >
        {user ? (
          <>
            <Stack.Screen name="Home" component={Home} />
            <Stack.Screen
              name="Details"
              component={Details}
              options={{
                headerShown: true,
                title: 'Detail Akun',
                headerBackTitle: 'Kembali',
                headerTintColor: colors.primary,
                headerStyle: { backgroundColor: colors.background },
                headerShadowVisible: false,
              }}
            />
          </>
        ) : (
          <>
            <Stack.Screen name="Login" component={Login} />
            <Stack.Screen name="Register" component={Register} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  loadingText: {
    color: colors.muted,
    fontSize: 14,
    marginTop: 16,
  },
  errorTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
  },
});
