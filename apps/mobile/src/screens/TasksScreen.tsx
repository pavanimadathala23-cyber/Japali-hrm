import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { JAPALI_THEME } from '@hrms/shared';
import { TaskDetailScreen } from './TaskDetailScreen';

interface MobileTask {
  id: string;
  title: string;
  due: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'In Progress' | 'Pending' | 'Completed';
}

const INITIAL_TASKS: MobileTask[] = [
  { id: '1', title: 'Update Admin Panel Reports', due: 'Dec 20, 2026', priority: 'High', status: 'In Progress' },
  { id: '2', title: 'Integrate Email Notifications', due: 'Dec 22, 2026', priority: 'Medium', status: 'In Progress' },
  { id: '3', title: 'Prepare HRMS User Guide', due: 'Dec 24, 2026', priority: 'Medium', status: 'Pending' },
  { id: '4', title: 'Fix Attendance Sync Issue', due: 'Dec 17, 2026', priority: 'High', status: 'Completed' },
];

export function TasksScreen() {
  const [tasks] = useState<MobileTask[]>(INITIAL_TASKS);
  const [filter, setFilter] = useState<'All' | 'In Progress' | 'Pending' | 'Completed'>('All');
  const [selectedTask, setSelectedTask] = useState<MobileTask | null>(null);

  if (selectedTask) {
    return (
      <TaskDetailScreen
        title={selectedTask.title}
        due={selectedTask.due}
        priority={selectedTask.priority}
        initialStatus={selectedTask.status}
        onBack={() => setSelectedTask(null)}
      />
    );
  }

  const visible = tasks.filter((t) => (filter === 'All' ? true : t.status === filter));

  return (
    <View style={styles.root}>
      <View style={styles.subHeader}>
        <Text style={styles.subHeaderTitle}>Tasks &amp; Projects</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollBody}>
        {/* 4 KPI Cards */}
        <View style={styles.kpiRow}>
          {[
            [String(tasks.length), 'Total'],
            [String(tasks.filter((t) => t.status === 'In Progress').length), 'Active'],
            [String(tasks.filter((t) => t.status === 'Pending').length), 'Pending'],
            [String(tasks.filter((t) => t.status === 'Completed').length), 'Done'],
          ].map(([val, lbl]) => (
            <View key={lbl} style={styles.kpiBox}>
              <Text style={styles.kpiVal}>{val}</Text>
              <Text style={styles.kpiLbl}>{lbl}</Text>
            </View>
          ))}
        </View>

        {/* Project Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Japali HRMS Enhancement</Text>
          <Text style={styles.muted}>JPL-HRMS-001 • 72% Complete</Text>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: '72%' }]} />
          </View>
        </View>

        {/* Filter Chips */}
        <View style={styles.filterRow}>
          {(['All', 'In Progress', 'Pending', 'Completed'] as const).map((f) => (
            <TouchableOpacity
              key={f}
              onPress={() => setFilter(f)}
              style={[styles.chip, filter === f && styles.chipActive]}
            >
              <Text style={[styles.chipText, filter === f && styles.chipTextActive]}>{f}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Task List */}
        {visible.map((t) => (
          <TouchableOpacity
            key={t.id}
            onPress={() => setSelectedTask(t)}
            style={styles.taskCard}
          >
            <View style={[styles.checkbox, t.status === 'Completed' && styles.checkboxDone]}>
              {t.status === 'Completed' && <Text style={styles.checkmark}>✓</Text>}
            </View>
            <View style={{ flex: 1 }}>
              <Text
                style={[
                  styles.taskTitle,
                  t.status === 'Completed' && { textDecorationLine: 'line-through', color: JAPALI_THEME.textMuted },
                ]}
              >
                {t.title}
              </Text>
              <Text style={styles.muted}>
                Due {t.due} • {t.priority} • {t.status}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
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
  kpiRow: { flexDirection: 'row', gap: 8 },
  kpiBox: {
    flex: 1,
    backgroundColor: JAPALI_THEME.surface,
    borderWidth: 1,
    borderColor: JAPALI_THEME.border,
    borderRadius: 12,
    padding: 10,
    alignItems: 'center',
  },
  kpiVal: { fontSize: 18, fontWeight: '800', color: JAPALI_THEME.primary },
  kpiLbl: { fontSize: 11, color: JAPALI_THEME.textMuted },
  card: {
    backgroundColor: JAPALI_THEME.surface,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: JAPALI_THEME.border,
  },
  cardTitle: { fontSize: 14, fontWeight: '700', color: JAPALI_THEME.textPrimary },
  muted: { fontSize: 11, color: JAPALI_THEME.textMuted, marginTop: 2 },
  progressTrack: {
    height: 7,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    marginTop: 8,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: '#10B981' },
  filterRow: { flexDirection: 'row', gap: 6 },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: JAPALI_THEME.surface,
    borderWidth: 1,
    borderColor: JAPALI_THEME.border,
  },
  chipActive: { backgroundColor: JAPALI_THEME.primary, borderColor: JAPALI_THEME.primary },
  chipText: { fontSize: 11, fontWeight: '600', color: JAPALI_THEME.textPrimary },
  chipTextActive: { color: '#fff' },
  taskCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: JAPALI_THEME.surface,
    borderRadius: 12,
    padding: 13,
    borderWidth: 1,
    borderColor: JAPALI_THEME.border,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: JAPALI_THEME.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxDone: { backgroundColor: '#10B981', borderColor: '#10B981' },
  checkmark: { color: '#fff', fontSize: 13, fontWeight: '800' },
  taskTitle: { fontSize: 13, fontWeight: '700', color: JAPALI_THEME.textPrimary },
});
