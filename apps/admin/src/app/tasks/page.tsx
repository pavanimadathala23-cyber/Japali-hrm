'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Layers,
  CheckCircle2,
  Clock,
  PauseCircle,
  AlertCircle,
  CalendarClock,
  Plus,
  FolderPlus,
  Users,
  BarChart3,
  X,
} from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import { apiRequest } from '@/lib/api';

interface TaskRow {
  id: string;
  title: string;
  priority: string;
  status: string;
  isOverdue: boolean;
  dueAt: string | null;
  assignee: { employeeCode: string; firstName: string; lastName: string } | null;
  project: { id: string; name: string } | null;
}

interface ProjectRow {
  id: string;
  name: string;
  description: string | null;
  department: { name: string } | null;
}

const COLUMNS = [
  { key: 'NEW', label: 'New', headerBg: 'bg-slate-100 text-slate-800', border: 'border-slate-200' },
  { key: 'ASSIGNED', label: 'Assigned', headerBg: 'bg-sky-50 text-sky-900', border: 'border-sky-200' },
  { key: 'IN_PROGRESS', label: 'In Progress', headerBg: 'bg-purple-50 text-purple-900', border: 'border-purple-200' },
  { key: 'ON_HOLD', label: 'On Hold', headerBg: 'bg-amber-50 text-amber-900', border: 'border-amber-200' },
  { key: 'REJECTED', label: 'Rejected', headerBg: 'bg-red-50 text-red-900', border: 'border-red-200' },
  { key: 'COMPLETED', label: 'Completed', headerBg: 'bg-emerald-50 text-emerald-900', border: 'border-emerald-200' },
] as const;

export default function TasksPage() {
  const [tasks, setTasks] = useState<TaskRow[]>([]);
  const [projects, setProjects] = useState<ProjectRow[]>([]);
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [projectName, setProjectName] = useState('');
  const [msg, setMsg] = useState<string | null>(null);

  async function loadAll() {
    const [tRes, pRes] = await Promise.all([
      apiRequest<TaskRow[]>('/api/v1/tasks'),
      apiRequest<ProjectRow[]>('/api/v1/tasks/projects'),
    ]);
    if (tRes.success && tRes.data) setTasks(tRes.data);
    if (pRes.success && pRes.data) setProjects(pRes.data);
  }

  useEffect(() => {
    void loadAll();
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
      setShowTaskModal(false);
      await loadAll();
    }
  }

  async function createProject(e: React.FormEvent) {
    e.preventDefault();
    const res = await apiRequest('/api/v1/tasks/projects', {
      method: 'POST',
      body: JSON.stringify({ name: projectName }),
    });
    setMsg(res.success ? `Project "${projectName}" created.` : (res.message ?? 'Failed'));
    if (res.success) {
      setProjectName('');
      setShowProjectModal(false);
      await loadAll();
    }
  }

  const filteredTasks = tasks.filter((t) =>
    priorityFilter === 'ALL' ? true : t.priority === priorityFilter,
  );

  const completed = tasks.filter((t) => t.status === 'COMPLETED').length;
  const inProgress = tasks.filter((t) => t.status === 'IN_PROGRESS').length;
  const onHold = tasks.filter((t) => t.status === 'ON_HOLD').length;
  const rejected = tasks.filter((t) => t.status === 'REJECTED').length;
  const overdue = tasks.filter((t) => t.isOverdue).length;

  return (
    <AdminShell
      title="Tasks & Projects"
      subtitle="Plan, assign, track and manage work across your team"
    >
      {msg && (
        <div className="mb-4 rounded-xl bg-amber-50 border border-[#E5A922] px-4 py-3 text-sm text-[#5E0A0D]">
          {msg}
        </div>
      )}

      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EBDCCF] pb-3 mb-5">
        <div className="flex items-center gap-5 text-xs sm:text-sm font-semibold">
          <span className="text-[#7A070A] border-b-2 border-[#7A070A] pb-2 -mb-3.5">
            Task Board
          </span>
          <span className="text-[#6E5A58]">Projects ({projects.length})</span>
          <Link href="/reports" className="text-[#6E5A58] hover:text-[#2A1210]">
            Reports
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowTaskModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#7A070A] hover:bg-[#5E0A0D] px-4 py-2 text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Create Task</span>
          </button>
          <button
            onClick={() => setShowProjectModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#EBDCCF] bg-white hover:bg-[#FCF8F2] px-4 py-2 text-xs font-semibold text-[#5E0A0D]"
          >
            <FolderPlus className="h-3.5 w-3.5" />
            <span>Create Project</span>
          </button>
        </div>
      </div>

      {/* 6 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-5">
        <div className="rounded-2xl bg-[#7A070A] text-white p-4 shadow-md flex items-center gap-3">
          <Layers className="h-6 w-6 opacity-90" />
          <div>
            <p className="text-[11px] text-white/80">Total Tasks</p>
            <p className="text-2xl font-extrabold">{tasks.length}</p>
          </div>
        </div>
        {[
          { label: 'Completed', val: completed, icon: CheckCircle2, tone: 'text-emerald-600' },
          { label: 'In Progress', val: inProgress, icon: Clock, tone: 'text-sky-600' },
          { label: 'On Hold', val: onHold, icon: PauseCircle, tone: 'text-amber-600' },
          { label: 'Rejected', val: rejected, icon: AlertCircle, tone: 'text-red-600' },
          { label: 'Overdue', val: overdue, icon: CalendarClock, tone: 'text-purple-600' },
        ].map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="rounded-2xl bg-white border border-[#EBDCCF] p-4 shadow-xs flex items-center gap-3">
              <Icon className={`h-6 w-6 ${c.tone}`} />
              <div>
                <p className="text-[11px] text-[#6E5A58]">{c.label}</p>
                <p className="text-2xl font-extrabold text-[#5E0A0D]">{c.val}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Filter & View Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2 text-xs">
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="rounded-xl border border-[#EBDCCF] bg-white px-3 py-1.5"
          >
            <option value="ALL">All Priorities</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="URGENT">Urgent</option>
          </select>
          <button
            onClick={() => setPriorityFilter('ALL')}
            className="rounded-xl border border-[#EBDCCF] bg-white px-3 py-1.5 font-semibold text-[#7A070A]"
          >
            Clear
          </button>
        </div>

        <div className="inline-flex rounded-xl border border-[#EBDCCF] bg-white p-1 text-xs font-semibold">
          <button
            onClick={() => setViewMode('kanban')}
            className={`px-3 py-1 rounded-lg ${viewMode === 'kanban' ? 'bg-[#7A070A] text-white' : 'text-[#2A1210]'}`}
          >
            Kanban
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`px-3 py-1 rounded-lg ${viewMode === 'list' ? 'bg-[#7A070A] text-white' : 'text-[#2A1210]'}`}
          >
            List
          </button>
        </div>
      </div>

      {/* 6-Column Kanban or List */}
      {viewMode === 'kanban' ? (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
          {COLUMNS.map((col) => {
            const items = filteredTasks.filter((t) => t.status === col.key);
            return (
              <div key={col.key} className={`rounded-2xl border ${col.border} bg-white p-3 shadow-xs flex flex-col`}>
                <div className={`rounded-xl px-2.5 py-2 mb-2.5 flex items-center justify-between text-xs font-bold ${col.headerBg}`}>
                  <span>{col.label}</span>
                  <span>({items.length})</span>
                </div>
                <div className="space-y-2 flex-1">
                  {items.map((t) => (
                    <div key={t.id} className="rounded-xl border border-[#EBDCCF] p-2.5 bg-[#FCF8F2]">
                      <p className="text-xs font-bold text-[#2A1210]">{t.title}</p>
                      <div className="mt-2 flex items-center justify-between text-[10px]">
                        <span className="px-2 py-0.5 rounded-full bg-red-100 text-[#9E0B0F] font-semibold">
                          {t.priority}
                        </span>
                        {t.isOverdue && (
                          <span className="font-bold text-red-600">OVERDUE</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => setShowTaskModal(true)}
                  className="mt-3 text-[11px] font-semibold text-[#7A070A] hover:underline"
                >
                  + Add Task
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-[#EBDCCF] shadow-xs overflow-x-auto mb-6">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-[#FAF4EC] border-b border-[#EBDCCF] text-[11px] uppercase text-[#5E0A0D]">
              <tr>
                <th className="px-4 py-2.5">Title</th>
                <th className="px-4 py-2.5">Priority</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5">Overdue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3E8DC]">
              {filteredTasks.map((t) => (
                <tr key={t.id}>
                  <td className="px-4 py-2.5 font-semibold">{t.title}</td>
                  <td className="px-4 py-2.5">{t.priority}</td>
                  <td className="px-4 py-2.5">{t.status}</td>
                  <td className="px-4 py-2.5">{t.isOverdue ? 'Yes' : 'No'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Bottom Projects & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 bg-white rounded-2xl border border-[#EBDCCF] p-5 shadow-xs">
          <h2 className="text-sm font-bold text-[#5E0A0D] mb-3">Projects ({projects.length})</h2>
          {projects.length === 0 ? (
            <p className="text-xs text-[#6E5A58]">No projects created yet.</p>
          ) : (
            <div className="divide-y divide-[#F3E8DC] text-xs">
              {projects.map((p) => (
                <div key={p.id} className="py-2.5 flex justify-between">
                  <span className="font-bold">{p.name}</span>
                  <span className="text-[#6E5A58]">{p.department?.name ?? 'General'}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-4 bg-white rounded-2xl border border-[#EBDCCF] p-5 shadow-xs">
          <h2 className="text-sm font-bold text-[#5E0A0D] mb-3">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-2.5 text-xs font-semibold">
            <button
              onClick={() => setShowTaskModal(true)}
              className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 flex flex-col items-center gap-1 text-emerald-900"
            >
              <Plus className="h-4 w-4" />
              <span>Create Task</span>
            </button>
            <button
              onClick={() => setShowProjectModal(true)}
              className="rounded-xl bg-purple-50 border border-purple-200 p-3 flex flex-col items-center gap-1 text-purple-900"
            >
              <FolderPlus className="h-4 w-4" />
              <span>Create Project</span>
            </button>
            <Link
              href="/employees"
              className="rounded-xl bg-sky-50 border border-sky-200 p-3 flex flex-col items-center gap-1 text-sky-900"
            >
              <Users className="h-4 w-4" />
              <span>Assign Staff</span>
            </Link>
            <Link
              href="/reports"
              className="rounded-xl bg-amber-50 border border-amber-200 p-3 flex flex-col items-center gap-1 text-amber-900"
            >
              <BarChart3 className="h-4 w-4" />
              <span>Task Reports</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Create Task Modal */}
      {showTaskModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form
            onSubmit={createTask}
            className="bg-white rounded-2xl border border-[#EBDCCF] max-w-md w-full p-6 shadow-2xl space-y-4"
          >
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-[#5E0A0D]">Create New Task</h3>
              <button type="button" onClick={() => setShowTaskModal(false)}>
                <X className="h-4 w-4" />
              </button>
            </div>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Task title *"
              className="w-full rounded-xl border border-[#EBDCCF] px-3 py-2 text-sm"
              required
            />
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full rounded-xl border border-[#EBDCCF] px-3 py-2 text-sm"
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="URGENT">Urgent</option>
            </select>
            <button className="w-full rounded-xl bg-[#7A070A] py-2.5 text-sm font-semibold text-white">
              Save Task
            </button>
          </form>
        </div>
      )}

      {/* Create Project Modal */}
      {showProjectModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form
            onSubmit={createProject}
            className="bg-white rounded-2xl border border-[#EBDCCF] max-w-md w-full p-6 shadow-2xl space-y-4"
          >
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-[#5E0A0D]">Create New Project</h3>
              <button type="button" onClick={() => setShowProjectModal(false)}>
                <X className="h-4 w-4" />
              </button>
            </div>
            <input
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="Project name *"
              className="w-full rounded-xl border border-[#EBDCCF] px-3 py-2 text-sm"
              required
            />
            <button className="w-full rounded-xl bg-[#7A070A] py-2.5 text-sm font-semibold text-white">
              Save Project
            </button>
          </form>
        </div>
      )}
    </AdminShell>
  );
}
