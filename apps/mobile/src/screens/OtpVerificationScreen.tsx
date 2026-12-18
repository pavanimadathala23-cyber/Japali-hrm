import React, { useEffect, useState } from 'react';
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
import { JAPALI_THEME } from '@hrms/shared';

const API_BASE = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:4000';

export function OtpVerificationScreen({ onBack }: { onBack: () => void }) {
  const [identifier, setIdentifier] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [step, setStep] = useState<'request' | 'verify'>('request');

  useEffect(() => {
    if (step !== 'verify' || secondsLeft <= 0) return;
    const t = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [step, secondsLeft]);

  async function requestOtp() {
    if (!identifier.trim()) {
      Alert.alert('Required', 'Enter your Email, Mobile, or Employee ID');
      return;
    }
    try {
      await fetch(`${API_BASE}/api/v1/auth/otp/request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: identifier.trim(), purpose: 'PASSWORD_RESET' }),
      });
      setSecondsLeft(30);
      setStep('verify');
    } catch {
      Alert.alert('Network Error', 'Unable to reach Smart HRMS API');
    }
  }

  async function resetPassword() {
    try {
      const res = await fetch(`${API_BASE}/api/v1/auth/password/reset`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: identifier.trim(), code: code.trim(), newPassword }),
      });
      const json = (await res.json()) as { success: boolean; message?: string };
      if (json.success) {
        Alert.alert('Success', 'Password updated. Please sign in.');
        onBack();
      } else {
        Alert.alert('Error', json.message ?? 'Invalid or expired OTP');
      }
    } catch {
      Alert.alert('Network Error', 'Unable to reach Smart HRMS API');
    }
  }

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Text style={styles.backText}>← Back to Login</Text>
        </TouchableOpacity>

        <View style={styles.logoWrap}>
          <Image
            source={require('../../assets/japali-logo.png')}
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.brandSub}>—  Smart HRMS  —</Text>
          <Text style={styles.tagline}>People  •  Process  •  Performance</Text>
        </View>

        <Text style={styles.heading}>OTP Verification</Text>
        <Text style={styles.subHeading}>
          {step === 'request'
            ? 'Enter your Employee ID, Email or Mobile to receive a 6-digit OTP'
            : `Enter the 6-digit OTP sent for ${identifier}`}
        </Text>

        {step === 'request' ? (
          <>
            <TextInput
              style={styles.input}
              placeholder="Email, Mobile, or Employee ID (JPL-0001)"
              placeholderTextColor={JAPALI_THEME.textMuted}
              value={identifier}
              onChangeText={setIdentifier}
              autoCapitalize="none"
            />
            <TouchableOpacity style={styles.primaryBtn} onPress={requestOtp}>
              <Text style={styles.primaryBtnText}>Send OTP</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <TextInput
              style={styles.otpInput}
              placeholder="6-Digit OTP"
              placeholderTextColor={JAPALI_THEME.textMuted}
              value={code}
              onChangeText={setCode}
              keyboardType="number-pad"
              maxLength={6}
            />
            <TextInput
              style={styles.input}
              placeholder="New Password (min 8 chars)"
              placeholderTextColor={JAPALI_THEME.textMuted}
              value={newPassword}
              onChangeText={setNewPassword}
              secureTextEntry
            />
            <Text style={styles.timer}>
              {secondsLeft > 0
                ? `Resend OTP in 00:${String(secondsLeft).padStart(2, '0')}`
                : 'You can resend OTP now'}
            </Text>
            <TouchableOpacity style={styles.primaryBtn} onPress={resetPassword}>
              <Text style={styles.primaryBtnText}>Verify OTP &amp; Reset Password</Text>
            </TouchableOpacity>
            {secondsLeft === 0 && (
              <TouchableOpacity style={styles.outlineBtn} onPress={requestOtp}>
                <Text style={styles.outlineBtnText}>Resend OTP</Text>
              </TouchableOpacity>
            )}
          </>
        )}
      </ScrollView>
      <View style={styles.bottomWave} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: JAPALI_THEME.background },
  container: { flexGrow: 1, paddingHorizontal: 24, paddingVertical: 20, justifyContent: 'center' },
  backBtn: { alignSelf: 'flex-start', marginBottom: 12 },
  backText: { color: JAPALI_THEME.primary, fontWeight: '700', fontSize: 13 },
  logoWrap: { alignItems: 'center', marginBottom: 16 },
  logo: { width: 88, height: 88, marginBottom: 4 },
  brandSub: { fontSize: 15, fontWeight: '700', color: JAPALI_THEME.textPrimary },
  tagline: { fontSize: 11, fontWeight: '600', color: JAPALI_THEME.primary, marginTop: 4 },
  heading: { fontSize: 22, fontWeight: '800', color: JAPALI_THEME.textPrimary, textAlign: 'center' },
  subHeading: { fontSize: 13, color: JAPALI_THEME.textMuted, textAlign: 'center', marginVertical: 10 },
  input: {
    backgroundColor: JAPALI_THEME.surface,
    borderWidth: 1,
    borderColor: JAPALI_THEME.border,
    borderRadius: 10,
    padding: 13,
    marginBottom: 12,
    color: JAPALI_THEME.textPrimary,
  },
  otpInput: {
    backgroundColor: JAPALI_THEME.surface,
    borderWidth: 1.5,
    borderColor: JAPALI_THEME.primary,
    borderRadius: 10,
    padding: 14,
    marginBottom: 12,
    textAlign: 'center',
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: 6,
    color: JAPALI_THEME.textPrimary,
  },
  timer: { textAlign: 'center', fontSize: 12, color: JAPALI_THEME.primary, fontWeight: '600', marginBottom: 14 },
  primaryBtn: {
    backgroundColor: JAPALI_THEME.primary,
    borderRadius: 10,
    padding: 15,
    alignItems: 'center',
    marginBottom: 10,
  },
  primaryBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  outlineBtn: {
    borderWidth: 1,
    borderColor: JAPALI_THEME.primary,
    borderRadius: 10,
    padding: 13,
    alignItems: 'center',
  },
  outlineBtnText: { color: JAPALI_THEME.primary, fontWeight: '700', fontSize: 14 },
  bottomWave: {
    height: 16,
    backgroundColor: JAPALI_THEME.primaryDark,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
});
