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
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { label: 'Dashboard', href: '/', icon: LayoutDashboard },
  { label: 'Energy Monitoring', href: '/monitoring', icon: Zap },
  { label: 'RFID Logs', href: '/rfid', icon: CreditCard },
  { label: 'Relay Control', href: '/relay', icon: ToggleLeft },
  { label: 'Device Status', href: '/devices', icon: HardDrive },
];

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();

  const checkActiveRoute = (href: string) => {
    if (href === '/') {
      return pathname === '/';
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <>
      {/* Mobile/tablet overlay backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex h-screen w-64 shrink-0 flex-col justify-between border-r border-slate-800 bg-[#0a0e17] px-4 py-6 transition-transform duration-200 ease-in-out',
          'lg:static lg:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div>
          <div className="mb-8 flex items-center justify-between gap-3 px-2">
            <div className="flex items-center gap-3">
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

            {/* Close button, mobile/tablet only */}
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-800 hover:text-slate-200 lg:hidden"
              aria-label="Close menu"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <nav className="flex flex-col gap-1">
            {navItems.map(({ label, href, icon: Icon }) => {
              const isActive = checkActiveRoute(href);

              return (
                <Link
                  key={href}
                  href={href}
                  onClick={onClose}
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
          onClick={onClose}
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
    </>
  );
}