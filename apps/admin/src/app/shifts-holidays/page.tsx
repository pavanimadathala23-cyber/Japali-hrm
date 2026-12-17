'use client';

import { useState } from 'react';
import { AdminShell } from '@/components/AdminShell';
import { apiRequest } from '@/lib/api';

export default function ShiftsHolidaysPage() {
  const [shiftName, setShiftName] = useState('');
  const [startTime, setStartTime] = useState('09:30');
  const [endTime, setEndTime] = useState('18:30');
  const [graceMinutes, setGraceMinutes] = useState(15);
  const [holidayName, setHolidayName] = useState('');
  const [holidayDate, setHolidayDate] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  async function handleCreateShift(e: React.FormEvent) {
    e.preventDefault();
    const res = await apiRequest('/api/v1/shifts', {
      method: 'POST',
      body: JSON.stringify({
        name: shiftName,
        startTime,
        endTime,
        graceMinutes: Number(graceMinutes),
      }),
    });
    setFeedback(res.success ? `Shift "${shiftName}" created.` : (res.message ?? 'Failed'));
    if (res.success) setShiftName('');
  }

  async function handleCreateHoliday(e: React.FormEvent) {
    e.preventDefault();
    const res = await apiRequest('/api/v1/holidays', {
      method: 'POST',
      body: JSON.stringify({ name: holidayName, date: holidayDate }),
    });
    setFeedback(res.success ? `Holiday "${holidayName}" added.` : (res.message ?? 'Failed'));
    if (res.success) {
      setHolidayName('');
      setHolidayDate('');
    }
  }

  return (
    <AdminShell title="Shifts & Holiday Calendar">
      {feedback && (
        <div className="mb-4 rounded-lg bg-brand-100 border border-brand-200 px-4 py-3 text-sm text-brand-900">
          {feedback}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form
          onSubmit={handleCreateShift}
          className="bg-white rounded-xl border border-brand-200 p-6 shadow-sm space-y-4"
        >
          <h2 className="text-base font-bold text-brand-900">Create Shift</h2>
          <input
            type="text"
            value={shiftName}
            onChange={(e) => setShiftName(e.target.value)}
            placeholder="Shift Name (e.g. General Shift)"
            className="w-full rounded-lg border border-brand-200 px-3 py-2 text-sm"
            required
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="rounded-lg border border-brand-200 px-3 py-2 text-sm"
              required
            />
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="rounded-lg border border-brand-200 px-3 py-2 text-sm"
              required
            />
          </div>
          <input
            type="number"
            value={graceMinutes}
            onChange={(e) => setGraceMinutes(Number(e.target.value))}
            min={0}
            max={120}
            placeholder="Grace Period (minutes)"
            className="w-full rounded-lg border border-brand-200 px-3 py-2 text-sm"
          />
          <button className="rounded-lg bg-brand-700 hover:bg-brand-900 px-4 py-2 text-sm font-semibold text-white transition">
            Save Shift
          </button>
        </form>

        <form
          onSubmit={handleCreateHoliday}
          className="bg-white rounded-xl border border-brand-200 p-6 shadow-sm space-y-4"
        >
          <h2 className="text-base font-bold text-brand-900">Add Holiday</h2>
          <input
            type="text"
            value={holidayName}
            onChange={(e) => setHolidayName(e.target.value)}
            placeholder="Holiday Name"
            className="w-full rounded-lg border border-brand-200 px-3 py-2 text-sm"
            required
          />
          <input
            type="date"
            value={holidayDate}
            onChange={(e) => setHolidayDate(e.target.value)}
            className="w-full rounded-lg border border-brand-200 px-3 py-2 text-sm"
            required
          />
          <button className="rounded-lg bg-brand-700 hover:bg-brand-900 px-4 py-2 text-sm font-semibold text-white transition">
            Add Holiday
          </button>
        </form>
      </div>
    </AdminShell>
  );
}
