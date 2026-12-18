'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  Smartphone,
  Check,
  Crown,
  UserCog,
  Users,
} from 'lucide-react';
import { loginSchema } from '@hrms/shared';
import { loginAdmin, requestOtp, setAccessToken } from '@/lib/api';

type PortalIconType = 'crown' | 'admin' | 'hr';

export function RolePortalLogin({
  portalTitle,
  portalSubtitle,
  badgeGradient = 'from-[#D96B27] to-[#9E0B0F]',
  iconType = 'crown',
  features,
  expectedRoles,
}: {
  portalTitle: string;
  portalSubtitle: string;
  badgeGradient?: string;
  iconType?: PortalIconType;
  features: string[];
  expectedRoles?: string[];
}) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [otpMode, setOtpMode] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const PortalIcon = iconType === 'crown' ? Crown : iconType === 'admin' ? UserCog : Users;

  async function handlePasswordLogin(e: React.FormEvent) {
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

      if (expectedRoles && !expectedRoles.includes(res.data.user.role)) {
        setError(
          `Access denied for ${portalTitle}. Your role is ${res.data.user.role}.`,
        );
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

  async function handleOtpRequest(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    if (!identifier.trim()) {
      setError('Enter your Email, Mobile, or Employee ID first.');
      return;
    }
    setLoading(true);
    try {
      const res = await requestOtp(identifier.trim());
      setInfo(res.message ?? '6-digit OTP sent if account exists.');
      setOtpSent(true);
    } catch {
      setError('Unable to reach Smart HRMS API');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#FCF8F2] text-[#2A1210]">
      {/* Left Curved Maroon Branding Panel */}
      <aside className="relative lg:w-[42%] bg-gradient-to-b from-[#7A070A] via-[#680609] to-[#4E0406] text-white px-8 py-10 flex flex-col justify-between overflow-hidden">
        <div className="relative z-10 max-w-sm mx-auto lg:mx-0 w-full">
          <div className="flex flex-col items-center text-center mb-10">
            <div className="bg-white/95 rounded-2xl p-2 shadow-lg mb-3">
              <img
                src="/japali-logo.png"
                alt="Japali Logo"
                className="h-20 w-20 object-contain"
              />
            </div>
            <h2 className="text-2xl font-extrabold tracking-tight">Smart HRMS</h2>
          </div>

          <div className="flex items-center gap-2.5 pb-3 mb-4 border-b border-[#D4941A]/50">
            <PortalIcon className="h-5 w-5 text-[#E5A922]" />
            <span className="text-lg font-bold">{portalTitle}</span>
          </div>

          <ul className="space-y-3 text-sm">
            {features.map((feat) => (
              <li key={feat} className="flex items-center gap-3">
                <span className="h-5 w-5 rounded-full bg-[#D4941A] text-white flex items-center justify-center shrink-0">
                  <Check className="h-3.5 w-3.5 stroke-[3]" />
                </span>
                <span className="text-white/95">{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Gold curved right edge on desktop */}
        <svg
          viewBox="0 0 60 800"
          preserveAspectRatio="none"
          className="hidden lg:block absolute top-0 right-0 h-full w-12 text-[#FCF8F2] fill-current"
        >
          <path d="M25,0 C65,260 -15,540 35,800 L60,800 L60,0 Z" />
        </svg>
      </aside>

      {/* Right Cream Form Panel */}
      <main className="flex-1 flex items-center justify-center px-6 py-10">
        <div className="w-full max-w-md space-y-6">
          <div className="flex flex-col items-center text-center">
            <div
              className={`h-14 w-14 rounded-2xl bg-gradient-to-br ${badgeGradient} text-white flex items-center justify-center shadow-lg mb-4`}
            >
              <PortalIcon className="h-7 w-7" />
            </div>
            <h1 className="text-3xl font-extrabold text-[#6E0B0E]">{portalTitle}</h1>
            <p className="text-sm text-[#6E5A58] mt-1.5 max-w-xs">{portalSubtitle}</p>
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}
          {info && (
            <div className="rounded-xl bg-amber-50 border border-[#E5A922] px-4 py-3 text-sm text-[#5E0A0D]">
              {info}
            </div>
          )}

          {!otpMode ? (
            <form onSubmit={handlePasswordLogin} className="space-y-4">
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-[#6E5A58]" />
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Email / Mobile / Employee ID (e.g., JPL-0001)"
                  className="w-full rounded-xl border border-[#EBDCCF] bg-white pl-10 pr-4 py-3 text-sm shadow-2xs focus:border-[#9E0B0F] focus:outline-none"
                  required
                />
              </div>

              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-[#6E5A58]" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  className="w-full rounded-xl border border-[#EBDCCF] bg-white pl-10 pr-10 py-3 text-sm shadow-2xs focus:border-[#9E0B0F] focus:outline-none"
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
                <label className="flex items-center gap-2 cursor-pointer text-[#2A1210]">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="accent-[#7A070A] rounded"
                  />
                  <span>Remember me</span>
                </label>
                <Link
                  href="/forgot-password"
                  className="font-semibold text-[#7A070A] hover:underline"
                >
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
          ) : (
            <form onSubmit={handleOtpRequest} className="space-y-4">
              <div className="relative">
                <Smartphone className="absolute left-3.5 top-3.5 h-4 w-4 text-[#6E5A58]" />
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Email / Mobile / Employee ID"
                  className="w-full rounded-xl border border-[#EBDCCF] bg-white pl-10 pr-4 py-3 text-sm shadow-2xs focus:border-[#9E0B0F] focus:outline-none"
                  required
                />
              </div>
              {otpSent && (
                <input
                  type="text"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder="Enter 6-digit OTP"
                  maxLength={6}
                  className="w-full rounded-xl border border-[#EBDCCF] bg-white px-4 py-3 text-sm shadow-2xs focus:border-[#9E0B0F] focus:outline-none"
                />
              )}
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-full bg-[#8B1317] py-3 text-sm font-semibold text-white shadow-md"
              >
                {otpSent ? 'Verify OTP' : 'Send 6-Digit OTP'}
              </button>
            </form>
          )}

          <div className="flex items-center gap-3 text-xs text-[#6E5A58]">
            <span className="flex-1 h-px bg-[#EBDCCF]" />
            <span>or</span>
            <span className="flex-1 h-px bg-[#EBDCCF]" />
          </div>

          <button
            type="button"
            onClick={() => {
              setOtpMode((prev) => !prev);
              setError(null);
              setInfo(null);
            }}
            className="w-full rounded-full border border-[#B89488] bg-white hover:bg-[#F7EDE0] py-2.5 text-sm font-semibold text-[#6E0B0E] flex items-center justify-center gap-2 transition"
          >
            <Smartphone className="h-4 w-4" />
            <span>{otpMode ? 'Sign In with Password' : 'Sign In with OTP'}</span>
          </button>

          <div className="text-center pt-1">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6E0B0E] hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Portals</span>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
