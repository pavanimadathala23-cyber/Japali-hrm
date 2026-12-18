'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Users,
  CheckCircle2,
  Clock,
  CalendarDays,
  UserX,
  RefreshCw,
  ShieldCheck,
  MapPin,
  Download,
  UserPlus,
  FileSpreadsheet,
} from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import { apiRequest } from '@/lib/api';

interface TeamAttendanceRow {
  id: string;
  status: string;
  checkInAt: string | null;
  checkOutAt: string | null;
  checkInIp: string | null;
  lateMinutes: number;
  totalWorkMinutes: number;
  employee: {
    employeeCode: string;
    firstName: string;
    lastName: string;
    designation: string;
    department: { name: string };
    branch: { code: string };
  };
}

interface CorrectionRow {
  id: string;
  date: string;
  reason: string;
  status: string;
  employee: { employeeCode: string; firstName: string; lastName: string };
}

const SUB_TABS = ['Live Attendance', 'Attendance Records', 'Correction Approvals', 'Reports'] as const;

export default function AttendancePage() {
  const [activeTab, setActiveTab] = useState<(typeof SUB_TABS)[number]>('Live Attendance');
  const [rows, setRows] = useState<TeamAttendanceRow[]>([]);
  const [corrections, setCorrections] = useState<CorrectionRow[]>([]);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [message, setMessage] = useState<string | null>(null);

  async function loadData() {
    const [teamRes, corrRes] = await Promise.all([
      apiRequest<TeamAttendanceRow[]>(`/api/v1/attendance/team?date=${date}`),
      apiRequest<CorrectionRow[]>('/api/v1/attendance/corrections'),
    ]);
    if (teamRes.success && teamRes.data) setRows(teamRes.data);
    if (corrRes.success && corrRes.data) setCorrections(corrRes.data);
  }

  useEffect(() => {
    void loadData();
  }, [date]);

  async function reviewCorrection(id: string, status: 'APPROVED' | 'REJECTED') {
    const res = await apiRequest(`/api/v1/attendance/corrections/${id}/review`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    setMessage(res.success ? `Correction ${status.toLowerCase()}.` : (res.message ?? 'Action failed'));
    await loadData();
  }

  const pendingCorrections = corrections.filter((c) => c.status === 'PENDING');
  const presentCount = rows.filter((r) => r.status === 'PRESENT').length;
  const lateCount = rows.filter((r) => r.status === 'LATE').length;
  const onLeaveCount = rows.filter((r) => r.status === 'ON_LEAVE').length;
  const absentCount = rows.filter((r) => r.status === 'ABSENT').length;

  return (
    <AdminShell
      title="Attendance"
      subtitle="Live attendance, daily records and correction approval queue"
    >
      {message && (
        <div className="mb-4 rounded-xl bg-amber-50 border border-[#E5A922] px-4 py-3 text-sm text-[#5E0A0D]">
          {message}
        </div>
      )}

      {/* Sub-Tabs & Date Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EBDCCF] pb-3 mb-5">
        <div className="flex items-center gap-5 text-xs sm:text-sm font-semibold">
          {SUB_TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-2 -mb-3.5 transition flex items-center gap-1.5 ${
                activeTab === tab
                  ? 'text-[#7A070A] border-b-2 border-[#7A070A]'
                  : 'text-[#6E5A58] hover:text-[#2A1210]'
              }`}
            >
              <span>{tab}</span>
              {tab === 'Correction Approvals' && (
                <span className="px-2 py-0.5 rounded-full bg-[#9E0B0F] text-white text-[10px] font-bold">
                  {pendingCorrections.length}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="rounded-xl border border-[#EBDCCF] bg-white px-3 py-1.5 text-xs font-medium"
          />
          <Link
            href="/reports"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#EBDCCF] bg-white hover:bg-[#FCF8F2] px-3 py-1.5 text-xs font-semibold text-[#5E0A0D]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export</span>
          </Link>
        </div>
      </div>

      {/* 5 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mb-6">
        <div className="rounded-2xl bg-[#7A070A] text-white p-4 shadow-md flex items-center gap-3">
          <Users className="h-6 w-6 opacity-90" />
          <div>
            <p className="text-[11px] text-white/80">Total Records</p>
            <p className="text-2xl font-extrabold">{rows.length}</p>
          </div>
        </div>
        {[
          { label: 'Present', val: presentCount, icon: CheckCircle2, tone: 'text-emerald-600' },
          { label: 'Late', val: lateCount, icon: Clock, tone: 'text-amber-600' },
          { label: 'On-Leave', val: onLeaveCount, icon: CalendarDays, tone: 'text-sky-600' },
          { label: 'Absent', val: absentCount, icon: UserX, tone: 'text-red-600' },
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

      {/* Main 12-Col Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Live Attendance Table */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-[#EBDCCF] shadow-xs overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#EBDCCF] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <h2 className="text-sm font-bold text-[#5E0A0D]">Live Attendance – {date}</h2>
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                • Live
              </span>
            </div>
            <button
              onClick={() => void loadData()}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7A070A] hover:underline"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Refresh</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-[#FAF4EC] border-b border-[#EBDCCF] text-[11px] uppercase text-[#5E0A0D]">
                <tr>
                  <th className="px-4 py-3">Employee</th>
                  <th className="px-4 py-3">Dept / Designation</th>
                  <th className="px-4 py-3">Check-In</th>
                  <th className="px-4 py-3">Check-Out</th>
                  <th className="px-4 py-3">Work Mins</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3E8DC]">
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-[#6E5A58]">
                      No attendance punches recorded for {date}.
                    </td>
                  </tr>
                ) : (
                  rows.map((r) => (
                    <tr key={r.id} className="hover:bg-[#FCF8F2]">
                      <td className="px-4 py-3">
                        <p className="font-bold text-[#2A1210]">
                          {r.employee.firstName} {r.employee.lastName}
                        </p>
                        <p className="text-[11px] text-[#6E5A58]">{r.employee.employeeCode}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-xs font-medium">{r.employee.department.name}</p>
                        <p className="text-[11px] text-[#6E5A58]">{r.employee.designation}</p>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {r.checkInAt ? new Date(r.checkInAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {r.checkOutAt ? new Date(r.checkOutAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold">{r.totalWorkMinutes}m</td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                            r.status === 'PRESENT'
                              ? 'bg-emerald-100 text-emerald-800'
                              : r.status === 'LATE'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-red-100 text-red-800'
                          }`}
                        >
                          • {r.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Corrections + Quick Actions + Office IP */}
        <div className="lg:col-span-4 space-y-5">
          <div className="bg-white rounded-2xl border border-[#EBDCCF] p-5 shadow-xs space-y-3">
            <h2 className="text-sm font-bold text-[#5E0A0D]">
              Attendance Correction Approvals ({pendingCorrections.length})
            </h2>
            {corrections.length === 0 ? (
              <p className="text-xs text-[#6E5A58]">No correction requests in queue.</p>
            ) : (
              corrections.slice(0, 5).map((c) => (
                <div key={c.id} className="rounded-xl border border-[#EBDCCF] p-3 space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-[#2A1210]">
                      {c.employee.firstName} ({c.employee.employeeCode})
                    </span>
                    <span className="text-[10px] font-bold text-[#7A070A]">{c.status}</span>
                  </div>
                  <p className="text-[11px] text-[#6E5A58]">
                    {c.date.slice(0, 10)} • {c.reason}
                  </p>
                  {c.status === 'PENDING' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => void reviewCorrection(c.id, 'APPROVED')}
                        className="flex-1 rounded-lg bg-emerald-600 text-white text-xs py-1.5 font-semibold"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => void reviewCorrection(c.id, 'REJECTED')}
                        className="flex-1 rounded-lg bg-red-600 text-white text-xs py-1.5 font-semibold"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          <div className="bg-white rounded-2xl border border-[#EBDCCF] p-5 shadow-xs">
            <h2 className="text-sm font-bold text-[#5E0A0D] mb-3">Quick Actions</h2>
            <div className="grid grid-cols-2 gap-2.5 text-xs font-semibold">
              <Link
                href="/employees"
                className="rounded-xl bg-[#7A070A] text-white p-3 text-center flex flex-col items-center gap-1"
              >
                <UserPlus className="h-4 w-4" />
                <span>Onboard Staff</span>
              </Link>
              <Link
                href="/shifts-holidays"
                className="rounded-xl border border-[#EBDCCF] bg-[#FCF8F2] text-[#5E0A0D] p-3 text-center flex flex-col items-center gap-1"
              >
                <Clock className="h-4 w-4" />
                <span>Manage Shifts</span>
              </Link>
              <Link
                href="/settings"
                className="rounded-xl border border-[#EBDCCF] bg-[#FCF8F2] text-[#5E0A0D] p-3 text-center flex flex-col items-center gap-1"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>Office IPs</span>
              </Link>
              <Link
                href="/reports"
                className="rounded-xl border border-[#EBDCCF] bg-[#FCF8F2] text-[#5E0A0D] p-3 text-center flex flex-col items-center gap-1"
              >
                <FileSpreadsheet className="h-4 w-4" />
                <span>Download Report</span>
              </Link>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#EBDCCF] p-4 shadow-xs grid grid-cols-2 gap-3 text-xs">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-emerald-600 shrink-0" />
              <div>
                <p className="text-[10px] text-[#6E5A58]">Office IP Guard</p>
                <p className="font-bold text-[#2A1210]">Active (CIDR)</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-[#9E0B0F] shrink-0" />
              <div>
                <p className="text-[10px] text-[#6E5A58]">Branch</p>
                <p className="font-bold text-[#2A1210]">Japali HQ</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
