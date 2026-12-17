'use client';

import { useEffect, useState } from 'react';
import { UserPlus, Search } from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import { apiRequest } from '@/lib/api';

interface EmployeeRow {
  id: string;
  employeeCode: string;
  firstName: string;
  lastName: string;
  designation: string;
  status: string;
  user: { email: string; role: { code: string } };
  department: { id: string; name: string };
  branch: { id: string; name: string; code: string };
}

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<EmployeeRow[]>([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const [form, setForm] = useState({
    email: '',
    password: 'JapaliUser@2026!',
    firstName: '',
    lastName: '',
    designation: '',
    branchId: '',
    departmentId: '',
    joiningDate: new Date().toISOString().slice(0, 10),
  });

  async function loadEmployees() {
    const q = search ? `?search=${encodeURIComponent(search)}` : '';
    const res = await apiRequest<EmployeeRow[]>(`/api/v1/employees${q}`);
    if (res.success && res.data) {
      setEmployees(res.data);
    }
  }

  useEffect(() => {
    void loadEmployees();
  }, []);

  async function handleOnboard(e: React.FormEvent) {
    e.preventDefault();
    const res = await apiRequest<EmployeeRow>('/api/v1/employees', {
      method: 'POST',
      body: JSON.stringify(form),
    });
    if (res.success && res.data) {
      setMessage(`Onboarded ${res.data.firstName} (${res.data.employeeCode})`);
      setShowModal(false);
      await loadEmployees();
    } else {
      setMessage(res.message ?? 'Onboarding failed');
    }
  }

  return (
    <AdminShell title="Employee Directory & Onboarding">
      {message && (
        <div className="mb-4 rounded-lg bg-brand-100 border border-brand-200 px-4 py-3 text-sm text-brand-900">
          {message}
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3 justify-between mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#6E5A58]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && void loadEmployees()}
            placeholder="Search by JPL ID, name, designation, or email..."
            className="w-full rounded-lg border border-brand-200 bg-white pl-9 pr-3 py-2 text-sm"
          />
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-brand-700 hover:bg-brand-900 px-4 py-2 text-sm font-semibold text-white transition"
        >
          <UserPlus className="h-4 w-4" />
          Onboard Employee
        </button>
      </div>

      <div className="bg-white rounded-xl border border-brand-200 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-brand-50 border-b border-brand-200 text-xs uppercase text-[#6E5A58]">
            <tr>
              <th className="px-4 py-3">Emp ID</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Department</th>
              <th className="px-4 py-3">Designation</th>
              <th className="px-4 py-3">Branch</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-100">
            {employees.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-[#6E5A58]">
                  No employees loaded. Sign in against the API to view or onboard employees.
                </td>
              </tr>
            ) : (
              employees.map((emp) => (
                <tr key={emp.id} className="hover:bg-brand-50/60">
                  <td className="px-4 py-3 font-semibold text-brand-700">{emp.employeeCode}</td>
                  <td className="px-4 py-3">
                    {emp.firstName} {emp.lastName}
                    <div className="text-xs text-[#6E5A58]">{emp.user.email}</div>
                  </td>
                  <td className="px-4 py-3">{emp.department.name}</td>
                  <td className="px-4 py-3">{emp.designation}</td>
                  <td className="px-4 py-3">{emp.branch.code}</td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                      {emp.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleOnboard}
            className="w-full max-w-lg rounded-2xl bg-white border border-brand-200 p-6 shadow-xl space-y-3"
          >
            <h2 className="text-lg font-bold text-brand-900">Onboard New Employee</h2>
            <div className="grid grid-cols-2 gap-3">
              <input
                placeholder="First Name"
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                className="rounded-lg border border-brand-200 px-3 py-2 text-sm"
                required
              />
              <input
                placeholder="Last Name"
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                className="rounded-lg border border-brand-200 px-3 py-2 text-sm"
                required
              />
            </div>
            <input
              type="email"
              placeholder="Work Email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-lg border border-brand-200 px-3 py-2 text-sm"
              required
            />
            <input
              placeholder="Designation"
              value={form.designation}
              onChange={(e) => setForm({ ...form, designation: e.target.value })}
              className="w-full rounded-lg border border-brand-200 px-3 py-2 text-sm"
              required
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                placeholder="Branch ID"
                value={form.branchId}
                onChange={(e) => setForm({ ...form, branchId: e.target.value })}
                className="rounded-lg border border-brand-200 px-3 py-2 text-sm"
                required
              />
              <input
                placeholder="Department ID"
                value={form.departmentId}
                onChange={(e) => setForm({ ...form, departmentId: e.target.value })}
                className="rounded-lg border border-brand-200 px-3 py-2 text-sm"
                required
              />
            </div>
            <input
              type="date"
              value={form.joiningDate}
              onChange={(e) => setForm({ ...form, joiningDate: e.target.value })}
              className="w-full rounded-lg border border-brand-200 px-3 py-2 text-sm"
              required
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-lg border border-brand-200 px-4 py-2 text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-brand-700 hover:bg-brand-900 px-4 py-2 text-sm font-semibold text-white"
              >
                Create Employee
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminShell>
  );
}
