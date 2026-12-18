'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Wallet,
  Users,
  CheckCircle2,
  Clock,
  XCircle,
  Play,
  Layers,
  FileText,
  Settings,
} from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import { apiRequest } from '@/lib/api';

interface PayrollRunRow {
  id: string;
  year: number;
  month: number;
  status: string;
  totalNetPay: number;
  finalizedAt: string | null;
}

const SUB_TABS = [
  'Payroll Overview',
  'Salary Structures',
  'Payroll Run',
  'Salary Slips',
  'Reports',
] as const;

export default function PayrollPage() {
  const [activeTab, setActiveTab] = useState<(typeof SUB_TABS)[number]>('Payroll Overview');
  const [runs, setRuns] = useState<PayrollRunRow[]>([]);
  const [year, setYear] = useState(2026);
  const [month, setMonth] = useState(12);
  const [employeeId, setEmployeeId] = useState('');
  const [basicPay, setBasicPay] = useState(25000);
  const [hra, setHra] = useState(10000);
  const [allowances, setAllowances] = useState(5000);
  const [msg, setMsg] = useState<string | null>(null);

  async function loadRuns() {
    const res = await apiRequest<PayrollRunRow[]>('/api/v1/payroll/runs');
    if (res.success && res.data) setRuns(res.data);
  }

  useEffect(() => {
    void loadRuns();
  }, []);

  async function saveStructure(e: React.FormEvent) {
    e.preventDefault();
    const res = await apiRequest('/api/v1/payroll/structures', {
      method: 'PUT',
      body: JSON.stringify({
        employeeId,
        basicPay: Number(basicPay),
        hra: Number(hra),
        allowances: Number(allowances),
      }),
    });
    setMsg(res.success ? 'Salary structure saved.' : (res.message ?? 'Failed'));
  }

  async function runPayroll(e: React.FormEvent) {
    e.preventDefault();
    const res = await apiRequest('/api/v1/payroll/run', {
      method: 'POST',
      body: JSON.stringify({ year: Number(year), month: Number(month) }),
    });
    setMsg(res.success ? `Payroll finalized for ${year}-${String(month).padStart(2, '0')}.` : (res.message ?? 'Failed'));
    await loadRuns();
  }

  const latestTotal = runs[0]?.totalNetPay ?? 0;

  return (
    <AdminShell
      title="Payroll"
      subtitle="Manage salary structures, run monthly payroll, and generate salary slips"
    >
      {msg && (
        <div className="mb-4 rounded-xl bg-amber-50 border border-[#E5A922] px-4 py-3 text-sm text-[#5E0A0D]">
          {msg}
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

      {/* 5 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mb-6">
        <div className="rounded-2xl bg-[#7A070A] text-white p-4 shadow-md flex items-center gap-3">
          <Wallet className="h-6 w-6 opacity-90" />
          <div>
            <p className="text-[11px] text-white/80">Latest Payroll</p>
            <p className="text-xl font-extrabold">₹{latestTotal.toLocaleString('en-IN')}</p>
          </div>
        </div>
        {[
          { label: 'Payroll Runs', val: runs.length, icon: Users, tone: 'text-emerald-600' },
          { label: 'Finalized', val: runs.filter((r) => r.status === 'FINALIZED').length, icon: CheckCircle2, tone: 'text-[#9E0B0F]' },
          { label: 'Pending', val: 0, icon: Clock, tone: 'text-amber-600' },
          { label: 'Failed', val: 0, icon: XCircle, tone: 'text-red-600' },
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

      {/* Middle Row: Run Payroll + Salary Structure + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-6">
        <form
          onSubmit={runPayroll}
          className="lg:col-span-4 bg-white rounded-2xl border border-[#EBDCCF] p-5 shadow-xs space-y-4"
        >
          <h2 className="text-sm font-bold text-[#5E0A0D]">Run Monthly Payroll</h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-[#6E5A58] mb-1">Year</label>
              <input
                type="number"
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="w-full rounded-xl border border-[#EBDCCF] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#6E5A58] mb-1">Month</label>
              <input
                type="number"
                value={month}
                onChange={(e) => setMonth(Number(e.target.value))}
                min={1}
                max={12}
                className="w-full rounded-xl border border-[#EBDCCF] px-3 py-2 text-sm"
              />
            </div>
          </div>
          <button className="w-full rounded-xl bg-[#7A070A] hover:bg-[#5E0A0D] py-2.5 text-sm font-semibold text-white flex items-center justify-center gap-2">
            <Play className="h-4 w-4" />
            <span>Run Payroll &amp; Generate PDF Slips</span>
          </button>
        </form>

        <form
          onSubmit={saveStructure}
          className="lg:col-span-5 bg-white rounded-2xl border border-[#EBDCCF] p-5 shadow-xs space-y-3"
        >
          <h2 className="text-sm font-bold text-[#5E0A0D]">Employee Salary Structure</h2>
          <input
            value={employeeId}
            onChange={(e) => setEmployeeId(e.target.value)}
            placeholder="Employee ID *"
            className="w-full rounded-xl border border-[#EBDCCF] px-3 py-2 text-sm"
            required
          />
          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[10px] text-[#6E5A58] mb-1">Basic (₹)</label>
              <input
                type="number"
                value={basicPay}
                onChange={(e) => setBasicPay(Number(e.target.value))}
                className="w-full rounded-xl border border-[#EBDCCF] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-[10px] text-[#6E5A58] mb-1">HRA (₹)</label>
              <input
                type="number"
                value={hra}
                onChange={(e) => setHra(Number(e.target.value))}
                className="w-full rounded-xl border border-[#EBDCCF] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-[10px] text-[#6E5A58] mb-1">Allowances (₹)</label>
              <input
                type="number"
                value={allowances}
                onChange={(e) => setAllowances(Number(e.target.value))}
                className="w-full rounded-xl border border-[#EBDCCF] px-3 py-2 text-sm"
              />
            </div>
          </div>
          <button className="w-full rounded-xl border border-[#7A070A] text-[#7A070A] hover:bg-[#FCF8F2] py-2 text-sm font-semibold">
            Save Structure
          </button>
        </form>

        <div className="lg:col-span-3 bg-white rounded-2xl border border-[#EBDCCF] p-5 shadow-xs space-y-3">
          <h2 className="text-sm font-bold text-[#5E0A0D]">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
            <Link
              href="/employees"
              className="rounded-xl bg-purple-50 border border-purple-200 p-3 flex flex-col items-center gap-1 text-purple-900"
            >
              <Layers className="h-4 w-4" />
              <span>Employees</span>
            </Link>
            <Link
              href="/documents"
              className="rounded-xl bg-sky-50 border border-sky-200 p-3 flex flex-col items-center gap-1 text-sky-900"
            >
              <FileText className="h-4 w-4" />
              <span>PDF Slips</span>
            </Link>
            <Link
              href="/reports"
              className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 flex flex-col items-center gap-1 text-emerald-900"
            >
              <Wallet className="h-4 w-4" />
              <span>Export</span>
            </Link>
            <Link
              href="/settings"
              className="rounded-xl bg-amber-50 border border-amber-200 p-3 flex flex-col items-center gap-1 text-amber-900"
            >
              <Settings className="h-4 w-4" />
              <span>Settings</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Payroll Runs Table */}
      <div className="bg-white rounded-2xl border border-[#EBDCCF] shadow-xs overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#EBDCCF] font-bold text-sm text-[#5E0A0D]">
          Payroll Runs History ({runs.length})
        </div>
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="bg-[#FAF4EC] border-b border-[#EBDCCF] text-[11px] uppercase text-[#5E0A0D]">
            <tr>
              <th className="px-4 py-2.5">Period</th>
              <th className="px-4 py-2.5">Total Net Pay</th>
              <th className="px-4 py-2.5">Status</th>
              <th className="px-4 py-2.5">Finalized At</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F3E8DC]">
            {runs.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-[#6E5A58]">
                  No payroll runs finalized yet.
                </td>
              </tr>
            ) : (
              runs.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-2.5 font-bold">
                    {r.year}-{String(r.month).padStart(2, '0')}
                  </td>
                  <td className="px-4 py-2.5 font-semibold">₹{r.totalNetPay.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-2.5">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800">
                      • {r.status}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-xs text-[#6E5A58]">
                    {r.finalizedAt ? r.finalizedAt.slice(0, 10) : '—'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
