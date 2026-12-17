import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { JAPALI_THEME } from '@hrms/shared';
import { ProfileScreen } from '../screens/ProfileScreen';
import { AttendanceScreen } from '../screens/AttendanceScreen';
import { LeaveScreen } from '../screens/LeaveScreen';
import { TasksScreen } from '../screens/TasksScreen';

type TabKey = 'home' | 'attendance' | 'tasks' | 'leave' | 'profile';

const TABS: { key: TabKey; label: string }[] = [
  { key: 'home', label: 'Home' },
  { key: 'attendance', label: 'Attendance' },
  { key: 'tasks', label: 'Tasks' },
  { key: 'leave', label: 'Leave' },
  { key: 'profile', label: 'Profile' },
];

export function MobileShell({ onLogout }: { onLogout: () => void }) {
  const [activeTab, setActiveTab] = useState<TabKey>('home');

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.brandRow}>
          <Image
            source={require('../../assets/japali-logo.png')}
            style={styles.headerLogo}
            resizeMode="contain"
          />
          <View>
            <Text style={styles.headerTitle}>Smart HRMS</Text>
            <Text style={styles.headerSub}>Japali Workforce</Text>
          </View>
        </View>
        <TouchableOpacity onPress={onLogout} style={styles.logoutBtn}>
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.body}>
        {activeTab === 'profile' ? (
          <ProfileScreen />
        ) : activeTab === 'attendance' ? (
          <AttendanceScreen />
        ) : activeTab === 'leave' ? (
          <LeaveScreen />
        ) : activeTab === 'tasks' ? (
          <TasksScreen />
        ) : (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              {TABS.find((t) => t.key === activeTab)?.label} Workspace
            </Text>
            <Text style={styles.cardBody}>
              Welcome to Japali Smart HRMS. Your daily shift and alerts appear here.
            </Text>
          </View>
        )}
      </View>

      <View style={styles.tabBar}>
        {TABS.map((tab) => {
          const active = tab.key === activeTab;
          return (
            <TouchableOpacity
              key={tab.key}
              onPress={() => setActiveTab(tab.key)}
              style={[styles.tabItem, active && styles.tabItemActive]}
            >
              <Text style={[styles.tabText, active && styles.tabTextActive]}>{tab.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: JAPALI_THEME.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: JAPALI_THEME.surface,
    borderBottomWidth: 1,
    borderBottomColor: JAPALI_THEME.border,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  headerLogo: { width: 38, height: 38, borderRadius: 8 },
  headerTitle: { fontSize: 16, fontWeight: '700', color: JAPALI_THEME.primary },
  headerSub: { fontSize: 11, color: JAPALI_THEME.textMuted },
  logoutBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: JAPALI_THEME.background,
    borderWidth: 1,
    borderColor: JAPALI_THEME.border,
  },
  logoutText: { fontSize: 12, fontWeight: '600', color: JAPALI_THEME.primary },
  body: { flex: 1, padding: 16 },
  card: {
    backgroundColor: JAPALI_THEME.surface,
    borderRadius: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: JAPALI_THEME.border,
  },
  cardTitle: { fontSize: 18, fontWeight: '700', color: JAPALI_THEME.primary, marginBottom: 6 },
  cardBody: { fontSize: 14, color: JAPALI_THEME.textMuted, lineHeight: 20 },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: JAPALI_THEME.surface,
    borderTopWidth: 1,
    borderTopColor: JAPALI_THEME.border,
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  tabItem: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 8 },
  tabItemActive: { backgroundColor: '#F7EDE0' },
  tabText: { fontSize: 12, fontWeight: '500', color: JAPALI_THEME.textMuted },
  tabTextActive: { color: JAPALI_THEME.primary, fontWeight: '700' },
});
