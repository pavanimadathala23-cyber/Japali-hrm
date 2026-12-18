import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, TextInput, Alert } from 'react-native';
import { JAPALI_THEME } from '@hrms/shared';

const DOCS = [
  { id: '1', title: 'Offer Letter', sub: 'Your employment offer letter', group: 'My Documents' },
  { id: '2', title: 'Appointment Letter', sub: 'Appointment confirmation letter', group: 'My Documents' },
  { id: '3', title: 'Employee Handbook', sub: 'Company policies and guidelines', group: 'Company Docs' },
  { id: '4', title: 'ID Card', sub: 'Compressed WebP ID Proof', group: 'My Documents' },
  { id: '5', title: 'Experience Certificate', sub: 'Previous work experience certificate', group: 'HR Documents' },
];

export function DocumentsScreen() {
  const [group, setGroup] = useState<'My Documents' | 'HR Documents' | 'Company Docs'>('My Documents');
  const [search, setSearch] = useState('');

  const visible = DOCS.filter(
    (d) =>
      (group === 'My Documents' || d.group === group) &&
      d.title.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <View style={styles.root}>
      <View style={styles.subHeader}>
        <Text style={styles.subHeaderTitle}>Documents Vault</Text>
      </View>

      <View style={styles.subTabRow}>
        {(['My Documents', 'HR Documents', 'Company Docs'] as const).map((g) => (
          <TouchableOpacity
            key={g}
            onPress={() => setGroup(g)}
            style={[styles.subTabBtn, group === g && styles.subTabBtnActive]}
          >
            <Text style={[styles.subTabText, group === g && styles.subTabTextActive]}>{g}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TextInput
        style={styles.searchInput}
        placeholder="Search documents..."
        placeholderTextColor={JAPALI_THEME.textMuted}
        value={search}
        onChangeText={setSearch}
      />

      <ScrollView contentContainerStyle={styles.scrollBody}>
        {visible.map((doc) => (
          <View key={doc.id} style={styles.docCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.docTitle}>{doc.title}</Text>
              <Text style={styles.muted}>{doc.sub}</Text>
            </View>
            <TouchableOpacity
              onPress={() =>
                Alert.alert('AWS S3 Secure Download', `Opening 60s signed URL for ${doc.title}`)
              }
              style={styles.dlBtn}
            >
              <Text style={styles.dlText}>Download</Text>
            </TouchableOpacity>
          </View>
        ))}

        <View style={styles.secureBanner}>
          <Text style={styles.secureTitle}>Your documents are secure</Text>
          <Text style={styles.muted}>
            Compressed automatically &amp; encrypted in private AWS S3 storage.
          </Text>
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
  subTabText: { fontSize: 10, fontWeight: '600', color: JAPALI_THEME.textMuted },
  subTabTextActive: { color: '#fff' },
  searchInput: {
    backgroundColor: JAPALI_THEME.surface,
    borderWidth: 1,
    borderColor: JAPALI_THEME.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 12,
  },
  scrollBody: { gap: 8, paddingBottom: 16 },
  docCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: JAPALI_THEME.surface,
    borderRadius: 12,
    padding: 13,
    borderWidth: 1,
    borderColor: JAPALI_THEME.border,
    gap: 10,
  },
  docTitle: { fontSize: 13, fontWeight: '700', color: JAPALI_THEME.textPrimary },
  muted: { fontSize: 11, color: JAPALI_THEME.textMuted, marginTop: 2 },
  dlBtn: {
    borderWidth: 1,
    borderColor: JAPALI_THEME.primary,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  dlText: { fontSize: 11, fontWeight: '700', color: JAPALI_THEME.primary },
  secureBanner: {
    backgroundColor: '#FEF2F2',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: JAPALI_THEME.border,
    marginTop: 4,
  },
  secureTitle: { fontSize: 12, fontWeight: '700', color: JAPALI_THEME.primary },
});
