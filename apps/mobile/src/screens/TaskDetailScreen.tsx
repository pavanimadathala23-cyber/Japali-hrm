import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, TextInput, Alert } from 'react-native';
import { JAPALI_THEME } from '@hrms/shared';

export function TaskDetailScreen({
  title,
  due,
  priority,
  initialStatus,
  onBack,
}: {
  title: string;
  due: string;
  priority: string;
  initialStatus: string;
  onBack: () => void;
}) {
  const [status, setStatus] = useState(initialStatus);
  const [checklist, setChecklist] = useState([
    { id: '1', label: 'Analyze current requirements', done: true },
    { id: '2', label: 'Implement core feature & API sync', done: true },
    { id: '3', label: 'UI improvements and QA testing', done: false },
  ]);
  const [comment, setComment] = useState('');
  const [comments, setComments] = useState([
    { id: 'c1', author: 'HR Manager', time: 'Dec 15, 11:20 AM', body: 'Please complete the UI updates and share for review.' },
  ]);

  const doneCount = checklist.filter((c) => c.done).length;
  const pct = Math.round((doneCount / checklist.length) * 100);

  function addComment() {
    if (!comment.trim()) return;
    setComments((prev) => [
      ...prev,
      { id: String(Date.now()), author: 'You', time: 'Just now', body: comment.trim() },
    ]);
    setComment('');
  }

  return (
    <View style={styles.root}>
      <View style={styles.subHeader}>
        <TouchableOpacity onPress={onBack}>
          <Text style={styles.backText}>← Task Details</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollBody}>
        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.title}>{title}</Text>
            <View style={styles.statusPill}>
              <Text style={styles.statusText}>{status}</Text>
            </View>
          </View>
          <Text style={styles.muted}>PRJ-101 • Japali HRMS Enhancement</Text>

          <View style={styles.progressRow}>
            <Text style={styles.muted}>Progress</Text>
            <Text style={styles.pctText}>{pct}%</Text>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${pct}%` }]} />
          </View>

          <View style={styles.metaGrid}>
            <View style={styles.metaCell}>
              <Text style={styles.muted}>Due Date</Text>
              <Text style={styles.boldSmall}>{due}</Text>
            </View>
            <View style={styles.metaCell}>
              <Text style={styles.muted}>Priority</Text>
              <Text style={styles.boldSmall}>{priority}</Text>
            </View>
            <View style={styles.metaCell}>
              <Text style={styles.muted}>Assigned By</Text>
              <Text style={styles.boldSmall}>HR Manager</Text>
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Checklist ({doneCount}/{checklist.length})</Text>
          {checklist.map((item) => (
            <TouchableOpacity
              key={item.id}
              onPress={() =>
                setChecklist((prev) =>
                  prev.map((c) => (c.id === item.id ? { ...c, done: !c.done } : c)),
                )
              }
              style={styles.checkRow}
            >
              <View style={[styles.box, item.done && styles.boxDone]}>
                {item.done && <Text style={styles.checkMark}>✓</Text>}
              </View>
              <Text style={[styles.checkLbl, item.done && styles.checkLblDone]}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Comments ({comments.length})</Text>
          {comments.map((c) => (
            <View key={c.id} style={styles.commentBox}>
              <View style={styles.rowBetween}>
                <Text style={styles.boldSmall}>{c.author}</Text>
                <Text style={styles.muted}>{c.time}</Text>
              </View>
              <Text style={styles.commentBody}>{c.body}</Text>
            </View>
          ))}
          <View style={styles.commentInputRow}>
            <TextInput
              style={styles.commentInput}
              placeholder="Write a comment..."
              value={comment}
              onChangeText={setComment}
            />
            <TouchableOpacity style={styles.sendBtn} onPress={addComment}>
              <Text style={styles.sendText}>Post</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Update Status</Text>
          <View style={styles.statusRow}>
            {['In Progress', 'On Hold', 'Completed'].map((st) => (
              <TouchableOpacity
                key={st}
                onPress={() => setStatus(st)}
                style={[styles.statusChip, status === st && styles.statusChipActive]}
              >
                <Text style={[styles.statusChipText, status === st && { color: '#fff' }]}>{st}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity
            style={styles.updateBtn}
            onPress={() => Alert.alert('Task Updated', `Status updated to ${status}`)}
          >
            <Text style={styles.updateBtnText}>Update Task</Text>
          </TouchableOpacity>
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
  backText: { color: '#fff', fontSize: 15, fontWeight: '800' },
  scrollBody: { gap: 10, paddingBottom: 16 },
  card: {
    backgroundColor: JAPALI_THEME.surface,
    borderRadius: 14,
    padding: 15,
    borderWidth: 1,
    borderColor: JAPALI_THEME.border,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  title: { fontSize: 16, fontWeight: '800', color: JAPALI_THEME.textPrimary, flex: 1 },
  statusPill: { backgroundColor: '#EFF6FF', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  statusText: { fontSize: 11, fontWeight: '700', color: '#1D4ED8' },
  muted: { fontSize: 11, color: JAPALI_THEME.textMuted, marginTop: 2 },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  pctText: { fontSize: 12, fontWeight: '800', color: '#059669' },
  progressTrack: { height: 7, backgroundColor: '#E5E7EB', borderRadius: 4, marginTop: 4, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#10B981' },
  metaGrid: { flexDirection: 'row', marginTop: 12, gap: 8 },
  metaCell: { flex: 1, backgroundColor: JAPALI_THEME.background, borderRadius: 8, padding: 8 },
  boldSmall: { fontSize: 12, fontWeight: '700', color: JAPALI_THEME.textPrimary, marginTop: 2 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: JAPALI_THEME.primary, marginBottom: 8 },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 5 },
  box: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: JAPALI_THEME.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxDone: { backgroundColor: '#10B981', borderColor: '#10B981' },
  checkMark: { color: '#fff', fontSize: 12, fontWeight: '800' },
  checkLbl: { fontSize: 12, color: JAPALI_THEME.textPrimary },
  checkLblDone: { textDecorationLine: 'line-through', color: JAPALI_THEME.textMuted },
  commentBox: { backgroundColor: JAPALI_THEME.background, borderRadius: 10, padding: 10, marginBottom: 8 },
  commentBody: { fontSize: 12, color: JAPALI_THEME.textPrimary, marginTop: 3 },
  commentInputRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  commentInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: JAPALI_THEME.border,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 12,
  },
  sendBtn: { backgroundColor: JAPALI_THEME.primary, borderRadius: 10, paddingHorizontal: 14, justifyContent: 'center' },
  sendText: { color: '#fff', fontWeight: '700', fontSize: 12 },
  statusRow: { flexDirection: 'row', gap: 6, marginBottom: 10 },
  statusChip: {
    flex: 1,
    borderWidth: 1,
    borderColor: JAPALI_THEME.border,
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: 'center',
  },
  statusChipActive: { backgroundColor: JAPALI_THEME.primary, borderColor: JAPALI_THEME.primary },
  statusChipText: { fontSize: 11, fontWeight: '700', color: JAPALI_THEME.textPrimary },
  updateBtn: { backgroundColor: JAPALI_THEME.primary, borderRadius: 10, paddingVertical: 13, alignItems: 'center' },
  updateBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
});
