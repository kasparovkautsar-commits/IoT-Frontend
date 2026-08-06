'use client';

import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';

import { useAuth } from '@/lib/auth/useAuth';

import Sidebar from './Sidebar';
import TopbarNote from './TopbarNote';

interface DashboardLayoutProps {
  children: ReactNode;
  title?: string;
}

export default function DashboardLayout({
  children,
  title = 'IoT Monitoring and Control System',
}: DashboardLayoutProps) {
  const router = useRouter();
  const pathname = usePathname();

  const { isAuthenticated } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace('/login');
    }
  }, [isAuthenticated, router]);

  // Auto-close drawer on route change (mobile/tablet navigation)
  useEffect(() => {
    setIsSidebarOpen(false);
  }, [pathname]);

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="h-screen overflow-hidden bg-[#091225] text-slate-100">
      <div className="flex h-full">
        <Sidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          {/* TOPBAR LOCK */}
          <div className="sticky top-0 z-30">
            <TopbarNote
              title={title}
              onMenuClick={() => setIsSidebarOpen(true)}
            />
          </div>

          {/* CONTENT SCROLL */}
          <main className="flex-1 overflow-y-auto">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}