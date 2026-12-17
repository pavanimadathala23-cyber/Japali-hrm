import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, Image } from 'react-native';
import { JAPALI_THEME, loginSchema } from '@hrms/shared';
import { loginMobile, saveTokens } from '../lib/api';

export function LoginScreen({ onAuthenticated }: { onAuthenticated: () => void }) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    const parsed = loginSchema.safeParse({ identifier, password, platform: 'android' });
    if (!parsed.success) {
      Alert.alert('Validation Error', parsed.error.issues[0]?.message ?? 'Invalid input');
      return;
    }
    setLoading(true);
    try {
      const res = await loginMobile(identifier, password, 'mobile-device-v1');
      if (!res.success || !res.data) {
        Alert.alert('Login Failed', res.message ?? 'Invalid credentials');
        return;
      }
      await saveTokens(res.data.accessToken, res.data.refreshToken);
      onAuthenticated();
    } catch {
      Alert.alert('Network Error', 'Could not connect to Smart HRMS API');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.logoWrap}>
        <Image source={require('../../assets/japali-logo.png')} style={styles.logo} resizeMode="contain" />
        <Text style={styles.title}>Smart HRMS</Text>
        <Text style={styles.subtitle}>Japali Workforce Mobile App</Text>
      </View>

      <TextInput
        style={styles.input}
        placeholder="Email, Mobile, or Employee ID (JPL-0001)"
        placeholderTextColor={JAPALI_THEME.textMuted}
        value={identifier}
        onChangeText={setIdentifier}
        autoCapitalize="none"
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        placeholderTextColor={JAPALI_THEME.textMuted}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />
      <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={loading}>
        <Text style={styles.buttonText}>{loading ? 'Signing in...' : 'Sign In'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: JAPALI_THEME.background },
  logoWrap: { alignItems: 'center', marginBottom: 28 },
  logo: { width: 120, height: 120, borderRadius: 20, marginBottom: 12 },
  title: { fontSize: 28, fontWeight: '700', color: JAPALI_THEME.primary, marginBottom: 4 },
  subtitle: { fontSize: 14, color: JAPALI_THEME.textMuted },
  input: {
    backgroundColor: JAPALI_THEME.surface,
    borderWidth: 1,
    borderColor: JAPALI_THEME.border,
    borderRadius: 10,
    padding: 14,
    marginBottom: 12,
    color: JAPALI_THEME.textPrimary,
  },
  button: {
    backgroundColor: JAPALI_THEME.primary,
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
});
