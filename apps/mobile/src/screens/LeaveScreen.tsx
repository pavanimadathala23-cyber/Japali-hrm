import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native';
import { JAPALI_THEME } from '@hrms/shared';

export function LeaveScreen() {
  const [leaveType, setLeaveType] = useState<'CASUAL' | 'SICK' | 'EARNED' | 'UNPAID'>('CASUAL');
  const [fromDate, setFromDate] = useState(new Date().toISOString().slice(0, 10));
  const [toDate, setToDate] = useState(new Date().toISOString().slice(0, 10));
  const [reason, setReason] = useState('');

  function handleApply() {
    if (reason.trim().length < 5) {
      Alert.alert('Validation', 'Please enter a valid reason (min 5 chars).');
      return;
    }
    Alert.alert('Leave Submitted', `${leaveType} leave (${fromDate} → ${toDate}) queued for approval.`);
    setReason('');
  }

  return (
    <View style={styles.root}>
      <View style={styles.subHeader}>
        <Text style={styles.subHeaderTitle}>Leave Management</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollBody}>
        {/* 4 Leave Balance Cards */}
        <View style={styles.balRow}>
          {[
            ['12', 'Casual', '#ECFDF5', '#065F46'],
            ['10', 'Sick', '#EFF6FF', '#1E40AF'],
            ['18', 'Earned', '#FFFBEB', '#92400E'],
            ['2', 'Comp Off', '#F5F3FF', '#5B21B6'],
          ].map(([val, lbl, bg, fg]) => (
            <View key={lbl} style={[styles.balCard, { backgroundColor: bg }]}>
              <Text style={[styles.balVal, { color: fg }]}>{val}</Text>
              <Text style={styles.balLbl}>{lbl}</Text>
            </View>
          ))}
        </View>

        {/* Apply Leave Form */}
        <View style={styles.card}>
          <Text style={styles.title}>Apply for Leave</Text>
          <View style={styles.typeRow}>
            {(['CASUAL', 'SICK', 'EARNED', 'UNPAID'] as const).map((t) => (
              <TouchableOpacity
                key={t}
                onPress={() => setLeaveType(t)}
                style={[styles.typeChip, leaveType === t && styles.typeChipActive]}
              >
                <Text style={[styles.typeText, leaveType === t && { color: '#fff' }]}>{t}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.dateRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.fieldLbl}>From Date *</Text>
              <TextInput style={styles.input} value={fromDate} onChangeText={setFromDate} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.fieldLbl}>To Date *</Text>
              <TextInput style={styles.input} value={toDate} onChangeText={setToDate} />
            </View>
          </View>

          <Text style={styles.fieldLbl}>Reason *</Text>
          <TextInput
            style={[styles.input, { minHeight: 72 }]}
            placeholder="Reason for leave..."
            placeholderTextColor={JAPALI_THEME.textMuted}
            value={reason}
            onChangeText={setReason}
            multiline
            maxLength={250}
          />

          <TouchableOpacity style={styles.btn} onPress={handleApply}>
            <Text style={styles.btnText}>Submit Leave Request</Text>
          </TouchableOpacity>
        </View>

        {/* Recent Requests */}
        <View style={styles.card}>
          <Text style={styles.title}>Recent Leave Requests</Text>
          {[
            ['Dec 10 – Dec 11, 2026', 'Casual Leave', 'Approved', '#ECFDF5', '#065F46'],
            ['Nov 20 – Nov 21, 2026', 'Sick Leave', 'Pending', '#FFFBEB', '#92400E'],
            ['Oct 15 – Oct 17, 2026', 'Earned Leave', 'Rejected', '#FEF2F2', '#991B1B'],
          ].map(([dates, type, st, bg, fg]) => (
            <View key={dates} style={styles.histRow}>
              <View>
                <Text style={styles.histDates}>{dates}</Text>
                <Text style={styles.histType}>{type}</Text>
              </View>
              <View style={[styles.stPill, { backgroundColor: bg }]}>
                <Text style={[styles.stText, { color: fg }]}>{st}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, gap: 10 },
  subHeader: {
    backgroundColor: JAPALI_THEME.primaryDark,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  subHeaderTitle: { color: '#fff', fontSize: 16, fontWeight: '800' },
  scrollBody: { gap: 10, paddingBottom: 16 },
  balRow: { flexDirection: 'row', gap: 8 },
  balCard: { flex: 1, borderRadius: 12, padding: 10, alignItems: 'center' },
  balVal: { fontSize: 18, fontWeight: '800' },
  balLbl: { fontSize: 11, color: JAPALI_THEME.textMuted, marginTop: 2 },
  card: {
    backgroundColor: JAPALI_THEME.surface,
    borderRadius: 14,
    padding: 15,
    borderWidth: 1,
    borderColor: JAPALI_THEME.border,
  },
  title: { fontSize: 15, fontWeight: '700', color: JAPALI_THEME.primary, marginBottom: 10 },
  typeRow: { flexDirection: 'row', gap: 6, marginBottom: 10 },
  typeChip: {
    flex: 1,
    borderWidth: 1,
    borderColor: JAPALI_THEME.border,
    borderRadius: 8,
    paddingVertical: 7,
    alignItems: 'center',
  },
  typeChipActive: { backgroundColor: JAPALI_THEME.primary, borderColor: JAPALI_THEME.primary },
  typeText: { fontSize: 10, fontWeight: '700', color: JAPALI_THEME.textPrimary },
  dateRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  fieldLbl: { fontSize: 12, fontWeight: '700', color: JAPALI_THEME.textPrimary, marginBottom: 4 },
  input: {
    backgroundColor: JAPALI_THEME.background,
    borderWidth: 1,
    borderColor: JAPALI_THEME.border,
    borderRadius: 10,
    padding: 11,
    marginBottom: 8,
    color: JAPALI_THEME.textPrimary,
  },
  btn: {
    backgroundColor: JAPALI_THEME.primary,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  histRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: '#F3E8DC',
  },
  histDates: { fontSize: 12, fontWeight: '700', color: JAPALI_THEME.textPrimary },
  histType: { fontSize: 11, color: JAPALI_THEME.textMuted },
  stPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  stText: { fontSize: 11, fontWeight: '700' },
});
