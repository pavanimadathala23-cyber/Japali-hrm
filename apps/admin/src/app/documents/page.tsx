'use client';

import { useEffect, useState } from 'react';
import { FolderLock } from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import { apiRequest } from '@/lib/api';

interface DocRow {
  id: string;
  category: string;
  fileName: string;
  createdAt: string;
}

export default function DocumentsPage() {
  const [docs, setDocs] = useState<DocRow[]>([]);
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

  return (
    <AdminShell title="AWS S3 Encrypted Document Vault">
      {msg && (
        <div className="mb-4 rounded-lg bg-brand-100 border border-brand-200 px-4 py-3 text-sm text-brand-900">
          {msg}
        </div>
      )}

      <div className="bg-white rounded-xl border border-brand-200 p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <FolderLock className="h-5 w-5 text-brand-700" />
          <h2 className="font-bold text-brand-900 text-sm">
            Employee Documents (60-Second Presigned AWS S3 Access)
          </h2>
        </div>

        {docs.length === 0 ? (
          <p className="text-sm text-[#6E5A58]">No documents uploaded yet.</p>
        ) : (
          <div className="divide-y divide-brand-100">
            {docs.map((d) => (
              <div key={d.id} className="py-3 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold">{d.fileName}</p>
                  <p className="text-xs text-[#6E5A58]">{d.category}</p>
                </div>
                <button
                  onClick={() => void openSignedDownload(d.id)}
                  className="rounded-lg bg-brand-700 text-white text-xs px-3 py-1.5 font-semibold"
                >
                  Secure Download
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminShell>
  );
}
