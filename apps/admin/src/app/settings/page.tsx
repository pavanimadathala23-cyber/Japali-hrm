'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Building2,
  ShieldCheck,
  Users,
  Cloud,
  Mail,
  Bell,
  Database,
  FileText,
  Sliders,
  Plus,
} from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import { apiRequest } from '@/lib/api';

interface AuditRow {
  id: string;
  action: string;
  entityType: string;
  ipAddress: string | null;
  createdAt: string;
  actor: { email: string } | null;
}

interface BranchRow {
  id: string;
  name: string;
  code: string;
  timezone: string;
  allowedIps: { id: string; cidr: string; label: string }[];
}

const SUB_TABS = [
  'Company Settings',
  'Branches & Office IPs',
  'Users & Roles',
  'Integrations',
  'System Logs',
] as const;

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<(typeof SUB_TABS)[number]>('Company Settings');
  const [branches, setBranches] = useState<BranchRow[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditRow[]>([]);
  const [branchName, setBranchName] = useState('');
  const [branchCode, setBranchCode] = useState('');
  const [branchId, setBranchId] = useState('');
  const [cidr, setCidr] = useState('');
  const [ipLabel, setIpLabel] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const [toggles, setToggles] = useState({
    ipAttendance: true,
    emailAlerts: true,
    pushFcm: true,
    leaveWorkflow: true,
    payrollModule: true,
    s3Encryption: true,
    otp2fa: true,
  });

  async function loadData() {
    const [bRes, aRes] = await Promise.all([
      apiRequest<BranchRow[]>('/api/v1/branches'),
      apiRequest<AuditRow[]>('/api/v1/audit-logs'),
    ]);
    if (bRes.success && bRes.data) {
      setBranches(bRes.data);
      if (bRes.data[0] && !branchId) setBranchId(bRes.data[0].id);
    }
    if (aRes.success && aRes.data) setAuditLogs(aRes.data);
  }

  useEffect(() => {
    void loadData();
  }, []);

  async function handleCreateBranch(e: React.FormEvent) {
    e.preventDefault();
    const res = await apiRequest<{ id: string }>('/api/v1/branches', {
      method: 'POST',
      body: JSON.stringify({ name: branchName, code: branchCode }),
    });
    if (res.success && res.data) {
      setBranchId(res.data.id);
      setStatusMsg(`Branch "${branchName}" created.`);
      setBranchName('');
      setBranchCode('');
      await loadData();
    } else {
      setStatusMsg(res.message ?? 'Failed to create branch');
    }
  }

  async function handleAddIp(e: React.FormEvent) {
    e.preventDefault();
    const res = await apiRequest(`/api/v1/branches/${branchId}/ips`, {
      method: 'POST',
      body: JSON.stringify({ cidr, label: ipLabel }),
    });
    setStatusMsg(res.success ? `Added allowed IP ${cidr}` : (res.message ?? 'Failed to add IP'));
    if (res.success) {
      setCidr('');
      setIpLabel('');
      await loadData();
    }
  }

  return (
    <AdminShell
      title="Settings & Master Data"
      subtitle="Configure company, users, roles, permissions and HRMS master data"
    >
      {statusMsg && (
        <div className="mb-4 rounded-xl bg-amber-50 border border-[#E5A922] px-4 py-3 text-sm text-[#5E0A0D]">
          {statusMsg}
        </div>
      )}

      {/* Sub-Tabs */}
      <div className="flex flex-wrap gap-5 border-b border-[#EBDCCF] pb-3 mb-5 text-xs sm:text-sm font-semibold">
        {SUB_TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`pb-2 -mb-3.5 transition ${
              activeTab === tab
                ? 'text-[#7A070A] border-b-2 border-[#7A070A]'
                : 'text-[#6E5A58] hover:text-[#2A1210]'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Top Row: Company Profile + Quick Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-6">
        <div className="lg:col-span-6 bg-white rounded-2xl border border-[#EBDCCF] p-5 shadow-xs flex items-center gap-4">
          <div className="h-20 w-20 rounded-2xl bg-[#FCF8F2] border border-[#EBDCCF] p-2 shrink-0 flex items-center justify-center">
            <img src="/japali-logo.png" alt="Japali" className="h-full w-full object-contain" />
          </div>
          <div className="space-y-1">
            <h2 className="text-base font-extrabold text-[#5E0A0D]">Japali</h2>
            <p className="text-xs text-[#6E5A58]">Code: JAPALI • Timezone: Asia/Kolkata (GMT+05:30)</p>
            <span className="inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800">
              • Active
            </span>
          </div>
        </div>

        <div className="lg:col-span-6 bg-white rounded-2xl border border-[#EBDCCF] p-5 shadow-xs">
          <h2 className="text-sm font-bold text-[#5E0A0D] mb-3 flex items-center gap-2">
            <Sliders className="h-4 w-4 text-[#9E0B0F]" />
            Quick Settings
          </h2>
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            {(
              [
                ['ipAttendance', 'Office IP Attendance'],
                ['emailAlerts', 'Email Notifications'],
                ['pushFcm', 'Push Notifications (FCM)'],
                ['leaveWorkflow', 'Leave Approval Workflow'],
                ['payrollModule', 'Payroll Module'],
                ['s3Encryption', 'AWS S3 Encryption'],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="flex items-center justify-between bg-[#FCF8F2] rounded-xl px-3 py-2 border border-[#EBDCCF] cursor-pointer">
                <span className="font-medium">{label}</span>
                <input
                  type="checkbox"
                  checked={toggles[key]}
                  onChange={() => setToggles((p) => ({ ...p, [key]: !p[key] }))}
                  className="accent-emerald-600"
                />
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Middle Row: Branches & Office IPs + Integrations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-6">
        <form
          onSubmit={handleCreateBranch}
          className="lg:col-span-4 bg-white rounded-2xl border border-[#EBDCCF] p-5 shadow-xs space-y-3"
        >
          <h2 className="text-sm font-bold text-[#5E0A0D] flex items-center gap-2">
            <Building2 className="h-4 w-4 text-[#9E0B0F]" />
            Create Branch
          </h2>
          <input
            type="text"
            value={branchName}
            onChange={(e) => setBranchName(e.target.value)}
            placeholder="Branch Name (e.g. Hyderabad HQ)"
            className="w-full rounded-xl border border-[#EBDCCF] px-3 py-2 text-sm"
            required
          />
          <input
            type="text"
            value={branchCode}
            onChange={(e) => setBranchCode(e.target.value)}
            placeholder="Branch Code (e.g. HYD)"
            className="w-full rounded-xl border border-[#EBDCCF] px-3 py-2 text-sm uppercase"
            required
          />
          <button className="w-full rounded-xl bg-[#7A070A] hover:bg-[#5E0A0D] py-2 text-sm font-semibold text-white">
            Save Branch
          </button>
        </form>

        <form
          onSubmit={handleAddIp}
          className="lg:col-span-4 bg-white rounded-2xl border border-[#EBDCCF] p-5 shadow-xs space-y-3"
        >
          <h2 className="text-sm font-bold text-[#5E0A0D] flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#9E0B0F]" />
            Register Office IP / CIDR
          </h2>
          <select
            value={branchId}
            onChange={(e) => setBranchId(e.target.value)}
            className="w-full rounded-xl border border-[#EBDCCF] px-3 py-2 text-sm"
            required
          >
            <option value="">Select Branch</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name} ({b.code})
              </option>
            ))}
          </select>
          <input
            type="text"
            value={cidr}
            onChange={(e) => setCidr(e.target.value)}
            placeholder="Public IP or CIDR (e.g. 203.0.113.10/32)"
            className="w-full rounded-xl border border-[#EBDCCF] px-3 py-2 text-sm"
            required
          />
          <input
            type="text"
            value={ipLabel}
            onChange={(e) => setIpLabel(e.target.value)}
            placeholder="Label (e.g. HQ Fiber Primary)"
            className="w-full rounded-xl border border-[#EBDCCF] px-3 py-2 text-sm"
            required
          />
          <button className="w-full rounded-xl bg-[#7A070A] hover:bg-[#5E0A0D] py-2 text-sm font-semibold text-white flex items-center justify-center gap-1.5">
            <Plus className="h-4 w-4" />
            <span>Add Allowed IP</span>
          </button>
        </form>

        <div className="lg:col-span-4 bg-white rounded-2xl border border-[#EBDCCF] p-5 shadow-xs space-y-3">
          <h2 className="text-sm font-bold text-[#5E0A0D]">Integrations &amp; Infrastructure</h2>
          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between rounded-xl border border-[#EBDCCF] bg-[#FCF8F2] p-3">
              <span className="flex items-center gap-2 font-semibold">
                <Cloud className="h-4 w-4 text-amber-600" />
                AWS S3 Document Storage
              </span>
              <span className="text-emerald-700 font-bold">Ready</span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-[#EBDCCF] bg-[#FCF8F2] p-3">
              <span className="flex items-center gap-2 font-semibold">
                <Mail className="h-4 w-4 text-sky-600" />
                Email (SMTP)
              </span>
              <span className="text-emerald-700 font-bold">Ready</span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-[#EBDCCF] bg-[#FCF8F2] p-3">
              <span className="flex items-center gap-2 font-semibold">
                <Bell className="h-4 w-4 text-amber-500" />
                Firebase FCM Push
              </span>
              <span className="text-emerald-700 font-bold">Ready</span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-[#EBDCCF] bg-[#FCF8F2] p-3">
              <span className="flex items-center gap-2 font-semibold">
                <Database className="h-4 w-4 text-emerald-600" />
                Supabase PostgreSQL
              </span>
              <span className="text-emerald-700 font-bold">Connected</span>
            </div>
          </div>
        </div>
      </div>

      {/* Access & Permissions + Immutable Audit Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#EBDCCF] shadow-xs overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#EBDCCF] font-bold text-sm text-[#5E0A0D] flex items-center gap-2">
            <Users className="h-4 w-4 text-[#9E0B0F]" />
            <span>Access &amp; Permissions (6 Roles)</span>
          </div>
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF4EC] border-b border-[#EBDCCF] text-[#5E0A0D]">
              <tr>
                <th className="px-4 py-2.5">Role</th>
                <th className="px-4 py-2.5">Scope</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3E8DC]">
              {[
                ['SUPER_ADMIN', 'Full system governance, branches, IPs, payroll & audit logs'],
                ['ADMIN', 'Branches, employees, departments, announcements & reports'],
                ['HR_MANAGER', 'Onboarding, attendance, leaves, documents, appraisals & payroll'],
                ['DEPT_MANAGER', 'Department attendance, tasks, KPIs & leave approvals'],
                ['TEAM_LEADER', 'Team task assignment & daily progress review'],
                ['EMPLOYEE', 'IP-verified check-in/out, leaves, tasks & own payslips'],
              ].map(([role, desc]) => (
                <tr key={role}>
                  <td className="px-4 py-2 font-bold text-[#7A070A]">{role}</td>
                  <td className="px-4 py-2 text-[#6E5A58]">{desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#EBDCCF] shadow-xs overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#EBDCCF] font-bold text-sm text-[#5E0A0D] flex items-center justify-between">
            <span className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-[#9E0B0F]" />
              Immutable System Audit Logs ({auditLogs.length})
            </span>
            <Link href="/reports" className="text-xs text-[#7A070A] hover:underline">
              Export Reports →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF4EC] border-b border-[#EBDCCF] text-[#5E0A0D]">
                <tr>
                  <th className="px-4 py-2.5">Action</th>
                  <th className="px-4 py-2.5">Entity</th>
                  <th className="px-4 py-2.5">Actor</th>
                  <th className="px-4 py-2.5">IP</th>
                  <th className="px-4 py-2.5">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3E8DC]">
                {auditLogs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-6 text-center text-[#6E5A58]">
                      No audit logs loaded yet.
                    </td>
                  </tr>
                ) : (
                  auditLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="px-4 py-2.5 font-bold text-[#7A070A]">{log.action}</td>
                      <td className="px-4 py-2.5">{log.entityType}</td>
                      <td className="px-4 py-2.5">{log.actor?.email ?? 'System'}</td>
                      <td className="px-4 py-2.5 text-[#6E5A58]">{log.ipAddress ?? '—'}</td>
                      <td className="px-4 py-2.5 text-[#6E5A58]">{log.createdAt.slice(0, 19)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
