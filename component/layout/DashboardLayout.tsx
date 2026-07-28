'use client';

import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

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

  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace('/login');
    }
  }, [isAuthenticated, router]);

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="h-screen overflow-hidden bg-[#091225] text-slate-100">

      <div className="flex h-full">

        {/* SIDEBAR LOCK */}
        <div className="sticky top-0 h-screen shrink-0">
          <Sidebar />
        </div>

        <div className="flex min-w-0 flex-1 flex-col">

          {/* TOPBAR LOCK */}
          <div className="sticky top-0 z-50">
            <TopbarNote title={title} />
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