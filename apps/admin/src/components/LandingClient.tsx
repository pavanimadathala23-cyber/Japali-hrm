'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  User,
  ArrowRight,
  PlayCircle,
  CalendarCheck,
  Users,
  Layers,
  BarChart2,
  IndianRupee,
  FileText,
  TrendingUp,
  Shield,
  Settings,
  Bell,
  LayoutDashboard,
  Clock,
  CheckSquare,
  Wallet,
  X,
  CheckCircle2,
} from 'lucide-react';

const FEATURE_STRIP = [
  { label: 'Attendance & Shifts', icon: CalendarCheck, href: '/attendance' },
  { label: 'Employee Management', icon: Users, href: '/employees' },
  { label: 'Tasks & Projects', icon: Layers, href: '/tasks' },
  { label: 'Performance & Appraisals', icon: BarChart2, href: '/performance' },
  { label: 'Payroll & Salary Slips', icon: IndianRupee, href: '/payroll' },
  { label: 'Document Vault', icon: FileText, href: '/documents' },
  { label: 'Reports & Analytics', icon: TrendingUp, href: '/reports' },
];

const PORTALS = [
  {
    href: '/super-admin',
    title: 'Super Admin Portal',
    description: 'Complete system control with organization-wide access.',
    cta: 'Login as Super Admin',
    bannerColor: '#9E0B0F',
    icon: Shield,
  },
  {
    href: '/admin',
    title: 'Admin Portal',
    description: 'Manage employees, operations, reports and configurations.',
    cta: 'Login as Admin',
    bannerColor: '#C23B13',
    icon: Settings,
  },
  {
    href: '/hr-management',
    title: 'HR Management Portal',
    description: 'Handle HR operations, attendance, leaves, performance and payroll.',
    cta: 'Login as HR Manager',
    bannerColor: '#E29320',
    icon: Users,
  },
];

const ATTENDANCE_BARS = [
  { day: 'Mon', height: '58%' },
  { day: 'Tue', height: '72%' },
  { day: 'Wed', height: '84%' },
  { day: 'Thu', height: '78%' },
  { day: 'Fri', height: '92%' },
];

export function LandingClient() {
  const [demoOpen, setDemoOpen] = useState(false);
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | 'support' | null>(null);

  return (
    <div className="min-h-screen bg-[#FCF8F2] text-[#2A1210] flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#EBDCCF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <img
              src="/japali-logo.png"
              alt="Japali Logo"
              className="h-14 w-14 object-contain"
            />
            <span className="text-xl sm:text-2xl font-extrabold text-[#7A070A] tracking-tight">
              Japali Smart HRMS
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-2 text-sm font-medium">
            <a
              href="#home"
              className="px-5 py-2 rounded-full bg-[#8B1317] text-white font-semibold shadow-sm"
            >
              Home
            </a>
            <a
              href="#features"
              className="px-4 py-2 rounded-full text-[#3D2220] hover:bg-[#F7EDE0] transition"
            >
              Features
            </a>
            <a
              href="#portals"
              className="px-4 py-2 rounded-full text-[#3D2220] hover:bg-[#F7EDE0] transition"
            >
              Portals
            </a>
            <a
              href="#about"
              className="px-4 py-2 rounded-full text-[#3D2220] hover:bg-[#F7EDE0] transition"
            >
              About
            </a>
          </nav>

          <Link
            href="/login"
            className="inline-flex items-center gap-2 rounded-full border border-[#C9A89C] bg-white hover:bg-[#F7EDE0] px-5 py-2 text-sm font-semibold text-[#5E0A0D] transition shadow-xs"
          >
            <User className="h-4 w-4 text-[#8B1317]" />
            <span>Sign In</span>
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section
        id="home"
        className="relative overflow-hidden bg-gradient-to-b from-white via-[#FCF8F2] to-[#FAF2E8] pt-10 pb-12"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs sm:text-sm font-semibold tracking-[0.22em] text-[#7B5248] uppercase">
              PEOPLE &nbsp;•&nbsp; PROCESS &nbsp;•&nbsp; PERFORMANCE
            </p>
            <h1 className="text-4xl sm:text-5xl lg:text-[52px] font-extrabold text-[#5E0A0D] leading-[1.1] tracking-tight">
              Japali Smart HRMS
            </h1>
            <h2 className="text-lg sm:text-2xl font-semibold text-[#3D2220] leading-snug">
              A Complete Human Resource Management System for Modern &amp; Growing Teams
            </h2>
            <p className="text-sm sm:text-base text-[#6E5A58] leading-relaxed max-w-xl">
              Manage your employees, attendance, leaves, tasks, performance and payroll — all in
              one secure, simple and powerful platform.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-4">
              <a
                href="#portals"
                className="inline-flex items-center gap-2 rounded-full bg-[#8B1317] hover:bg-[#6E0B0E] px-7 py-3 text-sm font-semibold text-white shadow-md transition"
              >
                <span>Get Started</span>
                <ArrowRight className="h-4 w-4" />
              </a>
              <button
                type="button"
                onClick={() => setDemoOpen(true)}
                className="inline-flex items-center gap-2 rounded-full border border-[#B89488] bg-white hover:bg-[#F7EDE0] px-7 py-3 text-sm font-semibold text-[#5E0A0D] transition"
              >
                <PlayCircle className="h-4 w-4 text-[#8B1317]" />
                <span>Watch Demo</span>
              </button>
            </div>
          </div>

          {/* Right Laptop Dashboard Preview */}
          <div className="lg:col-span-6">
            <div className="relative mx-auto max-w-xl">
              <div className="rounded-2xl bg-[#1E1A1A] p-2.5 shadow-2xl border border-[#3A2E2E]">
                <div className="rounded-xl bg-[#FAF6F0] overflow-hidden border border-[#EBDCCF] grid grid-cols-12 min-h-[290px]">
                  {/* Mock Sidebar */}
                  <div className="col-span-4 bg-[#7A070A] text-white p-3 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 pb-3 mb-3 border-b border-white/15">
                        <img
                          src="/japali-logo.png"
                          alt="Japali"
                          className="h-6 w-6 rounded bg-white p-0.5 object-contain"
                        />
                        <span className="text-xs font-bold tracking-tight">Japali HRMS</span>
                      </div>
                      <ul className="space-y-1.5 text-[11px]">
                        {[
                          { label: 'Dashboard', icon: LayoutDashboard, active: true },
                          { label: 'Employees', icon: Users },
                          { label: 'Attendance', icon: Clock },
                          { label: 'Leaves', icon: CalendarCheck },
                          { label: 'Tasks', icon: CheckSquare },
                          { label: 'Payroll', icon: Wallet },
                          { label: 'Reports', icon: TrendingUp },
                        ].map((item) => {
                          const Icon = item.icon;
                          return (
                            <li
                              key={item.label}
                              className={`flex items-center gap-2 px-2 py-1 rounded ${
                                item.active ? 'bg-white/20 font-semibold' : 'text-white/80'
                              }`}
                            >
                              <Icon className="h-3 w-3" />
                              <span>{item.label}</span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  </div>

                  {/* Mock Main Content */}
                  <div className="col-span-8 p-3.5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-[#2A1210]">Dashboard</span>
                      <div className="flex items-center gap-2">
                        <Bell className="h-3.5 w-3.5 text-[#6E5A58]" />
                        <div className="h-5 w-5 rounded-full bg-[#9E0B0F] text-white text-[9px] font-bold flex items-center justify-center">
                          G
                        </div>
                      </div>
                    </div>

                    {/* 4 KPI Mini Cards */}
                    <div className="grid grid-cols-4 gap-1.5">
                      {[
                        { value: '152', label: 'Total Employees' },
                        { value: '134', label: 'Present' },
                        { value: '5', label: 'On Leave' },
                        { value: '8', label: 'Late' },
                      ].map((kpi) => (
                        <div
                          key={kpi.label}
                          className="bg-white rounded-lg border border-[#EBDCCF] p-2 text-center shadow-2xs"
                        >
                          <p className="text-sm font-extrabold text-[#5E0A0D]">{kpi.value}</p>
                          <p className="text-[8px] text-[#6E5A58] leading-tight mt-0.5">
                            {kpi.label}
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* Attendance Chart + Donut */}
                    <div className="grid grid-cols-12 gap-2">
                      <div className="col-span-7 bg-white rounded-lg border border-[#EBDCCF] p-2.5">
                        <p className="text-[10px] font-bold text-[#2A1210] mb-2">
                          Attendance Overview
                        </p>
                        <div className="h-20 flex items-end justify-between gap-1.5 px-1">
                          {ATTENDANCE_BARS.map((bar) => (
                            <div key={bar.day} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                              <div
                                className="w-full rounded-t bg-gradient-to-t from-[#9E0B0F] to-[#D94F3D]"
                                style={{ height: bar.height }}
                              />
                              <span className="text-[8px] text-[#6E5A58]">{bar.day}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="col-span-5 bg-white rounded-lg border border-[#EBDCCF] p-2.5 flex flex-col items-center justify-center">
                        <div className="h-16 w-16 rounded-full border-[6px] border-[#9E0B0F] border-r-[#E5A922] flex flex-col items-center justify-center">
                          <span className="text-xs font-extrabold text-[#5E0A0D]">88%</span>
                          <span className="text-[7px] text-[#6E5A58]">Attendance</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              {/* Laptop Base */}
              <div className="mx-auto h-3 w-[88%] rounded-b-xl bg-gradient-to-b from-[#D5D0CC] to-[#ABA5A0] shadow-md" />
            </div>
          </div>
        </div>

        {/* 7-Module Feature Strip */}
        <div id="features" className="max-w-7xl mx-auto px-4 sm:px-8 mt-10">
          <div className="bg-white/90 rounded-2xl border border-[#EBDCCF] shadow-sm px-4 py-5 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4">
            {FEATURE_STRIP.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className="group flex flex-col items-center text-center gap-2 p-2 rounded-xl hover:bg-[#FCF8F2] transition"
                >
                  <div className="h-10 w-10 rounded-xl bg-[#FCF8F2] border border-[#EBDCCF] flex items-center justify-center text-[#9E0B0F] group-hover:bg-[#9E0B0F] group-hover:text-white transition">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-xs font-semibold text-[#3D2220] leading-tight">
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Role-Based Access Portals */}
      <section id="portals" className="max-w-7xl mx-auto px-4 sm:px-8 py-14 w-full">
        <div className="flex items-center justify-center gap-4 mb-2">
          <span className="hidden sm:block h-px w-28 bg-[#D4B07A]" />
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#5E0A0D] text-center">
            Role-Based Access Portals
          </h2>
          <span className="hidden sm:block h-px w-28 bg-[#D4B07A]" />
        </div>
        <p className="text-center text-sm text-[#6E5A58] mb-10">
          Secure and dedicated portals for different roles in your organization.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {PORTALS.map((portal) => {
            const Icon = portal.icon;
            return (
              <div
                key={portal.href}
                className="bg-white rounded-2xl border border-[#EBDCCF] shadow-md hover:shadow-xl transition overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {/* Curved Top Banner */}
                  <div
                    className="relative h-24 flex items-center justify-center"
                    style={{ backgroundColor: portal.bannerColor }}
                  >
                    <svg
                      viewBox="0 0 400 40"
                      preserveAspectRatio="none"
                      className="absolute bottom-0 left-0 w-full h-7 text-white fill-current"
                    >
                      <path d="M0,25 Q200,-10 400,25 L400,40 L0,40 Z" />
                    </svg>
                    <div
                      className="relative z-10 mt-6 h-14 w-14 rounded-full border-4 border-white shadow-md flex items-center justify-center text-white"
                      style={{ backgroundColor: portal.bannerColor }}
                    >
                      <Icon className="h-7 w-7" />
                    </div>
                  </div>

                  <div className="px-6 pt-5 pb-4 text-center">
                    <h3 className="text-xl font-bold text-[#2A1210] mb-2">{portal.title}</h3>
                    <p className="text-sm text-[#6E5A58] leading-relaxed">{portal.description}</p>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-2 flex justify-center">
                  <Link
                    href={portal.href}
                    className="inline-flex items-center gap-2 rounded-full border border-[#B89488] bg-white hover:bg-[#8B1317] hover:text-white hover:border-[#8B1317] px-6 py-2.5 text-xs sm:text-sm font-semibold text-[#5E0A0D] transition"
                  >
                    <span>{portal.cta}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* About Smart HRMS Concept */}
      <section id="about" className="max-w-7xl mx-auto px-4 sm:px-8 pb-14 w-full">
        <div className="bg-white rounded-2xl border border-[#EBDCCF] p-6 sm:p-8 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            {
              step: '01',
              title: 'Office IP Verification',
              text: 'Employees check in and out seamlessly from verified office networks with automatic shift & grace tracking.',
            },
            {
              step: '02',
              title: 'Leave & Shift Automation',
              text: 'Real-time leave balances, holiday calendars, and 1-click manager/HR approvals.',
            },
            {
              step: '03',
              title: 'Department Productivity',
              text: 'Dedicated trackers for Telecalling, Digital Marketing, and IT & Development teams.',
            },
            {
              step: '04',
              title: 'Payroll & Salary Slips',
              text: 'Attendance-synced monthly payroll runs with instant downloadable PDF salary slips.',
            },
          ].map((item) => (
            <div key={item.step} className="space-y-1.5">
              <span className="text-xs font-extrabold text-[#9E0B0F] tracking-widest">
                STEP {item.step}
              </span>
              <h3 className="text-base font-bold text-[#2A1210]">{item.title}</h3>
              <p className="text-xs text-[#6E5A58] leading-relaxed">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Crimson Curved Footer */}
      <footer className="mt-auto bg-[#7A070A] text-white relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <p>© 2026 Japali Smart HRMS. All Rights Reserved.</p>
          <div className="flex items-center gap-4">
            <button onClick={() => setLegalModal('privacy')} className="hover:underline">
              Privacy Policy
            </button>
            <span>|</span>
            <button onClick={() => setLegalModal('terms')} className="hover:underline">
              Terms of Use
            </button>
            <span>|</span>
            <button onClick={() => setLegalModal('support')} className="hover:underline">
              Support
            </button>
          </div>
        </div>
      </footer>

      {/* Watch Demo Walkthrough Modal */}
      {demoOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#EBDCCF] max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#5E0A0D]">
                Japali Smart HRMS — System Walkthrough
              </h3>
              <button onClick={() => setDemoOpen(false)} aria-label="Close demo">
                <X className="h-5 w-5 text-[#6E5A58]" />
              </button>
            </div>
            <ul className="space-y-2.5 text-sm text-[#2A1210]">
              {[
                'Super Admin configures Japali branches, allowed office IPs, shifts, and holiday calendars.',
                'HR onboards employees with automatic JPL-XXXX IDs and encrypted document vault.',
                'Employees check in/out on Android & iOS mobile app with automatic IP verification.',
                'Team Leaders assign tasks and monitor Telecalling, Digital Marketing, and IT workflows.',
                'HR finalizes monthly attendance-locked payroll and issues PDF salary slips.',
              ].map((line) => (
                <li key={line} className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#9E0B0F] shrink-0 mt-0.5" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
            <div className="pt-2 flex justify-end gap-2">
              <button
                onClick={() => setDemoOpen(false)}
                className="rounded-lg border border-[#EBDCCF] px-4 py-2 text-xs font-semibold"
              >
                Close
              </button>
              <Link
                href="/super-admin"
                className="rounded-lg bg-[#8B1317] text-white px-4 py-2 text-xs font-semibold"
              >
                Open Super Admin Portal
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Privacy / Terms / Support Modal */}
      {legalModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#EBDCCF] max-w-md w-full p-6 shadow-2xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#5E0A0D] capitalize">
                {legalModal === 'privacy'
                  ? 'Privacy Policy'
                  : legalModal === 'terms'
                    ? 'Terms of Use'
                    : 'Japali HRMS Support'}
              </h3>
              <button onClick={() => setLegalModal(null)} aria-label="Close modal">
                <X className="h-5 w-5 text-[#6E5A58]" />
              </button>
            </div>
            <p className="text-sm text-[#6E5A58] leading-relaxed">
              {legalModal === 'privacy' &&
                'Employee attendance, documents, and payroll records are strictly role-isolated and protected with encrypted storage and audit logging.'}
              {legalModal === 'terms' &&
                'Access to Japali Smart HRMS is restricted to authorized employees and administrators under company policy.'}
              {legalModal === 'support' &&
                'Need assistance? Contact your Japali HR Administrator or IT Helpdesk (admin@japali.com).'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
