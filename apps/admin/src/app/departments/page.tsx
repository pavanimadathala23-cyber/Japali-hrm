'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Building2,
  Users,
  Layers,
  TrendingUp,
  Monitor,
  Megaphone,
  Headphones,
  UserCheck,
  BarChart3,
} from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import { apiRequest } from '@/lib/api';

interface DepartmentRow {
  id: string;
  name: string;
  type: string;
}

type DeptTab = 'overview' | 'telecalling' | 'marketing' | 'it';

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState<DepartmentRow[]>([]);
  const [tab, setTab] = useState<DeptTab>('overview');
  const [leadName, setLeadName] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [campaignName, setCampaignName] = useState('');
  const [clientName, setClientName] = useState('');
  const [ticketTitle, setTicketTitle] = useState('');
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      const res = await apiRequest<DepartmentRow[]>('/api/v1/departments');
      if (res.success && res.data) setDepartments(res.data);
    })();
  }, []);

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

  const displayDepts = departments.length
    ? departments
    : [
        { id: '1', name: 'IT & Development', type: 'IT_DEV' },
        { id: '2', name: 'Digital Marketing', type: 'DIGITAL_MARKETING' },
        { id: '3', name: 'Telecalling', type: 'TELECALLING' },
        { id: '4', name: 'HR & Administration', type: 'HR_ADMIN' },
      ];

  return (
    <AdminShell
      title="Departments"
      subtitle="Manage departments, teams, reporting structure and operational workspaces"
    >
      {msg && (
        <div className="mb-4 rounded-xl bg-amber-50 border border-[#E5A922] px-4 py-3 text-sm text-[#5E0A0D]">
          {msg}
        </div>
      )}

      {/* Sub-Tabs */}
      <div className="flex flex-wrap gap-5 border-b border-[#EBDCCF] pb-3 mb-5 text-xs sm:text-sm font-semibold">
        {(
          [
            ['overview', 'Department Overview'],
            ['telecalling', 'Telecalling Ops'],
            ['marketing', 'Digital Marketing Ops'],
            ['it', 'IT & Development Ops'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`pb-2 -mb-3.5 transition ${
              tab === key
                ? 'text-[#7A070A] border-b-2 border-[#7A070A]'
                : 'text-[#6E5A58] hover:text-[#2A1210]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* 5 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mb-6">
        <div className="rounded-2xl bg-[#7A070A] text-white p-4 shadow-md flex items-center gap-3">
          <Building2 className="h-6 w-6 opacity-90" />
          <div>
            <p className="text-[11px] text-white/80">Total Departments</p>
            <p className="text-2xl font-extrabold">{displayDepts.length}</p>
          </div>
        </div>
        {[
          { label: 'Core Workspaces', val: 3, icon: Layers, tone: 'text-amber-600' },
          { label: 'Department Heads', val: displayDepts.length, icon: UserCheck, tone: 'text-sky-600' },
          { label: 'Active Status', val: '100%', icon: Users, tone: 'text-emerald-600' },
          { label: 'KPI Tracking', val: 'Live', icon: TrendingUp, tone: 'text-purple-600' },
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

      {tab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-8 bg-white rounded-2xl border border-[#EBDCCF] p-5 shadow-xs">
            <h2 className="text-sm font-bold text-[#5E0A0D] mb-4">
              Departments ({displayDepts.length})
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {displayDepts.map((d) => {
                const Icon =
                  d.type === 'IT_DEV'
                    ? Monitor
                    : d.type === 'DIGITAL_MARKETING'
                      ? Megaphone
                      : d.type === 'TELECALLING'
                        ? Headphones
                        : Users;
                return (
                  <div
                    key={d.id}
                    className="rounded-2xl border border-[#EBDCCF] bg-[#FCF8F2] p-4 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-white border border-[#EBDCCF] text-[#7A070A] flex items-center justify-center">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#2A1210]">{d.name}</p>
                        <p className="text-[11px] text-emerald-700 font-semibold">• Active</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-4 bg-white rounded-2xl border border-[#EBDCCF] p-5 shadow-xs space-y-3">
            <h2 className="text-sm font-bold text-[#5E0A0D]">Quick Actions</h2>
            <div className="grid grid-cols-2 gap-2.5 text-xs font-semibold">
              <button
                onClick={() => setTab('telecalling')}
                className="rounded-xl bg-red-50 border border-red-200 p-3 text-center text-[#7A070A]"
              >
                Telecalling Leads
              </button>
              <button
                onClick={() => setTab('marketing')}
                className="rounded-xl bg-purple-50 border border-purple-200 p-3 text-center text-purple-900"
              >
                Marketing Campaigns
              </button>
              <button
                onClick={() => setTab('it')}
                className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-center text-emerald-900"
              >
                IT Tickets &amp; Deploys
              </button>
              <Link
                href="/reports"
                className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-center text-amber-900 flex items-center justify-center gap-1"
              >
                <BarChart3 className="h-3.5 w-3.5" />
                <span>Dept Reports</span>
              </Link>
            </div>
          </div>
        </div>
      )}

      {tab === 'telecalling' && (
        <form onSubmit={addLead} className="bg-white rounded-2xl border border-[#EBDCCF] p-6 shadow-xs space-y-4 max-w-lg">
          <h2 className="font-bold text-[#5E0A0D]">Telecalling — Add Lead</h2>
          <input
            value={leadName}
            onChange={(e) => setLeadName(e.target.value)}
            placeholder="Lead Name"
            className="w-full rounded-xl border border-[#EBDCCF] px-3 py-2 text-sm"
            required
          />
          <input
            value={leadPhone}
            onChange={(e) => setLeadPhone(e.target.value)}
            placeholder="Phone Number"
            className="w-full rounded-xl border border-[#EBDCCF] px-3 py-2 text-sm"
            required
          />
          <button className="rounded-xl bg-[#7A070A] text-white px-5 py-2 text-sm font-semibold">
            Save Lead
          </button>
        </form>
      )}

      {tab === 'marketing' && (
        <form onSubmit={addCampaign} className="bg-white rounded-2xl border border-[#EBDCCF] p-6 shadow-xs space-y-4 max-w-lg">
          <h2 className="font-bold text-[#5E0A0D]">Digital Marketing — New Campaign</h2>
          <input
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            placeholder="Client Name"
            className="w-full rounded-xl border border-[#EBDCCF] px-3 py-2 text-sm"
            required
          />
          <input
            value={campaignName}
            onChange={(e) => setCampaignName(e.target.value)}
            placeholder="Campaign Name"
            className="w-full rounded-xl border border-[#EBDCCF] px-3 py-2 text-sm"
            required
          />
          <button className="rounded-xl bg-[#7A070A] text-white px-5 py-2 text-sm font-semibold">
            Launch Campaign
          </button>
        </form>
      )}

      {tab === 'it' && (
        <form onSubmit={addTicket} className="bg-white rounded-2xl border border-[#EBDCCF] p-6 shadow-xs space-y-4 max-w-lg">
          <h2 className="font-bold text-[#5E0A0D]">IT &amp; Development — Log Bug / Support Ticket</h2>
          <input
            value={ticketTitle}
            onChange={(e) => setTicketTitle(e.target.value)}
            placeholder="Ticket Title"
            className="w-full rounded-xl border border-[#EBDCCF] px-3 py-2 text-sm"
            required
          />
          <button className="rounded-xl bg-[#7A070A] text-white px-5 py-2 text-sm font-semibold">
            Create Ticket
          </button>
        </form>
      )}
    </AdminShell>
  );
}
