'use client';

import { useEffect, useState } from 'react';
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

export default function AttendancePage() {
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

  return (
    <AdminShell title="Live Attendance Console & Corrections">
      {message && (
        <div className="mb-4 rounded-lg bg-brand-100 border border-brand-200 px-4 py-3 text-sm text-brand-900">
          {message}
        </div>
      )}

      <div className="flex items-center justify-between mb-4">
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="rounded-lg border border-brand-200 bg-white px-3 py-2 text-sm"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-brand-200 shadow-sm overflow-x-auto">
          <div className="px-4 py-3 border-b border-brand-200 font-bold text-brand-900 text-sm">
            Daily Attendance Grid ({date})
          </div>
          <table className="w-full text-left text-sm">
            <thead className="bg-brand-50 text-xs uppercase text-[#6E5A58]">
              <tr>
                <th className="px-4 py-2.5">Employee</th>
                <th className="px-4 py-2.5">Dept</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5">IP</th>
                <th className="px-4 py-2.5">Work Mins</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-100">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-[#6E5A58]">
                    No attendance records for {date}.
                  </td>
                </tr>
              ) : (
                rows.map((r) => (
                  <tr key={r.id}>
                    <td className="px-4 py-2.5 font-medium">
                      {r.employee.employeeCode} — {r.employee.firstName} {r.employee.lastName}
                    </td>
                    <td className="px-4 py-2.5">{r.employee.department.name}</td>
                    <td className="px-4 py-2.5">
                      <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-brand-100 text-brand-900">
                        {r.status}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-xs text-[#6E5A58]">{r.checkInIp ?? '—'}</td>
                    <td className="px-4 py-2.5">{r.totalWorkMinutes}m</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="bg-white rounded-xl border border-brand-200 p-4 shadow-sm space-y-3">
          <h2 className="font-bold text-brand-900 text-sm">Correction Approval Queue</h2>
          {corrections.length === 0 ? (
            <p className="text-xs text-[#6E5A58]">No correction requests.</p>
          ) : (
            corrections.map((c) => (
              <div key={c.id} className="rounded-lg border border-brand-200 p-3 space-y-2">
                <div className="flex justify-between text-xs font-semibold">
                  <span>
                    {c.employee.employeeCode} • {c.employee.firstName}
                  </span>
                  <span className="text-brand-700">{c.status}</span>
                </div>
                <p className="text-xs text-[#6E5A58]">{c.reason}</p>
                {c.status === 'PENDING' && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => void reviewCorrection(c.id, 'APPROVED')}
                      className="flex-1 rounded bg-emerald-600 text-white text-xs py-1.5 font-semibold"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => void reviewCorrection(c.id, 'REJECTED')}
                      className="flex-1 rounded bg-red-600 text-white text-xs py-1.5 font-semibold"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </AdminShell>
  );
}
