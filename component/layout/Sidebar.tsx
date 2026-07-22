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
  {
    label: 'Dashboard',
    href: '/',
    icon: LayoutDashboard,
  },
  {
    label: 'Energy Monitoring',
    href: '/monitoring',
    icon: Zap,
  },
  {
    label: 'RFID Logs',
    href: '/rfid',
    icon: CreditCard,
  },
  {
    label: 'Relay Control',
    href: '/relay',
    icon: ToggleLeft,
  },
  {
    label: 'Device Status',
    href: '/devices',
    icon: HardDrive,
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  const checkActiveRoute = (href: string) => {
    if (href === '/') {
      return pathname === '/';
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <aside className="flex h-screen w-64 shrink-0 flex-col justify-between border-r border-slate-800 bg-[#0a0e17] px-4 py-6">
      <div>
        <div className="mb-8 flex items-center gap-3 px-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyan-500/10">
            <LayoutDashboard className="h-5 w-5 text-cyan-400" />
          </div>

          <div>
            <h1 className="text-sm font-semibold leading-tight text-cyan-400">
              Control Center
            </h1>

            <p className="text-xs text-slate-500">
              System Admin
            </p>
          </div>
        </div>

        <nav className="flex flex-col gap-1">
          {navItems.map(({ label, href, icon: Icon }) => {
            const isActive = checkActiveRoute(href);

            return (
              <Link
                key={href}
                href={href}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-cyan-500/10 text-cyan-400'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />

                <span>{label}</span>

                {isActive && (
                  <span className="absolute right-0 h-6 w-0.5 rounded-full bg-cyan-400" />
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <Link
        href="/settings"
        aria-current={
          checkActiveRoute('/settings') ? 'page' : undefined
        }
        className={cn(
          'relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
          checkActiveRoute('/settings')
            ? 'bg-cyan-500/10 text-cyan-400'
            : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
        )}
      >
        <Settings className="h-4 w-4 shrink-0" />

        <span>Settings</span>

        {checkActiveRoute('/settings') && (
          <span className="absolute right-0 h-6 w-0.5 rounded-full bg-cyan-400" />
        )}
      </Link>
    </aside>
  );
}