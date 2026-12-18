import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { JAPALI_THEME } from '@hrms/shared';

export type QuickTabTarget = 'attendance' | 'tasks' | 'leave' | 'payslips' | 'profile';

export function HomeScreen({
  employeeName = 'Team Member',
  designation = 'Japali Workforce',
  employeeCode = 'JPL-0001',
  onNavigate,
}: {
  employeeName?: string;
  designation?: string;
  employeeCode?: string;
  onNavigate: (tab: QuickTabTarget) => void;
}) {
  const quickActions: { label: string; target: QuickTabTarget; bg: string }[] = [
    { label: 'Mark Attendance', target: 'attendance', bg: '#ECFDF5' },
    { label: 'Tasks & Projects', target: 'tasks', bg: '#F5F3FF' },
    { label: 'Apply Leave', target: 'leave', bg: '#FEF2F2' },
    { label: 'My Payslips', target: 'payslips', bg: '#EFF6FF' },
  ];

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Crimson Greeting Banner */}
      <View style={styles.banner}>
        <Text style={styles.greeting}>Hello, {employeeName} 👋</Text>
        <Text style={styles.designation}>{designation}</Text>
        <View style={styles.idBadge}>
          <Text style={styles.idText}>Employee ID: {employeeCode}</Text>
        </View>
      </View>

      {/* Quick Action Grid */}
      <View style={styles.quickGrid}>
        {quickActions.map((qa) => (
          <TouchableOpacity
            key={qa.label}
            onPress={() => onNavigate(qa.target)}
            style={[styles.quickCard, { backgroundColor: qa.bg }]}
          >
            <Text style={styles.quickLabel}>{qa.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Today's Attendance */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Today&apos;s Attendance</Text>
        <View style={styles.attRow}>
          <View style={styles.statusPill}>
            <Text style={styles.statusText}>• Shift: 09:30 AM</Text>
          </View>
          <TouchableOpacity
            onPress={() => onNavigate('attendance')}
            style={styles.checkBtn}
          >
            <Text style={styles.checkBtnText}>Open Attendance →</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Leave Balance & Month Summary */}
      <View style={styles.twoCol}>
        <View style={styles.halfCard}>
          <Text style={styles.cardTitle}>Leave Balance (YTD)</Text>
          <Text style={styles.metricRow}>Casual Leave: 12</Text>
          <Text style={styles.metricRow}>Sick Leave: 6</Text>
          <Text style={styles.metricRow}>Earned Leave: 18</Text>
        </View>
        <View style={styles.halfCard}>
          <Text style={styles.cardTitle}>This Month</Text>
          <Text style={styles.metricRow}>Working Days: 22</Text>
          <Text style={styles.metricRow}>Present Days: —</Text>
          <Text style={styles.metricRow}>Leaves: —</Text>
        </View>
      </View>

      {/* Recent Announcements */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Recent Announcements</Text>
        <Text style={styles.annTitle}>Company Updates &amp; Holidays</Text>
        <Text style={styles.annBody}>
          Push notifications (Firebase FCM) and company announcements appear here in real time.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { gap: 12, paddingBottom: 16 },
  banner: {
    backgroundColor: JAPALI_THEME.primaryDark,
    borderRadius: 16,
    padding: 18,
  },
  greeting: { fontSize: 20, fontWeight: '800', color: '#fff' },
  designation: { fontSize: 13, color: '#FDE8E8', marginTop: 2 },
  idBadge: {
    alignSelf: 'flex-start',
    marginTop: 10,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  idText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  quickCard: {
    width: '48%',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: JAPALI_THEME.border,
    alignItems: 'center',
  },
  quickLabel: { fontSize: 13, fontWeight: '700', color: JAPALI_THEME.textPrimary },
  card: {
    backgroundColor: JAPALI_THEME.surface,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: JAPALI_THEME.border,
  },
  cardTitle: { fontSize: 14, fontWeight: '700', color: JAPALI_THEME.primary, marginBottom: 8 },
  attRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  statusPill: { backgroundColor: '#ECFDF5', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  statusText: { fontSize: 12, fontWeight: '700', color: '#065F46' },
  checkBtn: {
    borderWidth: 1,
    borderColor: JAPALI_THEME.primary,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  checkBtnText: { fontSize: 12, fontWeight: '700', color: JAPALI_THEME.primary },
  twoCol: { flexDirection: 'row', gap: 10 },
  halfCard: {
    flex: 1,
    backgroundColor: JAPALI_THEME.surface,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: JAPALI_THEME.border,
  },
  metricRow: { fontSize: 12, color: JAPALI_THEME.textMuted, marginBottom: 4 },
  annTitle: { fontSize: 13, fontWeight: '700', color: JAPALI_THEME.textPrimary },
  annBody: { fontSize: 12, color: JAPALI_THEME.textMuted, marginTop: 3, lineHeight: 17 },
});
