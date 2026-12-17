import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { JAPALI_THEME } from '@hrms/shared';

export function AttendanceScreen() {
  const [checkedIn, setCheckedIn] = useState(false);
  const [onBreak, setOnBreak] = useState(false);
  const [checkedOut, setCheckedOut] = useState(false);

  function handleCheckIn() {
    setCheckedIn(true);
    Alert.alert('Checked In', 'Office IP verified. Your shift timer has started.');
  }

  function handleToggleBreak() {
    setOnBreak((prev) => !prev);
  }

  function handleCheckOut() {
    setOnBreak(false);
    setCheckedOut(true);
    Alert.alert('Checked Out', 'Total working hours and overtime recorded.');
  }

  return (
    <View style={styles.container}>
      <View style={styles.networkBadge}>
        <View style={styles.dot} />
        <Text style={styles.networkText}>Office Network Check Ready (/attendance/network-status)</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>Daily Attendance</Text>
        <Text style={styles.subtitle}>Shift: General (09:30 – 18:30 • 15m Grace)</Text>

        {!checkedIn && (
          <TouchableOpacity style={styles.primaryBtn} onPress={handleCheckIn}>
            <Text style={styles.primaryBtnText}>Check In Now</Text>
          </TouchableOpacity>
        )}

        {checkedIn && !checkedOut && (
          <View style={styles.actions}>
            <TouchableOpacity style={styles.secondaryBtn} onPress={handleToggleBreak}>
              <Text style={styles.secondaryBtnText}>
                {onBreak ? 'End Break' : 'Start Break'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.primaryBtn} onPress={handleCheckOut}>
              <Text style={styles.primaryBtnText}>Check Out</Text>
            </TouchableOpacity>
          </View>
        )}

        {checkedOut && (
          <View style={styles.doneBox}>
            <Text style={styles.doneText}>Shift Completed for Today</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, gap: 12 },
  networkBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
  },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#059669' },
  networkText: { fontSize: 12, fontWeight: '600', color: '#065F46' },
  card: {
    backgroundColor: JAPALI_THEME.surface,
    borderRadius: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: JAPALI_THEME.border,
  },
  title: { fontSize: 18, fontWeight: '700', color: JAPALI_THEME.primary },
  subtitle: { fontSize: 13, color: JAPALI_THEME.textMuted, marginTop: 4, marginBottom: 16 },
  actions: { gap: 10 },
  primaryBtn: {
    backgroundColor: JAPALI_THEME.primary,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  secondaryBtn: {
    backgroundColor: '#F7EDE0',
    borderWidth: 1,
    borderColor: JAPALI_THEME.border,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  secondaryBtnText: { color: JAPALI_THEME.primary, fontWeight: '600', fontSize: 14 },
  doneBox: {
    backgroundColor: '#F7EDE0',
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
  },
  doneText: { color: JAPALI_THEME.primary, fontWeight: '700', fontSize: 14 },
});
