'use client';

import { useEffect, useState } from 'react';
import { Clock, Users, CalendarDays, Plus, Trash2 } from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import { apiRequest } from '@/lib/api';

interface ShiftRow {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
  graceMinutes: number;
  breakMinutes: number;
  weeklyOffDays: number[];
}

interface HolidayRow {
  id: string;
  name: string;
  date: string;
  isOptional: boolean;
}

const WEEKDAYS = [
  [1, 'Mon'],
  [2, 'Tue'],
  [3, 'Wed'],
  [4, 'Thu'],
  [5, 'Fri'],
  [6, 'Sat'],
  [0, 'Sun'],
] as const;

export default function ShiftsHolidaysPage() {
  const [shifts, setShifts] = useState<ShiftRow[]>([]);
  const [holidays, setHolidays] = useState<HolidayRow[]>([]);
  const [shiftName, setShiftName] = useState('');
  const [startTime, setStartTime] = useState('09:30');
  const [endTime, setEndTime] = useState('18:30');
  const [graceMinutes, setGraceMinutes] = useState(15);
  const [breakMinutes, setBreakMinutes] = useState(60);
  const [workingDays, setWorkingDays] = useState<number[]>([1, 2, 3, 4, 5]);

  const [holidayName, setHolidayName] = useState('');
  const [holidayDate, setHolidayDate] = useState('');
  const [isOptional, setIsOptional] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function loadAll() {
    const [sRes, hRes] = await Promise.all([
      apiRequest<ShiftRow[]>('/api/v1/shifts'),
      apiRequest<HolidayRow[]>('/api/v1/holidays'),
    ]);
    if (sRes.success && sRes.data) setShifts(sRes.data);
    if (hRes.success && hRes.data) setHolidays(hRes.data);
  }

  useEffect(() => {
    void loadAll();
  }, []);

  function toggleDay(day: number) {
    setWorkingDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day],
    );
  }

  async function handleCreateShift(e: React.FormEvent) {
    e.preventDefault();
    const weeklyOffDays = [0, 1, 2, 3, 4, 5, 6].filter((d) => !workingDays.includes(d));
    const res = await apiRequest('/api/v1/shifts', {
      method: 'POST',
      body: JSON.stringify({
        name: shiftName,
        startTime,
        endTime,
        graceMinutes: Number(graceMinutes),
        breakMinutes: Number(breakMinutes),
        weeklyOffDays,
      }),
    });
    setFeedback(res.success ? `Shift "${shiftName}" created.` : (res.message ?? 'Failed'));
    if (res.success) {
      setShiftName('');
      await loadAll();
    }
  }

  async function handleCreateHoliday(e: React.FormEvent) {
    e.preventDefault();
    const res = await apiRequest('/api/v1/holidays', {
      method: 'POST',
      body: JSON.stringify({ name: holidayName, date: holidayDate, isOptional }),
    });
    setFeedback(res.success ? `Holiday "${holidayName}" added.` : (res.message ?? 'Failed'));
    if (res.success) {
      setHolidayName('');
      setHolidayDate('');
      await loadAll();
    }
  }

  async function deleteHoliday(id: string) {
    await apiRequest(`/api/v1/holidays/${id}`, { method: 'DELETE' });
    await loadAll();
  }

  return (
    <AdminShell
      title="Shifts & Holidays"
      subtitle="Manage work shifts, rosters and company holiday calendar"
    >
      {feedback && (
        <div className="mb-4 rounded-xl bg-amber-50 border border-[#E5A922] px-4 py-3 text-sm text-[#5E0A0D]">
          {feedback}
        </div>
      )}

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="rounded-2xl bg-[#7A070A] text-white p-4 shadow-md flex items-center gap-3">
          <Clock className="h-6 w-6 opacity-90" />
          <div>
            <p className="text-[11px] text-white/80">Total Shifts</p>
            <p className="text-2xl font-extrabold">{shifts.length}</p>
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-[#EBDCCF] p-4 shadow-xs flex items-center gap-3">
          <Users className="h-6 w-6 text-emerald-600" />
          <div>
            <p className="text-[11px] text-[#6E5A58]">Active Shifts</p>
            <p className="text-2xl font-extrabold text-[#5E0A0D]">{shifts.length}</p>
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-[#EBDCCF] p-4 shadow-xs flex items-center gap-3">
          <CalendarDays className="h-6 w-6 text-[#9E0B0F]" />
          <div>
            <p className="text-[11px] text-[#6E5A58]">Upcoming Holidays</p>
            <p className="text-2xl font-extrabold text-[#5E0A0D]">{holidays.length}</p>
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-[#EBDCCF] p-4 shadow-xs flex items-center gap-3">
          <CalendarDays className="h-6 w-6 text-amber-600" />
          <div>
            <p className="text-[11px] text-[#6E5A58]">Total Holidays</p>
            <p className="text-2xl font-extrabold text-[#5E0A0D]">{holidays.length}</p>
          </div>
        </div>
      </div>

      {/* Top Grid: Create Shift + Shift Summary + Add Holiday */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-6">
        <form
          onSubmit={handleCreateShift}
          className="lg:col-span-5 bg-white rounded-2xl border border-[#EBDCCF] p-5 shadow-xs space-y-4"
        >
          <h2 className="text-sm font-bold text-[#5E0A0D] flex items-center gap-2">
            <Plus className="h-4 w-4 text-[#9E0B0F]" />
            Create / Edit Shift
          </h2>
          <input
            type="text"
            value={shiftName}
            onChange={(e) => setShiftName(e.target.value)}
            placeholder="Shift Name (e.g. General Shift)"
            className="w-full rounded-xl border border-[#EBDCCF] px-3 py-2 text-sm"
            required
          />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-[#6E5A58] mb-1">Start Time</label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full rounded-xl border border-[#EBDCCF] px-3 py-2 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#6E5A58] mb-1">End Time</label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full rounded-xl border border-[#EBDCCF] px-3 py-2 text-sm"
                required
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-[#6E5A58] mb-1">Grace (mins)</label>
              <input
                type="number"
                value={graceMinutes}
                onChange={(e) => setGraceMinutes(Number(e.target.value))}
                className="w-full rounded-xl border border-[#EBDCCF] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#6E5A58] mb-1">Break (mins)</label>
              <input
                type="number"
                value={breakMinutes}
                onChange={(e) => setBreakMinutes(Number(e.target.value))}
                className="w-full rounded-xl border border-[#EBDCCF] px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <p className="text-[11px] text-[#6E5A58] mb-1.5">Working Days</p>
            <div className="flex flex-wrap gap-2">
              {WEEKDAYS.map(([num, lbl]) => (
                <label key={lbl} className="inline-flex items-center gap-1 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={workingDays.includes(num)}
                    onChange={() => toggleDay(num)}
                    className="accent-[#7A070A]"
                  />
                  <span>{lbl}</span>
                </label>
              ))}
            </div>
          </div>
          <button className="w-full rounded-xl bg-[#7A070A] hover:bg-[#5E0A0D] py-2.5 text-sm font-semibold text-white">
            Save Shift
          </button>
        </form>

        <div className="lg:col-span-3 bg-white rounded-2xl border border-[#EBDCCF] p-5 shadow-xs space-y-3">
          <h2 className="text-sm font-bold text-[#5E0A0D]">Shift Summary</h2>
          {shifts.length === 0 ? (
            <p className="text-xs text-[#6E5A58]">No shifts configured yet.</p>
          ) : (
            shifts.map((s) => (
              <div key={s.id} className="rounded-xl bg-[#FCF8F2] border border-[#EBDCCF] p-3">
                <p className="text-xs font-bold text-[#2A1210]">{s.name}</p>
                <p className="text-[11px] text-[#6E5A58]">
                  {s.startTime} – {s.endTime} • {s.graceMinutes}m grace
                </p>
              </div>
            ))
          )}
        </div>

        <form
          onSubmit={handleCreateHoliday}
          className="lg:col-span-4 bg-white rounded-2xl border border-[#EBDCCF] p-5 shadow-xs space-y-4"
        >
          <h2 className="text-sm font-bold text-[#5E0A0D]">Add Company Holiday</h2>
          <input
            type="text"
            value={holidayName}
            onChange={(e) => setHolidayName(e.target.value)}
            placeholder="Holiday Name (e.g. Republic Day)"
            className="w-full rounded-xl border border-[#EBDCCF] px-3 py-2 text-sm"
            required
          />
          <input
            type="date"
            value={holidayDate}
            onChange={(e) => setHolidayDate(e.target.value)}
            className="w-full rounded-xl border border-[#EBDCCF] px-3 py-2 text-sm"
            required
          />
          <label className="flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={isOptional}
              onChange={(e) => setIsOptional(e.target.checked)}
              className="accent-[#7A070A]"
            />
            <span>Optional / Restricted Holiday</span>
          </label>
          <button className="w-full rounded-xl bg-[#7A070A] hover:bg-[#5E0A0D] py-2.5 text-sm font-semibold text-white">
            Add Holiday
          </button>
        </form>
      </div>

      {/* Bottom Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl border border-[#EBDCCF] shadow-xs overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#EBDCCF] font-bold text-sm text-[#5E0A0D]">
            Configured Shifts
          </div>
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF4EC] border-b border-[#EBDCCF] text-[#5E0A0D]">
              <tr>
                <th className="px-4 py-2.5">Shift Name</th>
                <th className="px-4 py-2.5">Timings</th>
                <th className="px-4 py-2.5">Grace</th>
                <th className="px-4 py-2.5">Break</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3E8DC]">
              {shifts.map((s) => (
                <tr key={s.id}>
                  <td className="px-4 py-2.5 font-bold">{s.name}</td>
                  <td className="px-4 py-2.5">{s.startTime} – {s.endTime}</td>
                  <td className="px-4 py-2.5">{s.graceMinutes}m</td>
                  <td className="px-4 py-2.5">{s.breakMinutes}m</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-white rounded-2xl border border-[#EBDCCF] shadow-xs overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#EBDCCF] font-bold text-sm text-[#5E0A0D]">
            Holiday List ({holidays.length})
          </div>
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF4EC] border-b border-[#EBDCCF] text-[#5E0A0D]">
              <tr>
                <th className="px-4 py-2.5">Date</th>
                <th className="px-4 py-2.5">Holiday</th>
                <th className="px-4 py-2.5">Type</th>
                <th className="px-4 py-2.5">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3E8DC]">
              {holidays.map((h) => (
                <tr key={h.id}>
                  <td className="px-4 py-2.5">{h.date.slice(0, 10)}</td>
                  <td className="px-4 py-2.5 font-bold">{h.name}</td>
                  <td className="px-4 py-2.5">{h.isOptional ? 'Optional' : 'National/Company'}</td>
                  <td className="px-4 py-2.5">
                    <button
                      onClick={() => void deleteHoliday(h.id)}
                      className="text-red-600 hover:text-red-800"
                      title="Delete Holiday"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
