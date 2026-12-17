'use client';

import { useState } from 'react';
import { AdminShell } from '@/components/AdminShell';
import { apiRequest } from '@/lib/api';

export default function PerformancePage() {
  const [kpiName, setKpiName] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [targetValue, setTargetValue] = useState(50);
  const [unit, setUnit] = useState('calls/day');
  const [weightagePercent, setWeightagePercent] = useState(40);
  const [msg, setMsg] = useState<string | null>(null);

  async function saveKpi(e: React.FormEvent) {
    e.preventDefault();
    const res = await apiRequest('/api/v1/performance/kpis', {
      method: 'POST',
      body: JSON.stringify({
        departmentId,
        name: kpiName,
        targetValue: Number(targetValue),
        unit,
        weightagePercent: Number(weightagePercent),
      }),
    });
    setMsg(res.success ? `KPI "${kpiName}" configured.` : (res.message ?? 'Failed'));
    if (res.success) setKpiName('');
  }

  return (
    <AdminShell title="Performance, KPIs & Quarterly Appraisals">
      {msg && (
        <div className="mb-4 rounded-lg bg-brand-100 border border-brand-200 px-4 py-3 text-sm text-brand-900">
          {msg}
        </div>
      )}

      <form
        onSubmit={saveKpi}
        className="bg-white rounded-xl border border-brand-200 p-6 shadow-sm space-y-4 max-w-lg"
      >
        <h2 className="font-bold text-brand-900">Configure Department KPI</h2>
        <input
          value={departmentId}
          onChange={(e) => setDepartmentId(e.target.value)}
          placeholder="Department ID"
          className="w-full rounded-lg border border-brand-200 px-3 py-2 text-sm"
          required
        />
        <input
          value={kpiName}
          onChange={(e) => setKpiName(e.target.value)}
          placeholder="KPI Name (e.g. Monthly Conversions)"
          className="w-full rounded-lg border border-brand-200 px-3 py-2 text-sm"
          required
        />
        <div className="grid grid-cols-3 gap-3">
          <input
            type="number"
            value={targetValue}
            onChange={(e) => setTargetValue(Number(e.target.value))}
            placeholder="Target"
            className="rounded-lg border border-brand-200 px-3 py-2 text-sm"
          />
          <input
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            placeholder="Unit"
            className="rounded-lg border border-brand-200 px-3 py-2 text-sm"
          />
          <input
            type="number"
            value={weightagePercent}
            onChange={(e) => setWeightagePercent(Number(e.target.value))}
            placeholder="Weight %"
            className="rounded-lg border border-brand-200 px-3 py-2 text-sm"
          />
        </div>
        <button className="rounded-lg bg-brand-700 hover:bg-brand-900 text-white px-4 py-2 text-sm font-semibold">
          Save KPI
        </button>
      </form>
    </AdminShell>
  );
}
