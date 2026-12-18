import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { JAPALI_THEME } from '@hrms/shared';
import { ProfileScreen } from '../screens/ProfileScreen';
import { AttendanceScreen } from '../screens/AttendanceScreen';
import { LeaveScreen } from '../screens/LeaveScreen';
import { PayslipsScreen } from '../screens/PayslipsScreen';
import { TasksScreen } from '../screens/TasksScreen';
import { DocumentsScreen } from '../screens/DocumentsScreen';
import { HomeScreen } from '../screens/HomeScreen';

type TabKey = 'home' | 'attendance' | 'tasks' | 'leave' | 'payslips' | 'documents' | 'profile';

const TABS: { key: TabKey; label: string }[] = [
  { key: 'home', label: 'Home' },
  { key: 'attendance', label: 'Attend' },
  { key: 'tasks', label: 'Tasks' },
  { key: 'leave', label: 'Leaves' },
  { key: 'payslips', label: 'Payslips' },
  { key: 'documents', label: 'Docs' },
  { key: 'profile', label: 'Profile' },
];

export function MobileShell({
  userSummary,
  onLogout,
}: {
  userSummary?: { employee?: { firstName?: string; designation?: string; employeeCode?: string } | null };
  onLogout: () => void;
}) {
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
            <Text style={styles.headerTitle}>Japali</Text>
            <Text style={styles.headerSub}>Smart HRMS</Text>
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
        ) : activeTab === 'payslips' ? (
          <PayslipsScreen />
        ) : activeTab === 'tasks' ? (
          <TasksScreen />
        ) : activeTab === 'documents' ? (
          <DocumentsScreen />
        ) : (
          <HomeScreen
            employeeName={userSummary?.employee?.firstName ?? 'Team Member'}
            designation={userSummary?.employee?.designation ?? 'Japali Workforce'}
            employeeCode={userSummary?.employee?.employeeCode ?? 'JPL-0001'}
            onNavigate={(t) => setActiveTab(t)}
          />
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
    paddingVertical: 10,
    backgroundColor: JAPALI_THEME.surface,
    borderBottomWidth: 1,
    borderBottomColor: JAPALI_THEME.border,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  headerLogo: { width: 38, height: 38 },
  headerTitle: { fontSize: 16, fontWeight: '800', color: JAPALI_THEME.primary },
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
  body: { flex: 1, padding: 14 },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: JAPALI_THEME.surface,
    borderTopWidth: 1,
    borderTopColor: JAPALI_THEME.border,
    paddingVertical: 8,
    paddingHorizontal: 6,
  },
  tabItem: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 10 },
  tabItemActive: { backgroundColor: JAPALI_THEME.primary },
  tabText: { fontSize: 11, fontWeight: '600', color: JAPALI_THEME.textMuted },
  tabTextActive: { color: '#fff', fontWeight: '700' },
});
