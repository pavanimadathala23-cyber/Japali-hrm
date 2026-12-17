'use client';

import { useEffect, useState } from 'react';
import { AdminShell } from '@/components/AdminShell';
import { apiRequest } from '@/lib/api';

interface TaskRow {
  id: string;
  title: string;
  priority: string;
  status: string;
  isOverdue: boolean;
  assignee: { employeeCode: string; firstName: string; lastName: string } | null;
}

const COLUMNS = ['NEW', 'ASSIGNED', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED', 'REJECTED'] as const;

export default function TasksPage() {
  const [tasks, setTasks] = useState<TaskRow[]>([]);
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [msg, setMsg] = useState<string | null>(null);

  async function loadTasks() {
    const res = await apiRequest<TaskRow[]>('/api/v1/tasks');
    if (res.success && res.data) setTasks(res.data);
  }

  useEffect(() => {
    void loadTasks();
  }, []);

  async function createTask(e: React.FormEvent) {
    e.preventDefault();
    const res = await apiRequest('/api/v1/tasks', {
      method: 'POST',
      body: JSON.stringify({ title, priority }),
    });
    setMsg(res.success ? `Task "${title}" created.` : (res.message ?? 'Failed'));
    if (res.success) {
      setTitle('');
      await loadTasks();
    }
  }

  return (
    <AdminShell title="Tasks & Projects Board">
      {msg && (
        <div className="mb-4 rounded-lg bg-brand-100 border border-brand-200 px-4 py-3 text-sm text-brand-900">
          {msg}
        </div>
      )}

      <form
        onSubmit={createTask}
        className="bg-white rounded-xl border border-brand-200 p-4 shadow-sm flex flex-col sm:flex-row gap-3 mb-6"
      >
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="New task title..."
          className="flex-1 rounded-lg border border-brand-200 px-3 py-2 text-sm"
          required
        />
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          className="rounded-lg border border-brand-200 px-3 py-2 text-sm"
        >
          <option value="LOW">Low</option>
          <option value="MEDIUM">Medium</option>
          <option value="HIGH">High</option>
          <option value="URGENT">Urgent</option>
        </select>
        <button className="rounded-lg bg-brand-700 hover:bg-brand-900 px-5 py-2 text-sm font-semibold text-white">
          Create Task
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {COLUMNS.map((col) => {
          const items = tasks.filter((t) => t.status === col);
          return (
            <div key={col} className="bg-white rounded-xl border border-brand-200 p-3 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-brand-900">{col.replace('_', ' ')}</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-brand-100 text-brand-700 font-semibold">
                  {items.length}
                </span>
              </div>
              <div className="space-y-2">
                {items.map((t) => (
                  <div key={t.id} className="rounded-lg border border-brand-200 p-2.5 bg-brand-50/50">
                    <p className="text-xs font-semibold text-[#2A1210]">{t.title}</p>
                    <p className="text-[11px] text-[#6E5A58] mt-1">
                      {t.priority} {t.isOverdue ? '• OVERDUE' : ''}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </AdminShell>
  );
}
