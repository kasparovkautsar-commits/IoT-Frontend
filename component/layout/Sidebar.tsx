'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Zap,
  CreditCard,
  ToggleLeft,
  HardDrive,
  Settings,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { label: 'Dashboard', href: '/', icon: LayoutDashboard },
  { label: 'Energy Monitoring', href: '/pzem', icon: Zap },
  { label: 'RFID Logs', href: '/rfid', icon: CreditCard },
  { label: 'Relay Control', href: '/relay', icon: ToggleLeft },
  { label: 'Device Status', href: '/devices', icon: HardDrive },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex h-screen w-64 flex-col justify-between border-r border-slate-800 bg-[#0a0e17] px-4 py-6">
      {/* Brand */}
      <div>
        <div className="mb-8 flex items-center gap-3 px-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyan-500/10">
            <LayoutDashboard className="h-5 w-5 text-cyan-400" />
          </div>
          <div>
            <h1 className="text-sm font-semibold leading-tight text-cyan-400">
              Control Center
            </h1>
            <p className="text-xs text-slate-500">System Admin</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex flex-col gap-1">
          {navItems.map(({ label, href, icon: Icon }) => {
            const isActive = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-cyan-500/10 text-cyan-400'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Settings */}
      <Link
        href="/settings"
        className={cn(
          'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
          pathname === '/settings'
            ? 'bg-cyan-500/10 text-cyan-400'
            : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
        )}
      >
        <Settings className="h-4 w-4" />
        Settings
      </Link>
    </aside>
  );
}