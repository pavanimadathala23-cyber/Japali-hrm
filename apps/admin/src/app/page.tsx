import Link from 'next/link';
import { ShieldCheck, Building2, Users, ArrowRight, CheckCircle2 } from 'lucide-react';

const PORTALS = [
  {
    href: '/super-admin',
    title: 'Super Admin',
    badge: 'Company Governance',
    description:
      'Set up Japali branches, office working hours, shift rules, company policies, and complete organizational oversight.',
    icon: ShieldCheck,
    accent: 'border-brand-700',
  },
  {
    href: '/admin',
    title: 'Admin',
    badge: 'Daily Operations',
    description:
      'Oversee branch activity, team attendance, department goals across Telecalling, Marketing & IT, and company announcements.',
    icon: Building2,
    accent: 'border-brand-600',
  },
  {
    href: '/hr-management',
    title: 'HR Management',
    badge: 'People & Payroll',
    description:
      'Manage employee onboarding, leave approvals, attendance reviews, employee documents, appraisals, and monthly salary slips.',
    icon: Users,
    accent: 'border-gold-500',
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-brand-50 via-white to-brand-100 text-[#2A1210] flex flex-col">
      {/* Header */}
      <header className="border-b border-brand-200 bg-white/90 backdrop-blur sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/japali-logo.png"
              alt="Japali Logo"
              className="h-11 w-11 rounded-xl object-contain border border-brand-200 bg-brand-50 p-0.5"
            />
            <div>
              <p className="text-base font-bold text-brand-700 leading-tight">Japali Smart HRMS</p>
              <p className="text-[11px] text-[#6E5A58]">Employee &amp; Workforce Management</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="rounded-lg bg-brand-700 hover:bg-brand-900 px-4 py-2 text-xs sm:text-sm font-semibold text-white transition shadow-sm"
            >
              Portal Sign In
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-10 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-brand-200 text-xs font-semibold text-brand-700 mb-5 shadow-xs">
          One Platform • Complete Workforce Control
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-brand-900 tracking-tight max-w-3xl mx-auto">
          Smart HRMS for <span className="text-brand-700">Japali</span> Teams &amp; Operations
        </h1>
        <p className="mt-4 text-sm sm:text-base text-[#6E5A58] max-w-2xl mx-auto">
          A unified workforce system that automates office attendance, simplifies leave and shift
          management, tracks department productivity, and streamlines monthly payroll—giving
          management real-time visibility across the entire company.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-4 text-xs font-medium text-[#2A1210]">
          {[
            'Verified Office Attendance',
            'Seamless Leave & Shift Tracking',
            'Department Productivity & KPIs',
            'Accurate Monthly Payroll & Slips',
          ].map((feat) => (
            <span
              key={feat}
              className="inline-flex items-center gap-1.5 bg-white border border-brand-200 px-3 py-1.5 rounded-full shadow-xs"
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-brand-700" />
              {feat}
            </span>
          ))}
        </div>
      </section>

      {/* Role Portals */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-16 flex-1 w-full">
        <h2 className="text-center text-lg font-bold text-brand-900 mb-6">
          Select Your Management Portal
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PORTALS.map((portal) => {
            const Icon = portal.icon;
            return (
              <Link
                key={portal.href}
                href={portal.href}
                className={`group bg-white rounded-2xl border border-brand-200 border-t-4 ${portal.accent} p-6 shadow-sm hover:shadow-lg transition flex flex-col justify-between`}
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="h-11 w-11 rounded-xl bg-brand-100 text-brand-700 flex items-center justify-center">
                      <Icon className="h-6 w-6" />
                    </div>
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-brand-50 border border-brand-200 text-brand-700">
                      {portal.badge}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-brand-900 mb-2">{portal.title}</h3>
                  <p className="text-sm text-[#6E5A58] leading-relaxed">{portal.description}</p>
                </div>

                <div className="mt-6 pt-4 border-t border-brand-100 flex items-center justify-between text-sm font-semibold text-brand-700 group-hover:text-brand-900">
                  <span>Open {portal.title}</span>
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <footer className="border-t border-brand-200 bg-white py-4 text-center text-xs text-[#6E5A58]">
        © 2026 Japali Smart HRMS • Smarter Workforce Operations
      </footer>
    </div>
  );
}
