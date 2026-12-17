'use client';

import { useState } from 'react';
import { AdminShell } from '@/components/AdminShell';
import { apiRequest } from '@/lib/api';

export default function SettingsPage() {
  const [branchName, setBranchName] = useState('');
  const [branchCode, setBranchCode] = useState('');
  const [branchId, setBranchId] = useState('');
  const [cidr, setCidr] = useState('');
  const [ipLabel, setIpLabel] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  async function handleCreateBranch(e: React.FormEvent) {
    e.preventDefault();
    const res = await apiRequest<{ id: string }>('/api/v1/branches', {
      method: 'POST',
      body: JSON.stringify({ name: branchName, code: branchCode }),
    });
    if (res.success && res.data) {
      setBranchId(res.data.id);
      setStatusMsg(`Branch "${branchName}" created (ID: ${res.data.id}).`);
      setBranchName('');
      setBranchCode('');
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
    }
  }

  return (
    <AdminShell title="Company, Branches & Allowed Office IPs">
      {statusMsg && (
        <div className="mb-4 rounded-lg bg-brand-100 border border-brand-200 px-4 py-3 text-sm text-brand-900">
          {statusMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form
          onSubmit={handleCreateBranch}
          className="bg-white rounded-xl border border-brand-200 p-6 shadow-sm space-y-4"
        >
          <h2 className="text-base font-bold text-brand-900">Create Branch</h2>
          <input
            type="text"
            value={branchName}
            onChange={(e) => setBranchName(e.target.value)}
            placeholder="Branch Name (e.g. Hyderabad HQ)"
            className="w-full rounded-lg border border-brand-200 px-3 py-2 text-sm"
            required
          />
          <input
            type="text"
            value={branchCode}
            onChange={(e) => setBranchCode(e.target.value)}
            placeholder="Branch Code (e.g. HYD)"
            className="w-full rounded-lg border border-brand-200 px-3 py-2 text-sm uppercase"
            required
          />
          <button className="rounded-lg bg-brand-700 hover:bg-brand-900 px-4 py-2 text-sm font-semibold text-white transition">
            Save Branch
          </button>
        </form>

        <form
          onSubmit={handleAddIp}
          className="bg-white rounded-xl border border-brand-200 p-6 shadow-sm space-y-4"
        >
          <h2 className="text-base font-bold text-brand-900">Register Office IP / CIDR</h2>
          <input
            type="text"
            value={branchId}
            onChange={(e) => setBranchId(e.target.value)}
            placeholder="Branch ID"
            className="w-full rounded-lg border border-brand-200 px-3 py-2 text-sm"
            required
          />
          <input
            type="text"
            value={cidr}
            onChange={(e) => setCidr(e.target.value)}
            placeholder="Public IP or CIDR (e.g. 203.0.113.10/32)"
            className="w-full rounded-lg border border-brand-200 px-3 py-2 text-sm"
            required
          />
          <input
            type="text"
            value={ipLabel}
            onChange={(e) => setIpLabel(e.target.value)}
            placeholder="Network Label (e.g. Airtel Fiber Primary)"
            className="w-full rounded-lg border border-brand-200 px-3 py-2 text-sm"
            required
          />
          <button className="rounded-lg bg-brand-700 hover:bg-brand-900 px-4 py-2 text-sm font-semibold text-white transition">
            Add Allowed IP
          </button>
        </form>
      </div>
    </AdminShell>
  );
}
