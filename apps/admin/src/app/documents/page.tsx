'use client';

import { useEffect, useState } from 'react';
import {
  FolderLock,
  Folder,
  FileText,
  ShieldCheck,
  Cloud,
  Download,
  Upload,
} from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import { apiRequest } from '@/lib/api';

interface DocRow {
  id: string;
  category: string;
  fileName: string;
  mimeType: string;
  createdAt: string;
}

const FOLDERS = [
  'ALL',
  'ID_PROOF',
  'OFFER_LETTER',
  'APPOINTMENT_LETTER',
  'EXPERIENCE_LETTER',
  'CERTIFICATE',
  'SALARY_SLIP',
] as const;

export default function DocumentsPage() {
  const [docs, setDocs] = useState<DocRow[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<(typeof FOLDERS)[number]>('ALL');
  const [search, setSearch] = useState('');
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      const res = await apiRequest<DocRow[]>('/api/v1/documents');
      if (res.success && res.data) setDocs(res.data);
    })();
  }, []);

  async function openSignedDownload(id: string) {
    const res = await apiRequest<{ downloadUrl: string }>(`/api/v1/documents/${id}/download-url`);
    if (res.success && res.data) {
      window.open(res.data.downloadUrl, '_blank', 'noopener,noreferrer');
    } else {
      setMsg(res.message ?? 'Access denied');
    }
  }

  const filtered = docs.filter((d) => {
    if (selectedCategory !== 'ALL' && d.category !== selectedCategory) return false;
    if (search && !d.fileName.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <AdminShell
      title="Documents"
      subtitle="Securely store, manage and share employee and company documents on AWS S3"
    >
      {msg && (
        <div className="mb-4 rounded-xl bg-amber-50 border border-[#E5A922] px-4 py-3 text-sm text-[#5E0A0D]">
          {msg}
        </div>
      )}

      {/* 5 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mb-6">
        <div className="rounded-2xl bg-[#7A070A] text-white p-4 shadow-md flex items-center gap-3">
          <FolderLock className="h-6 w-6 opacity-90" />
          <div>
            <p className="text-[11px] text-white/80">Total Documents</p>
            <p className="text-2xl font-extrabold">{docs.length}</p>
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-[#EBDCCF] p-4 shadow-xs flex items-center gap-3">
          <Cloud className="h-6 w-6 text-emerald-600" />
          <div>
            <p className="text-[11px] text-[#6E5A58]">Storage Provider</p>
            <p className="text-sm font-extrabold text-[#5E0A0D]">AWS S3 Private</p>
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-[#EBDCCF] p-4 shadow-xs flex items-center gap-3">
          <FileText className="h-6 w-6 text-purple-600" />
          <div>
            <p className="text-[11px] text-[#6E5A58]">Signed URL TTL</p>
            <p className="text-xl font-extrabold text-[#5E0A0D]">60 Seconds</p>
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-[#EBDCCF] p-4 shadow-xs flex items-center gap-3">
          <Upload className="h-6 w-6 text-amber-600" />
          <div>
            <p className="text-[11px] text-[#6E5A58]">Categories</p>
            <p className="text-2xl font-extrabold text-[#5E0A0D]">7</p>
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-[#EBDCCF] p-4 shadow-xs flex items-center gap-3">
          <ShieldCheck className="h-6 w-6 text-emerald-600" />
          <div>
            <p className="text-[11px] text-[#6E5A58]">Encryption</p>
            <p className="text-sm font-extrabold text-[#5E0A0D]">SSE-S3 (AES256)</p>
          </div>
        </div>
      </div>

      {/* Main 12-Col Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Folder Tree */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-[#EBDCCF] p-4 shadow-xs space-y-1.5 h-fit">
          <h2 className="text-sm font-bold text-[#5E0A0D] mb-3">Folders</h2>
          {FOLDERS.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                selectedCategory === cat
                  ? 'bg-[#7A070A] text-white'
                  : 'text-[#2A1210] hover:bg-[#FCF8F2]'
              }`}
            >
              <Folder className="h-4 w-4 shrink-0" />
              <span>{cat === 'ALL' ? 'All Documents' : cat.replace(/_/g, ' ')}</span>
            </button>
          ))}
        </div>

        {/* Right Documents Table */}
        <div className="lg:col-span-9 bg-white rounded-2xl border border-[#EBDCCF] shadow-xs overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#EBDCCF] flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-bold text-[#5E0A0D]">
              Documents ({filtered.length})
            </h2>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by file name..."
              className="rounded-xl border border-[#EBDCCF] bg-[#FCF8F2] px-3 py-1.5 text-xs w-60"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-[#FAF4EC] border-b border-[#EBDCCF] text-[11px] uppercase text-[#5E0A0D]">
                <tr>
                  <th className="px-4 py-2.5">Document Name</th>
                  <th className="px-4 py-2.5">Category</th>
                  <th className="px-4 py-2.5">Uploaded On</th>
                  <th className="px-4 py-2.5">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3E8DC]">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-10 text-center text-[#6E5A58]">
                      No documents in this folder yet.
                    </td>
                  </tr>
                ) : (
                  filtered.map((d) => (
                    <tr key={d.id} className="hover:bg-[#FCF8F2]">
                      <td className="px-4 py-3 font-semibold text-[#2A1210]">{d.fileName}</td>
                      <td className="px-4 py-3">
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#F7EDE0] text-[#7A070A]">
                          {d.category}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-[#6E5A58]">{d.createdAt.slice(0, 10)}</td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => void openSignedDownload(d.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#7A070A] text-white text-xs px-3 py-1.5 font-semibold"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>60s Download</span>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
