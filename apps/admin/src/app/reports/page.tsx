'use client';

import { useState } from 'react';
import { BarChart3, Download, Users, CheckCircle2, CalendarDays, Target, Wallet } from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import { apiRequest, getAccessToken } from '@/lib/api';

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

const REPORT_TYPES = [
  'ATTENDANCE',
  'WORKING_HOURS',
  'LATE_ARRIVALS',
  'LEAVE',
  'OVERTIME',
  'TASKS',
  'PERFORMANCE',
  'PAYROLL',
] as const;

interface PreviewData {
  title: string;
  columns: string[];
  rows: (string | number)[][];
}

export default function ReportsPage() {
  const [type, setType] = useState<(typeof REPORT_TYPES)[number]>('ATTENDANCE');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [preview, setPreview] = useState<PreviewData | null>(null);

  async function loadPreview() {
    const params = new URLSearchParams({ type });
    if (from) params.set('from', from);
    if (to) params.set('to', to);
    const res = await apiRequest<PreviewData>(`/api/v1/reports/preview?${params.toString()}`);
    if (res.success && res.data) setPreview(res.data);
  }

  async function downloadFile(format: 'xlsx' | 'pdf') {
    const params = new URLSearchParams({ type, format });
    if (from) params.set('from', from);
    if (to) params.set('to', to);

    const token = getAccessToken();
    const res = await fetch(`${API_BASE}/api/v1/reports/export?${params.toString()}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      credentials: 'include',
    });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `japali-${type.toLowerCase()}.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <AdminShell
      title="Reports & Analytics"
      subtitle="Comprehensive HR, attendance, leave, performance, payroll and operational reports"
    >
      {/* 5 KPI Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mb-6">
        <div className="rounded-2xl bg-[#7A070A] text-white p-4 shadow-md flex items-center gap-3">
          <Users className="h-6 w-6 opacity-90" />
          <div>
            <p className="text-[11px] text-white/80">Report Modules</p>
            <p className="text-2xl font-extrabold">{REPORT_TYPES.length}</p>
          </div>
        </div>
        {[
          { label: 'Excel Export', val: '.xlsx', icon: CheckCircle2, tone: 'text-emerald-600' },
          { label: 'PDF Export', val: '.pdf', icon: CalendarDays, tone: 'text-[#9E0B0F]' },
          { label: 'KPI Metrics', val: 'Live', icon: Target, tone: 'text-amber-600' },
          { label: 'Payroll Audit', val: 'Synced', icon: Wallet, tone: 'text-sky-600' },
        ].map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="rounded-2xl bg-white border border-[#EBDCCF] p-4 shadow-xs flex items-center gap-3">
              <Icon className={`h-6 w-6 ${c.tone}`} />
              <div>
                <p className="text-[11px] text-[#6E5A58]">{c.label}</p>
                <p className="text-xl font-extrabold text-[#5E0A0D]">{c.val}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Report Generator Bar */}
      <div className="bg-white rounded-2xl border border-[#EBDCCF] p-5 shadow-xs mb-6 flex flex-wrap gap-3 items-end">
        <div>
          <label className="block text-xs font-semibold text-[#5E0A0D] mb-1">Report Type</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as (typeof REPORT_TYPES)[number])}
            className="rounded-xl border border-[#EBDCCF] px-3 py-2 text-sm"
          >
            {REPORT_TYPES.map((rt) => (
              <option key={rt} value={rt}>
                {rt.replace('_', ' ')}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#5E0A0D] mb-1">From</label>
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="rounded-xl border border-[#EBDCCF] px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#5E0A0D] mb-1">To</label>
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="rounded-xl border border-[#EBDCCF] px-3 py-2 text-sm"
          />
        </div>

        <button
          onClick={() => void loadPreview()}
          className="inline-flex items-center gap-2 rounded-xl bg-[#7A070A] hover:bg-[#5E0A0D] text-white px-4 py-2 text-sm font-semibold"
        >
          <BarChart3 className="h-4 w-4" />
          <span>Preview</span>
        </button>

        <button
          onClick={() => void downloadFile('xlsx')}
          className="inline-flex items-center gap-2 rounded-xl border border-[#EBDCCF] bg-[#FCF8F2] hover:bg-white text-[#7A070A] px-4 py-2 text-sm font-semibold"
        >
          <Download className="h-4 w-4" />
          <span>Export Excel (.xlsx)</span>
        </button>

        <button
          onClick={() => void downloadFile('pdf')}
          className="inline-flex items-center gap-2 rounded-xl border border-[#EBDCCF] bg-[#FCF8F2] hover:bg-white text-[#7A070A] px-4 py-2 text-sm font-semibold"
        >
          <Download className="h-4 w-4" />
          <span>Export PDF</span>
        </button>
      </div>

      {/* Preview Table */}
      <div className="bg-white rounded-2xl border border-[#EBDCCF] shadow-xs overflow-x-auto">
        {!preview ? (
          <p className="p-8 text-center text-sm text-[#6E5A58]">
            Select a report type and click <strong>Preview</strong> or export directly to Excel/PDF.
          </p>
        ) : (
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-[#FAF4EC] border-b border-[#EBDCCF] text-[11px] uppercase text-[#5E0A0D]">
              <tr>
                {preview.columns.map((c) => (
                  <th key={c} className="px-4 py-3">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3E8DC]">
              {preview.rows.map((row, idx) => (
                <tr key={idx} className="hover:bg-[#FCF8F2]">
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="px-4 py-2.5">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </AdminShell>
  );
}
