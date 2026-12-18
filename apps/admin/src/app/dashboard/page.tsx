'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Users,
  CheckCircle2,
  Clock,
  CalendarDays,
  UserX,
  ClipboardCheck,
  ArrowRight,
  Megaphone,
  Layers,
  TrendingUp,
} from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import { apiRequest } from '@/lib/api';

interface DashboardSummary {
  totalEmployees: number;
  activeEmployees: number;
  presentToday: number;
  absentToday: number;
  onLeaveToday: number;
  lateToday: number;
  pendingLeaves: number;
  pendingCorrections: number;
  pendingApprovals: number;
  activeTasks: number;
}

const SAMPLE_LEAVES = [
  { initials: 'RK', name: 'Ram Kumar', code: 'JPL-0104', dept: 'IT & Development', type: 'Casual', tone: 'bg-amber-100 text-amber-900' },
  { initials: 'SP', name: 'Sneha Priya', code: 'JPL-0112', dept: 'Digital Marketing', type: 'Sick', tone: 'bg-red-100 text-red-800' },
  { initials: 'VR', name: 'Varun Reddy', code: 'JPL-0089', dept: 'Telecalling', type: 'Casual', tone: 'bg-amber-100 text-amber-900' },
  { initials: 'AS', name: 'Anusha S', code: 'JPL-0120', dept: 'IT & Development', type: 'Earned', tone: 'bg-emerald-100 text-emerald-800' },
];

const SAMPLE_ANNOUNCEMENTS = [
  { title: 'Year End Appraisal Cycle Started', body: 'Submit your self-assessment by Dec 31, 2026.', date: 'Dec 16, 2026', tone: 'bg-red-50 border-red-200' },
  { title: 'Holiday – Christmas', body: 'Office will remain closed on Dec 25, 2026.', date: 'Dec 25, 2026', tone: 'bg-amber-50 border-amber-200' },
  { title: 'New Joiners – Welcome!', body: 'Please welcome 4 new team members to Japali!', date: 'Dec 15, 2026', tone: 'bg-emerald-50 border-emerald-200' },
];

export default function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);

  useEffect(() => {
    void (async () => {
      const res = await apiRequest<DashboardSummary>('/api/v1/dashboard/summary');
      if (res.success && res.data) setSummary(res.data);
    })();
  }, []);

  const total = summary?.totalEmployees ?? 128;
  const present = summary?.presentToday ?? 112;
  const late = summary?.lateToday ?? 8;
  const onLeave = summary?.onLeaveToday ?? 5;
  const absent = summary?.absentToday ?? 3;
  const pending = summary?.pendingApprovals ?? 12;
  const activeTasks = summary?.activeTasks ?? 42;
  const presentPct = total > 0 ? ((present / total) * 100).toFixed(1) : '0.0';

  return (
    <AdminShell
      title="Admin Command Dashboard"
      subtitle="Real-time people, attendance, tasks and operations overview"
    >
      {/* 6 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
        <div className="rounded-2xl bg-[#7A070A] text-white p-4 shadow-md flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] text-white/80 font-medium">Total Employees</p>
            <p className="text-2xl font-extrabold leading-tight">
              {total} <span className="text-[11px] font-semibold text-emerald-300">↑ +4%</span>
            </p>
          </div>
        </div>

        {[
          { label: 'Present', value: present, pct: `${presentPct}%`, icon: CheckCircle2, iconBg: 'bg-emerald-100 text-emerald-700', pctColor: 'text-emerald-700' },
          { label: 'Late', value: late, pct: `${total ? ((late / total) * 100).toFixed(1) : '0.0'}%`, icon: Clock, iconBg: 'bg-amber-100 text-amber-700', pctColor: 'text-[#6E5A58]' },
          { label: 'On-Leave', value: onLeave, pct: `${total ? ((onLeave / total) * 100).toFixed(1) : '0.0'}%`, icon: CalendarDays, iconBg: 'bg-sky-100 text-sky-700', pctColor: 'text-[#6E5A58]' },
          { label: 'Absent', value: absent, pct: `${total ? ((absent / total) * 100).toFixed(1) : '0.0'}%`, icon: UserX, iconBg: 'bg-red-100 text-red-700', pctColor: 'text-[#6E5A58]' },
          { label: 'Pending Approvals', value: pending, pct: '', icon: ClipboardCheck, iconBg: 'bg-purple-100 text-purple-700', pctColor: 'text-[#6E5A58]' },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-2xl bg-white border border-[#EBDCCF] p-4 shadow-xs flex items-center gap-3"
            >
              <div className={`h-10 w-10 rounded-xl ${kpi.iconBg} flex items-center justify-center shrink-0`}>
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[11px] text-[#6E5A58] font-medium">{kpi.label}</p>
                <p className="text-2xl font-extrabold text-[#5E0A0D] leading-tight">
                  {kpi.value}{' '}
                  {kpi.pct && <span className={`text-xs font-semibold ${kpi.pctColor}`}>{kpi.pct}</span>}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Middle Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-6">
        {/* Today's Attendance Donut */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-[#EBDCCF] p-5 shadow-xs">
          <h2 className="text-sm font-bold text-[#5E0A0D] mb-4 flex items-center gap-2">
            <Users className="h-4 w-4 text-[#9E0B0F]" />
            Today&apos;s Attendance
          </h2>
          <div className="flex items-center justify-between gap-4">
            <div className="h-32 w-32 rounded-full border-[14px] border-emerald-600 border-t-amber-500 border-r-sky-500 flex flex-col items-center justify-center shrink-0">
              <span className="text-xl font-extrabold text-[#2A1210]">{presentPct}%</span>
              <span className="text-[11px] text-[#6E5A58]">Present</span>
            </div>
            <div className="flex-1 space-y-2 text-xs">
              {[
                { label: 'Present', val: present, dot: 'bg-emerald-600' },
                { label: 'Late', val: late, dot: 'bg-amber-500' },
                { label: 'On-Leave', val: onLeave, dot: 'bg-sky-500' },
                { label: 'Absent', val: absent, dot: 'bg-red-500' },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-[#6E5A58]">
                    <span className={`h-2.5 w-2.5 rounded-full ${row.dot}`} />
                    {row.label}
                  </span>
                  <span className="font-bold text-[#2A1210]">{row.val}</span>
                </div>
              ))}
              <div className="pt-1.5 border-t border-[#EBDCCF] flex justify-between font-bold text-[#5E0A0D]">
                <span>Total</span>
                <span>{total}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Headcount Trend */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#EBDCCF] p-5 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-[#5E0A0D] flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-[#9E0B0F]" />
              Headcount Trend (Last 6 Months)
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-[#7A070A] text-white text-[11px] font-semibold">
              {total} Employees
            </span>
          </div>
          <svg viewBox="0 0 360 120" className="w-full h-36">
            <defs>
              <linearGradient id="hcFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#9E0B0F" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#9E0B0F" stopOpacity="0.02" />
              </linearGradient>
            </defs>
            <path
              d="M20,95 L85,82 L150,72 L215,62 L280,45 L340,22 L340,108 L20,108 Z"
              fill="url(#hcFill)"
            />
            <polyline
              fill="none"
              stroke="#7A070A"
              strokeWidth="2.5"
              points="20,95 85,82 150,72 215,62 280,45 340,22"
            />
            {[
              [20, 95, 'Jul'],
              [85, 82, 'Aug'],
              [150, 72, 'Sep'],
              [215, 62, 'Oct'],
              [280, 45, 'Nov'],
              [340, 22, 'Dec'],
            ].map(([cx, cy, lbl]) => (
              <g key={String(lbl)}>
                <circle cx={Number(cx)} cy={Number(cy)} r="4" fill="#fff" stroke="#7A070A" strokeWidth="2" />
                <text x={Number(cx)} y="118" textAnchor="middle" fontSize="10" fill="#6E5A58">
                  {lbl}
                </text>
              </g>
            ))}
          </svg>
        </div>

        {/* Active Tasks */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-[#EBDCCF] p-5 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-[#5E0A0D] flex items-center gap-2">
              <Layers className="h-4 w-4 text-[#9E0B0F]" />
              Active Tasks <span className="text-lg font-extrabold">{activeTasks}</span>
            </h2>
            <Link href="/tasks" className="text-[#7A070A] hover:translate-x-0.5 transition">
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="space-y-2 text-xs">
            {[
              { label: 'New', val: 6, dot: 'bg-slate-400' },
              { label: 'Assigned', val: 8, dot: 'bg-sky-500' },
              { label: 'In Progress', val: 14, dot: 'bg-amber-500' },
              { label: 'On Hold', val: 4, dot: 'bg-purple-500' },
              { label: 'Completed', val: 9, dot: 'bg-emerald-600' },
              { label: 'Rejected', val: 1, dot: 'bg-red-500' },
            ].map((t) => (
              <div key={t.label} className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-[#2A1210]">
                  <span className={`h-2.5 w-2.5 rounded-sm ${t.dot}`} />
                  {t.label}
                </span>
                <span className="font-bold text-[#2A1210]">{t.val}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Operational Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Today's Leaves */}
        <div className="bg-white rounded-2xl border border-[#EBDCCF] p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-[#5E0A0D]">Today&apos;s Leaves ({onLeave})</h2>
            <Link href="/leaves" className="text-[#7A070A]">
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="space-y-3">
            {SAMPLE_LEAVES.map((l) => (
              <div key={l.code} className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="h-8 w-8 rounded-full bg-[#F7EDE0] text-[#7A070A] text-xs font-bold flex items-center justify-center">
                    {l.initials}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#2A1210]">
                      {l.name} <span className="font-normal text-[#6E5A58]">({l.code})</span>
                    </p>
                    <p className="text-[11px] text-[#6E5A58]">{l.dept}</p>
                  </div>
                </div>
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${l.tone}`}>
                  {l.type}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Pending Approvals */}
        <div className="bg-white rounded-2xl border border-[#EBDCCF] p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-[#5E0A0D]">Pending Approvals ({pending})</h2>
            <Link href="/attendance" className="text-[#7A070A]">
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="space-y-2.5 text-xs">
            {[
              { label: 'Leave Requests', count: summary?.pendingLeaves ?? 5, href: '/leaves' },
              { label: 'Attendance Corrections', count: summary?.pendingCorrections ?? 3, href: '/attendance' },
              { label: 'Employee Onboarding', count: 2, href: '/employees' },
              { label: 'Payroll Changes', count: 1, href: '/payroll' },
              { label: 'Document Requests', count: 1, href: '/documents' },
            ].map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="flex items-center justify-between p-2 rounded-xl hover:bg-[#FCF8F2] transition"
              >
                <span className="font-medium text-[#2A1210]">{item.label}</span>
                <span className="px-2.5 py-0.5 rounded-full bg-red-50 text-[#9E0B0F] font-bold">
                  {item.count}
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* Company Announcements */}
        <div className="bg-white rounded-2xl border border-[#EBDCCF] p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-[#5E0A0D] flex items-center gap-2">
              <Megaphone className="h-4 w-4 text-[#9E0B0F]" />
              Company Announcements
            </h2>
            <Link href="/notifications" className="text-[#7A070A]">
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="space-y-2.5">
            {SAMPLE_ANNOUNCEMENTS.map((a) => (
              <div key={a.title} className={`rounded-xl border p-3 ${a.tone}`}>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-[#2A1210]">{a.title}</p>
                  <span className="text-[10px] text-[#6E5A58] shrink-0">{a.date}</span>
                </div>
                <p className="text-[11px] text-[#6E5A58] mt-1">{a.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
