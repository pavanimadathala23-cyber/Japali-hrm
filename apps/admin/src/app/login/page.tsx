'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Mail,
  Smartphone,
  BadgeCheck,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Crown,
  Settings,
  UserCog,
} from 'lucide-react';
import { loginSchema } from '@hrms/shared';
import { loginAdmin, requestOtp, setAccessToken } from '@/lib/api';

type LoginTab = 'email' | 'mobile' | 'employeeId';

export default function LoginPage() {
  const [tab, setTab] = useState<LoginTab>('email');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const placeholder =
    tab === 'email'
      ? 'Enter your email address'
      : tab === 'mobile'
        ? 'Enter your mobile number'
        : 'Enter your Employee ID (e.g., JPL-0001)';

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);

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
      setAccessToken(res.data.accessToken);
      if (rememberMe) {
        localStorage.setItem('hrms_refresh_token', res.data.refreshToken);
      } else {
        sessionStorage.setItem('hrms_refresh_token', res.data.refreshToken);
      }
      sessionStorage.setItem('hrms_user_role', res.data.user.role);
      window.location.href = '/dashboard';
    } catch {
      setError('Unable to reach Smart HRMS API');
    } finally {
      setLoading(false);
    }
  }

  async function handleQuickOtp() {
    setError(null);
    setInfo(null);
    if (!identifier.trim()) {
      setError('Please enter your Email, Mobile, or Employee ID first to receive an OTP.');
      return;
    }
    const res = await requestOtp(identifier.trim());
    setInfo(res.message ?? '6-digit OTP sent if account exists.');
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#FCF8F2] text-[#2A1210]">
      {/* Left Curved Maroon Panel */}
      <aside className="relative lg:w-[40%] bg-gradient-to-b from-[#7A070A] via-[#680609] to-[#4E0406] text-white px-8 py-10 flex flex-col justify-center overflow-hidden">
        <div className="relative z-10 max-w-sm mx-auto lg:mx-0 w-full">
          <div className="flex flex-col items-center text-center mb-8">
            <div className="bg-white/95 rounded-2xl p-2 shadow-lg mb-3">
              <img
                src="/japali-logo.png"
                alt="Japali Logo"
                className="h-20 w-20 object-contain"
              />
            </div>
            <h2 className="text-2xl font-extrabold tracking-tight">Smart HRMS</h2>
            <p className="text-sm text-white/90 mt-2 border-t border-[#D4941A]/50 pt-3 w-full">
              Unified Access for All Roles
            </p>
          </div>

          <div className="space-y-4">
            {[
              {
                title: 'Super Admin',
                sub: 'System Control & Configuration',
                icon: Crown,
              },
              {
                title: 'Admin',
                sub: 'Operations & Management',
                icon: Settings,
              },
              {
                title: 'HR Management',
                sub: 'People, Payroll & Performance',
                icon: UserCog,
              },
            ].map((role) => {
              const Icon = role.icon;
              return (
                <div key={role.title} className="flex items-center gap-3.5">
                  <div className="h-10 w-10 rounded-xl bg-[#F7EDE0] text-[#9E0B0F] flex items-center justify-center shrink-0">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold leading-tight">{role.title}</p>
                    <p className="text-xs text-white/80">{role.sub}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <svg
          viewBox="0 0 60 800"
          preserveAspectRatio="none"
          className="hidden lg:block absolute top-0 right-0 h-full w-12 text-[#FCF8F2] fill-current"
        >
          <path d="M25,0 C65,260 -15,540 35,800 L60,800 L60,0 Z" />
        </svg>
      </aside>

      {/* Right Unified Sign-In Card */}
      <main className="flex-1 flex items-center justify-center px-6 py-10">
        <div className="w-full max-w-md rounded-2xl bg-white border border-[#EBDCCF] p-8 shadow-xl space-y-5">
          <div className="text-center">
            <h1 className="text-2xl font-extrabold text-[#6E0B0E]">
              Sign In to Japali Smart HRMS
            </h1>
            <p className="text-xs text-[#6E5A58] mt-1">
              Use your Email, Mobile or Employee ID to continue
            </p>
          </div>

          {/* 3-Tab Switcher */}
          <div className="grid grid-cols-3 rounded-xl border border-[#EBDCCF] bg-[#FCF8F2] p-1 text-xs font-semibold">
            {(
              [
                ['email', 'Email', Mail],
                ['mobile', 'Mobile', Smartphone],
                ['employeeId', 'Employee ID', BadgeCheck],
              ] as const
            ).map(([key, label, Icon]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`flex items-center justify-center gap-1.5 py-2 rounded-lg transition ${
                  tab === key
                    ? 'bg-[#8B1317] text-white shadow-xs'
                    : 'text-[#5E0A0D] hover:bg-white/70'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-xs text-red-700">
              {error}
            </div>
          )}
          {info && (
            <div className="rounded-xl bg-amber-50 border border-[#E5A922] px-4 py-2.5 text-xs text-[#5E0A0D]">
              {info}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-[#6E5A58]" />
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={placeholder}
                className="w-full rounded-xl border border-[#EBDCCF] bg-white pl-10 pr-4 py-3 text-sm focus:border-[#9E0B0F] focus:outline-none"
                required
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-[#6E5A58]" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-[#EBDCCF] bg-white pl-10 pr-10 py-3 text-sm focus:border-[#9E0B0F] focus:outline-none"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3.5 top-3.5 text-[#6E5A58] hover:text-[#2A1210]"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="accent-[#7A070A]"
                />
                <span>Remember me</span>
              </label>
              <Link href="/forgot-password" className="font-semibold text-[#7A070A] hover:underline">
                Forgot Password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-gradient-to-r from-[#8B1317] to-[#6E0B0E] hover:opacity-95 py-3 text-sm font-semibold text-white shadow-md flex items-center justify-center gap-2 transition disabled:opacity-60"
            >
              <span>{loading ? 'Signing in...' : 'Sign In'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="flex items-center gap-3 text-xs text-[#6E5A58]">
            <span className="flex-1 h-px bg-[#EBDCCF]" />
            <span>or</span>
            <span className="flex-1 h-px bg-[#EBDCCF]" />
          </div>

          <button
            type="button"
            onClick={() => void handleQuickOtp()}
            className="w-full rounded-full border border-[#B89488] bg-white hover:bg-[#F7EDE0] py-2.5 text-sm font-semibold text-[#6E0B0E] flex items-center justify-center gap-2 transition"
          >
            <Smartphone className="h-4 w-4" />
            <span>Sign In with OTP</span>
          </button>

          <div className="text-center">
            <Link href="/" className="text-xs font-semibold text-[#6E0B0E] hover:underline">
              ← Back to Portals
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
