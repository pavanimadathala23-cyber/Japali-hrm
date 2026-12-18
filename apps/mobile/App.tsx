import React, { useEffect, useState } from 'react';
import { SafeAreaView, StyleSheet, Image, Text, ActivityIndicator, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { JAPALI_THEME } from '@hrms/shared';
import { LoginScreen } from './src/screens/LoginScreen';
import { OtpVerificationScreen } from './src/screens/OtpVerificationScreen';
import { MobileShell } from './src/navigation/MobileShell';
import { clearTokens } from './src/lib/api';

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [authScreen, setAuthScreen] = useState<'login' | 'otp'>('login');
  const [authenticatedUser, setAuthenticatedUser] = useState<{
    employee?: { firstName?: string; designation?: string; employeeCode?: string } | null;
  } | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 1200);
    return () => clearTimeout(timer);
  }, []);

  if (showSplash) {
    return (
      <SafeAreaView style={styles.splash}>
        <StatusBar style="dark" />
        <View style={styles.splashCenter}>
          <Image
            source={require('./assets/japali-logo.png')}
            style={styles.splashLogo}
            resizeMode="contain"
          />
          <Text style={styles.splashTitle}>—  Smart HRMS  —</Text>
          <Text style={styles.splashSub}>People  •  Process  •  Performance</Text>
          <ActivityIndicator size="large" color={JAPALI_THEME.primary} style={styles.spinner} />
          <Text style={styles.launching}>Launching Japali HRMS...</Text>
        </View>
        <View style={styles.bottomWave} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar style="dark" />
      {authenticatedUser ? (
        <MobileShell
          userSummary={authenticatedUser}
          onLogout={async () => {
            await clearTokens();
            setAuthenticatedUser(null);
          }}
        />
      ) : authScreen === 'otp' ? (
        <OtpVerificationScreen onBack={() => setAuthScreen('login')} />
      ) : (
        <LoginScreen
          onOpenOtp={() => setAuthScreen('otp')}
          onAuthenticated={(user) => setAuthenticatedUser(user ?? {})}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: JAPALI_THEME.background },
  splash: { flex: 1, backgroundColor: JAPALI_THEME.background },
  splashCenter: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  splashLogo: { width: 170, height: 170, marginBottom: 10 },
  splashTitle: { fontSize: 18, fontWeight: '700', color: JAPALI_THEME.textPrimary },
  splashSub: { fontSize: 12, color: JAPALI_THEME.primary, marginTop: 6, fontWeight: '600' },
  spinner: { marginTop: 28 },
  launching: { fontSize: 12, color: JAPALI_THEME.primaryDark, marginTop: 10, fontWeight: '500' },
  bottomWave: {
    height: 18,
    backgroundColor: JAPALI_THEME.primaryDark,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
});
