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
  Search,
  ChevronRight,
  ChevronDown,
} from 'lucide-react';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/employees', label: 'Employees', icon: Users, hasSub: true },
  { href: '/attendance', label: 'Attendance', icon: Clock, hasSub: true },
  { href: '/shifts-holidays', label: 'Shifts & Holidays', icon: CalendarDays },
  { href: '/leaves', label: 'Leaves', icon: CalendarCheck, hasSub: true },
  { href: '/tasks', label: 'Tasks & Projects', icon: CheckSquare, hasSub: true },
  { href: '/departments', label: 'Departments', icon: Building2, hasSub: true },
  { href: '/performance', label: 'Performance', icon: TrendingUp },
  { href: '/payroll', label: 'Payroll', icon: Wallet },
  { href: '/documents', label: 'Documents', icon: FolderLock },
  { href: '/notifications', label: 'Notifications', icon: Bell, hasDot: true },
  { href: '/reports', label: 'Reports', icon: BarChart3 },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export function AdminShell({
  title,
  subtitle = 'Real-time people, attendance, tasks and operations overview',
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');

  return (
    <div className="min-h-screen flex bg-[#FCF8F2] text-[#2A1210]">
      {/* Deep Maroon Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-gradient-to-b from-[#7A070A] via-[#680609] to-[#4E0406] text-white flex flex-col transition-transform lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-20 px-4 flex items-center justify-between border-b border-white/10">
          <Link href="/dashboard" className="flex items-center gap-3">
            <div className="bg-white/95 rounded-xl p-1 shadow-sm">
              <img
                src="/japali-logo.png"
                alt="Japali"
                className="h-10 w-10 object-contain"
              />
            </div>
            <div>
              <p className="text-base font-extrabold leading-tight tracking-tight">Japali</p>
              <p className="text-xs text-white/80 font-medium">Smart HRMS</p>
            </div>
          </Link>
          <button
            className="lg:hidden p-1 text-white"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href !== '/dashboard' && pathname.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm transition ${
                  active
                    ? 'bg-white text-[#7A070A] font-bold shadow-sm'
                    : 'text-white/90 hover:bg-white/10 font-medium'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.hasDot && (
                  <span className="h-2 w-2 rounded-full bg-[#FF4D4F]" />
                )}
                {item.hasSub && !item.hasDot && (
                  <ChevronRight className={`h-3.5 w-3.5 ${active ? 'text-[#7A070A]' : 'text-white/50'}`} />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10">
          <Link
            href="/login"
            onClick={() => {
              sessionStorage.removeItem('hrms_refresh_token');
              localStorage.removeItem('hrms_refresh_token');
            }}
            className="flex items-center gap-3 px-3.5 py-2 rounded-xl text-sm font-medium text-white/90 hover:bg-white/10 transition"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-20 bg-white/95 backdrop-blur border-b border-[#EBDCCF] px-4 lg:px-7 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              className="lg:hidden p-2 rounded-lg border border-[#EBDCCF] text-[#7A070A]"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="truncate">
              <h1 className="text-lg sm:text-xl font-extrabold text-[#5E0A0D] truncate">{title}</h1>
              <p className="text-xs text-[#6E5A58] truncate hidden sm:block">{subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            <div className="relative hidden md:block w-64 lg:w-80">
              <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-[#6E5A58]" />
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search employees, tasks, departments..."
                className="w-full rounded-full border border-[#EBDCCF] bg-[#FCF8F2] pl-9 pr-4 py-2 text-xs focus:border-[#9E0B0F] focus:outline-none"
              />
            </div>

            <Link
              href="/notifications"
              className="relative p-2 rounded-full border border-[#EBDCCF] bg-white hover:bg-[#FCF8F2] text-[#5E0A0D]"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-[#9E0B0F] text-white text-[10px] font-bold flex items-center justify-center">
                3
              </span>
            </Link>

            <div className="flex items-center gap-2 pl-1">
              <div className="h-9 w-9 rounded-full bg-[#7A070A] text-white text-xs font-bold flex items-center justify-center">
                SA
              </div>
              <span className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-[#2A1210]">
                Super Admin
                <ChevronDown className="h-3.5 w-3.5 text-[#6E5A58]" />
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
