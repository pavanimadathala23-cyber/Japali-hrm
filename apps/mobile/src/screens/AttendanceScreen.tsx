import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  TextInput,
} from 'react-native';
import { JAPALI_THEME } from '@hrms/shared';

type AttendanceSubTab = 'daily' | 'calendar' | 'correction';

export function AttendanceScreen() {
  const [subTab, setSubTab] = useState<AttendanceSubTab>('daily');
  const [checkedIn, setCheckedIn] = useState(false);
  const [onBreak, setOnBreak] = useState(false);
  const [checkedOut, setCheckedOut] = useState(false);

  const [corrDate, setCorrDate] = useState(new Date().toISOString().slice(0, 10));
  const [corrType, setCorrType] = useState<'Check-In' | 'Check-Out' | 'Break Time'>('Check-In');
  const [corrTime, setCorrTime] = useState('09:15 AM');
  const [corrReason, setCorrReason] = useState('');

  function handleCheckIn() {
    setCheckedIn(true);
    Alert.alert('Checked In', 'Office IP verified. Your shift timer has started.');
  }

  function handleCheckOut() {
    setOnBreak(false);
    setCheckedOut(true);
    Alert.alert('Checked Out', 'Total working hours and overtime recorded.');
  }

  function submitCorrection() {
    if (corrReason.trim().length < 5) {
      Alert.alert('Validation', 'Please enter a reason (min 5 characters).');
      return;
    }
    Alert.alert('Correction Submitted', `${corrType} correction for ${corrDate} queued for HR approval.`);
    setCorrReason('');
  }

  return (
    <View style={styles.root}>
      {/* Crimson Sub-Header */}
      <View style={styles.subHeader}>
        <Text style={styles.subHeaderTitle}>
          {subTab === 'daily'
            ? 'Attendance'
            : subTab === 'calendar'
              ? 'Attendance Calendar'
              : 'Attendance Correction'}
        </Text>
      </View>

      {/* 3 Sub-Tabs */}
      <View style={styles.subTabRow}>
        {(
          [
            ['daily', 'My Attendance'],
            ['calendar', 'Calendar'],
            ['correction', 'Correction'],
          ] as const
        ).map(([key, lbl]) => {
          const active = subTab === key;
          return (
            <TouchableOpacity
              key={key}
              onPress={() => setSubTab(key)}
              style={[styles.subTabBtn, active && styles.subTabBtnActive]}
            >
              <Text style={[styles.subTabText, active && styles.subTabTextActive]}>{lbl}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <ScrollView contentContainerStyle={styles.scrollBody}>
        {subTab === 'daily' && (
          <>
            {/* Today's Card */}
            <View style={styles.card}>
              <View style={styles.rowBetween}>
                <Text style={styles.cardTitle}>Today, {new Date().toDateString()}</Text>
                <View style={styles.greenPill}>
                  <Text style={styles.greenPillText}>Working Day</Text>
                </View>
              </View>

              <View style={styles.statsRow}>
                <View style={styles.statBox}>
                  <Text style={styles.statBig}>{checkedIn ? '09:15 AM' : '--:--'}</Text>
                  <Text style={styles.statLbl}>
                    {checkedOut ? 'Checked Out' : checkedIn ? 'Checked In' : 'Not Checked In'}
                  </Text>
                </View>
                <View style={styles.statBox}>
                  <Text style={styles.statBig}>{onBreak ? 'Active' : '00:00'}</Text>
                  <Text style={styles.statLbl}>Break</Text>
                </View>
                <View style={styles.statBox}>
                  <Text style={styles.statBig}>{checkedOut ? '08:45' : '00:00'}</Text>
                  <Text style={styles.statLbl}>Work Hrs</Text>
                </View>
              </View>
            </View>

            {/* 4-Action Row */}
            <View style={styles.actionGrid}>
              <TouchableOpacity
                style={[styles.actionBtn, !checkedIn ? styles.actionPrimary : styles.actionDisabled]}
                disabled={checkedIn}
                onPress={handleCheckIn}
              >
                <Text style={[styles.actionText, !checkedIn && styles.actionTextWhite]}>Check In</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionBtn, checkedIn && !onBreak && !checkedOut ? styles.actionOutline : styles.actionDisabled]}
                disabled={!checkedIn || onBreak || checkedOut}
                onPress={() => setOnBreak(true)}
              >
                <Text style={styles.actionText}>Start Break</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionBtn, onBreak ? styles.actionOutline : styles.actionDisabled]}
                disabled={!onBreak}
                onPress={() => setOnBreak(false)}
              >
                <Text style={styles.actionText}>End Break</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionBtn, checkedIn && !checkedOut ? styles.actionPrimary : styles.actionDisabled]}
                disabled={!checkedIn || checkedOut}
                onPress={handleCheckOut}
              >
                <Text style={[styles.actionText, checkedIn && !checkedOut && styles.actionTextWhite]}>
                  Check Out
                </Text>
              </TouchableOpacity>
            </View>

            {/* Office IP Banner */}
            <View style={styles.card}>
              <View style={styles.rowBetween}>
                <View>
                  <Text style={styles.mutedSmall}>Work Location</Text>
                  <Text style={styles.boldText}>Japali HQ Office</Text>
                </View>
                <View style={styles.greenPill}>
                  <Text style={styles.greenPillText}>Within Office IP</Text>
                </View>
              </View>
            </View>

            {/* This Month Summary */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>This Month Summary</Text>
              <View style={styles.monthGrid}>
                {[
                  ['22', 'Working'],
                  ['14', 'Present'],
                  ['2', 'Leaves'],
                  ['0', 'Absent'],
                ].map(([val, lbl]) => (
                  <View key={lbl} style={styles.monthBox}>
                    <Text style={styles.monthVal}>{val}</Text>
                    <Text style={styles.mutedSmall}>{lbl}</Text>
                  </View>
                ))}
              </View>
            </View>
          </>
        )}

        {subTab === 'calendar' && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Monthly Calendar — December 2026</Text>
            <View style={styles.calGrid}>
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <Text key={d} style={styles.calHeader}>
                  {d}
                </Text>
              ))}
              {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => {
                const isSunday = (day + 1) % 7 === 0;
                return (
                  <View key={day} style={styles.calCell}>
                    <Text style={styles.calDay}>{day}</Text>
                    <View
                      style={[
                        styles.calDot,
                        { backgroundColor: isSunday ? '#E5E7EB' : '#10B981' },
                      ]}
                    >
                      <Text style={styles.calBadgeText}>{isSunday ? 'H' : 'P'}</Text>
                    </View>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {subTab === 'correction' && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Request Attendance Correction</Text>
            <Text style={styles.fieldLbl}>Select Date *</Text>
            <TextInput
              style={styles.input}
              value={corrDate}
              onChangeText={setCorrDate}
              placeholder="YYYY-MM-DD"
            />

            <Text style={styles.fieldLbl}>Correction Type *</Text>
            <View style={styles.typeRow}>
              {(['Check-In', 'Check-Out', 'Break Time'] as const).map((t) => (
                <TouchableOpacity
                  key={t}
                  onPress={() => setCorrType(t)}
                  style={[styles.typeChip, corrType === t && styles.typeChipActive]}
                >
                  <Text style={[styles.typeText, corrType === t && styles.typeTextActive]}>{t}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.fieldLbl}>Correct Time *</Text>
            <TextInput style={styles.input} value={corrTime} onChangeText={setCorrTime} />

            <Text style={styles.fieldLbl}>Reason *</Text>
            <TextInput
              style={[styles.input, { minHeight: 74 }]}
              value={corrReason}
              onChangeText={setCorrReason}
              placeholder="Explain missed punch or IP exception..."
              multiline
              maxLength={250}
            />

            <TouchableOpacity style={styles.submitBtn} onPress={submitCorrection}>
              <Text style={styles.submitBtnText}>Submit Request</Text>
            </TouchableOpacity>
          </View>
        )}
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
  subTabRow: {
    flexDirection: 'row',
    backgroundColor: JAPALI_THEME.surface,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: JAPALI_THEME.border,
    padding: 3,
  },
  subTabBtn: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 8 },
  subTabBtnActive: { backgroundColor: JAPALI_THEME.primary },
  subTabText: { fontSize: 12, fontWeight: '600', color: JAPALI_THEME.textMuted },
  subTabTextActive: { color: '#fff' },
  scrollBody: { gap: 10, paddingBottom: 16 },
  card: {
    backgroundColor: JAPALI_THEME.surface,
    borderRadius: 14,
    padding: 15,
    borderWidth: 1,
    borderColor: JAPALI_THEME.border,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { fontSize: 14, fontWeight: '700', color: JAPALI_THEME.primary, marginBottom: 8 },
  greenPill: { backgroundColor: '#ECFDF5', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  greenPillText: { fontSize: 11, fontWeight: '700', color: '#065F46' },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  statBox: { alignItems: 'center', flex: 1 },
  statBig: { fontSize: 16, fontWeight: '800', color: JAPALI_THEME.textPrimary },
  statLbl: { fontSize: 11, color: JAPALI_THEME.textMuted, marginTop: 2 },
  actionGrid: { flexDirection: 'row', gap: 6 },
  actionBtn: { flex: 1, borderRadius: 10, paddingVertical: 11, alignItems: 'center' },
  actionPrimary: { backgroundColor: JAPALI_THEME.primary },
  actionOutline: {
    backgroundColor: JAPALI_THEME.surface,
    borderWidth: 1,
    borderColor: JAPALI_THEME.primary,
  },
  actionDisabled: { backgroundColor: '#E5E7EB' },
  actionText: { fontSize: 11, fontWeight: '700', color: JAPALI_THEME.textPrimary },
  actionTextWhite: { color: '#fff' },
  mutedSmall: { fontSize: 11, color: JAPALI_THEME.textMuted },
  boldText: { fontSize: 14, fontWeight: '700', color: JAPALI_THEME.textPrimary },
  monthGrid: { flexDirection: 'row', gap: 8 },
  monthBox: {
    flex: 1,
    backgroundColor: JAPALI_THEME.background,
    borderRadius: 10,
    padding: 10,
    alignItems: 'center',
  },
  monthVal: { fontSize: 16, fontWeight: '800', color: JAPALI_THEME.primary },
  calGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  calHeader: {
    width: '14.28%',
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '700',
    color: JAPALI_THEME.primary,
    marginBottom: 6,
  },
  calCell: { width: '14.28%', alignItems: 'center', paddingVertical: 5 },
  calDay: { fontSize: 11, fontWeight: '600', color: JAPALI_THEME.textPrimary },
  calDot: { width: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  calBadgeText: { fontSize: 9, fontWeight: '800', color: '#fff' },
  fieldLbl: { fontSize: 12, fontWeight: '700', color: JAPALI_THEME.textPrimary, marginTop: 8, marginBottom: 4 },
  input: {
    backgroundColor: JAPALI_THEME.background,
    borderWidth: 1,
    borderColor: JAPALI_THEME.border,
    borderRadius: 10,
    padding: 11,
    color: JAPALI_THEME.textPrimary,
  },
  typeRow: { flexDirection: 'row', gap: 6 },
  typeChip: {
    flex: 1,
    borderWidth: 1,
    borderColor: JAPALI_THEME.border,
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: 'center',
  },
  typeChipActive: { borderColor: JAPALI_THEME.primary, backgroundColor: '#FEF2F2' },
  typeText: { fontSize: 11, fontWeight: '600', color: JAPALI_THEME.textMuted },
  typeTextActive: { color: JAPALI_THEME.primary, fontWeight: '700' },
  submitBtn: {
    marginTop: 14,
    backgroundColor: JAPALI_THEME.primary,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  submitBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
});
