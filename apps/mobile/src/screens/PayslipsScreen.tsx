import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import { JAPALI_THEME } from '@hrms/shared';

type PayslipTab = 'payslips' | 'details' | 'annual';

const HISTORY = [
  { month: 'Dec 2026', paidOn: 'Dec 31, 2026', gross: '₹50,000', net: '₹44,800' },
  { month: 'Nov 2026', paidOn: 'Nov 30, 2026', gross: '₹50,000', net: '₹44,800' },
  { month: 'Oct 2026', paidOn: 'Oct 31, 2026', gross: '₹50,000', net: '₹44,800' },
];

export function PayslipsScreen() {
  const [tab, setTab] = useState<PayslipTab>('payslips');

  return (
    <View style={styles.root}>
      <View style={styles.subHeader}>
        <Text style={styles.subHeaderTitle}>Payslips</Text>
      </View>

      <View style={styles.subTabRow}>
        {(
          [
            ['payslips', 'My Payslips'],
            ['details', 'Salary Details'],
            ['annual', 'Annual'],
          ] as const
        ).map(([key, lbl]) => (
          <TouchableOpacity
            key={key}
            onPress={() => setTab(key)}
            style={[styles.subTabBtn, tab === key && styles.subTabBtnActive]}
          >
            <Text style={[styles.subTabText, tab === key && styles.subTabTextActive]}>{lbl}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.scrollBody}>
        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <View>
              <Text style={styles.muted}>Current Month Salary</Text>
              <Text style={styles.bigMoney}>₹50,000</Text>
              <Text style={styles.muted}>Dec 2026</Text>
            </View>
            <View style={styles.greenPill}>
              <Text style={styles.greenText}>✓ Credited</Text>
            </View>
          </View>
        </View>

        <View style={styles.summaryRow}>
          {[
            ['₹50,000', 'Gross', '#ECFDF5', '#065F46'],
            ['₹5,200', 'Deductions', '#EFF6FF', '#1E40AF'],
            ['₹44,800', 'Net Salary', '#F5F3FF', '#5B21B6'],
          ].map(([val, lbl, bg, fg]) => (
            <View key={lbl} style={[styles.sumCard, { backgroundColor: bg }]}>
              <Text style={[styles.sumVal, { color: fg }]}>{val}</Text>
              <Text style={styles.muted}>{lbl}</Text>
            </View>
          ))}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Payslip History</Text>
          {HISTORY.map((item) => (
            <View key={item.month} style={styles.histRow}>
              <View>
                <Text style={styles.bold}>{item.month}</Text>
                <Text style={styles.muted}>Paid on {item.paidOn}</Text>
                <Text style={styles.netText}>Net: {item.net}</Text>
              </View>
              <TouchableOpacity
                onPress={() => Alert.alert('PDF Payslip', `Fetching 60s signed AWS S3 PDF for ${item.month}`)}
                style={styles.pdfBtn}
              >
                <Text style={styles.pdfBtnText}>PDF</Text>
              </TouchableOpacity>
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
  subTabText: { fontSize: 11, fontWeight: '600', color: JAPALI_THEME.textMuted },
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
  muted: { fontSize: 11, color: JAPALI_THEME.textMuted },
  bigMoney: { fontSize: 24, fontWeight: '800', color: JAPALI_THEME.textPrimary, marginVertical: 2 },
  greenPill: { backgroundColor: '#ECFDF5', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12 },
  greenText: { fontSize: 11, fontWeight: '700', color: '#065F46' },
  summaryRow: { flexDirection: 'row', gap: 8 },
  sumCard: { flex: 1, borderRadius: 12, padding: 12, alignItems: 'center' },
  sumVal: { fontSize: 14, fontWeight: '800', marginBottom: 2 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: JAPALI_THEME.primary, marginBottom: 8 },
  histRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 9,
    borderTopWidth: 1,
    borderTopColor: '#F3E8DC',
  },
  bold: { fontSize: 13, fontWeight: '700', color: JAPALI_THEME.textPrimary },
  netText: { fontSize: 11, fontWeight: '700', color: '#059669', marginTop: 2 },
  pdfBtn: {
    backgroundColor: JAPALI_THEME.primary,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  pdfBtnText: { color: '#fff', fontWeight: '700', fontSize: 12 },
});
