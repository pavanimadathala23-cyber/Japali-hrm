'use client';

import { useEffect, useState } from 'react';
import { Bell, Mail, Megaphone, Users, CheckCircle2, Send } from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import { apiRequest } from '@/lib/api';

interface AnnouncementRow {
  id: string;
  title: string;
  message: string;
  createdAt: string;
}

export default function NotificationsPage() {
  const [announcements, setAnnouncements] = useState<AnnouncementRow[]>([]);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [sendPush, setSendPush] = useState(true);
  const [sendEmail, setSendEmail] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function loadAnnouncements() {
    const res = await apiRequest<AnnouncementRow[]>('/api/v1/notifications/announcements');
    if (res.success && res.data) setAnnouncements(res.data);
  }

  useEffect(() => {
    void loadAnnouncements();
  }, []);

  async function publishAnnouncement(e: React.FormEvent) {
    e.preventDefault();
    const res = await apiRequest('/api/v1/notifications/announcements', {
      method: 'POST',
      body: JSON.stringify({ title, message, sendPush, sendEmail }),
    });
    setFeedback(res.success ? 'Announcement published to workforce.' : (res.message ?? 'Failed'));
    if (res.success) {
      setTitle('');
      setMessage('');
      await loadAnnouncements();
    }
  }

  return (
    <AdminShell
      title="Notifications & Announcements"
      subtitle="Create, schedule and manage company announcements, alerts and notifications"
    >
      {feedback && (
        <div className="mb-4 rounded-xl bg-amber-50 border border-[#E5A922] px-4 py-3 text-sm text-[#5E0A0D]">
          {feedback}
        </div>
      )}

      {/* 6 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
        <div className="rounded-2xl bg-[#7A070A] text-white p-4 shadow-md flex items-center gap-3">
          <Megaphone className="h-6 w-6 opacity-90" />
          <div>
            <p className="text-[11px] text-white/80">Announcements</p>
            <p className="text-2xl font-extrabold">{announcements.length}</p>
          </div>
        </div>
        {[
          { label: 'Push Channel', val: 'FCM', icon: Bell, tone: 'text-purple-600' },
          { label: 'Email Channel', val: 'SMTP', icon: Mail, tone: 'text-emerald-600' },
          { label: 'In-App Feed', val: 'Live', icon: CheckCircle2, tone: 'text-sky-600' },
          { label: 'Audience', val: 'All Staff', icon: Users, tone: 'text-amber-600' },
          { label: 'Delivery', val: 'Instant', icon: Send, tone: 'text-[#9E0B0F]' },
        ].map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="rounded-2xl bg-white border border-[#EBDCCF] p-4 shadow-xs flex items-center gap-3">
              <Icon className={`h-6 w-6 ${c.tone}`} />
              <div>
                <p className="text-[11px] text-[#6E5A58]">{c.label}</p>
                <p className="text-lg font-extrabold text-[#5E0A0D]">{c.val}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <form
          onSubmit={publishAnnouncement}
          className="lg:col-span-5 bg-white rounded-2xl border border-[#EBDCCF] p-6 shadow-xs space-y-4 h-fit"
        >
          <h2 className="font-bold text-[#5E0A0D] flex items-center gap-2">
            <Megaphone className="h-5 w-5 text-[#9E0B0F]" />
            <span>Create Announcement</span>
          </h2>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Announcement Title *"
            className="w-full rounded-xl border border-[#EBDCCF] px-3 py-2.5 text-sm"
            required
          />
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write announcement message..."
            rows={4}
            className="w-full rounded-xl border border-[#EBDCCF] px-3 py-2.5 text-sm"
            required
          />
          <div className="flex gap-4 text-xs font-semibold">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={sendPush}
                onChange={(e) => setSendPush(e.target.checked)}
                className="accent-[#7A070A]"
              />
              <span>Mobile Push (FCM)</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={sendEmail}
                onChange={(e) => setSendEmail(e.target.checked)}
                className="accent-[#7A070A]"
              />
              <span>Email Alert</span>
            </label>
          </div>
          <button className="w-full rounded-xl bg-[#7A070A] hover:bg-[#5E0A0D] text-white py-2.5 text-sm font-semibold">
            Publish Announcement
          </button>
        </form>

        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#EBDCCF] shadow-xs overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#EBDCCF] font-bold text-sm text-[#5E0A0D]">
            Recent Announcements ({announcements.length})
          </div>
          <div className="divide-y divide-[#F3E8DC]">
            {announcements.length === 0 ? (
              <p className="p-6 text-sm text-[#6E5A58]">No announcements published yet.</p>
            ) : (
              announcements.map((a) => (
                <div key={a.id} className="p-4 hover:bg-[#FCF8F2]">
                  <div className="flex justify-between items-center gap-2">
                    <p className="text-sm font-bold text-[#2A1210]">{a.title}</p>
                    <span className="text-[11px] text-[#6E5A58]">{a.createdAt.slice(0, 10)}</span>
                  </div>
                  <p className="text-xs text-[#6E5A58] mt-1">{a.message}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
