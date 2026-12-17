'use client';

import { useState } from 'react';
import { AdminShell } from '@/components/AdminShell';
import { apiRequest } from '@/lib/api';

type DeptTab = 'telecalling' | 'marketing' | 'it';

export default function DepartmentsPage() {
  const [tab, setTab] = useState<DeptTab>('telecalling');
  const [leadName, setLeadName] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [campaignName, setCampaignName] = useState('');
  const [clientName, setClientName] = useState('');
  const [ticketTitle, setTicketTitle] = useState('');
  const [msg, setMsg] = useState<string | null>(null);

  async function addLead(e: React.FormEvent) {
    e.preventDefault();
    const res = await apiRequest('/api/v1/dept-ops/telecalling/leads', {
      method: 'POST',
      body: JSON.stringify({ name: leadName, phone: leadPhone }),
    });
    setMsg(res.success ? `Lead "${leadName}" added.` : (res.message ?? 'Failed'));
    if (res.success) {
      setLeadName('');
      setLeadPhone('');
    }
  }

  async function addCampaign(e: React.FormEvent) {
    e.preventDefault();
    const res = await apiRequest('/api/v1/dept-ops/marketing/campaigns', {
      method: 'POST',
      body: JSON.stringify({
        clientName,
        campaignName,
        channel: 'SEO',
        startDate: new Date().toISOString().slice(0, 10),
      }),
    });
    setMsg(res.success ? `Campaign "${campaignName}" created.` : (res.message ?? 'Failed'));
    if (res.success) {
      setClientName('');
      setCampaignName('');
    }
  }

  async function addTicket(e: React.FormEvent) {
    e.preventDefault();
    const res = await apiRequest('/api/v1/dept-ops/it/tickets', {
      method: 'POST',
      body: JSON.stringify({ title: ticketTitle, ticketType: 'BUG', severity: 'HIGH' }),
    });
    setMsg(res.success ? `IT Ticket "${ticketTitle}" logged.` : (res.message ?? 'Failed'));
    if (res.success) setTicketTitle('');
  }

  return (
    <AdminShell title="Department Operational Workspaces">
      {msg && (
        <div className="mb-4 rounded-lg bg-brand-100 border border-brand-200 px-4 py-3 text-sm text-brand-900">
          {msg}
        </div>
      )}

      <div className="flex gap-2 mb-6">
        {(
          [
            ['telecalling', 'Telecalling'],
            ['marketing', 'Digital Marketing'],
            ['it', 'IT & Development'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
              tab === key
                ? 'bg-brand-700 text-white'
                : 'bg-white border border-brand-200 text-brand-900 hover:bg-brand-100'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'telecalling' && (
        <form onSubmit={addLead} className="bg-white rounded-xl border border-brand-200 p-6 shadow-sm space-y-4 max-w-lg">
          <h2 className="font-bold text-brand-900">Telecalling — Add Lead</h2>
          <input
            value={leadName}
            onChange={(e) => setLeadName(e.target.value)}
            placeholder="Lead Name"
            className="w-full rounded-lg border border-brand-200 px-3 py-2 text-sm"
            required
          />
          <input
            value={leadPhone}
            onChange={(e) => setLeadPhone(e.target.value)}
            placeholder="Phone Number"
            className="w-full rounded-lg border border-brand-200 px-3 py-2 text-sm"
            required
          />
          <button className="rounded-lg bg-brand-700 text-white px-4 py-2 text-sm font-semibold">
            Save Lead
          </button>
        </form>
      )}

      {tab === 'marketing' && (
        <form onSubmit={addCampaign} className="bg-white rounded-xl border border-brand-200 p-6 shadow-sm space-y-4 max-w-lg">
          <h2 className="font-bold text-brand-900">Digital Marketing — New Campaign</h2>
          <input
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            placeholder="Client Name"
            className="w-full rounded-lg border border-brand-200 px-3 py-2 text-sm"
            required
          />
          <input
            value={campaignName}
            onChange={(e) => setCampaignName(e.target.value)}
            placeholder="Campaign Name"
            className="w-full rounded-lg border border-brand-200 px-3 py-2 text-sm"
            required
          />
          <button className="rounded-lg bg-brand-700 text-white px-4 py-2 text-sm font-semibold">
            Launch Campaign
          </button>
        </form>
      )}

      {tab === 'it' && (
        <form onSubmit={addTicket} className="bg-white rounded-xl border border-brand-200 p-6 shadow-sm space-y-4 max-w-lg">
          <h2 className="font-bold text-brand-900">IT &amp; Development — Log Bug / Support Ticket</h2>
          <input
            value={ticketTitle}
            onChange={(e) => setTicketTitle(e.target.value)}
            placeholder="Ticket Title"
            className="w-full rounded-lg border border-brand-200 px-3 py-2 text-sm"
            required
          />
          <button className="rounded-lg bg-brand-700 text-white px-4 py-2 text-sm font-semibold">
            Create Ticket
          </button>
        </form>
      )}
    </AdminShell>
  );
}
