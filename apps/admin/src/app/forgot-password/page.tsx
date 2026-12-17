'use client';

import { useState } from 'react';
import Link from 'next/link';
import { requestOtp, resetPassword } from '@/lib/api';

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<'request' | 'reset' | 'done'>('request');
  const [identifier, setIdentifier] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState<string | null>(null);

  async function handleRequest(e: React.FormEvent) {
    e.preventDefault();
    const res = await requestOtp(identifier);
    setMessage(res.message ?? 'OTP sent if account exists.');
    setStep('reset');
  }

  async function handleReset(e: React.FormEvent) {
    e.preventDefault();
    const res = await resetPassword({ identifier, code, newPassword });
    if (res.success) {
      setStep('done');
      setMessage('Password updated successfully.');
    } else {
      setMessage(res.message ?? 'Reset failed');
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-white via-brand-50 to-white px-4">
      <div className="w-full max-w-md rounded-2xl bg-white border border-brand-200 p-8 shadow-xl space-y-4">
        <div className="flex flex-col items-center">
          <img
            src="/japali-logo.png"
            alt="Japali Logo"
            className="h-20 w-20 rounded-xl object-contain mb-2 border border-brand-200 bg-brand-50 p-1"
          />
          <h1 className="text-xl font-bold text-brand-700">Reset Password via OTP</h1>
        </div>
        {message && (
          <p className="text-sm text-brand-900 bg-brand-100 border border-brand-200 p-3 rounded-lg">
            {message}
          </p>
        )}

        {step === 'request' && (
          <form onSubmit={handleRequest} className="space-y-4">
            <input
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="Email, Mobile, or Employee ID"
              className="w-full rounded-lg border border-brand-200 px-3 py-2 text-sm focus:border-brand-700 focus:outline-none"
              required
            />
            <button className="w-full rounded-lg bg-brand-700 hover:bg-brand-900 py-2.5 text-sm font-semibold text-white transition">
              Send 6-Digit OTP
            </button>
          </form>
        )}

        {step === 'reset' && (
          <form onSubmit={handleReset} className="space-y-4">
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="6-digit OTP"
              maxLength={6}
              className="w-full rounded-lg border border-brand-200 px-3 py-2 text-sm focus:border-brand-700 focus:outline-none"
              required
            />
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New password (min 8 chars)"
              className="w-full rounded-lg border border-brand-200 px-3 py-2 text-sm focus:border-brand-700 focus:outline-none"
              required
            />
            <button className="w-full rounded-lg bg-brand-700 hover:bg-brand-900 py-2.5 text-sm font-semibold text-white transition">
              Verify OTP & Update Password
            </button>
          </form>
        )}

        <Link href="/login" className="block text-center text-xs text-brand-700 hover:text-brand-900 hover:underline font-medium">
          Back to Sign In
        </Link>
      </div>
    </main>
  );
}
