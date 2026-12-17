import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { JAPALI_THEME } from '@hrms/shared';

export function LeaveScreen() {
  const [reason, setReason] = useState('');

  function handleApply() {
    if (reason.trim().length < 5) {
      Alert.alert('Validation', 'Please enter a valid reason (min 5 chars).');
      return;
    }
    Alert.alert('Leave Submitted', 'Your leave request has been queued for manager approval.');
    setReason('');
  }

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Leave Balances</Text>
        <Text style={styles.balance}>Casual: 12  •  Sick: 8  •  Earned: 15</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>Apply for Leave</Text>
        <TextInput
          style={styles.input}
          placeholder="Reason for leave..."
          placeholderTextColor={JAPALI_THEME.textMuted}
          value={reason}
          onChangeText={setReason}
          multiline
        />
        <TouchableOpacity style={styles.btn} onPress={handleApply}>
          <Text style={styles.btnText}>Submit Leave Request</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, gap: 12 },
  card: {
    backgroundColor: JAPALI_THEME.surface,
    borderRadius: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: JAPALI_THEME.border,
  },
  title: { fontSize: 16, fontWeight: '700', color: JAPALI_THEME.primary, marginBottom: 8 },
  balance: { fontSize: 13, fontWeight: '600', color: JAPALI_THEME.primaryLight },
  input: {
    borderWidth: 1,
    borderColor: JAPALI_THEME.border,
    borderRadius: 10,
    padding: 12,
    minHeight: 72,
    marginBottom: 12,
    color: JAPALI_THEME.textPrimary,
  },
  btn: { backgroundColor: JAPALI_THEME.primary, borderRadius: 10, paddingVertical: 14, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
});
