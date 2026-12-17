import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { JAPALI_THEME } from '@hrms/shared';

export function ProfileScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.badge}>JPL-0001</Text>
        <Text style={styles.name}>My Employee Profile</Text>
        <Text style={styles.meta}>Department • Shift • Reporting Manager</Text>
        <Text style={styles.hint}>
          Displays your live department, branch, assigned shift timings, reporting manager, and direct reports from `/api/v1/employees/me`.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  card: {
    backgroundColor: JAPALI_THEME.surface,
    borderRadius: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: JAPALI_THEME.border,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: '#F7EDE0',
    color: JAPALI_THEME.primary,
    fontWeight: '700',
    fontSize: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginBottom: 8,
  },
  name: { fontSize: 18, fontWeight: '700', color: JAPALI_THEME.primary },
  meta: { fontSize: 13, color: JAPALI_THEME.primaryLight, fontWeight: '600', marginTop: 2, marginBottom: 8 },
  hint: { fontSize: 13, color: JAPALI_THEME.textMuted, lineHeight: 19 },
});
