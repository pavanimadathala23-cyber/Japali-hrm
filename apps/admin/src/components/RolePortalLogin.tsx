'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Lock, User, ArrowLeft, Shield } from 'lucide-react';
import { loginSchema } from '@hrms/shared';
import { loginAdmin, setAccessToken } from '@/lib/api';

export function RolePortalLogin({
  portalTitle,
  portalSubtitle,
  expectedRoles,
}: {
  portalTitle: string;
  portalSubtitle: string;
  expectedRoles?: string[];
}) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const parsed = loginSchema.safeParse({ identifier, password, platform: 'web' });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Invalid login input');
      return;
    }

    setLoading(true);
    try {
      const res = await loginAdmin(parsed.data);
      if (!res.success || !res.data) {
        setError(res.message ?? 'Invalid credentials');
        return;
      }

      if (expectedRoles && !expectedRoles.includes(res.data.user.role)) {
        setError(
          `Access denied for this portal. Your role is ${res.data.user.role}, expected: ${expectedRoles.join(' or ')}.`,
        );
        return;
      }

      setAccessToken(res.data.accessToken);
      sessionStorage.setItem('hrms_refresh_token', res.data.refreshToken);
      sessionStorage.setItem('hrms_user_role', res.data.user.role);
      window.location.href = '/dashboard';
    } catch {
      setError('Unable to reach Smart HRMS API');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-white via-brand-50 to-white px-4 py-8">
      <div className="w-full max-w-md rounded-2xl bg-white border border-brand-200 p-8 shadow-xl">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-700 hover:underline mb-4"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Portal Home
        </Link>

        <div className="flex flex-col items-center text-center mb-6">
          <img
            src="/japali-logo.png"
            alt="Japali Logo"
            className="h-24 w-24 rounded-2xl object-contain mb-3 border border-brand-200 bg-brand-50 p-1"
          />
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white text-brand-700 border border-brand-200 mb-2">
            <Shield className="h-3 w-3" />
            {portalTitle}
          </span>
          <h1 className="text-xl font-bold text-brand-700">Smart HRMS</h1>
          <p className="text-xs text-[#6E5A58] mt-1">{portalSubtitle}</p>
        </div>

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#2A1210] mb-1">
              Email, Mobile, or Employee ID
            </label>
            <div className="relative">
              <User className="absolute left-3 top-2.5 h-4 w-4 text-brand-700/60" />
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="admin@japali.com or JPL-0001"
                className="w-full rounded-lg border border-brand-200 pl-9 pr-3 py-2 text-sm focus:border-brand-700 focus:outline-none"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#2A1210] mb-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-2.5 h-4 w-4 text-brand-700/60" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-lg border border-brand-200 pl-9 pr-3 py-2 text-sm focus:border-brand-700 focus:outline-none"
                required
              />
            </div>
          </div>

          <div className="flex items-center justify-between text-xs">
            <Link href="/forgot-password" className="text-brand-700 hover:text-brand-900 hover:underline font-medium">
              Forgot password / OTP reset?
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-brand-700 py-2.5 text-sm font-semibold text-white hover:bg-brand-900 disabled:opacity-60 transition shadow-sm"
          >
            {loading ? 'Signing in...' : `Sign In to ${portalTitle}`}
          </button>
        </form>
      </div>
    </main>
  );
}
