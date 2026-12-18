import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Image,
  ScrollView,
} from 'react-native';
import { JAPALI_THEME, loginSchema } from '@hrms/shared';
import { loginMobile, saveTokens } from '../lib/api';

type LoginTab = 'employeeId' | 'email' | 'mobile';

export function LoginScreen({
  onAuthenticated,
  onOpenOtp,
}: {
  onAuthenticated: (user?: { employee?: { firstName?: string; designation?: string; employeeCode?: string } | null }) => void;
  onOpenOtp: () => void;
}) {
  const [tab, setTab] = useState<LoginTab>('employeeId');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const label =
    tab === 'employeeId' ? 'Employee ID *' : tab === 'email' ? 'Email *' : 'Mobile *';
  const placeholder =
    tab === 'employeeId'
      ? 'Enter your Employee ID (e.g., JPL-0001)'
      : tab === 'email'
        ? 'Enter your work email'
        : 'Enter your 10-digit mobile';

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
      onAuthenticated(res.data.user as never);
    } catch {
      Alert.alert('Network Error', 'Could not connect to Smart HRMS API');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.logoWrap}>
          <Image
            source={require('../../assets/japali-logo.png')}
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.brandSub}>—  Smart HRMS  —</Text>
          <Text style={styles.tagline}>People  •  Process  •  Performance</Text>
        </View>

        <Text style={styles.heading}>Employee Login</Text>
        <Text style={styles.subHeading}>Sign in to access your HRMS account</Text>

        {/* 3-Tab Switcher */}
        <View style={styles.tabRow}>
          {(
            [
              ['employeeId', 'Employee ID'],
              ['email', 'Email'],
              ['mobile', 'Mobile'],
            ] as const
          ).map(([key, title]) => {
            const active = tab === key;
            return (
              <TouchableOpacity
                key={key}
                onPress={() => setTab(key)}
                style={[styles.tabBtn, active && styles.tabBtnActive]}
              >
                <Text style={[styles.tabText, active && styles.tabTextActive]}>{title}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={styles.fieldLabel}>{label}</Text>
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor={JAPALI_THEME.textMuted}
          value={identifier}
          onChangeText={setIdentifier}
          autoCapitalize="none"
        />

        <Text style={styles.fieldLabel}>Password *</Text>
        <View style={styles.passwordWrap}>
          <TextInput
            style={styles.passwordInput}
            placeholder="Enter your password"
            placeholderTextColor={JAPALI_THEME.textMuted}
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
          />
          <TouchableOpacity onPress={() => setShowPassword((p) => !p)} style={styles.eyeBtn}>
            <Text style={styles.eyeText}>{showPassword ? 'Hide' : 'Show'}</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity onPress={onOpenOtp} style={styles.forgotWrap}>
          <Text style={styles.forgotText}>Forgot Password?</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={loading}>
          <Text style={styles.buttonText}>{loading ? 'Signing in...' : 'Login'}</Text>
        </TouchableOpacity>
      </ScrollView>

      <View style={styles.bottomWave} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: JAPALI_THEME.background },
  container: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 20 },
  logoWrap: { alignItems: 'center', marginBottom: 18 },
  logo: { width: 96, height: 96, marginBottom: 6 },
  brandSub: { fontSize: 15, fontWeight: '700', color: JAPALI_THEME.textPrimary },
  tagline: { fontSize: 11, fontWeight: '600', color: JAPALI_THEME.primary, marginTop: 4 },
  heading: { fontSize: 22, fontWeight: '800', color: JAPALI_THEME.textPrimary, textAlign: 'center' },
  subHeading: { fontSize: 13, color: JAPALI_THEME.textMuted, textAlign: 'center', marginTop: 2, marginBottom: 16 },
  tabRow: {
    flexDirection: 'row',
    backgroundColor: JAPALI_THEME.surface,
    borderWidth: 1,
    borderColor: JAPALI_THEME.border,
    borderRadius: 12,
    padding: 3,
    marginBottom: 16,
  },
  tabBtn: { flex: 1, py: 8, paddingVertical: 9, borderRadius: 9, alignItems: 'center' } as never,
  tabBtnActive: { backgroundColor: JAPALI_THEME.primary },
  tabText: { fontSize: 12, fontWeight: '600', color: JAPALI_THEME.primary },
  tabTextActive: { color: '#fff' },
  fieldLabel: { fontSize: 12, fontWeight: '700', color: JAPALI_THEME.textPrimary, marginBottom: 6 },
  input: {
    backgroundColor: JAPALI_THEME.surface,
    borderWidth: 1,
    borderColor: JAPALI_THEME.border,
    borderRadius: 10,
    padding: 13,
    marginBottom: 14,
    color: JAPALI_THEME.textPrimary,
  },
  passwordWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: JAPALI_THEME.surface,
    borderWidth: 1,
    borderColor: JAPALI_THEME.border,
    borderRadius: 10,
    marginBottom: 8,
  },
  passwordInput: { flex: 1, padding: 13, color: JAPALI_THEME.textPrimary },
  eyeBtn: { paddingHorizontal: 14 },
  eyeText: { fontSize: 12, fontWeight: '600', color: JAPALI_THEME.primary },
  forgotWrap: { alignSelf: 'flex-end', marginBottom: 18 },
  forgotText: { fontSize: 12, fontWeight: '700', color: JAPALI_THEME.primary },
  button: {
    backgroundColor: JAPALI_THEME.primary,
    borderRadius: 10,
    padding: 15,
    alignItems: 'center',
  },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  bottomWave: {
    height: 16,
    backgroundColor: JAPALI_THEME.primaryDark,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
});
