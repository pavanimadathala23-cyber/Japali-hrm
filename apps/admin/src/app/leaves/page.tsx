'use client';

import { useEffect, useState } from 'react';
import { AdminShell } from '@/components/AdminShell';
import { apiRequest } from '@/lib/api';

interface LeaveRow {
  id: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  totalDays: number;
  reason: string;
  status: string;
  employee: { employeeCode: string; firstName: string; lastName: string };
}

export default function LeavesPage() {
  const [leaves, setLeaves] = useState<LeaveRow[]>([]);
  const [leaveType, setLeaveType] = useState('CASUAL');
  const [annualLimit, setAnnualLimit] = useState(12);
  const [msg, setMsg] = useState<string | null>(null);

  async function loadLeaves() {
    const res = await apiRequest<LeaveRow[]>('/api/v1/leaves');
    if (res.success && res.data) setLeaves(res.data);
  }

  useEffect(() => {
    void loadLeaves();
  }, []);

  async function savePolicy(e: React.FormEvent) {
    e.preventDefault();
    const res = await apiRequest('/api/v1/leaves/policies', {
      method: 'POST',
      body: JSON.stringify({ leaveType, annualLimit: Number(annualLimit) }),
    });
    setMsg(res.success ? `Saved ${leaveType} policy (${annualLimit} days/yr).` : (res.message ?? 'Failed'));
  }

  async function reviewLeave(id: string, status: 'APPROVED' | 'REJECTED') {
    const res = await apiRequest(`/api/v1/leaves/${id}/review`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    setMsg(res.success ? `Leave ${status.toLowerCase()}.` : (res.message ?? 'Failed'));
    await loadLeaves();
  }

  return (
    <AdminShell title="Leave Policies & Approvals">
      {msg && (
        <div className="mb-4 rounded-lg bg-brand-100 border border-brand-200 px-4 py-3 text-sm text-brand-900">
          {msg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form
          onSubmit={savePolicy}
          className="bg-white rounded-xl border border-brand-200 p-5 shadow-sm space-y-3 h-fit"
        >
          <h2 className="font-bold text-brand-900 text-sm">Configure Leave Policy</h2>
          <select
            value={leaveType}
            onChange={(e) => setLeaveType(e.target.value)}
            className="w-full rounded-lg border border-brand-200 px-3 py-2 text-sm"
          >
            <option value="CASUAL">Casual Leave</option>
            <option value="SICK">Sick Leave</option>
            <option value="EARNED">Earned Leave</option>
            <option value="UNPAID">Unpaid Leave</option>
          </select>
          <input
            type="number"
            value={annualLimit}
            onChange={(e) => setAnnualLimit(Number(e.target.value))}
            min={0}
            max={365}
            className="w-full rounded-lg border border-brand-200 px-3 py-2 text-sm"
          />
          <button className="w-full rounded-lg bg-brand-700 hover:bg-brand-900 py-2 text-sm font-semibold text-white">
            Save Policy
          </button>
        </form>

        <div className="lg:col-span-2 bg-white rounded-xl border border-brand-200 p-5 shadow-sm space-y-3">
          <h2 className="font-bold text-brand-900 text-sm">Leave Approval Queue</h2>
          {leaves.length === 0 ? (
            <p className="text-sm text-[#6E5A58]">No leave requests yet.</p>
          ) : (
            leaves.map((l) => (
              <div key={l.id} className="rounded-lg border border-brand-200 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-brand-900">
                    {l.employee.employeeCode} — {l.employee.firstName} {l.employee.lastName} ({l.leaveType})
                  </p>
                  <p className="text-xs text-[#6E5A58]">
                    {l.startDate.slice(0, 10)} → {l.endDate.slice(0, 10)} ({l.totalDays} days) • {l.reason}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-brand-700">{l.status}</span>
                  {l.status === 'PENDING' && (
                    <>
                      <button
                        onClick={() => void reviewLeave(l.id, 'APPROVED')}
                        className="rounded bg-emerald-600 text-white text-xs px-3 py-1.5 font-semibold"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => void reviewLeave(l.id, 'REJECTED')}
                        className="rounded bg-red-600 text-white text-xs px-3 py-1.5 font-semibold"
                      >
                        Reject
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </AdminShell>
  );
}
