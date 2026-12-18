'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Briefcase,
  Building2,
  Mail,
  Phone,
  Calendar,
  Copy,
  Check,
  User,
  Clock,
} from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import { apiRequest } from '@/lib/api';

interface EmployeeDetail {
  id: string;
  employeeCode: string;
  firstName: string;
  lastName: string;
  designation: string;
  joiningDate: string;
  status: string;
  user: { email: string; mobile: string | null; role: { code: string; name: string } };
  branch: { name: string; code: string };
  department: { name: string };
  shift: { name: string; startTime: string; endTime: string } | null;
  reportingManager: { employeeCode: string; firstName: string; lastName: string } | null;
  history: { id: string; eventType: string; summary: string; createdAt: string }[];
}

const PROFILE_TABS = [
  'Overview',
  'Attendance',
  'Leaves',
  'Tasks & Projects',
  'Performance',
  'Payroll',
  'Documents',
  'History',
] as const;

export default function Employee360Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [emp, setEmp] = useState<EmployeeDetail | null>(null);
  const [activeTab, setActiveTab] = useState<(typeof PROFILE_TABS)[number]>('Overview');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    void (async () => {
      const res = await apiRequest<EmployeeDetail>(`/api/v1/employees/${id}`);
      if (res.success && res.data) setEmp(res.data);
    })();
  }, [id]);

  function copyCode(code: string) {
    void navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  const fullName = emp ? `${emp.firstName} ${emp.lastName}` : 'Employee Profile';
  const empCode = emp?.employeeCode ?? 'JPL-XXXX';

  return (
    <AdminShell
      title="Employee 360° Profile"
      subtitle="Complete employee information, history and activity timeline"
    >
      <div className="mb-4">
        <Link
          href="/employees"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7A070A] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Employees &gt; Employee Profile</span>
        </Link>
      </div>

      {/* Hero Profile Card */}
      <div className="bg-white rounded-2xl border border-[#EBDCCF] p-5 shadow-xs mb-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="h-20 w-20 rounded-2xl bg-[#F7EDE0] border border-[#EBDCCF] text-[#7A070A] text-2xl font-extrabold flex items-center justify-center shrink-0">
            {emp ? `${emp.firstName[0]}${emp.lastName[0]}` : 'JP'}
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-extrabold text-[#5E0A0D]">{fullName}</h2>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                • {emp?.status ?? 'ACTIVE'}
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs text-[#6E5A58]">
              <span>Employee ID:</span>
              <span className="font-bold text-[#2A1210]">{empCode}</span>
              <button
                onClick={() => copyCode(empCode)}
                className="text-[#7A070A]"
                title="Copy Employee ID"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              </button>
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#6E5A58] pt-1">
              <span className="inline-flex items-center gap-1">
                <Briefcase className="h-3.5 w-3.5 text-[#9E0B0F]" />
                {emp?.designation ?? '—'}
              </span>
              <span className="inline-flex items-center gap-1">
                <Building2 className="h-3.5 w-3.5 text-[#9E0B0F]" />
                {emp?.department.name ?? '—'}
              </span>
              <span className="inline-flex items-center gap-1">
                <Mail className="h-3.5 w-3.5 text-[#9E0B0F]" />
                {emp?.user.email ?? '—'}
              </span>
              <span className="inline-flex items-center gap-1">
                <Phone className="h-3.5 w-3.5 text-[#9E0B0F]" />
                {emp?.user.mobile ?? '—'}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-[#9E0B0F]" />
                Joined: {emp ? emp.joiningDate.slice(0, 10) : '—'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 8-Tab Switcher */}
      <div className="bg-white rounded-2xl border border-[#EBDCCF] p-1.5 shadow-xs mb-5 flex flex-wrap gap-1">
        {PROFILE_TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
              activeTab === tab
                ? 'bg-[#7A070A] text-white'
                : 'text-[#2A1210] hover:bg-[#FCF8F2]'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Overview 3-Column Grid */}
      {activeTab === 'Overview' || activeTab === 'History' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Basic Info */}
          <div className="bg-white rounded-2xl border border-[#EBDCCF] p-5 shadow-xs space-y-3">
            <h3 className="text-sm font-bold text-[#5E0A0D] flex items-center gap-2">
              <User className="h-4 w-4 text-[#9E0B0F]" />
              Basic Information
            </h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#6E5A58]">Full Name</span>
                <span className="font-semibold">{fullName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6E5A58]">Employee ID</span>
                <span className="font-semibold">{empCode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6E5A58]">Role</span>
                <span className="font-semibold">{emp?.user.role.name ?? 'Employee'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6E5A58]">Email</span>
                <span className="font-semibold">{emp?.user.email ?? '—'}</span>
              </div>
            </div>
          </div>

          {/* Work Info */}
          <div className="bg-white rounded-2xl border border-[#EBDCCF] p-5 shadow-xs space-y-3">
            <h3 className="text-sm font-bold text-[#5E0A0D] flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-[#9E0B0F]" />
              Work Information
            </h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#6E5A58]">Department</span>
                <span className="font-semibold">{emp?.department.name ?? '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6E5A58]">Branch</span>
                <span className="font-semibold">{emp?.branch.name ?? '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6E5A58]">Shift</span>
                <span className="font-semibold">
                  {emp?.shift ? `${emp.shift.name} (${emp.shift.startTime}–${emp.shift.endTime})` : '—'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6E5A58]">Reporting Manager</span>
                <span className="font-semibold">
                  {emp?.reportingManager
                    ? `${emp.reportingManager.firstName} (${emp.reportingManager.employeeCode})`
                    : '—'}
                </span>
              </div>
            </div>
          </div>

          {/* History Timeline */}
          <div className="bg-white rounded-2xl border border-[#EBDCCF] p-5 shadow-xs space-y-3">
            <h3 className="text-sm font-bold text-[#5E0A0D] flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#9E0B0F]" />
              Employment History Timeline
            </h3>
            {!emp?.history?.length ? (
              <p className="text-xs text-[#6E5A58]">No history events recorded yet.</p>
            ) : (
              <div className="space-y-3 border-l-2 border-[#EBDCCF] pl-4 ml-1">
                {emp.history.map((h) => (
                  <div key={h.id} className="relative">
                    <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-[#9E0B0F]" />
                    <p className="text-xs font-bold text-[#2A1210]">{h.eventType}</p>
                    <p className="text-[11px] text-[#6E5A58]">{h.summary}</p>
                    <p className="text-[10px] text-[#9E0B0F] mt-0.5">{h.createdAt.slice(0, 10)}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-[#EBDCCF] p-6 shadow-xs text-sm text-[#6E5A58]">
          <strong>{activeTab}</strong> records for <strong>{fullName}</strong> are accessible from
          the dedicated {activeTab} module.
        </div>
      )}
    </AdminShell>
  );
}
