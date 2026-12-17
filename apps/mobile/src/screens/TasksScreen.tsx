import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { JAPALI_THEME } from '@hrms/shared';

export function TasksScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>My Tasks & Projects</Text>
        <Text style={styles.meta}>6-Status Workflow: New • Assigned • In Progress • On Hold • Completed • Rejected</Text>
        <Text style={styles.body}>
          View assigned tasks, priorities, deadlines, comments, and submit status updates directly from `/api/v1/tasks`.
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
  title: { fontSize: 18, fontWeight: '700', color: JAPALI_THEME.primary, marginBottom: 4 },
  meta: { fontSize: 12, fontWeight: '600', color: JAPALI_THEME.primaryLight, marginBottom: 8 },
  body: { fontSize: 13, color: JAPALI_THEME.textMuted, lineHeight: 19 },
});
