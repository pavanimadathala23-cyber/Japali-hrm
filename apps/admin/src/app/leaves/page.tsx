'use client';

import { useEffect, useState } from 'react';
import {
  Users,
  CheckCircle2,
  Clock,
  XCircle,
  CalendarDays,
  Plus,
} from 'lucide-react';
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

interface PolicyRow {
  id: string;
  leaveType: string;
  annualLimit: number;
  requiresDocumentAfterDays: number;
}

export default function LeavesPage() {
  const [leaves, setLeaves] = useState<LeaveRow[]>([]);
  const [policies, setPolicies] = useState<PolicyRow[]>([]);
  const [leaveType, setLeaveType] = useState('CASUAL');
  const [annualLimit, setAnnualLimit] = useState(12);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [msg, setMsg] = useState<string | null>(null);

  async function loadAll() {
    const [lRes, pRes] = await Promise.all([
      apiRequest<LeaveRow[]>('/api/v1/leaves'),
      apiRequest<PolicyRow[]>('/api/v1/leaves/policies'),
    ]);
    if (lRes.success && lRes.data) setLeaves(lRes.data);
    if (pRes.success && pRes.data) setPolicies(pRes.data);
  }

  useEffect(() => {
    void loadAll();
  }, []);

  async function savePolicy(e: React.FormEvent) {
    e.preventDefault();
    const res = await apiRequest('/api/v1/leaves/policies', {
      method: 'POST',
      body: JSON.stringify({ leaveType, annualLimit: Number(annualLimit) }),
    });
    setMsg(res.success ? `Saved ${leaveType} policy (${annualLimit} days/yr).` : (res.message ?? 'Failed'));
    await loadAll();
  }

  async function reviewLeave(id: string, status: 'APPROVED' | 'REJECTED') {
    const res = await apiRequest(`/api/v1/leaves/${id}/review`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    setMsg(res.success ? `Leave ${status.toLowerCase()}.` : (res.message ?? 'Failed'));
    await loadAll();
  }

  const approvedCount = leaves.filter((l) => l.status === 'APPROVED').length;
  const pendingLeaves = leaves.filter((l) => l.status === 'PENDING');
  const rejectedCount = leaves.filter((l) => l.status === 'REJECTED').length;
  const filteredLeaves = leaves.filter((l) =>
    statusFilter === 'ALL' ? true : l.status === statusFilter,
  );

  return (
    <AdminShell
      title="Leaves"
      subtitle="Manage leave policies, employee leave requests and approvals"
    >
      {msg && (
        <div className="mb-4 rounded-xl bg-amber-50 border border-[#E5A922] px-4 py-3 text-sm text-[#5E0A0D]">
          {msg}
        </div>
      )}

      {/* 5 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mb-6">
        <div className="rounded-2xl bg-[#7A070A] text-white p-4 shadow-md flex items-center gap-3">
          <Users className="h-6 w-6 opacity-90" />
          <div>
            <p className="text-[11px] text-white/80">Total Leave Requests</p>
            <p className="text-2xl font-extrabold">{leaves.length}</p>
          </div>
        </div>
        {[
          { label: 'Approved', val: approvedCount, icon: CheckCircle2, tone: 'text-emerald-600' },
          { label: 'Pending', val: pendingLeaves.length, icon: Clock, tone: 'text-amber-600' },
          { label: 'Rejected', val: rejectedCount, icon: XCircle, tone: 'text-red-600' },
          { label: 'Active Policies', val: policies.length, icon: CalendarDays, tone: 'text-sky-600' },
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

      {/* Top Row: Leave Policies + Configure Policy */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-6">
        <div className="lg:col-span-8 bg-white rounded-2xl border border-[#EBDCCF] shadow-xs overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#EBDCCF] font-bold text-sm text-[#5E0A0D]">
            Leave Policies
          </div>
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-[#FAF4EC] border-b border-[#EBDCCF] text-[11px] uppercase text-[#5E0A0D]">
              <tr>
                <th className="px-4 py-2.5">Leave Type</th>
                <th className="px-4 py-2.5">Allocation (Per Year)</th>
                <th className="px-4 py-2.5">Doc Required After</th>
                <th className="px-4 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3E8DC]">
              {policies.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-[#6E5A58]">
                    No leave policies configured yet.
                  </td>
                </tr>
              ) : (
                policies.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-2.5 font-bold text-[#7A070A]">{p.leaveType}</td>
                    <td className="px-4 py-2.5">{p.annualLimit} Days</td>
                    <td className="px-4 py-2.5">{p.requiresDocumentAfterDays} Days</td>
                    <td className="px-4 py-2.5">
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800">
                        • Active
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <form
          onSubmit={savePolicy}
          className="lg:col-span-4 bg-white rounded-2xl border border-[#EBDCCF] p-5 shadow-xs space-y-3"
        >
          <h2 className="text-sm font-bold text-[#5E0A0D] flex items-center gap-2">
            <Plus className="h-4 w-4 text-[#9E0B0F]" />
            Add / Update Policy
          </h2>
          <select
            value={leaveType}
            onChange={(e) => setLeaveType(e.target.value)}
            className="w-full rounded-xl border border-[#EBDCCF] px-3 py-2 text-sm"
          >
            <option value="CASUAL">Casual Leave (CL)</option>
            <option value="SICK">Sick Leave (SL)</option>
            <option value="EARNED">Earned Leave (EL)</option>
            <option value="UNPAID">Unpaid Leave (LWP)</option>
          </select>
          <input
            type="number"
            value={annualLimit}
            onChange={(e) => setAnnualLimit(Number(e.target.value))}
            min={0}
            max={365}
            className="w-full rounded-xl border border-[#EBDCCF] px-3 py-2 text-sm"
          />
          <button className="w-full rounded-xl bg-[#7A070A] hover:bg-[#5E0A0D] py-2.5 text-sm font-semibold text-white">
            Save Leave Policy
          </button>
        </form>
      </div>

      {/* Bottom Row: Leave Requests Table + Approval Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 bg-white rounded-2xl border border-[#EBDCCF] shadow-xs overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#EBDCCF] flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#5E0A0D]">
              Leave Requests ({filteredLeaves.length})
            </h2>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-[#EBDCCF] px-2.5 py-1 text-xs"
            >
              <option value="ALL">All Status</option>
              <option value="PENDING">Pending</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-[#FAF4EC] border-b border-[#EBDCCF] text-[11px] uppercase text-[#5E0A0D]">
                <tr>
                  <th className="px-4 py-2.5">Employee</th>
                  <th className="px-4 py-2.5">Type</th>
                  <th className="px-4 py-2.5">Dates</th>
                  <th className="px-4 py-2.5">Days</th>
                  <th className="px-4 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3E8DC]">
                {filteredLeaves.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-[#6E5A58]">
                      No leave requests found.
                    </td>
                  </tr>
                ) : (
                  filteredLeaves.map((l) => (
                    <tr key={l.id}>
                      <td className="px-4 py-2.5">
                        <p className="font-bold">
                          {l.employee.firstName} {l.employee.lastName}
                        </p>
                        <p className="text-[11px] text-[#6E5A58]">{l.employee.employeeCode}</p>
                      </td>
                      <td className="px-4 py-2.5 font-semibold">{l.leaveType}</td>
                      <td className="px-4 py-2.5 text-xs">
                        {l.startDate.slice(0, 10)} → {l.endDate.slice(0, 10)}
                      </td>
                      <td className="px-4 py-2.5">{l.totalDays}</td>
                      <td className="px-4 py-2.5">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                            l.status === 'APPROVED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : l.status === 'PENDING'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-red-100 text-red-800'
                          }`}
                        >
                          • {l.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white rounded-2xl border border-[#EBDCCF] p-5 shadow-xs space-y-3">
          <h2 className="text-sm font-bold text-[#5E0A0D]">
            Approval Queue ({pendingLeaves.length})
          </h2>
          {pendingLeaves.length === 0 ? (
            <p className="text-xs text-[#6E5A58]">All leave requests are reviewed.</p>
          ) : (
            pendingLeaves.map((l) => (
              <div key={l.id} className="rounded-xl border border-[#EBDCCF] p-3 space-y-2">
                <div className="flex justify-between text-xs font-bold">
                  <span>
                    {l.employee.firstName} ({l.employee.employeeCode})
                  </span>
                  <span className="text-[#7A070A]">{l.totalDays}d</span>
                </div>
                <p className="text-[11px] text-[#6E5A58]">
                  {l.leaveType} • {l.startDate.slice(0, 10)} → {l.endDate.slice(0, 10)}
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => void reviewLeave(l.id, 'APPROVED')}
                    className="flex-1 rounded-lg bg-emerald-600 text-white text-xs py-1.5 font-semibold"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => void reviewLeave(l.id, 'REJECTED')}
                    className="flex-1 rounded-lg bg-red-600 text-white text-xs py-1.5 font-semibold"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </AdminShell>
  );
}
