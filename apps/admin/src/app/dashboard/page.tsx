import { AdminShell } from '@/components/AdminShell';

export default function DashboardPage() {
  const cards = [
    { label: 'Total Employees', value: '—', accent: 'border-brand-700' },
    { label: 'Present Today', value: '—', accent: 'border-emerald-600' },
    { label: 'Late Arrivals', value: '—', accent: 'border-brand-600' },
    { label: 'Pending Approvals', value: '—', accent: 'border-gold-500' },
  ];

  return (
    <AdminShell title="Admin Command Dashboard">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {cards.map((c) => (
          <div
            key={c.label}
            className={`bg-white rounded-xl border border-brand-200 border-l-4 ${c.accent} p-5 shadow-sm`}
          >
            <p className="text-xs font-medium text-[#6E5A58] uppercase tracking-wider">{c.label}</p>
            <p className="text-2xl font-bold text-brand-900 mt-2">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-brand-200 p-6 shadow-sm">
        <h2 className="text-base font-bold text-brand-900 mb-2">
          Japali Smart HRMS — Day 3 Foundation Ready
        </h2>
        <p className="text-sm text-[#6E5A58]">
          Use <strong>Settings &amp; IPs</strong> to configure branches and allowed office IP/CIDR ranges,
          and <strong>Shifts &amp; Holidays</strong> to define working hours, grace periods, and holidays.
        </p>
      </div>
    </AdminShell>
  );
}
