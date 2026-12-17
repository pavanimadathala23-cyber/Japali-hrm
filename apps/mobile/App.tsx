import React, { useEffect, useState } from 'react';
import { SafeAreaView, StyleSheet, Image, Text } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { JAPALI_THEME } from '@hrms/shared';
import { LoginScreen } from './src/screens/LoginScreen';
import { MobileShell } from './src/navigation/MobileShell';
import { clearTokens } from './src/lib/api';

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 1200);
    return () => clearTimeout(timer);
  }, []);

  if (showSplash) {
    return (
      <SafeAreaView style={styles.splash}>
        <StatusBar style="dark" />
        <Image source={require('./assets/japali-logo.png')} style={styles.splashLogo} resizeMode="contain" />
        <Text style={styles.splashTitle}>Smart HRMS</Text>
        <Text style={styles.splashSub}>Japali Workforce Management</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar style="dark" />
      {authenticated ? (
        <MobileShell
          onLogout={async () => {
            await clearTokens();
            setAuthenticated(false);
          }}
        />
      ) : (
        <LoginScreen onAuthenticated={() => setAuthenticated(true)} />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: JAPALI_THEME.background },
  splash: {
    flex: 1,
    backgroundColor: JAPALI_THEME.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  splashLogo: { width: 180, height: 180, marginBottom: 16 },
  splashTitle: { fontSize: 28, fontWeight: '700', color: JAPALI_THEME.primary },
  splashSub: { fontSize: 14, color: JAPALI_THEME.primaryLight, marginTop: 4, fontWeight: '600' },
});
