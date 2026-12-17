'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  Clock,
  CalendarDays,
  CalendarCheck,
  CheckSquare,
  Building2,
  TrendingUp,
  Wallet,
  FolderLock,
  Bell,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/employees', label: 'Employees', icon: Users },
  { href: '/attendance', label: 'Attendance', icon: Clock },
  { href: '/shifts-holidays', label: 'Shifts & Holidays', icon: CalendarDays },
  { href: '/leaves', label: 'Leaves', icon: CalendarCheck },
  { href: '/tasks', label: 'Tasks & Projects', icon: CheckSquare },
  { href: '/departments', label: 'Departments', icon: Building2 },
  { href: '/performance', label: 'Performance', icon: TrendingUp },
  { href: '/payroll', label: 'Payroll', icon: Wallet },
  { href: '/documents', label: 'Documents', icon: FolderLock },
  { href: '/notifications', label: 'Announcements', icon: Bell },
  { href: '/reports', label: 'Reports', icon: BarChart3 },
  { href: '/settings', label: 'Settings & IPs', icon: Settings },
];

export function AdminShell({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-brand-50 text-[#2A1210]">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-brand-200 flex flex-col transition-transform lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-brand-200">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <img
              src="/japali-logo.png"
              alt="Japali"
              className="h-10 w-10 rounded-lg object-contain border border-brand-200 bg-brand-50"
            />
            <div>
              <p className="text-sm font-bold text-brand-700 leading-tight">Smart HRMS</p>
              <p className="text-[11px] text-[#6E5A58]">Japali Admin</p>
            </div>
          </Link>
          <button
            className="lg:hidden p-1 text-brand-700"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition ${
                  active
                    ? 'bg-brand-700 text-white shadow-sm'
                    : 'text-[#2A1210] hover:bg-brand-100 hover:text-brand-700'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-brand-200">
          <Link
            href="/login"
            onClick={() => {
              sessionStorage.removeItem('hrms_refresh_token');
            }}
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-brand-700 hover:bg-brand-100 transition"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-brand-200 px-4 lg:px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden p-2 rounded-lg border border-brand-200 text-brand-700"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-lg font-bold text-brand-900">{title}</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-white text-brand-700 border border-brand-200">
              HQ Branch
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
