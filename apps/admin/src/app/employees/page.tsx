'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  UserPlus,
  Users,
  CheckCircle2,
  CalendarDays,
  UserX,
  Eye,
  Edit3,
  X,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import { apiRequest } from '@/lib/api';

interface EmployeeRow {
  id: string;
  employeeCode: string;
  firstName: string;
  lastName: string;
  designation: string;
  joiningDate: string;
  status: string;
  user: { email: string; role: { code: string } };
  department: { id: string; name: string };
  branch: { id: string; name: string; code: string };
}

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<EmployeeRow[]>([]);
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [message, setMessage] = useState<string | null>(null);

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    mobile: '',
    password: 'JapaliUser@2026!',
    roleCode: 'EMPLOYEE',
    branchId: '',
    departmentId: '',
    designation: '',
    joiningDate: new Date().toISOString().slice(0, 10),
  });

  async function loadEmployees() {
    const res = await apiRequest<EmployeeRow[]>('/api/v1/employees');
    if (res.success && res.data) {
      setEmployees(res.data);
    }
  }

  useEffect(() => {
    void loadEmployees();
  }, []);

  async function handleOnboard(e: React.FormEvent) {
    e.preventDefault();
    const parts = form.fullName.trim().split(/\s+/);
    const firstName = parts[0] || 'New';
    const lastName = parts.slice(1).join(' ') || 'Employee';

    const res = await apiRequest<EmployeeRow>('/api/v1/employees', {
      method: 'POST',
      body: JSON.stringify({
        email: form.email,
        mobile: form.mobile || undefined,
        password: form.password,
        roleCode: form.roleCode,
        branchId: form.branchId,
        departmentId: form.departmentId,
        firstName,
        lastName,
        designation: form.designation,
        joiningDate: form.joiningDate,
      }),
    });

    if (res.success && res.data) {
      setMessage(`Onboarded ${res.data.firstName} (${res.data.employeeCode})`);
      setDrawerOpen(false);
      setStep(1);
      await loadEmployees();
    } else {
      setMessage(res.message ?? 'Onboarding failed');
    }
  }

  const filtered = employees.filter((e) => {
    if (deptFilter !== 'ALL' && e.department.name !== deptFilter) return false;
    if (statusFilter !== 'ALL' && e.status !== statusFilter) return false;
    return true;
  });

  const activeCount = employees.filter((e) => e.status === 'ACTIVE').length;
  const probationCount = employees.filter((e) => e.status === 'PROBATION').length;
  const inactiveCount = employees.filter((e) => e.status === 'INACTIVE').length;

  return (
    <AdminShell
      title="Employees"
      subtitle="Employee Directory, Onboarding & Workforce Management"
    >
      {message && (
        <div className="mb-4 rounded-xl bg-amber-50 border border-[#E5A922] px-4 py-3 text-sm text-[#5E0A0D]">
          {message}
        </div>
      )}

      {/* 5 KPI Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mb-6">
        <div className="rounded-2xl bg-[#7A070A] text-white p-4 shadow-md flex items-center gap-3">
          <Users className="h-6 w-6 opacity-90" />
          <div>
            <p className="text-[11px] text-white/80">Total Employees</p>
            <p className="text-2xl font-extrabold">{employees.length}</p>
          </div>
        </div>
        {[
          { label: 'Active', val: activeCount, icon: CheckCircle2, tone: 'text-emerald-600' },
          { label: 'Onboarding', val: probationCount, icon: UserPlus, tone: 'text-amber-600' },
          { label: 'On Leave', val: 0, icon: CalendarDays, tone: 'text-sky-600' },
          { label: 'Inactive', val: inactiveCount, icon: UserX, tone: 'text-red-600' },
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

      {/* Directory Container */}
      <div className="bg-white rounded-2xl border border-[#EBDCCF] shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-[#EBDCCF] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-5 text-sm font-semibold">
            <span className="text-[#7A070A] border-b-2 border-[#7A070A] pb-1">
              Employee Directory
            </span>
            <span className="text-[#6E5A58]">Onboarding ({probationCount})</span>
            <span className="text-[#6E5A58]">Exit &amp; Separations</span>
          </div>

          <button
            onClick={() => setDrawerOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#7A070A] hover:bg-[#5E0A0D] px-4 py-2 text-xs sm:text-sm font-semibold text-white transition"
          >
            <UserPlus className="h-4 w-4" />
            <span>Add Employee</span>
          </button>
        </div>

        {/* Filters */}
        <div className="px-5 py-3 bg-[#FCF8F2] border-b border-[#EBDCCF] flex flex-wrap items-center gap-3 text-xs">
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="rounded-lg border border-[#EBDCCF] bg-white px-3 py-1.5"
          >
            <option value="ALL">All Departments</option>
            <option value="IT & Development">IT &amp; Development</option>
            <option value="Digital Marketing">Digital Marketing</option>
            <option value="Telecalling">Telecalling</option>
            <option value="HR & Administration">HR &amp; Administration</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-[#EBDCCF] bg-white px-3 py-1.5"
          >
            <option value="ALL">All Status</option>
            <option value="ACTIVE">Active</option>
            <option value="PROBATION">Probation</option>
            <option value="ON_NOTICE">On Notice</option>
            <option value="INACTIVE">Inactive</option>
          </select>

          <button
            onClick={() => {
              setDeptFilter('ALL');
              setStatusFilter('ALL');
            }}
            className="inline-flex items-center gap-1 text-[#7A070A] font-semibold hover:underline"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FAF4EC] border-b border-[#EBDCCF] text-xs uppercase text-[#5E0A0D]">
              <tr>
                <th className="px-4 py-3">Employee ID</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Designation</th>
                <th className="px-4 py-3">Joining Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3E8DC]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-[#6E5A58]">
                    No employees found. Sign in and click <strong>+ Add Employee</strong> to onboard.
                  </td>
                </tr>
              ) : (
                filtered.map((emp) => (
                  <tr key={emp.id} className="hover:bg-[#FCF8F2]">
                    <td className="px-4 py-3 font-bold text-[#7A070A]">{emp.employeeCode}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="h-7 w-7 rounded-full bg-[#F7EDE0] text-[#7A070A] text-xs font-bold flex items-center justify-center">
                          {emp.firstName[0]}
                          {emp.lastName[0]}
                        </div>
                        <div>
                          <p className="font-semibold text-[#2A1210]">
                            {emp.firstName} {emp.lastName}
                          </p>
                          <p className="text-[11px] text-[#6E5A58]">{emp.user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">{emp.department.name}</td>
                    <td className="px-4 py-3">{emp.designation}</td>
                    <td className="px-4 py-3 text-xs text-[#6E5A58]">
                      {emp.joiningDate.slice(0, 10)}
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                        • {emp.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/employees/${emp.id}`}
                          className="p-1.5 rounded-lg hover:bg-[#F7EDE0] text-[#7A070A]"
                          title="View Employee 360° Profile"
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                        <Link
                          href={`/employees/${emp.id}`}
                          className="p-1.5 rounded-lg hover:bg-[#F7EDE0] text-[#6E5A58]"
                          title="Edit Employee"
                        >
                          <Edit3 className="h-4 w-4" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Right-Hand 3-Step Onboarding Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex justify-end">
          <form
            onSubmit={handleOnboard}
            className="w-full max-w-md bg-white h-full shadow-2xl border-l border-[#EBDCCF] p-6 flex flex-col justify-between overflow-y-auto"
          >
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-[#EBDCCF] pb-3">
                <h2 className="text-base font-bold text-[#5E0A0D]">
                  Add New Employee (Onboarding)
                </h2>
                <button type="button" onClick={() => setDrawerOpen(false)}>
                  <X className="h-5 w-5 text-[#6E5A58]" />
                </button>
              </div>

              {/* 3-Step Indicator */}
              <div className="grid grid-cols-3 text-center text-[11px] font-semibold">
                {[
                  [1, 'Basic Info'],
                  [2, 'Employment'],
                  [3, 'Access & Review'],
                ].map(([num, lbl]) => (
                  <button
                    key={String(num)}
                    type="button"
                    onClick={() => setStep(Number(num) as 1 | 2 | 3)}
                    className="flex flex-col items-center gap-1"
                  >
                    <span
                      className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold ${
                        step === num
                          ? 'bg-[#7A070A] text-white'
                          : 'bg-[#F7EDE0] text-[#6E5A58]'
                      }`}
                    >
                      {num}
                    </span>
                    <span className={step === num ? 'text-[#7A070A]' : 'text-[#6E5A58]'}>
                      {lbl}
                    </span>
                  </button>
                ))}
              </div>

              {step === 1 && (
                <div className="space-y-3">
                  <input
                    placeholder="Full Name *"
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    className="w-full rounded-xl border border-[#EBDCCF] px-3.5 py-2.5 text-sm"
                    required
                  />
                  <input
                    type="email"
                    placeholder="Email Address *"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full rounded-xl border border-[#EBDCCF] px-3.5 py-2.5 text-sm"
                    required
                  />
                  <input
                    placeholder="10-digit Mobile"
                    value={form.mobile}
                    onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                    className="w-full rounded-xl border border-[#EBDCCF] px-3.5 py-2.5 text-sm"
                  />
                </div>
              )}

              {step === 2 && (
                <div className="space-y-3">
                  <input
                    placeholder="Branch ID *"
                    value={form.branchId}
                    onChange={(e) => setForm({ ...form, branchId: e.target.value })}
                    className="w-full rounded-xl border border-[#EBDCCF] px-3.5 py-2.5 text-sm"
                    required
                  />
                  <input
                    placeholder="Department ID *"
                    value={form.departmentId}
                    onChange={(e) => setForm({ ...form, departmentId: e.target.value })}
                    className="w-full rounded-xl border border-[#EBDCCF] px-3.5 py-2.5 text-sm"
                    required
                  />
                  <input
                    placeholder="Designation *"
                    value={form.designation}
                    onChange={(e) => setForm({ ...form, designation: e.target.value })}
                    className="w-full rounded-xl border border-[#EBDCCF] px-3.5 py-2.5 text-sm"
                    required
                  />
                  <input
                    type="date"
                    value={form.joiningDate}
                    onChange={(e) => setForm({ ...form, joiningDate: e.target.value })}
                    className="w-full rounded-xl border border-[#EBDCCF] px-3.5 py-2.5 text-sm"
                    required
                  />
                </div>
              )}

              {step === 3 && (
                <div className="space-y-3">
                  <select
                    value={form.roleCode}
                    onChange={(e) => setForm({ ...form, roleCode: e.target.value })}
                    className="w-full rounded-xl border border-[#EBDCCF] px-3.5 py-2.5 text-sm"
                  >
                    <option value="EMPLOYEE">Employee</option>
                    <option value="TEAM_LEADER">Team Leader</option>
                    <option value="DEPT_MANAGER">Department Manager</option>
                    <option value="HR_MANAGER">HR Manager</option>
                    <option value="ADMIN">Admin</option>
                  </select>
                  <input
                    type="password"
                    placeholder="Initial Password *"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    className="w-full rounded-xl border border-[#EBDCCF] px-3.5 py-2.5 text-sm"
                    required
                  />
                </div>
              )}

              <div className="rounded-xl bg-[#FAF2E8] border border-[#EBDCCF] p-3 text-center text-xs text-[#6E5A58]">
                Employee ID will be auto-generated as{' '}
                <span className="font-bold text-[#7A070A]">JPL-XXXX</span>
              </div>
            </div>

            <div className="pt-4 border-t border-[#EBDCCF] flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => (step === 1 ? setDrawerOpen(false) : setStep((step - 1) as 1 | 2))}
                className="flex-1 rounded-xl border border-[#EBDCCF] py-2.5 text-sm font-semibold text-[#2A1210]"
              >
                {step === 1 ? 'Cancel' : 'Back'}
              </button>
              {step < 3 ? (
                <button
                  type="button"
                  onClick={() => setStep((step + 1) as 2 | 3)}
                  className="flex-1 rounded-xl bg-[#7A070A] py-2.5 text-sm font-semibold text-white flex items-center justify-center gap-1"
                >
                  <span>Next</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-[#7A070A] py-2.5 text-sm font-semibold text-white"
                >
                  Create Employee
                </button>
              )}
            </div>
          </form>
        </div>
      )}
    </AdminShell>
  );
}
