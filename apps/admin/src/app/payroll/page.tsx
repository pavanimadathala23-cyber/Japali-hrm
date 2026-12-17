'use client';

import { useState } from 'react';
import { AdminShell } from '@/components/AdminShell';
import { apiRequest } from '@/lib/api';

export default function PayrollPage() {
  const [year, setYear] = useState(2026);
  const [month, setMonth] = useState(12);
  const [employeeId, setEmployeeId] = useState('');
  const [basicPay, setBasicPay] = useState(25000);
  const [hra, setHra] = useState(10000);
  const [allowances, setAllowances] = useState(5000);
  const [msg, setMsg] = useState<string | null>(null);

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
    setMsg(res.success ? `Payroll finalized for ${year}-${month}.` : (res.message ?? 'Failed'));
  }

  return (
    <AdminShell title="Payroll & PDF Salary Slips">
      {msg && (
        <div className="mb-4 rounded-lg bg-brand-100 border border-brand-200 px-4 py-3 text-sm text-brand-900">
          {msg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form
          onSubmit={saveStructure}
          className="bg-white rounded-xl border border-brand-200 p-6 shadow-sm space-y-4"
        >
          <h2 className="font-bold text-brand-900">Employee Salary Structure</h2>
          <input
            value={employeeId}
            onChange={(e) => setEmployeeId(e.target.value)}
            placeholder="Employee ID"
            className="w-full rounded-lg border border-brand-200 px-3 py-2 text-sm"
            required
          />
          <div className="grid grid-cols-3 gap-3">
            <input
              type="number"
              value={basicPay}
              onChange={(e) => setBasicPay(Number(e.target.value))}
              placeholder="Basic"
              className="rounded-lg border border-brand-200 px-3 py-2 text-sm"
            />
            <input
              type="number"
              value={hra}
              onChange={(e) => setHra(Number(e.target.value))}
              placeholder="HRA"
              className="rounded-lg border border-brand-200 px-3 py-2 text-sm"
            />
            <input
              type="number"
              value={allowances}
              onChange={(e) => setAllowances(Number(e.target.value))}
              placeholder="Allowances"
              className="rounded-lg border border-brand-200 px-3 py-2 text-sm"
            />
          </div>
          <button className="rounded-lg bg-brand-700 hover:bg-brand-900 text-white px-4 py-2 text-sm font-semibold">
            Save Structure
          </button>
        </form>

        <form
          onSubmit={runPayroll}
          className="bg-white rounded-xl border border-brand-200 p-6 shadow-sm space-y-4"
        >
          <h2 className="font-bold text-brand-900">Run Monthly Payroll &amp; Generate PDF Slips</h2>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="number"
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="rounded-lg border border-brand-200 px-3 py-2 text-sm"
            />
            <input
              type="number"
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
              min={1}
              max={12}
              className="rounded-lg border border-brand-200 px-3 py-2 text-sm"
            />
          </div>
          <button className="rounded-lg bg-brand-700 hover:bg-brand-900 text-white px-4 py-2 text-sm font-semibold">
            Finalize Monthly Payroll
          </button>
        </form>
      </div>
    </AdminShell>
  );
}
